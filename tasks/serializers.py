from rest_framework import serializers
from accounts.models import User
from accounts.serializers import UserSerializer
from .models import Project, Task

class ProjectSerializer(serializers.ModelSerializer):
    owner   = UserSerializer(read_only=True)
    members = UserSerializer(many=True, read_only=True)

    class Meta:
        model  = Project
        fields = ['id', 'name', 'owner', 'members', 'created_at']

    def create(self, validated_data):
        validated_data['owner'] = self.context['request'].user
        return super().create(validated_data)

class TaskSerializer(serializers.ModelSerializer):
    assignee    = UserSerializer(read_only=True)
    assignee_id = serializers.PrimaryKeyRelatedField(
        source='assignee', queryset=User.objects.all(),
        write_only=True, required=False, allow_null=True
    )

    class Meta:
        model  = Task
        fields = ['id','project','title','status','priority','due_date','assignee','assignee_id','created_at','updated_at']
