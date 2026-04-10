"""WebSocket consumers for messaging."""

import json

from channels.db import database_sync_to_async
from channels.generic.websocket import AsyncJsonWebsocketConsumer


class ChatConsumer(AsyncJsonWebsocketConsumer):
    """Real-time chat consumer for direct messaging."""

    async def connect(self):
        self.conversation_id = self.scope["url_route"]["kwargs"]["conversation_id"]
        self.room_group_name = f"messages_{self.conversation_id}"

        user = self.scope.get("user")
        if not user or user.is_anonymous:
            await self.close()
            return

        if not await self.is_participant(user.id):
            await self.close()
            return

        await self.channel_layer.group_add(self.room_group_name, self.channel_name)
        await self.accept()

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(self.room_group_name, self.channel_name)

    async def receive_json(self, content):
        message_type = content.get("type", "chat_message")
        user = self.scope["user"]

        if message_type == "chat_message":
            message = await self.save_message(user.id, content.get("content", ""))
            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    "type": "chat_message",
                    "message": {
                        "id": str(message.id),
                        "sender_id": str(user.id),
                        "sender_name": f"{user.first_name} {user.last_name}",
                        "content": message.content,
                        "created_at": message.created_at.isoformat(),
                    },
                },
            )
        elif message_type == "typing":
            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    "type": "typing_indicator",
                    "user_id": str(user.id),
                    "user_name": f"{user.first_name} {user.last_name}",
                },
            )

    async def chat_message(self, event):
        await self.send_json({"type": "chat_message", "message": event["message"]})

    async def typing_indicator(self, event):
        await self.send_json({
            "type": "typing",
            "user_id": event["user_id"],
            "user_name": event["user_name"],
        })

    @database_sync_to_async
    def is_participant(self, user_id):
        from .models import Conversation
        return Conversation.objects.filter(id=self.conversation_id, participants=user_id).exists()

    @database_sync_to_async
    def save_message(self, user_id, content):
        from .models import Conversation, DirectMessage
        from django.utils import timezone

        message = DirectMessage.objects.create(
            conversation_id=self.conversation_id,
            sender_id=user_id,
            content=content,
        )
        Conversation.objects.filter(id=self.conversation_id).update(
            last_message_at=timezone.now()
        )
        return message
