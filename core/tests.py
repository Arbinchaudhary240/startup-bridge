import pytest
from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework.test import APIClient
from core.models import Profile


User = get_user_model()
VALID_PASSWORD = "N0t-common-Passphrase!2026"


def registration_data(**overrides):
    data = {
        "username": "Founder_7",
        "email": "founder@example.com",
        "first_name": "Ada",
        "last_name": "Lovelace",
        "password": VALID_PASSWORD,
        "confirm_password": VALID_PASSWORD,
    }
    data.update(overrides)
    return data


@pytest.fixture
def register_url():
    return reverse("user-register")


@pytest.fixture
def api_client():
    return APIClient()


@pytest.mark.django_db
def test_registration_creates_user_and_returns_safe_data(api_client, register_url):
    response = api_client.post(
        register_url,
        registration_data(username="Founder_7", email="FOUNDER@Example.com"),
        format="json",
    )

    assert response.status_code == 201
    user = User.objects.get(email="founder@example.com")
    assert user.username == "founder_7"
    assert user.check_password(VALID_PASSWORD)
    assert hasattr(user, "profile")
    assert Profile.objects.filter(user=user).exists()
    assert "password" not in response.data
    assert "confirm_password" not in response.data


@pytest.mark.django_db
def test_registration_rejects_mismatched_passwords(api_client, register_url):
    response = api_client.post(
        register_url,
        registration_data(confirm_password="Different-password-826!"),
        format="json",
    )

    assert response.status_code == 400
    assert "confirm_password" in response.data
    assert not User.objects.filter(username="founder_7").exists()


@pytest.mark.django_db
def test_registration_rejects_case_insensitive_duplicate_username(
    api_client, register_url
):
    User.objects.create_user(
        username="founder_7",
        email="existing@example.com",
        password=VALID_PASSWORD,
    )

    response = api_client.post(
        register_url,
        registration_data(username="FOUNDER_7"),
        format="json",
    )

    assert response.status_code == 400
    assert "username" in response.data
    assert User.objects.count() == 1


@pytest.mark.django_db
def test_registration_rejects_case_insensitive_duplicate_email(
    api_client, register_url
):
    User.objects.create_user(
        username="existing",
        email="founder@example.com",
        password=VALID_PASSWORD,
    )

    response = api_client.post(
        register_url,
        registration_data(email="FOUNDER@EXAMPLE.COM"),
        format="json",
    )

    assert response.status_code == 400
    assert "email" in response.data
    assert User.objects.count() == 1


@pytest.mark.parametrize("username", ["ab", "bad username", "a" * 31])
@pytest.mark.django_db
def test_registration_rejects_invalid_username(api_client, register_url, username):
    response = api_client.post(
        register_url,
        registration_data(username=username),
        format="json",
    )

    assert response.status_code == 400
    assert "username" in response.data
    assert User.objects.count() == 0


@pytest.mark.django_db
def test_registration_rejects_common_password(api_client, register_url):
    response = api_client.post(
        register_url,
        registration_data(password="password", confirm_password="password"),
        format="json",
    )

    assert response.status_code == 400
    assert "password" in response.data or "non_field_errors" in response.data
    assert User.objects.count() == 0


@pytest.mark.django_db
def test_login_returns_access_and_refresh_tokens(api_client):
    user = User.objects.create_user(
        username="founder_7",
        email="founder@example.com",
        password=VALID_PASSWORD,
    )

    response = api_client.post(
        reverse("token_obtain_pair"),
        {"username": user.username, "password": VALID_PASSWORD},
        format="json",
    )

    assert response.status_code == 200
    assert "access" in response.data
    assert "refresh" in response.data


@pytest.mark.django_db
def test_login_rejects_invalid_credentials(api_client):
    User.objects.create_user(
        username="founder_7",
        email="founder@example.com",
        password=VALID_PASSWORD,
    )

    response = api_client.post(
        reverse("token_obtain_pair"),
        {"username": "founder_7", "password": "Wrong-password-826!"},
        format="json",
    )

    assert response.status_code == 401
    assert "detail" in response.data


@pytest.mark.django_db
def test_profile_requires_authentication(api_client):
    response = api_client.get(reverse("profile-detail"))

    assert response.status_code == 401


@pytest.mark.django_db
def test_authenticated_user_can_get_and_update_profile(api_client):
    user = User.objects.create_user(
        username="founder_7",
        email="founder@example.com",
        password=VALID_PASSWORD,
    )
    Profile.objects.create(user=user)
    api_client.force_authenticate(user=user)

    get_response = api_client.get(reverse("profile-detail"))

    assert get_response.status_code == 200
    assert get_response.data["user"]["username"] == "founder_7"

    update_response = api_client.patch(
        reverse("profile-detail"),
        {
            "bio": "Building a sustainable startup.",
            "skills": "Python, Django",
            "experience_level": "senior",
            "github_url": "https://github.com/founder",
            "portfolio_url": "https://founder.example.com",
        },
        format="json",
    )

    assert update_response.status_code == 200
    assert update_response.data["bio"] == "Building a sustainable startup."
    assert update_response.data["skills"] == "Python, Django"
    assert update_response.data["experience_level"] == "senior"
