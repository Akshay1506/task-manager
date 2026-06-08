from rest_framework import serializers
from .models import User
from dj_rest_auth.registration.serializers import RegisterSerializer as DjRestAuthRegisterSerializer

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model  = User
        fields = ['id', 'username', 'email', 'role']

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model  = User
        fields = ['username', 'email', 'password', 'role']

    def create(self, validated_data):
        role = validated_data.pop('role', 'member')
        user = User.objects.create_user(**validated_data)
        user.role = role
        user.save()
        return user

class CustomRegisterSerializer(DjRestAuthRegisterSerializer):
    role = serializers.ChoiceField(choices=User.Role.choices, required=False, initial='member')

    def get_cleaned_data(self):
        data = super().get_cleaned_data()
        data['role'] = self.validated_data.get('role', 'member')
        return data

    def save(self, request):
        user = super().save(request)
        user.role = self.validated_data.get('role', 'member')
        user.save()
        return user
