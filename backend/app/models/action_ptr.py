from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.sql import func
from app.database import Base


class ActionPTR(Base):
    __tablename__ = "actions_ptr"

    id = Column(Integer, primary_key=True, index=True)
    risque_id = Column(Integer, ForeignKey("risques.id"), nullable=False)
    description = Column(Text, nullable=False)
    responsable = Column(String(255))
    date_limite = Column(DateTime(timezone=True), nullable=True)
    statut = Column(String(50), default="Planifiée")
    created_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    completed_at = Column(DateTime(timezone=True), nullable=True)
