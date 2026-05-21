from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.sql import func
from app.database import Base


class Incident(Base):
    __tablename__ = "incidents"

    id = Column(Integer, primary_key=True, index=True)
    titre = Column(String(255), nullable=False)
    description = Column(Text)
    type = Column(String(100))
    gravite = Column(String(50))
    actif_affecte = Column(String(255))
    statut = Column(String(50), default="Ouvert")
    risque_id = Column(Integer, ForeignKey("risques.id"), nullable=True)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    resolved_at = Column(DateTime(timezone=True), nullable=True)
    lecons_apprises = Column(Text, nullable=True)
