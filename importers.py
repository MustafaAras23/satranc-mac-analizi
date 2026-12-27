"""Fetch recent chess games from Chess.com and Lichess public APIs."""

from __future__ import annotations

import datetime
import json
import urllib.error
import urllib.parse
import urllib.request
from typing import Any, Dict, List, Tuple

USER_AGENT = "Stockfish-Satranc-Analiz/1.0 (Local Desktop Analyzer)"


def _http_get_text(url: str, accept: str = "application/json", timeout: float = 12.0) -> str:
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": USER_AGENT,
            "Accept": accept,
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return resp.read().decode("utf-8", errors="replace")
    except urllib.error.HTTPError as exc:
        if exc.code == 404:
            raise ValueError("Kullanıcı adı bulunamadı. Lütfen kullanıcı adını kontrol edin.") from exc
        if exc.code == 429:
            raise ValueError("Çok fazla istek gönderildi. Lütfen birkaç saniye bekleyip tekrar deneyin.") from exc
        raise ValueError(f"Sunucu hatası (HTTP {exc.code}).") from exc
    except urllib.error.URLError as exc:
        raise ValueError(f"İnternet bağlantısı veya API erişimi başarısız: {exc.reason}") from exc
    except TimeoutError as exc:
        raise ValueError("İstek zaman aşımına uğradı. Lütfen tekrar deneyin.") from exc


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

    encoded = urllib.parse.quote(clean)
    archives_data = json.loads(_http_get_text(f"https://api.chess.com/pub/player/{encoded}/games/archives"))
    archives: List[str] = archives_data.get("archives") or []
    if not archives:
        raise ValueError(f"'{username}' kullanıcısı için kayıtlı maç bulunamadı.")

    collected: List[Dict[str, Any]] = []
    # Walk from most recent monthly archive backwards (up to 3 archives)
    for archive_url in reversed(archives[-3:]):
        month_data = json.loads(_http_get_text(archive_url))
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
                return collected

    if not collected:
        raise ValueError(f"'{username}' için standart satranç maçı bulunamadı.")
    return collected


def fetch_lichess_games(username: str, limit: int = 15) -> List[Dict[str, Any]]:
    """Fetch most recent standard chess games for a Lichess username."""
    clean = username.strip()
    if not clean:
        raise ValueError("Lütfen bir Lichess kullanıcı adı girin.")

    encoded = urllib.parse.quote(clean)
    url = (
        f"https://lichess.org/api/games/user/{encoded}"
        f"?max={max(1, min(30, limit))}&pgnInJson=true&opening=true&clocks=false&evals=false&perfType=bullet,blitz,rapid,classical,correspondence"
    )
    raw = _http_get_text(url, accept="application/x-ndjson")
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
    return collected
