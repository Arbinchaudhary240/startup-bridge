from rest_framework import generics
from rest_framework.filters import SearchFilter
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
    queryset = Idea.objects.order_by("-created_at")
    serializer_class = IdeaSerializer
    permission_classes = [AllowAny]
    filter_backends = [SearchFilter]
    search_fields = [
        "title",
        "description",
        "owner__username",
        "owner__first_name",
        "owner__last_name",
    ]


class OwnerIdeaListView(generics.ListAPIView):
    serializer_class = IdeaSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Idea.objects.filter(owner=self.request.user).order_by("-created_at")