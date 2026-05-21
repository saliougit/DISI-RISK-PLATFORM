from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.auth.jwt import get_current_user
from app.auth.roles import require_write
from app.models.user import User
from app.models.autres import KpiSeuil
from app.models.risque import Risque
from app.models.action_ptr import ActionPTR
from app.models.incident import Incident
from pydantic import BaseModel
from typing import Optional
from datetime import datetime

router = APIRouter(prefix="/api/kpi", tags=["KPI / Gouvernance"])


class KpiSeuilCreate(BaseModel):
    indicateur: str
    seuil_alerte: int
    description: Optional[str] = None


class KpiSeuilResponse(BaseModel):
    id: int
    indicateur: str
    seuil_alerte: int
    description: Optional[str] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


@router.get("/seuils", response_model=list[KpiSeuilResponse])
def list_seuils(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return db.query(KpiSeuil).all()


@router.post("/seuils", response_model=KpiSeuilResponse)
def create_seuil(
    data: KpiSeuilCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_write),
):
    seuil = KpiSeuil(**data.model_dump())
    db.add(seuil)
    db.commit()
    db.refresh(seuil)
    return seuil


@router.put("/seuils/{seuil_id}", response_model=KpiSeuilResponse)
def update_seuil(
    seuil_id: int,
    data: KpiSeuilCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_write),
):
    seuil = db.query(KpiSeuil).filter(KpiSeuil.id == seuil_id).first()
    if not seuil:
        raise HTTPException(status_code=404, detail="Seuil non trouvé")
    for key, val in data.model_dump().items():
        setattr(seuil, key, val)
    db.commit()
    db.refresh(seuil)
    return seuil


@router.delete("/seuils/{seuil_id}")
def delete_seuil(
    seuil_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_write),
):
    seuil = db.query(KpiSeuil).filter(KpiSeuil.id == seuil_id).first()
    if not seuil:
        raise HTTPException(status_code=404, detail="Seuil non trouvé")
    db.delete(seuil)
    db.commit()
    return {"detail": "Seuil supprimé"}


@router.get("/alertes")
def get_alertes(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    alertes = []
    seuils = {s.indicateur: s.seuil_alerte for s in db.query(KpiSeuil).all()}

    risques_critiques = db.query(Risque).filter(Risque.niveau == "Critique", Risque.statut != "Traité").count()
    seuil_rc = seuils.get("Risques critiques", 5)
    if risques_critiques > seuil_rc:
        alertes.append({
            "type": "critique",
            "message": f"{risques_critiques} risques critiques non traités (seuil: {seuil_rc})",
        })

    actions_retard = db.query(ActionPTR).filter(ActionPTR.statut == "En retard").count()
    seuil_ar = seuils.get("Actions PTR en retard", 3)
    if actions_retard > seuil_ar:
        alertes.append({
            "type": "attention",
            "message": f"{actions_retard} actions PTR en retard (seuil: {seuil_ar})",
        })

    incidents_ouverts = db.query(Incident).filter(Incident.statut == "Ouvert").count()
    seuil_io = seuils.get("Incidents ouverts", 10)
    if incidents_ouverts > seuil_io:
        alertes.append({
            "type": "info",
            "message": f"{incidents_ouverts} incidents ouverts (seuil: {seuil_io})",
        })

    return alertes
