"""URL → (app, project_id) parser for the plan resolve-url endpoint."""

import re

from app.models.plan import AppLiteral

_PATTERNS: list[tuple[re.Pattern[str], AppLiteral, str]] = [
    (re.compile(r"https?://tasks\.hotosm\.org/projects/(\d+)", re.I), "tasking-manager", ""),
    # Drone TM project IDs can be numeric or slug-based (e.g. "bo-phase-3")
    (re.compile(r"https?://drone\.hotosm\.org/projects/([^/\s?#]+)", re.I), "drone-tasking-manager", ""),
    (re.compile(r"https?://(?:field\.hotosm\.org|field\.hotosm\.test|fieldtm\.testlogin\.hotosm\.org)/projects/(\d+)", re.I), "field-tm", ""),
    (re.compile(r"https?://fair\.hotosm\.org/ai-models/(\d+)", re.I), "fair", ""),
    # Export Tool: optional locale (e.g. /en/) and optional /v3/ path segments.
    (re.compile(r"https?://export\.hotosm\.org/(?:[a-z]{2}/)?(?:v3/)?exports/([0-9a-f\-]{8,})", re.I), "export-tool", ""),
    # OAM: https://map.openaerialmap.org/#/{coords}/latest/{hex-id}[?...]
    (re.compile(r"https?://map\.openaerialmap\.org/#/[^/]+/latest/([0-9a-f]+)", re.I), "open-aerial-map", ""),
    # OAM (STAC catalog): browse page with ?...selected_id={id}... (any query position)
    (
        re.compile(
            r"https?://(?:imagery\.hotosm\.org|stage\.imagery\.hotosm\.org|openaerialmap\.hotosm\.test)"
            r"/browse\?(?:[^#]*&)?selected_id=([0-9a-f-]+)",
            re.I,
        ),
        "open-aerial-map",
        "",
    ),
    # OAM: STAC item URL https://api.[stage.]imagery.hotosm.org/stac/collections/openaerialmap/items/{id}
    (
        re.compile(r"https?://api\.(?:stage\.)?imagery\.hotosm\.org/stac/collections/openaerialmap/items/([0-9a-f-]+)", re.I),
        "open-aerial-map",
        "",
    ),
    # OAM: per-item tiles https://tiles.imagery.hotosm.org/raster/collections/openaerialmap/items/{id}/...
    (
        re.compile(r"https?://tiles\.imagery\.hotosm\.org/raster/collections/openaerialmap/items/([0-9a-f-]+)", re.I),
        "open-aerial-map",
        "",
    ),
    # uMap: https://umap.hotosm.org/{locale}/map/{slug}_{id}[#...]
    (re.compile(r"https?://umap\.hotosm\.org/[a-z]{2,5}/map/[^#/]+_(\d+)", re.I), "umap", ""),
    # ChatMap: https://chatmap.hotosm.org/#map/{uuid}
    (re.compile(r"https?://chatmap\.hotosm\.org/#map/([0-9a-f-]+)", re.I), "chatmap", ""),
    # MapSwipe: https://mapswipe.org/{locale}/projects/{id}/ — id is either a
    # legacy Firebase push-id (e.g. "-MYHDmkVT5rhB6Dqq1OH") or a newer ULID
    # (e.g. "01K9FKYXQNGN1EV56V3JXWKXCH").
    (re.compile(r"https?://mapswipe\.org/(?:[a-z]{2}/)?projects/([^/\s?#]+)", re.I), "mapswipe", ""),
    # SketchMap Tool "create" (generate a printable map): locale is captured
    # (de/en/es/fr/cs — SketchMap Tool 500s if the reconstructed link uses the
    # wrong one, it doesn't normalize), bbox travels in the URL itself
    # ("lon_min,lat_min,lon_max,lat_max"), so project_id becomes
    # "create:<locale>:<uuid>:<bbox>".
    (
        re.compile(
            r"https?://sketch-map-tool\.heigit\.org/(?:([a-z]{2})/)?create/results/([0-9a-fA-F-]{36})/([^/\s?#]+)/?",
            re.I,
        ),
        "sketchmap-tool",
        "create:",
    ),
    # SketchMap Tool "digitize" (upload a scanned/marked-up printed map): locale
    # captured for the same reason as create; no bbox or other data in the URL,
    # just the job uuid. project_id becomes "digitize:<locale>:<uuid>".
    (
        re.compile(
            r"https?://sketch-map-tool\.heigit\.org/(?:([a-z]{2})/)?digitize/results/([0-9a-fA-F-]{36})/?", re.I
        ),
        "sketchmap-tool",
        "digitize:",
    ),
]


def parse_project_url(url: str) -> tuple[AppLiteral, str] | None:
    """Return (app, project_id) if url matches a known pattern, else None.

    Accepts URLs pasted without a scheme (e.g. "export.hotosm.org/...") by
    defaulting to https://.
    """
    url = url.strip()
    if url and not re.match(r"https?://", url, re.I):
        url = f"https://{url}"

    for pattern, app, id_prefix in _PATTERNS:
        m = pattern.match(url)
        if m:
            # An optional capturing group (e.g. SketchMap Tool's locale) that
            # didn't match comes back as None — treat it as absent rather than
            # literally joining in the string "None".
            groups = [g or "" for g in m.groups()]
            project_id = ":".join(groups) if len(groups) > 1 else groups[0]
            return app, f"{id_prefix}{project_id}"
    return None
