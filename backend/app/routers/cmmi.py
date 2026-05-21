from typing import List, Optional
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.evaluation import EvaluationCMMI
from app.auth.jwt import get_current_user
from app.auth.roles import require_write
from app.models.user import User
from pydantic import BaseModel
import json

router = APIRouter(prefix="/api/cmmi", tags=["CMMI"])


class EvaluationCreate(BaseModel):
    scores_json: str
    cible_json: Optional[str] = None
    notes: Optional[str] = None


class EvaluationResponse(BaseModel):
    id: int
    date_evaluation: Optional[datetime] = None
    score_global: Optional[float] = None
    scores_json: Optional[str] = None
    cible_json: Optional[str] = None
    notes: Optional[str] = None
    created_by: Optional[int] = None

    class Config:
        from_attributes = True


def calculer_score_global(scores_json: str) -> float:
    try:
        scores = json.loads(scores_json)
        values = [v for v in scores.values() if isinstance(v, (int, float))]
        return round(sum(values) / len(values), 2) if values else 0
    except (json.JSONDecodeError, ValueError):
        return 0


@router.get("/evaluations", response_model=List[EvaluationResponse])
def list_evaluations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return db.query(EvaluationCMMI).order_by(EvaluationCMMI.date_evaluation.desc()).all()


@router.get("/evaluations/latest", response_model=EvaluationResponse)
def get_latest_evaluation(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    evaluation = db.query(EvaluationCMMI).order_by(EvaluationCMMI.date_evaluation.desc()).first()
    if not evaluation:
        raise HTTPException(status_code=404, detail="Aucune évaluation trouvée")
    return evaluation


@router.post("/evaluations", response_model=EvaluationResponse, status_code=201)
def create_evaluation(
    data: EvaluationCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_write),
    current_user: User = Depends(get_current_user),
):
    evaluation = EvaluationCMMI(**data.model_dump())
    evaluation.score_global = calculer_score_global(data.scores_json)
    evaluation.created_by = current_user.id
    db.add(evaluation)
    db.commit()
    db.refresh(evaluation)
    return evaluation


@router.delete("/evaluations/{evaluation_id}")
def delete_evaluation(
    evaluation_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_write),
):
    evaluation = db.query(EvaluationCMMI).filter(EvaluationCMMI.id == evaluation_id).first()
    if not evaluation:
        raise HTTPException(status_code=404, detail="Évaluation non trouvée")
    db.delete(evaluation)
    db.commit()
    return {"detail": "Évaluation supprimée"}


@router.get("/axes-amelioration")
def axes_amelioration(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    evaluation = db.query(EvaluationCMMI).order_by(EvaluationCMMI.date_evaluation.desc()).first()
    if not evaluation:
        return []

    try:
        scores = json.loads(evaluation.scores_json or "{}")
        cibles = json.loads(evaluation.cible_json or "{}")
    except json.JSONDecodeError:
        return []

    ecarts = []
    for domaine in scores:
        score = scores.get(domaine, 0)
        cible = cibles.get(domaine, 3)
        ecart = cible - score
        if ecart > 0:
            ecarts.append({
                "domaine": domaine,
                "score_actuel": score,
                "score_cible": cible,
                "ecart": ecart,
                "priorite": "Haute" if ecart >= 2 else "Moyenne" if ecart >= 1 else "Faible",
            })

    ecarts.sort(key=lambda x: x["ecart"], reverse=True)
    return ecarts


@router.get("/evolution")
def evolution_cmmi(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    evaluations = db.query(EvaluationCMMI).order_by(EvaluationCMMI.date_evaluation.asc()).all()
    return [
        {
            "id": e.id,
            "date": str(e.date_evaluation) if e.date_evaluation else None,
            "score_global": e.score_global,
        }
        for e in evaluations
    ]
