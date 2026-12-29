"""Friend-vs-Friend (1v1 PvP) Match & Live Room Manager.

Pure python-chess validation and authoritative chess clocks — ZERO Stockfish
evaluation or commentary during live matches so games remain 100% fair.
"""

from __future__ import annotations

import secrets
import socket
import threading
import time
from dataclasses import dataclass, field
from typing import Any, Dict, List, Optional, Tuple

import chess

from parser import legal_moves_map, san_to_turkish

ROOM_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"

TIME_CONTROLS: Dict[str, Tuple[int, int]] = {
    "none": (0, 0),
    "1+0": (60_000, 0),
    "3+2": (180_000, 2_000),
    "5+0": (300_000, 0),
    "10+0": (600_000, 0),
    "15+10": (900_000, 10_000),
}


def detect_lan_ip() -> str:
    """Best-effort local Wi-Fi/LAN IPv4 address for sharing invite links on the same network."""
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(("8.8.8.8", 80))
            ip = s.getsockname()[0]
            if ip and not ip.startswith("127."):
                return ip
    except Exception:
        pass
    try:
        ip = socket.gethostbyname(socket.gethostname())
        if ip and not ip.startswith("127."):
            return ip
    except Exception:
        pass
    return ""


def _clean_name(raw: Optional[str], fallback: str) -> str:
    txt = (raw or "").strip()
    if not txt:
        return fallback
    return txt[:28]


def _check_board_termination(board: chess.Board) -> Tuple[bool, str, str]:
    """Return (game_over, result_str, termination_code)."""
    if board.is_checkmate():
        winner_res = "0-1" if board.turn == chess.WHITE else "1-0"
        return True, winner_res, "checkmate"
    if board.is_stalemate():
        return True, "1/2-1/2", "stalemate"
    if board.is_insufficient_material():
        return True, "1/2-1/2", "insufficient"
    if board.can_claim_threefold_repetition() or board.is_fivefold_repetition():
        return True, "1/2-1/2", "repetition"
    if board.can_claim_fifty_moves() or board.is_seventyfive_moves():
        return True, "1/2-1/2", "fifty_moves"
    return False, "*", ""


def validate_local_pvp_move(fen: str, uci: str) -> Dict[str, Any]:
    """Validate and apply a single human-vs-human move with ZERO engine analysis."""
    board = chess.Board(fen or chess.STARTING_FEN)
    mv = chess.Move.from_uci((uci or "").strip().lower())
    if mv not in board.legal_moves:
        raise ValueError("Kurallara aykırı hamle.")

    mover_color = "white" if board.turn == chess.WHITE else "black"
    move_num = board.fullmove_number
    san = board.san(mv)
    tr_san = san_to_turkish(san)
    is_capture = board.is_capture(mv)
    is_castling = board.is_castling(mv)

    board.push(mv)
    is_check = board.is_check()
    is_checkmate = board.is_checkmate()
    game_over, result, termination = _check_board_termination(board)

    return {
        "fen": board.fen(),
        "turn": "white" if board.turn == chess.WHITE else "black",
        "move": {
            "move_number": move_num,
            "color": mover_color,
            "san": san,
            "tr_san": tr_san,
            "uci": mv.uci(),
            "from": chess.square_name(mv.from_square),
            "to": chess.square_name(mv.to_square),
            "is_capture": is_capture,
            "is_castling": is_castling,
            "is_check": is_check,
            "is_checkmate": is_checkmate,
            "fen_after": board.fen(),
        },
        "game_over": game_over,
        "result": result,
        "termination": termination,
        "legal_moves": {} if game_over else legal_moves_map(board),
    }


@dataclass
class PvPRoom:
    code: str
    time_control: str
    base_ms: int
    inc_ms: int
    white_token: Optional[str] = None
    black_token: Optional[str] = None
    white_name: str = "Beyaz"
    black_name: str = "Siyah"
    board: chess.Board = field(default_factory=chess.Board)
    moves: List[Dict[str, Any]] = field(default_factory=list)
    status: str = "waiting"  # "waiting" | "playing" | "finished"
    result: str = "*"
    termination: str = ""
    white_ms: int = 0
    black_ms: int = 0
    clock_started: bool = False
    last_tick_at: float = field(default_factory=time.monotonic)
    draw_offer_by: Optional[str] = None  # "white" | "black" | None
    rematch_votes: set = field(default_factory=set)
    version: int = 1
    created_at: float = field(default_factory=time.time)
    updated_at: float = field(default_factory=time.time)

    def seat_of(self, token: Optional[str]) -> Optional[str]:
        if not token:
            return None
        if token == self.white_token:
            return "white"
        if token == self.black_token:
            return "black"
        return None

    def sync_clock(self) -> None:
        """Advance active player's clock and detect timeout cleanly."""
        if self.status != "playing" or self.base_ms <= 0 or not self.clock_started:
            self.last_tick_at = time.monotonic()
            return
        now = time.monotonic()
        elapsed_ms = int((now - self.last_tick_at) * 1000)
        if elapsed_ms <= 0:
            return
        self.last_tick_at = now
        if self.board.turn == chess.WHITE:
            self.white_ms = max(0, self.white_ms - elapsed_ms)
            if self.white_ms <= 0:
                self.status = "finished"
                self.result = "0-1"
                self.termination = "timeout"
                self.draw_offer_by = None
                self.version += 1
                self.updated_at = time.time()
        else:
            self.black_ms = max(0, self.black_ms - elapsed_ms)
            if self.black_ms <= 0:
                self.status = "finished"
                self.result = "1-0"
                self.termination = "timeout"
                self.draw_offer_by = None
                self.version += 1
                self.updated_at = time.time()

    def build_pgn(self) -> str:
        lines = [
            f'[Event "Arkadaşla VS ({self.code})"]',
            f'[White "{self.white_name}"]',
            f'[Black "{self.black_name}"]',
            f'[Result "{self.result}"]',
            "",
        ]
        parts: List[str] = []
        for m in self.moves:
            if m["color"] == "white":
                parts.append(f'{m["move_number"]}. {m["san"]}')
            else:
                parts.append(m["san"])
        if self.result != "*":
            parts.append(self.result)
        lines.append(" ".join(parts).strip())
        return "\n".join(lines)

    def to_dict(self, token: Optional[str] = None) -> Dict[str, Any]:
        self.sync_clock()
        my_color = self.seat_of(token)
        turn_color = "white" if self.board.turn == chess.WHITE else "black"
        can_move = self.status == "playing" and my_color == turn_color
        return {
            "code": self.code,
            "status": self.status,
            "time_control": self.time_control,
            "has_clock": self.base_ms > 0,
            "clock_started": self.clock_started,
            "white_name": self.white_name,
            "black_name": self.black_name,
            "white_joined": bool(self.white_token),
            "black_joined": bool(self.black_token),
            "my_color": my_color,
            "turn": turn_color,
            "fen": self.board.fen(),
            "moves": self.moves,
            "result": self.result,
            "termination": self.termination,
            "white_ms": self.white_ms,
            "black_ms": self.black_ms,
            "draw_offer_by": self.draw_offer_by,
            "rematch_votes": sorted(list(self.rematch_votes)),
            "legal_moves": legal_moves_map(self.board) if can_move else {},
            "pgn": self.build_pgn(),
            "version": self.version,
        }


class PvPRoomManager:
    """In-memory thread-safe room registry for live 1v1 Friend VS matches."""

    def __init__(self, ttl_seconds: float = 6 * 3600):
        self._lock = threading.Lock()
        self._rooms: Dict[str, PvPRoom] = {}
        self._ttl = ttl_seconds

    def _prune(self) -> None:
        now = time.time()
        stale = [code for code, r in self._rooms.items() if now - r.updated_at > self._ttl]
        for code in stale:
            self._rooms.pop(code, None)

    def _gen_code(self) -> str:
        for _ in range(40):
            code = "".join(secrets.choice(ROOM_ALPHABET) for _ in range(6))
            if code not in self._rooms:
                return code
        return secrets.token_hex(3).upper()

    def create_room(
        self,
        host_name: str = "Oyuncu 1",
        color_pref: str = "white",
        time_control: str = "none",
    ) -> Tuple[str, Dict[str, Any]]:
        tc = time_control if time_control in TIME_CONTROLS else "none"
        base_ms, inc_ms = TIME_CONTROLS[tc]
        pref = color_pref if color_pref in ("white", "black", "random") else "white"
        host_color = secrets.choice(["white", "black"]) if pref == "random" else pref
        token = secrets.token_urlsafe(18)

        with self._lock:
            self._prune()
            code = self._gen_code()
            room = PvPRoom(
                code=code,
                time_control=tc,
                base_ms=base_ms,
                inc_ms=inc_ms,
                white_ms=base_ms,
                black_ms=base_ms,
            )
            clean_host = _clean_name(host_name, "Oyuncu 1")
            if host_color == "white":
                room.white_token = token
                room.white_name = clean_host
                room.black_name = "Arkadaş Bekleniyor…"
            else:
                room.black_token = token
                room.black_name = clean_host
                room.white_name = "Arkadaş Bekleniyor…"

            self._rooms[code] = room
            return token, room.to_dict(token)

    def join_room(self, code_raw: str, guest_name: str = "Oyuncu 2") -> Tuple[str, Dict[str, Any]]:
        code = (code_raw or "").strip().upper().replace(" ", "")
        with self._lock:
            self._prune()
            room = self._rooms.get(code)
            if not room:
                raise ValueError("Bu oda kodu bulunamadı veya süresi doldu.")

            if room.white_token and room.black_token:
                raise ValueError("Bu oda dolu (2 oyuncu zaten bağlandı).")

            token = secrets.token_urlsafe(18)
            clean_guest = _clean_name(guest_name, "Oyuncu 2")
            if not room.white_token:
                room.white_token = token
                room.white_name = clean_guest
            else:
                room.black_token = token
                room.black_name = clean_guest

            room.status = "playing"
            room.last_tick_at = time.monotonic()
            room.version += 1
            room.updated_at = time.time()
            return token, room.to_dict(token)

    def get_room(self, code_raw: str, token: Optional[str] = None) -> Dict[str, Any]:
        code = (code_raw or "").strip().upper()
        with self._lock:
            room = self._rooms.get(code)
            if not room:
                raise ValueError("Oda bulunamadı.")
            return room.to_dict(token)

    def make_move(self, code_raw: str, token: str, uci: str) -> Dict[str, Any]:
        code = (code_raw or "").strip().upper()
        with self._lock:
            room = self._rooms.get(code)
            if not room:
                raise ValueError("Oda bulunamadı.")
            room.sync_clock()
            if room.status != "playing":
                raise ValueError("Maç şu anda aktif değil.")
            seat = room.seat_of(token)
            if not seat:
                raise ValueError("Bu odada oyuncu yetkin bulunmuyor.")
            expected = "white" if room.board.turn == chess.WHITE else "black"
            if seat != expected:
                raise ValueError("Şu anda hamle sırası rakibinde.")

            mv = chess.Move.from_uci((uci or "").strip().lower())
            if mv not in room.board.legal_moves:
                raise ValueError("Kurallara aykırı hamle.")

            move_num = room.board.fullmove_number
            san = room.board.san(mv)
            tr_san = san_to_turkish(san)
            is_capture = room.board.is_capture(mv)
            is_castling = room.board.is_castling(mv)

            # Add increment to mover after move (clock starts ticking after White's 1st move)
            if room.base_ms > 0:
                if room.clock_started and room.inc_ms > 0:
                    if seat == "white":
                        room.white_ms += room.inc_ms
                    else:
                        room.black_ms += room.inc_ms
                room.clock_started = True
                room.last_tick_at = time.monotonic()

            room.board.push(mv)
            is_check = room.board.is_check()
            is_checkmate = room.board.is_checkmate()

            room.moves.append({
                "ply": len(room.moves) + 1,
                "move_number": move_num,
                "color": seat,
                "san": san,
                "tr_san": tr_san,
                "uci": mv.uci(),
                "from": chess.square_name(mv.from_square),
                "to": chess.square_name(mv.to_square),
                "is_capture": is_capture,
                "is_castling": is_castling,
                "is_check": is_check,
                "is_checkmate": is_checkmate,
                "fen_after": room.board.fen(),
            })

            # Clear any pending opponent draw offer when a move is played
            if room.draw_offer_by and room.draw_offer_by != seat:
                room.draw_offer_by = None

            game_over, res, term = _check_board_termination(room.board)
            if game_over:
                room.status = "finished"
                room.result = res
                room.termination = term
                room.draw_offer_by = None

            room.version += 1
            room.updated_at = time.time()
            return room.to_dict(token)

    def perform_action(self, code_raw: str, token: str, action: str) -> Dict[str, Any]:
        code = (code_raw or "").strip().upper()
        with self._lock:
            room = self._rooms.get(code)
            if not room:
                raise ValueError("Oda bulunamadı.")
            room.sync_clock()
            seat = room.seat_of(token)
            if not seat:
                raise ValueError("Bu odada oyuncu yetkin bulunmuyor.")

            if action == "abort" and room.status == "waiting":
                self._rooms.pop(code, None)
                return {"aborted": True, "code": code}

            if action == "resign" and room.status == "playing":
                room.status = "finished"
                room.result = "0-1" if seat == "white" else "1-0"
                room.termination = "resign"
                room.draw_offer_by = None
                room.version += 1
                room.updated_at = time.time()
                return room.to_dict(token)

            if action == "offer_draw" and room.status == "playing":
                room.draw_offer_by = seat
                room.version += 1
                room.updated_at = time.time()
                return room.to_dict(token)

            if action == "accept_draw" and room.status == "playing":
                if room.draw_offer_by and room.draw_offer_by != seat:
                    room.status = "finished"
                    room.result = "1/2-1/2"
                    room.termination = "agreement"
                    room.draw_offer_by = None
                    room.version += 1
                    room.updated_at = time.time()
                return room.to_dict(token)

            if action == "decline_draw" and room.status == "playing":
                if room.draw_offer_by and room.draw_offer_by != seat:
                    room.draw_offer_by = None
                    room.version += 1
                    room.updated_at = time.time()
                return room.to_dict(token)

            if action == "rematch" and room.status == "finished":
                room.rematch_votes.add(seat)
                if len(room.rematch_votes) >= 2:
                    # Swap colors cleanly & start fresh blind match!
                    room.white_token, room.black_token = room.black_token, room.white_token
                    room.white_name, room.black_name = room.black_name, room.white_name
                    room.board = chess.Board()
                    room.moves = []
                    room.status = "playing"
                    room.result = "*"
                    room.termination = ""
                    room.white_ms = room.base_ms
                    room.black_ms = room.base_ms
                    room.clock_started = False
                    room.last_tick_at = time.monotonic()
                    room.draw_offer_by = None
                    room.rematch_votes.clear()
                room.version += 1
                room.updated_at = time.time()
                return room.to_dict(token)

            return room.to_dict(token)
