# Plateforme de Gestion des Risques Cyber — DISI/UCAD

Outil de gestion des risques cybernétiques conforme **EBIOS RM** et **CMMI** pour la Direction des Infrastructures et des Systèmes d'Information de l'UCAD.

## Stack technique

| Composant | Technologie |
|-----------|-------------|
| Frontend | Next.js 14 (App Router) |
| Backend | FastAPI (Python 3.12) |
| Base de données | PostgreSQL 16 |
| Reverse proxy | Nginx |
| Déploiement | Docker Compose |

## Prérequis

- [Docker](https://docs.docker.com/get-docker/) ≥ 24
- [Docker Compose](https://docs.docker.com/compose/) ≥ 2.20

## Installation

### 1. Cloner le dépôt

```bash
git clone git@github.com:saliougit/DISI-RISK-PLATFORM.git
cd DISI-RISK-PLATFORM
```

### 2. Créer le fichier d'environnement backend

```bash
cp backend/.env.example backend/.env
```

> Si `.env.example` n'existe pas, créer `backend/.env` avec ce contenu :

```env
DATABASE_URL=postgresql://disi:disi2026@postgres:5432/disi_risks
SECRET_KEY=CHANGE_MOI_EN_PRODUCTION
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
MFA_ISSUER=DISI-UCAD
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASSWORD=
SMTP_FROM=noreply@disi.ucad.sn
UPLOAD_DIR=/app/uploads
```

> **Production** : changer `SECRET_KEY` pour une valeur aléatoire forte (`openssl rand -hex 32`).

### 3. Lancer l'application

```bash
docker compose up --build
```

Le premier démarrage prend ~3 minutes (build des images + téléchargement des dépendances).

### 4. Accéder à la plateforme

| URL | Description |
|-----|-------------|
| http://localhost | Application web |
| http://localhost/api/docs | Documentation API (Swagger) |

## Compte par défaut

Un compte administrateur est créé automatiquement au premier démarrage :

| Champ | Valeur |
|-------|--------|
| Email | `admin@disi.ucad.sn` |
| Mot de passe | `admin2026` |
| Rôle | `admin` |

> **Changer le mot de passe après la première connexion.**

## MFA obligatoire

Les rôles **admin** et **rssi** doivent configurer l'authentification à deux facteurs (TOTP) lors de leur première connexion. La plateforme affiche un QR code à scanner avec Google Authenticator, Authy ou toute application TOTP compatible.

Les utilisateurs avec le rôle **consultant** n'ont pas d'obligation MFA.

## Rôles

| Rôle | Accès |
|------|-------|
| `admin` | Accès total — gestion des utilisateurs, configuration |
| `rssi` | Accès total sauf gestion des utilisateurs |
| `consultant` | Lecture seule sur les risques et incidents |

## Structure du projet

```
DISI-RISK-PLATFORM/
├── backend/          # API FastAPI
│   ├── app/
│   │   ├── models/   # Modèles SQLAlchemy
│   │   ├── routers/  # Endpoints API
│   │   ├── schemas/  # Schémas Pydantic
│   │   └── auth/     # JWT + RBAC
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/         # Application Next.js
│   ├── src/app/      # Pages (App Router)
│   └── Dockerfile
├── nginx/            # Configuration reverse proxy
└── docker-compose.yml
```

## Commandes utiles

```bash
# Démarrer (sans rebuild)
docker compose up -d

# Arrêter
docker compose down

# Voir les logs backend
docker compose logs -f backend

# Forcer un rebuild complet (après modification du code)
docker compose build --no-cache
docker compose up -d

# Réinitialiser la base de données (supprime toutes les données)
docker compose down -v
docker compose up --build
```

## Modules fonctionnels

- **Tableau de bord** — indicateurs clés, alertes, tendances
- **Risques** — registre des risques avec matrice d'impact/probabilité
- **Incidents** — suivi et gestion des incidents de sécurité
- **EBIOS RM** — 5 ateliers de la méthode (biens supports, événements redoutés, sources de risque, scénarios stratégiques et opérationnels)
- **CMMI** — évaluation de maturité sur 8 domaines (5 niveaux)
- **PTR** — Plan de Traitement des Risques avec suivi des actions
- **KPI** — indicateurs de performance avec seuils d'alerte configurables
- **Gouvernance** — piliers de gouvernance SSI
- **Rapports** — génération PDF du rapport SSI complet
