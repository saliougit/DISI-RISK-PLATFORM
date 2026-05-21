from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models.risque import Risque
from app.models.incident import Incident
from app.models.action_ptr import ActionPTR
from app.models.evaluation import EvaluationCMMI
from app.auth.jwt import get_current_user
from app.models.user import User
from app.schemas import DashboardStats

router = APIRouter(prefix="/api", tags=["Dashboard"])


@router.get("/dashboard/stats", response_model=DashboardStats)
def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    total_risques = db.query(Risque).count()
    risques_critiques = db.query(Risque).filter(Risque.niveau == "Critique").count()
    risques_eleves = db.query(Risque).filter(Risque.niveau == "Élevé").count()
    incidents_ouverts = db.query(Incident).filter(Incident.statut == "Ouvert").count()
    incidents_en_cours = db.query(Incident).filter(Incident.statut == "En cours").count()
    actions_ptr_total = db.query(ActionPTR).count()
    actions_ptr_retard = db.query(ActionPTR).filter(ActionPTR.statut == "En retard").count()

    dernier_score = (
        db.query(EvaluationCMMI.score_global)
        .order_by(EvaluationCMMI.date_evaluation.desc())
        .first()
    )
    score_cmmi = dernier_score[0] if dernier_score else 0

    return DashboardStats(
        total_risques=total_risques,
        risques_critiques=risques_critiques,
        risques_eleves=risques_eleves,
        incidents_ouverts=incidents_ouverts,
        incidents_en_cours=incidents_en_cours,
        actions_ptr_total=actions_ptr_total,
        actions_ptr_retard=actions_ptr_retard,
        score_cmmi=score_cmmi or 0,
        avancement_ptr=42,
    )


@router.get("/dashboard/risques-recents")
def get_risques_recents(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(Risque)
        .order_by(Risque.created_at.desc())
        .limit(5)
        .all()
    )
