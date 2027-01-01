"""VS Match Engine: 200-Elo ladder bots (400-3200), 10 famous real Grandmasters, and live dynamic Turkish coaching."""

from __future__ import annotations

import math
import os
import random
import subprocess
import sys
import threading
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import chess
import chess.engine

from analyzer import CLASSIFICATIONS, ENGINE_PATH, analyze_board_with_engine, classify_move, terminal_eval
from coach_commentary import build_rich_bot_move_comment, build_rich_vs_opening_comment
from openings import lookup_position_opening
from parser import legal_moves_map, san_to_turkish
from tactics import PIECE_TR_NAME, PIECE_VALUES

# 15 Progressive Ladder Bots (every +200 Elo from 400 to 3200)
ELO_BOTS: List[Dict[str, Any]] = [
    {"id": "bot_400", "type": "bot", "elo": 400, "name": "Acemi Bot", "rank": "Yeni Başlayan", "style": "casual", "color": "#86efac", "desc": "Kuralları yeni öğrenenler için rahat ve öğretici başlangıç seviyesi."},
    {"id": "bot_600", "type": "bot", "elo": 600, "name": "Meraklı Bot", "rank": "Başlangıç", "style": "casual", "color": "#4ade80", "desc": "Temel taş alışlarını görür ama ara sıra taş unutabilir."},
    {"id": "bot_800", "type": "bot", "elo": 800, "name": "Çırak Bot", "rank": "Temel Seviye", "style": "casual", "color": "#22c55e", "desc": "Açılış prensiplerini uygular, tek hamlelik tehditleri fark eder."},
    {"id": "bot_1000", "type": "bot", "elo": 1000, "name": "Amatör Bot", "rank": "Amatör", "style": "balanced", "color": "#10b981", "desc": "Dengeli oynar, basit çatal ve şiş fırsatlarını değerlendirir."},
    {"id": "bot_1200", "type": "bot", "elo": 1200, "name": "Gelişen Bot", "rank": "Orta-Alt", "style": "balanced", "color": "#14b8a6", "desc": "Sağlam taş gelişimi yapar, dikkatsiz hataları cezalandırır."},
    {"id": "bot_1400", "type": "bot", "elo": 1400, "name": "Kulüp Botu", "rank": "Kulüp Oyuncusu", "style": "balanced", "color": "#06b6d4", "desc": "Stockfish Elo kalibrasyonlu düzenli kulüp seviyesi rakip."},
    {"id": "bot_1600", "type": "bot", "elo": 1600, "name": "Güçlü Kulüp", "rank": "İleri Kulüp", "style": "balanced", "color": "#0ea5e9", "desc": "Taktik hesapları sağlam, zayıf piyonları hedef alır."},
    {"id": "bot_1800", "type": "bot", "elo": 1800, "name": "Turnuva Botu", "rank": "Turnuva", "style": "tactical", "color": "#3b82f6", "desc": "Ciddi turnuva disiplini ve temiz oyunsonu tekniği."},
    {"id": "bot_2000", "type": "bot", "elo": 2000, "name": "Usta Adayı", "rank": "CM (2000)", "style": "positional", "color": "#6366f1", "desc": "Stratejik planlar ve derin 3-4 hamlelik kombinasyonlar."},
    {"id": "bot_2200", "type": "bot", "elo": 2200, "name": "FIDE Ustası", "rank": "FM (2200)", "style": "universal", "color": "#8b5cf6", "desc": "Hatalara acımasız, yüksek hassasiyetli usta seviyesi."},
    {"id": "bot_2400", "type": "bot", "elo": 2400, "name": "Uluslararası Usta", "rank": "IM (2400)", "style": "universal", "color": "#a855f7", "desc": "Derin teori bilgisi ve kusursuz taktik keskinlik."},
    {"id": "bot_2600", "type": "bot", "elo": 2600, "name": "Büyükusta Bot", "rank": "GM (2600)", "style": "universal", "color": "#d946ef", "desc": "Büyükusta kuvvetinde amansız baskı ve savunma."},
    {"id": "bot_2800", "type": "bot", "elo": 2800, "name": "Süper GM Bot", "rank": "Süper GM", "style": "universal", "color": "#f43f5e", "desc": "Dünya elitleri seviyesinde makine hassasiyeti."},
    {"id": "bot_3000", "type": "bot", "elo": 3000, "name": "Efsane Motor", "rank": "3000 Elo", "style": "universal", "color": "#f97316", "desc": "İnsan sınırlarının ötesinde ultra-derin hesaplama."},
    {"id": "bot_3200", "type": "bot", "elo": 3200, "name": "Stockfish 19 Tam Güç", "rank": "Maksimum", "style": "full", "color": "#eab308", "desc": "Kısıtlamasız tam güç Stockfish 19 — gerçek meydan okuma!"},
]

# 10 Famous Real Chess Grandmasters with authentic Elo, playstyles, opening books, and Turkish banter
GRANDMASTERS: List[Dict[str, Any]] = [
    {
        "id": "gm_morphy",
        "type": "gm",
        "elo": 2400,
        "name": "Paul Morphy",
        "rank": "Romantik Saldırı Dehası",
        "era": "1837–1884 · ABD",
        "style": "aggressive",
        "color": "#f59e0b",
        "desc": "Hızlı taş gelişimi, açık hatlar ve parlak fedalarla rakiplerini ezen 19. yüzyıl efsanesi.",
        "openings": [
            "e4 e5 Nf3 Nc6 Bc4 Bc5 b4",
            "e4 e5 Nf3 d6 d4 Bg4 dxe5",
            "e4 e5 f4 exf4 Nf3",
            "e4 e5 Nf3 Nc6 d4 exd4 Bc4",
        ],
        "banter": {
            "start": "Taşlarını hızlı geliştir dostum — açık bir tahtada affım yoktur!",
            "good_user": "Güzel bir hamle! Klasik prensiplere sadık kalıyorsun.",
            "blunder_user": "Gelişimde geri kaldın, şimdi merkezden hücum zamanı!",
            "gm_capture": "Hatlar açıldı, taşlarım şahına doğru akıyor!",
            "gm_win": "Gelişim ve hız her zaman kazanır. Harika bir oyundu!",
            "gm_loss": "Beni kendi silahımla yendin, tebrikler!",
        },
    },
    {
        "id": "gm_capablanca",
        "type": "gm",
        "elo": 2500,
        "name": "José Raúl Capablanca",
        "rank": "Satranç Makinesi",
        "era": "1888–1942 · Küba",
        "style": "positional",
        "color": "#38bdf8",
        "desc": "Kristal berraklığında strateji ve efsanevi oyunsonu ustalığıyla tanınan 3. Dünya Şampiyonu.",
        "openings": [
            "d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3",
            "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7",
            "d4 Nf6 c4 e6 Nc3 d5 Bg5",
        ],
        "banter": {
            "start": "Sade ve temiz bir oyun oynayalım. Gerçek ustalık oyunsonunda belli olur.",
            "good_user": "Zarif ve doğal bir hamle, beğendim.",
            "blunder_user": "Bu ufak piyon zayıflığı oyunsonunda sana pahalıya patlayacak.",
            "gm_capture": "Konum sadeleşiyor, tam benim sevdiğim gibi.",
            "gm_win": "Sadelik ve kusursuz teknik kazandı. Tekrar oynayabiliriz!",
            "gm_loss": "Muhteşem bir oyun çıkardın, saygılar!",
        },
    },
    {
        "id": "gm_tal",
        "type": "gm",
        "elo": 2600,
        "name": "Mikhail Tal",
        "rank": "Riga Sihirbazı",
        "era": "1936–1992 · Letonya",
        "style": "aggressive",
        "color": "#ef4444",
        "desc": "İnanılmaz taş fedaları ve kaotik saldırılarıyla rakiplerini şaşkına çeviren 8. Dünya Şampiyonu.",
        "openings": [
            "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6",
            "e4 e5 f4 exf4 Nf3 g5",
            "d4 Nf6 c4 c5 d5 e6 Nc3 exd5 cxd5 d6",
            "e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 d6",
        ],
        "banter": {
            "start": "Rakibini karanlık bir ormana çekeceğim; çıkış yolu sadece bir kişiye yetecek!",
            "good_user": "Vay, cesur oynuyorsun! Bakalım fırtınaya dayanabilecek misin?",
            "blunder_user": "İşte aradığım kıvılcım! Tahta şimdi alev alacak!",
            "gm_capture": "İki tür feda vardır: doğru olanlar ve benimkiler!",
            "gm_win": "Kaosun içinde yolu bulan kazandı. Harika bir mücadeleydi!",
            "gm_loss": "Sihrimi bozdun! İnanılmaz bir savunma ve karşı atak!",
        },
    },
    {
        "id": "gm_polgar",
        "type": "gm",
        "elo": 2735,
        "name": "Judit Polgár",
        "rank": "Taktik Kraliçe",
        "era": "1976– · Macaristan",
        "style": "aggressive",
        "color": "#ec4899",
        "desc": "Dünya ilk 10'una giren ve 11 dünya şampiyonunu yenen korkusuz saldırı ustası.",
        "openings": [
            "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5",
            "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O",
            "e4 c5 Nf3 Nc6 d4 cxd4 Nxd4",
        ],
        "banter": {
            "start": "Pasif savunma bana göre değil — ilk hamleden girişimi alacağım!",
            "good_user": "Keskin ve kararlı bir hamle! Maç ısınıyor.",
            "blunder_user": "Şah kanadında bir açık bıraktın, bunu değerlendireceğim!",
            "gm_capture": "Taktik baskı sonuç vermeye başladı!",
            "gm_win": "Girişimi elden bırakmamak kazandırdı. Güzel oyundu!",
            "gm_loss": "Müthiş bir taktik oyun çıkardın, tebrikler!",
        },
    },
    {
        "id": "gm_karpov",
        "type": "gm",
        "elo": 2780,
        "name": "Anatoly Karpov",
        "rank": "Boa Yılanı",
        "era": "1951– · Rusya",
        "style": "positional",
        "color": "#60a5fa",
        "desc": "Rakiplerinin tüm karşı oyununu sessizce boğan konumsal satranç dehası, 12. Dünya Şampiyonu.",
        "openings": [
            "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5",
            "d4 Nf6 c4 e6 Nf3 b6 g3",
            "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1",
            "d4 d5 c4 c6 Nf3 Nf6 Nc3",
        ],
        "banter": {
            "start": "Acelem yok. Karşı oyununu adım adım kısıtlayacağım.",
            "good_user": "Sağlam ve disiplinli bir hamle.",
            "blunder_user": "Küçük bir kare zayıflattın — artık oraya yerleşebilirim.",
            "gm_capture": "Baskı ağırlaşıyor, nefes alacak alan daralıyor.",
            "gm_win": "Konumsal kontrol her şeyi çözdü. İyi maçtı!",
            "gm_loss": "Baskımı kırıp harika bir galibiyet aldın, tebrikler!",
        },
    },
    {
        "id": "gm_fischer",
        "type": "gm",
        "elo": 2785,
        "name": "Bobby Fischer",
        "rank": "Keskin Mükemmeliyetçi",
        "era": "1943–2008 · ABD",
        "style": "tactical",
        "color": "#f97316",
        "desc": "1. e4'ün mutlak ustası, 1972 Dünya Şampiyonu — keskin hesap ve yüksek doğruluk.",
        "openings": [
            "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bc4",
            "e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6",
            "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6",
        ],
        "banter": {
            "start": "1. e4 — test edilmiş en iyi hamle. Bakalım ne kadar hazırsın!",
            "good_user": "İyi hesapladın, ciddiye almam gerekecek.",
            "blunder_user": "Bu hatayı affetmem, artık kazanç hattındayım!",
            "gm_capture": "Her hamle amacına hizmet ediyor!",
            "gm_win": "Saf mantık ve keskin hesaplama. Rövanşa var mısın?",
            "gm_loss": "Olağanüstü oynadın — şapka çıkarıyorum!",
        },
    },
    {
        "id": "gm_nakamura",
        "type": "gm",
        "elo": 2816,
        "name": "Hikaru Nakamura",
        "rank": "Yıldırım & Taktik Canavarı",
        "era": "1987– · ABD",
        "style": "tactical",
        "color": "#22d3ee",
        "desc": "Modern çağın en hızlı taktikçilerinden, pratik tuzakların ve keskin oyunların ustası.",
        "openings": [
            "Nf3 d5 g3 Nf6 Bg2",
            "e4 c5 Nf3 Nc6 d4 cxd4 Nxd4",
            "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6",
        ],
        "banter": {
            "start": "Hadi hızlı ve keskin bir maç atalım — tuzaklara dikkat et!",
            "good_user": "Ooh, temiz hamle! Bunu beklemiyordum.",
            "blunder_user": "Aha! İşte tam burada çok tatlı bir taktik var!",
            "gm_capture": "Bir taş daha cebe indi, tempo bizde!",
            "gm_win": "GG! Çok keyifli maçtı, bir tane daha?",
            "gm_loss": "Vay canına, tam isabet oynadın! GG!",
        },
    },
    {
        "id": "gm_anand",
        "type": "gm",
        "elo": 2817,
        "name": "Viswanathan Anand",
        "rank": "Madras Kaplanı",
        "era": "1969– · Hindistan",
        "style": "universal",
        "color": "#a855f7",
        "desc": "5 kez Dünya Şampiyonu, ışık hızında taktik sezgisi ve zarif oyun tarzıyla efsane.",
        "openings": [
            "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7",
            "d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4",
            "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6",
        ],
        "banter": {
            "start": "Güzel ve zekice bir maç olsun, başarılar!",
            "good_user": "Çok şık bir fikir, iyi gördün.",
            "blunder_user": "Kritik bir anı kaçırdın, şimdi inisiyatif bende.",
            "gm_capture": "Taşlarım mükemmel bir uyum içinde çalışıyor.",
            "gm_win": "Harika bir mücadele oldu, teşekkürler!",
            "gm_loss": "Mükemmel bir oyun çıkardın, tebrik ederim!",
        },
    },
    {
        "id": "gm_kasparov",
        "type": "gm",
        "elo": 2851,
        "name": "Garry Kasparov",
        "rank": "Bakü Canavarı",
        "era": "1963– · Azerbaycan / Rusya",
        "style": "aggressive",
        "color": "#dc2626",
        "desc": "20 yıl dünya 1 numarası kalmış, dinamik baskı ve derin hazırlığın simgesi 13. Dünya Şampiyonu.",
        "openings": [
            "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6",
            "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O",
            "d4 d5 c4 e6 Nc3 Nf6 Bg5",
            "e4 e5 Nf3 Nc6 d4 exd4 Nxd4",
        ],
        "banter": {
            "start": "Her hamlede maksimum enerji ve baskı! Hazırsan başlayalım.",
            "good_user": "Güçlü bir karşılık! İşte gerçek bir mücadele böyle olur.",
            "blunder_user": "İnisiyatifi bana verdin — artık durmak yok!",
            "gm_capture": "Dinamik üstünlük materyale dönüştü!",
            "gm_win": "Baskı ve inisiyatif maçı belirledi. Tekrar dene!",
            "gm_loss": "Baskıma direnip beni alt ettin — büyük tebrikler!",
        },
    },
    {
        "id": "gm_carlsen",
        "type": "gm",
        "elo": 2882,
        "name": "Magnus Carlsen",
        "rank": "Evrensel Dünya Şampiyonu",
        "era": "1990– · Norveç",
        "style": "universal",
        "color": "#10b981",
        "desc": "Tarihin en yüksek Elo rekorunun (2882) sahibi — en eşit konumdan bile galibiyet çıkaran modern efsane.",
        "openings": [
            "e4 e5 Nf3 Nc6 Bb5 Nf6 O-O",
            "d4 Nf6 c4 e6 Nf3 d5 g3",
            "c4 e5 Nc3 Nf6 Nf3 Nc6",
            "e4 c5 Nf3 Nc6 Bb5",
        ],
        "banter": {
            "start": "Herhangi bir konumda oynayabilirim. Bakalım baskıya ne kadar dayanacaksın.",
            "good_user": "Sağlam hamle, pozisyonu iyi tutuyorsun.",
            "blunder_user": "Ufak bir çatlak gördüm — şimdi oraya yüklenme zamanı.",
            "gm_capture": "Adım adım avantaj büyüyor.",
            "gm_win": "Sabır ve sürekli baskı işe yaradı. İyi oyundu!",
            "gm_loss": "Beni yenmek kolay değildir — gerçekten çok iyi oynadın!",
        },
    },
]

ALL_OPPONENTS: Dict[str, Dict[str, Any]] = {x["id"]: x for x in (ELO_BOTS + GRANDMASTERS)}


def list_opponents() -> Dict[str, Any]:
    return {
        "bots": ELO_BOTS,
        "grandmasters": GRANDMASTERS,
    }


def get_opponent(opp_id: str) -> Dict[str, Any]:
    return ALL_OPPONENTS.get(opp_id, ELO_BOTS[2])  # Default 800 Elo bot


# Universal principled opening repertoire used by all Elo bots (scaled by Elo)
# Ensures natural development, center control, and castling instead of random edge moves.
UNIVERSAL_OPENINGS: List[str] = [
    # 1. e4 e5 mainlines (Italian, Ruy Lopez, Scotch, Petrov, Four Knights)
    "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 O-O",
    "e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Bc5 O-O d6",
    "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1",
    "e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4 Nd6",
    "e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nc3 Bb4",
    "e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Be3 Qf6",
    "e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5 Bb4 O-O O-O",
    "e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d4 d5",
    # 1. e4 c5 (Sicilian Defense)
    "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be2",
    "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6 Bg5",
    "e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5 Ndb5",
    "e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6 Nc3 Qc7",
    "e4 c5 c3 Nf6 e5 Nd5 d4 cxd4 Nf3 Nc6",
    # 1. e4 e6 (French Defense)
    "e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 f4 c5",
    "e4 e6 d4 d5 Nd2 c5 exd5 exd5 Ngf3 Nc6",
    "e4 e6 d4 d5 exd5 exd5 Nf3 Nf6 Bd3 Bd6",
    # 1. e4 c6 (Caro-Kann)
    "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6",
    "e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5",
    # 1. e4 d5 (Scandinavian)
    "e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 Bf5",
    # 1. d4 d5 (QGD, Slav, London)
    "d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3",
    "d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5",
    "d4 d5 c4 c6 Nf3 Nf6 Nc3 e6 e3 Nbd7",
    "d4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nd2 e6",
    "d4 d5 Nf3 Nf6 c4 e6 Nc3 Be7 Bf4 O-O",
    # 1. d4 Nf6 (King's Indian, Nimzo-Indian, Queen's Gambit)
    "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2",
    "d4 Nf6 c4 e6 Nc3 Bb4 e3 O-O Bd3 d5",
    "d4 Nf6 c4 e6 Nf3 d5 Nc3 Be7 Bf4 O-O",
    "d4 Nf6 Bf4 d5 e3 e6 Nf3 c5 c3 Nc6",
    # 1. c4 & 1. Nf3 (English, Reti)
    "c4 e5 Nc3 Nf6 Nf3 Nc6 g3 Bb4 Bg2 O-O",
    "c4 c5 Nc3 Nc6 Nf3 Nf6 g3 g6 Bg2 Bg7",
    "Nf3 d5 g3 Nf6 Bg2 c6 O-O Bf5 d3 e6",
    "Nf3 Nf6 c4 g6 Nc3 Bg7 e4 d6 d4 O-O",
]


def _lookup_book_move(
    board: chess.Board,
    lines: List[str],
    max_move: int,
    prob: float,
) -> Optional[chess.Move]:
    """Find a legal continuation from a curated opening line list."""
    if not lines or board.fullmove_number > max_move or prob <= 0.0:
        return None
    target_key = " ".join(board.fen().split(" ")[:4])
    candidates: List[chess.Move] = []
    for line in lines:
        b = chess.Board()
        for tok in line.split():
            if " ".join(b.fen().split(" ")[:4]) == target_key:
                try:
                    mv = b.parse_san(tok)
                    if mv in board.legal_moves:
                        candidates.append(mv)
                except ValueError:
                    pass
                break
            try:
                b.push_san(tok)
            except ValueError:
                break
    if candidates and random.random() < prob:
        return random.choice(candidates)
    return None


def _gm_book_move(board: chess.Board, opp: Dict[str, Any], elo: int, book_prob: float) -> Optional[chess.Move]:
    """Use GM signature opening lines first, then principled universal opening book."""
    if opp.get("type") == "gm":
        mv = _lookup_book_move(board, opp.get("openings") or [], max_move=7, prob=min(0.92, book_prob + 0.05))
        if mv is not None:
            return mv
    if elo < 600 or book_prob <= 0.0:
        return None
    max_mv = 2 if elo <= 600 else 3 if elo <= 800 else 4 if elo <= 1000 else 5 if elo <= 1200 else 7
    return _lookup_book_move(board, UNIVERSAL_OPENINGS, max_move=max_mv, prob=book_prob)


# Empirically calibrated Win%-band human-strength profiles by Elo (400 -> 3200).
# Uses Win% drop (aligned directly with Chess.com / analyzer.py accuracy & classifications):
#   - 0..2.2%   : Best / Excellent
#   - 2.2..5.5% : Good
#   - 5.5..10%  : Inaccuracy
#   - 10..27%   : Mistake
#   - >= 28%    : Blunder / Miss (hanging piece, missed tactic, blown advantage)
# Low/mid Elo bots explicitly sample from human-plausible inaccuracy/mistake/blunder bands
# instead of pure Boltzmann over top Stockfish moves (which previously made 600 Elo play ~1350!).
ELO_PROFILES: Dict[int, Dict[str, Any]] = {
    400: {
        "p_blunder": 0.30, "blunder_min_wp": 31.0, "blunder_max_wp": 72.0,
        "p_mistake": 0.28, "mistake_min_wp": 12.0, "mistake_max_wp": 30.0,
        "p_inacc":   0.18, "inacc_min_wp":   5.0,  "inacc_max_wp":   12.5,
        "temp_wp":   13.0, "solid_max_wp":   20.0,
        "see_mate1": 0.42, "avoid_mate1":    0.38, "see_free": 0.30,
        "book_prob": 0.00, "depth": 5, "mpv": 26,
    },
    600: {
        "p_blunder": 0.20, "blunder_min_wp": 28.0, "blunder_max_wp": 60.0,
        "p_mistake": 0.24, "mistake_min_wp": 11.0, "mistake_max_wp": 27.0,
        "p_inacc":   0.19, "inacc_min_wp":   4.8,  "inacc_max_wp":   11.5,
        "temp_wp":   9.5,  "solid_max_wp":   15.0,
        "see_mate1": 0.62, "avoid_mate1":    0.58, "see_free": 0.48,
        "book_prob": 0.06, "depth": 6, "mpv": 26,
    },
    800: {
        "p_blunder": 0.11, "blunder_min_wp": 24.0, "blunder_max_wp": 48.0,
        "p_mistake": 0.19, "mistake_min_wp": 9.5,  "mistake_max_wp": 23.0,
        "p_inacc":   0.18, "inacc_min_wp":   4.5,  "inacc_max_wp":   10.0,
        "temp_wp":   6.5,  "solid_max_wp":   11.5,
        "see_mate1": 0.80, "avoid_mate1":    0.78, "see_free": 0.72,
        "book_prob": 0.18, "depth": 6, "mpv": 24,
    },
    1000: {
        "p_blunder": 0.075, "blunder_min_wp": 21.0, "blunder_max_wp": 42.0,
        "p_mistake": 0.16,  "mistake_min_wp": 8.5,  "mistake_max_wp": 20.5,
        "p_inacc":   0.18,  "inacc_min_wp":   4.0,  "inacc_max_wp":   9.2,
        "temp_wp":   5.4,   "solid_max_wp":   9.5,
        "see_mate1": 0.89,  "avoid_mate1":    0.88, "see_free": 0.81,
        "book_prob": 0.30,  "depth": 7, "mpv": 20,
    },
    1200: {
        "p_blunder": 0.045, "blunder_min_wp": 18.5, "blunder_max_wp": 35.0,
        "p_mistake": 0.14,  "mistake_min_wp": 8.0,  "mistake_max_wp": 18.0,
        "p_inacc":   0.18,  "inacc_min_wp":   3.5,  "inacc_max_wp":   8.5,
        "temp_wp":   4.8,   "solid_max_wp":   8.4,
        "see_mate1": 0.95,  "avoid_mate1":    0.95, "see_free": 0.88,
        "book_prob": 0.45,  "depth": 8, "mpv": 16,
    },
    1400: {
        "p_blunder": 0.025, "blunder_min_wp": 16.5, "blunder_max_wp": 30.0,
        "p_mistake": 0.125, "mistake_min_wp": 7.5,  "mistake_max_wp": 16.5,
        "p_inacc":   0.17,  "inacc_min_wp":   3.2,  "inacc_max_wp":   7.8,
        "temp_wp":   4.2,   "solid_max_wp":   7.5,
        "see_mate1": 0.98,  "avoid_mate1":    0.98, "see_free": 0.93,
        "book_prob": 0.60,  "depth": 9, "mpv": 14,
    },
    1600: {
        "p_blunder": 0.012, "blunder_min_wp": 15.0, "blunder_max_wp": 25.0,
        "p_mistake": 0.09,  "mistake_min_wp": 6.8,  "mistake_max_wp": 14.0,
        "p_inacc":   0.15,  "inacc_min_wp":   2.8,  "inacc_max_wp":   7.0,
        "temp_wp":   3.4,   "solid_max_wp":   6.2,
        "see_mate1": 1.00,  "avoid_mate1":    1.00, "see_free": 0.96,
        "book_prob": 0.72,  "depth": 10, "mpv": 12,
    },
    1800: {
        "p_blunder": 0.005, "blunder_min_wp": 13.0, "blunder_max_wp": 21.0,
        "p_mistake": 0.065, "mistake_min_wp": 6.0,  "mistake_max_wp": 12.0,
        "p_inacc":   0.13,  "inacc_min_wp":   2.5,  "inacc_max_wp":   6.2,
        "temp_wp":   2.7,   "solid_max_wp":   5.0,
        "see_mate1": 1.00,  "avoid_mate1":    1.00, "see_free": 0.98,
        "book_prob": 0.80,  "depth": 11, "mpv": 10,
    },
    2000: {
        "p_blunder": 0.00, "blunder_min_wp": 0.0, "blunder_max_wp": 0.0,
        "p_mistake": 0.04, "mistake_min_wp": 5.5, "mistake_max_wp": 10.5,
        "p_inacc":   0.10, "inacc_min_wp":   2.2, "inacc_max_wp":   5.4,
        "temp_wp":   2.1,  "solid_max_wp":   4.0,
        "see_mate1": 1.00, "avoid_mate1":    1.00, "see_free": 1.00,
        "book_prob": 0.86, "depth": 12, "mpv": 8,
    },
    2200: {
        "p_blunder": 0.00, "blunder_min_wp": 0.0, "blunder_max_wp": 0.0,
        "p_mistake": 0.02, "mistake_min_wp": 4.8, "mistake_max_wp": 8.5,
        "p_inacc":   0.07, "inacc_min_wp":   1.8, "inacc_max_wp":   4.4,
        "temp_wp":   1.5,  "solid_max_wp":   3.0,
        "see_mate1": 1.00, "avoid_mate1":    1.00, "see_free": 1.00,
        "book_prob": 0.88, "depth": 13, "mpv": 7,
    },
    2400: {
        "p_blunder": 0.00,  "blunder_min_wp": 0.0, "blunder_max_wp": 0.0,
        "p_mistake": 0.008, "mistake_min_wp": 4.2, "mistake_max_wp": 7.0,
        "p_inacc":   0.04,  "inacc_min_wp":   1.5, "inacc_max_wp":   3.4,
        "temp_wp":   1.0,   "solid_max_wp":   2.2,
        "see_mate1": 1.00,  "avoid_mate1":    1.00, "see_free": 1.00,
        "book_prob": 0.90,  "depth": 14, "mpv": 6,
    },
    2600: {
        "p_blunder": 0.00, "blunder_min_wp": 0.0, "blunder_max_wp": 0.0,
        "p_mistake": 0.00, "mistake_min_wp": 0.0, "mistake_max_wp": 0.0,
        "p_inacc":   0.015,"inacc_min_wp":   1.2, "inacc_max_wp":   2.5,
        "temp_wp":   0.55, "solid_max_wp":   1.3,
        "see_mate1": 1.00, "avoid_mate1":    1.00, "see_free": 1.00,
        "book_prob": 0.90, "depth": 15, "mpv": 5,
    },
    2800: {
        "p_blunder": 0.00, "blunder_min_wp": 0.0, "blunder_max_wp": 0.0,
        "p_mistake": 0.00, "mistake_min_wp": 0.0, "mistake_max_wp": 0.0,
        "p_inacc":   0.00, "inacc_min_wp":   0.0, "inacc_max_wp":   0.0,
        "temp_wp":   0.25, "solid_max_wp":   0.65,
        "see_mate1": 1.00, "avoid_mate1":    1.00, "see_free": 1.00,
        "book_prob": 0.90, "depth": 16, "mpv": 4,
    },
    3000: {
        "p_blunder": 0.00, "blunder_min_wp": 0.0, "blunder_max_wp": 0.0,
        "p_mistake": 0.00, "mistake_min_wp": 0.0, "mistake_max_wp": 0.0,
        "p_inacc":   0.00, "inacc_min_wp":   0.0, "inacc_max_wp":   0.0,
        "temp_wp":   0.05, "solid_max_wp":   0.16,
        "see_mate1": 1.00, "avoid_mate1":    1.00, "see_free": 1.00,
        "book_prob": 0.90, "depth": 18, "mpv": 3,
    },
    3200: {
        "p_blunder": 0.00, "blunder_min_wp": 0.0, "blunder_max_wp": 0.0,
        "p_mistake": 0.00, "mistake_min_wp": 0.0, "mistake_max_wp": 0.0,
        "p_inacc":   0.00, "inacc_min_wp":   0.0, "inacc_max_wp":   0.0,
        "temp_wp":   0.00, "solid_max_wp":   0.00,
        "see_mate1": 1.00, "avoid_mate1":    1.00, "see_free": 1.00,
        "book_prob": 0.00, "depth": 20, "mpv": 1,
    },
}


def _get_interpolated_profile(elo: int) -> Dict[str, Any]:
    """Interpolate smoothly between the 200-Elo anchors for exact GM ratings (e.g. 2735, 2851, 2882)."""
    keys = sorted(ELO_PROFILES.keys())
    if elo <= keys[0]:
        return ELO_PROFILES[keys[0]]
    if elo >= keys[-1]:
        return ELO_PROFILES[keys[-1]]
    for lo, hi in zip(keys, keys[1:]):
        if lo <= elo <= hi:
            if elo == lo:
                return ELO_PROFILES[lo]
            if elo == hi:
                return ELO_PROFILES[hi]
            t = (elo - lo) / float(hi - lo)
            p_lo, p_hi = ELO_PROFILES[lo], ELO_PROFILES[hi]
            out: Dict[str, Any] = {}
            for k in p_lo:
                v = p_lo[k] + (p_hi[k] - p_lo[k]) * t
                out[k] = int(round(v)) if k in ("depth", "mpv") else v
            return out
    return ELO_PROFILES[1200]


def _win_prob(cp: float) -> float:
    """Lichess/Stockfish logistic win probability in [0, 100] from centipawns."""
    clamped = max(-2500.0, min(2500.0, cp))
    return 100.0 / (1.0 + math.exp(-0.00368208 * clamped))


def _wp_loss(best_cp: float, cand_cp: float) -> float:
    """Compute mover Win% drop in [0, 100] (directly aligned with analyzer.py accuracy & tags)."""
    return max(0.0, _win_prob(best_cp) - _win_prob(cand_cp))


def _human_plausibility_score(
    board: chess.Board,
    move: chess.Move,
    elo: int,
    recent_moves: List[Tuple[int, int, int]],
) -> float:
    """Score how natural/human-looking a suboptimal or blunder move is (avoid robotic king walks / shuffles)."""
    score = 0.0
    piece = board.piece_at(move.from_square)
    if piece is None:
        return -50.0
    is_cap = board.is_capture(move)
    gives_chk = board.gives_check(move)
    is_castle = board.is_castling(move)
    mover = board.turn
    opp_color = not mover

    from_r = chess.square_rank(move.from_square)
    to_r = chess.square_rank(move.to_square)
    to_f = chess.square_file(move.to_square)
    home_rank = 0 if mover == chess.WHITE else 7
    from_fwd = from_r if mover == chess.WHITE else (7 - from_r)
    to_fwd = to_r if mover == chess.WHITE else (7 - to_r)
    is_from_attacked = board.is_attacked_by(opp_color, move.from_square)

    # Strongly avoid aimless back-and-forth shuffling
    if not is_cap and not gives_chk and not is_from_attacked:
        for prev_from, prev_to, prev_pt in recent_moves[-3:]:
            if prev_pt == piece.piece_type and move.from_square == prev_to and move.to_square == prev_from:
                score -= 62.0
                break
            if prev_pt == piece.piece_type and move.to_square == prev_from:
                score -= 26.0

    # Avoid absurd early non-castling king moves unless forced/in check
    if piece.piece_type == chess.KING and not is_castle and not is_cap and not board.is_check():
        if board.fullmove_number <= 14:
            score -= 78.0
        else:
            score -= 22.0

    # Avoid pointless early edge-rook shifts (Ra2/Rh2/Ra7/Rh7)
    if piece.piece_type == chess.ROOK and not is_cap and not gives_chk and board.fullmove_number <= 9:
        if to_f in (0, 7) and to_fwd <= 1:
            score -= 42.0

    # Down-weight pure non-capturing queen suicide directly onto a pawn-attacked square
    if piece.piece_type == chess.QUEEN and not is_cap:
        opp_attackers = board.attackers(opp_color, move.to_square)
        attacked_by_pawn = any(
            (p := board.piece_at(sq)) is not None and p.piece_type == chess.PAWN
            for sq in opp_attackers
        )
        if attacked_by_pawn:
            score -= 18.0 if elo <= 450 else 48.0

    # Favor natural human impulses (greedy captures, tempting checks, development, forward moves, pawn pushes)
    if is_cap:
        score += 18.0
    if gives_chk:
        score += 16.0
    if is_castle:
        score += 12.0
    if piece.piece_type in (chess.KNIGHT, chess.BISHOP) and from_r == home_rank:
        score += 14.0
    if piece.piece_type == chess.PAWN:
        score += 7.0
    if to_f in (2, 3, 4, 5) and to_r in (2, 3, 4, 5):
        score += 8.0
    if to_fwd > from_fwd:
        score += 6.0

    return score


def _is_absurd_early_king_move(board: chess.Board, move: chess.Move) -> bool:
    """Return True if move is an unprovoked early king walk (e.g. 5. Ke2 / 11... Ke7)."""
    if board.fullmove_number > 14 or board.is_check() or board.is_castling(move) or board.is_capture(move):
        return False
    p = board.piece_at(move.from_square)
    return p is not None and p.piece_type == chess.KING


def _select_from_wp_band(
    board: chess.Board,
    candidates: List[Tuple[chess.Move, float, float]],
    min_wp: float,
    max_wp: float,
    elo: int,
    recent_moves: List[Tuple[int, int, int]],
    min_fallback_wp: float = 3.0,
) -> Optional[Tuple[chess.Move, float]]:
    """Sample a human-plausible move whose Win% drop falls inside [min_wp, max_wp]."""
    # Filter out robotic early king walks whenever any natural non-king move exists
    non_king = [c for c in candidates if not _is_absurd_early_king_move(board, c[0])]
    active_cands = non_king if non_king else candidates

    in_band = [c for c in active_cands if min_wp <= c[2] <= max_wp]
    if not in_band:
        # Smooth relaxation if exact window is empty (e.g. quiet/forced position)
        lo = max(min_fallback_wp, min_wp * 0.65)
        hi = min(85.0, max_wp * 1.25)
        in_band = [c for c in active_cands if lo <= c[2] <= hi]
    if not in_band:
        # Still try worst plausible move above floor (within safe upper bound)
        above = [c for c in active_cands if min_fallback_wp <= c[2] <= min(88.0, max_wp * 1.35)]
        if not above:
            return None
        above.sort(key=lambda c: abs(c[2] - 0.5 * (min_wp + max_wp)))
        in_band = above[:5]

    mid_wp = 0.5 * (min_wp + max_wp)
    scores: List[float] = []
    for mv, _cp, wp_drop in in_band:
        plaus = _human_plausibility_score(board, mv, elo, recent_moves)
        dist_pen = abs(wp_drop - mid_wp) * 0.65
        scores.append(plaus - dist_pen)

    max_s = max(scores)
    weights = [math.exp(max(-30.0, (s - max_s) / 18.0)) for s in scores]
    idx = random.choices(range(len(in_band)), weights=weights, k=1)[0]
    return in_band[idx][0], in_band[idx][2]


def _allows_opponent_mate1(board: chess.Board, move: chess.Move) -> bool:
    """Return True if playing `move` lets the opponent deliver immediate checkmate in 1."""
    board.push(move)
    try:
        if board.is_game_over():
            return False
        for reply in board.legal_moves:
            if board.gives_check(reply):
                board.push(reply)
                mated = board.is_checkmate()
                board.pop()
                if mated:
                    return True
        return False
    finally:
        board.pop()


def _strategic_bonus_cp(
    board: chess.Board,
    move: chess.Move,
    style: str,
    elo: int,
    recent_moves: List[Tuple[int, int, int]],
) -> float:
    """Compute chess-principles & GM-style utility bonus (in centipawn units) to favor purposeful human play."""
    bonus = 0.0
    piece = board.piece_at(move.from_square)
    target = board.piece_at(move.to_square)
    is_cap = board.is_capture(move)
    gives_chk = board.gives_check(move)
    is_castle = board.is_castling(move)
    mover = board.turn
    opp_color = not mover

    from_r = chess.square_rank(move.from_square)
    from_f = chess.square_file(move.from_square)
    to_r = chess.square_rank(move.to_square)
    to_f = chess.square_file(move.to_square)
    home_rank = 0 if mover == chess.WHITE else 7
    forward = to_r if mover == chess.WHITE else (7 - to_r)
    is_from_attacked = board.is_attacked_by(opp_color, move.from_square)

    # 1. Strong anti-shuffling penalty (prevents Ra7 -> Ra8 -> Ra7, Bc7 -> Bb8 -> Bc7)
    if piece and not is_cap and not gives_chk and not is_from_attacked:
        for prev_from, prev_to, prev_pt in recent_moves[-3:]:
            if prev_pt == piece.piece_type and move.from_square == prev_to and move.to_square == prev_from:
                bonus -= 65.0
                break
            if prev_pt == piece.piece_type and move.to_square == prev_from:
                bonus -= 28.0

    # 2. Opening coordination discipline (first 10 moves)
    if board.fullmove_number <= 10 and piece:
        # Don't block unmoved central d/e pawn with a Bishop or Queen (fixes 5... Bd6 blocking d7!)
        if piece.piece_type in (chess.BISHOP, chess.QUEEN) and not is_cap:
            if mover == chess.WHITE:
                if move.to_square == chess.D3 and board.piece_at(chess.D2) == chess.Piece(chess.PAWN, chess.WHITE):
                    bonus -= 42.0
                if move.to_square == chess.E3 and board.piece_at(chess.E2) == chess.Piece(chess.PAWN, chess.WHITE):
                    bonus -= 36.0
            else:
                if move.to_square == chess.D6 and board.piece_at(chess.D7) == chess.Piece(chess.PAWN, chess.BLACK):
                    bonus -= 42.0
                if move.to_square == chess.E6 and board.piece_at(chess.E7) == chess.Piece(chess.PAWN, chess.BLACK):
                    bonus -= 36.0

        # Reward developing unmoved minor pieces toward active squares
        if piece.piece_type in (chess.KNIGHT, chess.BISHOP) and from_r == home_rank:
            bonus += 14.0
        # Penalize pointless early a/h edge-pawn moves (fixes 2... h6!)
        if piece.piece_type == chess.PAWN and to_f in (0, 7) and not is_cap and board.fullmove_number <= 6:
            bonus -= 26.0
        # Penalize early king walks (non-castling)
        if piece.piece_type == chess.KING and not is_castle:
            bonus -= 35.0
        # Penalize pointless early rook edge shuffles (Ra7/Rh7/Ra2/Rh2)
        if piece.piece_type == chess.ROOK and not is_cap and not gives_chk and to_f in (0, 7) and forward in (0, 1):
            bonus -= 35.0

    # 3. Penalize passive retreat of an unattacked minor piece back to home rank (fixes Bc7 -> Bb8!)
    if piece and piece.piece_type in (chess.KNIGHT, chess.BISHOP) and not is_cap and not gives_chk and not is_from_attacked:
        if to_r == home_rank and from_r != home_rank:
            bonus -= 32.0

    # 4. General chess fundamentals & GM personality flavor
    if is_castle:
        bonus += 18.0
    if style in ("aggressive", "tactical"):
        if gives_chk:
            bonus += 12.0
        if is_cap:
            bonus += 9.0
        if forward >= 4:
            bonus += 5.0
    elif style == "positional":
        if is_castle:
            bonus += 8.0
        if to_f in (2, 3, 4, 5) and to_r in (2, 3, 4, 5):
            bonus += 7.0
        if piece and piece.piece_type == chess.QUEEN and board.fullmove_number <= 6 and not is_cap:
            bonus -= 14.0
    else:
        if to_f in (2, 3, 4, 5) and to_r in (2, 3, 4, 5):
            bonus += 5.0
        if is_cap and target and PIECE_VALUES.get(target.piece_type, 0) >= 3:
            bonus += 6.0

    # Scale chess-principle discipline cleanly by Elo (beginners shouldn't get boosted onto Stockfish #1!)
    if elo >= 2200:
        bonus *= 0.35
    elif elo >= 1600:
        bonus *= 0.65
    elif elo <= 450:
        bonus *= 0.22
    elif elo <= 650:
        bonus *= 0.36
    elif elo <= 850:
        bonus *= 0.56
    elif elo <= 1050:
        bonus *= 0.80
    return bonus


def _pov_cp_value(pov_score: chess.engine.Score) -> float:
    """Convert mover-POV score into a comparable centipawn scalar (capped cleanly for mates)."""
    if pov_score.is_mate():
        m = pov_score.mate() or 0
        if m > 0:
            return max(2200.0, 5000.0 - m * 120.0)
        return min(-2200.0, -5000.0 - m * 120.0)
    return float(pov_score.score() or 0)


class VSMatchEngine:
    """Thread-safe Stockfish 19 opponent engine supporting 400-3200 Elo & GM styles."""

    def __init__(self, engine_path: Path = ENGINE_PATH):
        self.engine_path = engine_path
        self._lock = threading.Lock()
        self._engine: Optional[chess.engine.SimpleEngine] = None
        # Per-opponent short-term memory to prevent aimless shuffling and consecutive blunders
        self._game_state: Dict[str, Dict[str, Any]] = {}

    def _ensure_engine(self) -> chess.engine.SimpleEngine:
        if self._engine is None:
            popen_kwargs: Dict[str, Any] = {}
            if sys.platform == "win32":
                popen_kwargs["creationflags"] = subprocess.CREATE_NO_WINDOW
            self._engine = chess.engine.SimpleEngine.popen_uci(str(self.engine_path), **popen_kwargs)
            cpu_cnt = os.cpu_count() or 4
            max_thr = int(os.environ.get("SF_MAX_THREADS") or "4")
            max_hash = int(os.environ.get("SF_MAX_HASH_MB") or "128")
            self._engine.configure({"Threads": max(1, min(max_thr, max(1, cpu_cnt // 2))), "Hash": max(16, min(128, max_hash))})
            try:
                self._engine.configure({"UCI_LimitStrength": False})
            except Exception:
                pass
        return self._engine

    def _reset_engine(self) -> None:
        if self._engine is not None:
            try:
                self._engine.quit()
            except Exception:
                pass
            self._engine = None

    def _get_memory(self, opp_id: str, board: chess.Board) -> Dict[str, Any]:
        key = f"{opp_id}:{'w' if board.turn == chess.WHITE else 'b'}"
        st = self._game_state.get(key)
        if st is None or board.fullmove_number <= 2 or board.fullmove_number <= st.get("last_move_num", 0):
            st = {"recent_moves": [], "last_loss": 0.0, "last_move_num": 0}
            self._game_state[key] = st
        return st

    def pick_move(self, fen: str, opponent_id: str) -> Dict[str, Any]:
        board = chess.Board(fen)
        if board.is_game_over():
            return {"game_over": True, "fen": board.fen()}

        opp = get_opponent(opponent_id)
        elo = int(opp["elo"])
        style = opp.get("style", "balanced")
        prof = _get_interpolated_profile(elo)

        chosen: Optional[chess.Move] = None
        chosen_loss = 0.0

        with self._lock:
            mem = self._get_memory(opponent_id, board)
            recent_moves: List[Tuple[int, int, int]] = mem["recent_moves"]
            last_loss: float = float(mem["last_loss"])

            # 1. Curated opening repertoire (GM personal book first, then universal mainlines)
            if elo < 3200:
                chosen = _gm_book_move(board, opp, elo, float(prof["book_prob"]))

            if chosen is None:
                try:
                    eng = self._ensure_engine()
                    chosen, chosen_loss = self._compute_calibrated_move(
                        eng, board, elo, style, prof, recent_moves, last_loss
                    )
                except (chess.engine.EngineError, OSError):
                    self._reset_engine()
                    try:
                        eng = self._ensure_engine()
                        chosen, chosen_loss = self._compute_calibrated_move(
                            eng, board, elo, style, prof, recent_moves, last_loss
                        )
                    except Exception:
                        chosen, chosen_loss = None, 0.0

            if chosen is None or chosen not in board.legal_moves:
                chosen = random.choice(list(board.legal_moves))

            moved_p = board.piece_at(chosen.from_square)
            recent_moves.append((chosen.from_square, chosen.to_square, moved_p.piece_type if moved_p else 0))
            if len(recent_moves) > 6:
                del recent_moves[:-6]
            mem["last_loss"] = chosen_loss
            mem["last_move_num"] = board.fullmove_number

        san = board.san(chosen)
        tr_san = san_to_turkish(san)
        is_cap = board.is_capture(chosen)
        cap_piece = board.piece_at(chosen.to_square)
        is_castle = board.is_castling(chosen)
        from_sq = chess.square_name(chosen.from_square)
        to_sq = chess.square_name(chosen.to_square)

        board.push(chosen)
        opening = lookup_position_opening(board)

        # Build dynamic Turkish commentary describing what the bot/GM just did & threatens!
        bot_comment = _describe_bot_move_tr(board, chosen, san, opp, is_cap, cap_piece, is_castle, opening)

        # Pick contextual opponent banter (only occasionally so chat stays natural!)
        banter = None
        bmap = opp.get("banter") or {}
        if board.is_checkmate():
            banter = bmap.get("gm_win") or "Şah mat! Güzel bir maç oldu, rövanşa hazır mısın?"
        elif is_cap and cap_piece and cap_piece.piece_type in (chess.QUEEN, chess.ROOK) and random.random() < 0.85:
            banter = bmap.get("gm_capture") or "Önemli bir taş kazandım, baskı artıyor!"
        elif board.is_check() and random.random() < 0.55:
            banter = "Şah! Savunmaya dikkat et."
        elif board.fullmove_number in (4, 8, 14) and random.random() < 0.4:
            banter = bmap.get("good_user") or "Oyun kızışıyor, bakalım sıradaki planın ne!"

        return {
            "game_over": board.is_game_over(),
            "uci": chosen.uci(),
            "san": san,
            "tr_san": tr_san,
            "from": from_sq,
            "to": to_sq,
            "is_capture": is_cap,
            "is_castling": is_castle,
            "is_check": board.is_check(),
            "is_checkmate": board.is_checkmate(),
            "is_stalemate": board.is_stalemate(),
            "is_draw": board.is_insufficient_material() or board.can_claim_threefold_repetition(),
            "fen": board.fen(),
            "turn": "white" if board.turn == chess.WHITE else "black",
            "legal_moves": legal_moves_map(board),
            "opening": opening,
            "bot_comment": bot_comment,
            "banter": banter,
        }

    def _compute_calibrated_move(
        self,
        eng: chess.engine.SimpleEngine,
        board: chess.Board,
        elo: int,
        style: str,
        prof: Dict[str, Any],
        recent_moves: List[Tuple[int, int, int]],
        last_loss: float,
    ) -> Tuple[chess.Move, float]:
        legal_list = list(board.legal_moves)
        if len(legal_list) == 1:
            return legal_list[0], 0.0

        # 3200 Elo: Unrestricted Stockfish 19 Full Strength
        if elo >= 3200:
            res = eng.play(board, chess.engine.Limit(time=0.90, depth=20))
            return (res.move or random.choice(legal_list)), 0.0

        # 1. Immediate Mate-in-1 attack awareness (if missed, exclude mate1 so bot truly misses it!)
        mate1_moves: List[chess.Move] = []
        for mv in legal_list:
            if board.gives_check(mv):
                board.push(mv)
                if board.is_checkmate():
                    mate1_moves.append(mv)
                board.pop()
        missed_mate1_set: set[chess.Move] = set()
        if mate1_moves:
            if random.random() < prof["see_mate1"]:
                return random.choice(mate1_moves), 0.0
            if len(mate1_moves) < len(legal_list):
                missed_mate1_set = set(mate1_moves)

        # 2. MultiPV analysis (broad candidate pool for <=1200 Elo so real human mistakes/blunders are visible!)
        mpv = min(len(legal_list), max(2, int(prof["mpv"])))
        depth = int(prof["depth"])
        time_cap = 0.25 if elo <= 1000 else 0.36 if elo <= 1600 else 0.48 if elo <= 2400 else 0.68
        infos = eng.analyse(board, chess.engine.Limit(depth=depth, time=time_cap), multipv=mpv)
        if isinstance(infos, dict):
            infos = [infos]

        turn_white = board.turn == chess.WHITE
        scored: List[Tuple[chess.Move, float]] = []
        seen_moves: set[chess.Move] = set()
        for inf in infos:
            pv = inf.get("pv")
            sc = inf.get("score")
            if not pv or not sc:
                continue
            mv = pv[0]
            if mv in seen_moves:
                continue
            seen_moves.add(mv)
            pov = sc.white() if turn_white else sc.black()
            scored.append((mv, _pov_cp_value(pov)))

        if not scored:
            return random.choice(legal_list), 0.0

        scored.sort(key=lambda x: x[1], reverse=True)
        true_best_cp = scored[0][1]

        # If bot rolled to miss Mate-in-1, remove those mate-in-1 moves from candidate pool
        if missed_mate1_set:
            non_m1 = [(mv, cp) for mv, cp in scored if mv not in missed_mate1_set]
            if non_m1:
                scored = non_m1

        # 3. Mate-in-1 Defense Safety Filter (beginners can genuinely walk into mate-in-1!)
        avoid_m1_active = random.random() < prof["avoid_mate1"]
        if avoid_m1_active:
            safe_scored = [(mv, cp) for mv, cp in scored if not _allows_opponent_mate1(board, mv)]
            if safe_scored:
                scored = safe_scored

        # Avoid walking into forced mate-in-N & convert forced mates cleanly at club+ level (1200+ Elo)
        if elo >= 1200 and scored[0][1] > -2000.0:
            non_mated = [(mv, cp) for mv, cp in scored if cp > -2000.0]
            if non_mated:
                scored = non_mated
        if elo >= 1200 and scored[0][1] >= 2200.0:
            winning_mates = [(mv, cp) for mv, cp in scored if cp >= 2200.0]
            if winning_mates:
                return winning_mates[0][0], 0.0

        best_mv, best_cp = scored[0]
        ref_best_cp = max(true_best_cp, best_cp)

        # Build Win%-drop annotated candidates: (move, cp, wp_drop)
        with_wp: List[Tuple[chess.Move, float, float]] = [
            (mv, cp, _wp_loss(ref_best_cp, cp)) for mv, cp in scored
        ]

        # 4. Obvious Free Piece / Tactical Capture Punishment (and authentic tactical blindness when missed!)
        if board.is_capture(best_mv):
            cap_p = board.piece_at(best_mv.to_square)
            if cap_p and cap_p.piece_type in (chess.QUEEN, chess.ROOK, chess.BISHOP, chess.KNIGHT):
                second_wp = _win_prob(scored[1][1]) if len(scored) >= 2 else max(0.0, _win_prob(best_cp) - 35.0)
                wp_gap = _win_prob(best_cp) - second_wp
                if wp_gap >= 14.0:
                    if random.random() < prof["see_free"]:
                        return best_mv, 0.0
                    # Genuinely missed the free piece — choose a human-looking alternative instead!
                    alt_pool = [c for c in with_wp if c[2] >= 6.0]
                    if alt_pool:
                        max_miss_wp = max(32.0, float(prof["blunder_max_wp"]) + 10.0)
                        picked = _select_from_wp_band(
                            board, alt_pool, 10.0, max_miss_wp, elo, recent_moves, min_fallback_wp=6.0
                        )
                        if picked is not None:
                            return picked

        # 5. Tiered Human Move-Quality Roll (Blunder / Mistake / Inaccuracy / Solid Boltzmann)
        p_blunder = float(prof["p_blunder"])
        p_mistake = float(prof["p_mistake"])
        p_inacc = float(prof["p_inacc"])

        # Keep move 1 natural (no 1. h3 / 1. f3 / 1. g4 weirdness on move 1; full Elo errors start from move 2+)
        if board.fullmove_number <= 1:
            p_blunder = 0.0
            p_mistake = 0.0
            p_inacc = 0.0
        # Soft anti-tilt ONLY for club+ bots (1200+); beginners (400-1000) can make back-to-back mistakes!
        elif elo >= 1200 and last_loss >= 16.0:
            p_blunder *= 0.45
            p_mistake *= 0.70

        roll = random.random()

        # 5a. Blunder Band (real human piece hangs, tactical oversights, blown advantages)
        if p_blunder > 0.0 and roll < p_blunder:
            b_min = float(prof["blunder_min_wp"])
            b_max = float(prof["blunder_max_wp"])
            # If open board (>mpv legal moves) has no move reaching blunder_min_wp yet, probe 8 plausible unseen moves!
            if elo <= 1050 and len(seen_moves) < len(legal_list) and not any(c[2] >= b_min for c in with_wp):
                unseen = [mv for mv in legal_list if mv not in seen_moves and mv not in missed_mate1_set]
                if avoid_m1_active:
                    unseen = [mv for mv in unseen if not _allows_opponent_mate1(board, mv)]
                if unseen:
                    unseen.sort(
                        key=lambda mv: _human_plausibility_score(board, mv, elo, recent_moves) + random.uniform(-10.0, 10.0),
                        reverse=True,
                    )
                    probe = unseen[:8]
                    try:
                        p_infos = eng.analyse(
                            board,
                            chess.engine.Limit(depth=4, time=0.07),
                            multipv=len(probe),
                            root_moves=probe,
                        )
                        if isinstance(p_infos, dict):
                            p_infos = [p_infos]
                        for inf in p_infos:
                            pv = inf.get("pv")
                            sc = inf.get("score")
                            if pv and sc and pv[0] not in seen_moves:
                                pmv = pv[0]
                                seen_moves.add(pmv)
                                pcp = _pov_cp_value(sc.white() if turn_white else sc.black())
                                with_wp.append((pmv, pcp, _wp_loss(ref_best_cp, pcp)))
                    except Exception:
                        pass

            picked = _select_from_wp_band(board, with_wp, b_min, b_max, elo, recent_moves, min_fallback_wp=10.0)
            if picked is not None:
                return picked

        # 5b. Mistake Band
        elif p_mistake > 0.0 and roll < (p_blunder + p_mistake):
            m_min = float(prof["mistake_min_wp"])
            m_max = float(prof["mistake_max_wp"])
            picked = _select_from_wp_band(board, with_wp, m_min, m_max, elo, recent_moves, min_fallback_wp=5.5)
            if picked is not None:
                return picked

        # 5c. Inaccuracy Band
        elif p_inacc > 0.0 and roll < (p_blunder + p_mistake + p_inacc):
            i_min = float(prof["inacc_min_wp"])
            i_max = float(prof["inacc_max_wp"])
            picked = _select_from_wp_band(board, with_wp, i_min, i_max, elo, recent_moves, min_fallback_wp=2.5)
            if picked is not None:
                return picked

        # 6. Solid / Good Play: Boltzmann softmax in Win% space over principled human candidates
        solid_max_wp = float(prof["solid_max_wp"])
        temp_wp = float(prof["temp_wp"])
        if board.fullmove_number <= 1:
            solid_max_wp = min(solid_max_wp, 5.0)
            temp_wp = min(temp_wp, 3.0)
        pool = [(mv, wp_drop) for mv, _cp, wp_drop in with_wp if wp_drop <= solid_max_wp]
        if board.fullmove_number <= 1:
            # Prefer natural first moves (center pawns / knights / b3 / g3 / c4) over edge pawns a3/h3/a4/h4
            nat_pool = [
                (mv, wp) for mv, wp in pool
                if chess.square_file(mv.to_square) not in (0, 7)
            ]
            if nat_pool:
                pool = nat_pool
        else:
            non_king_pool = [(mv, wp) for mv, wp in pool if not _is_absurd_early_king_move(board, mv)]
            if non_king_pool:
                pool = non_king_pool
        if not pool:
            return best_mv, with_wp[0][2]
        if len(pool) == 1 or temp_wp <= 0.01:
            return pool[0][0], pool[0][1]

        utilities: List[float] = []
        for mv, wp_drop in pool:
            bonus_wp = _strategic_bonus_cp(board, mv, style, elo, recent_moves) / 12.0
            utilities.append(-wp_drop + bonus_wp)

        max_u = max(utilities)
        weights = [math.exp(max(-40.0, (u - max_u) / temp_wp)) for u in utilities]
        idx = random.choices(range(len(pool)), weights=weights, k=1)[0]
        return pool[idx][0], pool[idx][1]

    def shutdown(self) -> None:
        with self._lock:
            if self._engine is not None:
                try:
                    self._engine.quit()
                except Exception:
                    pass
                self._engine = None


def _describe_bot_move_tr(
    board_after: chess.Board,
    move: chess.Move,
    san: str,
    opp: Dict[str, Any],
    is_cap: bool,
    cap_piece: Optional[chess.Piece],
    is_castle: bool,
    opening: Optional[Dict[str, str]],
) -> str:
    """Build a fresh, conversational Turkish coach callout describing the opponent's move and threats."""
    return build_rich_bot_move_comment(
        board_after=board_after,
        move=move,
        san=san,
        opp=opp,
        is_cap=is_cap,
        cap_piece=cap_piece,
        is_castle=is_castle,
        opening=opening,
    )


def _enhance_player_live_comment(
    board_before: chess.Board,
    board_after: chess.Board,
    move: chess.Move,
    san: str,
    cls_data: Dict[str, Any],
    opening: Optional[Dict[str, str]],
) -> str:
    """Create a rich, non-repetitive dynamic Turkish coaching sentence for live VS play."""
    if cls_data["classification"] != "book":
        return cls_data["comment"]
    return build_rich_vs_opening_comment(board_before, move, san, opening)


def build_live_coach_feedback(
    board_before: chess.Board,
    move: chess.Move,
    eval_before: Dict[str, Any],
    eval_after: Dict[str, Any],
    opponent: Dict[str, Any],
) -> Dict[str, Any]:
    """Evaluate a player's live move during a VS game and return rich Turkish dynamic coach feedback."""
    turn_white = board_before.turn == chess.WHITE
    san = board_before.san(move)
    tr_san = san_to_turkish(san)
    board_after = board_before.copy()
    board_after.push(move)

    move_rec = {
        "ply": board_before.fullmove_number * 2 - (1 if turn_white else 0),
        "move_number": board_before.fullmove_number,
        "color": "white" if turn_white else "black",
        "san": san,
        "tr_san": tr_san,
        "uci": move.uci(),
        "from": chess.square_name(move.from_square),
        "to": chess.square_name(move.to_square),
        "is_capture": board_before.is_capture(move),
        "is_castling": board_before.is_castling(move),
        "is_check": board_after.is_check(),
        "is_checkmate": board_after.is_checkmate(),
        "fen_before": board_before.fen(),
        "fen_after": board_after.fen(),
    }

    opening_now = lookup_position_opening(board_after)
    last_book_ply = move_rec["ply"] if opening_now else 0
    cls_data = classify_move(move_rec, eval_before, eval_after, last_book_ply=last_book_ply)
    cls_data["comment"] = _enhance_player_live_comment(
        board_before, board_after, move, san, cls_data, opening_now
    )

    # Opponent reactive banter based on player's move quality
    opp_banter = None
    bmap = opponent.get("banter") or {}
    if board_after.is_checkmate():
        opp_banter = bmap.get("gm_loss") or "Tebrikler, harika bir mat! Beni yendin!"
    elif cls_data["classification"] in ("brilliant", "great") and random.random() < 0.85:
        opp_banter = bmap.get("good_user") or "Vay, çok güçlü bir hamle buldun!"
    elif cls_data["classification"] == "blunder" and random.random() < 0.85:
        opp_banter = bmap.get("blunder_user") or "Fırsat kapısı açıldı — bakalım bunu nasıl savunacaksın!"

    return {
        "move": {
            **move_rec,
            **cls_data,
            "eval_after": eval_after,
            "eval_before": eval_before,
        },
        "opening": opening_now,
        "opponent_banter": opp_banter,
    }
