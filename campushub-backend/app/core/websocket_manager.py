from uuid import UUID
from fastapi import WebSocket


class ConnectionManager:
    """
    Gère les connexions WebSocket actives.
    Structure : {pair_id: {user_id: WebSocket}}
    """

    def __init__(self):
        self.active: dict[str, dict[str, WebSocket]] = {}

    async def connect(
        self, websocket: WebSocket, pair_id: UUID, user_id: UUID
    ) -> None:
        await websocket.accept()
        pair_key = str(pair_id)
        if pair_key not in self.active:
            self.active[pair_key] = {}
        self.active[pair_key][str(user_id)] = websocket

    def disconnect(self, pair_id: UUID, user_id: UUID) -> None:
        pair_key = str(pair_id)
        if pair_key in self.active:
            self.active[pair_key].pop(str(user_id), None)
            if not self.active[pair_key]:
                del self.active[pair_key]

    async def send_to_pair(
        self,
        pair_id: UUID,
        message: dict,
        exclude_user_id: UUID | None = None,
    ) -> None:
        pair_key = str(pair_id)
        if pair_key not in self.active:
            return
        for uid, ws in self.active[pair_key].items():
            if exclude_user_id and uid == str(exclude_user_id):
                continue
            try:
                await ws.send_json(message)
            except Exception:
                pass

    def is_online(self, pair_id: UUID, user_id: UUID) -> bool:
        return str(user_id) in self.active.get(str(pair_id), {})


# Instance globale partagée dans toute l'app
manager = ConnectionManager()
