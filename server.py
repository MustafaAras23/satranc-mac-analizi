"""Local HTTP server for the Stockfish 19 Chess Match Analyzer & VS Arena app."""

from __future__ import annotations

import argparse
import json
import mimetypes
import signal
import sys
import threading
import time
import uuid
import webbrowser
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any, Dict, Optional
from urllib.parse import parse_qs, unquote, urlparse

import chess

from analyzer import ENGINE_PATH, GameAnalysisController, QuickEngineManager
from importers import fetch_chesscom_games, fetch_lichess_games
from opening_lessons import explore_opening_fen, get_opening_lesson, list_opening_lessons
from parser import legal_moves_map, parse_game_input, san_to_turkish
from puzzles import PuzzleManager
from pvp_rooms import PvPRoomManager, detect_lan_ip, validate_local_pvp_move
from storage import MatchHistoryStore
from voice import ALLOWED_VOICES, CustomSoundManager, CustomVoiceProfileManager, LocalXTTSManager, NeuralTTSService
from vs_engine import VSMatchEngine, build_live_coach_feedback, get_opponent, list_opponents

BASE_DIR = Path(__file__).resolve().parent
STATIC_DIR = BASE_DIR / "static"

quick_engine = QuickEngineManager(ENGINE_PATH)
game_controller = GameAnalysisController(ENGINE_PATH)
history_store = MatchHistoryStore()
tts_service = NeuralTTSService()
custom_sounds = CustomSoundManager()
voice_profile = CustomVoiceProfileManager()
xtts_manager = LocalXTTSManager()
vs_engine = VSMatchEngine(ENGINE_PATH)
puzzle_manager = PuzzleManager()
pvp_rooms = PvPRoomManager()
server_net_info: Dict[str, Any] = {"host": "127.0.0.1", "port": 8765, "lan_ip": detect_lan_ip()}


class LifecycleWatchdog:
    """Tracks open browser/app tabs via heartbeats and shuts down the server cleanly when all windows close."""

    def __init__(self, enabled: bool = False, grace_seconds: float = 5.0, stale_seconds: float = 180.0):
        self.enabled = enabled
        self.grace_seconds = grace_seconds
        self.stale_seconds = stale_seconds
        self._lock = threading.Lock()
        self._clients: Dict[str, float] = {}
        self._ever_connected = False
        self._started_at = time.time()
        self._close_deadline: Optional[float] = None
        self._on_shutdown = None

    def start(self, on_shutdown: Any) -> None:
        self._on_shutdown = on_shutdown
        if not self.enabled:
            return
        t = threading.Thread(target=self._loop, daemon=True)
        t.start()

    def heartbeat(self, client_id: str) -> None:
        if not client_id:
            return
        now = time.time()
        with self._lock:
            self._clients[client_id] = now
            self._ever_connected = True
            self._close_deadline = None

    def client_closed(self, client_id: str) -> None:
        now = time.time()
        with self._lock:
            if client_id:
                self._clients.pop(client_id, None)
            self._clients = {k: ts for k, ts in self._clients.items() if now - ts <= self.stale_seconds}
            if self._ever_connected and not self._clients:
                self._close_deadline = now + self.grace_seconds

    def _loop(self) -> None:
        while True:
            time.sleep(1.0)
            now = time.time()
            should_stop = False
            with self._lock:
                if self._clients:
                    self._clients = {k: ts for k, ts in self._clients.items() if now - ts <= self.stale_seconds}
                    if self._ever_connected and not self._clients and self._close_deadline is None:
                        self._close_deadline = now + 2.0

                if self._close_deadline is not None and now >= self._close_deadline:
                    should_stop = True
                elif not self._ever_connected and (now - self._started_at) > 50.0:
                    should_stop = True

            if should_stop:
                if game_controller.has_active_jobs():
                    continue
                if self._on_shutdown:
                    self._on_shutdown()
                return


lifecycle = LifecycleWatchdog(enabled=False)

EXAMPLE_GAMES = [
    {
        "id": "opera",
        "title": "Opera Oyunu (Morphy, 1858)",
        "subtitle": "Klasik taktik feda ve şah mat",
        "pgn": (
            '[Event "Opera Oyunu"]\n'
            '[White "Paul Morphy"]\n'
            '[Black "Dük Karl & Kont Isouard"]\n'
            '[Date "1858.11.02"]\n'
            '[Result "1-0"]\n\n'
            "1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 "
            "6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 "
            "11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 "
            "15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8# 1-0"
        ),
    },
    {
        "id": "italian_blunders",
        "title": "İtalyan Açılışı (Hatalı Kulüp Maçı)",
        "subtitle": "Gaf, fırsat kaçırma ve taktik dönüşler",
        "pgn": (
            '[Event "Kulüp Maçı"]\n'
            '[White "Beyaz Oyuncu"]\n'
            '[Black "Siyah Oyuncu"]\n'
            '[Result "1-0"]\n\n'
            "1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d4 exd4 "
            "6. cxd4 Bb4+ 7. Nc3 Nxe4 8. O-O Bxc3 9. bxc3 d5 "
            "10. Ba3 dxc4 11. Re1 f5 12. Nd2 Kf7 13. Nxe4 fxe4 "
            "14. Rxe4 Bf5 15. Qf3 Qf6 16. Rf4 g6 17. g4 Qg5 "
            "18. h4 Qxh4 19. gxf5 Qg5+ 20. Rg4 1-0"
        ),
    },
    {
        "id": "turkish_notation",
        "title": "Türkçe Notasyon Örneği (Kızarmış Ciğer)",
        "subtitle": "A/F/K/V/Ş Türkçe harfleriyle yazılmış maç",
        "pgn": (
            "1. e4 e5 2. Af3 Ac6 3. Fc4 Af6 4. Ag5 d5 5. exd5 Axd5 "
            "6. Axf7 Şxf7 7. Vf3+ Şe6 8. Ac3 Ace7 9. d4 c6 10. Fg5 h6 "
            "11. Fxe7 Fxe7 12. O-O-O Kf8 13. Ve4 Kf4 14. Vxe5+"
        ),
    },
]


class AnalyzerRequestHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    timeout = 30.0

    def handle(self) -> None:
        try:
            super().handle()
        except (ConnectionAbortedError, ConnectionResetError, BrokenPipeError, TimeoutError, OSError):
            pass

    def log_message(self, format: str, *args: Any) -> None:
        if args and len(args) >= 2 and str(args[1]).startswith(("4", "5")):
            sys.stderr.write(f"[HTTP] {self.address_string()} - {format % args}\n")

    def _send_json(self, payload: Dict[str, Any], status: int = HTTPStatus.OK) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.close_connection = True
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("Connection", "close")
        self.end_headers()
        self.wfile.write(body)

    def _send_bytes(self, data: bytes, mime: str, cache_control: str = "no-store") -> None:
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", cache_control)
        self.end_headers()
        self.wfile.write(data)

    def _read_json_body(self) -> Dict[str, Any]:
        length = int(self.headers.get("Content-Length", "0"))
        if length <= 0:
            return {}
        if length > 2 * 1024 * 1024:
            raise ValueError("İstek gövdesi çok büyük (maksimum 2MB).")
        raw = self.rfile.read(length)
        return json.loads(raw.decode("utf-8"))

    def _serve_static(self, req_path: str) -> None:
        rel = req_path.lstrip("/") or "index.html"
        target = (STATIC_DIR / rel).resolve()
        if not str(target).startswith(str(STATIC_DIR.resolve())) or not target.is_file():
            self.send_error(HTTPStatus.NOT_FOUND, "Dosya bulunamadı")
            return

        mime, _ = mimetypes.guess_type(str(target))
        if target.suffix == ".js":
            mime = "application/javascript; charset=utf-8"
        elif target.suffix == ".css":
            mime = "text/css; charset=utf-8"
        elif target.suffix == ".html":
            mime = "text/html; charset=utf-8"
        elif target.suffix == ".mp3":
            mime = "audio/mpeg"
        elif target.suffix == ".ogg":
            mime = "audio/ogg"
        elif target.suffix == ".wav":
            mime = "audio/wav"
        elif not mime:
            mime = "application/octet-stream"

        cache_hdr = "public, max-age=86400" if rel.startswith("sounds/") else "no-store"
        self._send_bytes(target.read_bytes(), mime, cache_control=cache_hdr)

    def do_GET(self) -> None:
        parsed_url = urlparse(self.path)
        path = parsed_url.path

        if path == "/api/health":
            try:
                info = quick_engine.get_info()
                self._send_json({"ok": True, "engine": info, "examples": EXAMPLE_GAMES})
            except Exception as exc:
                self._send_json({"ok": False, "error": str(exc)}, status=HTTPStatus.INTERNAL_SERVER_ERROR)
            return

        if path == "/api/board-start":
            board = chess.Board()
            self._send_json({
                "ok": True,
                "fen": board.fen(),
                "turn": "white",
                "legal_moves": legal_moves_map(board),
            })
            return

        if path == "/api/import/chesscom":
            qs = parse_qs(parsed_url.query)
            username = (qs.get("username") or [""])[0]
            limit = int((qs.get("limit") or ["15"])[0])
            try:
                games = fetch_chesscom_games(username, limit=max(1, min(30, limit)))
                self._send_json({"ok": True, "platform": "chesscom", "username": username, "games": games})
            except ValueError as exc:
                self._send_json({"ok": False, "error": str(exc)}, status=HTTPStatus.BAD_REQUEST)
            except Exception as exc:
                self._send_json({"ok": False, "error": f"Chess.com erişim hatası: {exc}"}, status=HTTPStatus.INTERNAL_SERVER_ERROR)
            return

        if path == "/api/import/lichess":
            qs = parse_qs(parsed_url.query)
            username = (qs.get("username") or [""])[0]
            limit = int((qs.get("limit") or ["15"])[0])
            try:
                games = fetch_lichess_games(username, limit=max(1, min(30, limit)))
                self._send_json({"ok": True, "platform": "lichess", "username": username, "games": games})
            except ValueError as exc:
                self._send_json({"ok": False, "error": str(exc)}, status=HTTPStatus.BAD_REQUEST)
            except Exception as exc:
                self._send_json({"ok": False, "error": f"Lichess erişim hatası: {exc}"}, status=HTTPStatus.INTERNAL_SERVER_ERROR)
            return

        if path == "/api/vs/opponents":
            self._send_json({"ok": True, **list_opponents()})
            return

        if path == "/api/puzzles/meta":
            self._send_json({"ok": True, **puzzle_manager.get_meta()})
            return

        if path == "/api/voice-profile":
            self._send_json({"ok": True, "profile": voice_profile.get_profile(), "xtts": xtts_manager.get_status()})
            return

        if path == "/api/voice-profile/sample":
            found = voice_profile.get_sample_file()
            if not found:
                self.send_error(HTTPStatus.NOT_FOUND, "Referans ses bulunamadı")
                return
            audio_bytes, mime = found
            self._send_bytes(audio_bytes, mime, cache_control="no-cache")
            return

        if path == "/api/openings":
            qs = parse_qs(parsed_url.query)
            category = (qs.get("category") or ["all"])[0]
            q = (qs.get("q") or [""])[0]
            self._send_json({"ok": True, "openings": list_opening_lessons(category=category, query=q)})
            return

        if path.startswith("/api/openings/"):
            lesson_id = path[len("/api/openings/"):].strip("/")
            lesson = get_opening_lesson(lesson_id)
            if not lesson:
                self._send_json({"ok": False, "error": "Açılış dersi bulunamadı."}, status=HTTPStatus.NOT_FOUND)
            else:
                self._send_json({"ok": True, "lesson": lesson})
            return

        if path == "/api/tts/status":
            self._send_json({
                "ok": True,
                "neural_available": tts_service.is_available(),
                "voices": list(ALLOWED_VOICES.values()),
                "xtts": xtts_manager.get_status(),
            })
            return

        if path == "/api/custom-sounds":
            self._send_json({"ok": True, **custom_sounds.list_slots()})
            return

        if path.startswith("/api/custom-sounds/"):
            parts = path[len("/api/custom-sounds/"):].strip("/").split("/")
            if len(parts) == 2 and parts[1] == "file":
                found = custom_sounds.get_clip_file(parts[0])
                if not found:
                    self.send_error(HTTPStatus.NOT_FOUND, "Ses klibi bulunamadı")
                    return
                audio_bytes, mime = found
                self._send_bytes(audio_bytes, mime, cache_control="no-cache")
                return

        if path == "/api/history":
            qs = parse_qs(parsed_url.query)
            q = (qs.get("q") or [""])[0]
            fav = (qs.get("favorites") or ["0"])[0] in ("1", "true", "yes")
            items = history_store.list_matches(query=q, favorites_only=fav)
            self._send_json({"ok": True, "matches": items})
            return

        if path.startswith("/api/pvp/room/"):
            code = path[len("/api/pvp/room/"):].strip("/")
            qs = parse_qs(parsed_url.query)
            token = (qs.get("token") or [""])[0]
            try:
                room = pvp_rooms.get_room(code, token=token)
                self._send_json({"ok": True, "room": room, "net": server_net_info})
            except ValueError as exc:
                self._send_json({"ok": False, "error": str(exc)}, status=HTTPStatus.NOT_FOUND)
            return

        if path.startswith("/api/history/"):
            rest = path[len("/api/history/"):].strip("/")
            if rest.isdigit():
                match = history_store.get_match(int(rest))
                if not match:
                    self._send_json({"ok": False, "error": "Kayıtlı maç bulunamadı."}, status=HTTPStatus.NOT_FOUND)
                else:
                    self._send_json({"ok": True, "match": match})
                return

        self._serve_static(path)

    def do_POST(self) -> None:
        parsed_url = urlparse(self.path)
        path = parsed_url.path

        if path == "/api/heartbeat":
            try:
                data = self._read_json_body()
                lifecycle.heartbeat(str(data.get("client_id", "")))
            except Exception:
                pass
            self._send_json({"ok": True, "auto_shutdown": lifecycle.enabled})
            return

        if path == "/api/client-close":
            try:
                data = self._read_json_body()
                lifecycle.client_closed(str(data.get("client_id", "")))
            except Exception:
                lifecycle.client_closed("")
            self._send_json({"ok": True})
            return

        if path == "/api/parse":
            try:
                data = self._read_json_body()
                parsed = parse_game_input(data.get("moves", ""), custom_fen=data.get("fen"))
                self._send_json({"ok": True, "game": parsed})
            except ValueError as exc:
                self._send_json({"ok": False, "error": str(exc)}, status=HTTPStatus.BAD_REQUEST)
            except Exception as exc:
                self._send_json({"ok": False, "error": f"Ayrıştırma hatası: {exc}"}, status=HTTPStatus.INTERNAL_SERVER_ERROR)
            return

        if path == "/api/legal-moves":
            try:
                data = self._read_json_body()
                board = chess.Board(data.get("fen") or chess.STARTING_FEN)
                self._send_json({
                    "ok": True,
                    "fen": board.fen(),
                    "turn": "white" if board.turn == chess.WHITE else "black",
                    "is_check": board.is_check(),
                    "is_game_over": board.is_game_over(),
                    "legal_moves": legal_moves_map(board),
                })
            except Exception as exc:
                self._send_json({"ok": False, "error": str(exc)}, status=HTTPStatus.BAD_REQUEST)
            return

        if path == "/api/make-move":
            try:
                data = self._read_json_body()
                board = chess.Board(data.get("fen") or chess.STARTING_FEN)
                uci = (data.get("uci") or "").strip().lower()
                mv = chess.Move.from_uci(uci)
                if mv not in board.legal_moves:
                    raise ValueError(f"Kurallara aykırı hamle: {uci}")
                san = board.san(mv)
                tr_san = san_to_turkish(san)
                is_cap = board.is_capture(mv)
                board.push(mv)
                self._send_json({
                    "ok": True,
                    "san": san,
                    "tr_san": tr_san,
                    "uci": mv.uci(),
                    "from": chess.square_name(mv.from_square),
                    "to": chess.square_name(mv.to_square),
                    "is_capture": is_cap,
                    "is_check": board.is_check(),
                    "is_checkmate": board.is_checkmate(),
                    "fen": board.fen(),
                    "turn": "white" if board.turn == chess.WHITE else "black",
                    "legal_moves": legal_moves_map(board),
                })
            except Exception as exc:
                self._send_json({"ok": False, "error": str(exc)}, status=HTTPStatus.BAD_REQUEST)
            return

        if path == "/api/position":
            try:
                data = self._read_json_body()
                fen = data.get("fen") or chess.STARTING_FEN
                depth = int(data.get("depth", 15))
                time_limit = float(data.get("time_limit", 0.6))
                multipv = int(data.get("multipv", 3))
                res = quick_engine.analyze_fen(fen, depth=depth, time_limit=time_limit, multipv=multipv)
                self._send_json({"ok": True, "analysis": res})
            except Exception as exc:
                self._send_json({"ok": False, "error": str(exc)}, status=HTTPStatus.BAD_REQUEST)
            return

        if path == "/api/cancel":
            try:
                data = self._read_json_body()
                job_id = str(data.get("job_id") or "")
                cancelled = game_controller.cancel_job(job_id)
                self._send_json({"ok": True, "cancelled": cancelled})
            except Exception as exc:
                self._send_json({"ok": False, "error": str(exc)}, status=HTTPStatus.BAD_REQUEST)
            return

        if path == "/api/pvp/local-move":
            try:
                data = self._read_json_body()
                res = validate_local_pvp_move(str(data.get("fen") or chess.STARTING_FEN), str(data.get("uci") or ""))
                self._send_json({"ok": True, **res})
            except ValueError as exc:
                self._send_json({"ok": False, "error": str(exc)}, status=HTTPStatus.BAD_REQUEST)
            except Exception as exc:
                self._send_json({"ok": False, "error": f"Hamle hatası: {exc}"}, status=HTTPStatus.INTERNAL_SERVER_ERROR)
            return

        if path == "/api/pvp/create":
            try:
                data = self._read_json_body()
                token, room = pvp_rooms.create_room(
                    host_name=str(data.get("host_name") or "Oyuncu 1"),
                    color_pref=str(data.get("color_pref") or "white"),
                    time_control=str(data.get("time_control") or "none"),
                )
                self._send_json({"ok": True, "token": token, "room": room, "net": server_net_info})
            except ValueError as exc:
                self._send_json({"ok": False, "error": str(exc)}, status=HTTPStatus.BAD_REQUEST)
            except Exception as exc:
                self._send_json({"ok": False, "error": f"Oda oluşturulamadı: {exc}"}, status=HTTPStatus.INTERNAL_SERVER_ERROR)
            return

        if path == "/api/pvp/join":
            try:
                data = self._read_json_body()
                token, room = pvp_rooms.join_room(
                    code_raw=str(data.get("code") or ""),
                    guest_name=str(data.get("guest_name") or "Oyuncu 2"),
                )
                self._send_json({"ok": True, "token": token, "room": room, "net": server_net_info})
            except ValueError as exc:
                self._send_json({"ok": False, "error": str(exc)}, status=HTTPStatus.BAD_REQUEST)
            except Exception as exc:
                self._send_json({"ok": False, "error": f"Odaya katılınamadı: {exc}"}, status=HTTPStatus.INTERNAL_SERVER_ERROR)
            return

        if path == "/api/pvp/move":
            try:
                data = self._read_json_body()
                room = pvp_rooms.make_move(
                    code_raw=str(data.get("code") or ""),
                    token=str(data.get("token") or ""),
                    uci=str(data.get("uci") or ""),
                )
                self._send_json({"ok": True, "room": room})
            except ValueError as exc:
                self._send_json({"ok": False, "error": str(exc)}, status=HTTPStatus.BAD_REQUEST)
            except Exception as exc:
                self._send_json({"ok": False, "error": f"Hamle gönderilemedi: {exc}"}, status=HTTPStatus.INTERNAL_SERVER_ERROR)
            return

        if path == "/api/pvp/action":
            try:
                data = self._read_json_body()
                res = pvp_rooms.perform_action(
                    code_raw=str(data.get("code") or ""),
                    token=str(data.get("token") or ""),
                    action=str(data.get("action") or ""),
                )
                self._send_json({"ok": True, "room": res})
            except ValueError as exc:
                self._send_json({"ok": False, "error": str(exc)}, status=HTTPStatus.BAD_REQUEST)
            except Exception as exc:
                self._send_json({"ok": False, "error": f"İşlem başarısız: {exc}"}, status=HTTPStatus.INTERNAL_SERVER_ERROR)
            return

        if path == "/api/vs/player-move":
            try:
                data = self._read_json_body()
                fen = data.get("fen") or chess.STARTING_FEN
                uci = (data.get("uci") or "").strip().lower()
                opp_id = str(data.get("opponent_id") or "bot_800")

                board_before = chess.Board(fen)
                mv = chess.Move.from_uci(uci)
                if mv not in board_before.legal_moves:
                    raise ValueError(f"Kurallara aykırı hamle: {uci}")

                eval_before = quick_engine.analyze_fen(board_before.fen(), depth=11, time_limit=0.18, multipv=2)
                board_after = board_before.copy()
                board_after.push(mv)
                eval_after = quick_engine.analyze_fen(board_after.fen(), depth=11, time_limit=0.16, multipv=1)

                opp = get_opponent(opp_id)
                feedback = build_live_coach_feedback(board_before, mv, eval_before, eval_after, opp)

                result = "*"
                if board_after.is_checkmate():
                    result = "1-0" if board_before.turn == chess.WHITE else "0-1"
                elif board_after.is_stalemate() or board_after.is_insufficient_material():
                    result = "1/2-1/2"

                self._send_json({
                    "ok": True,
                    **feedback,
                    "fen": board_after.fen(),
                    "turn": "white" if board_after.turn == chess.WHITE else "black",
                    "game_over": board_after.is_game_over(),
                    "result": result,
                    "is_stalemate": board_after.is_stalemate(),
                    "legal_moves": legal_moves_map(board_after),
                })
            except ValueError as exc:
                self._send_json({"ok": False, "error": str(exc)}, status=HTTPStatus.BAD_REQUEST)
            except Exception as exc:
                self._send_json({"ok": False, "error": f"Hamle değerlendirme hatası: {exc}"}, status=HTTPStatus.INTERNAL_SERVER_ERROR)
            return

        if path == "/api/vs/bot-move":
            try:
                data = self._read_json_body()
                fen = data.get("fen") or chess.STARTING_FEN
                opp_id = str(data.get("opponent_id") or "bot_800")
                res = vs_engine.pick_move(fen, opp_id)
                if not res.get("game_over"):
                    ev = quick_engine.analyze_fen(res["fen"], depth=11, time_limit=0.18, multipv=2)
                    res["eval_after"] = ev
                self._send_json({"ok": True, **res})
            except Exception as exc:
                self._send_json({"ok": False, "error": f"Rakip hamle hatası: {exc}"}, status=HTTPStatus.INTERNAL_SERVER_ERROR)
            return

        if path == "/api/puzzles/next":
            try:
                data = self._read_json_body()
                puz = puzzle_manager.pick_next(
                    min_elo=int(data.get("min_elo", 1000)),
                    max_elo=int(data.get("max_elo", 2000)),
                    theme=str(data.get("theme", "all")),
                    exclude_ids=data.get("exclude_ids") or [],
                    target_elo=int(data["target_elo"]) if data.get("target_elo") is not None else None,
                )
                if not puz:
                    self._send_json({"ok": False, "error": "Uygun bulmaca bulunamadı."}, status=HTTPStatus.NOT_FOUND)
                else:
                    self._send_json({"ok": True, "puzzle": puz})
            except Exception as exc:
                self._send_json({"ok": False, "error": f"Bulmaca yüklenemedi: {exc}"}, status=HTTPStatus.BAD_REQUEST)
            return

        if path == "/api/puzzles/check":
            try:
                data = self._read_json_body()
                res = puzzle_manager.check_move(
                    puzzle_id=str(data.get("puzzle_id") or ""),
                    step_index=int(data.get("step_index", 1)),
                    move_uci=str(data.get("move_uci") or ""),
                )
                self._send_json({"ok": True, **res})
            except ValueError as exc:
                self._send_json({"ok": False, "error": str(exc)}, status=HTTPStatus.BAD_REQUEST)
            except Exception as exc:
                self._send_json({"ok": False, "error": f"Hamle doğrulanamadı: {exc}"}, status=HTTPStatus.INTERNAL_SERVER_ERROR)
            return

        if path == "/api/puzzles/hint":
            try:
                data = self._read_json_body()
                res = puzzle_manager.get_hint(
                    puzzle_id=str(data.get("puzzle_id") or ""),
                    step_index=int(data.get("step_index", 1)),
                    level=int(data.get("level", 1)),
                )
                self._send_json({"ok": True, **res})
            except ValueError as exc:
                self._send_json({"ok": False, "error": str(exc)}, status=HTTPStatus.BAD_REQUEST)
            except Exception as exc:
                self._send_json({"ok": False, "error": f"İpucu üretilemedi: {exc}"}, status=HTTPStatus.INTERNAL_SERVER_ERROR)
            return

        if path == "/api/vs/hint":
            try:
                data = self._read_json_body()
                fen = data.get("fen") or chess.STARTING_FEN
                res = quick_engine.analyze_fen(fen, depth=14, time_limit=0.5, multipv=2)
                self._send_json({"ok": True, "hint": res})
            except Exception as exc:
                self._send_json({"ok": False, "error": str(exc)}, status=HTTPStatus.BAD_REQUEST)
            return

        if path == "/api/voice-profile/upload":
            try:
                length = int(self.headers.get("Content-Length", "0"))
                if length <= 0:
                    raise ValueError("Boş ses dosyası gönderildi.")
                if length > 9 * 1024 * 1024:
                    raise ValueError("Ses dosyası en fazla 8 MB olabilir.")
                raw_audio = self.rfile.read(length)
                orig_name = unquote(self.headers.get("X-Filename", "voice.wav"))
                prof_name = unquote(self.headers.get("X-Profile-Name", "Özel Sesim"))
                hz = float(self.headers.get("X-Detected-Hz", "0") or "0")
                mapped_voice = self.headers.get("X-Mapped-Voice", "tr-TR-AhmetNeural")
                mapped_pitch = int(self.headers.get("X-Mapped-Pitch", "0") or "0")
                mapped_rate = int(self.headers.get("X-Mapped-Rate", "6") or "6")
                xtts_url = unquote(self.headers.get("X-XTTS-Url", ""))
                saved = voice_profile.save_sample(
                    raw_audio,
                    orig_name,
                    profile_name=prof_name,
                    detected_hz=hz,
                    mapped_voice=mapped_voice,
                    mapped_pitch=mapped_pitch,
                    mapped_rate=mapped_rate,
                    xtts_url=xtts_url,
                )
                self._send_json({"ok": True, "profile": saved})
            except ValueError as exc:
                self._send_json({"ok": False, "error": str(exc)}, status=HTTPStatus.BAD_REQUEST)
            except Exception as exc:
                self._send_json({"ok": False, "error": f"Ses profili kaydetme hatası: {exc}"}, status=HTTPStatus.INTERNAL_SERVER_ERROR)
            return

        if path == "/api/voice-profile/delete":
            self._send_json({"ok": voice_profile.delete_profile()})
            return

        if path == "/api/voice-profile/bridge":
            data = self._read_json_body()
            url = (data.get("xtts_url") or "").strip()
            updated = voice_profile.update_bridge(url)
            if url.startswith("http://127.0.0.1:8020") or url.startswith("http://localhost:8020"):
                xtts_manager.ensure_started()
            self._send_json({"ok": True, "profile": updated, "xtts": xtts_manager.get_status()})
            return

        if path == "/api/openings/explore":
            try:
                data = self._read_json_body()
                fen = data.get("fen") or chess.STARTING_FEN
                lesson_id = data.get("lesson_id") or None
                variation_id = data.get("variation_id") or None
                res = explore_opening_fen(fen, lesson_id=lesson_id, variation_id=variation_id)
                self._send_json({"ok": True, **res})
            except Exception as exc:
                self._send_json({"ok": False, "error": str(exc)}, status=HTTPStatus.BAD_REQUEST)
            return

        if path == "/api/tts-stream":
            try:
                data = self._read_json_body()
                voice_choice = data.get("voice", "tr-TR-AhmetNeural")
                text_in = data.get("text", "")
                rate_in = int(data.get("rate", 6))
                pitch_in = int(data.get("pitch", 0))
                cancel_stale = bool(data.get("cancel_stale", True))

                # 1. Ultra-low-latency GPU XTTS-v2 live PCM stream (~370ms TTFB)
                if voice_choice == "custom_profile":
                    prof = voice_profile.get_profile()
                    xtts_url = (prof.get("xtts_url") or "").strip()
                    is_local_xtts = xtts_url.startswith("http://127.0.0.1:8020") or xtts_url.startswith("http://localhost:8020")
                    if is_local_xtts and not xtts_manager.is_ready_fast():
                        # Start XTTS asynchronously if not yet started, fall back instantly to Edge TTS
                        threading.Thread(target=xtts_manager.ensure_started, daemon=True).start()
                    else:
                        pcm_gen = voice_profile.stream_local_xtts_pcm(
                            text_in,
                            rate_pct=rate_in,
                            cancel_stale=cancel_stale,
                        )
                        if pcm_gen is not None:
                            self.send_response(HTTPStatus.OK)
                            self.send_header("Content-Type", "audio/pcm")
                            self.send_header("Transfer-Encoding", "chunked")
                            self.send_header("Cache-Control", "no-store")
                            self.send_header("X-Audio-Format", "pcm16le")
                            self.send_header("X-Sample-Rate", "24000")
                            self.send_header("X-TTS-Engine", "xtts-v2-stream")
                            self.end_headers()
                            try:
                                for chunk in pcm_gen:
                                    if chunk:
                                        self.wfile.write(f"{len(chunk):x}\r\n".encode("ascii") + chunk + b"\r\n")
                                        self.wfile.flush()
                                self.wfile.write(b"0\r\n\r\n")
                                self.wfile.flush()
                            except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
                                pass
                            finally:
                                pcm_gen.close()
                            return
                    voice_choice = prof.get("mapped_voice", "tr-TR-AhmetNeural")
                    pitch_in = int(prof.get("mapped_pitch", pitch_in))
                    rate_in = int(prof.get("mapped_rate", rate_in))

                # 2. Live streamed Edge Neural TTS (chunked MP3)
                mp3_gen = tts_service.stream_mp3(
                    text=text_in,
                    voice=voice_choice,
                    rate_pct=rate_in,
                    pitch_hz=pitch_in,
                )
                first_mp3 = next(mp3_gen, None)
                if not first_mp3:
                    raise RuntimeError("TTS motoru ses üretemedi.")
                self.send_response(HTTPStatus.OK)
                self.send_header("Content-Type", "audio/mpeg")
                self.send_header("Transfer-Encoding", "chunked")
                self.send_header("Cache-Control", "no-store")
                self.send_header("X-Audio-Format", "mp3")
                self.send_header("X-TTS-Engine", "edge-tts-stream")
                self.end_headers()
                try:
                    self.wfile.write(f"{len(first_mp3):x}\r\n".encode("ascii") + first_mp3 + b"\r\n")
                    self.wfile.flush()
                    for chunk in mp3_gen:
                        if chunk:
                            self.wfile.write(f"{len(chunk):x}\r\n".encode("ascii") + chunk + b"\r\n")
                            self.wfile.flush()
                    self.wfile.write(b"0\r\n\r\n")
                    self.wfile.flush()
                except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
                    pass
                finally:
                    mp3_gen.close()
            except ValueError as exc:
                self._send_json({"ok": False, "error": str(exc)}, status=HTTPStatus.BAD_REQUEST)
            except Exception as exc:
                self._send_json({"ok": False, "error": f"Ses akış hatası: {exc}"}, status=HTTPStatus.INTERNAL_SERVER_ERROR)
            return

        if path == "/api/tts":
            try:
                data = self._read_json_body()
                voice_choice = data.get("voice", "tr-TR-AhmetNeural")
                text_in = data.get("text", "")
                rate_in = int(data.get("rate", 6))
                pitch_in = int(data.get("pitch", 0))

                if voice_choice == "custom_profile":
                    prof = voice_profile.get_profile()
                    xtts_url = (prof.get("xtts_url") or "").strip()
                    is_local_xtts = xtts_url.startswith("http://127.0.0.1:8020") or xtts_url.startswith("http://localhost:8020")
                    if is_local_xtts and not xtts_manager.is_ready_fast():
                        threading.Thread(target=xtts_manager.ensure_started, daemon=True).start()
                    else:
                        try:
                            cloned = voice_profile.try_local_xtts(text_in, rate_pct=rate_in)
                            if cloned:
                                audio_bytes, mime = cloned
                                self.send_response(HTTPStatus.OK)
                                self.send_header("Content-Type", mime)
                                self.send_header("Content-Length", str(len(audio_bytes)))
                                self.send_header("Cache-Control", "no-store")
                                self.send_header("X-TTS-Engine", "xtts-v2")
                                self.end_headers()
                                self.wfile.write(audio_bytes)
                                return
                        except Exception:
                            pass
                    voice_choice = prof.get("mapped_voice", "tr-TR-AhmetNeural")
                    pitch_in = int(prof.get("mapped_pitch", pitch_in))
                    rate_in = int(prof.get("mapped_rate", rate_in))

                mp3 = tts_service.synthesize_mp3(
                    text=text_in,
                    voice=voice_choice,
                    rate_pct=rate_in,
                    pitch_hz=pitch_in,
                )
                self._send_bytes(mp3, "audio/mpeg", cache_control="no-store")
            except ValueError as exc:
                self._send_json({"ok": False, "error": str(exc)}, status=HTTPStatus.BAD_REQUEST)
            except Exception as exc:
                self._send_json({"ok": False, "error": f"Ses sentezleme hatası: {exc}"}, status=HTTPStatus.INTERNAL_SERVER_ERROR)
            return

        if path.startswith("/api/custom-sounds/"):
            parts = path[len("/api/custom-sounds/"):].strip("/").split("/")
            if len(parts) == 2 and parts[1] == "delete":
                deleted = custom_sounds.delete_clip(parts[0])
                self._send_json({"ok": deleted})
                return
            if len(parts) == 1:
                slot_id = parts[0]
                try:
                    length = int(self.headers.get("Content-Length", "0"))
                    if length <= 0:
                        raise ValueError("Boş dosya gönderildi.")
                    if length > 9 * 1024 * 1024:
                        raise ValueError("Ses dosyası çok büyük (maksimum 8 MB).")
                    raw_audio = self.rfile.read(length)
                    orig_name = unquote(self.headers.get("X-Filename", f"{slot_id}.mp3"))
                    saved = custom_sounds.save_clip(slot_id, raw_audio, orig_name)
                    self._send_json({"ok": True, "clip": saved})
                except ValueError as exc:
                    self._send_json({"ok": False, "error": str(exc)}, status=HTTPStatus.BAD_REQUEST)
                except Exception as exc:
                    self._send_json({"ok": False, "error": f"Yükleme hatası: {exc}"}, status=HTTPStatus.INTERNAL_SERVER_ERROR)
                return

        if path.startswith("/api/pvp/room/"):
            code = path[len("/api/pvp/room/"):].strip("/")
            qs = parse_qs(parsed_url.query)
            token = (qs.get("token") or [""])[0]
            try:
                room = pvp_rooms.get_room(code, token=token)
                self._send_json({"ok": True, "room": room, "net": server_net_info})
            except ValueError as exc:
                self._send_json({"ok": False, "error": str(exc)}, status=HTTPStatus.NOT_FOUND)
            return

        if path.startswith("/api/history/"):
            parts = path[len("/api/history/"):].strip("/").split("/")
            if len(parts) == 2 and parts[0].isdigit():
                match_id = int(parts[0])
                action = parts[1]
                if action == "favorite":
                    fav = history_store.toggle_favorite(match_id)
                    if fav is None:
                        self._send_json({"ok": False, "error": "Maç bulunamadı."}, status=HTTPStatus.NOT_FOUND)
                    else:
                        self._send_json({"ok": True, "favorite": fav})
                    return
                if action == "delete":
                    deleted = history_store.delete_match(match_id)
                    self._send_json({"ok": deleted})
                    return

        if path == "/api/analyze":
            try:
                data = self._read_json_body()
                raw_moves = data.get("moves", "")
                custom_fen = data.get("fen")
                source = str(data.get("source") or "manual")[:20]
                auto_save = bool(data.get("save_history", True))
                depth = int(data.get("depth", 14))
                time_per_move = float(data.get("time_per_move", 0.28))
                threads = int(data.get("threads", 8))
                hash_mb = int(data.get("hash_mb", 256))
                multipv = int(data.get("multipv", 2))
                job_id = str(data.get("job_id") or uuid.uuid4().hex[:12])

                parse_game_input(raw_moves, custom_fen=custom_fen)
            except ValueError as exc:
                self._send_json({"ok": False, "error": str(exc)}, status=HTTPStatus.BAD_REQUEST)
                return
            except Exception as exc:
                self._send_json({"ok": False, "error": f"Geçersiz istek: {exc}"}, status=HTTPStatus.BAD_REQUEST)
                return

            self.close_connection = True
            self.send_response(HTTPStatus.OK)
            self.send_header("Content-Type", "application/x-ndjson; charset=utf-8")
            self.send_header("Cache-Control", "no-cache")
            self.send_header("Connection", "close")
            self.end_headers()

            meta_captured: Dict[str, Any] = {}
            evals_captured: Dict[str, Any] = {}
            moves_captured: list[Dict[str, Any]] = []

            try:
                for evt in game_controller.stream_analyze_game(
                    raw_text=raw_moves,
                    job_id=job_id,
                    depth=depth,
                    time_per_move=time_per_move,
                    threads=threads,
                    hash_mb=hash_mb,
                    multipv=multipv,
                    custom_fen=custom_fen,
                ):
                    if evt["event"] == "meta":
                        meta_captured = evt["data"]
                    elif evt["event"] == "position_eval":
                        evals_captured[str(evt["data"]["ply"])] = evt["data"]["eval"]
                    elif evt["event"] == "move_analyzed":
                        mv = evt["data"]["move"]
                        moves_captured.append(mv)
                        ev_a = mv.get("eval_after") or {}
                        pv0 = (ev_a.get("pv_lines") or [None])[0]
                        evals_captured[str(evt["data"]["ply"])] = {
                            **ev_a,
                            "best_uci": pv0["first_uci"] if pv0 else None,
                            "best_san": pv0["first_san"] if pv0 else None,
                            "best_tr_san": pv0["first_tr_san"] if pv0 else None,
                            "best_from": pv0["first_from"] if pv0 else None,
                            "best_to": pv0["first_to"] if pv0 else None,
                        }
                    elif evt["event"] == "complete" and auto_save and meta_captured:
                        try:
                            saved_id = history_store.save_match(
                                meta=meta_captured,
                                evals_by_ply=evals_captured,
                                moves=moves_captured,
                                summary=evt["data"],
                                raw_moves=raw_moves,
                                source=source,
                            )
                            evt["data"]["history_id"] = saved_id
                        except Exception:
                            pass

                    line = (json.dumps(evt, ensure_ascii=False) + "\n").encode("utf-8")
                    self.wfile.write(line)
                    self.wfile.flush()
            except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
                game_controller.cancel_job(job_id)
            return

        self._send_json({"ok": False, "error": "Bilinmeyen API uç noktası"}, status=HTTPStatus.NOT_FOUND)

    def do_DELETE(self) -> None:
        parsed_url = urlparse(self.path)
        path = parsed_url.path
        if path.startswith("/api/history/"):
            rest = path[len("/api/history/"):].strip("/")
            if rest.isdigit():
                deleted = history_store.delete_match(int(rest))
                self._send_json({"ok": deleted})
                return
        self._send_json({"ok": False, "error": "Bilinmeyen API uç noktası"}, status=HTTPStatus.NOT_FOUND)


def main() -> None:
    parser = argparse.ArgumentParser(description="Stockfish Satranç Maç Analiz Sunucusu")
    parser.add_argument("--host", default="127.0.0.1", help="Dinlenecek adres (varsayılan: 127.0.0.1)")
    parser.add_argument("--port", type=int, default=8765, help="Port numarası (varsayılan: 8765)")
    parser.add_argument("--open", action="store_true", help="Tarayıcıyı otomatik aç")
    parser.add_argument("--auto-shutdown", action="store_true", help="Tüm uygulama pencereleri kapandığında sunucuyu otomatik kapat")
    args = parser.parse_args()

    global lifecycle
    lifecycle = LifecycleWatchdog(enabled=args.auto_shutdown)
    server_net_info["host"] = args.host
    server_net_info["port"] = args.port
    server_net_info["lan_ip"] = detect_lan_ip()

    server = ThreadingHTTPServer((args.host, args.port), AnalyzerRequestHandler)
    server.daemon_threads = True

    def trigger_shutdown() -> None:
        threading.Thread(target=server.shutdown, daemon=True).start()

    def handle_shutdown(signum: int, frame: Any) -> None:
        trigger_shutdown()

    signal.signal(signal.SIGINT, handle_shutdown)
    signal.signal(signal.SIGTERM, handle_shutdown)

    lifecycle.start(trigger_shutdown)

    # Auto-warm local GPU XTTS-v2 voice cloning engine if configured
    try:
        prof = voice_profile.get_profile()
        xurl = (prof.get("xtts_url") or "").strip()
        if prof.get("configured") and (
            xurl.startswith("http://127.0.0.1:8020") or xurl.startswith("http://localhost:8020")
        ):
            xtts_manager.ensure_started()
    except Exception:
        pass

    url = f"http://{args.host}:{args.port}"
    print(f"Stockfish Satranç Analiz Uygulaması çalışıyor: {url}", flush=True)

    if args.open:
        threading.Timer(0.6, lambda: webbrowser.open(url)).start()

    try:
        server.serve_forever()
    finally:
        xtts_manager.shutdown()
        quick_engine.shutdown()
        vs_engine.shutdown()
        server.server_close()


if __name__ == "__main__":
    main()
