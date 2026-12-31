"""Fetch recent chess games from Chess.com and Lichess public APIs with gzip, retry, and short TTL cache."""

from __future__ import annotations

import datetime
import gzip
import json
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from typing import Any, Dict, List, Tuple

USER_AGENT = "Stockfish-Satranc-Analiz/2.0 (Chess Match Analyzer)"

_CACHE_LOCK = threading.Lock()
_IMPORT_CACHE: Dict[Tuple[str, str, int], Tuple[float, List[Dict[str, Any]]]] = {}
_CACHE_TTL_SECONDS = 45.0


def _cache_get(key: Tuple[str, str, int]) -> List[Dict[str, Any]] | None:
    now = time.time()
    with _CACHE_LOCK:
        entry = _IMPORT_CACHE.get(key)
        if not entry:
            return None
        ts, games = entry
        if now - ts > _CACHE_TTL_SECONDS:
            _IMPORT_CACHE.pop(key, None)
            return None
        return list(games)


def _cache_set(key: Tuple[str, str, int], games: List[Dict[str, Any]]) -> None:
    now = time.time()
    with _CACHE_LOCK:
        _IMPORT_CACHE[key] = (now, list(games))
        if len(_IMPORT_CACHE) > 48:
            oldest = min(_IMPORT_CACHE.items(), key=lambda kv: kv[1][0])[0]
            _IMPORT_CACHE.pop(oldest, None)


def _http_get_text(url: str, accept: str = "application/json", timeout: float = 10.0, retries: int = 2) -> str:
    last_exc: Exception | None = None
    for attempt in range(max(1, retries)):
        req = urllib.request.Request(
            url,
            headers={
                "User-Agent": USER_AGENT,
                "Accept": accept,
                "Accept-Encoding": "gzip",
                "Connection": "close",
            },
        )
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                raw = resp.read()
                if (resp.headers.get("Content-Encoding") or "").lower() == "gzip" or raw[:2] == b"\x1f\x8b":
                    try:
                        raw = gzip.decompress(raw)
                    except Exception:
                        pass
                return raw.decode("utf-8", errors="replace")
        except urllib.error.HTTPError as exc:
            if exc.code == 404:
                raise ValueError("Kullanıcı adı bulunamadı. Lütfen kullanıcı adını kontrol edin.") from exc
            if exc.code == 429:
                if attempt + 1 < retries:
                    time.sleep(0.8)
                    continue
                raise ValueError("Çok fazla istek gönderildi. Lütfen birkaç saniye bekleyip tekrar deneyin.") from exc
            if exc.code >= 500 and attempt + 1 < retries:
                time.sleep(0.4)
                last_exc = exc
                continue
            raise ValueError(f"Sunucu hatası (HTTP {exc.code}).") from exc
        except (urllib.error.URLError, TimeoutError, ConnectionResetError, OSError) as exc:
            last_exc = exc
            if attempt + 1 < retries:
                time.sleep(0.4)
                continue
            if isinstance(exc, TimeoutError):
                raise ValueError("İstek zaman aşımına uğradı. Lütfen tekrar deneyin.") from exc
            reason = getattr(exc, "reason", exc)
            raise ValueError(f"İnternet bağlantısı veya API erişimi başarısız: {reason}") from exc

    raise ValueError(f"API erişimi başarısız: {last_exc}")


def _format_epoch(ts: int) -> str:
    try:
        dt = datetime.datetime.fromtimestamp(ts)
        return dt.strftime("%d.%m.%Y %H:%M")
    except Exception:
        return ""


def _chesscom_outcome(white_res: str, black_res: str, user_color: str) -> Tuple[str, str]:
    """Return (pgn_result, user_outcome 'win'|'loss'|'draw')."""
    if white_res == "win":
        return "1-0", ("win" if user_color == "white" else "loss")
    if black_res == "win":
        return "0-1", ("win" if user_color == "black" else "loss")
    return "1/2-1/2", "draw"


def fetch_chesscom_games(username: str, limit: int = 15) -> List[Dict[str, Any]]:
    """Fetch most recent standard chess games for a Chess.com username."""
    clean = username.strip().lower()
    if not clean:
        raise ValueError("Lütfen bir Chess.com kullanıcı adı girin.")

    cache_key = ("chesscom", clean, limit)
    cached = _cache_get(cache_key)
    if cached is not None:
        return cached

    started = time.time()
    encoded = urllib.parse.quote(clean)
    archives_data = json.loads(_http_get_text(f"https://api.chess.com/pub/player/{encoded}/games/archives", timeout=9.0))
    archives: List[str] = archives_data.get("archives") or []
    if not archives:
        raise ValueError(f"'{username}' kullanıcısı için kayıtlı maç bulunamadı.")

    collected: List[Dict[str, Any]] = []
    # Walk from most recent monthly archive backwards (up to 3 archives, bounded within ~18s total)
    for archive_url in reversed(archives[-3:]):
        if collected and (time.time() - started) > 15.0:
            break
        month_data = json.loads(_http_get_text(archive_url, timeout=10.0))
        raw_games = month_data.get("games") or []
        for g in reversed(raw_games):
            if g.get("rules") and g.get("rules") != "chess":
                continue
            pgn = g.get("pgn")
            if not pgn or not pgn.strip():
                continue

            white = g.get("white") or {}
            black = g.get("black") or {}
            w_name = white.get("username", "Beyaz")
            b_name = black.get("username", "Siyah")
            user_color = "white" if w_name.lower() == clean else "black"
            pgn_res, user_outcome = _chesscom_outcome(
                white.get("result", ""), black.get("result", ""), user_color
            )

            collected.append({
                "id": g.get("uuid") or g.get("url") or str(g.get("end_time", len(collected))),
                "platform": "chesscom",
                "white": w_name,
                "black": b_name,
                "white_elo": white.get("rating"),
                "black_elo": black.get("rating"),
                "user_color": user_color,
                "user_outcome": user_outcome,
                "result": pgn_res,
                "time_class": (g.get("time_class") or "rapid").capitalize(),
                "time_control": g.get("time_control", ""),
                "date": _format_epoch(int(g.get("end_time", 0))) if g.get("end_time") else "",
                "url": g.get("url", ""),
                "opening": "",
                "pgn": pgn,
            })
            if len(collected) >= limit:
                _cache_set(cache_key, collected)
                return collected

    if not collected:
        raise ValueError(f"'{username}' için standart satranç maçı bulunamadı.")
    _cache_set(cache_key, collected)
    return collected


def fetch_lichess_games(username: str, limit: int = 15) -> List[Dict[str, Any]]:
    """Fetch most recent standard chess games for a Lichess username."""
    clean = username.strip()
    if not clean:
        raise ValueError("Lütfen bir Lichess kullanıcı adı girin.")

    cache_key = ("lichess", clean.lower(), limit)
    cached = _cache_get(cache_key)
    if cached is not None:
        return cached

    encoded = urllib.parse.quote(clean)
    url = (
        f"https://lichess.org/api/games/user/{encoded}"
        f"?max={max(1, min(30, limit))}&pgnInJson=true&opening=true&clocks=false&evals=false&perfType=bullet,blitz,rapid,classical,correspondence"
    )
    raw = _http_get_text(url, accept="application/x-ndjson", timeout=12.0)
    lines = [ln.strip() for ln in raw.splitlines() if ln.strip()]
    if not lines:
        raise ValueError(f"'{username}' kullanıcısı için Lichess maçı bulunamadı.")

    collected: List[Dict[str, Any]] = []
    clean_low = clean.lower()

    for ln in lines:
        g = json.loads(ln)
        if g.get("variant") and g.get("variant") != "standard":
            continue
        pgn = g.get("pgn")
        if not pgn or not pgn.strip():
            continue

        players = g.get("players") or {}
        w_obj = players.get("white") or {}
        b_obj = players.get("black") or {}
        w_name = (w_obj.get("user") or {}).get("name") or ("AI" if w_obj.get("aiLevel") else "Anonim")
        b_name = (b_obj.get("user") or {}).get("name") or ("AI" if b_obj.get("aiLevel") else "Anonim")

        user_color = "white" if w_name.lower() == clean_low else "black"
        winner = g.get("winner")
        if winner == "white":
            pgn_res = "1-0"
            user_outcome = "win" if user_color == "white" else "loss"
        elif winner == "black":
            pgn_res = "0-1"
            user_outcome = "win" if user_color == "black" else "loss"
        else:
            pgn_res = "1/2-1/2"
            user_outcome = "draw"

        created_ms = g.get("createdAt") or g.get("lastMoveAt") or 0
        opening_name = (g.get("opening") or {}).get("name", "")
        game_id = g.get("id", str(len(collected)))

        collected.append({
            "id": game_id,
            "platform": "lichess",
            "white": w_name,
            "black": b_name,
            "white_elo": w_obj.get("rating"),
            "black_elo": b_obj.get("rating"),
            "user_color": user_color,
            "user_outcome": user_outcome,
            "result": pgn_res,
            "time_class": (g.get("speed") or g.get("perf") or "rapid").capitalize(),
            "time_control": "",
            "date": _format_epoch(int(created_ms / 1000)) if created_ms else "",
            "url": f"https://lichess.org/{game_id}",
            "opening": opening_name,
            "pgn": pgn,
        })

    if not collected:
        raise ValueError(f"'{username}' için standart Lichess maçı bulunamadı.")
    _cache_set(cache_key, collected)
    return collected
