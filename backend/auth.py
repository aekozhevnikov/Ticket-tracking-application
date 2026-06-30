"""Authentication helpers: cookie-based session management."""

from datetime import datetime, timezone
from typing import Annotated

from fastapi import Cookie, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from database import get_db

# Single hardcoded user for simplicity
_ADMIN_USERNAME = "admin"
_ADMIN_PASSWORD = "admin"
_SESSION_COOKIE_NAME = "session_token"

# In-memory session store: token -> {"username": str, "is_admin": bool}
_sessions: dict[str, dict] = {}


async def get_current_user(
    session_token: str | None = Cookie(default=None, alias=_SESSION_COOKIE_NAME),
) -> dict:
    """Return the current user from the session cookie, or 401."""
    if not session_token or session_token not in _sessions:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated",
        )
    return _sessions[session_token]


async def require_admin(
    user: dict = Depends(get_current_user),
) -> dict:
    """Ensure the current user is the admin."""
    if not user.get("is_admin"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin privileges required",
        )
    return user


def create_session(username: str, is_admin: bool = False) -> str:
    """Create a session and return the token."""
    token = username + "_" + datetime.now(timezone.utc).strftime("%Y%m%d%H%M%S%f")
    _sessions[token] = {"username": username, "is_admin": is_admin}
    return token


def destroy_session(token: str | None) -> None:
    """Remove a session from the store."""
    if token and token in _sessions:
        del _sessions[token]


def verify_credentials(username: str, password: str) -> dict | None:
    """Check credentials against the hardcoded admin user."""
    if username == _ADMIN_USERNAME and password == _ADMIN_PASSWORD:
        return {"username": username, "is_admin": True}
    return None
