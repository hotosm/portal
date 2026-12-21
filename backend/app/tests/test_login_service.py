"""Tests for the login group-membership client + cache."""

import asyncio

import httpx
import pytest
import respx

from app.core.config import settings
from app.services import login_service


@pytest.fixture
def enable_groups():
    original = settings.login_groups_enabled
    original_url = settings.hanko_api_url
    settings.login_groups_enabled = True
    settings.hanko_api_url = "http://login-test"
    yield
    settings.login_groups_enabled = original
    settings.hanko_api_url = original_url


@pytest.fixture
def login_base_url():
    original_url = settings.hanko_api_url
    settings.hanko_api_url = "http://login-test"
    yield
    settings.hanko_api_url = original_url


@pytest.mark.asyncio
async def test_disabled_returns_empty():
    # Feature flag off (default) => no HTTP call, empty list.
    groups = await login_service.get_user_groups("u1", "cookie")
    assert groups == []


@pytest.mark.asyncio
@respx.mock
async def test_parses_groups(enable_groups):
    respx.get("http://login-test/api/groups").mock(
        return_value=httpx.Response(
            200,
            json={
                "groups": [
                    {
                        "id": "t1",
                        "type": "team",
                        "slug": "mappers",
                        "name": "Mappers",
                        "role": "owner",
                        "status": "approved",
                    }
                ]
            },
        )
    )
    groups = await login_service.get_user_groups("u-parse", "cookie")
    assert len(groups) == 1
    assert groups[0].id == "t1"
    assert groups[0].role == "owner"


@pytest.mark.asyncio
@respx.mock
async def test_401_returns_empty(enable_groups):
    respx.get("http://login-test/api/groups").mock(return_value=httpx.Response(401))
    assert await login_service.get_user_groups("u-401", "cookie") == []


@pytest.mark.asyncio
@respx.mock
async def test_network_error_raises_unavailable(enable_groups):
    respx.get("http://login-test/api/groups").mock(side_effect=httpx.ConnectError("boom"))
    with pytest.raises(login_service.LoginUnavailable):
        await login_service.get_user_groups("u-err", "cookie")


@pytest.mark.asyncio
@respx.mock
async def test_result_is_cached(enable_groups):
    route = respx.get("http://login-test/api/groups").mock(
        return_value=httpx.Response(200, json={"groups": []})
    )
    await login_service.get_user_groups("u-cache", "cookie")
    await login_service.get_user_groups("u-cache", "cookie")
    # Second call served from cache => only one HTTP request.
    assert route.call_count == 1


# ── Profile (account) fields ─────────────────────────────────────────────────


@pytest.mark.asyncio
@respx.mock
async def test_get_account_profile_parses(login_base_url):
    respx.get("http://login-test/api/profile/u1").mock(
        return_value=httpx.Response(
            200,
            json={
                "hanko_user_id": "u1",
                "first_name": "Ada",
                "last_name": "Lovelace",
                "picture_url": None,
                "slug": "ada",
                "is_public": True,
                "osm_username": "ada_osm",
                "osm_avatar_url": None,
            },
        )
    )
    profile = await login_service.get_account_profile("u1")
    assert profile.hanko_user_id == "u1"
    assert profile.slug == "ada"
    assert profile.is_public is True


@pytest.mark.asyncio
@respx.mock
async def test_get_account_profile_404_returns_none(login_base_url):
    respx.get("http://login-test/api/profile/missing").mock(return_value=httpx.Response(404))
    assert await login_service.get_account_profile("missing") is None


@pytest.mark.asyncio
@respx.mock
async def test_get_account_profile_network_error_raises_unavailable(login_base_url):
    respx.get("http://login-test/api/profile/u1").mock(side_effect=httpx.ConnectError("boom"))
    with pytest.raises(login_service.LoginUnavailable):
        await login_service.get_account_profile("u1")


@pytest.mark.asyncio
@respx.mock
async def test_get_public_account_profile_parses_and_caches(login_base_url):
    route = respx.get("http://login-test/api/public/user/ada").mock(
        return_value=httpx.Response(
            200,
            json={
                "slug": "ada",
                "hanko_user_id": "u1",
                "first_name": "Ada",
                "last_name": "Lovelace",
                "picture_url": None,
            },
        )
    )
    profile = await login_service.get_public_account_profile("ada")
    assert profile.hanko_user_id == "u1"
    await login_service.get_public_account_profile("ada")
    # Second call served from cache => only one HTTP request.
    assert route.call_count == 1


@pytest.mark.asyncio
@respx.mock
async def test_get_public_account_profile_404_returns_none(login_base_url):
    respx.get("http://login-test/api/public/user/missing").mock(return_value=httpx.Response(404))
    assert await login_service.get_public_account_profile("missing") is None


@pytest.mark.asyncio
@pytest.mark.parametrize(("extra", "expected"), [({"is_verified": True}, True), ({}, False)])
@respx.mock
async def test_get_public_account_profile_is_verified(login_base_url, extra, expected):
    respx.get("http://login-test/api/public/user/ada").mock(
        return_value=httpx.Response(
            200,
            json={
                "slug": "ada",
                "hanko_user_id": "u1",
                "first_name": "Ada",
                "last_name": "Lovelace",
                "picture_url": None,
                **extra,
            },
        )
    )
    profile = await login_service.get_public_account_profile("ada")
    assert profile.is_verified is expected


@pytest.mark.asyncio
@pytest.mark.parametrize(("extra", "expected"), [({"is_verified": True}, True), ({}, False)])
@respx.mock
async def test_get_public_organization_is_verified(login_base_url, extra, expected):
    respx.get("http://login-test/api/public/org/hot").mock(
        return_value=httpx.Response(
            200,
            json={"type": "organization", "name": "HOT", "slug": "hot", **extra},
        )
    )
    org = await login_service.get_public_organization("hot")
    assert org.is_verified is expected


@pytest.mark.asyncio
@respx.mock
async def test_get_public_user_groups_by_slug_parses(login_base_url):
    respx.get("http://login-test/api/public/user/ada/groups").mock(
        return_value=httpx.Response(
            200,
            json={
                "items": [
                    {
                        "type": "organization",
                        "name": "HOT",
                        "slug": "hot",
                        "description": None,
                        "website": None,
                        "avatar_url": None,
                        "banner_url": None,
                        "members_count": 5,
                    }
                ]
            },
        )
    )
    groups = await login_service.get_public_user_groups_by_slug("ada", "org")
    assert len(groups) == 1
    assert groups[0].slug == "hot"
    assert groups[0].members_count == 5


@pytest.mark.asyncio
@respx.mock
async def test_concurrent_cold_calls_share_one_request(enable_groups):
    route = respx.get("http://login-test/api/groups").mock(
        return_value=httpx.Response(200, json={"groups": []})
    )
    results = await asyncio.gather(
        login_service.get_user_groups("u-single-flight", "cookie"),
        login_service.get_user_groups("u-single-flight", "cookie"),
    )
    assert results == [[], []]
    assert route.call_count == 1


@pytest.mark.asyncio
@respx.mock
async def test_concurrent_calls_for_different_users_are_separate(enable_groups):
    route = respx.get("http://login-test/api/groups").mock(
        return_value=httpx.Response(200, json={"groups": []})
    )
    await asyncio.gather(
        login_service.get_user_groups("u-sf-a", "cookie"),
        login_service.get_user_groups("u-sf-b", "cookie"),
    )
    assert route.call_count == 2


@pytest.mark.asyncio
@respx.mock
async def test_concurrent_failure_raises_for_all_and_is_not_cached(enable_groups):
    route = respx.get("http://login-test/api/groups").mock(side_effect=httpx.ConnectError("boom"))
    results = await asyncio.gather(
        login_service.get_user_groups("u-sf-fail", "cookie"),
        login_service.get_user_groups("u-sf-fail", "cookie"),
        return_exceptions=True,
    )
    assert all(isinstance(r, login_service.LoginUnavailable) for r in results)
    assert route.call_count == 1

    route.mock(return_value=httpx.Response(200, json={"groups": []}))
    assert await login_service.get_user_groups("u-sf-fail", "cookie") == []
    assert route.call_count == 2


@pytest.mark.asyncio
@respx.mock
async def test_force_refresh_does_not_join_inflight_call(enable_groups):
    route = respx.get("http://login-test/api/groups").mock(
        return_value=httpx.Response(200, json={"groups": []})
    )
    await asyncio.gather(
        login_service.get_user_groups("u-sf-force", "cookie"),
        login_service.get_user_groups("u-sf-force", "cookie", force_refresh=True),
    )
    assert route.call_count == 2


def _profile_payload(user_id, slug, is_public):
    return {
        "hanko_user_id": user_id,
        "first_name": None,
        "last_name": None,
        "picture_url": None,
        "slug": slug,
        "is_public": is_public,
        "osm_username": None,
        "osm_avatar_url": None,
    }


@pytest.mark.asyncio
@respx.mock
async def test_get_public_owner_slugs_keeps_only_public_profiles_and_caches(login_base_url):
    public = respx.get("http://login-test/api/profile/slug-pub").mock(
        return_value=httpx.Response(200, json=_profile_payload("slug-pub", "ada", True))
    )
    respx.get("http://login-test/api/profile/slug-priv").mock(
        return_value=httpx.Response(200, json=_profile_payload("slug-priv", "bob", False))
    )
    respx.get("http://login-test/api/profile/slug-none").mock(return_value=httpx.Response(404))

    ids = ["slug-pub", "slug-priv", "slug-none", "slug-pub"]
    assert await login_service.get_public_owner_slugs(ids) == {"slug-pub": "ada"}
    assert await login_service.get_public_owner_slugs(ids) == {"slug-pub": "ada"}
    assert public.call_count == 1


@pytest.mark.asyncio
@respx.mock
async def test_get_public_owner_slugs_omits_users_when_login_is_down(login_base_url):
    respx.get("http://login-test/api/profile/slug-down").mock(
        side_effect=httpx.ConnectError("boom")
    )
    assert await login_service.get_public_owner_slugs(["slug-down"]) == {}
