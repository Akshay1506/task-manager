from rest_framework.permissions import BasePermission

class IsAdminOrManager(BasePermission):
    def has_permission(self, request, view):
        return request.user.role in ('admin', 'manager')

class IsProjectMember(BasePermission):
    def has_object_permission(self, request, view, obj):
        project = obj if hasattr(obj, 'members') else obj.project
        return (
            request.user == project.owner or
            project.members.filter(pk=request.user.pk).exists()
        )
