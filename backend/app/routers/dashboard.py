from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.risque import Risque
from app.models.incident import Incident
from app.auth.jwt import get_current_user
from app.models.user import User

router = APIRouter(prefix="/api", tags=["Dashboard"])


@router.get("/dashboard/stats")
def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    total_risques = db.query(Risque).count()
    risques_critiques = db.query(Risque).filter(Risque.niveau == "Critique").count()
    incidents_ouverts = db.query(Incident).filter(Incident.statut == "Ouvert").count()
    return {
        "total_risques": total_risques,
        "risques_critiques": risques_critiques,
        "incidents_ouverts": incidents_ouverts,
        "avancement_ptr": 42,
    }
