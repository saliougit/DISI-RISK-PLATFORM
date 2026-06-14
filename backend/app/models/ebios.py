from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.sql import func
from app.database import Base


class BienSupport(Base):
    __tablename__ = "ebios_biens_supports"

    id = Column(Integer, primary_key=True, index=True)
    nom = Column(String(255), nullable=False)
    type = Column(String(100))
    description = Column(Text)
    criticite = Column(Integer, default=1)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class EvenementRedoute(Base):
    __tablename__ = "ebios_evenements_redoutes"

    id = Column(Integer, primary_key=True, index=True)
    nom = Column(String(255), nullable=False)
    description = Column(Text)
    gravite = Column(Integer, default=1)
    biens_supports_ids = Column(Text, default="[]")  # JSON array of BienSupport IDs
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class SourceRisque(Base):
    __tablename__ = "ebios_sources_risques"

    id = Column(Integer, primary_key=True, index=True)
    nom = Column(String(255), nullable=False)
    type = Column(String(100))
    motivation = Column(Text)
    pertinence = Column(Integer, default=2)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class ScenarioStrategique(Base):
    __tablename__ = "ebios_scenarios_strategiques"

    id = Column(Integer, primary_key=True, index=True)
    nom = Column(String(255), nullable=False)
    source_risque_id = Column(Integer, ForeignKey("ebios_sources_risques.id"), nullable=True)
    objectif_vise = Column(String(255))
    vraisemblance = Column(Integer, default=1)
    gravite = Column(Integer, default=1)
    lien_risque_id = Column(Integer, ForeignKey("risques.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class ScenarioOperationnel(Base):
    __tablename__ = "ebios_scenarios_operationnels"

    id = Column(Integer, primary_key=True, index=True)
    nom = Column(String(255), nullable=False)
    mode_operatoire = Column(Text)
    bien_support_id = Column(Integer, ForeignKey("ebios_biens_supports.id"), nullable=True)
    niveau_menace = Column(Integer, default=1)
    scenario_strategique_id = Column(Integer, ForeignKey("ebios_scenarios_strategiques.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
