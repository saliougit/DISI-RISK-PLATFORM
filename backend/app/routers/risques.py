from typing import Optional, List
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, Query, Response
from sqlalchemy.orm import Session
import io
import openpyxl
from app.database import get_db
from app.models.risque import Risque
from app.models.autres import RisqueHistorique
from app.auth.jwt import get_current_user
from app.auth.roles import require_write, require_role
from app.models.user import User
from app.schemas import RisqueCreate, RisqueUpdate, RisqueResponse

router = APIRouter(prefix="/api/risques", tags=["Risques"])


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
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    search: Optional[str] = None,
    niveau: Optional[str] = None,
    atelier: Optional[str] = None,
    statut: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    q = db.query(Risque)
    if search:
        q = q.filter(Risque.nom.ilike(f"%{search}%"))
    if niveau:
        q = q.filter(Risque.niveau == niveau)
    if atelier:
        q = q.filter(Risque.atelier == atelier)
    if statut:
        q = q.filter(Risque.statut == statut)
    return q.order_by(Risque.created_at.desc()).offset(skip).limit(limit).all()


@router.get("/count")
def count_risques(
    search: Optional[str] = None,
    niveau: Optional[str] = None,
    atelier: Optional[str] = None,
    statut: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    q = db.query(Risque)
    if search:
        q = q.filter(Risque.nom.ilike(f"%{search}%"))
    if niveau:
        q = q.filter(Risque.niveau == niveau)
    if atelier:
        q = q.filter(Risque.atelier == atelier)
    if statut:
        q = q.filter(Risque.statut == statut)
    return {"total": q.count()}


@router.post("/", response_model=RisqueResponse, status_code=201)
def create_risque(
    risque: RisqueCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_write),
    current_user: User = Depends(get_current_user),
):
    db_risque = Risque(**risque.model_dump())
    db_risque.niveau = calculer_niveau(risque.vraisemblance, risque.impact)
    db_risque.created_by = current_user.id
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


@router.put("/{risque_id}", response_model=RisqueResponse)
def update_risque(
    risque_id: int,
    data: RisqueUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(require_write),
    current_user: User = Depends(get_current_user),
):
    risque = db.query(Risque).filter(Risque.id == risque_id).first()
    if not risque:
        raise HTTPException(status_code=404, detail="Risque non trouvé")

    update_data = data.model_dump(exclude_unset=True)
    if "vraisemblance" in update_data or "impact" in update_data:
        v = update_data.get("vraisemblance", risque.vraisemblance)
        i = update_data.get("impact", risque.impact)
        update_data["niveau"] = calculer_niveau(v, i)

    for key, val in update_data.items():
        old_val = getattr(risque, key, None)
        if old_val != val:
            db.add(RisqueHistorique(
                risque_id=risque.id,
                champ_modifie=key,
                ancienne_valeur=str(old_val) if old_val else None,
                nouvelle_valeur=str(val) if val else None,
                modifie_par=current_user.id,
            ))
        setattr(risque, key, val)

    db.commit()
    db.refresh(risque)
    return risque


@router.delete("/{risque_id}")
def delete_risque(
    risque_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_write),
):
    risque = db.query(Risque).filter(Risque.id == risque_id).first()
    if not risque:
        raise HTTPException(status_code=404, detail="Risque non trouvé")
    db.delete(risque)
    db.commit()
    return {"detail": "Risque supprimé"}


@router.get("/{risque_id}/historique")
def get_historique(
    risque_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(RisqueHistorique)
        .filter(RisqueHistorique.risque_id == risque_id)
        .order_by(RisqueHistorique.date_modification.desc())
        .all()
    )


@router.get("/export/excel")
def export_risques_excel(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    risques = db.query(Risque).order_by(Risque.created_at.desc()).all()

    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "Registre des risques"
    ws.append(["ID", "Nom", "Source", "Actif", "Atelier", "Vraisemblance",
               "Impact", "Niveau", "Statut", "Traitement", "Responsable",
               "Description", "Mesures", "Créé le"])

    for r in risques:
        ws.append([r.id, r.nom, r.source, r.actif, r.atelier, r.vraisemblance,
                   r.impact, r.niveau, r.statut, r.traitement, r.responsable,
                   r.description, r.mesures,
                   str(r.created_at) if r.created_at else ""])

    buf = io.BytesIO()
    wb.save(buf)
    buf.seek(0)
    return Response(
        content=buf.getvalue(),
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": "attachment; filename=registre_risques.xlsx"},
    )
