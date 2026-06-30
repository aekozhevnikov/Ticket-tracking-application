"""FastAPI application entry point."""

from __future__ import annotations


import random
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import init_db
from models import Ticket, TicketPriority, TicketStatus
from routers import auth, tickets


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup: create tables and seed demo data if empty."""
    await init_db()
    await _seed_if_empty()
    yield


app = FastAPI(title="Ticket Management API", version="1.0.0", lifespan=lifespan)

# CORS for Vite dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(auth.router)
app.include_router(tickets.router)


# ---------------------------------------------------------------------------
# Seed data
# ---------------------------------------------------------------------------

_SEED_TICKETS = [
    {
        "title": "Fix login page layout on mobile",
        "description": "The login form overflows on screens narrower than 360px.",
        "status": TicketStatus.NEW,
        "priority": TicketPriority.HIGH,
    },
    {
        "title": "Add export to CSV feature",
        "description": "Users should be able to export ticket lists to CSV.",
        "status": TicketStatus.IN_PROGRESS,
        "priority": TicketPriority.NORMAL,
    },
    {
        "title": "Update README with API docs",
        "description": None,
        "status": TicketStatus.DONE,
        "priority": TicketPriority.LOW,
    },
    {
        "title": "Implement dark mode toggle",
        "description": "Add a theme switcher in the header.",
        "status": TicketStatus.NEW,
        "priority": TicketPriority.NORMAL,
    },
    {
        "title": "Optimize database queries for dashboard",
        "description": "Dashboard loads slowly with >10k tickets. Add indexes.",
        "status": TicketStatus.IN_PROGRESS,
        "priority": TicketPriority.HIGH,
    },
    {
        "title": "Add email notifications for status changes",
        "description": "Send an email when a ticket moves to 'done'.",
        "status": TicketStatus.NEW,
        "priority": TicketPriority.NORMAL,
    },
    {
        "title": "Refactor auth middleware",
        "description": "Extract token validation into a reusable dependency.",
        "status": TicketStatus.DONE,
        "priority": TicketPriority.LOW,
    },
    {
        "title": "Write unit tests for ticket service",
        "description": "Cover CRUD operations and business rules.",
        "status": TicketStatus.IN_PROGRESS,
        "priority": TicketPriority.HIGH,
    },
    {
        "title": "Migrate to PostgreSQL in production",
        "description": "SQLite is fine for dev, but we need PostgreSQL for prod.",
        "status": TicketStatus.NEW,
        "priority": TicketPriority.NORMAL,
    },
    {
        "title": "Add rate limiting to public endpoints",
        "description": "Prevent abuse of the ticket creation endpoint.",
        "status": TicketStatus.DONE,
        "priority": TicketPriority.HIGH,
    },
]


async def _seed_if_empty() -> None:
    """Insert 10 demo tickets if the table is empty."""
    from sqlalchemy import func, select

    from database import async_session_factory

    async with async_session_factory() as session:
        result = await session.execute(select(func.count()).select_from(Ticket))
        count = result.scalar_one()
        if count == 0:
            for data in _SEED_TICKETS:
                ticket = Ticket(**data)
                session.add(ticket)
            await session.commit()
