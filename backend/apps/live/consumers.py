"""WebSocket consumer for live sessions."""

import json

from channels.db import database_sync_to_async
from channels.generic.websocket import AsyncJsonWebsocketConsumer


class LiveSessionConsumer(AsyncJsonWebsocketConsumer):
    """Real-time communication for live sessions."""

    async def connect(self):
        self.room_id = self.scope["url_route"]["kwargs"]["room_id"]
        self.room_group_name = f"live_{self.room_id}"

        user = self.scope.get("user")
        if not user or user.is_anonymous:
            await self.close()
            return

        await self.channel_layer.group_add(self.room_group_name, self.channel_name)
        await self.accept()

        # Notify room of new participant
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                "type": "user_joined",
                "user_id": str(user.id),
                "user_name": f"{user.first_name} {user.last_name}",
                "user_role": user.role,
            },
        )

    async def disconnect(self, close_code):
        user = self.scope.get("user")
        if user and not user.is_anonymous:
            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    "type": "user_left",
                    "user_id": str(user.id),
                    "user_name": f"{user.first_name} {user.last_name}",
                },
            )
        await self.channel_layer.group_discard(self.room_group_name, self.channel_name)

    async def receive_json(self, content):
        msg_type = content.get("type", "chat_message")
        user = self.scope["user"]

        if msg_type == "chat_message":
            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    "type": "chat_message",
                    "user_id": str(user.id),
                    "user_name": f"{user.first_name} {user.last_name}",
                    "message": content.get("message", ""),
                    "user_role": user.role,
                },
            )
        elif msg_type == "raise_hand":
            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    "type": "hand_raised",
                    "user_id": str(user.id),
                    "user_name": f"{user.first_name} {user.last_name}",
                },
            )

    async def chat_message(self, event):
        await self.send_json(event)

    async def user_joined(self, event):
        await self.send_json(event)

    async def user_left(self, event):
        await self.send_json(event)

    async def hand_raised(self, event):
        await self.send_json(event)

    async def session_ended(self, event):
        await self.send_json(event)
