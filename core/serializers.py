from django.contrib.auth import get_user_model
from django.db import IntegrityError, transaction
from rest_framework import serializers
from .models import Profile, Idea
from django.contrib.auth.password_validation import validate_password

User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    username = serializers.CharField()
    email = serializers.EmailField()
    password = serializers.CharField(
        write_only=True,
        trim_whitespace=False,
        style={"input_type": "password"},
    )
    confirm_password = serializers.CharField(
        write_only=True,
        trim_whitespace=False,
        style={"input_type": "password"},
    )
    class Meta:
        model = User
        fields = [
            "username",
            "email",
            "first_name",
            "last_name",
            "password",
            "confirm_password",
        ]

        extra_kwargs = {
            "email": {"required": True},
            "first_name": {"required": True},
            "last_name": {"required": True},
            "password": {"write_only": True, "required": True},
            "confirm_password": {"write_only": True, "required": True},
        }

    def validate_email(self, value):
        value = value.strip().lower()
        if len(value) < 5:
            raise serializers.ValidationError(
                "Email must contain at least 5 characters."
            )
        if len(value) > 254:
            raise serializers.ValidationError(
                "Email cannot contain more than 254 characters."
            )
        if "@" not in value or "." not in value:
            raise serializers.ValidationError("Enter a valid email address.")
        
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("A user with this email already exists.")
        return value

    def validate_first_name(self, value):
        value = value.strip()
        if len(value) < 2:
            raise serializers.ValidationError(
                "First name must contain at least 2 characters."
            )
        if len(value) > 50:
            raise serializers.ValidationError(
                "First name cannot contain more than 50 characters."
            )
        return value

    def validate_last_name(self, value):
        value = value.strip()
        if len(value) < 2:
            raise serializers.ValidationError(
                "Last name must contain at least 2 characters."
            )
        if len(value) > 50:
            raise serializers.ValidationError(
                "Last name cannot contain more than 50 characters."
            )
        
        return value

    def validate_username(self, value):
        value = value.strip().lower()

        if len(value) < 3:
            raise serializers.ValidationError(
                "Username must contain at least 3 characters."
            )

        if len(value) > 30:
            raise serializers.ValidationError(
                "Username cannot contain more than 30 characters."
            )

        allowed = value.replace("_", "").replace(".", "")

        if not allowed.isalnum():
            raise serializers.ValidationError(
                "Username can contain only letters, numbers, underscores and dots."
            )

        if User.objects.filter(username__iexact=value).exists():
            raise serializers.ValidationError(
                "This username is already taken."
            )

        return value
    
    def validate(self, attrs):
        user = User(
            username=attrs.get("username"),
            email=attrs.get("email"),
            first_name=attrs.get("first_name"),
            last_name=attrs.get("last_name"),
        )

        if attrs.get("password") != attrs.get("confirm_password"):
            raise serializers.ValidationError(
                {"confirm_password": "Passwords do not match."}
            )

        validate_password(attrs.get("password"), user=user)

        return attrs

    def create(self, validated_data):
        validated_data.pop("confirm_password", None)
        try:
            with transaction.atomic():
                user = User.objects.create_user(**validated_data)
                Profile.objects.create(user=user)
        except IntegrityError:
            if User.objects.filter(username__iexact=validated_data["username"]).exists():
                raise serializers.ValidationError(
                    {"username": "This username is already taken."}
                )
            raise
        return user

class ProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = Profile
        fields = [
            "id",
            "user",
            "bio",
            "skills",
            "experience_level",
            "github_url",
            "portfolio_url",
        ]
        read_only_fields = ["id", "user"]


class IdeaSerializer(serializers.ModelSerializer):
    owner = UserSerializer(read_only=True)

    class Meta:
        model = Idea
        fields = [
            "id",
            "owner",
            "title",
            "description",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "owner",
            "created_at",
            "updated_at",
        ]

        extra_kwargs = {
            "title": {"required": True},
            "description": {"required": True},
        }

    def validate_title(self, value):
        value = value.strip().lower()
        if len(value) < 5:
            raise serializers.ValidationError(
                "Title must contain at least 5 characters."
            )
        if len(value) > 200:
            raise serializers.ValidationError(
                "Title cannot contain more than 200 characters."
            )
        return value
    def validate_description(self, value):
        value = value.strip()
        if len(value) < 10:
            raise serializers.ValidationError(
                "Description must contain at least 10 characters."
            )
        if len(value) > 500:
            raise serializers.ValidationError(
                "Description cannot contain more than 500 characters."
            )
        return value
    def validate(self, attrs):
        title = attrs.get("title")
        description = attrs.get("description")
        if title and description:
            if title.lower() in description.lower():
                raise serializers.ValidationError(
                    "Description should not contain the title."
                )
        return attrs

    def create(self, validated_data):
        user = self.context["request"].user
        idea = Idea.objects.create(owner=user, **validated_data)
        return idea