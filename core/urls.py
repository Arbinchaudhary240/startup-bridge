from django.urls import path
from .views import (
    UserRegisterView,
    ProfileViewSet,
)

urlpatterns = [
    path("register/", UserRegisterView.as_view(), name="user-register"),
    path("profile/<uuid:pk>/", ProfileViewSet.as_view({"get": "retrieve", "put": "update", "delete": "destroy"}), name="profile-detail"),

]