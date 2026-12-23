from django.urls import path
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
    TokenBlacklistView,
)
from .views import (
    IdeaListView,
    OwnerIdeaListView,
    UserRegisterView,
    UserProfileView,
)

urlpatterns = [
    path("register/", UserRegisterView.as_view(), name="user-register"),
    path("profile/", UserProfileView.as_view(), name="profile-detail"),
    path("login/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("logout/", TokenBlacklistView.as_view(), name="token_blacklist"),
    path("ideas/", IdeaListView.as_view(), name="idea-list"),
    path("my-ideas/", OwnerIdeaListView.as_view(), name="owner-idea-list")
]