from rest_framework import viewsets, filters, permissions
from .models import Task, Project
from .serializers import TaskSerializer, ProjectSerializer
from .permissions import IsProjectMember

class ProjectViewSet(viewsets.ModelViewSet):
    serializer_class   = ProjectSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return (
            Project.objects
            .filter(members=self.request.user)
            .select_related('owner')
            .prefetch_related('members')
        )

    def perform_create(self, serializer):
        project = serializer.save(owner=self.request.user)
        project.members.add(self.request.user)

class TaskViewSet(viewsets.ModelViewSet):
    serializer_class   = TaskSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends    = [filters.SearchFilter, filters.OrderingFilter]
    search_fields      = ['title']
    ordering_fields    = ['created_at', 'priority', 'due_date']

    def get_queryset(self):
        qs = (
            Task.objects
            .filter(project__members=self.request.user)
            .select_related('project', 'assignee')
            .prefetch_related('project__members')
            .order_by('-created_at')
        )
        project_id = self.request.query_params.get('project')
        if project_id:
            qs = qs.filter(project_id=project_id)
        return qs
