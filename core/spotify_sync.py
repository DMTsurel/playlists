"""Pure-stdlib Spotify PKCE OAuth 2.0 authentication and playlist synchronization."""

from __future__ import annotations

import base64
import hashlib
import html as html_lib
import http.server
import json
import os
import re
import secrets
import time
import urllib.error
import urllib.parse
import urllib.request
import webbrowser
from pathlib import Path
from typing import Any

from core.config import REPO_ROOT

CREDENTIALS_PATH = REPO_ROOT / ".spotify_credentials.json"
TOKEN_PATH = REPO_ROOT / ".spotify_token.json"
SPOTIFY_AUTH_URL = "https://accounts.spotify.com/authorize"
SPOTIFY_TOKEN_URL = "https://accounts.spotify.com/api/token"
SPOTIFY_API_BASE = "https://api.spotify.com/v1"
DEFAULT_SCOPES = (
    "playlist-read-private "
    "playlist-read-collaborative "
    "playlist-modify-public "
    "playlist-modify-private"
)


def _write_secret_json(path: Path, payload: dict[str, Any]) -> None:
    """Write sensitive OAuth JSON with strict owner-only (0600) permissions."""
    path.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    try:
        os.chmod(path, 0o600)
    except OSError:
        pass


def _load_json(path: Path) -> dict[str, Any]:
    return json.loads(path.read_text(encoding="utf-8"))


def _pkce_pair() -> tuple[str, str]:
    verifier = secrets.token_urlsafe(64)
    digest = hashlib.sha256(verifier.encode("ascii")).digest()
    challenge = base64.urlsafe_b64encode(digest).rstrip(b"=").decode("ascii")
    return verifier, challenge


def _token_post(form_data: dict[str, str]) -> dict[str, Any]:
    encoded = urllib.parse.urlencode(form_data).encode("utf-8")
    req = urllib.request.Request(
        SPOTIFY_TOKEN_URL,
        data=encoded,
        headers={
            "Content-Type": "application/x-www-form-urlencoded",
            "User-Agent": "israeli-playlists-sync/1.0",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", "ignore")
        raise RuntimeError(f"Spotify token request failed (HTTP {exc.code}): {body}") from exc


def _resolve_credentials(client_id: str | None = None, port: int = 8888) -> tuple[str, str]:
    redirect_uri = f"http://127.0.0.1:{port}/callback"
    cid = (client_id or "").strip()
    if not cid and CREDENTIALS_PATH.exists():
        saved = _load_json(CREDENTIALS_PATH)
        cid = str(saved.get("client_id") or "").strip()
        if saved.get("redirect_uri") and not client_id:
            redirect_uri = str(saved["redirect_uri"])
    if not cid:
        raise RuntimeError(
            "Missing Spotify Client ID. Run with `--client-id YOUR_CLIENT_ID` after creating an app "
            f"at https://developer.spotify.com/dashboard with Redirect URI {redirect_uri}."
        )
    return cid, redirect_uri


def authenticate_spotify(
    client_id: str | None = None,
    *,
    port: int = 8888,
    open_browser: bool = True,
    timeout_sec: int = 180,
) -> dict[str, Any]:
    """Run local HTTP loopback PKCE OAuth 2.0 flow and persist token JSON."""
    cid, redirect_uri = _resolve_credentials(client_id, port=port)
    parsed_redir = urllib.parse.urlparse(redirect_uri)
    cb_host = parsed_redir.hostname or "127.0.0.1"
    cb_port = parsed_redir.port or port
    cb_path = parsed_redir.path or "/callback"

    _write_secret_json(CREDENTIALS_PATH, {"client_id": cid, "redirect_uri": redirect_uri})

    verifier, challenge = _pkce_pair()
    expected_state = secrets.token_urlsafe(24)
    params = urllib.parse.urlencode({
        "client_id": cid,
        "response_type": "code",
        "redirect_uri": redirect_uri,
        "scope": DEFAULT_SCOPES,
        "state": expected_state,
        "code_challenge_method": "S256",
        "code_challenge": challenge,
    })
    auth_url = f"{SPOTIFY_AUTH_URL}?{params}"

    result: dict[str, str | None] = {"code": None, "error": None}

    class _CallbackHandler(http.server.BaseHTTPRequestHandler):
        def do_GET(self) -> None:  # noqa: N802
            parsed = urllib.parse.urlparse(self.path)
            if parsed.path != cb_path:
                self.send_response(404)
                self.end_headers()
                return
            qs = urllib.parse.parse_qs(parsed.query)
            state_got = (qs.get("state") or [""])[0]
            if qs.get("error"):
                result["error"] = (qs.get("error") or ["unknown_error"])[0]
                msg = f"<h2>Spotify authorization error: {html_lib.escape(str(result['error']))}</h2>"
                status = 400
            elif state_got != expected_state:
                result["error"] = "state_mismatch"
                msg = "<h2>State mismatch - please retry authorization.</h2>"
                status = 400
            elif qs.get("code"):
                result["code"] = qs["code"][0]
                msg = (
                    "<h2>Spotify connected successfully!</h2>"
                    "<p>You can close this tab and return to Antigravity.</p>"
                )
                status = 200
            else:
                result["error"] = "missing_code"
                msg = "<h2>Missing authorization code.</h2>"
                status = 400

            body = f"<!doctype html><html><body style='font-family:sans-serif;padding:2rem'>{msg}</body></html>".encode("utf-8")
            self.send_response(status)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def log_message(self, format: str, *args: Any) -> None:
            return

    server = http.server.HTTPServer((cb_host, cb_port), _CallbackHandler)
    server.timeout = 1.0

    print(f"Open this URL in your browser to authorize Spotify:\n{auth_url}", flush=True)
    if open_browser:
        try:
            webbrowser.open(auth_url)
        except Exception:
            pass

    deadline = time.time() + max(10, int(timeout_sec))
    try:
        while result["code"] is None and result["error"] is None:
            if time.time() >= deadline:
                raise TimeoutError(f"Timed out after {timeout_sec}s waiting for Spotify OAuth callback.")
            server.handle_request()
    finally:
        server.server_close()

    if result["error"]:
        raise RuntimeError(f"Spotify authorization failed: {result['error']}")

    token_resp = _token_post({
        "grant_type": "authorization_code",
        "code": str(result["code"]),
        "redirect_uri": redirect_uri,
        "client_id": cid,
        "code_verifier": verifier,
    })
    expires_in = int(token_resp.get("expires_in") or 3600)
    token_payload = {
        "client_id": cid,
        "access_token": token_resp["access_token"],
        "refresh_token": token_resp.get("refresh_token", ""),
        "token_type": token_resp.get("token_type", "Bearer"),
        "scope": token_resp.get("scope", DEFAULT_SCOPES),
        "expires_at": int(time.time()) + expires_in - 30,
    }
    _write_secret_json(TOKEN_PATH, token_payload)

    me = spotify_api("GET", "/me")
    print(f"Authenticated as: {me.get('display_name') or me.get('id')} ({me.get('id')})", flush=True)
    return me


def get_valid_access_token() -> str:
    """Return a non-expired Spotify access token, refreshing automatically when needed."""
    if not TOKEN_PATH.exists():
        raise RuntimeError("Spotify is not authenticated yet. Run `python3 scripts/cli.py spotify-auth --client-id ...` first.")
    tok = _load_json(TOKEN_PATH)
    access_token = str(tok.get("access_token") or "")
    expires_at = int(tok.get("expires_at") or 0)
    if access_token and time.time() < expires_at:
        return access_token

    refresh_token = str(tok.get("refresh_token") or "")
    client_id = str(tok.get("client_id") or "")
    if not client_id and CREDENTIALS_PATH.exists():
        client_id = str(_load_json(CREDENTIALS_PATH).get("client_id") or "")
    if not refresh_token or not client_id:
        raise RuntimeError("Spotify token expired and no refresh_token/client_id is available. Re-run `spotify-auth`.")

    refreshed = _token_post({
        "grant_type": "refresh_token",
        "refresh_token": refresh_token,
        "client_id": client_id,
    })
    expires_in = int(refreshed.get("expires_in") or 3600)
    new_tok = {
        "client_id": client_id,
        "access_token": refreshed["access_token"],
        "refresh_token": refreshed.get("refresh_token") or refresh_token,
        "token_type": refreshed.get("token_type", "Bearer"),
        "scope": refreshed.get("scope", tok.get("scope", DEFAULT_SCOPES)),
        "expires_at": int(time.time()) + expires_in - 30,
    }
    _write_secret_json(TOKEN_PATH, new_tok)
    return str(new_tok["access_token"])


def spotify_api(
    method: str,
    path: str,
    body: dict[str, Any] | None = None,
    params: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """Call Spotify Web API v1 with automatic token refresh and HTTP 429 backoff."""
    url = f"{SPOTIFY_API_BASE}{path}" if path.startswith("/") else path
    if params:
        sep = "&" if "?" in url else "?"
        url = f"{url}{sep}{urllib.parse.urlencode(params)}"

    data_bytes = json.dumps(body).encode("utf-8") if body is not None else None
    for attempt in range(4):
        token = get_valid_access_token()
        headers = {
            "Authorization": f"Bearer {token}",
            "User-Agent": "israeli-playlists-sync/1.0",
        }
        if data_bytes is not None:
            headers["Content-Type"] = "application/json"
        req = urllib.request.Request(url, data=data_bytes, headers=headers, method=method.upper())
        try:
            with urllib.request.urlopen(req, timeout=25) as resp:
                raw = resp.read().decode("utf-8").strip()
                return json.loads(raw) if raw else {}
        except urllib.error.HTTPError as exc:
            err_body = exc.read().decode("utf-8", "ignore")
            if exc.code == 429 and attempt < 3:
                wait_s = min(15, int(exc.headers.get("Retry-After") or 2) + 1)
                time.sleep(wait_s)
                continue
            raise SpotifyApiError(exc.code, method.upper(), path, err_body) from exc
    return {}


class SpotifyApiError(RuntimeError):
    """HTTP error raised by Spotify Web API calls."""

    def __init__(self, status_code: int, method: str, path: str, body: str):
        self.status_code = status_code
        super().__init__(f"Spotify API {method} {path} failed (HTTP {status_code}): {body}")


def _playlist_api_with_fallback(
    method: str,
    playlist_id: str,
    *,
    body: dict[str, Any] | None = None,
    params: dict[str, Any] | None = None,
    direct_url: str | None = None,
) -> dict[str, Any]:
    """Call `/playlists/{id}/items` first (2026 Web API) and fall back to `/tracks` on 404/405."""
    if direct_url:
        return spotify_api(method, direct_url, body=body)
    try:
        return spotify_api(method, f"/playlists/{playlist_id}/items", body=body, params=params)
    except SpotifyApiError as exc:
        if exc.status_code in (404, 405):
            return spotify_api(method, f"/playlists/{playlist_id}/tracks", body=body, params=params)
        raise


def normalize_playlist_id(val: str) -> str:
    """Extract bare Spotify playlist ID from URL, URI, or ID string."""
    s = val.strip()
    m = re.search(r"playlist[:/]([A-Za-z0-9]+)", s)
    if m:
        return m.group(1)
    return s.split("?")[0]


def normalize_track_uri(val: str) -> str:
    """Normalize a Spotify track URL, URI, or bare ID to `spotify:track:<id>`."""
    s = val.strip()
    if s.startswith("spotify:track:"):
        return s.split("?")[0]
    m = re.search(r"track[:/]([A-Za-z0-9]+)", s)
    if m:
        return f"spotify:track:{m.group(1)}"
    return f"spotify:track:{s.split('?')[0]}"


def get_playlist_items(playlist_id: str) -> list[dict[str, Any]]:
    """Fetch all track entries in a Spotify playlist preserving order."""
    pid = normalize_playlist_id(playlist_id)
    out: list[dict[str, Any]] = []
    next_url: str | None = None
    first = True
    while first or next_url:
        page = _playlist_api_with_fallback(
            "GET",
            pid,
            params={"limit": 100} if first else None,
            direct_url=next_url,
        )
        first = False
        for row in page.get("items") or []:
            tr = row.get("track") or row.get("item") or {}
            uri = tr.get("uri") or (f"spotify:track:{tr['id']}" if tr.get("id") else "")
            if not uri:
                continue
            artists = [a.get("name", "") for a in (tr.get("artists") or []) if a.get("name")]
            out.append({
                "uri": uri,
                "id": tr.get("id") or uri.split(":")[-1],
                "name": tr.get("name") or "",
                "artists": artists,
            })
        next_url = page.get("next")
    return out


def add_tracks_to_playlist(
    playlist_id: str,
    track_uris: list[str],
    position: int | None = None,
) -> None:
    """Append or insert track URIs in batches of up to 100."""
    pid = normalize_playlist_id(playlist_id)
    uris = [normalize_track_uri(u) for u in track_uris if u]
    cur_pos = position
    for i in range(0, len(uris), 100):
        batch = uris[i : i + 100]
        payload: dict[str, Any] = {"uris": batch}
        if cur_pos is not None:
            payload["position"] = cur_pos
            cur_pos += len(batch)
        _playlist_api_with_fallback("POST", pid, body=payload)


def update_playlist_details(
    playlist_id: str,
    name: str | None = None,
    description: str | None = None,
    public: bool | None = None,
) -> None:
    """Update playlist name, description, or visibility."""
    pid = normalize_playlist_id(playlist_id)
    payload: dict[str, Any] = {}
    if name is not None:
        payload["name"] = name
    if description is not None:
        payload["description"] = description
    if public is not None:
        payload["public"] = public
    if payload:
        spotify_api("PUT", f"/playlists/{pid}", body=payload)


def merge_playlists(
    target_id: str,
    source_id: str,
    dedupe: bool = True,
) -> dict[str, int]:
    """Append non-duplicate tracks from `source_id` onto `target_id` preserving order."""
    tid = normalize_playlist_id(target_id)
    sid = normalize_playlist_id(source_id)
    target_items = get_playlist_items(tid)
    source_items = get_playlist_items(sid)
    seen = {it["uri"] for it in target_items}
    to_add: list[str] = []
    skipped = 0
    for it in source_items:
        if dedupe and it["uri"] in seen:
            skipped += 1
            continue
        seen.add(it["uri"])
        to_add.append(it["uri"])
    if to_add:
        add_tracks_to_playlist(tid, to_add)
    return {
        "target_before": len(target_items),
        "source_count": len(source_items),
        "added": len(to_add),
        "skipped_duplicates": skipped,
        "target_after": len(target_items) + len(to_add),
    }


def insert_tracks_relative(
    playlist_id: str,
    insertions: list[tuple[str, str | None]],
) -> list[dict[str, Any]]:
    """Insert each `(track_uri, after_title_substring)` right after the matching track."""
    pid = normalize_playlist_id(playlist_id)
    items = get_playlist_items(pid)
    results: list[dict[str, Any]] = []

    for raw_uri, after_sub in insertions:
        uri = normalize_track_uri(raw_uri)
        if any(it["uri"] == uri for it in items):
            results.append({"uri": uri, "status": "already_present", "position": None})
            continue
        pos: int | None = None
        matched_after = ""
        if after_sub:
            needle = after_sub.casefold()
            for idx, it in enumerate(items):
                if needle in it["name"].casefold():
                    pos = idx + 1
                    matched_after = it["name"]
                    break
        add_tracks_to_playlist(pid, [uri], position=pos)
        insert_idx = pos if pos is not None else len(items)
        items.insert(insert_idx, {"uri": uri, "id": uri.split(":")[-1], "name": "", "artists": []})
        results.append({
            "uri": uri,
            "status": "inserted" if pos is not None else "appended_end",
            "position": insert_idx,
            "after": matched_after,
        })
    return results
