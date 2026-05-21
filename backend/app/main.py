from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import init_db
from app.routers import auth, dashboard, risques, incidents, actions_ptr, cmmi, uploads, kpi, rapport

app = FastAPI(
    title="DISI Risk Manager API",
    version="2.0.0",
    description="API de gestion des risques cybernétiques — DISI/UCAD",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(dashboard.router)
app.include_router(risques.router)
app.include_router(incidents.router)
app.include_router(actions_ptr.router)
app.include_router(cmmi.router)
app.include_router(uploads.router)
app.include_router(kpi.router)
app.include_router(rapport.router)


@app.on_event("startup")
def on_startup():
    init_db()


@app.get("/api/health")
def health():
    return {"status": "ok", "version": "2.0.0"}
