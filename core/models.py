from django.db import models
from django.conf import settings
import uuid
from django.contrib.auth.models import AbstractUser

class User(AbstractUser):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField(unique=True)

    def __str__(self):
        return self.username

class Profile(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="profile"
    )
    bio = models.TextField(blank=True, default="", max_length=250)
    skills = models.TextField(blank=True, default="", max_length=300)
    experience_level = models.CharField(
        max_length=20,
        blank=True
    )
    github_url = models.URLField(blank=True, max_length=200)
    portfolio_url = models.URLField(blank=True, max_length=200)

    def __str__(self):
        return self.user.username

class Idea(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="ideas"
    )
    title = models.CharField(max_length=200)
    description = models.TextField(max_length=500)
    problem = models.TextField(max_length=500)
    proposed_solution = models.TextField(blank=True, max_length=500)
    required_skills = models.TextField(blank=True, max_length=300)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.title