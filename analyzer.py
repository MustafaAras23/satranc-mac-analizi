"""Stockfish 19 chess match analyzer with Win% accuracy, move classification, and Turkish coaching comments."""

from __future__ import annotations

import math
import os
import shutil
import subprocess
import sys
import threading
import time
from pathlib import Path
from typing import Any, Callable, Dict, Generator, List, Optional, Tuple

import chess
import chess.engine

from parser import parse_game_input, san_to_turkish, legal_moves_map
from tactics import analyze_move_tactics
from coach_commentary import AntiRepetitionMemory, build_rich_move_comment

BASE_DIR = Path(__file__).resolve().parent


def _resolve_engine_path() -> Path:
    env_p = os.environ.get("STOCKFISH_PATH", "").strip()
    if env_p and Path(env_p).is_file():
        return Path(env_p)
    win_bin = BASE_DIR / "engine" / "stockfish-windows-x86-64-universal.exe"
    if win_bin.is_file():
        return win_bin
    for cand in (shutil.which("stockfish"), "/usr/games/stockfish", "/usr/bin/stockfish", "/usr/local/bin/stockfish"):
        if cand and Path(cand).is_file():
            return Path(cand)
    return win_bin


ENGINE_PATH = _resolve_engine_path()

PIECE_VALUES = {
    chess.PAWN: 1,
    chess.KNIGHT: 3,
    chess.BISHOP: 3,
    chess.ROOK: 5,
    chess.QUEEN: 9,
    chess.KING: 100,
}

CLASSIFICATIONS: Dict[str, Dict[str, str]] = {
    "brilliant": {"key": "brilliant", "label": "Parlak", "symbol": "!!", "color": "#22d3ee", "nag": "$3"},
    "great": {"key": "great", "label": "Çok iyi", "symbol": "!", "color": "#38bdf8", "nag": "$1"},
    "best": {"key": "best", "label": "En iyi", "symbol": "★", "color": "#22c55e", "nag": ""},
    "book": {"key": "book", "label": "Kitap", "symbol": "📖", "color": "#c084fc", "nag": ""},
    "excellent": {"key": "excellent", "label": "Mükemmel", "symbol": "✓", "color": "#4ade80", "nag": ""},
    "good": {"key": "good", "label": "İyi", "symbol": "•", "color": "#86efac", "nag": ""},
    "inaccuracy": {"key": "inaccuracy", "label": "Kusur", "symbol": "?!", "color": "#facc15", "nag": "$6"},
    "mistake": {"key": "mistake", "label": "Hata", "symbol": "?", "color": "#fb923c", "nag": "$2"},
    "miss": {"key": "miss", "label": "Kaçırılan hamle", "symbol": "✕", "color": "#f43f5e", "nag": "$2"},
    "blunder": {"key": "blunder", "label": "Büyük Hata", "symbol": "??", "color": "#ef4444", "nag": "$4"},
}


def cp_to_win_pct(cp: float) -> float:
    """Lichess logistic formula converting centipawns (White POV) into White win% (0..100)."""
    clamped = max(-4000.0, min(4000.0, cp))
    return 50.0 + 50.0 * (2.0 / (1.0 + math.exp(-0.00368208 * clamped)) - 1.0)


def move_accuracy_from_win_loss(win_loss: float) -> float:
    """Calibrated Win%-loss per-move accuracy curve (0..100), aligned closely with CAPS2."""
    if win_loss <= 0.0:
        return 100.0
    acc = 103.1668 * math.exp(-0.0465 * win_loss) - 3.1669
    return max(0.0, min(100.0, acc))


def aggregate_accuracy(
    accuracies: List[float],
    win_pcts: List[float],
    win_losses: Optional[List[float]] = None,
    is_books: Optional[List[bool]] = None,
) -> float:
    """
    CAPS2-aligned Expected-Points-Loss (EPL) game accuracy (0..100).
    Maps book-deweighted average Win% loss smoothly via 100 * exp(-0.065 * avg_wl),
    avoiding harmonic-mean collapse when a player makes 2-3 isolated blunders in an otherwise strong game,
    and preventing opening book length from inflating or deflating accuracy.
    """
    if win_losses:
        n = len(win_losses)
        books = is_books if (is_books and len(is_books) == n) else [False] * n
        weights = [0.25 if bk else 1.0 for bk in books]
        w_sum = sum(weights) or 1.0
        eff_wls = [0.0 if bk else max(0.0, float(wl)) for wl, bk in zip(win_losses, books)]
        avg_wl = sum(wl * w for wl, w in zip(eff_wls, weights)) / w_sum
        acc = 100.0 * math.exp(-0.065 * avg_wl)
        return round(max(0.0, min(100.0, acc)), 1)

    if not accuracies:
        return 0.0
    if len(accuracies) == 1:
        return round(accuracies[0], 1)
    return round(max(0.0, min(100.0, sum(accuracies) / len(accuracies))), 1)


def score_to_eval(score: chess.engine.PovScore, board: chess.Board) -> Dict[str, Any]:
    """Normalize a python-chess PovScore into White-perspective eval dict."""
    white_score = score.white()
    if white_score.is_mate():
        mate = white_score.mate()
        assert mate is not None
        if mate == 0:
            # Side to move is checkmated
            white_wins = board.turn == chess.BLACK
            win_pct = 100.0 if white_wins else 0.0
            cp_equiv = 10000 if white_wins else -10000
            display = "1-0 #" if white_wins else "0-1 #"
        elif mate > 0:
            win_pct = 100.0
            cp_equiv = max(2000, 10000 - mate * 100)
            display = f"M{mate}"
        else:
            win_pct = 0.0
            cp_equiv = min(-2000, -10000 - mate * 100)
            display = f"-M{abs(mate)}"
        return {
            "cp": None,
            "mate": mate,
            "cp_equiv": cp_equiv,
            "win_pct": round(win_pct, 2),
            "display": display,
            "bar_pct": round(win_pct, 2),
        }

    cp = white_score.score()
    if cp is None:
        cp = 0
    win_pct = cp_to_win_pct(cp)
    if abs(cp) < 5:
        display = "0.00"
    else:
        display = f"{cp / 100.0:+.2f}"
    return {
        "cp": cp,
        "mate": None,
        "cp_equiv": cp,
        "win_pct": round(win_pct, 2),
        "display": display,
        "bar_pct": round(win_pct, 2),
    }


def terminal_eval(board: chess.Board) -> Dict[str, Any]:
    """Return exact evaluation for game-over positions without calling the engine."""
    if board.is_checkmate():
        white_wins = board.turn == chess.BLACK
        return {
            "cp": None,
            "mate": 0,
            "cp_equiv": 10000 if white_wins else -10000,
            "win_pct": 100.0 if white_wins else 0.0,
            "display": "Mat #" if white_wins else "-Mat #",
            "bar_pct": 100.0 if white_wins else 0.0,
            "depth": 0,
            "pv_lines": [],
            "best_uci": None,
            "best_san": None,
            "best_tr_san": None,
            "best_from": None,
            "best_to": None,
        }
    return {
        "cp": 0,
        "mate": None,
        "cp_equiv": 0,
        "win_pct": 50.0,
        "display": "0.00",
        "bar_pct": 50.0,
        "depth": 0,
        "pv_lines": [],
        "best_uci": None,
        "best_san": None,
        "best_tr_san": None,
        "best_from": None,
        "best_to": None,
    }


def _format_pv(board: chess.Board, pv_moves: List[chess.Move], max_plies: int = 8) -> Tuple[List[str], List[str], List[str]]:
    """Convert PV moves into SAN, Turkish SAN, and UCI lists."""
    temp = board.copy()
    sans: List[str] = []
    tr_sans: List[str] = []
    ucis: List[str] = []
    for mv in pv_moves[:max_plies]:
        if mv not in temp.legal_moves:
            break
        s = temp.san(mv)
        sans.append(s)
        tr_sans.append(san_to_turkish(s))
        ucis.append(mv.uci())
        temp.push(mv)
    return sans, tr_sans, ucis


def analyze_board_with_engine(
    engine: chess.engine.SimpleEngine,
    board: chess.Board,
    depth: int = 14,
    time_limit: float = 0.28,
    multipv: int = 2,
    game: object = None,
) -> Dict[str, Any]:
    """Analyze a single chess.Board with Stockfish and return normalized eval + MultiPV lines."""
    if board.is_game_over():
        return terminal_eval(board)

    legal_count = board.legal_moves.count()
    actual_multipv = max(1, min(multipv, legal_count))
    limit = chess.engine.Limit(depth=depth, time=time_limit)

    raw_infos = engine.analyse(board, limit, multipv=actual_multipv, game=game)
    if isinstance(raw_infos, dict):
        raw_infos = [raw_infos]

    pv_lines: List[Dict[str, Any]] = []
    top_eval = None
    top_depth = depth

    for rank, info in enumerate(raw_infos, start=1):
        score = info.get("score")
        if score is None:
            continue
        ev = score_to_eval(score, board)
        pv_moves = info.get("pv") or []
        sans, tr_sans, ucis = _format_pv(board, pv_moves, max_plies=8)
        line_depth = info.get("depth", depth)

        first_mv = pv_moves[0] if pv_moves else None
        pv_entry = {
            "rank": rank,
            "cp": ev["cp"],
            "mate": ev["mate"],
            "win_pct": ev["win_pct"],
            "display": ev["display"],
            "depth": line_depth,
            "san": sans,
            "tr_san": tr_sans,
            "uci": ucis,
            "first_uci": first_mv.uci() if first_mv else None,
            "first_san": sans[0] if sans else None,
            "first_tr_san": tr_sans[0] if tr_sans else None,
            "first_from": chess.square_name(first_mv.from_square) if first_mv else None,
            "first_to": chess.square_name(first_mv.to_square) if first_mv else None,
        }
        pv_lines.append(pv_entry)
        if rank == 1:
            top_eval = ev
            top_depth = line_depth

    if top_eval is None:
        return terminal_eval(board)

    best = pv_lines[0] if pv_lines else None
    return {
        **top_eval,
        "depth": top_depth,
        "pv_lines": pv_lines,
        "best_uci": best["first_uci"] if best else None,
        "best_san": best["first_san"] if best else None,
        "best_tr_san": best["first_tr_san"] if best else None,
        "best_from": best["first_from"] if best else None,
        "best_to": best["first_to"] if best else None,
    }


def _is_tactical_sacrifice(board_before: chess.Board, move: chess.Move) -> bool:
    """Heuristic check for whether a move puts a non-pawn piece into a tactical sacrifice."""
    piece = board_before.piece_at(move.from_square)
    if piece is None or piece.piece_type in (chess.PAWN, chess.KING):
        return False

    moved_val = PIECE_VALUES[piece.piece_type]
    captured = board_before.piece_at(move.to_square)
    captured_val = PIECE_VALUES[captured.piece_type] if captured else 0

    # Simple equal or winning capture is not a sacrifice
    if captured_val >= moved_val:
        return False

    board_after = board_before.copy()
    board_after.push(move)
    mover_color = piece.color
    opp_color = not mover_color

    attackers = board_after.attackers(opp_color, move.to_square)
    if not attackers:
        return False

    defenders = board_after.attackers(mover_color, move.to_square)
    min_attacker_val = min(
        PIECE_VALUES[board_after.piece_at(sq).piece_type]
        for sq in attackers
        if board_after.piece_at(sq) is not None
    )

    # Hanging piece or attacked by strictly lower-value piece
    if not defenders:
        return True
    if min_attacker_val < moved_val:
        return True
    return False


def _mover_mate(eval_dict: Dict[str, Any], is_white: bool) -> Optional[int]:
    """Return mate-in-N from mover's perspective (positive = mover mates, negative = opponent mates)."""
    m = eval_dict.get("mate")
    if m is None:
        return None
    if m == 0:
        # Check who won via win_pct
        win_w = eval_dict.get("win_pct", 50.0)
        mover_win = win_w if is_white else (100.0 - win_w)
        return 0 if mover_win > 50 else -1
    return m if is_white else -m


def _fmt_mover_eval(eval_dict: Dict[str, Any]) -> str:
    """Readable White-POV score string for comments."""
    return eval_dict.get("display", "0.00")


def classify_move(
    move_rec: Dict[str, Any],
    eval_before: Dict[str, Any],
    eval_after: Dict[str, Any],
    last_book_ply: int,
    prev_move: Optional[Dict[str, Any]] = None,
    comment_memory: Optional[AntiRepetitionMemory] = None,
) -> Dict[str, Any]:
    """Classify a single move with calibrated MultiPV Great-Move, Miss detection, Win% accuracy & Turkish commentary."""
    is_white = move_rec["color"] == "white"
    ply = move_rec["ply"]
    played_uci = move_rec["uci"]
    played_san = move_rec["san"]
    best_uci = eval_before.get("best_uci")
    best_san = eval_before.get("best_san") or played_san
    best_tr_san = eval_before.get("best_tr_san") or move_rec["tr_san"]

    win_before = eval_before["win_pct"] if is_white else (100.0 - eval_before["win_pct"])
    win_after = eval_after["win_pct"] if is_white else (100.0 - eval_after["win_pct"])

    cp_before = eval_before["cp_equiv"] if is_white else -eval_before["cp_equiv"]
    cp_after = eval_after["cp_equiv"] if is_white else -eval_after["cp_equiv"]

    is_engine_best = best_uci is not None and played_uci == best_uci

    if is_engine_best or move_rec.get("is_checkmate"):
        win_loss = 0.0
        cp_loss = 0
    else:
        win_loss = max(0.0, win_before - win_after)
        cp_loss = max(0, min(1000, max(-1000, cp_before)) - min(1000, max(-1000, cp_after)))

    # Second-best gap from MultiPV (crucial for true "only winning / only saving move" Great Move detection)
    pv_lines = eval_before.get("pv_lines") or []
    second_gap = 0.0
    if len(pv_lines) >= 2:
        w1 = pv_lines[0]["win_pct"] if is_white else (100.0 - pv_lines[0]["win_pct"])
        w2 = pv_lines[1]["win_pct"] if is_white else (100.0 - pv_lines[1]["win_pct"])
        second_gap = max(0.0, w1 - w2)

    mate_before = _mover_mate(eval_before, is_white)
    mate_after = _mover_mate(eval_after, is_white)

    missed_mate = (
        mate_before is not None
        and mate_before > 0
        and (mate_after is None or mate_after < 0)
        and not move_rec.get("is_checkmate")
    )
    allowed_mate = (
        (mate_before is None or mate_before >= 0)
        and mate_after is not None
        and mate_after < 0
        and win_before > 18.0
    )

    board_before = chess.Board(move_rec["fen_before"])
    mv_obj = chess.Move.from_uci(played_uci)

    # Detect obvious trivial recapture on the exact square opponent just captured on
    is_trivial_recapture = bool(
        prev_move
        and prev_move.get("is_capture")
        and move_rec.get("is_capture")
        and prev_move.get("to") == move_rec.get("to")
    )
    opp_just_erred = bool(
        prev_move
        and prev_move.get("classification") in ("mistake", "blunder", "miss")
        and float(prev_move.get("win_loss") or 0.0) >= 15.0
    )

    # True PV #2 tie: played the 2nd engine line when PV #1 and PV #2 are practically equal
    is_tied_pv2 = bool(
        not is_engine_best
        and len(pv_lines) >= 2
        and played_uci == pv_lines[1].get("first_uci")
        and second_gap <= 0.25
        and win_loss <= 0.25
    )

    # Determine symmetric Expected-Points / Win%-calibrated classification
    if ply <= last_book_ply and win_loss < 8.0 and not allowed_mate:
        cls_key = "book"
    elif move_rec.get("is_checkmate"):
        cls_key = "best"
    elif is_engine_best:
        if (
            ply > last_book_ply
            and len(pv_lines) >= 2
            and second_gap >= 10.0
            and win_before < 88.0
            and win_after >= 54.0
            and not is_trivial_recapture
            and _is_tactical_sacrifice(board_before, mv_obj)
        ):
            cls_key = "brilliant"
        elif (
            ply > last_book_ply
            and len(pv_lines) >= 2
            and win_before < 95.0
            and win_after >= 12.0
            and (not is_trivial_recapture or second_gap >= 25.0)
            and (
                second_gap >= 8.0
                or (opp_just_erred and second_gap >= 6.0)
            )
        ):
            cls_key = "great"
        else:
            cls_key = "best"
    elif not allowed_mate and not missed_mate and is_tied_pv2:
        cls_key = "best"
    elif not allowed_mate and not missed_mate and win_loss <= 2.2:
        cls_key = "excellent"
    elif not allowed_mate and not missed_mate and win_loss <= 5.5:
        cls_key = "good"
    elif not allowed_mate and not missed_mate and win_loss <= 7.5:
        cls_key = "inaccuracy"
    elif (
        # Symmetric "Kaçırılan hamle (Miss)" BEFORE blunder:
        # 1) Missed forced mate while staying at least equal
        # 2) Opponent just erred seriously (>=15% Win% loss) and mover missed the punishment (both sides equally!)
        # 3) Had a decisive winning position (>=82%) and missed the knockout while staying >= equal
        (missed_mate and win_after >= 45.0)
        or (opp_just_erred and win_loss >= 18.0 and (second_gap >= 6.0 or win_loss >= 22.0))
        or (win_before >= 82.0 and win_loss >= 22.0 and win_after >= 48.0)
    ):
        cls_key = "miss"
    elif (
        allowed_mate
        or (missed_mate and win_after < 45.0)
        or win_loss >= 33.0
        or (win_before >= 45.0 and win_after <= 15.0 and win_loss >= 28.0)
    ):
        cls_key = "blunder"
    else:
        cls_key = "mistake"

    acc = 100.0 if cls_key == "book" else move_accuracy_from_win_loss(win_loss)
    cls_meta = CLASSIFICATIONS[cls_key]

    # Generate clear Turkish coaching commentary + concrete tactical motifs
    ev_b = _fmt_mover_eval(eval_before)
    ev_a = _fmt_mover_eval(eval_after)

    best_mv_obj: Optional[chess.Move] = None
    if best_uci:
        try:
            best_mv_obj = chess.Move.from_uci(best_uci)
        except ValueError:
            best_mv_obj = None

    pv_best_san = pv_lines[0]["san"] if pv_lines else None
    tactics_info = analyze_move_tactics(
        board_before=board_before,
        played_move=mv_obj,
        best_move=best_mv_obj,
        classification=cls_key,
        missed_mate=missed_mate,
        allowed_mate=allowed_mate,
        pv_best_san=pv_best_san,
    )

    extra_details = tactics_info.get("extra_sentences") or []
    comment = build_rich_move_comment(
        board_before=board_before,
        move=mv_obj,
        played_san=played_san,
        played_tr_san=move_rec.get("tr_san") or played_san,
        best_san=best_san,
        best_tr_san=best_tr_san,
        cls_key=cls_key,
        win_before=win_before,
        win_after=win_after,
        ev_b=ev_b,
        ev_a=ev_a,
        ply=ply,
        is_checkmate=bool(move_rec.get("is_checkmate")),
        allowed_mate=allowed_mate,
        missed_mate=missed_mate,
        mate_before=mate_before,
        mate_after=mate_after,
        opp_just_erred=opp_just_erred,
        tactic_details=extra_details,
        memory=comment_memory,
    )

    return {
        "classification": cls_key,
        "class_label": cls_meta["label"],
        "class_symbol": cls_meta["symbol"],
        "class_color": cls_meta["color"],
        "win_before": round(win_before, 2),
        "win_after": round(win_after, 2),
        "win_loss": round(win_loss, 2),
        "cp_loss": int(cp_loss),
        "accuracy": round(acc, 1),
        "best_uci": best_uci,
        "best_san": best_san,
        "best_tr_san": best_tr_san,
        "best_from": eval_before.get("best_from"),
        "best_to": eval_before.get("best_to"),
        "pv_before": pv_lines,
        "comment": comment,
        "tactics": tactics_info.get("tags") or [],
        "tactic_details": extra_details,
        "missed_mate": missed_mate,
        "allowed_mate": allowed_mate,
    }


def build_annotated_pgn(parsed: Dict[str, Any], analyzed_moves: List[Dict[str, Any]]) -> str:
    """Build a downloadable annotated PGN with evals, NAGs, and Turkish comments."""
    lines: List[str] = []
    headers = parsed["headers"]
    for key in ("Event", "White", "Black", "Date", "Result", "WhiteElo", "BlackElo"):
        val = headers.get(key)
        if val:
            lines.append(f'[{key} "{val}"]')
    if parsed["start_fen"] != chess.STARTING_FEN:
        lines.append('[SetUp "1"]')
        lines.append(f'[FEN "{parsed["start_fen"]}"]')
    if parsed.get("opening"):
        lines.append(f'[ECO "{parsed["opening"]["eco"]}"]')
        lines.append(f'[Opening "{parsed["opening"]["name"]}"]')
    lines.append("")

    tokens: List[str] = []
    for m in analyzed_moves:
        if m["color"] == "white":
            tokens.append(f'{m["move_number"]}.')
        elif m["ply"] == 1:
            tokens.append(f'{m["move_number"]}...')

        cls_key = m.get("classification", "good")
        nag = CLASSIFICATIONS.get(cls_key, {}).get("nag", "")
        san_tok = m["san"] + (f" {nag}" if nag else "")
        tokens.append(san_tok)

        ev_disp = m.get("eval_after", {}).get("display", "")
        parts = []
        if ev_disp:
            parts.append(f"[%eval {ev_disp}]")
        if cls_key in ("brilliant", "great", "inaccuracy", "mistake", "miss", "blunder"):
            parts.append(m.get("comment", ""))
        if parts:
            tokens.append("{" + " ".join(parts) + "}")

    tokens.append(headers.get("Result", "*"))
    lines.append(" ".join(tokens))
    return "\n".join(lines)


class QuickEngineManager:
    """Thread-safe reusable Stockfish engine for fast interactive position exploration."""

    def __init__(self, engine_path: Path = ENGINE_PATH):
        self.engine_path = engine_path
        self._lock = threading.Lock()
        self._engine: Optional[chess.engine.SimpleEngine] = None
        self._info: Optional[Dict[str, Any]] = None
        self._fen_cache: Dict[Tuple[str, int], Dict[str, Any]] = {}

    def _ensure_started(self) -> chess.engine.SimpleEngine:
        if self._engine is None:
            if not self.engine_path.exists():
                raise FileNotFoundError(f"Stockfish motoru bulunamadı: {self.engine_path}")
            popen_kwargs: Dict[str, Any] = {"creationflags": subprocess.CREATE_NO_WINDOW} if sys.platform == "win32" else {}
            self._engine = chess.engine.SimpleEngine.popen_uci(str(self.engine_path), **popen_kwargs)
            cpu_cnt = os.cpu_count() or 4
            max_thr = int(os.environ.get("SF_MAX_THREADS") or "4")
            max_hash = int(os.environ.get("SF_MAX_HASH_MB") or "64")
            threads = max(1, min(max_thr, max(1, cpu_cnt // 2)))
            self._engine.configure({"Threads": threads, "Hash": max(16, min(64, max_hash))})
            self._info = dict(self._engine.id)
        return self._engine

    def get_info(self) -> Dict[str, Any]:
        with self._lock:
            self._ensure_started()
            return {
                "name": (self._info or {}).get("name", "Stockfish"),
                "author": (self._info or {}).get("author", ""),
                "path": str(self.engine_path),
                "cpu_count": os.cpu_count() or 4,
            }

    def analyze_fen(self, fen: str, depth: int = 16, time_limit: float = 1.2, multipv: int = 3) -> Dict[str, Any]:
        try:
            board = chess.Board(fen)
        except ValueError as exc:
            raise ValueError(f"Geçersiz FEN: {fen}") from exc

        norm_fen = board.fen()
        cache_key = (norm_fen, max(1, int(multipv)))
        with self._lock:
            cached = self._fen_cache.get(cache_key)
            if cached is not None and int(cached.get("depth") or 0) >= min(depth, 10):
                return dict(cached)
            try:
                eng = self._ensure_started()
                result = analyze_board_with_engine(eng, board, depth=depth, time_limit=time_limit, multipv=multipv)
            except chess.engine.EngineTerminatedError:
                self._engine = None
                eng = self._ensure_started()
                result = analyze_board_with_engine(eng, board, depth=depth, time_limit=time_limit, multipv=multipv)

            result["fen"] = norm_fen
            result["turn"] = "white" if board.turn == chess.WHITE else "black"
            result["is_check"] = board.is_check()
            result["is_checkmate"] = board.is_checkmate()
            result["is_stalemate"] = board.is_stalemate()
            result["legal_moves"] = legal_moves_map(board)
            self._fen_cache[cache_key] = dict(result)
            if len(self._fen_cache) > 96:
                oldest = next(iter(self._fen_cache))
                self._fen_cache.pop(oldest, None)
            return result

    def shutdown(self) -> None:
        with self._lock:
            if self._engine is not None:
                try:
                    self._engine.quit()
                except Exception:
                    pass
                self._engine = None


class GameAnalysisController:
    """Manages cancellable full-game Stockfish streaming analyses."""

    def __init__(self, engine_path: Path = ENGINE_PATH):
        self.engine_path = engine_path
        self._cancel_events: Dict[str, threading.Event] = {}
        self._lock = threading.Lock()

    def register_job(self, job_id: str) -> threading.Event:
        ev = threading.Event()
        with self._lock:
            self._cancel_events[job_id] = ev
        return ev

    def cancel_job(self, job_id: str) -> bool:
        with self._lock:
            ev = self._cancel_events.get(job_id)
            if ev:
                ev.set()
                return True
            return False

    def cleanup_job(self, job_id: str) -> None:
        with self._lock:
            self._cancel_events.pop(job_id, None)

    def has_active_jobs(self) -> bool:
        with self._lock:
            return len(self._cancel_events) > 0

    def stream_analyze_game(
        self,
        raw_text: str,
        job_id: str,
        depth: int = 14,
        time_per_move: float = 0.28,
        threads: int = 8,
        hash_mb: int = 256,
        multipv: int = 2,
        custom_fen: Optional[str] = None,
    ) -> Generator[Dict[str, Any], None, None]:
        """Parse and analyze a complete chess game, yielding structured SSE event dicts."""
        parsed = parse_game_input(raw_text, custom_fen=custom_fen)
        cancel_ev = self.register_job(job_id)

        depth = max(6, min(26, int(depth)))
        time_per_move = max(0.05, min(15.0, float(time_per_move)))
        cpu_max = min(os.cpu_count() or 4, int(os.environ.get("SF_MAX_THREADS") or "64"))
        hash_cap = int(os.environ.get("SF_MAX_HASH_MB") or "2048")
        threads = max(1, min(cpu_max, int(threads)))
        hash_mb = max(16, min(hash_cap, int(hash_mb)))
        multipv = max(1, min(5, int(multipv)))

        # Emit immediate meta event so UI renders board and move list instantly
        yield {
            "event": "meta",
            "data": {
                "job_id": job_id,
                "headers": parsed["headers"],
                "start_fen": parsed["start_fen"],
                "opening": parsed["opening"],
                "last_book_ply": parsed["last_book_ply"],
                "total_plies": parsed["total_plies"],
                "turkish_detected": parsed["turkish_detected"],
                "moves": parsed["moves"],
                "settings": {
                    "depth": depth,
                    "time_per_move": time_per_move,
                    "threads": threads,
                    "hash_mb": hash_mb,
                    "multipv": multipv,
                },
            },
        }

        if not self.engine_path.exists():
            yield {"event": "error", "data": {"message": f"Stockfish motoru bulunamadı: {self.engine_path}"}}
            self.cleanup_job(job_id)
            return

        engine: Optional[chess.engine.SimpleEngine] = None
        started_at = time.time()

        try:
            popen_kwargs: Dict[str, Any] = {"creationflags": subprocess.CREATE_NO_WINDOW} if sys.platform == "win32" else {}
            engine = chess.engine.SimpleEngine.popen_uci(str(self.engine_path), **popen_kwargs)
            engine.configure({"Threads": threads, "Hash": hash_mb})

            # Keep a single game token + incremental board so Stockfish preserves Hash/TT and repetition history
            game_token = job_id
            game_board = chess.Board(parsed["start_fen"])
            last_book_ply = parsed["last_book_ply"]

            # Ply 0 (standard starting position needs only a lightweight check)
            is_std_start = parsed["start_fen"] == chess.STARTING_FEN
            p0_depth = min(depth, 12) if is_std_start else depth
            p0_time = min(time_per_move, 0.12) if is_std_start else time_per_move
            p0_mpv = min(multipv, 2) if is_std_start else multipv

            eval_prev = analyze_board_with_engine(
                engine, game_board, depth=p0_depth, time_limit=p0_time, multipv=p0_mpv, game=game_token
            )
            evals_by_ply: List[Dict[str, Any]] = [eval_prev]

            yield {
                "event": "position_eval",
                "data": {
                    "ply": 0,
                    "total_plies": parsed["total_plies"],
                    "eval": eval_prev,
                },
            }

            analyzed_moves: List[Dict[str, Any]] = []
            white_accs: List[float] = []
            black_accs: List[float] = []
            white_wins: List[float] = []
            black_wins: List[float] = []
            white_wls: List[float] = []
            black_wls: List[float] = []
            white_books: List[bool] = []
            black_books: List[bool] = []
            white_cpls: List[int] = []
            black_cpls: List[int] = []
            white_counts = {k: 0 for k in CLASSIFICATIONS}
            black_counts = {k: 0 for k in CLASSIFICATIONS}
            game_comment_mem = AntiRepetitionMemory(template_window=14, opener_window=6)

            for move_rec in parsed["moves"]:
                if cancel_ev.is_set():
                    yield {"event": "cancelled", "data": {"analyzed_plies": len(analyzed_moves)}}
                    return

                mv_uci = chess.Move.from_uci(move_rec["uci"])
                if mv_uci in game_board.legal_moves:
                    game_board.push(mv_uci)
                else:
                    game_board = chess.Board(move_rec["fen_after"])

                # Adaptive per-ply budget: full accuracy on real positions, fast pass on book / forced / mop-up plies
                ply_depth = depth
                ply_time = time_per_move
                ply_mpv = multipv
                legal_cnt = 0 if game_board.is_game_over() else game_board.legal_moves.count()

                if legal_cnt == 1:
                    ply_depth = min(depth, 10)
                    ply_time = min(time_per_move, 0.08)
                    ply_mpv = 1
                elif move_rec["ply"] <= last_book_ply:
                    ply_depth = min(depth, 11)
                    ply_time = min(time_per_move, 0.10)
                    ply_mpv = min(multipv, 2)
                elif eval_prev.get("mate") is not None or abs(eval_prev.get("cp_equiv", 0)) >= 950:
                    ply_depth = min(depth, 12)
                    ply_time = min(time_per_move, 0.15)
                    ply_mpv = min(multipv, 2)

                eval_curr = analyze_board_with_engine(
                    engine, game_board, depth=ply_depth, time_limit=ply_time, multipv=ply_mpv, game=game_token
                )
                evals_by_ply.append(eval_curr)

                cls_data = classify_move(
                    move_rec=move_rec,
                    eval_before=eval_prev,
                    eval_after=eval_curr,
                    last_book_ply=parsed["last_book_ply"],
                    prev_move=analyzed_moves[-1] if analyzed_moves else None,
                    comment_memory=game_comment_mem,
                )

                enriched = {
                    **move_rec,
                    **cls_data,
                    "eval_before": {
                        "cp": eval_prev["cp"],
                        "mate": eval_prev["mate"],
                        "win_pct": eval_prev["win_pct"],
                        "display": eval_prev["display"],
                        "bar_pct": eval_prev["bar_pct"],
                    },
                    "eval_after": {
                        "cp": eval_curr["cp"],
                        "mate": eval_curr["mate"],
                        "win_pct": eval_curr["win_pct"],
                        "display": eval_curr["display"],
                        "bar_pct": eval_curr["bar_pct"],
                        "pv_lines": eval_curr["pv_lines"],
                        "depth": eval_curr["depth"],
                    },
                }
                analyzed_moves.append(enriched)

                if move_rec["color"] == "white":
                    white_accs.append(cls_data["accuracy"])
                    white_wins.append(eval_curr["win_pct"])
                    white_wls.append(cls_data["win_loss"])
                    white_books.append(cls_data["classification"] == "book")
                    white_cpls.append(cls_data["cp_loss"])
                    white_counts[cls_data["classification"]] += 1
                else:
                    black_accs.append(cls_data["accuracy"])
                    black_wins.append(100.0 - eval_curr["win_pct"])
                    black_wls.append(cls_data["win_loss"])
                    black_books.append(cls_data["classification"] == "book")
                    black_cpls.append(cls_data["cp_loss"])
                    black_counts[cls_data["classification"]] += 1

                yield {
                    "event": "move_analyzed",
                    "data": {
                        "ply": move_rec["ply"],
                        "total_plies": parsed["total_plies"],
                        "move": enriched,
                    },
                }

                eval_prev = eval_curr

            # Identify top key moments (biggest win swings or brilliant/great/blunder)
            key_moments = sorted(
                [
                    {
                        "ply": m["ply"],
                        "move_number": m["move_number"],
                        "color": m["color"],
                        "san": m["san"],
                        "tr_san": m["tr_san"],
                        "classification": m["classification"],
                        "class_label": m["class_label"],
                        "class_symbol": m["class_symbol"],
                        "class_color": m["class_color"],
                        "win_loss": m["win_loss"],
                        "comment": m["comment"],
                    }
                    for m in analyzed_moves
                    if m["classification"] in ("brilliant", "great", "blunder", "miss", "mistake")
                ],
                key=lambda x: (
                    2 if x["classification"] in ("blunder", "brilliant", "miss") else 1,
                    x["win_loss"],
                ),
                reverse=True,
            )[:8]

            elapsed = round(time.time() - started_at, 2)
            summary = {
                "elapsed_seconds": elapsed,
                "opening": parsed["opening"],
                "white": {
                    "name": parsed["headers"]["White"],
                    "accuracy": aggregate_accuracy(white_accs, white_wins, white_wls, white_books),
                    "acpl": round(sum(white_cpls) / len(white_cpls), 1) if white_cpls else 0.0,
                    "counts": white_counts,
                    "moves": len(white_accs),
                },
                "black": {
                    "name": parsed["headers"]["Black"],
                    "accuracy": aggregate_accuracy(black_accs, black_wins, black_wls, black_books),
                    "acpl": round(sum(black_cpls) / len(black_cpls), 1) if black_cpls else 0.0,
                    "counts": black_counts,
                    "moves": len(black_accs),
                },
                "key_moments": key_moments,
                "annotated_pgn": build_annotated_pgn(parsed, analyzed_moves),
            }

            yield {"event": "complete", "data": summary}

        except Exception as exc:
            yield {"event": "error", "data": {"message": f"Analiz sırasında hata oluştu: {exc}"}}
        finally:
            if engine is not None:
                try:
                    engine.quit()
                except Exception:
                    pass
            self.cleanup_job(job_id)
