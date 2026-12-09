"""OpenAerialMap service: reusable fetch-by-id with caching (STAC API)."""

import logging

import httpx

from app.core.cache import DEFAULT_TTL, get_cached, set_cached
from app.core.config import settings
from app.services.exceptions import UpstreamUnavailable

logger = logging.getLogger(__name__)

_OAM_COLLECTION = "openaerialmap"


async def fetch_imagery_by_id(
    image_id: str,
    *,
    force_refresh: bool = False,
) -> dict | None:
    """Fetch OAM image metadata by STAC item id.

    None on 404, raises UpstreamUnavailable on failure.
    """
    cache_key = f"oam_image_{image_id}"
    if not force_refresh:
        cached = get_cached(cache_key)
        if cached is not None:
            return cached

    url = f"{settings.oam_api_url}/collections/{_OAM_COLLECTION}/items/{image_id}"
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.get(url)
            if response.status_code == 404:
                return None
            response.raise_for_status()
            data = response.json()
    except (httpx.RequestError, httpx.HTTPStatusError) as e:
        raise UpstreamUnavailable(f"open-aerial-map: {e}") from e

    filtered = {
        "title": (data.get("properties") or {}).get("title"),
        "thumbnail": ((data.get("assets") or {}).get("thumbnail") or {}).get("href"),
        "bbox": data.get("bbox"),
    }
    set_cached(cache_key, filtered, DEFAULT_TTL)
    return filtered
