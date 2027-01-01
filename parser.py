"""Flexible chess move and PGN parser supporting PGN, English SAN, Turkish SAN, figurines, and UCI."""

from __future__ import annotations

import io
import re
from typing import Any, Dict, List, Optional, Tuple
import chess
import chess.pgn

from openings import detect_game_opening

FIGURINE_MAP = {
    "♘": "N", "♞": "N",
    "♗": "B", "♝": "B",
    "♖": "R", "♜": "R",
    "♕": "Q", "♛": "Q",
    "♔": "K", "♚": "K",
    "♙": "", "♟": "",
}

EN_TO_TR_PIECE = {
    "N": "A",
    "B": "F",
    "R": "K",
    "Q": "V",
    "K": "Ş",
}

TR_TO_EN_PIECE = {
    "A": "N",
    "F": "B",
    "K": "R",
    "V": "Q",
    "Ş": "K",
    "S": "K",
}

RESULT_TOKENS = {"1-0", "0-1", "1/2-1/2", "*", "½-½"}

UCI_PATTERN = re.compile(r"^[a-h][1-8][a-h][1-8][qrbnQRBN]?$")
HEADER_PATTERN = re.compile(r'^\[(\w+)\s+"(.*)"\]\s*$')


def san_to_turkish(san: str) -> str:
    """Convert standard English SAN (e.g. 'Nf3', 'Bxf7+', 'e8=Q#') to Turkish SAN ('Af3', 'Fxf7+', 'e8=V#')."""
    if not san or san.startswith("O-") or san.startswith("0-"):
        return san
    out = san
    if out[0] in EN_TO_TR_PIECE:
        out = EN_TO_TR_PIECE[out[0]] + out[1:]
    if "=" in out:
        parts = out.split("=", 1)
        if parts[1] and parts[1][0] in EN_TO_TR_PIECE:
            out = parts[0] + "=" + EN_TO_TR_PIECE[parts[1][0]] + parts[1][1:]
    return out


def _turkish_token_to_english(token: str) -> str:
    """Translate a Turkish SAN token into English SAN."""
    if not token or token.startswith("O-") or token.startswith("0-"):
        return token
    out = token
    # Only convert uppercase leading piece letter (lowercase 'a', 'f' are pawn files!)
    if out[0] in TR_TO_EN_PIECE:
        out = TR_TO_EN_PIECE[out[0]] + out[1:]
    # Promotion piece after '='
    if "=" in out:
        left, right = out.split("=", 1)
        if right:
            promo = right[0].upper()
            if promo in TR_TO_EN_PIECE:
                out = left + "=" + TR_TO_EN_PIECE[promo] + right[1:]
            else:
                out = left + "=" + promo + right[1:]
    return out


def _normalize_token(raw: str) -> str:
    """Clean a single move token."""
    t = raw.strip()
    if not t:
        return ""
    # Replace figurines
    for fig, rep in FIGURINE_MAP.items():
        if fig in t:
            t = t.replace(fig, rep)
    # Strip trailing annotations like !, ?, !?, ?!
    t = re.sub(r"[!?]+$", "", t)
    # Normalize castling zeros
    t = t.replace("0-0-0", "O-O-O").replace("0-0", "O-O")
    t = t.replace("o-o-o", "O-O-O").replace("o-o", "O-O")
    # Strip e.p.
    t = re.sub(r"e\.p\.$", "", t, flags=re.IGNORECASE)
    return t.strip()


def _strip_pgn_noise(text: str) -> Tuple[Dict[str, str], str]:
    """Extract PGN headers and strip comments, nested variations, and NAGs."""
    headers: Dict[str, str] = {}
    body_lines: List[str] = []

    for line in text.splitlines():
        s = line.strip()
        m = HEADER_PATTERN.match(s)
        if m:
            headers[m.group(1)] = m.group(2)
        else:
            # Remove ; line comments
            if ";" in line:
                line = line.split(";", 1)[0]
            body_lines.append(line)

    body = "\n".join(body_lines)

    # Remove {...} comments
    body = re.sub(r"\{[^}]*\}", " ", body)

    # Remove (...) variations iteratively (handles nesting)
    while "(" in body and ")" in body:
        new_body = re.sub(r"\([^()]*\)", " ", body)
        if new_body == body:
            break
        body = new_body

    # Remove NAG annotations like $1, $2
    body = re.sub(r"\$\d+", " ", body)

    return headers, body


def _tokenize_moves(body: str) -> List[str]:
    """Split movetext into clean candidate move tokens."""
    # Replace commas/semicolons/slashes (except 1/2-1/2) with spaces
    cleaned = body.replace("\t", " ").replace("\r", " ").replace("\n", " ")
    # Separate move numbers stuck to moves like "1.e4" or "12...Nf6"
    cleaned = re.sub(r"(\d+\.+)", r" \1 ", cleaned)
    raw_tokens = cleaned.split()

    tokens: List[str] = []
    for tok in raw_tokens:
        tok = tok.strip(",;")
        if not tok:
            continue
        # Skip move numbers like "1.", "12...", "..."
        if re.match(r"^\d+\.*$", tok) or re.match(r"^\.+$", tok):
            continue
        if tok in RESULT_TOKENS:
            continue
        norm = _normalize_token(tok)
        if norm and norm not in RESULT_TOKENS:
            tokens.append(norm)
    return tokens


def _detect_turkish_notation(tokens: List[str]) -> bool:
    """Detect whether the movetext uses Turkish piece letters (A, F, V, Ş)."""
    tr_hits = 0
    en_hits = 0
    for t in tokens:
        if not t or t.startswith("O-"):
            continue
        ch = t[0]
        if ch in ("A", "F", "V", "Ş"):
            tr_hits += 1
        elif ch in ("N", "B", "R", "Q"):
            en_hits += 1
        if "=" in t:
            after = t.split("=", 1)[1]
            if after and after[0] in ("A", "F", "V"):
                tr_hits += 1
            elif after and after[0] in ("N", "B", "R", "Q"):
                en_hits += 1
    return tr_hits > 0 and tr_hits >= en_hits


def _parse_single_token(board: chess.Board, token: str, prefer_turkish: bool) -> Optional[chess.Move]:
    """Try parsing a move token against the current board using UCI, SAN, and Turkish SAN."""
    # 1. UCI format (e.g. e2e4, e7e8q)
    if UCI_PATTERN.match(token):
        try:
            mv = chess.Move.from_uci(token.lower())
            if mv in board.legal_moves:
                return mv
        except ValueError:
            pass

    # 2. Candidate SAN forms
    tr_converted = _turkish_token_to_english(token)
    candidates: List[str] = []
    if prefer_turkish:
        candidates.extend([tr_converted, token])
    else:
        candidates.extend([token, tr_converted])

    # Also handle missing '+' or '#' or extra 'x' edge cases
    extra_candidates: List[str] = []
    for cand in candidates:
        extra_candidates.append(cand)
        stripped = cand.rstrip("+#")
        if stripped != cand:
            extra_candidates.append(stripped)
        # Handle lowercase castling or promotion without '=' like e8Q / e8V
        if len(stripped) == 3 and stripped[0] in "abcdefgh" and stripped[1] in "18" and stripped[2].upper() in "QRBNAFKV":
            promo_letter = stripped[2].upper()
            if prefer_turkish and promo_letter in TR_TO_EN_PIECE:
                promo_letter = TR_TO_EN_PIECE[promo_letter]
            extra_candidates.append(f"{stripped[:2]}={promo_letter}")

    seen = set()
    for cand in extra_candidates:
        if not cand or cand in seen:
            continue
        seen.add(cand)
        try:
            return board.parse_san(cand)
        except ValueError:
            continue

    # 3. Last-resort case-insensitive match against legal SANs (e.g., user typed "nf3" instead of "Nf3")
    low = token.rstrip("+#").lower()
    tr_low = tr_converted.rstrip("+#").lower()
    for mv in board.legal_moves:
        legal_san = board.san(mv).rstrip("+#").lower()
        if legal_san == low or legal_san == tr_low:
            return mv

    return None


def legal_moves_map(board: chess.Board) -> Dict[str, List[Dict[str, Any]]]:
    """Map each source square (e.g. 'e2') to legal destination dicts for interactive board UI."""
    result: Dict[str, List[Dict[str, Any]]] = {}
    for mv in board.legal_moves:
        from_sq = chess.square_name(mv.from_square)
        to_sq = chess.square_name(mv.to_square)
        entry = {
            "to": to_sq,
            "uci": mv.uci(),
            "promotion": chess.piece_symbol(mv.promotion) if mv.promotion else None,
            "is_capture": board.is_capture(mv),
        }
        result.setdefault(from_sq, []).append(entry)
    return result


def parse_game_input(raw_text: str, custom_fen: Optional[str] = None) -> Dict[str, Any]:
    """
    Parse user-supplied PGN, SAN, Turkish SAN, or UCI move list into a structured game dict.
    Raises ValueError with a helpful Turkish error message if invalid.
    """
    if not raw_text or not raw_text.strip():
        raise ValueError("Lütfen en az bir hamle veya PGN metni girin.")

    headers, body = _strip_pgn_noise(raw_text)

    # Determine starting FEN
    start_fen = (custom_fen or "").strip() or headers.get("FEN", "").strip() or chess.STARTING_FEN
    try:
        start_board = chess.Board(start_fen)
    except ValueError as exc:
        raise ValueError(f"Geçersiz başlangıç FEN pozisyonu: {start_fen}") from exc

    tokens = _tokenize_moves(body)

    # First try python-chess PGN parser ONLY if text has standard PGN structure & no Turkish markers
    prefer_turkish = _detect_turkish_notation(tokens)
    parsed_moves: List[chess.Move] = []
    board = start_board.copy()

    if not prefer_turkish and "[" in raw_text and "]" in raw_text:
        try:
            pgn_game = chess.pgn.read_game(io.StringIO(raw_text))
            if pgn_game is not None and not pgn_game.errors:
                pgn_moves = list(pgn_game.mainline_moves())
                if pgn_moves:
                    for k, v in pgn_game.headers.items():
                        headers.setdefault(k, v)
                    parsed_moves = pgn_moves
        except Exception:
            parsed_moves = []

    if not parsed_moves:
        if not tokens:
            raise ValueError("Metin içinde geçerli satranç hamlesi bulunamadı.")

        board = start_board.copy()
        for idx, tok in enumerate(tokens):
            mv = _parse_single_token(board, tok, prefer_turkish)
            if mv is None:
                move_num = board.fullmove_number
                side = "Beyaz" if board.turn == chess.WHITE else "Siyah"
                raise ValueError(
                    f"{move_num}. hamlede ({side}) geçersiz veya kurallara aykırı hamle: '{tok}'"
                )
            parsed_moves.append(mv)
            board.push(mv)

    # Build rich per-move records
    board = start_board.copy()
    moves_data: List[Dict[str, Any]] = []
    fens_after: List[str] = []

    for ply_idx, mv in enumerate(parsed_moves, start=1):
        turn_white = board.turn == chess.WHITE
        fullmove = board.fullmove_number
        fen_before = board.fen()
        san = board.san(mv)
        tr_san = san_to_turkish(san)
        is_capture = board.is_capture(mv)
        is_castling = board.is_castling(mv)
        is_en_passant = board.is_en_passant(mv)
        piece = board.piece_at(mv.from_square)
        piece_symbol = piece.symbol() if piece else ""

        board.push(mv)
        fen_after = board.fen()
        fens_after.append(fen_after)

        moves_data.append({
            "ply": ply_idx,
            "move_number": fullmove,
            "color": "white" if turn_white else "black",
            "san": san,
            "tr_san": tr_san,
            "uci": mv.uci(),
            "from": chess.square_name(mv.from_square),
            "to": chess.square_name(mv.to_square),
            "piece": piece_symbol,
            "promotion": chess.piece_symbol(mv.promotion) if mv.promotion else None,
            "is_capture": is_capture,
            "is_castling": is_castling,
            "is_en_passant": is_en_passant,
            "is_check": board.is_check(),
            "is_checkmate": board.is_checkmate(),
            "fen_before": fen_before,
            "fen_after": fen_after,
        })

    # Detect opening only from standard start position (7,982 named ECO + 275,513-pos master Polyglot book)
    opening_info = None
    last_book_ply = 0
    if start_fen == chess.STARTING_FEN:
        opening_info, last_book_ply = detect_game_opening(
            fens_after,
            moves_uci=[m["uci"] for m in moves_data],
        )

    # Determine result string
    result = headers.get("Result", "*")
    if result == "*":
        if board.is_checkmate():
            result = "0-1" if board.turn == chess.WHITE else "1-0"
        elif board.is_stalemate() or board.is_insufficient_material():
            result = "1/2-1/2"

    return {
        "headers": {
            "Event": headers.get("Event", "Satranç Maç Analizi"),
            "White": headers.get("White", "Beyaz"),
            "Black": headers.get("Black", "Siyah"),
            "Date": headers.get("Date", ""),
            "Result": result,
            "WhiteElo": headers.get("WhiteElo", ""),
            "BlackElo": headers.get("BlackElo", ""),
        },
        "start_fen": start_fen,
        "opening": opening_info,
        "last_book_ply": last_book_ply,
        "total_plies": len(moves_data),
        "turkish_detected": prefer_turkish,
        "moves": moves_data,
        "final_fen": board.fen(),
    }
