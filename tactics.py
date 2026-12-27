"""Deterministic chess tactical motif detector using python-chess board geometry."""

from __future__ import annotations

from typing import Any, Dict, List, Optional, Tuple
import chess

PIECE_VALUES = {
    chess.PAWN: 1,
    chess.KNIGHT: 3,
    chess.BISHOP: 3,
    chess.ROOK: 5,
    chess.QUEEN: 9,
    chess.KING: 100,
}

PIECE_TR_NAME = {
    chess.PAWN: "Piyon",
    chess.KNIGHT: "At",
    chess.BISHOP: "Fil",
    chess.ROOK: "Kale",
    chess.QUEEN: "Vezir",
    chess.KING: "Şah",
}

SLIDERS = (chess.BISHOP, chess.ROOK, chess.QUEEN)


def _piece_tr(piece_type: int) -> str:
    return PIECE_TR_NAME.get(piece_type, "Taş")


def _detect_fork(board_after: chess.Board, move: chess.Move, mover_color: chess.Color) -> Optional[Dict[str, Any]]:
    """Detect if the moved piece now attacks 2+ valuable or undefended opponent pieces."""
    piece = board_after.piece_at(move.to_square)
    if piece is None or piece.color != mover_color:
        return None
    opp = not mover_color
    my_val = PIECE_VALUES[piece.piece_type]

    targets: List[Tuple[int, int, str]] = []
    for sq in board_after.attacks(move.to_square):
        target = board_after.piece_at(sq)
        if target is None or target.color != opp:
            continue
        t_val = PIECE_VALUES[target.piece_type]
        if target.piece_type == chess.PAWN:
            continue
        # Valuable target if king, higher value than attacker, or undefended
        is_undefended = not board_after.is_attacked_by(opp, sq)
        if target.piece_type == chess.KING or t_val > my_val or is_undefended:
            targets.append((t_val, sq, chess.square_name(sq)))

    if len(targets) >= 2:
        targets.sort(key=lambda x: x[0], reverse=True)
        t1 = _piece_tr(board_after.piece_at(targets[0][1]).piece_type)  # type: ignore[union-attr]
        t2 = _piece_tr(board_after.piece_at(targets[1][1]).piece_type)  # type: ignore[union-attr]
        return {
            "id": "fork",
            "label": "Çatal",
            "icon": "⚡",
            "detail": f"{_piece_tr(piece.piece_type)} ile {t1} ({targets[0][2]}) ve {t2} ({targets[1][2]}) taşlarına çatal!",
        }
    return None


def _detect_discovered_or_double_check(
    board_before: chess.Board, board_after: chess.Board, move: chess.Move, mover_color: chess.Color
) -> Optional[Dict[str, Any]]:
    """Detect double check or discovered check."""
    if not board_after.is_check():
        return None
    opp = not mover_color
    opp_king_sq = board_after.king(opp)
    if opp_king_sq is None:
        return None

    checkers = list(board_after.checkers())
    if len(checkers) >= 2:
        return {
            "id": "double_check",
            "label": "Çifte Şah",
            "icon": "👑",
            "detail": "İki taş birden şah çekiyor (çifte şah) — rakip şah oynamak zorunda!",
        }
    if len(checkers) == 1 and checkers[0] != move.to_square:
        checker_piece = board_after.piece_at(checkers[0])
        p_name = _piece_tr(checker_piece.piece_type) if checker_piece else "Taş"
        return {
            "id": "discovered_check",
            "label": "Açarak Şah",
            "icon": "🎯",
            "detail": f"Taşın çekilmesiyle {p_name} ({chess.square_name(checkers[0])}) üzerinden açarak şah çekildi!",
        }
    return None


def _detect_pin_or_skewer(board_after: chess.Board, move: chess.Move, mover_color: chess.Color) -> Optional[Dict[str, Any]]:
    """Detect if the moved sliding piece creates a pin or skewer against opponent King/Queen/Rook."""
    piece = board_after.piece_at(move.to_square)
    if piece is None or piece.piece_type not in SLIDERS:
        return None
    opp = not mover_color
    from_f = chess.square_file(move.to_square)
    from_r = chess.square_rank(move.to_square)

    directions: List[Tuple[int, int]] = []
    if piece.piece_type in (chess.BISHOP, chess.QUEEN):
        directions.extend([(1, 1), (1, -1), (-1, 1), (-1, -1)])
    if piece.piece_type in (chess.ROOK, chess.QUEEN):
        directions.extend([(1, 0), (-1, 0), (0, 1), (0, -1)])

    for df, dr in directions:
        f, r = from_f + df, from_r + dr
        first_opp: Optional[Tuple[int, chess.Piece]] = None
        while 0 <= f <= 7 and 0 <= r <= 7:
            sq = chess.square(f, r)
            p = board_after.piece_at(sq)
            if p is not None:
                if p.color == mover_color:
                    break
                if first_opp is None:
                    first_opp = (sq, p)
                else:
                    sq1, p1 = first_opp
                    sq2, p2 = sq, p
                    v1 = PIECE_VALUES[p1.piece_type]
                    v2 = PIECE_VALUES[p2.piece_type]
                    # Absolute or relative pin (lesser piece shielding King or Queen)
                    if p2.piece_type == chess.KING and p1.piece_type != chess.PAWN:
                        return {
                            "id": "pin",
                            "label": "Açmaz",
                            "icon": "📌",
                            "detail": f"{_piece_tr(p1.piece_type)} ({chess.square_name(sq1)}), Şah önüne açmaza alındı.",
                        }
                    if p2.piece_type == chess.QUEEN and v1 < v2 and p1.piece_type != chess.PAWN:
                        return {
                            "id": "pin",
                            "label": "Açmaz",
                            "icon": "📌",
                            "detail": f"{_piece_tr(p1.piece_type)} ({chess.square_name(sq1)}), Vezir önüne açmaza alındı.",
                        }
                    # Skewer (King or Queen in front of Rook/Queen/minor)
                    if p1.piece_type in (chess.KING, chess.QUEEN) and v2 >= 3 and v1 > v2:
                        return {
                            "id": "skewer",
                            "label": "Şiş",
                            "icon": "🗡️",
                            "detail": f"{_piece_tr(p1.piece_type)} ({chess.square_name(sq1)}) üzerinden arkadaki {_piece_tr(p2.piece_type)} ({chess.square_name(sq2)}) taşına şiş!",
                        }
                    break
            f += df
            r += dr
    return None


def _detect_hanging_piece_after(board_after: chess.Board, mover_color: chess.Color) -> Optional[Dict[str, Any]]:
    """Detect the highest-value friendly piece left undefended/losing to a cheaper attacker."""
    opp = not mover_color
    worst: Optional[Tuple[int, int, chess.Piece, str]] = None

    for sq, p in board_after.piece_map().items():
        if p.color != mover_color or p.piece_type in (chess.KING, chess.PAWN):
            continue
        attackers = board_after.attackers(opp, sq)
        if not attackers:
            continue
        defenders = board_after.attackers(mover_color, sq)
        val = PIECE_VALUES[p.piece_type]
        min_atk = min(
            PIECE_VALUES[board_after.piece_at(a).piece_type]
            for a in attackers
            if board_after.piece_at(a) is not None
        )
        reason = None
        if not defenders:
            reason = "korumasız kaldı"
        elif min_atk < val:
            reason = "daha düşük değerli bir taşın saldırısı altında kaldı"

        if reason and (worst is None or val > worst[0]):
            worst = (val, sq, p, reason)

    if worst:
        val, sq, p, reason = worst
        return {
            "id": "hanging",
            "label": "Askıda Taş",
            "icon": "💥",
            "detail": f"{chess.square_name(sq)} karesindeki {_piece_tr(p.piece_type)} {reason}.",
        }
    return None


def _detect_back_rank_mate(board_after: chess.Board, mover_color: chess.Color) -> bool:
    if not board_after.is_checkmate():
        return False
    opp_king_sq = board_after.king(not mover_color)
    if opp_king_sq is None:
        return False
    rank = chess.square_rank(opp_king_sq)
    return (mover_color == chess.WHITE and rank == 7) or (mover_color == chess.BLACK and rank == 0)


def analyze_move_tactics(
    board_before: chess.Board,
    played_move: chess.Move,
    best_move: Optional[chess.Move],
    classification: str,
    missed_mate: bool = False,
    allowed_mate: bool = False,
    pv_best_san: Optional[List[str]] = None,
) -> Dict[str, Any]:
    """
    Analyze tactical motifs for a played move (and for the missed best move on errors).
    Returns:
      {
        "tags": [{"id": ..., "label": ..., "icon": ...}, ...],
        "extra_sentences": [str, ...],
        "best_reason": Optional[str],
      }
    """
    mover_color = board_before.turn
    board_after = board_before.copy()
    board_after.push(played_move)

    tags: List[Dict[str, str]] = []
    sentences: List[str] = []
    seen_ids = set()

    def add_tag(t_id: str, label: str, icon: str, detail: Optional[str] = None) -> None:
        if t_id not in seen_ids:
            seen_ids.add(t_id)
            tags.append({"id": t_id, "label": label, "icon": icon})
        if detail:
            sentences.append(detail)

    is_error = classification in ("inaccuracy", "mistake", "blunder")

    # 1. Special terminal / mate tags
    if board_after.is_checkmate():
        if _detect_back_rank_mate(board_after, mover_color):
            add_tag("back_rank", "Arka Yatay Matı", "🏁", "Arka yatayda sıkışan şah mat edildi!")
        else:
            add_tag("checkmate", "Şah Mat", "👑")
    elif allowed_mate:
        add_tag("allowed_mate", "Mat Tehdidi", "☠️")
    elif missed_mate:
        add_tag("missed_mate", "Kaçırılan Mat", "🎯")

    # 2. Motifs created by the played move (skip noise when already checkmate)
    if not is_error and not board_after.is_checkmate():
        disc = _detect_discovered_or_double_check(board_before, board_after, played_move, mover_color)
        if disc:
            add_tag(disc["id"], disc["label"], disc["icon"], disc["detail"])

        fork = _detect_fork(board_after, played_move, mover_color)
        if fork:
            add_tag(fork["id"], fork["label"], fork["icon"], fork["detail"])

        pin_sk = _detect_pin_or_skewer(board_after, played_move, mover_color)
        if pin_sk:
            add_tag(pin_sk["id"], pin_sk["label"], pin_sk["icon"], pin_sk["detail"])

        if played_move.promotion:
            add_tag(
                "promotion",
                "Terfi",
                "⬆️",
                f"Piyon {_piece_tr(played_move.promotion)} taşsına terfi etti.".replace("taşsına", "taşına"),
            )
        elif board_before.is_castling(played_move):
            side = "Kısa rok" if board_before.is_kingside_castling(played_move) else "Uzun rok"
            add_tag("castling", side, "🏰", f"{side} ile şah güvenliğe alındı ve kale oyuna dahil edildi.")

    # 3. For errors: detect what went wrong AND what tactical opportunity the best move had
    best_reason: Optional[str] = None
    if is_error:
        # Did the player hang a piece?
        if classification in ("mistake", "blunder"):
            hanging = _detect_hanging_piece_after(board_after, mover_color)
            if hanging:
                add_tag(hanging["id"], hanging["label"], hanging["icon"], hanging["detail"])

        # Analyze why Stockfish's best move was stronger
        if best_move is not None and best_move != played_move and best_move in board_before.legal_moves:
            best_after = board_before.copy()
            best_san = board_before.san(best_move)
            is_best_cap = board_before.is_capture(best_move)
            cap_piece = board_before.piece_at(best_move.to_square)
            best_after.push(best_move)

            best_disc = _detect_discovered_or_double_check(board_before, best_after, best_move, mover_color)
            best_fork = _detect_fork(best_after, best_move, mover_color)
            best_pin = _detect_pin_or_skewer(best_after, best_move, mover_color)

            if best_disc:
                add_tag("missed_tactic", "Kaçırılan Taktik", "💡")
                best_reason = f"{best_san} ile {best_disc['label'].lower()} fırsatı kaçırıldı."
            elif best_fork:
                add_tag("missed_fork", "Kaçırılan Çatal", "⚡")
                best_reason = f"{best_san} hamlesiyle çatal atma fırsatı vardı ({best_fork['detail']})"
            elif best_pin:
                add_tag("missed_tactic", f"Kaçırılan {best_pin['label']}", "📌")
                best_reason = f"{best_san} ile rakibe {best_pin['label'].lower()} kurulabilirdi."
            elif is_best_cap and cap_piece is not None and cap_piece.piece_type != chess.PAWN:
                best_reason = (
                    f"{best_san} ile {chess.square_name(best_move.to_square)} karesindeki "
                    f"{_piece_tr(cap_piece.piece_type)} kazanılabilirdi."
                )
            elif best_after.is_check():
                best_reason = f"{best_san} ile şah çekerek girişimi ele almak çok daha güçlüydü."

            if best_reason:
                sentences.append(best_reason)

            # Add brief refutation line hint if available for blunders/mistakes
            if pv_best_san and len(pv_best_san) >= 2 and classification in ("mistake", "blunder"):
                line_preview = " ".join(pv_best_san[:4])
                sentences.append(f"Önerilen devam: {line_preview}.")

    return {
        "tags": tags[:4],
        "extra_sentences": sentences[:2],
        "best_reason": best_reason,
    }
