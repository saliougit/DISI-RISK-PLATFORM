from typing import List, Optional
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.action_ptr import ActionPTR
from app.models.risque import Risque
from app.auth.jwt import get_current_user
from app.auth.roles import require_write
from app.models.user import User
from pydantic import BaseModel

router = APIRouter(prefix="/api/ptr", tags=["Plan de Traitement des Risques"])


class ActionPTRCreate(BaseModel):
    risque_id: int
    description: Optional[str] = None
    responsable: Optional[str] = None
    date_limite: Optional[str] = None


class ActionPTRUpdate(BaseModel):
    description: Optional[str] = None
    statut: Optional[str] = None
    responsable: Optional[str] = None
    date_limite: Optional[str] = None


class ActionPTRResponse(BaseModel):
    id: int
    risque_id: int
    description: Optional[str] = None
    responsable: Optional[str] = None
    date_limite: Optional[datetime] = None
    statut: Optional[str] = None
    created_by: Optional[int] = None
    created_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None

    class Config:
        from_attributes = True


@router.get("/", response_model=List[ActionPTRResponse])
def list_actions(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    risque_id: Optional[int] = None,
    statut: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    q = db.query(ActionPTR)
    if risque_id:
        q = q.filter(ActionPTR.risque_id == risque_id)
    if statut:
        q = q.filter(ActionPTR.statut == statut)
    return q.order_by(ActionPTR.created_at.desc()).offset(skip).limit(limit).all()


@router.get("/count")
def count_actions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    total = db.query(ActionPTR).count()
    retard = db.query(ActionPTR).filter(ActionPTR.statut == "En retard").count()
    planifiees = db.query(ActionPTR).filter(ActionPTR.statut == "Planifiée").count()
    en_cours = db.query(ActionPTR).filter(ActionPTR.statut == "En cours").count()
    terminees = db.query(ActionPTR).filter(ActionPTR.statut == "Terminée").count()
    return {"total": total, "en_retard": retard, "planifiees": planifiees, "en_cours": en_cours, "terminees": terminees}


@router.post("/", response_model=ActionPTRResponse, status_code=201)
def create_action(
    data: ActionPTRCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_write),
    current_user: User = Depends(get_current_user),
):
    risque = db.query(Risque).filter(Risque.id == data.risque_id).first()
    if not risque:
        raise HTTPException(status_code=404, detail="Risque non trouvé")

    action = ActionPTR(**data.model_dump(exclude={"date_limite"}))
    if data.date_limite:
        action.date_limite = datetime.fromisoformat(data.date_limite.replace("Z", "+00:00"))
    action.created_by = current_user.id
    db.add(action)
    db.commit()
    db.refresh(action)
    return action


@router.get("/{action_id}", response_model=ActionPTRResponse)
def get_action(
    action_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    action = db.query(ActionPTR).filter(ActionPTR.id == action_id).first()
    if not action:
        raise HTTPException(status_code=404, detail="Action non trouvée")
    return action


@router.put("/{action_id}", response_model=ActionPTRResponse)
def update_action(
    action_id: int,
    data: ActionPTRUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(require_write),
):
    action = db.query(ActionPTR).filter(ActionPTR.id == action_id).first()
    if not action:
        raise HTTPException(status_code=404, detail="Action non trouvée")

    update_data = data.model_dump(exclude_unset=True)
    if "date_limite" in update_data and update_data["date_limite"]:
        update_data["date_limite"] = datetime.fromisoformat(update_data["date_limite"].replace("Z", "+00:00"))
    if update_data.get("statut") == "Terminée":
        update_data["completed_at"] = datetime.utcnow()
    elif update_data.get("statut") == "En retard":
        update_data["completed_at"] = None

    for key, val in update_data.items():
        setattr(action, key, val)

    db.commit()
    db.refresh(action)
    return action


@router.delete("/{action_id}")
def delete_action(
    action_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_write),
):
    action = db.query(ActionPTR).filter(ActionPTR.id == action_id).first()
    if not action:
        raise HTTPException(status_code=404, detail="Action non trouvée")
    db.delete(action)
    db.commit()
    return {"detail": "Action supprimée"}
