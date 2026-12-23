from rest_framework import viewsets, generics
from rest_framework.permissions import IsAuthenticated, AllowAny

from .serializers import UserSerializer, ProfileSerializer, IdeaSerializer
from .models import User, Profile, Idea

class UserRegisterView(generics.CreateAPIView):
    serializer_class = UserSerializer
    permission_classes = [AllowAny]

class UserProfileView(generics.RetrieveUpdateAPIView):
    
    serializer_class = ProfileSerializer
    permission_classes = (IsAuthenticated,)

    def get_object(self):
        return self.request.user.profile

class IdeaListView(generics.ListAPIView):
    queryset = Idea.objects.all()
    serializer_class = IdeaSerializer
    permission_classes = [AllowAny]


class OwnerIdeaListView(generics.ListAPIView):
    serializer_class = IdeaSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Idea.objects.filter(owner=self.request.user)