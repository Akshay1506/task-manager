import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from .models import Task
from .serializers import TaskSerializer

class TaskConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.project_id = self.scope['url_route']['kwargs']['project_id']
        self.group_name = f'project_{self.project_id}'
        await self.channel_layer.group_add(self.group_name, self.channel_name)
        await self.accept()

    async def disconnect(self, code):
        await self.channel_layer.group_discard(self.group_name, self.channel_name)

    async def receive(self, text_data):
        data    = json.loads(text_data)
        task_id = data.get('task_id')
        updates = data.get('updates', {})
        task    = await self.update_task(task_id, updates)
        await self.channel_layer.group_send(
            self.group_name,
            {'type': 'task_update', 'task': TaskSerializer(task).data}
        )

    async def task_update(self, event):
        await self.send(text_data=json.dumps({'type': 'task_update', 'task': event['task']}))

    @database_sync_to_async
    def update_task(self, task_id, updates):
        task = Task.objects.select_related('project', 'assignee').get(pk=task_id)
        for field, value in updates.items():
            setattr(task, field, value)
        task.save()
        return task
