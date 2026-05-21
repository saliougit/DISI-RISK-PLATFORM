from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.sql import func
from app.database import Base


class Risque(Base):
    __tablename__ = "risques"

    id = Column(Integer, primary_key=True, index=True)
    nom = Column(String(255), nullable=False)
    source = Column(String(255))
    actif = Column(String(255))
    atelier = Column(String(100))
    vraisemblance = Column(Integer)
    impact = Column(Integer)
    niveau = Column(String(50))
    statut = Column(String(50), default="À traiter")
    traitement = Column(String(255))
    responsable = Column(String(255))
    description = Column(Text)
    mesures = Column(Text)
    risque_residuel_v = Column(Integer, nullable=True)
    risque_residuel_i = Column(Integer, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    created_by = Column(Integer, ForeignKey("users.id"), nullable=True)
