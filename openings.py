"""Curated ECO opening book with Turkish names and transposition support."""

from __future__ import annotations

import json
import threading
from pathlib import Path
from typing import Dict, List, Optional, Tuple
import chess
import chess.polyglot

DATA_DIR = Path(__file__).resolve().parent / "data"
ECO_INDEX_JSON = DATA_DIR / "eco_book_index.json"
MASTER_BOOK_BIN = DATA_DIR / "master_book.bin"

# (ECO, Turkish Name, English Name, SAN move sequence)
OPENING_LINES: List[Tuple[str, str, str, str]] = [
    # King's Pawn (1. e4)
    ("B00", "Şah Piyonu Açılışı", "King's Pawn Game", "e4"),
    ("C20", "Açık Oyun (Şah Piyonu)", "Open Game", "e4 e5"),
    ("C21", "Merkez Oyunu", "Center Game", "e4 e5 d4 exd4"),
    ("C21", "Danimarka Gambiti", "Danish Gambit", "e4 e5 d4 exd4 c3"),
    ("C23", "Fil Açılışı", "Bishop's Opening", "e4 e5 Bc4"),
    ("C25", "Viyana Oyunu", "Vienna Game", "e4 e5 Nc3"),
    ("C26", "Viyana Oyunu (Falkbeer)", "Vienna Game", "e4 e5 Nc3 Nf6"),
    ("C29", "Viyana Gambiti", "Vienna Gambit", "e4 e5 Nc3 Nf6 f4"),
    ("C30", "Şah Gambiti", "King's Gambit", "e4 e5 f4"),
    ("C33", "Kabul Edilmiş Şah Gambiti", "King's Gambit Accepted", "e4 e5 f4 exf4"),
    ("C30", "Reddedilmiş Şah Gambiti", "King's Gambit Declined", "e4 e5 f4 Bc5"),
    ("C31", "Falkbeer Karşı Gambiti", "Falkbeer Countergambit", "e4 e5 f4 d5"),
    ("C40", "Şah Atı Açılışı", "King's Knight Opening", "e4 e5 Nf3"),
    ("C41", "Philidor Savunması", "Philidor Defense", "e4 e5 Nf3 d6"),
    ("C42", "Petrov (Rus) Savunması", "Petrov's Defense", "e4 e5 Nf3 Nf6"),
    ("C43", "Petrov Savunması (Steinitz)", "Petrov Defense", "e4 e5 Nf3 Nf6 d4"),
    ("C44", "İskoç Açılışı", "Scotch Game", "e4 e5 Nf3 Nc6 d4"),
    ("C45", "İskoç Açılışı", "Scotch Game", "e4 e5 Nf3 Nc6 d4 exd4 Nxd4"),
    ("C44", "İskoç Gambiti", "Scotch Gambit", "e4 e5 Nf3 Nc6 d4 exd4 Bc4"),
    ("C44", "Ponziani Açılışı", "Ponziani Opening", "e4 e5 Nf3 Nc6 c3"),
    ("C46", "Üç At Oyunu", "Three Knights Game", "e4 e5 Nf3 Nc6 Nc3"),
    ("C47", "Dört At Oyunu", "Four Knights Game", "e4 e5 Nf3 Nc6 Nc3 Nf6"),
    ("C48", "Dört At Oyunu (İspanyol)", "Four Knights Spanish", "e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5"),
    ("C50", "İtalyan Açılışı", "Italian Game", "e4 e5 Nf3 Nc6 Bc4"),
    ("C50", "Giuoco Piano (Sakin Oyun)", "Giuoco Piano", "e4 e5 Nf3 Nc6 Bc4 Bc5"),
    ("C50", "Giuoco Pianissimo", "Giuoco Pianissimo", "e4 e5 Nf3 Nc6 Bc4 Bc5 d3"),
    ("C53", "Giuoco Piano (Klasik)", "Giuoco Piano Classical", "e4 e5 Nf3 Nc6 Bc4 Bc5 c3"),
    ("C51", "Evans Gambiti", "Evans Gambit", "e4 e5 Nf3 Nc6 Bc4 Bc5 b4"),
    ("C55", "İki At Savunması", "Two Knights Defense", "e4 e5 Nf3 Nc6 Bc4 Nf6"),
    ("C57", "İki At Savunması (Kızarmış Ciğer Saldırısı)", "Fried Liver Attack", "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7"),
    ("C57", "İki At Savunması (Ng5 Saldırısı)", "Knight Attack", "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5"),
    ("C58", "İki At Savunması (Polerio)", "Two Knights Polerio", "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5"),
    ("C60", "İspanyol Açılışı (Ruy Lopez)", "Ruy Lopez", "e4 e5 Nf3 Nc6 Bb5"),
    ("C65", "İspanyol Açılışı (Berlin Savunması)", "Ruy Lopez Berlin Defense", "e4 e5 Nf3 Nc6 Bb5 Nf6"),
    ("C70", "İspanyol Açılışı (Morphy Savunması)", "Ruy Lopez Morphy Defense", "e4 e5 Nf3 Nc6 Bb5 a6"),
    ("C68", "İspanyol Açılışı (Kırışma Varyantı)", "Ruy Lopez Exchange", "e4 e5 Nf3 Nc6 Bb5 a6 Bxc6"),
    ("C78", "İspanyol Açılışı (Kapalı Varyant)", "Ruy Lopez Closed", "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O"),
    ("C80", "İspanyol Açılışı (Açık Varyant)", "Ruy Lopez Open", "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Nxe4"),
    ("C84", "İspanyol Açılışı (Kapalı)", "Ruy Lopez Closed", "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7"),
    ("C89", "İspanyol Açılışı (Marshall Saldırısı)", "Ruy Lopez Marshall Attack", "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O c3 d5"),
    ("C20", "Çoban Matı Girişimi (Wayward Queen)", "Wayward Queen Attack", "e4 e5 Qh5"),
    ("C20", "Napolyon Saldırısı", "Napoleon Attack", "e4 e5 Qf3"),

    # Sicilian Defense (1. e4 c5)
    ("B20", "Sicilya Savunması", "Sicilian Defense", "e4 c5"),
    ("B21", "Sicilya Savunması (Smith-Morra Gambiti)", "Sicilian Smith-Morra", "e4 c5 d4 cxd4 c3"),
    ("B22", "Sicilya Savunması (Alapin Varyantı)", "Sicilian Alapin", "e4 c5 c3"),
    ("B23", "Kapalı Sicilya Savunması", "Closed Sicilian", "e4 c5 Nc3"),
    ("B23", "Sicilya Savunması (Grand Prix Saldırısı)", "Grand Prix Attack", "e4 c5 Nc3 Nc6 f4"),
    ("B27", "Sicilya Savunması", "Sicilian Defense", "e4 c5 Nf3"),
    ("B30", "Sicilya Savunması (Rossolimo)", "Sicilian Rossolimo", "e4 c5 Nf3 Nc6 Bb5"),
    ("B32", "Açık Sicilya Savunması", "Open Sicilian", "e4 c5 Nf3 Nc6 d4 cxd4 Nxd4"),
    ("B33", "Sicilya Savunması (Sveshnikov)", "Sicilian Sveshnikov", "e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5"),
    ("B35", "Sicilya Savunması (Hızlandırılmış Ejderha)", "Accelerated Dragon", "e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6"),
    ("B40", "Sicilya Savunması (Kan/Taimanov)", "Sicilian e6", "e4 c5 Nf3 e6"),
    ("B44", "Sicilya Savunması (Taimanov)", "Sicilian Taimanov", "e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6"),
    ("B50", "Sicilya Savunması", "Sicilian d6", "e4 c5 Nf3 d6"),
    ("B51", "Sicilya Savunması (Moskova Varyantı)", "Sicilian Moscow", "e4 c5 Nf3 d6 Bb5+"),
    ("B54", "Açık Sicilya Savunması", "Open Sicilian", "e4 c5 Nf3 d6 d4 cxd4 Nxd4"),
    ("B70", "Sicilya Savunması (Ejderha Varyantı)", "Sicilian Dragon", "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6"),
    ("B80", "Sicilya Savunması (Scheveningen)", "Sicilian Scheveningen", "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 e6"),
    ("B90", "Sicilya Savunması (Najdorf Varyantı)", "Sicilian Najdorf", "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6"),

    # French Defense (1. e4 e6)
    ("C00", "Fransız Savunması", "French Defense", "e4 e6"),
    ("C00", "Fransız Savunması", "French Defense", "e4 e6 d4 d5"),
    ("C01", "Fransız Savunması (Kırışma Varyantı)", "French Exchange", "e4 e6 d4 d5 exd5 exd5"),
    ("C02", "Fransız Savunması (İlerleme Varyantı)", "French Advance", "e4 e6 d4 d5 e5"),
    ("C03", "Fransız Savunması (Tarrasch Varyantı)", "French Tarrasch", "e4 e6 d4 d5 Nd2"),
    ("C10", "Fransız Savunması (Klasik/Winawer)", "French Nc3", "e4 e6 d4 d5 Nc3"),
    ("C11", "Fransız Savunması (Klasik)", "French Classical", "e4 e6 d4 d5 Nc3 Nf6"),
    ("C15", "Fransız Savunması (Winawer)", "French Winawer", "e4 e6 d4 d5 Nc3 Bb4"),

    # Caro-Kann Defense (1. e4 c6)
    ("B10", "Caro-Kann Savunması", "Caro-Kann Defense", "e4 c6"),
    ("B12", "Caro-Kann Savunması", "Caro-Kann Defense", "e4 c6 d4 d5"),
    ("B12", "Caro-Kann Savunması (İlerleme Varyantı)", "Caro-Kann Advance", "e4 c6 d4 d5 e5"),
    ("B13", "Caro-Kann Savunması (Kırışma Varyantı)", "Caro-Kann Exchange", "e4 c6 d4 d5 exd5 cxd5"),
    ("B13", "Caro-Kann (Panov-Botvinnik Saldırısı)", "Panov-Botvinnik Attack", "e4 c6 d4 d5 exd5 cxd5 c4"),
    ("B18", "Caro-Kann Savunması (Klasik)", "Caro-Kann Classical", "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5"),
    ("B17", "Caro-Kann Savunması (Karpov)", "Caro-Kann Karpov", "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7"),

    # Other 1. e4 defenses
    ("B01", "İskandinav Savunması", "Scandinavian Defense", "e4 d5"),
    ("B01", "İskandinav Savunması", "Scandinavian Defense", "e4 d5 exd5 Qxd5"),
    ("B02", "Alekhine Savunması", "Alekhine's Defense", "e4 Nf6"),
    ("B06", "Modern Savunma", "Modern Defense", "e4 g6"),
    ("B07", "Pirc Savunması", "Pirc Defense", "e4 d6 d4 Nf6 Nc3"),
    ("B00", "Owen Savunması", "Owen's Defense", "e4 b6"),

    # Queen's Pawn (1. d4)
    ("A40", "Vezir Piyonu Açılışı", "Queen's Pawn Game", "d4"),
    ("D00", "Kapalı Oyun (Vezir Piyonu)", "Closed Game", "d4 d5"),
    ("D02", "Londra Sistemi", "London System", "d4 d5 Nf3 Nf6 Bf4"),
    ("D00", "Londra Sistemi", "London System", "d4 d5 Bf4"),
    ("A48", "Londra Sistemi", "London System", "d4 Nf6 Nf3 g6 Bf4"),
    ("A45", "Trompowsky Saldırısı", "Trompowsky Attack", "d4 Nf6 Bg5"),
    ("D01", "Jobava Londra Sistemi", "Jobava London", "d4 d5 Nc3 Nf6 Bf4"),
    ("D04", "Colle Sistemi", "Colle System", "d4 d5 Nf3 Nf6 e3"),
    ("D06", "Vezir Gambiti", "Queen's Gambit", "d4 d5 c4"),
    ("D10", "Slav Savunması", "Slav Defense", "d4 d5 c4 c6"),
    ("D15", "Slav Savunması", "Slav Defense", "d4 d5 c4 c6 Nf3 Nf6 Nc3"),
    ("D20", "Kabul Edilmiş Vezir Gambiti", "Queen's Gambit Accepted", "d4 d5 c4 dxc4"),
    ("D30", "Reddedilmiş Vezir Gambiti", "Queen's Gambit Declined", "d4 d5 c4 e6"),
    ("D35", "Reddedilmiş Vezir Gambiti (Kırışma)", "QGD Exchange", "d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5"),
    ("D37", "Reddedilmiş Vezir Gambiti", "QGD", "d4 d5 c4 e6 Nc3 Nf6 Nf3"),
    ("D43", "Yarı-Slav Savunması", "Semi-Slav Defense", "d4 d5 c4 c6 Nf3 Nf6 Nc3 e6"),
    ("D08", "Albin Karşı Gambiti", "Albin Countergambit", "d4 d5 c4 e5"),

    # Indian Defenses (1. d4 Nf6)
    ("A45", "Hint Savunması", "Indian Defense", "d4 Nf6"),
    ("A50", "Hint Savunması", "Indian Defense", "d4 Nf6 c4"),
    ("A53", "Eski Hint Savunması", "Old Indian Defense", "d4 Nf6 c4 d6"),
    ("A56", "Benoni Savunması", "Benoni Defense", "d4 Nf6 c4 c5"),
    ("A57", "Benko Gambiti", "Benko Gambit", "d4 Nf6 c4 c5 d5 b5"),
    ("A60", "Modern Benoni", "Modern Benoni", "d4 Nf6 c4 c5 d5 e6"),
    ("A80", "Hollanda Savunması", "Dutch Defense", "d4 f5"),
    ("E00", "Katalan Açılışı", "Catalan Opening", "d4 Nf6 c4 e6 g3"),
    ("E01", "Katalan Açılışı", "Catalan Opening", "d4 Nf6 c4 e6 g3 d5 Bg2"),
    ("E12", "Vezir Hint Savunması", "Queen's Indian Defense", "d4 Nf6 c4 e6 Nf3 b6"),
    ("E11", "Bogo-Hint Savunması", "Bogo-Indian Defense", "d4 Nf6 c4 e6 Nf3 Bb4+"),
    ("E20", "Nimzo-Hint Savunması", "Nimzo-Indian Defense", "d4 Nf6 c4 e6 Nc3 Bb4"),
    ("E60", "Şah Hint Savunması", "King's Indian Defense", "d4 Nf6 c4 g6"),
    ("E61", "Şah Hint Savunması", "King's Indian Defense", "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6"),
    ("D80", "Grünfeld Savunması", "Grünfeld Defense", "d4 Nf6 c4 g6 Nc3 d5"),
    ("A51", "Budapeşte Gambiti", "Budapest Gambit", "d4 Nf6 c4 e5"),
    ("A40", "Englund Gambiti", "Englund Gambit", "d4 e5"),

    # Flank Openings
    ("A10", "İngiliz Açılışı", "English Opening", "c4"),
    ("A20", "İngiliz Açılışı (Ters Sicilya)", "English Reversed Sicilian", "c4 e5"),
    ("A30", "Simetrik İngiliz Açılışı", "Symmetrical English", "c4 c5"),
    ("A04", "Réti / Zukertort Açılışı", "Zukertort Opening", "Nf3"),
    ("A09", "Réti Açılışı", "Réti Opening", "Nf3 d5 c4"),
    ("A06", "Réti Açılışı", "Réti Opening", "Nf3 d5"),
    ("A07", "Şah Hint Atağı", "King's Indian Attack", "Nf3 d5 g3"),
    ("A02", "Bird Açılışı", "Bird's Opening", "f4"),
    ("A01", "Larsen (Nimzowitsch-Larsen) Saldırısı", "Nimzowitsch-Larsen Attack", "b3"),
    ("A00", "Macar / Benko Açılışı", "Benko's Opening", "g3"),
    ("A00", "Sokolsky (Orangutan) Açılışı", "Polish Opening", "b4"),
]

_BOOK_INDEX: Optional[Dict[str, Tuple[str, str, str]]] = None
_POLYGLOT_READER: Optional[chess.polyglot.MemoryMappedReader] = None
_POLYGLOT_LOCK = threading.Lock()
_POLYGLOT_MISSING = False


def _get_polyglot_reader() -> Optional[chess.polyglot.MemoryMappedReader]:
    """Lazily open the 275,513-position Polyglot master opening book (zero-copy mmap, ~0.01ms lookups)."""
    global _POLYGLOT_READER, _POLYGLOT_MISSING
    if _POLYGLOT_MISSING:
        return None
    if _POLYGLOT_READER is None:
        with _POLYGLOT_LOCK:
            if _POLYGLOT_READER is None and not _POLYGLOT_MISSING:
                if MASTER_BOOK_BIN.is_file():
                    try:
                        _POLYGLOT_READER = chess.polyglot.open_reader(str(MASTER_BOOK_BIN))
                    except Exception:
                        _POLYGLOT_MISSING = True
                else:
                    _POLYGLOT_MISSING = True
    return _POLYGLOT_READER


def get_master_book_moves(board: chess.Board) -> List[Tuple[chess.Move, int]]:
    """Return sorted (move, weight) entries from master_book.bin for `board` (~0.01ms)."""
    rdr = _get_polyglot_reader()
    if rdr is None:
        return []
    with _POLYGLOT_LOCK:
        try:
            entries = list(rdr.find_all(board))
        except Exception:
            return []
    out: List[Tuple[chess.Move, int]] = []
    for e in entries:
        if e.move in board.legal_moves:
            out.append((e.move, int(e.weight)))
    out.sort(key=lambda x: -x[1])
    return out


def is_master_book_move(board_before: chess.Board, move: chess.Move) -> bool:
    """Return True if `move` is present in master_book.bin from `board_before`."""
    rdr = _get_polyglot_reader()
    if rdr is None:
        return False
    with _POLYGLOT_LOCK:
        try:
            for e in rdr.find_all(board_before):
                if e.move == move:
                    return True
        except Exception:
            return False
    return False


def _fen_key(board: chess.Board) -> str:
    """Position key ignoring move counters so transpositions match."""
    return " ".join(board.fen().split(" ")[:4])


def _ensure_index() -> Dict[str, Tuple[str, str, str]]:
    global _BOOK_INDEX
    if _BOOK_INDEX is not None:
        return _BOOK_INDEX

    index: Dict[str, Tuple[str, str, str]] = {}

    # 1. Fast-load precompiled 7,982-position CC0 Lichess ECO + Turkish book (~12ms)
    if ECO_INDEX_JSON.is_file():
        try:
            raw = json.loads(ECO_INDEX_JSON.read_text(encoding="utf-8"))
            for key, vals in raw.items():
                if isinstance(vals, list) and len(vals) >= 3:
                    index[key] = (str(vals[0]), str(vals[1]), str(vals[2]))
        except Exception:
            pass

    # 2. Always overlay curated Turkish lines (and act as fallback if JSON is absent)
    for eco, tr_name, en_name, line in OPENING_LINES:
        board = chess.Board()
        valid = True
        for token in line.split():
            try:
                board.push_san(token)
            except ValueError:
                valid = False
                break
            k = _fen_key(board)
            if k not in index:
                index[k] = (eco, tr_name, en_name)
        if valid:
            index[_fen_key(board)] = (eco, tr_name, en_name)

    _BOOK_INDEX = index
    return index


def get_eco_book_index() -> Dict[str, Tuple[str, str, str]]:
    """Return the full loaded ECO position index (7,982+ positions, fen_key -> (eco, tr_name, en_name))."""
    return _ensure_index()


def lookup_position_opening(board: chess.Board) -> Optional[Dict[str, str]]:
    """Return opening dict if current board position is in the opening book."""
    idx = _ensure_index()
    hit = idx.get(_fen_key(board))
    if not hit:
        return None
    eco, tr_name, en_name = hit
    return {"eco": eco, "name": tr_name, "english": en_name}


def detect_game_opening(
    fens_after_moves: List[str],
    moves_uci: Optional[List[str]] = None,
) -> Tuple[Optional[Dict[str, str]], int]:
    """
    Given the list of FENs after each ply (1-indexed moves) and optional UCI move list,
    returns (deepest_opening_dict, last_book_ply_index_1based).
    Combines the 7,982-position named Turkish ECO index with the 275,513-position
    Polyglot master opening book (data/master_book.bin) for deep Chess.com-grade book detection!
    """
    idx = _ensure_index()
    last_opening: Optional[Dict[str, str]] = None
    last_book_ply = 0
    board = chess.Board()

    for i, fen in enumerate(fens_after_moves[:28]):
        ply = i + 1
        in_poly = False
        if moves_uci is not None and i < len(moves_uci):
            try:
                mv = chess.Move.from_uci(moves_uci[i])
                if mv in board.legal_moves:
                    in_poly = is_master_book_move(board, mv)
                    board.push(mv)
            except ValueError:
                pass

        key = " ".join(fen.split(" ")[:4])
        hit = idx.get(key)
        if hit and (i < 10 or ply <= last_book_ply + 4):
            eco, tr_name, en_name = hit
            last_opening = {"eco": eco, "name": tr_name, "english": en_name}
            last_book_ply = ply
        elif in_poly and (ply == last_book_ply + 1 or (i < 6 and ply <= last_book_ply + 2)):
            last_book_ply = ply

    return last_opening, last_book_ply
