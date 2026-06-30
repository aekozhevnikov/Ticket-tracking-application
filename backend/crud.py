"""CRUD operations for tickets."""

from __future__ import annotations

from typing import Optional

from sqlalchemy import case as sql_case, func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from models import Ticket, TicketPriority, TicketStatus
from schemas import SortBy, SortOrder, TicketCreate, TicketUpdate

# Priority weight for sorting (high > normal > low)
_PRIORITY_WEIGHT = {
    TicketPriority.HIGH: 3,
    TicketPriority.NORMAL: 2,
    TicketPriority.LOW: 1,
}


async def get_ticket(db: AsyncSession, ticket_id: str) -> Optional[Ticket]:
    """Fetch a single ticket by id."""
    stmt = select(Ticket).where(Ticket.id == ticket_id)
    result = await db.execute(stmt)
    return result.scalar_one_or_none()


async def list_tickets(
    db: AsyncSession,
    *,
    status_filter: Optional[TicketStatus] = None,
    priority_filter: Optional[TicketPriority] = None,
    search: Optional[str] = None,
    sort_by: SortBy = "created_at",
    sort_order: SortOrder = "desc",
    page: int = 1,
    page_size: int = 20,
) -> tuple[list[Ticket], int]:
    """Return (tickets, total) with filtering, search, sort and pagination."""

    # --- base query ---
    stmt = select(Ticket)
    count_stmt = select(func.count()).select_from(Ticket)

    # --- filters ---
    if status_filter is not None:
        stmt = stmt.where(Ticket.status == status_filter)
        count_stmt = count_stmt.where(Ticket.status == status_filter)

    if priority_filter is not None:
        stmt = stmt.where(Ticket.priority == priority_filter)
        count_stmt = count_stmt.where(Ticket.priority == priority_filter)

    if search:
        like = f"%{search}%"
        search_clause = or_(Ticket.title.like(like), Ticket.description.like(like))
        stmt = stmt.where(search_clause)
        count_stmt = count_stmt.where(search_clause)

    # --- sorting ---
    # SQLite stores enum values as strings, so to sort by priority meaningfully
    # we map them to numeric weights via a CASE expression.
    if sort_by == "priority":
        order_expr = sql_case(
            {TicketPriority.LOW: 1, TicketPriority.NORMAL: 2, TicketPriority.HIGH: 3},
            value=Ticket.priority,
        )
    else:
        order_expr = Ticket.created_at

    if sort_order == "asc":
        stmt = stmt.order_by(order_expr.asc(), Ticket.id.asc())
    else:
        stmt = stmt.order_by(order_expr.desc(), Ticket.id.asc())

    # --- total count ---
    total_result = await db.execute(count_stmt)
    total = total_result.scalar_one()

    # --- pagination ---
    offset = (page - 1) * page_size
    stmt = stmt.offset(offset).limit(page_size)

    result = await db.execute(stmt)
    tickets = list(result.scalars().all())

    return tickets, total


async def create_ticket(db: AsyncSession, data: TicketCreate) -> Ticket:
    """Insert a new ticket."""
    ticket = Ticket(
        title=data.title,
        description=data.description,
        priority=data.priority,
        status=TicketStatus.NEW,
    )
    db.add(ticket)
    await db.commit()
    await db.refresh(ticket)
    return ticket


async def update_ticket(db: AsyncSession, ticket: Ticket, data: TicketUpdate) -> Ticket:
    """Update ticket fields. Caller must enforce business rules before calling."""
    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(ticket, field, value)
    await db.commit()
    await db.refresh(ticket)
    return ticket


async def delete_ticket(db: AsyncSession, ticket: Ticket) -> None:
    """Delete a ticket from the DB."""
    await db.delete(ticket)
    await db.commit()
