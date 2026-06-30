"""Pydantic V2 schemas for request/response validation."""

from __future__ import annotations

from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, Field

from models import TicketPriority, TicketStatus


# ---------------------------------------------------------------------------
# Ticket schemas
# ---------------------------------------------------------------------------

class TicketBase(BaseModel):
    title: str = Field(min_length=3, max_length=120)
    description: Optional[str] = Field(default=None, max_length=1000)
    priority: TicketPriority = TicketPriority.NORMAL


class TicketCreate(TicketBase):
    pass


class TicketUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=3, max_length=120)
    description: Optional[str] = Field(default=None, max_length=1000)
    status: Optional[TicketStatus] = None
    priority: Optional[TicketPriority] = None


class TicketResponse(TicketBase):
    model_config = ConfigDict(from_attributes=True)

    id: str
    status: TicketStatus
    created_at: datetime
    updated_at: datetime


class TicketListResponse(BaseModel):
    items: list[TicketResponse]
    total: int
    page: int
    page_size: int
    pages: int


# ---------------------------------------------------------------------------
# Auth schemas
# ---------------------------------------------------------------------------

class UserResponse(BaseModel):
    username: str
    is_admin: bool


class LoginRequest(BaseModel):
    username: str
    password: str


# ---------------------------------------------------------------------------
# Shared enums for query params
# ---------------------------------------------------------------------------

SortBy = Literal["created_at", "priority"]
SortOrder = Literal["asc", "desc"]
