from sqlalchemy import Column, Integer, Float, String, Text, DateTime, ForeignKey
from sqlalchemy.sql import func
from app.database import Base


class EvaluationCMMI(Base):
    __tablename__ = "evaluations_cmmi"

    id = Column(Integer, primary_key=True, index=True)
    date_evaluation = Column(DateTime(timezone=True), server_default=func.now())
    score_global = Column(Float)
    scores_json = Column(Text)
    cible_json = Column(Text, nullable=True)
    notes = Column(Text, nullable=True)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=True)
