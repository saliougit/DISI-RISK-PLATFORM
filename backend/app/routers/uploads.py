import os
import uuid
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from fastapi.responses import FileResponse
from app.auth.jwt import get_current_user
from app.auth.roles import require_write, require_role
from app.models.user import User
from app.config import get_settings

settings = get_settings()
router = APIRouter(prefix="/api/uploads", tags=["Pièces jointes"])

ALLOWED_TYPES = {
    "application/pdf": ".pdf",
    "image/png": ".png",
    "image/jpeg": ".jpg",
    "image/jpg": ".jpg",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": ".xlsx",
    "application/vnd.ms-excel": ".xls",
    "text/plain": ".txt",
}


@router.post("/")
def upload_file(
    file: UploadFile = File(...),
    current_user: User = Depends(require_write),
):
    ext = ALLOWED_TYPES.get(file.content_type or "")
    if not ext:
        raise HTTPException(status_code=400, detail="Type de fichier non autorisé (PDF, PNG, JPG, XLSX, TXT)")

    os.makedirs(settings.upload_dir, exist_ok=True)
    filename = f"{uuid.uuid4().hex}{ext}"
    path = os.path.join(settings.upload_dir, filename)

    content = file.file.read()
    with open(path, "wb") as f:
        f.write(content)

    return {"filename": filename, "original_name": file.filename, "size": len(content), "path": path}


@router.get("/{filename}")
def get_file(
    filename: str,
    current_user: User = Depends(get_current_user),
):
    path = os.path.join(settings.upload_dir, filename)
    if not os.path.exists(path):
        raise HTTPException(status_code=404, detail="Fichier non trouvé")
    return FileResponse(path)


@router.delete("/{filename}")
def delete_file(
    filename: str,
    current_user: User = Depends(require_write),
):
    path = os.path.join(settings.upload_dir, filename)
    if os.path.exists(path):
        os.remove(path)
    return {"detail": "Fichier supprimé"}
