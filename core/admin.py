from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User, Profile, Idea

admin.site.register(User, UserAdmin)