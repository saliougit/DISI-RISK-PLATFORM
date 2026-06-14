import io
from datetime import datetime
from typing import Optional
from fastapi import APIRouter, Depends, Response, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.auth.jwt import get_current_user, get_user_from_token
from app.models.user import User
from app.models.risque import Risque
from app.models.incident import Incident
from app.models.action_ptr import ActionPTR
from app.models.evaluation import EvaluationCMMI
from app.models.autres import ConnexionLog

router = APIRouter(prefix="/api/rapport", tags=["Rapport SSI"])


def html_rapport(db: Session) -> str:
    risques = db.query(Risque).order_by(Risque.created_at.desc()).all()
    incidents = db.query(Incident).order_by(Incident.created_at.desc()).all()
    actions = db.query(ActionPTR).all()
    evaluation = db.query(EvaluationCMMI).order_by(EvaluationCMMI.date_evaluation.desc()).first()

    total_risques = len(risques)
    critiques = sum(1 for r in risques if r.niveau == "Critique")
    traites = sum(1 for r in risques if r.statut == "Traité")
    incidents_ouverts = sum(1 for i in incidents if i.statut in ("Ouvert", "En cours"))
    ptr_total = len(actions)
    ptr_terminees = sum(1 for a in actions if a.statut == "Terminée")
    score_cmmi = evaluation.score_global if evaluation else "N/A"

    rows = "".join(
        f"<tr><td>{r.nom}</td><td>{r.niveau or '-'}</td><td>{r.statut or '-'}</td><td>{r.responsable or '-'}</td></tr>"
        for r in risques
    )

    return f"""<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Rapport SSI - DISI/UCAD</title>
<style>
  body {{ font-family: 'DejaVu Sans', sans-serif; margin: 40px; color: #333; }}
  h1 {{ color: #1a365d; border-bottom: 2px solid #1a365d; padding-bottom: 10px; }}
  h2 {{ color: #2c5282; margin-top: 30px; }}
  .header {{ text-align: center; margin-bottom: 40px; }}
  .stats {{ display: flex; gap: 15px; flex-wrap: wrap; margin: 20px 0; }}
  .stat {{ background: #ebf4ff; padding: 15px; border-radius: 8px; flex: 1; min-width: 120px; text-align: center; }}
  .stat .value {{ font-size: 28px; font-weight: bold; color: #2b6cb0; }}
  .stat .label {{ font-size: 12px; color: #666; }}
  table {{ width: 100%; border-collapse: collapse; margin: 15px 0; }}
  th {{ background: #2b6cb0; color: white; padding: 10px; text-align: left; }}
  td {{ padding: 8px 10px; border-bottom: 1px solid #e2e8f0; }}
  tr:nth-child(even) {{ background: #f7fafc; }}
  .footer {{ margin-top: 50px; font-size: 11px; color: #999; text-align: center; border-top: 1px solid #ddd; padding-top: 15px; }}
</style></head>
<body>
<div class="header">
  <h1>Rapport SSI — DISI/UCAD</h1>
  <p>Généré le {datetime.now().strftime("%d/%m/%Y à %H:%M")}</p>
</div>
<div class="stats">
  <div class="stat"><div class="value">{total_risques}</div><div class="label">Risques</div></div>
  <div class="stat"><div class="value">{critiques}</div><div class="label">Critiques</div></div>
  <div class="stat"><div class="value">{traites}/{total_risques}</div><div class="label">Traités</div></div>
  <div class="stat"><div class="value">{incidents_ouverts}</div><div class="label">Incidents ouverts</div></div>
  <div class="stat"><div class="value">{ptr_terminees}/{ptr_total}</div><div class="label">PTR</div></div>
  <div class="stat"><div class="value">{score_cmmi}</div><div class="label">Score CMMI</div></div>
</div>
<h2>Registre des risques</h2>
<table><tr><th>Nom</th><th>Niveau</th><th>Statut</th><th>Responsable</th></tr>{rows}</table>
<h2>Bilan CMMI</h2>
<p>Score global: <strong>{score_cmmi}</strong>/5</p>
<h2>Plan de traitement</h2>
<p>Progression: {ptr_terminees}/{ptr_total} actions terminées ({round(ptr_terminees/ptr_total*100) if ptr_total else 0}%)</p>
<div class="footer">Rapport généré automatiquement par la Plateforme de Gestion des Risques Cybernétiques DISI/UCAD</div>
</body></html>"""


from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

auth_scheme = HTTPBearer(auto_error=False)


@router.get("/generate")
def generate_rapport(
    db: Session = Depends(get_db),
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(auth_scheme),
    token: Optional[str] = Query(None),
):
    current_user = None
    if credentials:
        current_user = get_user_from_token(credentials.credentials, db)
    elif token:
        current_user = get_user_from_token(token, db)

    if not current_user:
        from fastapi.responses import JSONResponse
        return JSONResponse(status_code=401, content={"detail": "Authentification requise"})

    html = html_rapport(db)

    try:
        from weasyprint import HTML
        buf = io.BytesIO()
        HTML(string=html).write_pdf(buf)
        buf.seek(0)
        return Response(
            content=buf.getvalue(),
            media_type="application/pdf",
            headers={"Content-Disposition": "attachment; filename=rapport_ssi.pdf"},
        )
    except Exception as e:
        import traceback
        print(f"[RAPPORT] weasyprint failed: {e}\n{traceback.format_exc()}")
        from fastapi.responses import HTMLResponse
        return HTMLResponse(
            content=html,
            headers={"Content-Disposition": "attachment; filename=rapport_ssi.html"},
        )
