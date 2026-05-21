from typing import Optional, List
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.risque import Risque
from app.auth.jwt import get_current_user
from app.models.user import User
from pydantic import BaseModel

router = APIRouter(prefix="/api/risques", tags=["Risques"])


class RisqueCreate(BaseModel):
    nom: str
    source: Optional[str] = None
    actif: Optional[str] = None
    atelier: Optional[str] = None
    vraisemblance: int
    impact: int
    traitement: Optional[str] = None
    responsable: Optional[str] = None
    description: Optional[str] = None
    mesures: Optional[str] = None


class RisqueResponse(RisqueCreate):
    id: int
    niveau: Optional[str]
    statut: Optional[str]
    created_at: Optional[datetime]

    class Config:
        from_attributes = True


def calculer_niveau(v: int, i: int) -> str:
    s = v * i
    if s >= 12:
        return "Critique"
    if s >= 8:
        return "Élevé"
    if s >= 4:
        return "Moyen"
    return "Faible"


@router.get("/", response_model=List[RisqueResponse])
def list_risques(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return db.query(Risque).order_by(Risque.created_at.desc()).all()


@router.post("/", response_model=RisqueResponse)
def create_risque(
    risque: RisqueCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    db_risque = Risque(**risque.model_dump())
    db_risque.niveau = calculer_niveau(risque.vraisemblance, risque.impact)
    db.add(db_risque)
    db.commit()
    db.refresh(db_risque)
    return db_risque


@router.get("/{risque_id}", response_model=RisqueResponse)
def get_risque(
    risque_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    risque = db.query(Risque).filter(Risque.id == risque_id).first()
    if not risque:
        raise HTTPException(status_code=404, detail="Risque non trouvé")
    return risque
