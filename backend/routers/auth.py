"""Authentication router."""

from typing import Annotated

from fastapi import APIRouter, Cookie, Depends, HTTPException, Request, Response, status

from auth import (
    _SESSION_COOKIE_NAME,
    create_session,
    destroy_session,
    get_current_user,
    verify_credentials,
)
from schemas import UserResponse

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/login")
async def login(
    request: Request,
    response: Response,
) -> UserResponse:
    """Authenticate with Basic Auth header and set a session cookie."""
    auth_header = request.headers.get("Authorization", "")
    if not auth_header.startswith("Basic "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing Authorization header",
        )
    import base64
    try:
        decoded = base64.b64decode(auth_header[6:]).decode("utf-8")
        username, password = decoded.split(":", 1)
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Authorization header",
        )

    user = verify_credentials(username, password)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials",
        )
    token = create_session(user["username"], user["is_admin"])
    response.set_cookie(
        key=_SESSION_COOKIE_NAME,
        value=token,
        httponly=True,
        samesite="lax",
        max_age=86400,  # 1 day
    )
    return UserResponse(username=user["username"], is_admin=user["is_admin"])


@router.post("/logout")
async def logout(
    response: Response,
    session_token: Annotated[str | None, Cookie(alias=_SESSION_COOKIE_NAME)] = None,
) -> dict:
    """Clear the session cookie."""
    destroy_session(session_token)
    response.delete_cookie(key=_SESSION_COOKIE_NAME)
    return {"message": "Logged out"}


@router.get("/me", response_model=UserResponse)
async def me(
    user: dict = Depends(get_current_user),
) -> UserResponse:
    """Return the currently authenticated user."""
    return UserResponse(username=user["username"], is_admin=user["is_admin"])
