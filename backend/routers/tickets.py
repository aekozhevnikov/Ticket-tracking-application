"""Tickets CRUD router."""

from __future__ import annotations

import math

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.ext.asyncio import AsyncSession

from auth import require_admin
from crud import create_ticket, delete_ticket, get_ticket, list_tickets, update_ticket
from database import get_db
from models import TicketPriority, TicketStatus
from schemas import (
    SortBy,
    SortOrder,
    TicketCreate,
    TicketListResponse,
    TicketResponse,
    TicketUpdate,
)

router = APIRouter(prefix="/api/tickets", tags=["tickets"])


@router.get("", response_model=TicketListResponse)
async def get_tickets(
    status_filter: TicketStatus | None = Query(default=None, alias="status"),
    priority_filter: TicketPriority | None = Query(default=None, alias="priority"),
    search: str | None = Query(default=None),
    sort_by: SortBy = Query(default="created_at"),
    sort_order: SortOrder = Query(default="desc"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
) -> TicketListResponse:
    """List tickets with filtering, search, sorting and pagination."""
    tickets, total = await list_tickets(
        db,
        status_filter=status_filter,
        priority_filter=priority_filter,
        search=search,
        sort_by=sort_by,
        sort_order=sort_order,
        page=page,
        page_size=page_size,
    )
    pages = math.ceil(total / page_size) if total > 0 else 1
    return TicketListResponse(
        items=[TicketResponse.model_validate(t) for t in tickets],
        total=total,
        page=page,
        page_size=page_size,
        pages=pages,
    )


@router.post("", response_model=TicketResponse, status_code=status.HTTP_201_CREATED)
async def post_ticket(
    data: TicketCreate,
    db: AsyncSession = Depends(get_db),
) -> TicketResponse:
    """Create a new ticket."""
    ticket = await create_ticket(db, data)
    return TicketResponse.model_validate(ticket)


@router.get("/{ticket_id}", response_model=TicketResponse)
async def get_one_ticket(
    ticket_id: str,
    db: AsyncSession = Depends(get_db),
) -> TicketResponse:
    """Get a single ticket by id."""
    ticket = await get_ticket(db, ticket_id)
    if ticket is None:
        raise HTTPException(status_code=404, detail="Ticket not found")
    return TicketResponse.model_validate(ticket)


@router.patch("/{ticket_id}", response_model=TicketResponse)
async def patch_ticket(
    ticket_id: str,
    data: TicketUpdate,
    db: AsyncSession = Depends(get_db),
) -> TicketResponse:
    """Update a ticket. Cannot edit or un-done a ticket in 'done' status."""
    ticket = await get_ticket(db, ticket_id)
    if ticket is None:
        raise HTTPException(status_code=404, detail="Ticket not found")

    # Business rule: done tickets are immutable
    if ticket.status == TicketStatus.DONE:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Cannot edit a ticket that is already done",
        )

    # Business rule: cannot transition from done to another status
    if data.status is not None and data.status != ticket.status:
        if ticket.status == TicketStatus.DONE:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Cannot change status of a done ticket",
            )

    updated = await update_ticket(db, ticket, data)
    return TicketResponse.model_validate(updated)


@router.delete("/{ticket_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_one_ticket(
    ticket_id: str,
    db: AsyncSession = Depends(get_db),
    _admin: dict = Depends(require_admin),
):
    """Delete a ticket (admin only). Cannot delete a done ticket."""
    ticket = await get_ticket(db, ticket_id)
    if ticket is None:
        raise HTTPException(status_code=404, detail="Ticket not found")

    if ticket.status == TicketStatus.DONE:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Cannot delete a ticket that is already done",
        )

    await delete_ticket(db, ticket)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
