from django.db import models
from django.contrib.auth import get_user_model

User = get_user_model()

class Project(models.Model):
    name       = models.CharField(max_length=255)
    owner      = models.ForeignKey(User, on_delete=models.CASCADE, related_name='owned_projects')
    members    = models.ManyToManyField(User, related_name='projects', blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        indexes = [models.Index(fields=['owner'])]

    def __str__(self):
        return self.name

class Task(models.Model):
    class Status(models.TextChoices):
        TODO        = 'todo',        'Todo'
        IN_PROGRESS = 'in_progress', 'In Progress'
        DONE        = 'done',        'Done'

    class Priority(models.TextChoices):
        LOW    = 'low',    'Low'
        MEDIUM = 'medium', 'Medium'
        HIGH   = 'high',   'High'

    project    = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='tasks')
    assignee   = models.ForeignKey(User, null=True, blank=True, on_delete=models.SET_NULL, related_name='assigned_tasks')
    title      = models.CharField(max_length=255)
    status     = models.CharField(max_length=20, choices=Status.choices, default=Status.TODO)
    priority   = models.CharField(max_length=10, choices=Priority.choices, default=Priority.MEDIUM)
    due_date   = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        indexes = [
            models.Index(fields=['project', 'status']),
            models.Index(fields=['assignee']),
        ]

    def __str__(self):
        return self.title
