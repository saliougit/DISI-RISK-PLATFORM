from typing import List, Optional
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from app.database import get_db
from app.auth.jwt import get_current_user
from app.auth.roles import require_write
from app.models.user import User
from app.models.ebios import (
    BienSupport, EvenementRedoute, SourceRisque,
    ScenarioStrategique, ScenarioOperationnel,
)
from app.models.action_ptr import ActionPTR

router = APIRouter(prefix="/api/ebios", tags=["EBIOS RM"])


# ── Schemas ──────────────────────────────────────────────────────────────────

class BienSupportCreate(BaseModel):
    nom: str
    type: Optional[str] = None
    description: Optional[str] = None
    criticite: int = 1


class BienSupportResponse(BienSupportCreate):
    id: int
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class EvenementRedouteCreate(BaseModel):
    nom: str
    description: Optional[str] = None
    gravite: int = 1
    biens_supports_ids: Optional[str] = "[]"


class EvenementRedouteResponse(EvenementRedouteCreate):
    id: int
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class SourceRisqueCreate(BaseModel):
    nom: str
    type: Optional[str] = None
    motivation: Optional[str] = None
    pertinence: int = 2


class SourceRisqueResponse(SourceRisqueCreate):
    id: int
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class ScenarioStrategiqueCreate(BaseModel):
    nom: str
    source_risque_id: Optional[int] = None
    objectif_vise: Optional[str] = None
    vraisemblance: int = 1
    gravite: int = 1
    lien_risque_id: Optional[int] = None


class ScenarioStrategiqueResponse(ScenarioStrategiqueCreate):
    id: int
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class ScenarioOperationnelCreate(BaseModel):
    nom: str
    mode_operatoire: Optional[str] = None
    bien_support_id: Optional[int] = None
    niveau_menace: int = 1
    scenario_strategique_id: Optional[int] = None


class ScenarioOperationnelResponse(ScenarioOperationnelCreate):
    id: int
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# ── Biens Supports ────────────────────────────────────────────────────────────

@router.get("/biens-supports", response_model=List[BienSupportResponse])
def list_biens_supports(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return db.query(BienSupport).order_by(BienSupport.created_at.desc()).all()


@router.post("/biens-supports", response_model=BienSupportResponse, status_code=201)
def create_bien_support(
    data: BienSupportCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_write),
):
    bs = BienSupport(**data.model_dump())
    db.add(bs)
    db.commit()
    db.refresh(bs)
    return bs


@router.delete("/biens-supports/{bs_id}")
def delete_bien_support(
    bs_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_write),
):
    bs = db.query(BienSupport).filter(BienSupport.id == bs_id).first()
    if not bs:
        raise HTTPException(status_code=404, detail="Bien support non trouvé")
    db.delete(bs)
    db.commit()
    return {"detail": "Supprimé"}


# ── Événements Redoutés ───────────────────────────────────────────────────────

@router.get("/evenements-redoutes", response_model=List[EvenementRedouteResponse])
def list_evenements_redoutes(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return db.query(EvenementRedoute).order_by(EvenementRedoute.created_at.desc()).all()


@router.post("/evenements-redoutes", response_model=EvenementRedouteResponse, status_code=201)
def create_evenement_redoute(
    data: EvenementRedouteCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_write),
):
    er = EvenementRedoute(**data.model_dump())
    db.add(er)
    db.commit()
    db.refresh(er)
    return er


@router.delete("/evenements-redoutes/{er_id}")
def delete_evenement_redoute(
    er_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_write),
):
    er = db.query(EvenementRedoute).filter(EvenementRedoute.id == er_id).first()
    if not er:
        raise HTTPException(status_code=404, detail="Événement redouté non trouvé")
    db.delete(er)
    db.commit()
    return {"detail": "Supprimé"}


# ── Sources de Risques ────────────────────────────────────────────────────────

@router.get("/sources-risques", response_model=List[SourceRisqueResponse])
def list_sources_risques(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return db.query(SourceRisque).order_by(SourceRisque.created_at.desc()).all()


@router.post("/sources-risques", response_model=SourceRisqueResponse, status_code=201)
def create_source_risque(
    data: SourceRisqueCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_write),
):
    sr = SourceRisque(**data.model_dump())
    db.add(sr)
    db.commit()
    db.refresh(sr)
    return sr


@router.delete("/sources-risques/{sr_id}")
def delete_source_risque(
    sr_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_write),
):
    sr = db.query(SourceRisque).filter(SourceRisque.id == sr_id).first()
    if not sr:
        raise HTTPException(status_code=404, detail="Source de risque non trouvée")
    db.delete(sr)
    db.commit()
    return {"detail": "Supprimé"}


# ── Scénarios Stratégiques ────────────────────────────────────────────────────

@router.get("/scenarios-strategiques", response_model=List[ScenarioStrategiqueResponse])
def list_scenarios_strategiques(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return db.query(ScenarioStrategique).order_by(ScenarioStrategique.created_at.desc()).all()


@router.post("/scenarios-strategiques", response_model=ScenarioStrategiqueResponse, status_code=201)
def create_scenario_strategique(
    data: ScenarioStrategiqueCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_write),
):
    ss = ScenarioStrategique(**data.model_dump())
    db.add(ss)
    db.commit()
    db.refresh(ss)
    return ss


@router.delete("/scenarios-strategiques/{ss_id}")
def delete_scenario_strategique(
    ss_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_write),
):
    ss = db.query(ScenarioStrategique).filter(ScenarioStrategique.id == ss_id).first()
    if not ss:
        raise HTTPException(status_code=404, detail="Scénario stratégique non trouvé")
    db.delete(ss)
    db.commit()
    return {"detail": "Supprimé"}


# ── Scénarios Opérationnels ───────────────────────────────────────────────────

@router.get("/scenarios-operationnels", response_model=List[ScenarioOperationnelResponse])
def list_scenarios_operationnels(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return db.query(ScenarioOperationnel).order_by(ScenarioOperationnel.created_at.desc()).all()


@router.post("/scenarios-operationnels", response_model=ScenarioOperationnelResponse, status_code=201)
def create_scenario_operationnel(
    data: ScenarioOperationnelCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_write),
):
    so = ScenarioOperationnel(**data.model_dump())
    db.add(so)
    db.commit()
    db.refresh(so)
    return so


@router.delete("/scenarios-operationnels/{so_id}")
def delete_scenario_operationnel(
    so_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_write),
):
    so = db.query(ScenarioOperationnel).filter(ScenarioOperationnel.id == so_id).first()
    if not so:
        raise HTTPException(status_code=404, detail="Scénario opérationnel non trouvé")
    db.delete(so)
    db.commit()
    return {"detail": "Supprimé"}


# ── Stats globales EBIOS ──────────────────────────────────────────────────────

@router.get("/stats")
def get_ebios_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    bs_count = db.query(BienSupport).count()
    er_count = db.query(EvenementRedoute).count()
    sr_count = db.query(SourceRisque).count()
    ss_count = db.query(ScenarioStrategique).count()
    so_count = db.query(ScenarioOperationnel).count()
    ptr_total = db.query(ActionPTR).count()
    ptr_terminees = db.query(ActionPTR).filter(ActionPTR.statut == "Terminée").count()

    def progress(actual, target):
        return min(round(actual / target * 100), 100) if target > 0 else 0

    a1 = progress(bs_count + er_count, 8)
    a2 = progress(sr_count, 5)
    a3 = progress(ss_count, 6)
    a4 = progress(so_count, 4)
    a5 = progress(ptr_terminees, ptr_total) if ptr_total > 0 else 0

    return {
        "ateliers": [
            {"num": 1, "progress": a1, "count_actual": bs_count + er_count, "count_total": 8},
            {"num": 2, "progress": a2, "count_actual": sr_count, "count_total": 5},
            {"num": 3, "progress": a3, "count_actual": ss_count, "count_total": 6},
            {"num": 4, "progress": a4, "count_actual": so_count, "count_total": 4},
            {"num": 5, "progress": a5, "count_actual": ptr_terminees, "count_total": ptr_total},
        ],
        "biens_supports": bs_count,
        "evenements_redoutes": er_count,
        "sources_risques": sr_count,
        "scenarios_strategiques": ss_count,
        "scenarios_operationnels": so_count,
    }
