"""Rich, context-aware, non-repetitive Turkish conversational chess commentary engine (5x+ vocabulary).

Transforms robotic single-template stock evaluations into lively, natural spoken Turkish
commentary modeled after real human chess coaches & streamers, while strictly grounding
every positional and tactical observation in verified python-chess board geometry.
"""

from __future__ import annotations

from collections import deque
import random
from typing import Any, Deque, Dict, List, Optional, Tuple

import chess

from tactics import PIECE_TR_NAME, PIECE_VALUES

PIECE_TR_ACC = {
    chess.PAWN: "piyonu",
    chess.KNIGHT: "atı",
    chess.BISHOP: "fili",
    chess.ROOK: "kaleyi",
    chess.QUEEN: "veziri",
    chess.KING: "şahı",
}

PIECE_TR_POSS = {
    chess.PAWN: "piyonunu",
    chess.KNIGHT: "atını",
    chess.BISHOP: "filini",
    chess.ROOK: "kalesini",
    chess.QUEEN: "vezirini",
    chess.KING: "şahını",
}

CENTER_SQUARES = {chess.E4, chess.D4, chess.E5, chess.D5}
EXTENDED_CENTER = {
    chess.C4, chess.C5, chess.F4, chess.F5,
    chess.C3, chess.D3, chess.E3, chess.F3,
    chess.C6, chess.D6, chess.E6, chess.F6,
}


class AntiRepetitionMemory:
    """Tracks recently used templates and sentence openers so commentary never feels repetitive."""

    def __init__(self, template_window: int = 14, opener_window: int = 6):
        self._recent_keys: Deque[str] = deque(maxlen=template_window)
        self._recent_openers: Deque[str] = deque(maxlen=opener_window)

    def pick(self, bucket: str, options: List[str], rng: Optional[random.Random] = None) -> str:
        if not options:
            return ""
        r = rng or random
        # Prefer templates not used recently AND whose opening word wasn't just spoken
        fresh = []
        semi_fresh = []
        for idx, text in enumerate(options):
            key = f"{bucket}:{idx}"
            opener = (text.strip().split(" ", 1)[0] if text.strip() else "").strip(",.!?:;").lower()
            if key not in self._recent_keys and opener not in self._recent_openers:
                fresh.append((key, opener, text))
            elif key not in self._recent_keys:
                semi_fresh.append((key, opener, text))

        pool = fresh or semi_fresh or [
            (f"{bucket}:{i}", (t.strip().split(" ", 1)[0] if t.strip() else "").lower(), t)
            for i, t in enumerate(options)
        ]
        key, opener, chosen = r.choice(pool)
        self._recent_keys.append(key)
        if opener:
            self._recent_openers.append(opener)
        return chosen


# Shared rolling memory for stateless live endpoints (VS Arena & Puzzles)
_LIVE_MEMORY = AntiRepetitionMemory(template_window=18, opener_window=7)


def _game_phase(board: chess.Board, ply: int) -> str:
    pieces = len(board.piece_map())
    has_queens = bool(board.pieces(chess.QUEEN, chess.WHITE) or board.pieces(chess.QUEEN, chess.BLACK))
    if ply <= 14 and pieces >= 26:
        return "opening"
    if pieces <= 12 or (not has_queens and pieces <= 16):
        return "endgame"
    return "middlegame"


def _is_passed_pawn(board: chess.Board, sq: int, color: chess.Color) -> bool:
    p = board.piece_at(sq)
    if p is None or p.piece_type != chess.PAWN or p.color != color:
        return False
    f = chess.square_file(sq)
    r = chess.square_rank(sq)
    opp = not color
    ranks_ahead = range(r + 1, 7) if color == chess.WHITE else range(r - 1, 0, -1)
    for df in (-1, 0, 1):
        nf = f + df
        if 0 <= nf <= 7:
            for nr in ranks_ahead:
                ep = board.piece_at(chess.square(nf, nr))
                if ep and ep.color == opp and ep.piece_type == chess.PAWN:
                    return False
    return True


def _is_open_or_semi_open_file(board: chess.Board, file_idx: int, color: chess.Color) -> str:
    my_pawns = 0
    opp_pawns = 0
    for r in range(1, 7):
        p = board.piece_at(chess.square(file_idx, r))
        if p and p.piece_type == chess.PAWN:
            if p.color == color:
                my_pawns += 1
            else:
                opp_pawns += 1
    if my_pawns == 0 and opp_pawns == 0:
        return "open"
    if my_pawns == 0 and opp_pawns > 0:
        return "semi_open"
    return "closed"


def _extract_positional_hook(
    board_before: chess.Board,
    board_after: chess.Board,
    move: chess.Move,
    cls_key: str,
    ply: int,
    mem: AntiRepetitionMemory,
    rng: random.Random,
) -> str:
    """Detect concrete positional chess meaning of the move and express it in conversational Turkish."""
    mover = board_before.turn
    opp = not mover
    piece = board_before.piece_at(move.from_square)
    captured = board_before.piece_at(move.to_square)
    to_sq = chess.square_name(move.to_square)
    to_f = chess.square_file(move.to_square)
    to_r = chess.square_rank(move.to_square)
    from_r = chess.square_rank(move.from_square)
    phase = _game_phase(board_after, ply)

    if piece is None:
        return ""

    is_good_side = cls_key in ("brilliant", "great", "best", "excellent", "good", "book")

    # 1. Castling
    if board_before.is_castling(move) and is_good_side:
        side = "Kısa rok" if board_before.is_kingside_castling(move) else "Uzun rok"
        return mem.pick("hook_castle", [
            f"{side} ile şahı güvenli limana çekip kaleyi oyuna bağladı.",
            f"{side} geldi; şah artık güvende, kaleler de bağlantıya hazırlanıyor.",
            f"{side} zamanlaması tam yerinde, şah güvenliği sağlandı.",
            f"Şahını {side.lower()} ile koruma altına alırken kaleyi de merkeze yaklaştırdı.",
            f"{side} yaparak hem savunmayı sağlama aldı hem de orta oyun için zemin hazırladı.",
        ], rng)

    # 2. Promotion
    if move.promotion:
        p_name = PIECE_TR_NAME.get(move.promotion, "Vezir")
        return mem.pick("hook_promo", [
            f"Piyon son yataya ulaştı ve tahtaya yepyeni bir {p_name} indi!",
            f"Terfi geldi! {to_sq} karesinde {p_name} çıkmasıyla oyunun dengesi tamamen değişiyor.",
            f"Geçer piyon görevini kusursuz tamamladı, {to_sq} karesinden {p_name} tahtaya girdi.",
        ], rng)

    # 3. Queen trade
    if captured and captured.piece_type == chess.QUEEN and piece.piece_type == chess.QUEEN and is_good_side:
        return mem.pick("hook_qtrade", [
            "Vezirler tahtadan indi; artık sade ve teknik bir oyunsonu mücadelesine geçiliyor.",
            "Vezir değişimiyle tahtadaki tansiyon düştü, konumun yapısal detayları öne çıkacak.",
            "Vezirleri keserek pozisyonu sadeleştirdi, şimdi taş aktivitesi belirleyici olacak.",
            "Vezirlerin değişilmesiyle birlikte oyun çok daha kontrollü bir rotaya girdi.",
        ], rng)

    # 4. Rook to 7th/2nd rank
    seventh = 6 if mover == chess.WHITE else 1
    if piece.piece_type == chess.ROOK and to_r == seventh and is_good_side:
        return mem.pick("hook_7th", [
            f"Kale {to_sq} karesinden yedinci yataya daldı; rakip piyonlar ve şah büyük baskı altında.",
            f"Yedinci yataya inen kale satrançta altın değerindedir, rakibi iyice sıkıştırıyor.",
            f"Kale {to_sq} karesine yerleşerek rakip kampın tam kalbine baskı kurmaya başladı.",
        ], rng)

    # 5. Rook to open / semi-open file
    if piece.piece_type == chess.ROOK and not captured and is_good_side:
        ftype = _is_open_or_semi_open_file(board_after, to_f, mover)
        if ftype == "open":
            return mem.pick("hook_openfile", [
                f"Kale açık dikeye ({to_sq}) geldi, hattın kontrolü ele alınıyor.",
                f"Açık hattı kaleyle tutmak her zaman doğru plandır; {to_sq} çok aktif bir kare.",
                f"Kaleyi açık dikeye yerleştirerek tahtadaki baskıyı gözle görülür biçimde artırdı.",
            ], rng)
        if ftype == "semi_open":
            return mem.pick("hook_semiopen", [
                f"Kale yarı açık dikeyden ({to_sq}) rakip piyon yapısına baskı başlatıyor.",
                f"Yarı açık hattı kaleyle değerlendirip rakip kampa uzun vadeli baskı kurdu.",
            ], rng)

    # 6. Passed pawn push in middlegame/endgame
    if piece.piece_type == chess.PAWN and phase in ("middlegame", "endgame") and is_good_side:
        if _is_passed_pawn(board_after, move.to_square, mover):
            return mem.pick("hook_passer", [
                f"Geçer piyon {to_sq} karesine doğru kararlı adımlarla ilerliyor, rakip bunu durdurmakta zorlanacak.",
                f"Şu geçer piyonun gücüne bak, {to_sq} sürüşüyle rakibin taşlarını savunmaya kilitledi.",
                f"Geçer piyonu ileri itmek tam da bu konumun ruhuna uygun bir plan.",
            ], rng)

    # 7. Center pawn break / control
    if piece.piece_type == chess.PAWN and move.to_square in CENTER_SQUARES and is_good_side:
        return mem.pick("hook_center", [
            f"Merkeze {to_sq} piyonuyla sağlam bir temel atıldı.",
            f"Merkezdeki alan mücadelesinde {to_sq} sürüşüyle söz sahibi olmaya çalışıyor.",
            f"Merkezi piyonla tutarak diğer taşların çıkış yollarını açtı.",
            f"Tam merkezin ortasına yerleşen {to_sq} piyonu taşlara nefes aldırıyor.",
        ], rng)

    # 8. Opening minor piece development
    back_rank = 0 if mover == chess.WHITE else 7
    if phase == "opening" and piece.piece_type in (chess.KNIGHT, chess.BISHOP) and from_r == back_rank and is_good_side:
        p_tr = PIECE_TR_NAME[piece.piece_type]
        return mem.pick("hook_dev", [
            f"{p_tr} arka sıradan çıkıp {to_sq} karesinde aktif görev aldı.",
            f"Gelişim hiç aksamıyor; {p_tr.lower()} {to_sq} karesine gelerek merkeze göz dikti.",
            f"{p_tr} taşını vakit kaybetmeden {to_sq} karesine çıkararak sağlıklı gelişim sağladı.",
            f"Temiz bir gelişim hamlesi, {to_sq} karesindeki {p_tr.lower()} tahtayı güzel kesiyor.",
            f"Taşları hızlıca oyuna sokmak şart; {p_tr.lower()} {to_sq} karesinde gayet verimli duruyor.",
        ], rng)

    # 9. Endgame king activation
    if phase == "endgame" and piece.piece_type == chess.KING and not captured and is_good_side:
        return mem.pick("hook_king_end", [
            f"Oyunsonunda şah artık aktif bir savaşçıdır; {to_sq} karesine doğru güzel yaklaşıyor.",
            f"Şahı oyuna sokmak oyunsonunun altın kuralıdır, {to_sq} hamlesiyle merkezde güç kazanıyor.",
            f"Şah {to_sq} karesine adım atarak piyonlara destek vermeye hazırlanıyor.",
        ], rng)

    # 10. Clean piece capture
    if captured and is_good_side and captured.piece_type != chess.PAWN:
        cap_acc = PIECE_TR_POSS.get(captured.piece_type, "taşını")
        return mem.pick("hook_cap", [
            f"Rakibin {cap_acc} {to_sq} karesinde temiz bir şekilde ortadan kaldırdı.",
            f"{to_sq} karesindeki alışla rakibin aktif {PIECE_TR_NAME[captured.piece_type].lower()} taşını tahtadan sildi.",
            f"Hiç tereddüt etmeden {to_sq} karesindeki {cap_acc} aldı.",
        ], rng)

    # 11. Check pressure
    if board_after.is_check() and is_good_side:
        return mem.pick("hook_check", [
            "Şah çekerek rakibi zorunlu bir yanıta itiyor ve inisiyatifi elinde tutuyor.",
            "Bu şah hamlesiyle tempo kazanıyor, rakip savunmaya çekilmek zorunda.",
            "Rakip şahı rahatsız ederek hem zaman hem alan kazanıyor.",
        ], rng)

    # 12. Knight/Bishop entering central outpost
    if piece.piece_type in (chess.KNIGHT, chess.BISHOP) and move.to_square in EXTENDED_CENTER and is_good_side and phase == "middlegame":
        p_tr = PIECE_TR_NAME[piece.piece_type]
        return mem.pick("hook_outpost", [
            f"{p_tr} {to_sq} karesinde çok etkili bir karakol kurdu.",
            f"{to_sq} karesine yerleşen {p_tr.lower()} tahtanın her iki kanadını birden kontrol ediyor.",
            f"{p_tr} artık {to_sq} karesinden çok daha tehlikeli bakıyor.",
        ], rng)

    return ""


def _describe_momentum(
    cls_key: str,
    win_before: float,
    win_after: float,
    opp_just_erred: bool,
    mem: AntiRepetitionMemory,
    rng: random.Random,
) -> str:
    """Add human narrative about game momentum (comeback, punishing opponent error, throwing a win, etc.)."""
    if cls_key in ("brilliant", "great", "best") and opp_just_erred and win_after >= 58.0:
        return mem.pick("mom_punish", [
            "Rakibin az önceki hatasını hiç affetmedi, anında cezayı kesti!",
            "Rakip kapıyı araladı, o da fırsatı görür görmez içeri daldı.",
            "Böyle hatalar karşısında beklemeye gelmez, anında cezalandırdı.",
            "Rakibin boşluğunu saniyesinde yakalayıp üstünlüğü kaptı.",
        ], rng)

    if cls_key in ("brilliant", "great", "best") and win_before <= 36.0 and win_after >= 44.0:
        return mem.pick("mom_comeback", [
            "Zor bir konumdan harika bir dirençle yeniden maça tutunuyor.",
            "Gerideyken pes etmeyip oyunu tekrar dengeye çekmeyi başardı.",
            "İşte böyle savunulur! Kayıp görünen pozisyonda nefes aldı.",
        ], rng)

    if cls_key in ("blunder", "mistake", "miss") and win_before >= 74.0 and win_after <= 56.0:
        return mem.pick("mom_throw", [
            "Avucunun içindeki kazanç konumu bir anda elinden kayıp gitti.",
            "Maçı neredeyse koparmışken rakibe tekrar umut verdi.",
            "Bu kadar öndeyken gelen bu kayıp, tüm emeği riske attı.",
            "Kazanç pozisyonu elden kaçırdı, oyun bir anda yeniden açıldı.",
        ], rng)

    if cls_key in ("blunder", "mistake") and opp_just_erred:
        return mem.pick("mom_chaos", [
            "İki tarafın da üst üste hata yaptığı oldukça kaotik bir an yaşanıyor.",
            "Rakibin hatasına ne yazık ki hemen karşılık bir hatayla cevap geldi.",
            "Tahtada sinirler gerilmiş durumda, karşılıklı fırsatlar havada uçuşuyor.",
        ], rng)

    return ""


# =============================================================================
# 5x+ MASSIVE NATURAL SPOKEN TURKISH COMMENTARY BANKS
# =============================================================================

_CHECKMATE_TEMPLATES = [
    "Ve şah mat! {mv} ile rakip şahın hiçbir kaçış karesi kalmadı, harika bir bitiriş!",
    "Şah mat geldi! {mv} hamlesiyle noktayı koydu ve maçı tertemiz kapattı.",
    "İşte bu! {mv} ile rakip şah tamamen kilitlendi, alkışlanacak bir mat!",
    "Bitti! {mv} hamlesi şah matı getiriyor, rakibin yapabileceği hiçbir şey kalmadı.",
    "Muhteşem bir final! {mv} ile taşların uyumu şah matla taçlandı.",
    "Klas bir kapanış! {mv} geldi ve şah mat, tebrikler!",
]

_BOOK_TEMPLATES = [
    "{mv} ile açılış teorisini birebir takip ediyor.",
    "Burada {mv} klasik ve güvenilir bir açılış tercihi.",
    "Teoriden hiç şaşmıyor, {mv} gayet bilindik ve sağlam bir devam.",
    "{mv} kitap hamlesi; büyükustaların da sıkça başvurduğu bir düzen.",
    "Açılış hazırlığı gayet iyi görünüyor, {mv} doğrudan ana varyanttan.",
    "{mv} ile taşlarını bilinen en sağlıklı açılış şemasına oturtuyor.",
    "Burada sürpriz yok, {mv} açılışın en temel ve prensipli hamlelerinden biri.",
    "Standart teori devam ediyor; {mv} konumun dengesini rahatça koruyor.",
    "{mv} hamlesiyle açılışta sağlam adımlarla ilerliyor.",
    "Teorik olarak kanıtlanmış bir yol: {mv} temiz bir açılış seçimi.",
    "Açılış repertuvarına hakim olduğu belli, {mv} hiç düşünmeden gelen doğru kurulum.",
    "{mv} ile bilinen teorik hattın içinde kalıp orta oyuna hazırlanıyor.",
]

_ALLOWED_MATE_TEMPLATES = [
    "Eyvah, çok tehlikeli bir dalgınlık! {mv} sonrası rakibe {m_num} hamlede zorunlu mat kapısı açıldı. Burada {best} ile savunma yapmak şarttı.",
    "Ah be, bu hamle çok pahalıya patlıyor! {mv} rakibe {m_num} hamlede mat fırsatı verdi, acilen {best} oynanmalıydı.",
    "Kritik bir mat körlüğü oldu! {mv} ile şah savunması düştü ve rakibin {m_num} hamlede matı var. Tek kurtuluş {best} idi.",
    "Aman dikkat! {mv} sonrası tahtada {m_num} hamlede mat ağı oluştu. Şahı korumak için {best} gerekiyordu.",
    "Ne yazık ki {mv} doğrudan mat ağına yürüdü; rakip {m_num} hamlede bitirebiliyor. Bunun yerine {best} hayatta tutardı.",
    "Çok ağır bir hata geldi: {mv} rakibe {m_num} hamlede mat şansı tanıdı, doğru savunma {best} hamlesiydi.",
]

_MISSED_MATE_TEMPLATES = [
    "Ah, altın değerinde bir mat fırsatı kaçtı! {best} ile {m_before} hamlede zorunlu mat vardı, ama {mv} oynandı.",
    "Tahtada {m_before} hamlede bitirici mat duruyordu! {best} ile fişi çekmek yerine {mv} tercih edildi.",
    "Vay be, {best} hamlesini görseydi {m_before} hamlede şah mat olacaktı; {mv} ile rakibe nefes aldırdı.",
    "Büyük bir bitiriş kaçırıldı! Burada {best} doğrudan {m_before} hamlede mata gidiyordu.",
    "Rakip şah aslında avucunun içindeydi: {best} ile {m_before} hamlede kesin mat vardı, {mv} işi uzattı.",
    "Tam maçı bitirecek an gelmişti ama {best} ile {m_before} hamlede mat gözden kaçtı.",
]

_BRILLIANT_TEMPLATES = [
    "Valla helal olsun! {mv} tam anlamıyla tahtayı yakan parlak bir feda, büyükusta seviyesinde bir fikir!",
    "Yok artık! {mv} hamlesinin güzelliğine bak, müthiş bir taktik feda ile konumu paramparça ediyor!",
    "Şapka çıkarılır! {mv} ilk bakışta imkansız gibi duruyor ama hesaplayınca rakibi tamamen çaresiz bırakıyor!",
    "İşte satrancın sanatı bu! {mv} cesur ve dahiyane bir feda, rakip bu darbeye kolay kolay dayanamaz.",
    "Böyle hamleler maç kazandırır! {mv} ile olağanüstü bir taktik vizyon sergiledi.",
    "Harika bir parlak hamle! {mv} feda gibi görünüyor ama arkasındaki devam yolu rakibi tamamen yıkıyor.",
    "İnanılmaz bir sezgi! {mv} ile herkesin göremeyeceği o muhteşem taktik vuruşu yakaladı.",
    "Alkış! {mv} hamlesi sadece güçlü değil, estetik olarak da büyüleyici bir taktik feda!",
]

_GREAT_DEFENSE_TEMPLATES = [
    "İnanılmaz bir soğukkanlılık! Bu ateş hattında oyunda kalmayı sağlayan tek hamle {mv} idi ve onu buldu.",
    "Baskı altındayken böyle bir hamle bulmak kolay değil; {mv} tahtadaki tek geçerli savunma yoluydu!",
    "Helal olsun, iğne deliğinden geçti! {mv} dışındaki her şey kayba gidiyordu, harika savunma!",
    "Tam uçurumun kenarındayken {mv} ile kendini kurtardı, gerçekten çok keskin bir hesap.",
    "Bu pozisyonda tek bir çıkış kapısı vardı ve {mv} ile tam oradan sıyrılmayı başardı!",
    "Büyük direnç! Rakip sıkıştırırken {mv} tek kurtarıcı hamle olarak parlıyor.",
]

_GREAT_ATTACK_TEMPLATES = [
    "İşte bu! Kritik anda masadaki tek kazanan devam olan {mv} hamlesini şıp diye gördü!",
    "Çok keskin bir görüş! {mv} bu konumda farkı yaratan yegane hamleydi, harika yakaladı.",
    "Büyükusta gibi hesapladı! {mv} dışındaki hamleler avantajı eritiyordu, tam on ikiden vurdu.",
    "Bravo! Tahtadaki en kritik dönüm noktasında {mv} ile rakibe hiç nefes aldırmadı.",
    "Müthiş bir zamanlama! {mv} rakibin tüm planlarını bozan tek keskin devam yoluydu.",
    "Şahane bir hamle buldu! {mv} ile konumun tüm potansiyelini bir anda ortaya çıkardı.",
    "Tam isabet! Karmaşık pozisyonda tereddüt etmeden tek doğru yol olan {mv} hamlesine gitti.",
]

_BEST_TEMPLATES = [
    "Tertemiz bir hamle! {mv} bu konumda motorun da bir numaralı tercihi.",
    "Harika oynadı, {mv} pozisyonun tam olarak istediği en güçlü devam.",
    "Çok isabetli! {mv} ile taşların uyumunu en üst seviyeye taşıyor.",
    "Nokta atışı! {mv} hamlesi konumun tüm gereksinimlerini eksiksiz karşılıyor.",
    "Süper seçim, {mv} rakibe hiçbir karşı şans vermeyen en sağlam yol.",
    "Gayet bilinçli ve güçlü: {mv} tahtadaki en verimli hamle.",
    "İşte böyle oynanır! {mv} ile tam olması gereken planı uyguluyor.",
    "Çok olgun bir satranç; {mv} hem sade hem de en etkili devam yolu.",
    "Şu hamlenin temizliğine bak, {mv} pozisyonun hakkını sonuna kadar veriyor.",
    "Motor gibi hesaplıyor! {mv} bu anda oynanabilecek en keskin hamle.",
    "Doğru plan, doğru uygulama: {mv} ile konumda kontrolü elinde tutuyor.",
    "Hiç hata yapmıyor, {mv} ile tahtadaki dengeyi kendi lehine güzel yönetiyor.",
    "Çok sağlam! {mv} taş koordinasyonunu kusursuz biçimde destekliyor.",
    "Bak burada acele etmedi ve en doğru karar olan {mv} hamlesini seçti.",
    "Taktik olarak da konumsal olarak da {mv} tam isabet.",
    "Güçlü bir devam! {mv} ile oyunun ritmini tamamen kendisi belirliyor.",
]

_EXCELLENT_TEMPLATES = [
    "Gayet kaliteli bir hamle; {mv} konumun bütün gücünü koruyor.",
    "Çok sağlam oynuyor, {mv} ile pozisyon hiç aksamadan ilerliyor.",
    "Oldukça temiz bir tercih, {mv} pratikte fazlasıyla güçlü ve rahat.",
    "Güzel bir devam! {mv} taşları uyumlu tutmaya devam ediyor.",
    "Hiç fena değil, hatta çok isabetli: {mv} ile konum oldukça diri kalıyor.",
    "Sakin ve mantıklı bir karar, {mv} pozisyonun dengesini başarıyla sürdürüyor.",
    "İyi düşünülmüş bir hamle, {mv} ile rakibe kolay hedef vermiyor.",
    "Pratik açıdan harika bir seçim, {mv} tahtadaki baskıyı canlı tutuyor.",
    "Aklı başında ve tutarlı bir oyun: {mv} konumun yapısını bozmadan geliştiriyor.",
    "Çok dengeli bir tercih, {mv} ile oyunun kontrolü rahatça korunuyor.",
    "Temiz satranç izliyoruz, {mv} pozisyonun akışına çok güzel oturuyor.",
    "Makul ve etkili bir hamle; {mv} ile planından hiç sapmıyor.",
]

_GOOD_TEMPLATES = [
    "Fena değil, {mv} oynanabilir bir hamle; gerçi {best} bir tık daha keskin olurdu.",
    "{mv} makul bir tercih ama burada {best} ile biraz daha fazla baskı kurulabilirdi.",
    "Sağlam ve güvenli bir hamle; alternatif olarak {best} pozisyonu daha canlı tutardı.",
    "Kötü değil, {mv} oyunu dengede tutuyor. Yine de {best} seçeneğine göz kırpmakta fayda vardı.",
    "{mv} ile temkinli ilerliyor, oysa {best} bir parça daha iddialı bir devamdı.",
    "İdare eder, pozisyonu bozmuyor; sadece {best} ile hafif bir tempo kazanabilirdi.",
    "Kabul edilebilir bir karar: {mv} rahat oynanır, ancak {best} biraz daha hassas bir fikirdi.",
    "{mv} iş görür bir hamle, yine de bir adım derine inince {best} daha aktif duruyor.",
    "Temkinli bir yol seçti; {mv} sağlam olsa da {best} biraz daha inisiyatif verirdi.",
    "Pozisyonu koruyan normal bir hamle, fakat {best} ile taşlar daha verimli çalışırdı.",
    "{mv} oyunu sakin tutuyor, biraz daha keskin oynamak isteseydi {best} öne çıkardı.",
    "Zararsız bir devam yolu; {best} ile ufak bir konumsal artı yakalanabilirdi.",
]

_INACCURACY_TEMPLATES = [
    "Burada ufak bir kusur geldi; {mv} yerine {best} oynasaydı konum çok daha rahat olacaktı.",
    "Hafif bir dikkatsizlik oldu, {mv} biraz pasif kaçıyor. {best} daha enerjik bir fikirdi.",
    "Acelesi yoktu ama {mv} bir miktar tempo kaybettirdi; {best} çok daha isabetli duruyordu.",
    "Küçük bir pürüz: {mv} rakibe nefes alma şansı verdi, burada {best} daha sıkı tutardı.",
    "{mv} tam oturmuyor gibi; pozisyonun inceliğine baktığımızda {best} daha doğal bir hamleydi.",
    "Ufak bir hassasiyet kaybı yaşandı. {mv} yerine {best} ile girişim elinde kalırdı.",
    "Çok büyük bir felaket değil ama {mv} rakibin işini biraz kolaylaştırdı; {best} daha keskinmiş.",
    "Tahtaya biraz daha dikkatli bakınca {mv} hafif erken kalmış, önce {best} gelmeliydi.",
    "İnce bir detay kaçtı: {mv} yerine {best} oynansa taşların uyumu çok daha iyi olurdu.",
    "Bir tık erken veya yumuşak bir tercih oldu {mv}; {best} ile baskıyı sürdürmek daha iyiydi.",
    "Küçük bir sapma geldi; {best} varken {mv} konumun biraz gerilmesini sağladı.",
    "Burada {mv} ile az da olsa ivme düştü, {best} hamlesi daha canlı bir pozisyon veriyordu.",
]

_MISS_TEMPLATES = [
    "Ah be, çok büyük bir fırsat kaçtı! Rakibin açığını yakalayan {best} hamlesi tahtada duruyordu ama {mv} oynandı.",
    "Gözden kaçan altın bir an! {best} ile oyuna ağırlığını koyabilirdi, {mv} rakibi ipten aldı.",
    "Dur bir dakika, burada {best} ile rakibi çok fena yakalayabilirdi! {mv} ile o şans elden uçtu.",
    "Vay, ne fırsat kaçtı be! {best} doğrudan belirleyici üstünlük getiriyordu ama {mv} seçildi.",
    "Rakip tam kapıyı aralamıştı: {best} ile cezayı kesmek yerine {mv} oynayınca rakip derin bir nefes aldı.",
    "Büyük bir taktik şans masada kaldı! {best} hamlesini fark etseydi maçın seyri bambaşka olacaktı.",
    "Tam vurucu darbeyi indirecekken {best} görülmedi ve {mv} ile tansiyon düştü.",
    "İşte maçın kırılma anlarından biri: {best} ile üstünlüğü perçinleme fırsatı kaçırıldı.",
    "Ah, şu {best} hamlesini bir görseydi! {mv} oynayınca rakibe yeniden oyuna dönme şansı doğdu.",
    "Çok keskin bir kazanç yolu olan {best} atlandı; {mv} çok daha yumuşak kaldı.",
]

_MISTAKE_TEMPLATES = [
    "Ah, burada ciddi bir hata geldi! {mv} konumu zorlaştırıyor, doğrusu {best} olmalıydı.",
    "Dikkat! {mv} hamlesi dengeleri bozdu ve rakibe güzel bir şans verdi; {best} çok daha sağlamdı.",
    "Eyvah, {mv} beklenen etkiyi vermedi, aksine pozisyonda gedik açtı. Burada {best} şarttı.",
    "Bu hamle can yakabilir: {mv} sonrası rakip inisiyatifi ele alıyor, {best} ile tutunmak lazımdı.",
    "Burada bir hesap hatası var gibi; {mv} yerine {best} oynansaydı pozisyon sapasağlam kalacaktı.",
    "Zorlu bir hata! {mv} ile taşların koordinasyonu zayıfladı, oysa {best} her şeyi kontrol altında tutuyordu.",
    "Tam da dengeli giderken {mv} oyunu yokuşa sürdü; {best} çok daha sağlıklı bir plandı.",
    "Rakibe gereksiz bir hediye oldu bu: {mv} yerine {best} oynansa hiç sorun çıkmayacaktı.",
    "Burada biraz acele karar verilmiş, {mv} konumu ciddi biçimde zedeliyor. {best} daha doğruydu.",
    "Maçın ibresi {mv} ile kaymaya başladı; pozisyonu ayakta tutan hamle {best} idi.",
    "Kritik bir yanlış adım! {mv} sonrası savunma yükü ağırlaştı, {best} tercih edilmeliydi.",
    "Üzücü bir hata oldu; {mv} rakibin taşlarına hayat verdi, oysa {best} baskıyı tamamen kesiyordu.",
]

_BLUNDER_TEMPLATES = [
    "Eyvah eyvah! {mv} çok ağır bir hata oldu, pozisyon bir anda tepetaklak oluyor! Bunun yerine {best} oynanmalıydı.",
    "Ah be, tam da güzel giderken {mv} ile çok büyük bir hata geldi! Burada mutlaka {best} gerekiyordu.",
    "Aman Allahım, {mv} maalesef maçı tehlikeye atan dev bir hata! Rakibe büyük bir kapı açıldı, doğrusu {best} idi.",
    "Büyük bir dalgınlık anı! {mv} konumu tamamen sarsıyor; nefes alabilmek için {best} oynanmalıydı.",
    "İşte satrancın acımasız yüzü: tek bir {mv} hamlesi tüm tabloyu değiştirdi, doğru devam {best} olacaktı.",
    "Çok pahalıya patlayacak bir hata! {mv} ile rakibin eline altın tepside fırsat sunuldu, {best} şarttı.",
    "Dur bir saniye, {mv} tahtada çok ciddi bir boşluk bıraktı! Bu anı atlatmak için {best} oynanmalıydı.",
    "Maçın kaderini sarsan bir hata geldi: {mv} sonrası işler çok zorlaşıyor, doğrusu {best} idi.",
    "Ne yazık ki {mv} ağır bir taktik körlük oldu; burada sakin kalıp {best} oynamak oyunu kurtarırdı.",
    "Eyvah, bu hamle hiç olmadı! {mv} rakibe çok büyük bir avantaj hediye etti, doğrusu {best} hamlesiydi.",
    "Tahtadaki tüm denge {mv} ile bozuldu; burada en acil ve doğru çözüm {best} idi.",
    "Çok kritik bir kayıp! {mv} yerine {best} oynansaydı oyun bambaşka bir hikaye yazabilirdi.",
]


def build_rich_move_comment(
    *,
    board_before: chess.Board,
    move: chess.Move,
    played_san: str,
    played_tr_san: str,
    best_san: str,
    best_tr_san: str,
    cls_key: str,
    win_before: float,
    win_after: float,
    ev_b: str,
    ev_a: str,
    ply: int,
    is_checkmate: bool = False,
    allowed_mate: bool = False,
    missed_mate: bool = False,
    mate_before: Optional[int] = None,
    mate_after: Optional[int] = None,
    opp_just_erred: bool = False,
    tactic_details: Optional[List[str]] = None,
    memory: Optional[AntiRepetitionMemory] = None,
    seed_hint: Optional[int] = None,
) -> str:
    """Build a lively, non-repetitive, board-grounded Turkish commentary string for any analyzed move."""
    mem = memory or _LIVE_MEMORY
    # Deterministic-yet-varied RNG per move when analyzing a game (or live random)
    rng = random.Random(seed_hint) if seed_hint is not None else random.Random()

    board_after = board_before.copy()
    board_after.push(move)

    mv_disp = played_san
    best_disp = best_san

    if is_checkmate:
        core = mem.pick("checkmate", _CHECKMATE_TEMPLATES, rng).format(mv=mv_disp)
    elif cls_key == "book":
        core = mem.pick("book", _BOOK_TEMPLATES, rng).format(mv=mv_disp)
    elif allowed_mate:
        m_num = abs(mate_after) if mate_after else 1
        core = mem.pick("allowed_mate", _ALLOWED_MATE_TEMPLATES, rng).format(
            mv=mv_disp, m_num=m_num, best=best_disp
        )
    elif missed_mate:
        m_bef = abs(mate_before) if mate_before else 1
        core = mem.pick("missed_mate", _MISSED_MATE_TEMPLATES, rng).format(
            mv=mv_disp, m_before=m_bef, best=best_disp
        )
    elif cls_key == "brilliant":
        core = mem.pick("brilliant", _BRILLIANT_TEMPLATES, rng).format(mv=mv_disp)
    elif cls_key == "great":
        if win_after < 42.0:
            core = mem.pick("great_def", _GREAT_DEFENSE_TEMPLATES, rng).format(mv=mv_disp)
        else:
            core = mem.pick("great_atk", _GREAT_ATTACK_TEMPLATES, rng).format(mv=mv_disp)
    elif cls_key == "best":
        core = mem.pick("best", _BEST_TEMPLATES, rng).format(mv=mv_disp, ev_a=ev_a)
    elif cls_key == "excellent":
        core = mem.pick("excellent", _EXCELLENT_TEMPLATES, rng).format(mv=mv_disp, ev_a=ev_a)
    elif cls_key == "good":
        core = mem.pick("good", _GOOD_TEMPLATES, rng).format(mv=mv_disp, best=best_disp, ev_a=ev_a)
    elif cls_key == "inaccuracy":
        core = mem.pick("inaccuracy", _INACCURACY_TEMPLATES, rng).format(
            mv=mv_disp, best=best_disp, ev_b=ev_b, ev_a=ev_a
        )
    elif cls_key == "miss":
        core = mem.pick("miss", _MISS_TEMPLATES, rng).format(
            mv=mv_disp, best=best_disp, ev_b=ev_b, ev_a=ev_a
        )
    elif cls_key == "mistake":
        core = mem.pick("mistake", _MISTAKE_TEMPLATES, rng).format(
            mv=mv_disp, best=best_disp, ev_b=ev_b, ev_a=ev_a
        )
    else:
        core = mem.pick("blunder", _BLUNDER_TEMPLATES, rng).format(
            mv=mv_disp, best=best_disp, ev_b=ev_b, ev_a=ev_a
        )

    extras: List[str] = []

    # 1. Board-verified tactical details (highest informational value!)
    if cls_key != "book" and tactic_details:
        extras.extend(tactic_details[:2])

    # 2. If no tactical detail took the second slot, add natural momentum OR positional chess insight!
    if len(extras) == 0 and not is_checkmate:
        mom = _describe_momentum(cls_key, win_before, win_after, opp_just_erred, mem, rng)
        if mom:
            extras.append(mom)
        else:
            hook = _extract_positional_hook(board_before, board_after, move, cls_key, ply, mem, rng)
            if hook:
                extras.append(hook)

    if extras:
        return core + " " + " ".join(extras)
    return core


# =============================================================================
# VS ARENA BOT & OPENING COMMENTARY (5x+ VARIETY)
# =============================================================================

def build_rich_bot_move_comment(
    board_after: chess.Board,
    move: chess.Move,
    san: str,
    opp: Dict[str, Any],
    is_cap: bool,
    cap_piece: Optional[chess.Piece],
    is_castle: bool,
    opening: Optional[Dict[str, str]],
) -> str:
    """Natural, varied Turkish live callout for opponent's move in VS Arena."""
    mem = _LIVE_MEMORY
    rng = random.Random()
    name = opp.get("name", "Rakip")
    to_sq = chess.square_name(move.to_square)
    moved_piece = board_after.piece_at(move.to_square)
    p_name = PIECE_TR_NAME.get(moved_piece.piece_type, "Taş") if moved_piece else "Taş"

    if board_after.is_checkmate():
        return mem.pick("bot_mate", [
            f"{name} {san} ile şah mat yaptı; iyi mücadeleydi, hemen rövanş alabilirsin!",
            f"Maalesef {name} {san} hamlesiyle şah matı buldu. Analiz edip bir sonraki maçta intikamını al!",
            f"{name} {san} ile bitirişi yaptı ve şah mat oldu.",
        ], rng)

    if board_after.is_check():
        return mem.pick("bot_check", [
            f"Dikkat! {name} {san} ile şah çekti, hemen şahını güvenceye alalım.",
            f"Hop! {name} {san} diyerek şahına yüklendi, sakin kalıp en temiz savunmayı seç.",
            f"{name} {san} ile şah çekiyor; kaçış karelerini ve araya kapatma seçeneklerini kontrol et!",
            f"Aman dikkat, {name} {san} ile şah çekti! Baskıdan çıkmak için acele etmeden bak.",
        ], rng)

    if is_castle:
        side = "kısa rok" if chess.square_file(move.to_square) == 6 else "uzun rok"
        return mem.pick("bot_castle", [
            f"{name} {side} yaparak şahını sağlama aldı, şimdi orta oyun planını kurma sırası sende.",
            f"{name} {side} attı ve kalelerini birleştirmeye hazırlanıyor.",
            f"Rakip {side} ile savunmasını tamamladı; bakalım sen hangi kanattan yükleneceksin?",
            f"{name} {side} yaptı, artık tahtada asıl mücadele başlıyor!",
        ], rng)

    if is_cap and cap_piece is not None:
        cap_tr = PIECE_TR_POSS.get(cap_piece.piece_type, "taşını")
        return mem.pick("bot_cap", [
            f"{name} {san} ile {to_sq} karesindeki {cap_tr} aldı — geri alış veya ara hamle var mı kontrol et.",
            f"Taş değişimi geldi: {name} {san} oynayarak {to_sq} karesinden {cap_tr} kopardı.",
            f"{name} {san} ile {cap_tr} temizledi; bakalım buna en keskin cevabın ne olacak?",
            f"Rakip {san} hamlesiyle {to_sq} karesinde alış yaptı.",
        ], rng)

    # Check direct threat to user's piece
    user_color = board_after.turn
    threatened = None
    for sq in board_after.attacks(move.to_square):
        tp = board_after.piece_at(sq)
        if tp and tp.color == user_color and tp.piece_type != chess.PAWN:
            val = PIECE_VALUES[tp.piece_type]
            if threatened is None or val > threatened[0]:
                threatened = (val, PIECE_TR_NAME[tp.piece_type], chess.square_name(sq))

    if threatened and threatened[0] >= 3:
        t_name, t_sq = threatened[1], threatened[2]
        return mem.pick("bot_threat", [
            f"Gözünü dört aç! {name} {san} oynadı ve {t_sq} karesindeki {t_name.lower()} taşına göz dikti.",
            f"Dikkat! {name} {san} ile {t_sq} karesindeki {t_name.lower()} taşını tehdit ediyor, koru ya da kaç!",
            f"{name} {san} diyerek {t_sq} karesindeki {t_name.lower()} taşına baskıyı artırdı, bunu boş bırakma.",
            f"Bak {name} {san} geldi, {t_sq} karesindeki {t_name.lower()} şu an hedefte!",
        ], rng)

    if opening and board_after.fullmove_number <= 5:
        op_name = opening["name"]
        return mem.pick("bot_open", [
            f"{name} {san} ile karşılık verdi, {op_name} düzeninde ilerliyoruz.",
            f"{name} teoriyi takip edip {san} oynadı ({op_name}).",
            f"Açılışta {name} {san} hamlesini seçti, {op_name} tüm hızıyla sürüyor.",
            f"{name} {san} dedi; {op_name} yapısında taşlarını geliştirmeye devam et.",
        ], rng)

    if move.to_square in CENTER_SQUARES or move.to_square in EXTENDED_CENTER:
        return mem.pick("bot_center", [
            f"{name} {san} oynayarak merkezdeki savaşı kızıştırıyor.",
            f"Rakip {san} ile merkez kontrolünü elden bırakmak istemiyor.",
            f"{name} {p_name.lower()} taşını {to_sq} karesine ({san}) sürüp merkezde alan arıyor.",
            f"{name} {san} geldi; merkezdeki gerginlik artıyor, sıradaki hamleni iyi tart.",
        ], rng)

    return mem.pick("bot_gen", [
        f"{name} {p_name.lower()} taşını {to_sq} karesine ({san}) çekti, sıra sende.",
        f"{name} {san} ile konumunu yeniden düzenliyor; şimdi kendi planına odaklan.",
        f"Rakip {san} hamlesiyle devam etti, bakalım buna nasıl karşılık vereceksin?",
        f"{name} {to_sq} karesine ({san}) yerleşti; tahtadaki yeni tehditleri bir süz.",
        f"{name} {san} oynadı — acele etmeden en aktif devamı arayalım.",
    ], rng)


def build_rich_vs_opening_comment(
    board_before: chess.Board,
    move: chess.Move,
    san: str,
    opening: Optional[Dict[str, str]],
) -> str:
    """Varied Turkish commentary for player's book moves in live VS games."""
    mem = _LIVE_MEMORY
    rng = random.Random()
    moved = board_before.piece_at(move.from_square)
    to_sq = chess.square_name(move.to_square)
    op_tag = f" ({opening['name']})" if opening else ""

    if board_before.is_castling(move):
        return mem.pick("vs_book_castle", [
            f"Süper, rok atarak şahını güvene aldın ve kaleni oyuna soktun{op_tag}.",
            f"Tam zamanında rok! Şah güvende, şimdi rahatça merkez planı kurabilirsin{op_tag}.",
            f"Güzel rok hamlesi, savunma sağlamlaştı{op_tag}.",
        ], rng)
    if moved and moved.piece_type == chess.PAWN and move.to_square in CENTER_SQUARES:
        return mem.pick("vs_book_pawn", [
            f"{san} ile merkeze sağlam bir kazık çaktın{op_tag}!",
            f"Merkez mücadelesi için harika bir {san} sürüşü{op_tag}.",
            f"Çok temiz! {san} ile taşlarının önünü açıp merkezde alan kazandın{op_tag}.",
        ], rng)
    if moved and moved.piece_type == chess.KNIGHT:
        return mem.pick("vs_book_knight", [
            f"Atını {to_sq} karesine geliştirerek merkeze güçlü destek verdin{op_tag}.",
            f"Güzel gelişim! {to_sq} karesindeki at hem merkeze hem kanada göz kırpıyor{op_tag}.",
            f"{san} ile atını tam olması gereken doğal karesine çıkardın{op_tag}.",
        ], rng)
    if moved and moved.piece_type == chess.BISHOP:
        return mem.pick("vs_book_bishop", [
            f"Filini aktif bir çapraza ({to_sq}) çıkararak güzel baskı kurdun{op_tag}.",
            f"Çok akıcı gelişim; {to_sq} karesindeki fil tahtayı boydan boya kesiyor{op_tag}.",
            f"{san} ile filini oyuna dahil ettin, taşların hızla uyanıyor{op_tag}.",
        ], rng)
    if board_before.is_capture(move):
        return mem.pick("vs_book_cap", [
            f"{san} ile merkezdeki gerilimi tertemiz çözdün{op_tag}.",
            f"Yerinde bir alış! {san} hamlesiyle pozisyonu rahatlattın{op_tag}.",
        ], rng)
    return mem.pick("vs_book_gen", [
        f"{san} ile açılış ilkelerine sadık, gayet dengeli bir kurulum yaptın{op_tag}.",
        f"Kitap gibi devam ediyorsun, {san} çok oturaklı bir hamle{op_tag}.",
        f"Güzel! {san} ile gelişim planın tıkır tıkır işliyor{op_tag}.",
    ], rng)


# =============================================================================
# PUZZLE COACH VARIED CONVERSATIONAL COMMENTS (5x+ VARIETY)
# =============================================================================

_TR_SAN_PIECE_EXPAND = {
    "K": "Kale ",
    "V": "Vezir ",
    "F": "Fil ",
    "A": "At ",
    "Ş": "Şah ",
}


def _readable_tr_san(tr_san: str) -> str:
    """Expand Turkish SAN (e.g. Kc8 -> 'Kale c8', Kxf2 -> 'Kale çarpı f2') so K never collides with English King."""
    s = (tr_san or "").strip()
    if not s:
        return s
    if s in ("O-O", "0-0"):
        return "kısa rok"
    if s in ("O-O-O", "0-0-0"):
        return "uzun rok"
    prefix = ""
    if s[0] in _TR_SAN_PIECE_EXPAND:
        prefix = _TR_SAN_PIECE_EXPAND[s[0]]
        s = s[1:]
    s = s.replace("x", " çarpı ")
    return f"{prefix}{s}".replace("  ", " ").strip()


def build_rich_puzzle_intro(setup_tr_san: str, side_tr: str, rating: int, player_steps: int) -> str:
    mem = _LIVE_MEMORY
    rng = random.Random()
    setup_tr_san = _readable_tr_san(setup_tr_san)
    step_word = "tek hamlede" if player_steps == 1 else f"{player_steps} hamlede"
    return mem.pick("puz_intro", [
        f"Rakip {setup_tr_san} oynadı! Sıra {side_tr} taşlarda — {step_word} o keskin taktik devamı birlikte yakalayalım.",
        f"Bak şimdi, rakip az önce {setup_tr_san} dedi ve bir açık bıraktı! {side_tr} ile {step_word} cezayı nasıl kesersin?",
        f"Tahtaya dikkatli bakalım: rakip {setup_tr_san} oynadı. Şimdi {side_tr} taşlarla {step_word} en güçlü vuruşu arıyoruz!",
        f"Yeni bulmaca geldi! Rakip {setup_tr_san} hamlesini yaptı — {side_tr} tarafında {step_word} kazanan fikri bulabilir misin?",
        f"Güzel bir taktik test! Rakip {setup_tr_san} ile devam etti; {side_tr} ile {step_word} rakibi şaşkına çevirecek hamleyi bulalım.",
        f"Haydi odaklanalım: rakip {setup_tr_san} oynadı. {side_tr} taşlarla {step_word} en keskin devam yolu sende!",
        f"Rakip {setup_tr_san} oynayarak elini gösterdi! {side_tr} ile {step_word} tahtayı sarsacak hamleyi bul.",
    ], rng)


def build_rich_puzzle_solved(user_tr: str, themes_lbl: str, is_mate: bool) -> str:
    mem = _LIVE_MEMORY
    rng = random.Random()
    user_tr = _readable_tr_san(user_tr)
    if is_mate:
        return mem.pick("puz_mate_win", [
            f"Şah mat! {user_tr} ile bulmacayı kusursuz bitirdin, valla helal olsun!",
            f"İşte bu! {user_tr} geldi ve şah mat — büyükusta gibi bitiriş yaptın!",
            f"Harika gördün! {user_tr} ile mat ağını tertemiz kapattın, alkış!",
            f"Süper! {user_tr} şah mat, rakibe tek bir nefes bile bırakmadın!",
            f"Muhteşem bir mat! {user_tr} ile ({themes_lbl}) temasını tam isabetle çözdün!",
        ], rng)
    return mem.pick("puz_win", [
        f"Harika çözdün! {user_tr} ile ({themes_lbl}) taktiğini nokta atışıyla tamamladın!",
        f"Valla helal olsun! {user_tr} hamlesini şıp diye buldun, {themes_lbl} sende artık refleks olmuş!",
        f"Tam on ikiden! {user_tr} ile bulmacayı tertemiz bitirdin ({themes_lbl}).",
        f"Bravo, çok keskin bir hesap! {user_tr} ile rakibin tüm savunmasını dağıttın.",
        f"Müthiş! {user_tr} bu konumun altın hamlesiydi, {themes_lbl} fikrini kusursuz uyguladın!",
        f"İşte böyle! {user_tr} ile bulmaca çözüldü, sıradakine geçmeye hazırız!",
    ], rng)


def build_rich_puzzle_step(user_tr: str, opp_tr: str, remaining: int) -> str:
    mem = _LIVE_MEMORY
    rng = random.Random()
    user_tr = _readable_tr_san(user_tr)
    opp_tr = _readable_tr_san(opp_tr)
    if remaining == 1:
        return mem.pick("puz_step_last", [
            f"Harika hamle ({user_tr})! Rakip {opp_tr} ile yanıt verdi — şimdi son bitirici darbeyi indir!",
            f"Tam isabet ({user_tr})! Rakip mecbur {opp_tr} oynadı, artık son hamleyle fişi çek!",
            f"Süper gördün ({user_tr})! {opp_tr} cevabı geldi, şimdi noktayı koyma zamanı!",
            f"Çok keskin ({user_tr})! Rakip {opp_tr} ile direnmeye çalışıyor, son hamleyi bul!",
        ], rng)
    return mem.pick("puz_step_mid", [
        f"Doğru yoldasın ({user_tr})! Rakip {opp_tr} oynadı — devamında {remaining} hamle daha var, bozmadan sürdür!",
        f"Güzel başlangıç ({user_tr})! {opp_tr} geldi, şimdi {remaining} hamlelik devamı dikkatle hesapla.",
        f"Tam isabet ({user_tr})! Rakip {opp_tr} ile karşılık verdi, {remaining} adım daha kaldı!",
        f"Çok iyi ({user_tr})! {opp_tr} sonrası baskıyı bırakma, {remaining} hamle daha devam ediyoruz.",
    ], rng)


def build_rich_puzzle_wrong(kind: str, **kw: Any) -> str:
    mem = _LIVE_MEMORY
    rng = random.Random()
    if "user_tr" in kw:
        kw = {**kw, "user_tr": _readable_tr_san(str(kw["user_tr"]))}
    if kind == "right_piece":
        return mem.pick("puz_w_piece", [
            "Çok yaklaştın! {p_name} taşını seçmen doğru fikir ama {user_tr} hedef kare değil. Aynı taşla daha keskin bir kareye bak!",
            "Taş seçimin harika, gerçekten de {p_name} oynayacak ama {user_tr} tam oturmuyor. Aynı taşın gidebileceği diğer karelere göz at!",
            "Yarı yolu geçtin! {p_name} doğru taş, sadece {user_tr} yerine daha zorlayıcı bir hedef kare arıyoruz.",
            "Fikir doğru, {p_name} sahneye çıkacak ama {user_tr} değil! Bu taşla rakibi daha fena sıkıştıran kareyi bul.",
        ], rng).format(**kw)
    if kind == "hang":
        return mem.pick("puz_w_hang", [
            "Dikkat! {user_tr} sonrası {sq} karesindeki {p_lower} savunmasız kalıyor. Acele etmeden tekrar dene, istersen ipucu alabilirsin.",
            "Hop, dur! {user_tr} oynarsan rakip {sq} karesindeki {p_lower} taşını bedavaya kapabilir. Başka bir devam bakalım.",
            "Aman dikkat, {user_tr} ile {sq} karesindeki {p_lower} boşta kaldı! Geri dönüp daha güvenli ve keskin bir yol arayalım.",
        ], rng).format(**kw)
    if kind == "missed_check":
        return mem.pick("puz_w_chk", [
            "{user_tr} rakibe nefes alma şansı veriyor. Burada rakip şahı doğrudan baskı altına alan zorlayıcı bir şah hamlesi var, onu ara!",
            "Biraz yumuşak kaldı: {user_tr} rakibe toparlanma süresi tanıyor. Önce şah çeken zorlayıcı hamlelere bak!",
            "{user_tr} yerine rakip şahı anında zor durumda bırakan çok daha keskin bir şah çekişi var — tekrar göz at!",
            "Rakibe fırsat vermemeliyiz! {user_tr} yerine doğrudan şah çekip inisiyatifi alan hamleyi dene.",
        ], rng).format(**kw)
    if kind == "missed_cap":
        return mem.pick("puz_w_cap", [
            "{user_tr} en güçlü devam değil; tahtada taktik bir alış fırsatı var. Savunmasız veya açmazdaki taşlara dikkatli bak!",
            "Burada materyal koparan daha keskin bir alış duruyor! {user_tr} yerine rakibin zayıf taşlarını incele.",
            "{user_tr} biraz sakin kaçtı; tahtadaki alışları ve korumasız kalan taşları bir kez daha süz!",
        ], rng).format(**kw)
    return mem.pick("puz_w_gen", [
        "{user_tr} bu konumda en keskin devam değil. Tahtadan bir adım geri çekilip şahlar, alışlar ve tehditleri sırayla tarayalım!",
        "Tam olmadı: {user_tr} rakibe kurtuluş yolu bırakıyor. Zorlayıcı hamlelere odaklanıp tekrar dene!",
        "Bu pozisyonda {user_tr} hamlesinden çok daha vurucu bir fikir var — istersen Koç İpucu ile birlikte bakalım!",
        "{user_tr} işe yaramıyor gibi; rakibin en zayıf noktasına saldıran daha direkt bir hamle ara!",
        "Biraz daha derin bakalım: {user_tr} yerine rakibi tek cevaba zorlayan hamle hangisi?",
    ], rng).format(**kw)
