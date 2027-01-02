from types import SimpleNamespace

import pytest
from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import serializers
from rest_framework.test import APIClient

from core.models import Idea, Profile
from core.serializers import IdeaSerializer, UserSerializer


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
def test_registration_checks_username_and_email_once(django_assert_num_queries):
    serializer = UserSerializer(data=registration_data())

    with django_assert_num_queries(2):
        assert serializer.is_valid(), serializer.errors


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
def test_registration_reports_username_conflict_if_taken_after_validation():
    serializer = UserSerializer(data=registration_data())
    assert serializer.is_valid(), serializer.errors

    User.objects.create_user(
        username="founder_7",
        email="existing@example.com",
        password=VALID_PASSWORD,
    )

    with pytest.raises(serializers.ValidationError) as exc_info:
        serializer.save()

    assert "username" in exc_info.value.detail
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


@pytest.mark.parametrize(
    ("overrides", "error_field"),
    [
        ({"email": "not-an-email"}, "email"),
        ({"first_name": "A"}, "first_name"),
        ({"last_name": "B"}, "last_name"),
        ({"first_name": "A" * 51}, "first_name"),
        ({"last_name": "B" * 51}, "last_name"),
    ],
)
@pytest.mark.django_db
def test_registration_rejects_invalid_contact_fields(
    api_client, register_url, overrides, error_field
):
    response = api_client.post(
        register_url,
        registration_data(**overrides),
        format="json",
    )

    assert response.status_code == 400
    assert error_field in response.data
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


@pytest.mark.django_db
def test_profile_endpoint_creates_missing_profile_for_authenticated_user(api_client):
    user = User.objects.create_user(
        username="profile_missing",
        email="missing@example.com",
        password=VALID_PASSWORD,
    )
    api_client.force_authenticate(user=user)

    response = api_client.get(reverse("profile-detail"))

    assert response.status_code == 200
    assert response.data["user"]["username"] == user.username
    assert Profile.objects.filter(user=user).exists()


@pytest.mark.django_db
def test_profile_rejects_invalid_url_without_changing_saved_data(api_client):
    user = User.objects.create_user(
        username="profile_url",
        email="profile-url@example.com",
        password=VALID_PASSWORD,
    )
    profile = Profile.objects.create(
        user=user,
        github_url="https://github.com/original",
    )
    api_client.force_authenticate(user=user)

    response = api_client.patch(
        reverse("profile-detail"),
        {"github_url": "not-a-url"},
        format="json",
    )

    assert response.status_code == 400
    assert "github_url" in response.data
    profile.refresh_from_db()
    assert profile.github_url == "https://github.com/original"


def idea_data(**overrides):
    data = {
        "title": "Community Composting",
        "description": "A service connecting households with local composting sites.",
    }
    data.update(overrides)
    return data


@pytest.mark.django_db
def test_public_idea_list_returns_ideas_with_current_fields(
    api_client, django_assert_num_queries
):
    first_owner = User.objects.create_user(
        username="founder_one",
        email="one@example.com",
        password=VALID_PASSWORD,
    )
    second_owner = User.objects.create_user(
        username="founder_two",
        email="two@example.com",
        password=VALID_PASSWORD,
    )
    Idea.objects.create(
        owner=first_owner,
        title="community composting",
        description="A service connecting households with local composting sites.",
    )
    Idea.objects.create(
        owner=second_owner,
        title="shared workshops",
        description="A directory for neighborhood skill-sharing workshops.",
    )

    with django_assert_num_queries(2):
        response = api_client.get(reverse("idea-list"))

    assert response.status_code == 200
    ideas = response.data["results"]
    assert len(ideas) == 2
    assert {idea["title"] for idea in ideas} == {
        "community composting",
        "shared workshops",
    }
    assert all("owner" in idea for idea in ideas)
    

@pytest.mark.django_db
def test_public_idea_list_paginates_25_ideas_into_20_and_5(api_client):
    owner = User.objects.create_user(
        username="founder_one",
        email="one@example.com",
        password=VALID_PASSWORD,
    )
    created_ideas = [
        Idea.objects.create(
            owner=owner,
            title=f"Startup idea {number:02}",
            description="An independent description for validating idea page limits.",
        )
        for number in range(25)
    ]

    first_page = api_client.get(reverse("idea-list"))
    second_page = api_client.get(reverse("idea-list"), {"page": 2})

    assert first_page.status_code == 200
    assert second_page.status_code == 200
    assert first_page.data["count"] == 25
    assert len(first_page.data["results"]) == 20
    assert len(second_page.data["results"]) == 5

    first_page_ids = {idea["id"] for idea in first_page.data["results"]}
    second_page_ids = {idea["id"] for idea in second_page.data["results"]}
    assert first_page_ids.isdisjoint(second_page_ids)
    assert first_page_ids | second_page_ids == {
        str(idea.id) for idea in created_ideas
    }


@pytest.mark.django_db
def test_public_idea_list_searches_title_description_and_owner(api_client):
    owner = User.objects.create_user(
        username="climate_builder",
        first_name="Rae",
        email="rae@example.com",
        password=VALID_PASSWORD,
    )
    matching_idea = Idea.objects.create(
        owner=owner,
        title="neighborhood tool library",
        description="A way for neighbors to share seldom-used equipment.",
    )
    Idea.objects.create(
        owner=User.objects.create_user(
            username="other_builder",
            email="other@example.com",
            password=VALID_PASSWORD,
        ),
        title="campus meal exchange",
        description="Help students share extra meals safely.",
    )

    for query in ("library", "seldom-used", "climate_builder", "Rae"):
        response = api_client.get(reverse("idea-list"), {"search": query})

        assert response.status_code == 200
        assert response.data["count"] == 1
        assert response.data["results"][0]["id"] == str(matching_idea.id)


@pytest.mark.django_db
def test_public_idea_list_returns_empty_page_for_unmatched_search(api_client):
    response = api_client.get(reverse("idea-list"), {"search": "no-such-idea"})

    assert response.status_code == 200
    assert response.data["count"] == 0
    assert response.data["results"] == []


@pytest.mark.django_db
def test_idea_create_requires_authentication(api_client):
    response = api_client.post(
        reverse("idea-create"),
        idea_data(),
        format="json",
    )

    assert response.status_code == 401
    assert Idea.objects.count() == 0


@pytest.mark.django_db
def test_authenticated_user_can_create_idea_with_normalized_fields(api_client):
    owner = User.objects.create_user(
        username="idea_creator",
        email="creator@example.com",
        password=VALID_PASSWORD,
    )
    api_client.force_authenticate(user=owner)

    response = api_client.post(
        reverse("idea-create"),
        idea_data(
            title="  Community Composting  ",
            description="  A service connecting households with local composting sites.  ",
        ),
        format="json",
    )

    assert response.status_code == 201
    idea = Idea.objects.get()
    assert idea.owner == owner
    assert idea.title == "community composting"
    assert idea.description == (
        "A service connecting households with local composting sites."
    )
    assert response.data["id"] == str(idea.id)
    assert "password" not in response.data["owner"]
    assert "confirm_password" not in response.data["owner"]


@pytest.mark.django_db
def test_idea_create_ignores_client_supplied_owner(api_client):
    owner = User.objects.create_user(
        username="actual_owner",
        email="actual@example.com",
        password=VALID_PASSWORD,
    )
    other_user = User.objects.create_user(
        username="other_owner",
        email="other@example.com",
        password=VALID_PASSWORD,
    )
    api_client.force_authenticate(user=owner)

    response = api_client.post(
        reverse("idea-create"),
        {**idea_data(), "owner": str(other_user.id)},
        format="json",
    )

    assert response.status_code == 201
    assert Idea.objects.get().owner == owner
    assert response.data["owner"]["username"] == owner.username


@pytest.mark.parametrize(
    ("payload", "error_field"),
    [
        ({"title": "Tiny", "description": "A sufficiently long description."}, "title"),
        ({"title": "T" * 201, "description": "A sufficiently long description."}, "title"),
        ({"title": "Valid title", "description": "Too short"}, "description"),
        ({"title": "Valid title", "description": "D" * 501}, "description"),
        (
            {
                "title": "Community Composting",
                "description": "Community Composting can help local households.",
            },
            "non_field_errors",
        ),
        ({"title": "Valid title"}, "description"),
        ({"description": "A sufficiently long description."}, "title"),
    ],
)
@pytest.mark.django_db
def test_idea_create_rejects_invalid_payloads(api_client, payload, error_field):
    owner = User.objects.create_user(
        username="idea_creator",
        email="creator@example.com",
        password=VALID_PASSWORD,
    )
    api_client.force_authenticate(user=owner)

    response = api_client.post(
        reverse("idea-create"),
        payload,
        format="json",
    )

    assert response.status_code == 400
    assert error_field in response.data
    assert Idea.objects.count() == 0


@pytest.mark.django_db
def test_owner_idea_list_requires_authentication(api_client):
    response = api_client.get(reverse("owner-idea-list"))

    assert response.status_code == 401


@pytest.mark.django_db
def test_owner_idea_list_only_returns_authenticated_users_ideas(
    api_client, django_assert_num_queries
):
    owner = User.objects.create_user(
        username="founder_one",
        email="one@example.com",
        password=VALID_PASSWORD,
    )
    other_owner = User.objects.create_user(
        username="founder_two",
        email="two@example.com",
        password=VALID_PASSWORD,
    )
    owned_idea = Idea.objects.create(
        owner=owner,
        title="community composting",
        description="A service connecting households with local composting sites.",
    )
    Idea.objects.create(
        owner=other_owner,
        title="shared workshops",
        description="A directory for neighborhood skill-sharing workshops.",
    )
    api_client.force_authenticate(user=owner)

    with django_assert_num_queries(2):
        response = api_client.get(reverse("owner-idea-list"))

    assert response.status_code == 200
    ideas = response.data["results"]
    assert len(ideas) == 1
    assert ideas[0]["id"] == str(owned_idea.id)


@pytest.mark.django_db
def test_idea_serializer_creates_idea_for_request_user_and_normalizes_fields():
    owner = User.objects.create_user(
        username="founder_one",
        email="one@example.com",
        password=VALID_PASSWORD,
    )
    serializer = IdeaSerializer(
        data=idea_data(
            title="  Community Composting  ",
            description="  A service connecting households with local composting sites.  ",
        ),
        context={"request": SimpleNamespace(user=owner)},
    )

    assert serializer.is_valid(), serializer.errors
    idea = serializer.save()

    assert idea.owner == owner
    assert idea.title == "community composting"
    assert idea.description == (
        "A service connecting households with local composting sites."
    )


@pytest.mark.parametrize(
    ("overrides", "error_field"),
    [
        ({"title": "Tiny"}, "title"),
        ({"description": "Too short"}, "description"),
        (
            {
                "title": "Community Composting",
                "description": "Community Composting helps local households.",
            },
            "non_field_errors",
        ),
    ],
)
@pytest.mark.django_db
def test_idea_serializer_rejects_invalid_creation_data(overrides, error_field):
    owner = User.objects.create_user(
        username="founder_one",
        email="one@example.com",
        password=VALID_PASSWORD,
    )
    serializer = IdeaSerializer(
        data=idea_data(**overrides),
        context={"request": SimpleNamespace(user=owner)},
    )

    assert not serializer.is_valid()
    assert error_field in serializer.errors
    assert Idea.objects.count() == 0
