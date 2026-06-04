
from contextlib import asynccontextmanager
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from sqlalchemy import select, func

from app.core.config import settings
from app.ai.matching import get_model
from app.modules.auth.router import router as auth_router
from app.modules.skills.router import router as skills_router
from app.modules.projects.router import router as projects_router
from app.modules.mentoring.router import router as mentoring_router
from app.modules.clubs.router import router as clubs_router
from app.modules.events.router import router as events_router
from app.modules.users.models import User
from app.core.database import AsyncSessionLocal
from app.core.security import hash_password


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Charge le modèle Sentence-BERT au démarrage
    print("⏳ Chargement du modèle Sentence-BERT...")
    get_model()
    print("✅ Modèle Sentence-BERT prêt.")
    # Seed d'un utilisateur admin si la table `users` est vide (utile en dev)
    admin_email = os.getenv("ADMIN_EMAIL", "alice@campushub.fr")
    admin_password = os.getenv("ADMIN_PASSWORD", "motdepasse123")
    async with AsyncSessionLocal() as session:
        try:
            result = await session.execute(select(func.count()).select_from(User))
            count = result.scalar_one()
            if count == 0:
                admin = User(
                    email=admin_email,
                    hashed_password=hash_password(admin_password),
                    first_name="Admin",
                    last_name="User",
                    role="admin",
                )
                session.add(admin)
                await session.commit()
                print(f"🧩 Utilisateur admin seedé: {admin_email}")
        except Exception:
            await session.rollback()
            raise
    yield
    print("🛑 Arrêt de l'application.")


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="Plateforme intelligente de matching compétences – projets – clubs – mentorat – événements",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"] if settings.DEBUG else ["https://campushub.fr"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ───────────────────────────────────────────────
app.include_router(auth_router,      prefix="/auth",      tags=["Auth"])
app.include_router(skills_router,    prefix="/skills",    tags=["Skills"])
app.include_router(projects_router,  prefix="/projects",  tags=["Projects"])
app.include_router(mentoring_router, prefix="/mentoring", tags=["Mentoring"])
app.include_router(clubs_router,     prefix="/clubs",     tags=["Clubs"])
app.include_router(events_router,    prefix="/events",    tags=["Events"])


@app.get("/health", tags=["System"])
async def health_check():
    return {
        "status": "ok",
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "environment": settings.ENVIRONMENT,
    }
