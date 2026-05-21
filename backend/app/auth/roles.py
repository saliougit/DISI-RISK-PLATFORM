from fastapi import Depends, HTTPException
from app.auth.jwt import get_current_user
from app.models.user import User


def require_role(allowed: list[str]):
    def dependency(current_user: User = Depends(get_current_user)):
        if current_user.role not in allowed:
            raise HTTPException(status_code=403, detail="Accès refusé")
        return current_user
    return dependency


def require_write(current_user: User = Depends(get_current_user)):
    if current_user.role == "consultant":
        raise HTTPException(status_code=403, detail="Lecture seule — action non autorisée")
    return current_user
