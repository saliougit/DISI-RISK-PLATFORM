from typing import Optional, List
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, extract
from app.database import get_db
from app.models.incident import Incident
from app.auth.jwt import get_current_user
from app.auth.roles import require_write
from app.models.user import User
from app.schemas import IncidentCreate, IncidentUpdate, IncidentResponse

router = APIRouter(prefix="/api/incidents", tags=["Incidents"])


@router.get("/", response_model=List[IncidentResponse])
def list_incidents(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    statut: Optional[str] = None,
    type: Optional[str] = None,
    gravite: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    q = db.query(Incident)
    if statut:
        q = q.filter(Incident.statut == statut)
    if type:
        q = q.filter(Incident.type == type)
    if gravite:
        q = q.filter(Incident.gravite == gravite)
    return q.order_by(Incident.created_at.desc()).offset(skip).limit(limit).all()


@router.get("/count")
def count_incidents(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return {"total": db.query(Incident).count()}


@router.get("/stats")
def incidents_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    total = db.query(Incident).count()
    par_type = db.query(Incident.type, func.count(Incident.id)).group_by(Incident.type).all()
    par_gravite = db.query(Incident.gravite, func.count(Incident.id)).group_by(Incident.gravite).all()
    par_statut = db.query(Incident.statut, func.count(Incident.id)).group_by(Incident.statut).all()

    par_mois = (
        db.query(
            extract("year", Incident.created_at).label("annee"),
            extract("month", Incident.created_at).label("mois"),
            func.count(Incident.id),
        )
        .group_by("annee", "mois")
        .order_by("annee", "mois")
        .all()
    )

    resolved = db.query(Incident).filter(
        Incident.statut == "Résolu",
        Incident.resolved_at.isnot(None),
        Incident.created_at.isnot(None),
    ).all()

    temps_resolution = []
    for inc in resolved:
        delta = inc.resolved_at - inc.created_at
        temps_resolution.append(delta.total_seconds() / 3600)

    resolution_moyenne = round(sum(temps_resolution) / len(temps_resolution), 1) if temps_resolution else 0

    return {
        "total": total,
        "par_type": dict(par_type),
        "par_gravite": dict(par_gravite),
        "par_statut": dict(par_statut),
        "par_mois": [{"annee": int(a), "mois": int(m), "count": c} for a, m, c in par_mois],
        "temps_resolution_moyen_h": resolution_moyenne,
    }


@router.post("/", response_model=IncidentResponse, status_code=201)
def create_incident(
    data: IncidentCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_write),
    current_user: User = Depends(get_current_user),
):
    incident = Incident(**data.model_dump())
    incident.created_by = current_user.id
    db.add(incident)
    db.commit()
    db.refresh(incident)
    return incident


@router.get("/{incident_id}", response_model=IncidentResponse)
def get_incident(
    incident_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    incident = db.query(Incident).filter(Incident.id == incident_id).first()
    if not incident:
        raise HTTPException(status_code=404, detail="Incident non trouvé")
    return incident


@router.put("/{incident_id}", response_model=IncidentResponse)
def update_incident(
    incident_id: int,
    data: IncidentUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(require_write),
):
    incident = db.query(Incident).filter(Incident.id == incident_id).first()
    if not incident:
        raise HTTPException(status_code=404, detail="Incident non trouvé")

    update_data = data.model_dump(exclude_unset=True)
    if update_data.get("statut") == "Résolu":
        update_data["resolved_at"] = datetime.utcnow()

    for key, val in update_data.items():
        setattr(incident, key, val)

    db.commit()
    db.refresh(incident)
    return incident


@router.delete("/{incident_id}")
def delete_incident(
    incident_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_write),
):
    incident = db.query(Incident).filter(Incident.id == incident_id).first()
    if not incident:
        raise HTTPException(status_code=404, detail="Incident non trouvé")
    db.delete(incident)
    db.commit()
    return {"detail": "Incident supprimé"}
