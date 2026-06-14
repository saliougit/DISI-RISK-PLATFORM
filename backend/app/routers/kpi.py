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
from app.models.evaluation import EvaluationCMMI
from pydantic import BaseModel
from typing import Optional
from datetime import datetime
import json

router = APIRouter(prefix="/api/kpi", tags=["KPI / Gouvernance"])


class KpiSeuilCreate(BaseModel):
    indicateur: str
    seuil_alerte: str
    description: Optional[str] = None

    def seuil_as_int(self) -> int:
        try:
            return int(str(self.seuil_alerte).strip().lstrip("><=% ").strip())
        except (ValueError, AttributeError):
            return 0


class KpiSeuilResponse(BaseModel):
    id: int
    indicateur: str
    seuil_alerte: str
    description: Optional[str] = None
    updated_at: Optional[datetime] = None

    @classmethod
    def from_orm_obj(cls, obj: object) -> "KpiSeuilResponse":
        return cls(
            id=obj.id,  # type: ignore
            indicateur=obj.indicateur,  # type: ignore
            seuil_alerte=str(obj.seuil_alerte),  # type: ignore
            description=obj.description,  # type: ignore
            updated_at=obj.updated_at,  # type: ignore
        )

    class Config:
        from_attributes = True


@router.get("/seuils")
def list_seuils(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return [KpiSeuilResponse.from_orm_obj(s) for s in db.query(KpiSeuil).all()]


@router.post("/seuils")
def create_seuil(
    data: KpiSeuilCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_write),
):
    seuil = KpiSeuil(
        indicateur=data.indicateur,
        seuil_alerte=data.seuil_as_int(),
        description=data.description,
    )
    db.add(seuil)
    db.commit()
    db.refresh(seuil)
    return KpiSeuilResponse.from_orm_obj(seuil)


@router.put("/seuils/{seuil_id}")
def update_seuil(
    seuil_id: int,
    data: KpiSeuilCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_write),
):
    seuil = db.query(KpiSeuil).filter(KpiSeuil.id == seuil_id).first()
    if not seuil:
        raise HTTPException(status_code=404, detail="Seuil non trouvé")
    seuil.indicateur = data.indicateur
    seuil.seuil_alerte = data.seuil_as_int()
    seuil.description = data.description
    db.commit()
    db.refresh(seuil)
    return KpiSeuilResponse.from_orm_obj(seuil)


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

    def parse_seuil(val, default):
        try:
            return int(str(val).strip().lstrip("><=% ").strip())
        except (ValueError, AttributeError):
            return default

    raw_seuils = {s.indicateur: s.seuil_alerte for s in db.query(KpiSeuil).all()}
    now = datetime.utcnow().isoformat()

    risques_critiques = db.query(Risque).filter(
        Risque.niveau == "Critique", Risque.statut != "Traité"
    ).count()
    seuil_rc = parse_seuil(raw_seuils.get("Risques critiques"), 5)
    if risques_critiques > seuil_rc:
        alertes.append({
            "id": len(alertes) + 1,
            "type": "critique",
            "niveau": "critique",
            "message": f"{risques_critiques} risques critiques non traités (seuil: {seuil_rc})",
            "lu": False,
            "created_at": now,
        })

    actions_retard = db.query(ActionPTR).filter(ActionPTR.statut == "En retard").count()
    seuil_ar = parse_seuil(raw_seuils.get("Actions PTR en retard"), 3)
    if actions_retard > seuil_ar:
        alertes.append({
            "id": len(alertes) + 1,
            "type": "attention",
            "niveau": "attention",
            "message": f"{actions_retard} actions PTR en retard (seuil: {seuil_ar})",
            "lu": False,
            "created_at": now,
        })

    incidents_ouverts = db.query(Incident).filter(Incident.statut == "Ouvert").count()
    seuil_io = parse_seuil(raw_seuils.get("Incidents ouverts"), 10)
    if incidents_ouverts > seuil_io:
        alertes.append({
            "id": len(alertes) + 1,
            "type": "info",
            "niveau": "info",
            "message": f"{incidents_ouverts} incidents ouverts (seuil: {seuil_io})",
            "lu": False,
            "created_at": now,
        })

    return alertes


@router.get("/indicateurs")
def get_indicateurs(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    total_risques = db.query(Risque).count()
    risques_critiques = db.query(Risque).filter(Risque.niveau == "Critique").count()
    risques_critiques_traites = db.query(Risque).filter(
        Risque.niveau == "Critique", Risque.statut == "Traité"
    ).count()
    taux_couverture = round(risques_critiques_traites / risques_critiques * 100) if risques_critiques > 0 else 100

    actions_total = db.query(ActionPTR).count()
    actions_retard = db.query(ActionPTR).filter(ActionPTR.statut == "En retard").count()

    incidents_total = db.query(Incident).count()
    incidents_resolus = db.query(Incident).filter(Incident.statut == "Résolu").count()
    taux_incidents = round(incidents_resolus / incidents_total * 100) if incidents_total > 0 else 100

    eval_cmmi = db.query(EvaluationCMMI).order_by(EvaluationCMMI.date_evaluation.desc()).first()
    score_cmmi = eval_cmmi.score_global if eval_cmmi else 0

    risques_avec_residuel = db.query(Risque).filter(
        Risque.risque_residuel_v.isnot(None),
        Risque.risque_residuel_i.isnot(None),
    ).all()
    risques_acceptables = sum(
        1 for r in risques_avec_residuel
        if (r.risque_residuel_v or 0) * (r.risque_residuel_i or 0) <= 6
    )
    taux_residuels = round(risques_acceptables / len(risques_avec_residuel) * 100) if risques_avec_residuel else 100

    def statut(valeur, seuil, inverse=False):
        if inverse:
            return "success" if valeur <= seuil else ("warning" if valeur <= seuil * 2 else "critical")
        return "success" if valeur >= seuil else ("warning" if valeur >= seuil * 0.8 else "critical")

    return [
        {
            "nom": "Taux de couverture risques critiques",
            "type": "KPI",
            "valeur": f"{taux_couverture}%",
            "seuil": "90%",
            "statut": statut(taux_couverture, 90),
        },
        {
            "nom": "Actions en retard",
            "type": "KRI",
            "valeur": str(actions_retard),
            "seuil": "0",
            "statut": "success" if actions_retard == 0 else ("warning" if actions_retard <= 3 else "critical"),
        },
        {
            "nom": "Taux d'incidents résolus",
            "type": "KPI",
            "valeur": f"{taux_incidents}%",
            "seuil": "80%",
            "statut": statut(taux_incidents, 80),
        },
        {
            "nom": "Score CMMI global",
            "type": "KPI",
            "valeur": f"{round(score_cmmi, 1)}",
            "seuil": "3.5",
            "statut": statut(score_cmmi, 3.5),
        },
        {
            "nom": "Risques résiduels acceptables",
            "type": "KPI",
            "valeur": f"{taux_residuels}%",
            "seuil": "90%",
            "statut": statut(taux_residuels, 90),
        },
        {
            "nom": "Total risques identifiés",
            "type": "KRI",
            "valeur": str(total_risques),
            "seuil": "20",
            "statut": "success" if total_risques <= 20 else ("warning" if total_risques <= 30 else "critical"),
        },
    ]


@router.get("/piliers")
def get_piliers(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    actions_total = db.query(ActionPTR).count()
    actions_terminees = db.query(ActionPTR).filter(ActionPTR.statut == "Terminée").count()
    ptr_progress = round(actions_terminees / actions_total * 100) if actions_total > 0 else 0

    eval_cmmi = db.query(EvaluationCMMI).order_by(EvaluationCMMI.date_evaluation.desc()).first()
    score_cmmi = eval_cmmi.score_global if eval_cmmi else 0
    cmmi_progress = round((score_cmmi / 5) * 100)

    incidents_total = db.query(Incident).count()
    incidents_resolus = db.query(Incident).filter(Incident.statut == "Résolu").count()
    incidents_progress = round(incidents_resolus / incidents_total * 100) if incidents_total > 0 else 0

    risques_total = db.query(Risque).count()
    risques_traites = db.query(Risque).filter(Risque.statut.in_(["Traité", "Accepté"])).count()
    risques_progress = round(risques_traites / risques_total * 100) if risques_total > 0 else 0

    def statut_pilier(progress):
        if progress >= 70:
            return "En cours"
        if progress >= 30:
            return "En cours"
        return "Planifié"

    return [
        {
            "id": 1,
            "titre": "Pilier 1 — Organisation et responsabilités SSI",
            "desc": "Rôles, responsabilités, organigramme SSI, politique de sécurité",
            "statut": "En cours",
            "progress": min(risques_progress + 20, 100),
            "actions": [
                "Nommer RSSI suppléant",
                "Mettre à jour la PSSI",
                "Créer comité SSI",
            ],
        },
        {
            "id": 2,
            "titre": "Pilier 2 — Gestion des risques (EBIOS RM)",
            "desc": "Méthode EBIOS RM, registre des risques, plan de traitement",
            "statut": statut_pilier(risques_progress),
            "progress": risques_progress,
            "actions": [
                "Finaliser ateliers EBIOS",
                f"Traiter les risques ({risques_traites}/{risques_total})",
                "Définir seuils d'acceptation",
            ],
        },
        {
            "id": 3,
            "titre": "Pilier 3 — Protection et défense",
            "desc": "Mesures techniques, contrôles de sécurité, ISO 27001",
            "statut": statut_pilier(ptr_progress),
            "progress": ptr_progress,
            "actions": [
                f"PTR : {actions_terminees}/{actions_total} actions terminées",
                "Auditer pare-feu",
                "Segmenter réseau",
            ],
        },
        {
            "id": 4,
            "titre": "Pilier 4 — Résilience et amélioration continue",
            "desc": "CMMI + gestion des incidents, leçons apprises, cycles PDCA",
            "statut": statut_pilier(cmmi_progress),
            "progress": cmmi_progress,
            "actions": [
                f"Score CMMI : {round(score_cmmi, 1)}/5",
                f"Incidents résolus : {incidents_resolus}/{incidents_total}",
                "Cycle d'amélioration PDCA",
            ],
        },
    ]
