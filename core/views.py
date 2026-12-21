from rest_framework import viewsets, generics
from rest_framework.permissions import IsAuthenticated, AllowAny

from .serializers import UserSerializer, ProfileSerializer

class UserRegisterView(generics.CreateAPIView):
    serializer_class = UserSerializer
    permission_classes = [AllowAny]

class UserProfileView(generics.RetrieveUpdateAPIView):
    
    serializer_class = ProfileSerializer
    permission_classes = (IsAuthenticated,)

    def get_object(self):
        return self.request.user.profile