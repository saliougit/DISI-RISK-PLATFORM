from datetime import timedelta, datetime
import random
import io
import segno
from fastapi import APIRouter, Depends, HTTPException, status, Response
from sqlalchemy.orm import Session
from app.database import get_db
from app.auth.jwt import verify_password, get_password_hash, create_access_token, get_current_user
from app.auth.roles import require_role
from app.models.user import User
from app.models.autres import ConnexionLog
from app.schemas import LoginRequest, LoginResponse, UserResponse, UserCreate, UserUpdate
from app.config import get_settings
import pyotp

settings = get_settings()
router = APIRouter(prefix="/api/auth", tags=["Authentification"])

EMAIL_CODES: dict[str, dict] = {}


@router.post("/login")
def login(req: LoginRequest, response: Response, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == req.email).first()
    ip = response.headers.get("x-forwarded-for", "") or ""

    if not user or not verify_password(req.password, user.password_hash):
        db.add(ConnexionLog(email=req.email, ip_address=ip, resultat="Échec"))
        db.commit()

        recent_fails = db.query(ConnexionLog).filter(
            ConnexionLog.email == req.email,
            ConnexionLog.resultat == "Échec",
            ConnexionLog.date >= datetime.utcnow() - timedelta(minutes=15),
        ).count()
        if recent_fails >= 3:
            raise HTTPException(status_code=429, detail="Compte temporairement bloqué (15 min)")
        raise HTTPException(status_code=401, detail="Email ou mot de passe incorrect")

    MFA_REQUIRED_ROLES = {"admin", "rssi"}

    if user.mfa_enabled:
        temp_token = create_access_token(
            data={"sub": user.email, "role": user.role, "mfa_pending": True},
            expires_delta=timedelta(minutes=5),
        )
        return {"mfa_required": True, "temp_token": temp_token, "mfa_type": "totp"}

    if user.role in MFA_REQUIRED_ROLES and not user.mfa_enabled:
        temp_token = create_access_token(
            data={"sub": user.email, "role": user.role, "mfa_setup_pending": True},
            expires_delta=timedelta(minutes=15),
        )
        return {"mfa_setup_required": True, "temp_token": temp_token}

    user.last_login = datetime.utcnow()
    access_token = create_access_token(
        data={"sub": user.email, "role": user.role},
        expires_delta=timedelta(minutes=30),
    )
    db.add(ConnexionLog(email=user.email, ip_address=ip, resultat="Succès"))
    db.commit()

    return LoginResponse(access_token=access_token, user=user)


@router.post("/mfa/setup")
def setup_mfa(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    secret = pyotp.random_base32()
    current_user.mfa_secret = secret
    db.commit()

    uri = pyotp.totp.TOTP(secret).provisioning_uri(
        name=current_user.email,
        issuer_name=settings.mfa_issuer,
    )
    return {"secret": secret, "uri": uri}


@router.get("/mfa/qrcode")
def get_mfa_qrcode(
    current_user: User = Depends(get_current_user),
):
    if not current_user.mfa_secret:
        raise HTTPException(status_code=400, detail="MFA non configuré")
    uri = pyotp.totp.TOTP(current_user.mfa_secret).provisioning_uri(
        name=current_user.email,
        issuer_name=settings.mfa_issuer,
    )
    buf = io.BytesIO()
    segno.make(uri).save(buf, kind="png", scale=4)
    buf.seek(0)
    return Response(content=buf.getvalue(), media_type="image/png")


@router.post("/mfa/verify")
def verify_mfa_totp(
    code: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not current_user.mfa_secret:
        raise HTTPException(status_code=400, detail="MFA non configuré")
    totp = pyotp.TOTP(current_user.mfa_secret)
    if not totp.verify(code, valid_window=1):
        raise HTTPException(status_code=401, detail="Code MFA invalide")
    if not current_user.mfa_enabled:
        current_user.mfa_enabled = True
        db.commit()
    return {"detail": "Code vérifié"}


@router.post("/mfa/disable")
def disable_mfa(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    current_user.mfa_secret = None
    current_user.mfa_enabled = False
    db.commit()
    return {"detail": "MFA désactivé"}


@router.post("/mfa/forced-setup")
def forced_mfa_setup(temp_token: str, db: Session = Depends(get_db)):
    """Génère le secret TOTP pour un utilisateur privilégié contraint d'activer le MFA."""
    from jose import jwt, JWTError
    try:
        payload = jwt.decode(temp_token, settings.secret_key, algorithms=[settings.algorithm])
        if payload.get("mfa_setup_pending") is not True:
            raise HTTPException(status_code=401, detail="Token invalide")
        email = payload.get("sub")
    except JWTError:
        raise HTTPException(status_code=401, detail="Token invalide ou expiré")

    user = db.query(User).filter(User.email == email).first()
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur non trouvé")

    secret = pyotp.random_base32()
    user.mfa_secret = secret
    db.commit()

    uri = pyotp.totp.TOTP(secret).provisioning_uri(
        name=user.email,
        issuer_name=settings.mfa_issuer,
    )
    buf = io.BytesIO()
    segno.make(uri).save(buf, kind="png", scale=5)
    buf.seek(0)
    import base64
    qr_b64 = base64.b64encode(buf.read()).decode()
    return {"secret": secret, "uri": uri, "qr_base64": qr_b64}


@router.post("/mfa/forced-verify")
def forced_mfa_verify(temp_token: str, code: str, db: Session = Depends(get_db)):
    """Vérifie le code TOTP et finalise le setup MFA forcé — retourne un token complet."""
    from jose import jwt, JWTError
    try:
        payload = jwt.decode(temp_token, settings.secret_key, algorithms=[settings.algorithm])
        if payload.get("mfa_setup_pending") is not True:
            raise HTTPException(status_code=401, detail="Token invalide")
        email = payload.get("sub")
    except JWTError:
        raise HTTPException(status_code=401, detail="Token invalide ou expiré")

    user = db.query(User).filter(User.email == email).first()
    if not user or not user.mfa_secret:
        raise HTTPException(status_code=400, detail="MFA non configuré")

    totp = pyotp.TOTP(user.mfa_secret)
    if not totp.verify(code, valid_window=1):
        raise HTTPException(status_code=401, detail="Code MFA invalide")

    user.mfa_enabled = True
    user.last_login = datetime.utcnow()
    db.commit()

    access_token = create_access_token(
        data={"sub": user.email, "role": user.role},
        expires_delta=timedelta(minutes=30),
    )
    return LoginResponse(access_token=access_token, user=user)


@router.post("/mfa/email/send")
def send_email_code(
    email: str,
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.email == email).first()
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur non trouvé")

    code = f"{random.randint(100000, 999999)}"
    EMAIL_CODES[email] = {"code": code, "expires": datetime.utcnow() + timedelta(minutes=5)}

    print(f"[EMAIL MFA] Code for {email}: {code}")

    return {"detail": "Code envoyé par email"}


@router.post("/mfa/email/verify")
def verify_email_code(
    email: str,
    code: str,
    db: Session = Depends(get_db),
):
    stored = EMAIL_CODES.get(email)
    if not stored or stored["code"] != code:
        raise HTTPException(status_code=401, detail="Code invalide")
    if datetime.utcnow() > stored["expires"]:
        raise HTTPException(status_code=401, detail="Code expiré")
    del EMAIL_CODES[email]

    user = db.query(User).filter(User.email == email).first()
    access_token = create_access_token(
        data={"sub": user.email, "role": user.role},
        expires_delta=timedelta(minutes=30),
    )
    return LoginResponse(access_token=access_token, user=user)


@router.post("/login/mfa-complete")
def complete_mfa_login(
    temp_token: str,
    code: str,
    db: Session = Depends(get_db),
):
    from app.auth.jwt import oauth2_scheme
    from jose import jwt, JWTError
    try:
        payload = jwt.decode(temp_token, settings.secret_key, algorithms=[settings.algorithm])
        if payload.get("mfa_pending") is not True:
            raise HTTPException(status_code=401, detail="Token invalide")
        email = payload.get("sub")
    except JWTError:
        raise HTTPException(status_code=401, detail="Token invalide ou expiré")

    user = db.query(User).filter(User.email == email).first()
    if not user or not user.mfa_secret:
        raise HTTPException(status_code=400, detail="MFA non configuré")

    totp = pyotp.TOTP(user.mfa_secret)
    if not totp.verify(code, valid_window=1):
        raise HTTPException(status_code=401, detail="Code MFA invalide")

    user.last_login = datetime.utcnow()
    db.commit()

    access_token = create_access_token(
        data={"sub": user.email, "role": user.role},
        expires_delta=timedelta(minutes=30),
    )
    return LoginResponse(access_token=access_token, user=user)


@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user


@router.put("/me", response_model=UserResponse)
def update_me(
    data: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if data.nom is not None:
        current_user.nom = data.nom
    if data.email is not None:
        current_user.email = data.email
    db.commit()
    db.refresh(current_user)
    return current_user


@router.put("/me/password")
def change_password(
    old_password: str,
    new_password: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not verify_password(old_password, current_user.password_hash):
        raise HTTPException(status_code=400, detail="Mot de passe actuel incorrect")
    current_user.password_hash = get_password_hash(new_password)
    db.commit()
    return {"detail": "Mot de passe mis à jour"}


@router.get("/logs")
def get_connection_logs(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "rssi"])),
):
    return db.query(ConnexionLog).order_by(ConnexionLog.date.desc()).limit(100).all()


@router.post("/users", response_model=UserResponse)
def create_user(
    data: UserCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "rssi"])),
):
    exists = db.query(User).filter(User.email == data.email).first()
    if exists:
        raise HTTPException(status_code=400, detail="Email déjà utilisé")
    user = User(
        email=data.email,
        nom=data.nom,
        role=data.role,
        password_hash=get_password_hash(data.password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@router.get("/users", response_model=list[UserResponse])
def list_users(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "rssi"])),
):
    return db.query(User).all()


@router.delete("/users/{user_id}")
def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin"])),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur non trouvé")
    if user.id == current_user.id:
        raise HTTPException(status_code=400, detail="Impossible de supprimer son propre compte")
    db.delete(user)
    db.commit()
    return {"detail": "Utilisateur supprimé"}


@router.put("/users/{user_id}", response_model=UserResponse)
def update_user(
    user_id: int,
    data: UserUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "rssi"])),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur non trouvé")
    if data.nom is not None:
        user.nom = data.nom
    if data.email is not None:
        user.email = data.email
    if data.role is not None:
        user.role = data.role
    if data.is_active is not None:
        user.is_active = data.is_active
    db.commit()
    db.refresh(user)
    return user
