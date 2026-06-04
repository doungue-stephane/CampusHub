from uuid import UUID

from fastapi import APIRouter, Depends, Query, WebSocket, WebSocketDisconnect, status
from jose import JWTError
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db, AsyncSessionLocal
from app.core.dependencies import get_current_user
from app.core.security import decode_token
from app.core.websocket_manager import manager
from app.modules.mentoring import service
from app.modules.mentoring.models import MentoringMessage, MentoringPair
from app.modules.mentoring.schemas import (
    MentorDashboard,
    MessageCreate,
    MessagePublic,
    PairCreate,
    PairPublic,
    PairStatusUpdate,
    SessionCreate,
    SessionPublic,
    SessionUpdate,
)
from app.modules.users.models import User

router = APIRouter()


# ── Suggestions ───────────────────────────────────────────

@router.get(
    "/suggestions",
    summary="Mentors recommandés pour moi par l'IA",
)
async def mentor_suggestions(
    top_k: int = Query(default=5, ge=1, le=20),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return await service.get_mentor_suggestions(current_user.id, db, top_k)


# ── Paires ────────────────────────────────────────────────

@router.post(
    "/pairs",
    response_model=PairPublic,
    status_code=status.HTTP_201_CREATED,
    summary="Créer une paire mentor / mentoré",
)
async def create_pair(
    data: PairCreate,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_user),
):
    return await service.create_pair(data, db)


@router.get(
    "/pairs/me",
    response_model=list[PairPublic],
    summary="Mes paires de mentorat",
)
async def my_pairs(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return await service.get_my_pairs(current_user.id, db)


@router.patch(
    "/pairs/{pair_id}",
    response_model=PairPublic,
    summary="Changer le statut d'une paire",
)
async def update_pair(
    pair_id: UUID,
    data: PairStatusUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return await service.update_pair_status(pair_id, data, current_user.id, db)


# ── Sessions ──────────────────────────────────────────────

@router.post(
    "/sessions",
    response_model=SessionPublic,
    status_code=status.HTTP_201_CREATED,
    summary="Planifier une session de mentorat",
)
async def create_session(
    data: SessionCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return await service.create_session(data, current_user.id, db)


@router.get(
    "/pairs/{pair_id}/sessions",
    response_model=list[SessionPublic],
    summary="Sessions d'une paire",
)
async def pair_sessions(
    pair_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return await service.get_pair_sessions(pair_id, current_user.id, db)


@router.patch(
    "/sessions/{session_id}",
    response_model=SessionPublic,
    summary="Mettre à jour une session",
)
async def update_session(
    session_id: UUID,
    data: SessionUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return await service.update_session(session_id, data, current_user.id, db)


# ── Messages HTTP (fallback polling) ─────────────────────

@router.get(
    "/pairs/{pair_id}/messages",
    response_model=list[MessagePublic],
    summary="Historique de messages (polling)",
)
async def get_messages(
    pair_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return await service.get_messages(pair_id, current_user.id, db)


@router.post(
    "/pairs/{pair_id}/messages",
    response_model=MessagePublic,
    status_code=status.HTTP_201_CREATED,
    summary="Envoyer un message (polling)",
)
async def send_message(
    pair_id: UUID,
    data: MessageCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return await service.send_message(pair_id, data, current_user.id, db)


# ── Dashboard ─────────────────────────────────────────────

@router.get(
    "/dashboard",
    response_model=MentorDashboard,
    summary="Tableau de bord du mentor",
)
async def mentor_dashboard(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return await service.get_mentor_dashboard(current_user.id, db)


# ── WebSocket — Chat temps réel ───────────────────────────

@router.websocket("/pairs/{pair_id}/ws")
async def websocket_chat(
    pair_id: UUID,
    websocket: WebSocket,
    token: str,
):
    """
    WebSocket de chat temps réel.
    Connexion : ws://localhost:8000/mentoring/pairs/{pair_id}/ws?token=<access_token>

    Message entrant  : { "content": "Bonjour !" }
    Message sortant  : { "id": "...", "sender_id": "...", "content": "...", "sent_at": "..." }
    """
    # Authentification JWT
    try:
        payload = decode_token(token)
        user_id = UUID(payload.get("sub"))
    except (JWTError, Exception):
        await websocket.close(code=4001, reason="Token invalide")
        return

    # Vérification appartenance à la paire
    async with AsyncSessionLocal() as db:
        result = await db.execute(
            select(MentoringPair).where(MentoringPair.id == pair_id)
        )
        pair = result.scalar_one_or_none()

        if not pair or (pair.mentor_id != user_id and pair.mentee_id != user_id):
            await websocket.close(code=4003, reason="Accès refusé")
            return

        if pair.status != "active":
            await websocket.close(code=4004, reason="Paire inactive")
            return

    # Connexion acceptée
    await manager.connect(websocket, pair_id, user_id)

    try:
        while True:
            data = await websocket.receive_json()
            content = data.get("content", "").strip()

            if not content:
                continue

            if len(content) > 2000:
                await websocket.send_json({
                    "error": "Message trop long (max 2000 caractères)"
                })
                continue

            # Persister en BDD
            async with AsyncSessionLocal() as db:
                message = MentoringMessage(
                    pair_id=pair_id,
                    sender_id=user_id,
                    content=content,
                )
                db.add(message)
                await db.commit()
                await db.refresh(message)

            # Diffuser à la paire
            await manager.send_to_pair(pair_id, {
                "id": str(message.id),
                "pair_id": str(pair_id),
                "sender_id": str(user_id),
                "content": message.content,
                "sent_at": message.sent_at.isoformat(),
                "read_at": None,
            })

    except WebSocketDisconnect:
        manager.disconnect(pair_id, user_id)
