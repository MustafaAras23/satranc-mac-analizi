"""Lichess CC0 Open-Source Puzzle Manager (1000-2000 Elo) with Interactive Turkish Coach Guidance."""

from __future__ import annotations

import json
import random
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import chess

from parser import legal_moves_map, san_to_turkish
from tactics import PIECE_TR_NAME, PIECE_VALUES

BASE_DIR = Path(__file__).resolve().parent
PUZZLES_PATH = BASE_DIR / "puzzles_data.json"

# Turkish display labels + Level-1 strategic coach hints for Lichess CC0 tactical themes
THEME_INFO: Dict[str, Tuple[str, str]] = {
    "mateIn1": ("1 Hamlede Mat", "Rakip şahın hiç kaçış karesi yok — tek hamlede mat eden hamleyi bul!"),
    "mateIn2": ("2 Hamlede Mat", "Burada 2 hamlede zorunlu mat ağı var! Önce rakip şahı köşeye sıkıştıran zorlayıcı hamleyi ara."),
    "mateIn3": ("3 Hamlede Mat", "3 hamlelik keskin bir mat dizisi var! Her hamlede rakibe tek seçenek bırakan şahları hesapla."),
    "backRankMate": ("Arka Sıra Matı", "Rakip şah arka sırada kendi piyonlarının arkasına sıkışmış — arka sıraya inen mat fikrine bak!"),
    "smotheredMate": ("Boğmaca Matı", "Şah kendi taşlarıyla çevrili — at ile boğmaca matı veya vezir fedası fırsatına dikkat et!"),
    "arabianMate": ("Arap Matı", "Kale ve at uyumuyla köşede mat ağı kurulabiliyor!"),
    "hookMate": ("Kanca Matı", "Kale, at ve piyon iş birliğiyle şahı mat edebilirsin!"),
    "mate": ("Mat Ağı", "Rakip şah çok zayıf! Kaçış karelerini kapatıp mat ağı kuracak zorlayıcı hamleyi ara."),
    "fork": ("Çatal", "Burada çatal fırsatı var! Tek hamlede aynı anda iki değerli hedefe (ör. şah ve kale/vezir) saldır."),
    "pin": ("Açmaz", "Rakibin bir taşı açmazda veya açmaza alınabilir! Arkasındaki değerli taşı hedefle."),
    "skewer": ("Şiş", "Değerli bir taşa saldırıp kaçtığında arkasındaki taşı alabileceğin şiş hattına bak!"),
    "discoveredAttack": ("Açarak Saldırı", "Bir taşını çektiğinde arkasındaki taşın güçlü bir hat açtığını gör — açarak saldırı kur!"),
    "doubleCheck": ("Çifte Şah", "Aynı anda iki taşla birden şah çekebileceğin yıkıcı bir hamle var!"),
    "sacrifice": ("Feda", "İlk bakışta taş veriyor gibi görünse de taktik feda ile çok daha büyüğünü (veya matı) kazanıyorsun!"),
    "deflection": ("Saptırma", "Rakibin kritik bir kareyi veya taşı koruyan savunmacısını görevinden uzaklaştır (saptır)!"),
    "attraction": ("Cezbetme", "Rakip şahı veya değerli bir taşı kötü bir kareye çekerek (cezbederek) taktik vuruş yap!"),
    "capturingDefender": ("Koruyucuyu Yok Etme", "Rakibin önemli bir taşını koruyan savunmacıyı ortadan kaldır!"),
    "clearance": ("Kare/Hat Açma", "Kendi taşının yolunu veya kritik bir kareyi tempolu biçimde boşaltarak saldırıyı aç!"),
    "interference": ("Araya Girme", "Rakip taşların birbiriyle savunma bağlantısını kesen bir araya girme hamlesi ara!"),
    "xRayAttack": ("X-Ray Saldırı", "Taşların arkasından uzanan gizli x-ray hattını değerlendir!"),
    "hangingPiece": ("Boşta Taş", "Rakibin yeterince korunmayan bir taşı var — doğru sırayla onu düşürebilirsin!"),
    "trappedPiece": ("Kısılı Taş", "Rakibin bir taşının kaçacak güvenli karesi kalmamış — onu kıstırıp kazan!"),
    "exposedKing": ("Açık Şah", "Rakip şah korumasız kaldı — şah çekerek ve tehditlerle girişimi ele geçir!"),
    "kingsideAttack": ("Şah Kanadı Saldırısı", "Şah kanadındaki zayıflıkları hedef alan agresif bir saldırı hamlesi ara!"),
    "queensideAttack": ("Vezir Kanadı Saldırısı", "Vezir kanadında taş koordinasyonun çok güçlü — buradan darbe vur!"),
    "promotion": ("Terfi", "Geçer piyonunu vezire terfi ettirme tehdidini kullanarak oyunu kazan!"),
    "endgame": ("Oyunsonu Tekniği", "Oyunsonu hassasiyeti gerekiyor — piyon yarışı, şah aktivitesi veya zorunlu kesimlere bak!"),
    "quietMove": ("Sakin Hamle", "Hemen şah veya alış değil — rakibin çaresiz kalacağı çok ince, sakin bir tehdit hamlesi var!"),
    "intermezzo": ("Ara Hamle", "Hemen geri almak yerine araya şah veya daha büyük bir tehdit (ara hamle) sıkıştır!"),
    "zugzwang": ("Zugzwang", "Rakibi ne oynarsa oynasın kaybedeceği zorunlu hamle (zugzwang) konumuna sok!"),
    "crushing": ("Ezici Taktik", "Konumda belirleyici bir taktik darbe var — tüm zorlayıcı şah ve alışları sırayla kontrol et!"),
    "advantage": ("Üstünlük Kazanımı", "Doğru hamle dizisiyle net materyal veya konumsal üstünlük elde edebilirsin!"),
    "opening": ("Açılış Taktiği", "Açılışta gelişim üstünlüğünü veya zayıf f7/f2 karelerini cezalandır!"),
    "middlegame": ("Oyun Ortası", "Taşlarının aktifliğini ve rakip taşların zayıf noktalarını birleştiren taktiği bul!"),
}

THEME_PRIORITY = [
    "smotheredMate", "backRankMate", "arabianMate", "hookMate",
    "mateIn1", "mateIn2", "mateIn3", "mate",
    "doubleCheck", "discoveredAttack", "fork", "pin", "skewer", "xRayAttack",
    "deflection", "attraction", "capturingDefender", "sacrifice",
    "intermezzo", "trappedPiece", "hangingPiece", "promotion", "quietMove",
    "clearance", "interference", "zugzwang", "exposedKing", "kingsideAttack", "endgame",
]

THEME_FILTERS: List[Dict[str, Any]] = [
    {"id": "all", "label": "Tüm Temalar", "tags": []},
    {"id": "mate", "label": "Mat (1–3 Hamle)", "tags": ["mate", "mateIn1", "mateIn2", "mateIn3", "backRankMate", "smotheredMate", "arabianMate", "hookMate"]},
    {"id": "fork", "label": "Çatal", "tags": ["fork"]},
    {"id": "pin_skewer", "label": "Açmaz & Şiş", "tags": ["pin", "skewer", "xRayAttack"]},
    {"id": "sacrifice", "label": "Feda & Saptırma", "tags": ["sacrifice", "deflection", "attraction", "capturingDefender"]},
    {"id": "discovered", "label": "Açarak Saldırı", "tags": ["discoveredAttack", "doubleCheck", "clearance", "interference"]},
    {"id": "endgame", "label": "Oyunsonu & Terfi", "tags": ["endgame", "promotion", "zugzwang"]},
    {"id": "tactics", "label": "Boşta / Kısılı Taş", "tags": ["hangingPiece", "trappedPiece", "exposedKing", "kingsideAttack", "intermezzo"]},
]


class PuzzleManager:
    """Serves curated Lichess CC0 1000-2000 Elo puzzles with interactive Turkish coaching."""

    def __init__(self, data_path: Path = PUZZLES_PATH):
        self.data_path = data_path
        self._puzzles: List[Dict[str, Any]] = []
        self._by_id: Dict[str, Dict[str, Any]] = {}
        self._meta: Dict[str, Any] = {}
        self._load()

    def _load(self) -> None:
        if not self.data_path.is_file():
            self._puzzles = []
            self._by_id = {}
            return
        raw = json.loads(self.data_path.read_text(encoding="utf-8"))
        self._puzzles = raw.get("puzzles", [])
        self._by_id = {p["id"]: p for p in self._puzzles}
        self._meta = {
            "source": raw.get("source", "Lichess Open Puzzle Database (CC0)"),
            "source_url": raw.get("source_url", "https://database.lichess.org/#puzzles"),
            "rating_range": raw.get("rating_range", [1000, 2000]),
            "count": len(self._puzzles),
        }

    def get_meta(self) -> Dict[str, Any]:
        filter_counts = []
        for f in THEME_FILTERS:
            tags = set(f["tags"])
            if not tags:
                cnt = len(self._puzzles)
            else:
                cnt = sum(1 for p in self._puzzles if tags.intersection(p.get("themes", [])))
            filter_counts.append({"id": f["id"], "label": f["label"], "count": cnt})
        return {
            **self._meta,
            "themes": filter_counts,
            "bands": [
                {"id": "adaptive", "label": "Seviyeme Göre", "min": 1000, "max": 2000},
                {"id": "all", "label": "Tümü (1000–2000)", "min": 1000, "max": 2000},
                {"id": "1000_1200", "label": "1000–1200", "min": 1000, "max": 1200},
                {"id": "1200_1400", "label": "1200–1400", "min": 1200, "max": 1400},
                {"id": "1400_1600", "label": "1400–1600", "min": 1400, "max": 1600},
                {"id": "1600_1800", "label": "1600–1800", "min": 1600, "max": 1800},
                {"id": "1800_2000", "label": "1800–2000", "min": 1800, "max": 2000},
            ],
        }

    def _primary_themes(self, themes: List[str]) -> List[str]:
        ordered = [t for t in THEME_PRIORITY if t in themes]
        for t in themes:
            if t not in ordered and t in THEME_INFO:
                ordered.append(t)
        return ordered or ["crushing"]

    def _themes_tr_labels(self, themes: List[str], limit: int = 3) -> List[str]:
        labels: List[str] = []
        for t in self._primary_themes(themes):
            lbl = THEME_INFO.get(t, (t, ""))[0]
            if lbl not in labels:
                labels.append(lbl)
            if len(labels) >= limit:
                break
        return labels

    def _serialize_puzzle(self, p: Dict[str, Any]) -> Dict[str, Any]:
        board = chess.Board(p["fen"])
        moves = p["moves"]
        setup_mv = chess.Move.from_uci(moves[0])
        setup_san = board.san(setup_mv)
        setup_tr_san = san_to_turkish(setup_san)
        setup_from = chess.square_name(setup_mv.from_square)
        setup_to = chess.square_name(setup_mv.to_square)
        setup_cap = board.is_capture(setup_mv)
        setup_castle = board.is_castling(setup_mv)
        board.push(setup_mv)

        player_color = "white" if board.turn == chess.WHITE else "black"
        side_tr = "Beyaz" if player_color == "white" else "Siyah"
        player_steps = len(moves) // 2  # Number of player moves required

        # Build full solution metadata (for replay / "Çözümü Göster" & Analysis export)
        sol_steps = []
        sim = board.copy()
        for idx in range(1, len(moves)):
            mv = chess.Move.from_uci(moves[idx])
            san = sim.san(mv)
            sol_steps.append({
                "step_index": idx,
                "is_player": (idx % 2 == 1),
                "uci": moves[idx],
                "san": san,
                "tr_san": san_to_turkish(san),
                "from": chess.square_name(mv.from_square),
                "to": chess.square_name(mv.to_square),
                "is_capture": sim.is_capture(mv),
                "is_castling": sim.is_castling(mv),
            })
            sim.push(mv)
            sol_steps[-1]["is_check"] = sim.is_check()
            sol_steps[-1]["is_checkmate"] = sim.is_checkmate()
            sol_steps[-1]["fen_after"] = sim.fen()

        step_word = "tek hamlede" if player_steps == 1 else f"{player_steps} hamlede"
        coach_intro = (
            f"Rakip {setup_tr_san} oynadı! Şimdi sıra {side_tr} taşlarda ({p['rating']} Elo) — "
            f"{step_word} en güçlü taktik devamı birlikte bulalım!"
        )

        return {
            "id": p["id"],
            "rating": p["rating"],
            "popularity": p.get("popularity", 95),
            "plays": p.get("plays", 1000),
            "game_url": p.get("game_url", ""),
            "themes": p.get("themes", []),
            "themes_tr": self._themes_tr_labels(p.get("themes", []), limit=3),
            "fen_before": p["fen"],
            "fen_start": board.fen(),
            "player_color": player_color,
            "total_player_moves": player_steps,
            "setup_move": {
                "uci": moves[0],
                "san": setup_san,
                "tr_san": setup_tr_san,
                "from": setup_from,
                "to": setup_to,
                "is_capture": setup_cap,
                "is_castling": setup_castle,
                "is_check": board.is_check(),
            },
            "legal_moves": legal_moves_map(board),
            "coach_intro": coach_intro,
            "solution": sol_steps,
        }

    def pick_next(
        self,
        min_elo: int = 1000,
        max_elo: int = 2000,
        theme: str = "all",
        exclude_ids: Optional[List[str]] = None,
        target_elo: Optional[int] = None,
    ) -> Optional[Dict[str, Any]]:
        if not self._puzzles:
            return None

        lo = max(1000, min(2000, int(min_elo)))
        hi = max(lo, min(2000, int(max_elo)))
        excluded = set(exclude_ids or [])

        tag_set = set()
        for f in THEME_FILTERS:
            if f["id"] == theme:
                tag_set = set(f["tags"])
                break

        def _filter(ignore_excluded: bool = False, relax_elo: bool = False) -> List[Dict[str, Any]]:
            out = []
            for p in self._puzzles:
                if not ignore_excluded and p["id"] in excluded:
                    continue
                if not relax_elo and not (lo <= p["rating"] <= hi):
                    continue
                if tag_set and not tag_set.intersection(p.get("themes", [])):
                    continue
                out.append(p)
            return out

        pool = _filter(ignore_excluded=False, relax_elo=False)
        if not pool:
            pool = _filter(ignore_excluded=True, relax_elo=False)
        if not pool:
            pool = _filter(ignore_excluded=True, relax_elo=True)
        if not pool:
            pool = self._puzzles

        if target_elo is not None:
            tgt = max(1000, min(2000, int(target_elo)))
            near = [p for p in pool if abs(p["rating"] - tgt) <= 160]
            if near:
                pool = near

        chosen = random.choice(pool)
        return self._serialize_puzzle(chosen)

    def _board_at_step(self, p: Dict[str, Any], step_index: int) -> chess.Board:
        board = chess.Board(p["fen"])
        for uci in p["moves"][:step_index]:
            board.push(chess.Move.from_uci(uci))
        return board

    def check_move(self, puzzle_id: str, step_index: int, move_uci: str) -> Dict[str, Any]:
        p = self._by_id.get(puzzle_id)
        if not p:
            raise ValueError("Bulmaca bulunamadı.")

        moves = p["moves"]
        if step_index < 1 or step_index >= len(moves) or step_index % 2 != 1:
            raise ValueError("Geçersiz bulmaca adımı.")

        board = self._board_at_step(p, step_index)
        try:
            user_mv = chess.Move.from_uci(move_uci)
        except ValueError as exc:
            raise ValueError("Geçersiz hamle biçimi.") from exc
        if user_mv not in board.legal_moves:
            raise ValueError("Bu konumda geçersiz hamle.")

        expected_uci = moves[step_index]
        exp_mv = chess.Move.from_uci(expected_uci)
        user_san = board.san(user_mv)
        user_tr = san_to_turkish(user_san)

        # Check alternate immediate checkmate (always accepted on Lichess!)
        test_after = board.copy()
        test_after.push(user_mv)
        is_alt_mate = test_after.is_checkmate()

        if user_mv == exp_mv or is_alt_mate:
            is_cap = board.is_capture(user_mv)
            is_castle = board.is_castling(user_mv)
            board.push(user_mv)
            player_step_num = (step_index + 1) // 2
            total_player_steps = len(moves) // 2

            # Solved if final step OR immediate checkmate
            if step_index + 1 >= len(moves) or board.is_checkmate():
                themes_lbl = " · ".join(self._themes_tr_labels(p.get("themes", []), limit=2))
                if board.is_checkmate():
                    fb = f"Şah mat! {user_tr} ile bulmacayı kusursuz bitirdin! ({themes_lbl})"
                else:
                    fb = f"Harika çözdün! {user_tr} hamlesiyle ({themes_lbl}) taktiğini tam isabetle tamamladın!"
                return {
                    "correct": True,
                    "solved": True,
                    "player_move": {
                        "uci": user_mv.uci(),
                        "san": user_san,
                        "tr_san": user_tr,
                        "from": chess.square_name(user_mv.from_square),
                        "to": chess.square_name(user_mv.to_square),
                        "is_capture": is_cap,
                        "is_castling": is_castle,
                        "is_check": board.is_check(),
                        "is_checkmate": board.is_checkmate(),
                    },
                    "fen_after_player": board.fen(),
                    "fen_after": board.fen(),
                    "legal_moves": {},
                    "opp_move": None,
                    "next_step_index": len(moves),
                    "completed_steps": total_player_steps,
                    "total_steps": total_player_steps,
                    "feedback_tr": fb,
                    "themes_tr": self._themes_tr_labels(p.get("themes", []), limit=3),
                }

            # Multi-move puzzle: prepare opponent's forced reply
            fen_after_player = board.fen()
            opp_uci = moves[step_index + 1]
            opp_mv = chess.Move.from_uci(opp_uci)
            opp_san = board.san(opp_mv)
            opp_tr = san_to_turkish(opp_san)
            opp_cap = board.is_capture(opp_mv)
            opp_castle = board.is_castling(opp_mv)
            board.push(opp_mv)

            remaining = total_player_steps - player_step_num
            rem_msg = "şimdi son bitirici hamleyi bul!" if remaining == 1 else f"devamında {remaining} hamle daha var!"
            fb = f"Doğru hamle ({user_tr})! Rakip {opp_tr} ile yanıt verdi — {rem_msg}"

            return {
                "correct": True,
                "solved": False,
                "player_move": {
                    "uci": user_mv.uci(),
                    "san": user_san,
                    "tr_san": user_tr,
                    "from": chess.square_name(user_mv.from_square),
                    "to": chess.square_name(user_mv.to_square),
                    "is_capture": is_cap,
                    "is_castling": is_castle,
                    "is_check": False,
                    "is_checkmate": False,
                },
                "fen_after_player": fen_after_player,
                "opp_move": {
                    "uci": opp_uci,
                    "san": opp_san,
                    "tr_san": opp_tr,
                    "from": chess.square_name(opp_mv.from_square),
                    "to": chess.square_name(opp_mv.to_square),
                    "is_capture": opp_cap,
                    "is_castling": opp_castle,
                    "is_check": board.is_check(),
                },
                "fen_after": board.fen(),
                "legal_moves": legal_moves_map(board),
                "next_step_index": step_index + 2,
                "completed_steps": player_step_num,
                "total_steps": total_player_steps,
                "feedback_tr": fb,
            }

        # Wrong move: build helpful, encouraging Turkish coach explanation
        fb = self._explain_wrong_move(board, user_mv, user_tr, exp_mv)
        return {
            "correct": False,
            "solved": False,
            "attempted_tr": user_tr,
            "feedback_tr": fb,
        }

    def _explain_wrong_move(
        self,
        board: chess.Board,
        user_mv: chess.Move,
        user_tr: str,
        exp_mv: chess.Move,
    ) -> str:
        # 1. Right piece, different square!
        if user_mv.from_square == exp_mv.from_square:
            moved = board.piece_at(user_mv.from_square)
            p_name = PIECE_TR_NAME.get(moved.piece_type, "Taş") if moved else "Taş"
            return (
                f"Çok yaklaştın! {p_name} taşını oynaman doğru fikir ama {user_tr} hedef kare değil. "
                f"Aynı taşla daha keskin bir kareye bak!"
            )

        # 2. Check if user's move hangs the moved piece immediately
        moved = board.piece_at(user_mv.from_square)
        after = board.copy()
        after.push(user_mv)
        opp_color = after.turn
        if moved and moved.piece_type != chess.PAWN and after.is_attacked_by(opp_color, user_mv.to_square):
            # Check if undefended or attacked by lower piece
            defended = after.is_attacked_by(not opp_color, user_mv.to_square)
            if not defended:
                p_name = PIECE_TR_NAME.get(moved.piece_type, "Taş").lower()
                return (
                    f"Dikkat! {user_tr} sonrası {chess.square_name(user_mv.to_square)} karesindeki {p_name} "
                    f"savunmasız kalıyor. Tekrar dene, istersen Koçtan İpucu iste!"
                )

        # 3. Check if the winning move is a forcing check/checkmate
        exp_gives_check = board.gives_check(exp_mv)
        exp_is_cap = board.is_capture(exp_mv)
        if exp_gives_check and not board.gives_check(user_mv):
            return (
                f"{user_tr} rakibe nefes alma şansı veriyor. Burada rakip şahı doğrudan baskı altına alan "
                f"zorlayıcı bir şah hamlesi var — onu ara!"
            )
        if exp_is_cap and not board.is_capture(user_mv):
            return (
                f"{user_tr} en güçlü devam değil; tahtada taktik bir alış fırsatı var. "
                f"Savunmasız veya açmazdaki taşlara dikkatli bak!"
            )
        return (
            f"{user_tr} bu konumda en keskin hamle değil. Tahtaya bir adım geri çekilip "
            f"şahlar, alışlar ve tehditleri sırayla inceleyelim!"
        )

    def get_hint(self, puzzle_id: str, step_index: int, level: int = 1) -> Dict[str, Any]:
        p = self._by_id.get(puzzle_id)
        if not p:
            raise ValueError("Bulmaca bulunamadı.")
        moves = p["moves"]
        if step_index < 1 or step_index >= len(moves) or step_index % 2 != 1:
            raise ValueError("Geçersiz bulmaca adımı.")

        lvl = max(1, min(3, int(level)))
        board = self._board_at_step(p, step_index)
        exp_mv = chess.Move.from_uci(moves[step_index])
        from_sq = chess.square_name(exp_mv.from_square)
        to_sq = chess.square_name(exp_mv.to_square)
        piece = board.piece_at(exp_mv.from_square)
        p_name = PIECE_TR_NAME.get(piece.piece_type, "Taş") if piece else "Taş"
        san = board.san(exp_mv)
        tr_san = san_to_turkish(san)

        primary = self._primary_themes(p.get("themes", []))[0]
        theme_label, theme_tip = THEME_INFO.get(primary, ("Taktik", "En zorlayıcı şah ve alışları hesapla!"))

        if lvl == 1:
            extra = ""
            if board.gives_check(exp_mv):
                extra = " (İpucu: Şah çeken hamlelere öncelik ver.)"
            elif board.is_capture(exp_mv):
                extra = " (İpucu: Bir taş alışıyla başla.)"
            return {
                "level": 1,
                "theme_label": theme_label,
                "text_tr": f"Fikir İpucu ({theme_label}): {theme_tip}{extra}",
                "highlight_from": None,
                "arrow_from": None,
                "arrow_to": None,
            }

        if lvl == 2:
            action_hint = (
                "şah çekerek rakibi zorunlu cevaba it"
                if board.gives_check(exp_mv)
                else "etkili bir alış yap"
                if board.is_capture(exp_mv)
                else "kritik bir tehdit kur"
            )
            return {
                "level": 2,
                "theme_label": theme_label,
                "text_tr": f"Taş İpucu: {from_sq} karesindeki {p_name} taşını kullan — onunla {action_hint}!",
                "highlight_from": from_sq,
                "arrow_from": None,
                "arrow_to": None,
            }

        # Level 3: Show exact move arrow + explanation
        why = (
            "şah çekerek rakibin savunmasını yıkıyor"
            if board.gives_check(exp_mv)
            else "kritik bir materyal kazancı başlatıyor"
            if board.is_capture(exp_mv)
            else "rakibi çaresiz bırakan belirleyici tehdidi kuruyor"
        )
        return {
            "level": 3,
            "theme_label": theme_label,
            "text_tr": f"Hamle İpucu: {tr_san} ({from_sq} → {to_sq}) oyna! Bu hamle {why}.",
            "highlight_from": from_sq,
            "arrow_from": from_sq,
            "arrow_to": to_sq,
        }
