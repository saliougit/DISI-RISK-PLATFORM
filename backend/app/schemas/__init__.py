from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel


class UserBase(BaseModel):
    email: str
    nom: str
    role: str = "consultant"


class UserCreate(UserBase):
    password: str


class UserResponse(UserBase):
    id: int
    is_active: bool
    mfa_enabled: bool
    last_login: Optional[datetime] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class UserUpdate(BaseModel):
    nom: Optional[str] = None
    email: Optional[str] = None
    role: Optional[str] = None
    is_active: Optional[bool] = None


class LoginRequest(BaseModel):
    email: str
    password: str


class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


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


class RisqueUpdate(BaseModel):
    nom: Optional[str] = None
    source: Optional[str] = None
    actif: Optional[str] = None
    vraisemblance: Optional[int] = None
    impact: Optional[int] = None
    statut: Optional[str] = None
    traitement: Optional[str] = None
    responsable: Optional[str] = None
    description: Optional[str] = None
    mesures: Optional[str] = None


class RisqueResponse(RisqueCreate):
    id: int
    niveau: Optional[str] = None
    statut: Optional[str] = None
    risque_residuel_v: Optional[int] = None
    risque_residuel_i: Optional[int] = None
    created_by: Optional[int] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class IncidentCreate(BaseModel):
    titre: str
    description: Optional[str] = None
    type: Optional[str] = None
    gravite: Optional[str] = None
    actif_affecte: Optional[str] = None
    risque_id: Optional[int] = None
    lecons_apprises: Optional[str] = None


class IncidentUpdate(BaseModel):
    titre: Optional[str] = None
    description: Optional[str] = None
    type: Optional[str] = None
    gravite: Optional[str] = None
    statut: Optional[str] = None
    lecons_apprises: Optional[str] = None


class IncidentResponse(IncidentCreate):
    id: int
    statut: Optional[str] = None
    created_by: Optional[int] = None
    created_at: Optional[datetime] = None
    resolved_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class ActionPTRCreate(BaseModel):
    risque_id: int
    mesure: str
    responsable: Optional[str] = None
    date_limite: Optional[str] = None


class ActionPTRUpdate(BaseModel):
    statut: Optional[str] = None
    responsable: Optional[str] = None
    date_limite: Optional[str] = None


class ActionPTRResponse(ActionPTRCreate):
    id: int
    statut: Optional[str] = None
    created_by: Optional[int] = None
    created_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class EvaluationCMMICreate(BaseModel):
    scores_json: str
    notes: Optional[str] = None


class EvaluationCMMIResponse(BaseModel):
    id: int
    date_evaluation: Optional[datetime] = None
    score_global: Optional[float] = None
    scores_json: Optional[str] = None
    notes: Optional[str] = None
    created_by: Optional[int] = None

    class Config:
        from_attributes = True


class RepartitionItem(BaseModel):
    label: str
    value: int
    color: str


class DashboardStats(BaseModel):
    total_risques: int = 0
    risques_identifies: int = 0
    risques_critiques: int = 0
    risques_eleves: int = 0
    incidents_ouverts: int = 0
    incidents_en_cours: int = 0
    actions_ptr_total: int = 0
    actions_ptr_retard: int = 0
    score_cmmi: float = 0
    avancement_ptr: int = 0
    repartition_par_type: List[RepartitionItem] = []
