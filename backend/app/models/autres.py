from sqlalchemy import Column, Integer, String, DateTime, Text
from sqlalchemy.sql import func
from app.database import Base


class KpiSeuil(Base):
    __tablename__ = "kpi_seuils"

    id = Column(Integer, primary_key=True, index=True)
    indicateur = Column(String(255), nullable=False, unique=True)
    seuil_alerte = Column(Integer, nullable=False)
    description = Column(Text, nullable=True)
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


class ConnexionLog(Base):
    __tablename__ = "connexion_logs"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), nullable=False)
    ip_address = Column(String(50))
    resultat = Column(String(20))
    date = Column(DateTime(timezone=True), server_default=func.now())


class RisqueHistorique(Base):
    __tablename__ = "risques_historique"

    id = Column(Integer, primary_key=True, index=True)
    risque_id = Column(Integer, nullable=False)
    champ_modifie = Column(String(100))
    ancienne_valeur = Column(Text, nullable=True)
    nouvelle_valeur = Column(Text, nullable=True)
    modifie_par = Column(Integer, nullable=True)
    date_modification = Column(DateTime(timezone=True), server_default=func.now())
