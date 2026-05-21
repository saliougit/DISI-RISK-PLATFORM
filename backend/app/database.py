from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase
from app.config import get_settings

settings = get_settings()

engine = create_engine(settings.database_url)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    pass


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        from app.models.user import User
        from app.auth.jwt import get_password_hash

        if db.query(User).count() == 0:
            admin = User(
                email="admin@disi.ucad.sn",
                nom="Admin DISI",
                role="admin",
                password_hash=get_password_hash("admin2026"),
                is_active=True,
            )
            db.add(admin)
            db.commit()
            print("[INIT] Compte admin créé : admin@disi.ucad.sn / admin2026")
    finally:
        db.close()
