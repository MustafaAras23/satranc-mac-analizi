"""Interactive Turkish Chess Opening Lessons, Multi-Variation Studio & 7,982-Position ECO Explorer."""

from __future__ import annotations

from typing import Any, Dict, List, Optional, Tuple
import chess

from openings import get_eco_book_index, get_master_book_moves, lookup_position_opening
from parser import legal_moves_map, san_to_turkish

# Each lesson:
# id, eco, name, category (white_e4 | black_e4 | white_d4 | black_d4),
# side ("white" | "black"), difficulty ("Başlangıç" | "Orta" | "İleri"),
# is_gambit (optional bool),
# summary, ideas, trap_tip,
# steps: [(san, tr_note), ...] (Main Line),
# sidelines: [{"id", "name", "tag", "summary", "steps": [(san, tr_note), ...]}, ...]
RAW_LESSONS: List[Dict[str, Any]] = [
    {
        "id": "italian_giuoco",
        "eco": "C50",
        "name": "İtalyan Açılışı (Giuoco Piano)",
        "category": "white_e4",
        "side": "white",
        "difficulty": "Başlangıç",
        "summary": "Hızlı taş gelişimi, güçlü merkez kontrolü ve zayıf f7 karesine baskı üzerine kurulu en temel satranç açılışıdır.",
        "ideas": [
            "Fil c4 karesinden doğrudan siyahın en zayıf noktası olan f7 piyonuna bakar.",
            "c3 hamlesiyle merkezde güçlü d4 piyon sürüşü veya d3 ile sakin konumsal yapı kurulabilir.",
            "Kısa rok sonrası merkez açıldığında kale ve filler hızla oyuna girer.",
        ],
        "trap_tip": "6. d4 exd4 7. cxd4 sonrasında siyahın Fb4+ şahına karşı Fd2 veya Ac3 ile sakin gelişim yapın.",
        "steps": [
            ("e4", "Merkezi kontrol eder, Vezir ve Şah Filinin önünü açar."),
            ("e5", "Siyah da merkezde eşit alan talep eder."),
            ("Nf3", "Atı geliştirerek e5 piyonuna saldırır ve kısa roka hazırlanır."),
            ("Nc6", "e5 piyonunu doğal bir gelişim hamlesiyle korur."),
            ("Bc4", "İtalyan Filini en aktif çapraza çıkarır; hedef f7 karesi!"),
            ("Bc5", "Siyah da filini aktif çapraza geliştirerek f2'ye baskı kurar."),
            ("c3", "Merkezde d4 sürüşünü hazırlar ve filin b3'e güvenli kaçışını açar."),
            ("Nf6", "Atı geliştirir ve beyazın e4 piyonuna karşı saldırı başlatır."),
            ("d4", "Merkezi yararak iki piyonla alan üstünlüğü ve tempo kazanır."),
            ("exd4", "Siyah merkezdeki gerilimi piyonu alarak azaltır."),
            ("cxd4", "Beyaz e4-d4 ikilisiyle güçlü bir merkez kurar ve file saldırır."),
            ("Bb4+", "Siyah fili tempoyla kaçarak şah çeker."),
            ("Bd2", "Şahı kapatır; fil kırışsa bile beyazın gelişimi ve merkezi mükemmel kalır."),
        ],
        "sidelines": [
            {
                "id": "pianissimo",
                "name": "Giuoco Pianissimo (4. d3)",
                "tag": "Konumsal",
                "summary": "Merkezi hemen açmak yerine 4. d3 ile sakin, sağlam ve uzun vadeli şah kanadı manevralarına odaklanan modern büyükusta tercihi.",
                "steps": [
                    ("e4", "Merkezi açar."),
                    ("e5", "Siyah yanıt verir."),
                    ("Nf3", "Gelişim ve e5 baskısı."),
                    ("Nc6", "e5'i korur."),
                    ("Bc4", "İtalyan Fili f7'ye bakar."),
                    ("Bc5", "Klasik yanıt."),
                    ("d3", "Giuoco Pianissimo! e4'ü sağlamlaştırır ve c1 filinin önünü açar."),
                    ("Nf6", "Siyah atını geliştirir."),
                    ("c3", "d4 fikrini saklar ve file b3 kaçışı açar."),
                    ("d6", "Siyah sağlamca e5'i destekler."),
                    ("O-O", "Beyaz şahını güvenceye alır; sırada Abd2-Af1-Ag3 manevrası var."),
                ],
            },
            {
                "id": "two_knights",
                "name": "İki At Savunması (3... Nf6)",
                "tag": "Alternatif",
                "summary": "Siyah 3... Fc5 yerine 3... Af6 ile e4'e karşı saldırır; beyaz 4. d3 ile sakin veya 4. Ag5 ile keskin oynayabilir.",
                "steps": [
                    ("e4", "Merkez kontrolü."),
                    ("e5", "Siyah yanıt verir."),
                    ("Nf3", "e5'e saldırı."),
                    ("Nc6", "e5'i savunur."),
                    ("Bc4", "İtalyan Fili."),
                    ("Nf6", "İki At Savunması! Siyah e4 piyonuna hemen karşı saldırı başlatır."),
                    ("d3", "Modern ve sağlam yanıt: e4'ü korur, tuzak riskine girmeden üstünlük arar."),
                    ("Bc5", "Siyah gelişir."),
                    ("c3", "Fil için b3 karesini ve gelecekte d4 sürüşünü hazırlar."),
                    ("O-O", "Siyah rok yapar."),
                    ("O-O", "Beyaz da şahını güvenceye alır."),
                ],
            },
            {
                "id": "hungarian_defense",
                "name": "Macar Savunması (3... Be7)",
                "tag": "Sağlam",
                "summary": "Siyah 3... Fe7 ile tüm Ag5 ve Evans Gambiti tuzaklarından uzak durur; beyaz 4. d4 ile geniş alan avantajı elde eder.",
                "steps": [
                    ("e4", "Merkez açılışı."),
                    ("e5", "Siyah yanıt verir."),
                    ("Nf3", "Gelişim."),
                    ("Nc6", "e5 savunması."),
                    ("Bc4", "İtalyan Fili."),
                    ("Be7", "Macar Savunması: pasif ama çok sağlam, tüm taktik tuzakları önler."),
                    ("d4", "Beyaz hemen merkezi açarak alan üstünlüğü kazanır!"),
                    ("d6", "Siyah merkezi tutmaya çalışır."),
                    ("Nc3", "Doğal gelişim ve d5 kontrolü."),
                    ("Nf6", "Siyah gelişir."),
                    ("O-O", "Beyaz daha geniş alan ve aktif taşlarla rahat bir oyun elde eder."),
                ],
            },
        ],
    },
    {
        "id": "fried_liver",
        "eco": "C57",
        "name": "Kızarmış Ciğer Saldırısı (Fried Liver)",
        "category": "white_e4",
        "side": "white",
        "difficulty": "Başlangıç",
        "is_gambit": True,
        "summary": "İki At Savunması'na karşı f7 karesine yapılan keskin at fedasıyla siyah şahı tahtanın ortasına çeken agresif bir saldırı açılışıdır.",
        "ideas": [
            "4. Ag5 ile f7 karesine At ve Fil ikilisiyle çift saldırı kurulur.",
            "Siyah 5... Axd5 oynarsa 6. Axf7! fedası Şah'ı merkeze sürükler.",
            "Siyah 5... Aa5 (Polerio) veya 4... Fc5 (Traxler) oynarsa alternatif teoriyi bilmek kritik önem taşır.",
        ],
        "trap_tip": "Siyah 5... Aa5 oynarsa (Polerio savunması) feda yapılmaz; 6. Fb5+ ile oyunu sürdürün.",
        "steps": [
            ("e4", "Merkezi açar."),
            ("e5", "Siyah merkezde karşılık verir."),
            ("Nf3", "e5 piyonuna saldırarak gelişir."),
            ("Nc6", "e5 piyonunu savunur."),
            ("Bc4", "f7 karesini hedef alan İtalyan Filini çıkarır."),
            ("Nf6", "İki At Savunması: siyah e4 piyonuna karşı saldırır."),
            ("Ng5", "Doğrudan f7 karesine çift saldırı başlatır!"),
            ("d5", "Siyah filin f7 yolunu merkez piyonuyla kapatmaya çalışır."),
            ("exd5", "Merkez piyonunu alarak baskıyı sürdürür."),
            ("Nxd5", "Siyah piyonu atla geri alırsa Kızarmış Ciğer fedasına kapı açılır!"),
            ("Nxf7", "Parlak taktik feda! Vezir ve Kaleye çatal atarak siyah şahı almaya zorlar."),
            ("Kxf7", "Siyah şah f7'ye çıkarak tehlikeli biçimde açığa düşer."),
            ("Qf3+", "Şah çeker ve aynı anda d5 atına ikinci kez saldırır!"),
            ("Ke6", "d5 atını koruyabilen tek hamle, ama siyah şah artık merkezde savunmasız."),
            ("Nc3", "d5'teki açmazda kalan ata üçüncü bir saldırı ekler — beyazın atağı yıkıcıdır."),
        ],
        "sidelines": [
            {
                "id": "polerio",
                "name": "Polerio Savunması (5... Na5)",
                "tag": "Ana Savunma",
                "summary": "Siyahın en güçlü cevabı: 5... Axd5 yerine 5... Aa5 ile f7 fedasından kaçınır ve aktif taş oyunu alır.",
                "steps": [
                    ("e4", "Merkez açılışı."),
                    ("e5", "Siyah yanıt verir."),
                    ("Nf3", "Gelişim."),
                    ("Nc6", "e5 savunması."),
                    ("Bc4", "İtalyan Fili."),
                    ("Nf6", "İki At Savunması."),
                    ("Ng5", "f7'ye saldırı."),
                    ("d5", "Yolu keser."),
                    ("exd5", "Piyonu alır."),
                    ("Na5", "Polerio Savunması! Siyah d5'i hemen almaz, c4 filine saldırır."),
                    ("Bb5+", "Beyaz şah çekerek tempoyla fili kaçırır."),
                    ("c6", "Siyah yolu kapatır ve piyon feda eder."),
                    ("dxc6", "Beyaz ekstra piyonu alır."),
                    ("bxc6", "Siyah piyonu geri alır, beyaz fili geri çekerek üstünlüğünü korur."),
                ],
            },
            {
                "id": "traxler",
                "name": "Traxler Karşı Saldırısı (4... Bc5!)",
                "tag": "Tuzak / Gambit",
                "summary": "Siyah f7'yi savunmayı bırakıp 4... Fc5! ile f2'ye çılgın bir karşı saldırı başlatır. 5. Fxf7+ şahı oynatmak 5. Axf7'den çok daha güvenlidir!",
                "steps": [
                    ("e4", "Merkez."),
                    ("e5", "Yanıt."),
                    ("Nf3", "Gelişim."),
                    ("Nc6", "Savunma."),
                    ("Bc4", "f7'ye baskı."),
                    ("Nf6", "İki At."),
                    ("Ng5", "f7'ye çift saldırı."),
                    ("Bc5", "Traxler Karşı Saldırısı! Siyah 5. Axf7? Fxf2+! tuzağını kuruyor!"),
                    ("Bxf7+", "En akıllı ve güvenli yanıt! Şahın rok hakkını bozar, kaostan kaçınır."),
                    ("Ke7", "Siyah şah e7'ye çıkar."),
                    ("Bb3", "Fil güvenli çapraza çekilir — beyaz bir piyon önde ve şahı güvendedir."),
                ],
            },
        ],
    },
    {
        "id": "ruy_lopez",
        "eco": "C78",
        "name": "İspanyol Açılışı (Ruy Lopez)",
        "category": "white_e4",
        "side": "white",
        "difficulty": "Orta",
        "summary": "Dünya şampiyonlarının yüzyıllardır en çok tercih ettiği, uzun vadeli konumsal baskı ve zengin stratejik planlar sunan klasik açılış.",
        "ideas": [
            "3. Fb5 hamlesi e5 piyonunu koruyan c6 atına dolaylı baskı uygular.",
            "Kısa rok, Ke1 ve c3-d4 planıyla güçlü merkez kurulur.",
            "Siyah 3... Af6 (Berlin) veya 4. Fxc6 (Kırışma) varyantlarına sapabilir.",
        ],
        "trap_tip": "4. Fa4 Af6 5. O-O Axe4 oynanırsa (Açık İspanyol) 6. d4 ile merkezi hızla açın.",
        "steps": [
            ("e4", "Merkezi ele geçirir."),
            ("e5", "Siyah simetrik yanıt verir."),
            ("Nf3", "e5'e saldırarak atı geliştirir."),
            ("Nc6", "e5 piyonunu savunur."),
            ("Bb5", "İspanyol Açılışı! c6 atına baskı kurarak e5 piyonunun savunmasını zayıflatır."),
            ("a6", "Morphy Savunması: beyaz file karar vermesini sorar."),
            ("Ba4", "Fil geri çekilerek c6-e8 çaprazındaki baskıyı korur."),
            ("Nf6", "Atı geliştirir ve e4'e saldırır."),
            ("O-O", "Şahı güvenceye alır; e4 piyonu taktik olarak dolaylı korunmaktadır."),
            ("Be7", "Kapalı İspanyol: siyah fili geliştirip roka hazırlanır."),
            ("Re1", "e4 piyonunu sağlamca korur ve e dikeyini kontrol eder."),
            ("b5", "Beyaz fili b3'e iterek a6-b5 alan üstünlüğü kazanır."),
            ("Bb3", "Fil f7'ye bakan güçlü çapraza yerleşir."),
            ("d6", "e5 piyonunu sağlamlaştırır ve c8 filinin yolunu açar."),
            ("c3", "d4 sürüşüne hazırlanır ve file c2 kaçış karesi bırakır."),
        ],
        "sidelines": [
            {
                "id": "berlin",
                "name": "Berlin Savunması (3... Nf6)",
                "tag": "Usta Tercihi",
                "summary": "Kramnik'in Kasparov'a karşı ünlediği kaya gibi sağlam 3... Af6 savunması; beyaz 4. O-O veya 4. d3 ile devam edebilir.",
                "steps": [
                    ("e4", "Merkez."),
                    ("e5", "Yanıt."),
                    ("Nf3", "Gelişim."),
                    ("Nc6", "Savunma."),
                    ("Bb5", "İspanyol Açılışı."),
                    ("Nf6", "Berlin Savunması! Siyah a6 yerine doğrudan e4'e saldırır."),
                    ("O-O", "Beyaz e4'ü bırakıp rok yapar."),
                    ("Nxe4", "Siyah piyonu alır."),
                    ("d4", "Merkezi açar ve e dikeyinden baskı kurar."),
                    ("Nd6", "Siyah atı geri çekip b5 filine saldırır."),
                    ("Bxc6", "Kırışma."),
                    ("dxc6", "Siyah d dikeyini açar."),
                    ("dxe5", "Beyaz piyonu geri alır; meşhur Berlin Oyunsonuna doğru!"),
                ],
            },
            {
                "id": "exchange",
                "name": "Kırışma Varyantı (4. Bxc6)",
                "tag": "Sade & Pratik",
                "summary": "Bobby Fischer'in favorisi! 4. Fxc6 ile siyahın vezir kanadında duble piyon bırakır ve şah kanadı piyon üstünlüğüyle oyunsonu hedefler.",
                "steps": [
                    ("e4", "Merkez."),
                    ("e5", "Yanıt."),
                    ("Nf3", "Gelişim."),
                    ("Nc6", "Savunma."),
                    ("Bb5", "İspanyol."),
                    ("a6", "Morphy Savunması."),
                    ("Bxc6", "Kırışma Varyantı! Siyahın piyon yapısını kalıcı olarak bozar."),
                    ("dxc6", "Siyah c8 filinin önünü açarak alır (bxc6 yerine)."),
                    ("O-O", "Beyaz e5'i hemen almaz (5. Axe5 Vd4!), önce rok yapar."),
                    ("f6", "Siyah e5 piyonunu sağlamca korur."),
                    ("d4", "Beyaz merkezi açarak aktif taş oyunu kazanır."),
                ],
            },
            {
                "id": "open_spanish",
                "name": "Açık İspanyol (5... Nxe4)",
                "tag": "Keskin",
                "summary": "Siyah 5... Fe7 yerine 5... Axe4 ile açık ve dinamik taş savaşını tercih eder.",
                "steps": [
                    ("e4", "Merkez."),
                    ("e5", "Yanıt."),
                    ("Nf3", "Gelişim."),
                    ("Nc6", "Savunma."),
                    ("Bb5", "İspanyol."),
                    ("a6", "Morphy."),
                    ("Ba4", "Geri çekiliş."),
                    ("Nf6", "e4'e saldırı."),
                    ("O-O", "Kısa rok."),
                    ("Nxe4", "Açık İspanyol! Siyah e4 piyonunu cesurca alır."),
                    ("d4", "Beyaz derhal merkezi açar."),
                    ("b5", "Siyah fili kovar."),
                    ("Bb3", "Fil f7'ye nişan alır."),
                    ("d5", "Siyah merkezde aktif taş oyunu kurar."),
                    ("dxe5", "Beyaz piyonu geri alır — çok dinamik bir savaş!"),
                ],
            },
        ],
    },
    {
        "id": "scotch_game",
        "eco": "C45",
        "name": "İskoç Açılışı",
        "category": "white_e4",
        "side": "white",
        "difficulty": "Başlangıç",
        "summary": "3. d4 ile merkezi hemen açan, keskin ve açık konumları seven oyuncular için son derece etkili bir 1. e4 silahı.",
        "ideas": [
            "Merkezi erken açarak beyaz taşlara geniş hareket alanı sağlar.",
            "4. Axd4 ana çizgisinin yanında 4. Fc4 ile keskin İskoç Gambiti de oynanabilir.",
            "Siyahın klasik İspanyol/İtalyan hazırlıklarından kaçınmak için harikadır.",
        ],
        "trap_tip": "4... Fc5 sonrasında 5. Fe3 ile d4 atını koruyun ve siyahın Vf6 baskısına c3 ile yanıt verin.",
        "steps": [
            ("e4", "Merkez kontrolü."),
            ("e5", "Siyah e5 ile karşılık verir."),
            ("Nf3", "Gelişim ve e5 baskısı."),
            ("Nc6", "e5'i savunur."),
            ("d4", "İskoç Açılışı! Merkezi anında zorlar ve e5 piyonunu kırışmaya zorlar."),
            ("exd4", "Siyah merkezde piyon kaybetmemek için almak zorundadır."),
            ("Nxd4", "Beyaz atı merkeze getirir ve açık hatlar kazanır."),
            ("Bc5", "Siyah fili aktif geliştirip d4 atına saldırır."),
            ("Be3", "d4 atını hem korur hem de gelişimini sürdürür."),
            ("Qf6", "d4 atına ikinci saldırıyı ekler."),
            ("c3", "d4 karesini beton gibi sağlamlaştırır!"),
            ("Nge7", "Siyah gelişimini tamamlayıp roka hazırlanır."),
        ],
        "sidelines": [
            {
                "id": "scotch_gambit",
                "name": "İskoç Gambiti (4. Bc4)",
                "tag": "Gambit",
                "summary": "Piyonu hemen geri almak yerine 4. Fc4 ile f7'ye yönelen, çok hızlı gelişim ve şah kanadı saldırısı veren keskin gambit.",
                "steps": [
                    ("e4", "Merkez."),
                    ("e5", "Yanıt."),
                    ("Nf3", "Gelişim."),
                    ("Nc6", "Savunma."),
                    ("d4", "İskoç Açılışı."),
                    ("exd4", "Piyon alınır."),
                    ("Bc4", "İskoç Gambiti! Piyonu hemen geri almak yerine f7'ye bakar ve rok hızı kazanır."),
                    ("Nf6", "Siyah gelişir ve e4'e saldırır."),
                    ("e5", "Atı hemen rahatsız eder!"),
                    ("d5", "Siyahın en iyi karşı hamlesi."),
                    ("Bb5", "c6 atını açmaza alır."),
                    ("Ne4", "Siyah at merkeze zıplar; keskin ve eğlenceli oyun!"),
                ],
            },
            {
                "id": "scotch_schmidt",
                "name": "Schmidt Varyantı (4... Nf6)",
                "tag": "Alternatif",
                "summary": "Siyah 4... Fc5 yerine 4... Af6 oynarsa 5. Axc6 bxc6 6. e5 ile güçlü alan üstünlüğü alınır.",
                "steps": [
                    ("e4", "Merkez."),
                    ("e5", "Yanıt."),
                    ("Nf3", "Gelişim."),
                    ("Nc6", "Savunma."),
                    ("d4", "İskoç."),
                    ("exd4", "Alış."),
                    ("Nxd4", "At merkeze gelir."),
                    ("Nf6", "Schmidt Varyantı: siyah hemen e4'e saldırır."),
                    ("Nxc6", "Beyaz atı kırışıp siyahın piyon yapısını bozar."),
                    ("bxc6", "Siyah merkeze doğru alır."),
                    ("e5", "f6 atını tempoyla kovar!"),
                    ("Qe7", "Siyah açmazla e5 piyonunu durdurur."),
                    ("Qe2", "Açmazı kırar ve rahat gelişim sağlar."),
                ],
            },
        ],
    },
    {
        "id": "vienna_gambit",
        "eco": "C29",
        "name": "Viyana Gambiti",
        "category": "white_e4",
        "side": "white",
        "difficulty": "Orta",
        "is_gambit": True,
        "summary": "2. Ac3 ardından 3. f4 sürüşüyle f dikeyini hızla açan, şah kanadından agresif hücum arayan oyuncuların favorisi.",
        "ideas": [
            "f4 sürüşü siyahın e5 merkezini parçalamayı hedefler.",
            "Siyah exf4 alırsa 4. e5! ile f6 atı geri kovulur ve büyük alan kazanılır.",
            "Siyah 2... Ac6 (Kopya) oynarsa 3. Fc4 veya 3. f4 ile çok rahat oyun kurulur.",
        ],
        "trap_tip": "3... exf4?? siyah için tehlikelidir; 4. e5! sonrası atın güvenli bir karesi kalmaz.",
        "steps": [
            ("e4", "Merkez piyonu."),
            ("e5", "Siyah merkezde karşılık verir."),
            ("Nc3", "Viyana Oyunu: e4'ü korur ve f4 sürüşünün önünü açık bırakır."),
            ("Nf6", "Siyah gelişerek e4'e saldırır."),
            ("f4", "Viyana Gambiti! Merkezdeki e5 kalesine yandan darbe vurur."),
            ("d5", "Siyahın en doğru yanıtı: merkezde karşı darbe!"),
            ("fxe5", "e5 piyonunu alır ve f6 atına saldırır."),
            ("Nxe4", "Siyah at merkeze zıplar."),
            ("Nf3", "Vezir h4+ tehdidini keser ve gelişimi sürdürür."),
            ("Bc5", "Siyah f2 karesini hedef alarak gelişir."),
            ("d4", "Merkezi kapatır ve siyah fili tempoyla geri iter."),
        ],
        "sidelines": [
            {
                "id": "vienna_accepted_trap",
                "name": "Kabul Edilen Tuzak (3... exf4?)",
                "tag": "Tuzak!",
                "summary": "Siyah f4 piyonunu açgözlülükle alırsa 4. e5! ile at başlangıç karesine (g8) geri kovulur ve beyaz ezici üstünlük kazanır!",
                "steps": [
                    ("e4", "Merkez."),
                    ("e5", "Yanıt."),
                    ("Nc3", "Viyana."),
                    ("Nf6", "Gelişim."),
                    ("f4", "Viyana Gambiti!"),
                    ("exf4", "Siyah tuzağa düşüp piyonu kabul ediyor!"),
                    ("e5", "Yıkıcı sürüş! f6 atının gidecek güvenli bir ileri karesi yok!"),
                    ("Ng8", "At utanç içinde g8'e geri dönmek zorunda."),
                    ("Nf3", "Vh4+ tehdidini kesip gelişir."),
                    ("d6", "Siyah merkezi açmaya çalışır."),
                    ("d4", "Beyaz dev merkez ve ezici gelişim üstünlüğü elde etti!"),
                ],
            },
            {
                "id": "vienna_copycat",
                "name": "Kopya Varyantı (2... Nc6)",
                "tag": "Alternatif",
                "summary": "Siyah 2... Af6 yerine 2... Ac6 oynarsa 3. Fc4 ardından Vg4 veya f4 ile şah kanadına keskin baskı kurulur.",
                "steps": [
                    ("e4", "Merkez."),
                    ("e5", "Yanıt."),
                    ("Nc3", "Viyana."),
                    ("Nc6", "Max Lange / Kopya savunması."),
                    ("Bc4", "f7'yi hedef alır."),
                    ("Nf6", "Siyah gelişir."),
                    ("d3", "e4'ü destekler ve f4 hazırlığı yapar."),
                    ("Bc5", "Siyah gelişir."),
                    ("f4", "Gecikmeli Viyana Gambiti — şimdi f dikeyi mükemmel açılıyor!"),
                ],
            },
        ],
    },
    {
        "id": "evans_gambit",
        "eco": "C51",
        "name": "Evans Gambiti",
        "category": "white_e4",
        "side": "white",
        "difficulty": "Orta",
        "is_gambit": True,
        "summary": "4. b4! piyon fedasıyla tempo üstüne tempo kazanarak şah kanadına fırtına gibi saldırı başlatan romantik klasik gambit.",
        "ideas": [
            "Bir kanat piyonu feda edilerek c3 ve d4 tempo ile oynanır.",
            "a3-f8 çaprazı açılır ve beyaz fil siyahın rokunu engelleyebilir.",
            "Siyah gambiti reddederse (4... Fb6) 5. a4 ile vezir kanadında büyük alan kazanılır.",
        ],
        "trap_tip": "4... Fxb4 5. c3 Fa5 6. d4 exd4 7. O-O sonrası taş gelişimini piyonu geri almaktan önde tutun.",
        "steps": [
            ("e4", "Merkez kontrolü."),
            ("e5", "Siyah yanıt verir."),
            ("Nf3", "Gelişim."),
            ("Nc6", "e5'i korur."),
            ("Bc4", "İtalyan Fili."),
            ("Bc5", "Siyah fili çıkar."),
            ("b4", "Evans Gambiti! Filin dikkatini dağıtarak c3-d4 için büyük tempo kazanır."),
            ("Bxb4", "Siyah gambit piyonunu kabul eder."),
            ("c3", "Filin üzerine gelerek d4 sürüşüne hazırlanır."),
            ("Ba5", "Siyah fili güvenli kareye çeker."),
            ("d4", "Merkezi anında parçalar!"),
            ("exd4", "Siyah piyonu alır."),
            ("O-O", "Beyaz taşlarını fırtına gibi geliştirir; siyah şah hâlâ merkezdedir."),
        ],
        "sidelines": [
            {
                "id": "evans_declined",
                "name": "Reddedilen Evans (4... Bb6)",
                "tag": "Alternatif",
                "summary": "Siyah piyonu almaktan çekinip 4... Fb6'ya çekilirse beyaz 5. a4 ile bedava alan ve fil tuzağı tehditleri kazanır.",
                "steps": [
                    ("e4", "Merkez."),
                    ("e5", "Yanıt."),
                    ("Nf3", "Gelişim."),
                    ("Nc6", "Savunma."),
                    ("Bc4", "İtalyan Fili."),
                    ("Bc5", "Siyah fil."),
                    ("b4", "Evans Gambiti!"),
                    ("Bb6", "Reddedilen Evans: siyah riske girmez."),
                    ("a4", "a5 ile fili sıkıştırma tehdidi!"),
                    ("a6", "Siyah file a7 kaçış yeri açar."),
                    ("Nc3", "Hızlı gelişim ve güçlü vezir kanadı alanı."),
                ],
            },
            {
                "id": "evans_bc5",
                "name": "5... Bc5 Çekilişi",
                "tag": "Klasik",
                "summary": "Siyah 5... Fa5 yerine 5... Fc5'e çekilirse 6. d4 exd4 7. O-O ile merkez doğrudan beyazın eline geçer.",
                "steps": [
                    ("e4", "Merkez."),
                    ("e5", "Yanıt."),
                    ("Nf3", "Gelişim."),
                    ("Nc6", "Savunma."),
                    ("Bc4", "İtalyan Fili."),
                    ("Bc5", "Siyah fil."),
                    ("b4", "Evans Gambiti."),
                    ("Bxb4", "Kabul."),
                    ("c3", "Tempo."),
                    ("Bc5", "Siyah fili c5'e çeker."),
                    ("d4", "Merkeze tam darbe!"),
                    ("exd4", "Alış."),
                    ("O-O", "Beyazın tüm taşları aktif; e4-d4 merkezi rakibi ezer."),
                ],
            },
        ],
    },
    {
        "id": "kings_gambit",
        "eco": "C33",
        "name": "Şah Gambiti (King's Gambit)",
        "category": "white_e4",
        "side": "white",
        "difficulty": "Orta",
        "is_gambit": True,
        "summary": "Paul Morphy ve Boris Spassky'nin romantik efsanesi! 2. f4 ile 2. hamleden f dikeyini açıp şah kanadına amansız saldırı başlatır.",
        "ideas": [
            "2. f4 siyahın merkez e5 piyonunu saptırır ve d4 ile tam merkez kurma fırsatı verir.",
            "3. Af3 hamlesi siyahın Vh4+ şahını keser ve kısa rok sonrası kaleyi f dikeyine koyar.",
            "Siyah 2... d5 (Falkbeer) ile karşı saldırıya geçerse sakin gelişimle piyon üstünlüğü korunur.",
        ],
        "trap_tip": "Kabul edilen Şah Gambiti'nde 3. Af3 oynamadan 3. Fc4? oynarsanız 3... Vh4+ ile rok hakkınızı kaybedebilirsiniz — ama bu bile 'Fil Gambiti' olarak keskin bir silahtır!",
        "steps": [
            ("e4", "Merkezi açar."),
            ("e5", "Siyah karşılık verir."),
            ("f4", "Şah Gambiti! 2. hamleden tahtayı ateşe veren klasik piyon fedası."),
            ("exf4", "Kabul Edilmiş Şah Gambiti."),
            ("Nf3", "Vh4+ şahını önler ve d4 hazırlığına başlar."),
            ("g5", "Siyah f4 piyonunu inatla savunmaya çalışır."),
            ("Bc4", "f7 karesine nişan alır ve kısa roka hazırlanır."),
            ("Bg7", "Siyah fili geliştirir."),
            ("O-O", "Beyaz kale f dikeyine yerleşti — f4 piyonuna tam baskı!"),
            ("h6", "Siyah g5'i destekler."),
            ("d4", "Beyaz kusursuz e4-d4 merkezi kurdu; atak başlıyor!"),
        ],
        "sidelines": [
            {
                "id": "falkbeer",
                "name": "Falkbeer Karşı Gambiti (2... d5)",
                "tag": "Karşı Saldırı",
                "summary": "Siyah f4'ü almak yerine 2... d5 ile merkezde kendi gambitini başlatır.",
                "steps": [
                    ("e4", "Merkez."),
                    ("e5", "Yanıt."),
                    ("f4", "Şah Gambiti!"),
                    ("d5", "Falkbeer Karşı Gambiti: siyah merkezde saldırıya geçer."),
                    ("exd5", "Beyaz merkez piyonunu alır."),
                    ("e4", "Siyah f3 karesini kapatmaya çalışır."),
                    ("d3", "e4 piyonunu hemen sorgular."),
                    ("Nf6", "Siyah gelişir."),
                    ("dxe4", "Beyaz piyonu kırışır."),
                    ("Nxe4", "Dinamik ve açık bir ortaoyun doğar."),
                ],
            },
            {
                "id": "kg_declined",
                "name": "Reddedilen Şah Gambiti (2... Bc5)",
                "tag": "Klasik",
                "summary": "Siyah 2... Fc5 ile f4 piyonunu almaz ve beyazın kısa rokunu engeller.",
                "steps": [
                    ("e4", "Merkez."),
                    ("e5", "Yanıt."),
                    ("f4", "Şah Gambiti."),
                    ("Bc5", "Reddedilen Şah Gambiti: fil g1 karesini keser."),
                    ("Nf3", "e5'e saldırarak gelişir."),
                    ("d6", "Siyah e5'i korur."),
                    ("c3", "d4 sürüşünü hazırlar."),
                    ("Nf6", "Siyah gelişir."),
                    ("d4", "Beyaz güçlü merkez kurar."),
                ],
            },
        ],
    },
    {
        "id": "ponziani_opening",
        "eco": "C44",
        "name": "Ponziani Açılışı (3. c3)",
        "category": "white_e4",
        "side": "white",
        "difficulty": "Başlangıç",
        "summary": "3. c3 ile hazırlıksız rakipleri şaşırtan, 4. d4 merkez kırışı ve Va4 açmaz tuzaklarıyla dolu son derece pratik bir 1. e4 silahı!",
        "ideas": [
            "3. c3 hemen 4. d4 ile ideal e4-d4 merkezini kurmayı tehdit eder.",
            "Siyah 3... Af6 oynarsa 4. d4 Axe4 5. d5! ile atı kovup e5 piyonunu alırsınız.",
            "Az bilinen ama öğrenmesi çok kolay ve kulüp seviyesinde yüksek kazanma oranına sahiptir.",
        ],
        "trap_tip": "Siyah 3... Fc5? oynarsa 4. d4 exd4 5. cxd4 Fb4+ 6. Fd2 sonrası beyaz muazzam bir merkeze sahip olur!",
        "steps": [
            ("e4", "Merkez açılışı."),
            ("e5", "Siyah yanıt verir."),
            ("Nf3", "e5'e saldırır."),
            ("Nc6", "e5'i korur."),
            ("c3", "Ponziani Açılışı! Sessiz görünür ama 4. d4 ve Va4 tuzaklarıyla doludur."),
            ("Nf6", "Siyahın en popüler yanıtı: e4 piyonuna karşı saldırır."),
            ("d4", "Merkezi anında açar!"),
            ("Nxe4", "Siyah e4 piyonunu alır."),
            ("d5", "c6 atını tempoyla kovar!"),
            ("Ne7", "Siyah at geri çekilir."),
            ("Nxe5", "Beyaz piyonu geri alır ve aktif taşlarla rahat oyun kurar."),
        ],
        "sidelines": [
            {
                "id": "ponziani_d5",
                "name": "Merkez Karşı Saldırısı (3... d5)",
                "tag": "Ana Savunma",
                "summary": "Siyahın teorik olarak en keskin yanıtı 3... d5'tir; beyaz 4. Va4 ile c6 atını açmaza alıp e5'e baskı kurar!",
                "steps": [
                    ("e4", "Merkez."),
                    ("e5", "Yanıt."),
                    ("Nf3", "Gelişim."),
                    ("Nc6", "Savunma."),
                    ("c3", "Ponziani!"),
                    ("d5", "Siyah 4. d4'e izin vermeden kendi d5'ini sürer."),
                    ("Qa4", "İmza hamle! c6 atını açmaza alır, e5 piyonunu ve d5'i baskılar."),
                    ("f6", "Siyah e5 piyonunu korur."),
                    ("Bb5", "c6 atına ikinci baskı!"),
                    ("Nge7", "Siyah atı destekler."),
                    ("exd5", "Beyaz merkezi açar ve aktif taş oyunu alır."),
                ],
            },
        ],
    },
    {
        "id": "sicilian_alapin",
        "eco": "B22",
        "name": "Sicilya Savunması — Alapin (2. c3)",
        "category": "white_e4",
        "side": "white",
        "difficulty": "Başlangıç",
        "summary": "Sicilya Savunması'nın dev teorisine boğulmadan 2. c3 ve 3. d4 ile temiz, sağlam ve aktif bir merkez kurmanın en pratik yolu!",
        "ideas": [
            "2. c3 hamlesi 3. d4 sürüşünü piyonla destekleyerek tam merkez kurmayı amaçlar.",
            "Siyah 2... Af6 oynarsa 3. e5 Ad5 4. d4 ile alan üstünlüğü kazanılır.",
            "Siyah 2... d5 oynarsa 3. exd5 Vxd5 4. d4 ile temiz gelişim elde edilir.",
        ],
        "trap_tip": "2... d5 3. exd5 Vxd5 4. d4 Af6 5. Af3 Fg4? sonrası 6. Fe2 ve c4/O-O ile siyah veziri tempo kazanarak kovalayın.",
        "steps": [
            ("e4", "Merkez açılışı."),
            ("c5", "Sicilya Savunması."),
            ("c3", "Alapin Varyantı! Sicilya oyuncularını kendi teorilerinden çıkarır."),
            ("Nf6", "Siyah e4'e saldırarak gelişir."),
            ("e5", "Atı hemen kovar ve şah kanadında alan kazanır!"),
            ("Nd5", "Siyah at merkeze yerleşir."),
            ("d4", "Güçlü merkez kurulur."),
            ("cxd4", "Siyah merkezde kırışır."),
            ("Nf3", "Gelişim (cxd4 yerine önce atı çıkarır)."),
            ("Nc6", "Siyah gelişir."),
            ("cxd4", "Beyaz mükemmel merkez ve kolay taş gelişimi elde etti!"),
        ],
        "sidelines": [
            {
                "id": "alapin_d5",
                "name": "2... d5 Yanıtı",
                "tag": "Ana Savunma",
                "summary": "Siyah 2... d5 ile merkezi hemen eşitlemek ister; 3. exd5 Vxd5 4. d4 sonrası beyaz kolay ve enerjik bir oyun elde eder.",
                "steps": [
                    ("e4", "Merkez."),
                    ("c5", "Sicilya."),
                    ("c3", "Alapin."),
                    ("d5", "Siyah derhal merkezi vurur."),
                    ("exd5", "Beyaz piyonu alır."),
                    ("Qxd5", "Siyah vezirle geri alır."),
                    ("d4", "Merkez kontrolü."),
                    ("Nf6", "Gelişim."),
                    ("Nf3", "Beyaz doğalca gelişir; sırada Fe2, O-O ve c4/Fe3 var."),
                ],
            },
        ],
    },
    {
        "id": "sicilian_najdorf",
        "eco": "B90",
        "name": "Sicilya Savunması — Najdorf",
        "category": "black_e4",
        "side": "black",
        "difficulty": "İleri",
        "summary": "Siyahın 1. e4'e karşı kazanmak için oynadığı en keskin ve en derin asimetrik savunma sistemi.",
        "ideas": [
            "5... a6 hamlesi b5 karesini (Fb5/Ab5) kontrol eder ve ...e5 ile ...b5 planlarını hazırlar.",
            "Siyah yarı-açık c dikeyinden vezir kanadı karşı oyunu kurar.",
            "Beyazın 6. Fe3 (İngiliz), 6. Fg5 (Keskin) veya 6. Fe2 (Klasik) yanıtlarına karşı planlarınızı tanıyın.",
        ],
        "trap_tip": "6. Fe3 e5 oynadığınızda d5 karesi zayıflar ama siyahın dinamik taş oyunu bunu fazlasıyla dengeler.",
        "steps": [
            ("e4", "Beyaz şah piyonunu sürer."),
            ("c5", "Sicilya Savunması: asimetrik oyun ve d4 karesine yandan kontrol!"),
            ("Nf3", "d4 sürüşüne hazırlanır."),
            ("d6", "e5 karesini kontrol eder ve c8 filinin yolunu açar."),
            ("d4", "Açık Sicilya: beyaz merkezi açar."),
            ("cxd4", "Siyah merkez piyonuna karşılık kanat piyonunu kırışır (ekstra merkez piyonu avantajı)."),
            ("Nxd4", "Beyaz at merkezde konumlanır."),
            ("Nf6", "e4 piyonuna saldırarak gelişir."),
            ("Nc3", "e4 piyonunu korur."),
            ("a6", "Najdorf imzası! b5 karesini korur, ...e5 ve ...b5 planlarını hazırlar."),
            ("Be3", "İngiliz Saldırısı hazırlığı."),
            ("e5", "Merkezde alan kazanır ve d4 atını geri iter."),
            ("Nb3", "Beyaz at geri çekilir."),
            ("Be6", "d5 karesini kontrol ederek sağlam gelişim tamamlanır."),
        ],
        "sidelines": [
            {
                "id": "najdorf_bg5",
                "name": "6. Bg5 Ana Keskin Varyant",
                "tag": "Keskin",
                "summary": "Bobby Fischer döneminin en fırtınalı varyantı: 6. Fg5'e karşı 6... e6 ile kaya gibi savunup ...Vb6 veya ...Fe7 oynanır.",
                "steps": [
                    ("e4", "Merkez."),
                    ("c5", "Sicilya."),
                    ("Nf3", "Gelişim."),
                    ("d6", "e5 kontrolü."),
                    ("d4", "Açık Sicilya."),
                    ("cxd4", "Kırışım."),
                    ("Nxd4", "At merkezi alır."),
                    ("Nf6", "e4'e saldırı."),
                    ("Nc3", "Savunma."),
                    ("a6", "Najdorf!"),
                    ("Bg5", "En keskin deneme: f6 atına baskı."),
                    ("e6", "Siyah e5 yerine e6 ile d5 karesini sağlam tutar!"),
                    ("f4", "Beyaz e5 sürüşü hazırlar."),
                    ("Be7", "Açmazı kırar ve rok hazırlığı yapar."),
                ],
            },
            {
                "id": "najdorf_be2",
                "name": "6. Be2 Klasik Varyant",
                "tag": "Konumsal",
                "summary": "Karpov'un favorisi 6. Fe2'ye karşı siyah yine 6... e5 ile rahatça alan ve aktif oyun kazanır.",
                "steps": [
                    ("e4", "Merkez."),
                    ("c5", "Sicilya."),
                    ("Nf3", "Gelişim."),
                    ("d6", "Merkez."),
                    ("d4", "Açık Sicilya."),
                    ("cxd4", "Kırışım."),
                    ("Nxd4", "At."),
                    ("Nf6", "Gelişim."),
                    ("Nc3", "Savunma."),
                    ("a6", "Najdorf."),
                    ("Be2", "Sakin ve sağlam gelişim."),
                    ("e5", "Siyah d4 atını kovar."),
                    ("Nb3", "At çekilir."),
                    ("Be7", "Siyah hızla kısa roka hazırlanır."),
                ],
            },
        ],
    },
    {
        "id": "sicilian_dragon",
        "eco": "B70",
        "name": "Sicilya Savunması — Ejderha",
        "category": "black_e4",
        "side": "black",
        "difficulty": "Orta",
        "summary": "g6-Fg7 fianchetto filinin uzun çaprazda ateş saçtığı, karşılıklı roklarla nefes kesen taktik savaşlar doğuran savunma.",
        "ideas": [
            "g7'deki 'Ejderha Fili' tüm h8-a1 çaprazına ve beyazın vezir kanadına hükmeder.",
            "Siyah ...Kc8 ve ...Ac4 / ...Kxc3 kalite fedalarıyla karşı saldırı kurar.",
            "4... g6 ile Hızlandırılmış Ejderha oynayarak Yugoslav Saldırısından kaçınabilirsiniz!",
        ],
        "trap_tip": "Beyazın h4-h5 ve Fh6 (Ejderha Filini kırışma) planına karşı c dikeyinden hızlı karşı saldırı başlatın.",
        "steps": [
            ("e4", "Merkez açılışı."),
            ("c5", "Sicilya Savunması."),
            ("Nf3", "Gelişim."),
            ("d6", "Merkezi destekler."),
            ("d4", "Açık Sicilya."),
            ("cxd4", "Piyon kırışımı."),
            ("Nxd4", "At merkezi alır."),
            ("Nf6", "e4 piyonuna saldırır."),
            ("Nc3", "e4'ü korur."),
            ("g6", "Ejderha Varyantı! Filin g7 uzun çaprazına yerleşmesinin önünü açar."),
            ("Be3", "Beyaz Yugoslav Saldırısı kurulumuna gider."),
            ("Bg7", "Ejderha Fili uzun çapraza yerleşir!"),
            ("f3", "g4 karesini korur ve Vd2-O-O-O planını destekler."),
            ("O-O", "Siyah şahını güvenceye alır ve vezir kanadı karşı oyununa hazırlanır."),
        ],
        "sidelines": [
            {
                "id": "accelerated_dragon",
                "name": "Hızlandırılmış Ejderha (2... Nc6 & 4... g6)",
                "tag": "Pratik Alternatif",
                "summary": "d6'yı geciktirerek tek hamlede ...d5 sürme şansı kazanır ve Yugoslav Saldırısından ustaca sıyrılır!",
                "steps": [
                    ("e4", "Merkez."),
                    ("c5", "Sicilya."),
                    ("Nf3", "Gelişim."),
                    ("Nc6", "d6 yerine önce at gelişir!"),
                    ("d4", "Açık Sicilya."),
                    ("cxd4", "Kırışım."),
                    ("Nxd4", "At."),
                    ("g6", "Hızlandırılmış Ejderha! Siyah gerektiğinde tek hamlede ...d5 sürebilir."),
                    ("Nc3", "Gelişim."),
                    ("Bg7", "Uzun çapraz kontrolü ve d4 atına baskı!"),
                    ("Be3", "d4'ü destekler."),
                    ("Nf6", "Siyah kısa roka hazır."),
                ],
            },
        ],
    },
    {
        "id": "caro_kann",
        "eco": "B18",
        "name": "Caro-Kann Savunması (Klasik)",
        "category": "black_e4",
        "side": "black",
        "difficulty": "Başlangıç",
        "summary": "Son derece sağlam piyon yapısına sahip, c8 filini içeride hapsetmeden gelişen güvenilir ve öğretici bir savunma.",
        "ideas": [
            "1... c6 hamlesi 2... d5 sürüşünü destekler.",
            "Fransız Savunması'nın aksine açık renkli c8 fili e6 oynamadan önce f5'e çıkarılır!",
            "Beyazın 3. e5 (İlerleme) ve 3. exd5 (Kırışma) alternatiflerine karşı net planlar bilinmelidir.",
        ],
        "trap_tip": "3... dxe4 4. Axe4 Ff5 sonrası 5. Ag3 Fg6'ya çekilin; h4 tehdidine mutlaka ...h6 ile kaçış deliği açın!",
        "steps": [
            ("e4", "Beyaz merkez piyonu."),
            ("c6", "Caro-Kann Savunması: sağlamca d5 sürüşünü hazırlar."),
            ("d4", "Beyaz tam merkez kurar."),
            ("d5", "Merkeze doğrudan meydan okur."),
            ("Nc3", "e4 piyonunu korur."),
            ("dxe4", "Merkezdeki gerilimi çözer."),
            ("Nxe4", "Beyaz at merkezde aktifleşir."),
            ("Bf5", "Klasik Caro-Kann! c8 filini e6'dan önce dışarı çıkararak atı rahatsız eder."),
            ("Ng3", "Beyaz at tempo kazanarak file saldırır."),
            ("Bg6", "Fil sağlam çapraza geri çekilir."),
            ("h4", "Beyaz h5 sürerek fili sıkıştırmak ister!"),
            ("h6", "Kritik hamle! Fil için h7 karesinde güvenli kaçış yuvası açar."),
            ("Nf3", "Beyaz gelişir."),
            ("Nd7", "Siyah f6 atını destekler ve ...e6, ...Agf6, ...Fe7 ile kaya gibi konum kurar."),
        ],
        "sidelines": [
            {
                "id": "caro_advance",
                "name": "İlerleme Varyantı (3. e5)",
                "tag": "En Popüler",
                "summary": "Günümüzde en sık karşılaşılan Caro-Kann devamı! Siyah 3... Ff5 ile fili dışarı çıkarıp ...e6 ve ...c5 ile beyaz merkezi deler.",
                "steps": [
                    ("e4", "Merkez."),
                    ("c6", "Caro-Kann."),
                    ("d4", "Tam merkez."),
                    ("d5", "Karşı darbe."),
                    ("e5", "İlerleme Varyantı: beyaz alan kazanır."),
                    ("Bf5", "Harika! c8 fili piyon zincirinin dışında aktif."),
                    ("Nf3", "Kısa Varyant: sağlam gelişim."),
                    ("e6", "Piyon yapısını tamamlar."),
                    ("Be2", "Beyaz roka hazırlanır."),
                    ("c5", "d4 piyon tabanına darbe vurur!"),
                ],
            },
            {
                "id": "caro_exchange",
                "name": "Kırışma Varyantı (3. exd5)",
                "tag": "Sakin",
                "summary": "Beyaz 3. exd5 ile merkezi sadeleştirir; siyah c8 filini f5/g4'e rahatça çıkarıp simetrik ama esnek bir oyun kurar.",
                "steps": [
                    ("e4", "Merkez."),
                    ("c6", "Caro-Kann."),
                    ("d4", "Merkez."),
                    ("d5", "Karşı darbe."),
                    ("exd5", "Kırışma Varyantı."),
                    ("cxd5", "Siyah yarı-açık c dikeyini kazanır."),
                    ("Bd3", "Beyaz fili aktif çıkarır."),
                    ("Nc6", "d4 piyonuna hemen baskı!"),
                    ("c3", "d4'ü korur."),
                    ("Nf6", "Doğal gelişim; ardından ...Fg4 veya ...Vc7."),
                ],
            },
        ],
    },
    {
        "id": "french_advance",
        "eco": "C02",
        "name": "Fransız Savunması (İlerleme)",
        "category": "black_e4",
        "side": "black",
        "difficulty": "Orta",
        "summary": "Siyahın 1... e6 ve 2... d5 ile sağlam bir duvar kurup ardından ...c5 ve ...Vb6 ile beyazın d4 piyon zincirini çökerttiği klasik savunma.",
        "ideas": [
            "Piyon zincirinin tabanı olan d4 karesine ...c5, ...Ac6 ve ...Vb6 ile yoğun baskı kurulur.",
            "c5 hamlesi Fransız Savunması'nın kalbidir — asla geciktirmeyin!",
            "Beyaz 3. Ac3 oynarsa keskin 3... Fb4 (Winawer) veya 3... Af6 (Klasik) seçenekleriniz hazırdır.",
        ],
        "trap_tip": "Beyazın b2 piyonunu hemen almadan önce taşlarınızın sıkışmamasına dikkat edin; d4 baskısını sürekli koruyun.",
        "steps": [
            ("e4", "Merkez piyonu."),
            ("e6", "Fransız Savunması: d5'i destekler."),
            ("d4", "Beyaz merkezi ele geçirir."),
            ("d5", "e4 piyonuna saldırır."),
            ("e5", "İlerleme Varyantı: beyaz alan kazanır ama sabit bir d4-e5 zinciri oluşturur."),
            ("c5", "Piyon zincirinin tabanı olan d4'e anında saldırı!"),
            ("c3", "Beyaz d4 tabanını destekler."),
            ("Nc6", "d4'e ikinci saldırı eklenir."),
            ("Nf3", "Beyaz d4'ü bir kez daha korur."),
            ("Qb6", "d4'e üçüncü saldırı ve b2 piyonuna baskı!"),
            ("a3", "Beyaz b4 sürerek alan kazanmak ister."),
            ("c4", "Siyah vezir kanadını kilitleyip b3 karesini zayıflatır."),
        ],
        "sidelines": [
            {
                "id": "french_winawer",
                "name": "Winawer Varyantı (3. Nc3 Bb4)",
                "tag": "Keskin",
                "summary": "3. Ac3'e karşı siyah 3... Fb4 ile atı açmaza alır ve asimetrik, nefes kesen bir taktik mücadele başlatır.",
                "steps": [
                    ("e4", "Merkez."),
                    ("e6", "Fransız."),
                    ("d4", "Merkez."),
                    ("d5", "Saldırı."),
                    ("Nc3", "e4'ü korur."),
                    ("Bb4", "Winawer Varyantı! c3 atını açmaza alıp e4 piyonunu tehdit eder."),
                    ("e5", "Beyaz e4'ü kurtarıp alan kazanır."),
                    ("c5", "Anında d4 merkezine saldırı!"),
                    ("a3", "Fili sorgular."),
                    ("Bxc3+", "Siyah beyazın vezir kanadında duble piyon bırakır."),
                    ("bxc3", "Keskin ve çift taraflı ortaoyun!"),
                ],
            },
            {
                "id": "french_exchange",
                "name": "Kırışma Varyantı (3. exd5)",
                "tag": "Sade",
                "summary": "Beyaz 3. exd5 ile simetrik ve açık bir konuma geçer — c8 filiniz artık özgürdür!",
                "steps": [
                    ("e4", "Merkez."),
                    ("e6", "Fransız."),
                    ("d4", "Merkez."),
                    ("d5", "Saldırı."),
                    ("exd5", "Kırışma Varyantı."),
                    ("exd5", "c8 filinin yolu tamamen açıldı!"),
                    ("Nf3", "Gelişim."),
                    ("Bd6", "Aktif çapraz."),
                    ("Bd3", "Beyaz da gelişir."),
                    ("Nf6", "Hızlı rok ve rahat eşitlik."),
                ],
            },
        ],
    },
    {
        "id": "scandinavian",
        "eco": "B01",
        "name": "İskandinav Savunması",
        "category": "black_e4",
        "side": "black",
        "difficulty": "Başlangıç",
        "summary": "İlk hamleden 1... d5 ile merkezi sadeleştiren, öğrenmesi kolay ve siyah için çok net gelişim planları sunan pratik bir savunma.",
        "ideas": [
            "2... Vxd5 3. Ac3 Va5 sonrası vezir a5'te güvendedir ve gerektiğinde c7/d8'e döner.",
            "Veziri erken çıkarmak istemiyorsanız 2... Af6 (Modern İskandinav) harika bir alternatiftir!",
            "Az teoriyle sağlam ve sürprizlerle dolu bir ortaoyuna ulaşılır.",
        ],
        "trap_tip": "Veziri erken kaybetmemek için 3... Va5 sonrasında c6 ile vezire c7 kaçış yolunu mutlaka açın.",
        "steps": [
            ("e4", "Beyaz şah piyonu."),
            ("d5", "İskandinav Savunması! İlk hamleden e4 piyonuna saldırır."),
            ("exd5", "Beyaz piyonu alır."),
            ("Qxd5", "Siyah piyonu vezirle geri alır."),
            ("Nc3", "Beyaz vezire saldırarak gelişir."),
            ("Qa5", "Vezir aktif ama güvenli a5 karesine çekilir."),
            ("d4", "Beyaz merkezi kurar."),
            ("Nf6", "Siyah gelişir ve d5/e4 karelerini kontrol eder."),
            ("Nf3", "Beyaz şah atını geliştirir."),
            ("c6", "Vezire c7 kaçış yolu açar ve d5 karesini tutar."),
            ("Bc4", "Beyaz aktif gelişim yapar."),
            ("Bf5", "Siyah c8 filini e6'dan önce dışarı çıkarır — kusursuz gelişim!"),
        ],
        "sidelines": [
            {
                "id": "scandi_modern",
                "name": "Modern İskandinav (2... Nf6)",
                "tag": "Aktif",
                "summary": "Veziri tempo kaybetmeden oyunda tutar; 2... Af6 ile piyonu atla geri almayı hedefler.",
                "steps": [
                    ("e4", "Merkez."),
                    ("d5", "İskandinav."),
                    ("exd5", "Alış."),
                    ("Nf6", "Modern İskandinav: vezire tempo vermeden atı geliştirir!"),
                    ("d4", "Beyaz merkezi kurar."),
                    ("Nxd5", "At merkezde aktif."),
                    ("Nf3", "Gelişim."),
                    ("Bg4", "f3 atına açmaz ve aktif gelişim."),
                ],
            },
            {
                "id": "scandi_qd6",
                "name": "Gubinsky-Melts (3... Qd6)",
                "tag": "Sağlam",
                "summary": "3... Va5 yerine 3... Vd6 ile veziri merkezde tutup hızla ...Af6, ...a6 ve ...Ac6 oynamak çok popüler bir modern alternatiftir.",
                "steps": [
                    ("e4", "Merkez."),
                    ("d5", "İskandinav."),
                    ("exd5", "Alış."),
                    ("Qxd5", "Vezir alır."),
                    ("Nc3", "Tempo."),
                    ("Qd6", "3... Vd6: vezir güvenli ve esnek, ...Af6-a6-c6 planına hazır!"),
                    ("d4", "Merkez."),
                    ("Nf6", "Gelişim."),
                    ("Nf3", "Gelişim."),
                    ("a6", "b5 karesini (Ab5) engeller!"),
                ],
            },
        ],
    },
    {
        "id": "petrov_defense",
        "eco": "C42",
        "name": "Petrov (Rus) Savunması",
        "category": "black_e4",
        "side": "black",
        "difficulty": "Orta",
        "summary": "2... Af6 ile savunmaya yatmak yerine doğrudan karşı saldırıya geçen, sağlam ve disiplinli oyuncuların gözde savunması.",
        "ideas": [
            "3. Axe5 sonrası hemen 3... Axe4?? OYNAMAYIN — önce 3... d6 ile atı kovun!",
            "Keskin tuzak seviyorsanız 3... Ac6!? (Stafford Gambiti) ile şimşek gibi şah kanadı atağı deneyebilirsiniz.",
            "Saldırgan rakiplerin İtalyan ve İspanyol tuzaklarını tamamen boşa çıkarır.",
        ],
        "trap_tip": "3. Axe5 Axe4?? 4. Ve2! sonrası siyah atı çekerse 5. Ac6+ açarak şah ile vezirini kaybeder!",
        "steps": [
            ("e4", "Merkez açılışı."),
            ("e5", "Siyah yanıt verir."),
            ("Nf3", "e5'e saldırı."),
            ("Nf6", "Petrov Savunması! Savunma yerine e4'e karşı saldırı!"),
            ("Nxe5", "Beyaz e5 piyonunu alır."),
            ("d6", "Kritik ara hamle! Önce beyaz atı e5'ten kovar."),
            ("Nf3", "Beyaz at geri çekilir."),
            ("Nxe4", "Siyah artık e4 piyonunu güvenle geri alır."),
            ("d4", "Beyaz merkezi kontrol eder."),
            ("d5", "Siyah e4'teki güçlü atını merkez piyonuyla destekler."),
            ("Bd3", "Beyaz e4 atına baskı kurar."),
            ("Be7", "Siyah gelişir ve kısa roka hazırlanır."),
            ("O-O", "Her iki taraf da sağlam ve dengeli bir ortaoyuna geçer."),
        ],
        "sidelines": [
            {
                "id": "stafford_gambit",
                "name": "Stafford Gambiti (3... Nc6!?)",
                "tag": "Tuzak / Gambit",
                "summary": "Hızlı maçlarda (Blitz) rakipleri şaşkına çeviren keskin piyon fedası! Siyah açık d/e dikeylerinden mat tuzakları kurar.",
                "steps": [
                    ("e4", "Merkez."),
                    ("e5", "Yanıt."),
                    ("Nf3", "Gelişim."),
                    ("Nf6", "Petrov."),
                    ("Nxe5", "Beyaz piyonu alır."),
                    ("Nc6", "Stafford Gambiti! Siyah piyon feda edip şimşek hızında gelişim alır."),
                    ("Nxc6", "Beyaz atı kırışır."),
                    ("dxc6", "c8 fili ve d dikeyi anında açıldı!"),
                    ("d3", "e4'ü korur."),
                    ("Bc5", "f2'ye baskı ve ...Ag4 tuzakları başlıyor!"),
                ],
            },
            {
                "id": "petrov_steinitz",
                "name": "Steinitz Saldırısı (3. d4)",
                "tag": "Alternatif",
                "summary": "Beyaz 3. Axe5 yerine 3. d4 ile merkezi hemen açabilir.",
                "steps": [
                    ("e4", "Merkez."),
                    ("e5", "Yanıt."),
                    ("Nf3", "Gelişim."),
                    ("Nf6", "Petrov."),
                    ("d4", "Steinitz Saldırısı!"),
                    ("Nxe4", "Siyah e4 piyonunu alır."),
                    ("Bd3", "e4 atını sorgular."),
                    ("d5", "Siyah atını merkezde destekler."),
                    ("Nxe5", "Beyaz piyonu geri alır."),
                    ("Nd7", "Temiz gelişim ve eşit oyun."),
                ],
            },
        ],
    },
    {
        "id": "london_system",
        "eco": "D02",
        "name": "Londra Sistemi",
        "category": "white_d4",
        "side": "white",
        "difficulty": "Başlangıç",
        "summary": "Siyah ne oynarsa oynasın uygulanabilen, kaya gibi sağlam piyon piramidi ve kolay anlaşılır hücum planları sunan evrensel 1. d4 sistemi.",
        "ideas": [
            "d4-e3-c3 piyon piramidi merkezi geçilmez hale getirir.",
            "Koyu renkli c1 fili e3 oynamadan önce mutlaka f4 karesine çıkarılır.",
            "Daha keskin hücum isterseniz 2. Ac3 ve 3. Ff4 (Jobava Londra) ile c7 karesini hedefleyebilirsiniz!",
        ],
        "trap_tip": "Siyah ...Fd6 ile filinizi kırışmak isterse Fg3'e çekilin; hxg3 açılırsa h dikeyinden kaleniz canavar olur!",
        "steps": [
            ("d4", "Vezir piyonuyla merkezi açar."),
            ("d5", "Siyah merkezde yer tutar."),
            ("Bf4", "Londra Sisteminin imzası! Fil e3'ten önce dışarı çıkar."),
            ("Nf6", "Siyah atını geliştirir."),
            ("e3", "d4'ü sağlamlaştırır ve f1 filinin yolunu açar."),
            ("e6", "Siyah sağlam kurulum yapar."),
            ("Nd2", "Atı c3 yerine d2'ye geliştirerek c3 karesini piyona ayırır."),
            ("c5", "Siyah d4 merkezine yandan saldırır."),
            ("c3", "Ünlü Londra piyon piramidi (c3-d4-e3) tamamlandı!"),
            ("Nc6", "Siyah gelişimini sürdürür."),
            ("Ngf3", "e5 karesini kontrol eder ve kısa roka hazırlanır."),
            ("Bd6", "Siyah Londra Filini kırışmak ister."),
            ("Bg3", "Fil f4'ten g3'e çekilir; kırışılırsa h dikeyi beyaz kale için açılır!"),
        ],
        "sidelines": [
            {
                "id": "jobava_london",
                "name": "Jobava Londra (2. Nc3 & 3. Bf4)",
                "tag": "Agresif",
                "summary": "Atı d2 yerine c3'e çıkarıp Ab5 ve c7 çatal tehdidi yaratan çok tehlikeli modern saldırı sistemi!",
                "steps": [
                    ("d4", "Merkez."),
                    ("d5", "Yanıt."),
                    ("Nc3", "Jobava Londra! c3 atı Ab5 ve e4 fikirlerini açar."),
                    ("Nf6", "Gelişim."),
                    ("Bf4", "c7 karesine Ab5 ile çatal tehdidi!"),
                    ("e6", "Siyah gelişir."),
                    ("Nb5", "c7 piyonuna hemen saldırır!"),
                    ("Na6", "Siyah atı kenara çekerek savunmak zorunda kalır."),
                    ("e3", "Beyaz mükemmel taş aktivitesi elde etti."),
                ],
            },
            {
                "id": "london_c5",
                "name": "Siyah Erken ...c5 & ...Qb6",
                "tag": "Taktik Yanıt",
                "summary": "Siyah 3... c5 ve ...Vb6 ile b2 piyonunu hedef alırsa Vb3 veya b3 ile nasıl güvenle yanıt verilir.",
                "steps": [
                    ("d4", "Merkez."),
                    ("d5", "Yanıt."),
                    ("Bf4", "Londra Fili."),
                    ("c5", "Siyah hemen d4'e saldırır."),
                    ("e3", "d4'ü tutar."),
                    ("Nc6", "Baskıyı artırır."),
                    ("c3", "Piramit kurulur."),
                    ("Qb6", "b2 piyonuna saldırı!"),
                    ("Qb3", "En temiz çözüm! Vezir kırışılırsa a dikeyi beyaz kale için açılır."),
                ],
            },
        ],
    },
    {
        "id": "queens_gambit",
        "eco": "D37",
        "name": "Vezir Gambiti (Reddedilmiş)",
        "category": "white_d4",
        "side": "white",
        "difficulty": "Başlangıç",
        "summary": "2. c4 ile siyahın d5 merkezini sarsan, klasik satrancın en köklü ve stratejik açıdan en zengin açılışı.",
        "ideas": [
            "2. c4 gerçek bir feda değildir — siyah dxc4 alsa bile beyaz merkez üstünlüğüyle piyonu rahatça geri alır.",
            "Siyah 2... dxc4 (Kabul Edilmiş) veya 2... e5 (Albin Karşı Gambiti) oynayabilir.",
            "Fg5 açmazı, e3 ve Fd3 ile tüm taşlar uyum içinde gelişir.",
        ],
        "trap_tip": "Siyah ...dxc4 alırsa 3. e3 veya 3. Af3 ardından Fxc4 ile rahatça piyonu geri alın; ...b5 tuzağına karşı a4 hazır tutun.",
        "steps": [
            ("d4", "Merkezi açar."),
            ("d5", "Siyah merkezi tutar."),
            ("c4", "Vezir Gambiti! Siyahın d5 merkez piyonunu yandan zorlar."),
            ("e6", "Reddedilmiş Vezir Gambiti: siyah d5'i piyonla sağlam tutar."),
            ("Nc3", "d5'e baskıyı artırır ve e4 sürüşünü destekler."),
            ("Nf6", "d5 karesini koruyarak gelişir."),
            ("Nf3", "Merkez kontrolünü pekiştirir."),
            ("Be7", "Açmazı önceden kırar ve roka hazırlanır."),
            ("Bg5", "f6 atına baskı kurarak c1 filini aktif geliştirir."),
            ("O-O", "Siyah şahını güvenceye alır."),
            ("e3", "f1 filinin önünü açar ve d4'ü destekler."),
            ("Nbd7", "Siyah ...c5 veya ...e5 kırışına hazırlanır."),
        ],
        "sidelines": [
            {
                "id": "qga",
                "name": "Kabul Edilmiş Vezir Gambiti (2... dxc4)",
                "tag": "Ana Alternatif",
                "summary": "Siyah c4 piyonunu alır — beyaz hemen 3. Af3 ve 4. e3 ile güçlü merkez kurup piyonu kolayca geri alır.",
                "steps": [
                    ("d4", "Merkez."),
                    ("d5", "Yanıt."),
                    ("c4", "Vezir Gambiti."),
                    ("dxc4", "Kabul Edilmiş Vezir Gambiti!"),
                    ("Nf3", "Siyahın ...e5 sürüşünü engeller."),
                    ("Nf6", "Gelişim."),
                    ("e3", "c4 piyonuna saldırır."),
                    ("e6", "Siyah c4'ü tutmaya çalışmaz, gelişir."),
                    ("Bxc4", "Beyaz piyonu tempo ile geri aldı ve harika bir merkeze sahip!"),
                ],
            },
            {
                "id": "albin_countergambit",
                "name": "Albin Karşı Gambiti (2... e5)",
                "tag": "Tuzak / Gambit",
                "summary": "Siyah 2... e5 ile sürpriz karşı saldırı yapar; 3. dxe5 d4 4. Af3 Ac6 5. g3 ile beyaz güvenli ve sağlam bir piyon üstünlüğü tutar.",
                "steps": [
                    ("d4", "Merkez."),
                    ("d5", "Yanıt."),
                    ("c4", "Vezir Gambiti."),
                    ("e5", "Albin Karşı Gambiti! Siyah keskin taktik arıyor."),
                    ("dxe5", "Piyonu alır."),
                    ("d4", "Siyah c3 karesini kapatır."),
                    ("Nf3", "d4 piyonuna saldırır (3. e3? Fb4+! Lasker Tuzağına düşmeyin!)."),
                    ("Nc6", "d4'ü destekler."),
                    ("g3", "f1 filini g2'den çıkararak d4'e baskı kurar."),
                ],
            },
        ],
    },
    {
        "id": "catalan_opening",
        "eco": "E04",
        "name": "Katalan Açılışı",
        "category": "white_d4",
        "side": "white",
        "difficulty": "İleri",
        "summary": "Vezir Gambiti ile g3-Fg2 fianchettosunu birleştiren, g2 filinin uzun çaprazda siyahın tüm vezir kanadına baskı kurduğu modern usta silahı.",
        "ideas": [
            "g2'deki Katalan Fili tüm h1-a8 çaprazında sürekli baskı yaratır.",
            "c4 piyonu alınsa bile beyaz hızlı gelişim ve Vc2/Ae5 ile onu fazlasıyla telafi eder.",
            "Siyah c4'ü almazsa (Kapalı Katalan) uzun süreli konumsal sıkıştırma başlar.",
        ],
        "trap_tip": "Açık Katalan'da (4... dxc4) piyonu hemen geri almak için acele etmeyin; Af3 ve O-O ile gelişim üstünlüğünü kurun.",
        "steps": [
            ("d4", "Merkez kontrolü."),
            ("Nf6", "Hint savunmalarına esnek yanıt."),
            ("c4", "Vezir kanadında alan alır."),
            ("e6", "Merkezi destekler."),
            ("g3", "Katalan Açılışı! Filin g2 uzun çaprazına yerleşmesini hazırlar."),
            ("d5", "Siyah merkezde yer tutar."),
            ("Bg2", "Güçlü Katalan Fili çapraza yerleşti!"),
            ("dxc4", "Açık Katalan: siyah c4 piyonunu kabul eder."),
            ("Nf3", "Merkezi tutar ve roka hazırlanır."),
            ("Be7", "Siyah gelişir."),
            ("O-O", "Beyaz şah güvende; şimdi Vc2 veya Va4+ ile c4'e baskı başlayacak."),
            ("O-O", "Siyah da rok yapar."),
        ],
        "sidelines": [
            {
                "id": "closed_catalan",
                "name": "Kapalı Katalan (4... Be7)",
                "tag": "Konumsal",
                "summary": "Siyah c4'ü almayıp 4... Fe7 ile merkezi sağlam tutar; beyaz Af3, O-O ve Vc2 ile uzun çapraz baskısını büyütür.",
                "steps": [
                    ("d4", "Merkez."),
                    ("Nf6", "Gelişim."),
                    ("c4", "Alan."),
                    ("e6", "Sağlam yapı."),
                    ("g3", "Katalan."),
                    ("d5", "Merkez."),
                    ("Bg2", "Katalan Fili."),
                    ("Be7", "Kapalı Katalan: siyah merkezi kırmaz."),
                    ("Nf3", "Gelişim."),
                    ("O-O", "Siyah rok yapar."),
                    ("O-O", "Beyaz da rok yapar; sırada Vc2 ve b3-Fb2 planı var."),
                ],
            },
        ],
    },
    {
        "id": "english_opening",
        "eco": "A20",
        "name": "İngiliz Açılışı",
        "category": "white_d4",
        "side": "white",
        "difficulty": "Orta",
        "summary": "1. c4 ile d5 karesini yandan kontrol eden, esnek ve stratejik derinliği yüksek kanat açılışı.",
        "ideas": [
            "1... e5'e karşı 'bir tempo fazla ters Sicilya' konumu oluşur.",
            "Siyah 1... c5 (Simetrik İngiliz) oynarsa g3-Fg2 ile d5 karesi için mücadele edilir.",
            "Merkezi doğrudan piyonlarla değil taşlarla kontrol etme felsefesi taşır.",
        ],
        "trap_tip": "Siyah ...d5 sürdüğünde cxd5 Axd5 sonrası g2 filiniz c6 ve b7'ye güçlü baskı kuracaktır.",
        "steps": [
            ("c4", "İngiliz Açılışı: d5 karesini yandan kontrol eder."),
            ("e5", "Siyah merkezde alan alır (Ters Sicilya)."),
            ("Nc3", "d5 karesi üzerindeki kontrolü artırır."),
            ("Nf6", "Gelişim."),
            ("g3", "f1 filini uzun çapraza çıkarmaya hazırlanır."),
            ("d5", "Siyah merkezi açar."),
            ("cxd5", "Kanat piyonuyla merkez piyonunu kırışır."),
            ("Nxd5", "Siyah at merkeze oturur."),
            ("Bg2", "d5 atına tempo ile saldırarak fili geliştirir!"),
            ("Nb6", "Siyah atı kırışmamak için b6'ya çeker."),
            ("Nf3", "e5 piyonuna saldırarak gelişir."),
            ("Nc6", "e5'i korur; dengeli ve zengin bir oyun başlar."),
        ],
        "sidelines": [
            {
                "id": "english_symmetrical",
                "name": "Simetrik İngiliz (1... c5)",
                "tag": "Konumsal",
                "summary": "Siyah 1... c5 ile simetrik oynar; beyaz Ac3, g3, Fg2 ve Af3 ile esnek yapı kurar.",
                "steps": [
                    ("c4", "İngiliz Açılışı."),
                    ("c5", "Simetrik İngiliz!"),
                    ("Nc3", "d5 kontrolü."),
                    ("Nc6", "d4 kontrolü."),
                    ("g3", "Fianchetto hazırlığı."),
                    ("g6", "Siyah da g7 filini hazırlar."),
                    ("Bg2", "Uzun çapraz."),
                    ("Bg7", "Tam simetri — zengin stratejik mücadele!"),
                    ("Nf3", "Beyaz d4 veya e3-Age2 planlarına açık kalır."),
                ],
            },
        ],
    },
    {
        "id": "kings_indian",
        "eco": "E61",
        "name": "Şah Hint Savunması",
        "category": "black_d4",
        "side": "black",
        "difficulty": "Orta",
        "summary": "Kasparov ve Fischer'in efsane silahı! Beyazın geniş merkez kurmasına izin verip ardından ...e5 ve ...f5 ile şah kanadına yıkıcı saldırı başlatır.",
        "ideas": [
            "Siyah hızla Af6, g6, Fg7, d6 ve O-O kurulumunu tamamlar.",
            "...e5 sürüşüyle merkeze darbe vurulur; beyaz d5 sürerse siyah ...f5 ile şah kanadından mat atağı kurar!",
            "Beyaz 5. f3 (Sämisch) oynarsa ...c5 ile vezir kanadından vurmak çok etkilidir.",
        ],
        "trap_tip": "Merkez kilitlendiğinde (d5) siyah şah kanadından (...Ae8, ...f5, ...f4), beyaz ise vezir kanadından (c5) saldırır.",
        "steps": [
            ("d4", "Beyaz merkez piyonu."),
            ("Nf6", "e4 sürüşünü geciktirerek gelişir."),
            ("c4", "Beyaz alan genişletir."),
            ("g6", "Şah Hint kurulumu: g7 fili hazırlanır."),
            ("Nc3", "e4 sürüşünü destekler."),
            ("Bg7", "Şah Hint Fili uzun çapraza yerleşir."),
            ("e4", "Beyaz güçlü üçlü merkez kurar."),
            ("d6", "e5 sürüşünü engeller ve kendi ...e5 planını hazırlar."),
            ("Nf3", "Beyaz gelişimini sürdürür."),
            ("O-O", "Siyah hızla rok yapar."),
            ("Be2", "Beyaz da roka hazırlanır."),
            ("e5", "İşte Şah Hint'in kalbi! Merkezdeki d4 piyonuna saldırı."),
            ("O-O", "Beyaz rok yapar."),
            ("Nc6", "d4'e baskıyı artırır ve beyazı d5 sürmeye teşvik eder."),
        ],
        "sidelines": [
            {
                "id": "kid_samisch",
                "name": "Sämisch Varyantı (5. f3)",
                "tag": "Keskin",
                "summary": "Beyaz 5. f3 ile dev bir piyon kalesi kurup uzun rok ve g4-h4 atağı hedefler; siyah ...O-O ve ...c5 ile merkezi parçalar!",
                "steps": [
                    ("d4", "Merkez."),
                    ("Nf6", "Gelişim."),
                    ("c4", "Alan."),
                    ("g6", "Şah Hint."),
                    ("Nc3", "Gelişim."),
                    ("Bg7", "Fianchetto."),
                    ("e4", "Üçlü merkez."),
                    ("d6", "Merkez kontrolü."),
                    ("f3", "Sämisch Varyantı! e4'ü sağlamlaştırır ve Fe3-Vd2-g4 planlar."),
                    ("O-O", "Siyah rok yapar."),
                    ("Be3", "Gelişim."),
                    ("c5", "Beyazın merkezine doğrudan darbe!"),
                ],
            },
        ],
    },
    {
        "id": "grunfeld_defense",
        "eco": "D85",
        "name": "Grünfeld Savunması",
        "category": "black_d4",
        "side": "black",
        "difficulty": "İleri",
        "summary": "Siyahın 3... d5! ile beyazı dev bir merkez kurmaya davet edip ardından Fg7 ve ...c5 ile o merkezi taş gücüyle parçaladığı süper dinamik büyükusta savunması.",
        "ideas": [
            "g7 fili d4 piyonuna bıçak gibi saplanır; ...c5 ve ...Ac6 ile d4 sürekli ateş altındadır.",
            "Siyah vezir kanadında 2'ye 1 geçer piyon çoğunluğu sayesinde oyunsonlarında çok tehlikelidir.",
            "Kasparov, Fischer ve Nepomniachtchi'nin en keskin 1. d4 silahı!",
        ],
        "trap_tip": "Kırışma Varyantında (4. cxd5 Axd5 5. e4 Axc3 6. bxc3 Fg7) beyaz merkezini rahat bırakmayın — hemen ...c5 sürün!",
        "steps": [
            ("d4", "Merkez."),
            ("Nf6", "Gelişim."),
            ("c4", "Vezir kanadı alanı."),
            ("g6", "g7 fili hazırlanır."),
            ("Nc3", "e4 sürüşüne hazırlanır."),
            ("d5", "Grünfeld Savunması! Beyazın merkezini ilk andan dinamikler."),
            ("cxd5", "Kırışma Varyantı: beyaz büyük merkez kurmak ister."),
            ("Nxd5", "Siyah at merkeze gelir."),
            ("e4", "Beyaz dev merkezi kurar ve atı kovar."),
            ("Nxc3", "Siyah atı kırışır."),
            ("bxc3", "Beyaz c3-d4-e4 merkezini kurdu."),
            ("Bg7", "Grünfeld Fili d4'e nişan alır."),
            ("Nf3", "Merkezi destekler."),
            ("c5", "Ana darbe! Beyazın merkezini kökten sarsar."),
        ],
        "sidelines": [
            {
                "id": "grunfeld_russian",
                "name": "Rus Sistemi (4. Nf3 & 5. Qb3)",
                "tag": "Konumsal",
                "summary": "Beyaz kırışmak yerine 4. Af3 ve 5. Vb3 ile d5 piyonuna doğrudan baskı kurar.",
                "steps": [
                    ("d4", "Merkez."),
                    ("Nf6", "Gelişim."),
                    ("c4", "Alan."),
                    ("g6", "Fianchetto hazırlığı."),
                    ("Nc3", "Gelişim."),
                    ("d5", "Grünfeld!"),
                    ("Nf3", "Beyaz merkez gerilimini korur."),
                    ("Bg7", "Fil çıkar."),
                    ("Qb3", "Rus Sistemi: d5'e baskı!"),
                    ("dxc4", "Siyah gerilimi çözer."),
                    ("Qxc4", "Beyaz piyonu geri alır."),
                    ("O-O", "Siyah ...a6/...b5 veya ...Aa6-...c5 ile hızlı karşı oyun kurar."),
                ],
            },
        ],
    },
    {
        "id": "nimzo_indian",
        "eco": "E20",
        "name": "Nimzo-Hint Savunması",
        "category": "black_d4",
        "side": "black",
        "difficulty": "İleri",
        "summary": "3... Fb4 açmazıyla beyazın e4 sürüşünü engelleyen ve piyon yapısını bozma tehdidiyle stratejik üstünlük arayan elit savunma.",
        "ideas": [
            "3... Fb4 hamlesi c3 atını açmaza alarak e4 karesinin kontrolünü ele geçirir.",
            "Siyah hızla rok yapıp ...d5 ve ...c5 ile merkezi parçalar.",
            "Beyaz 4. Vc2 (Klasik) veya 4. a3 (Sämisch) oynarsa esnek yanıtlarınız hazırdır.",
        ],
        "trap_tip": "Beyaz a3 ile fili sorgularsa ...Fxc3+ bxc3 sonrası sabit kalan c4 piyonuna (...c5, ...Ac6, ...Aa5, ...Fa6) saldırın.",
        "steps": [
            ("d4", "Merkez açılışı."),
            ("Nf6", "Gelişim."),
            ("c4", "Vezir kanadında alan."),
            ("e6", "f8 filinin yolunu açar."),
            ("Nc3", "e4 sürüşünü hazırlar."),
            ("Bb4", "Nimzo-Hint Savunması! c3 atını açmaza alarak e4'ü engeller."),
            ("e3", "Rubinstein Varyantı: sağlam gelişim."),
            ("O-O", "Siyah hızla şahını güvenceye alır."),
            ("Bd3", "Beyaz filini aktif çapraza koyar."),
            ("d5", "Merkezde sağlam yer tutar."),
            ("Nf3", "Gelişim."),
            ("c5", "Beyazın d4 merkezine anında karşı saldırı!"),
            ("O-O", "Dinamik ve dengeli bir ortaoyun doğar."),
        ],
        "sidelines": [
            {
                "id": "nimzo_classical",
                "name": "Klasik Varyant (4. Qc2)",
                "tag": "Usta Tercihi",
                "summary": "Beyaz 4. Vc2 ile duble piyon almaktan kaçınır; siyah 4... O-O veya 4... d5 ile merkezi kontrol eder.",
                "steps": [
                    ("d4", "Merkez."),
                    ("Nf6", "Gelişim."),
                    ("c4", "Alan."),
                    ("e6", "Gelişim."),
                    ("Nc3", "Gelişim."),
                    ("Bb4", "Nimzo-Hint!"),
                    ("Qc2", "Klasik Varyant: Fxc3+ olursa vezirle geri alır, piyon yapısı bozulmaz."),
                    ("O-O", "Siyah rok yapar."),
                    ("a3", "Fili sorgular."),
                    ("Bxc3+", "Siyah fili atla kırışır."),
                    ("Qxc3", "Vezirle geri alış."),
                    ("d5", "Siyah sağlam merkez ve hızlı gelişimle rahatlar."),
                ],
            },
        ],
    },
    {
        "id": "slav_defense",
        "eco": "D15",
        "name": "Slav Savunması",
        "category": "black_d4",
        "side": "black",
        "difficulty": "Başlangıç",
        "summary": "2... c6 ile d5 piyonunu sağlam tutarken c8 filinin önünü açık bırakan, yeni başlayanlar için en sağlam 1. d4 savunması.",
        "ideas": [
            "d5 piyonu e6 yerine c6 ile korunur — böylece açık renkli c8 fili özgürce f5'e çıkar!",
            "...dxc4 ardından ...Ff5 ve ...e6 ile kaya gibi güvenli bir konum kurulur.",
            "Daha dinamik oyun isterseniz 4... e6 ile Yarı-Slav Savunmasına geçebilirsiniz!",
        ],
        "trap_tip": "4... dxc4 aldıktan sonra 5. a4 ile b5 engellenir; bu aşamada 5... Ff5! fili dışarı çıkarmak için mükemmel andır.",
        "steps": [
            ("d4", "Merkez piyonu."),
            ("d5", "Merkezde denge."),
            ("c4", "Vezir Gambiti."),
            ("c6", "Slav Savunması! d5'i tutar ve c8 filinin yolunu kapatmaz."),
            ("Nf3", "Gelişim."),
            ("Nf6", "d5 ve e4'ü kontrol eder."),
            ("Nc3", "d5'e baskı ekler."),
            ("dxc4", "Siyah c4 piyonunu alır ve ...Ff5 için alan açar."),
            ("a4", "Beyaz siyahın ...b5 ile piyonu tutmasını engeller."),
            ("Bf5", "Ana fikir gerçekleşti! c8 fili dışarıda ve aktif."),
            ("e3", "Beyaz c4 piyonunu geri almaya hazırlanır."),
            ("e6", "Siyah merkezi kilitler ve fil gelişimine hazır olur."),
            ("Bxc4", "Dengeli, temiz bir oyun başlar."),
        ],
        "sidelines": [
            {
                "id": "semi_slav",
                "name": "Yarı-Slav Savunması (4... e6)",
                "tag": "Dinamik",
                "summary": "Slav ile Vezir Gambiti'nin en keskin birleşimi: kaya gibi üçgen piyon yapısı (c6-d5-e6) ve ...dxc4-...b5 karşı atağı!",
                "steps": [
                    ("d4", "Merkez."),
                    ("d5", "Denge."),
                    ("c4", "Vezir Gambiti."),
                    ("c6", "Slav."),
                    ("Nf3", "Gelişim."),
                    ("Nf6", "Gelişim."),
                    ("Nc3", "Baskı."),
                    ("e6", "Yarı-Slav üçgeni (c6-d5-e6) kuruldu!"),
                    ("e3", "Sağlam Meran hazırlığı."),
                    ("Nbd7", "Siyah ...dxc4 ve ...b5 planına hazırlanır."),
                    ("Bd3", "Gelişim."),
                    ("dxc4", "Siyah tempoyla alır ve ...b5 sürüp vezir kanadını açar."),
                ],
            },
        ],
    },
    {
        "id": "dutch_stonewall",
        "eco": "A90",
        "name": "Hollanda Savunması (Taş Duvar)",
        "category": "black_d4",
        "side": "black",
        "difficulty": "Orta",
        "summary": "1... f5 ile ilk hamleden asimetrik mücadele başlatan, c6-d5-e6-f5 'Taş Duvar' yapısıyla e4 karesini ele geçirip şah kanadından saldıran savunma.",
        "ideas": [
            "c6-d5-e6-f5 piyon dizilimi siyahın merkezini geçilmez bir duvara çevirir.",
            "f6 atı e4 karesine sıçrayıp şah kanadı saldırısını başlatır.",
            "Daha dinamik bir stil isterseniz ...g6, ...Fg7, ...d6 ile Leningrad Hollanda oynayabilirsiniz!",
        ],
        "trap_tip": "Taş Duvar'da e5 karesi zayıf kalabilir; c8 filini zamanı gelince ...Fd7-Fe8-Fh5 rotasıyla oyuna sokun!",
        "steps": [
            ("d4", "Beyaz vezir piyonu."),
            ("f5", "Hollanda Savunması! e4 karesini kontrol eder ve şah kanadı oyunu hedefler."),
            ("g3", "Beyaz g2 filini fianchetto yapar."),
            ("Nf6", "e4 karesine ek kontrol."),
            ("Bg2", "Uzun çapraza yerleşir."),
            ("e6", "Merkezi sağlamlaştırır."),
            ("Nf3", "Gelişim."),
            ("d5", "Taş Duvar'ın temeli atılır!"),
            ("O-O", "Beyaz rok yapar."),
            ("Bd6", "e5 ve h2'ye bakan agresif fil karesi."),
            ("c4", "Beyaz merkeze baskı kurar."),
            ("c6", "Taş Duvar tamamlandı! Şimdi ...O-O ve ...Ae4 planı başlar."),
        ],
        "sidelines": [
            {
                "id": "dutch_leningrad",
                "name": "Leningrad Hollanda (2... g6 & Bg7)",
                "tag": "Keskin",
                "summary": "Şah Hint ile Hollanda'yı birleştirir! g7 filiyle desteklenen ...e5 sürüşü çok tehlikeli bir şah kanadı atağı doğurur.",
                "steps": [
                    ("d4", "Merkez."),
                    ("f5", "Hollanda."),
                    ("g3", "Fianchetto."),
                    ("Nf6", "Gelişim."),
                    ("Bg2", "Fil."),
                    ("g6", "Leningrad Hollanda! Siyah f8 filini g7'ye fianchetto yapar."),
                    ("Nf3", "Gelişim."),
                    ("Bg7", "Uzun çapraz."),
                    ("O-O", "Beyaz rok yapar."),
                    ("O-O", "Siyah rok yapar; sıradaki plan ...d6, ...Ve8 ve ...e5!"),
                ],
            },
        ],
    },
]

_COMPILED_LESSONS: Optional[List[Dict[str, Any]]] = None
# fen_key -> uci -> transition info across all curated lessons & sidelines
_FEN_TRANSITIONS: Optional[Dict[str, Dict[str, Dict[str, Any]]]] = None


def _fen_key(fen: str) -> str:
    return " ".join(fen.split(" ")[:4])


def _compile_step_sequence(
    raw_steps: List[Tuple[str, str]],
    lesson_id: str,
    lesson_eco: str,
    lesson_name: str,
    variation_id: str,
    variation_name: str,
    is_main: bool,
    transitions: Dict[str, Dict[str, Dict[str, Any]]],
) -> List[Dict[str, Any]]:
    board = chess.Board()
    steps_out: List[Dict[str, Any]] = []

    for ply_idx, (san_tok, note) in enumerate(raw_steps, start=1):
        fen_before = board.fen()
        turn_white = board.turn == chess.WHITE
        move_num = board.fullmove_number
        try:
            mv = board.parse_san(san_tok)
        except ValueError as exc:
            raise RuntimeError(f"Invalid move {san_tok!r} in opening {lesson_id}/{variation_id}: {exc}") from exc

        san = board.san(mv)
        tr_san = san_to_turkish(san)
        is_cap = board.is_capture(mv)
        is_castle = board.is_castling(mv)
        from_sq = chess.square_name(mv.from_square)
        to_sq = chess.square_name(mv.to_square)

        board.push(mv)
        fen_after = board.fen()

        step_rec = {
            "ply": ply_idx,
            "move_number": move_num,
            "color": "white" if turn_white else "black",
            "san": san,
            "tr_san": tr_san,
            "uci": mv.uci(),
            "from": from_sq,
            "to": to_sq,
            "is_capture": is_cap,
            "is_castling": is_castle,
            "is_check": board.is_check(),
            "is_checkmate": board.is_checkmate(),
            "fen_before": fen_before,
            "fen_after": fen_after,
            "note": note,
        }
        steps_out.append(step_rec)

        fkey = _fen_key(fen_before)
        bucket = transitions.setdefault(fkey, {})
        uci = mv.uci()
        entry = bucket.get(uci)
        if entry is None:
            entry = {
                "uci": uci,
                "san": san,
                "tr_san": tr_san,
                "from": from_sq,
                "to": to_sq,
                "is_capture": is_cap,
                "is_castling": is_castle,
                "is_check": board.is_check(),
                "fen_after": fen_after,
                "note": note,
                "notes_by_key": {},
                "openings": [],
                "variations": [],
            }
            bucket[uci] = entry

        entry["notes_by_key"][(lesson_id, variation_id)] = note
        if not any(o["id"] == lesson_id for o in entry["openings"]):
            entry["openings"].append({"id": lesson_id, "eco": lesson_eco, "name": lesson_name})
        if not any(v["lesson_id"] == lesson_id and v["variation_id"] == variation_id for v in entry["variations"]):
            entry["variations"].append({
                "lesson_id": lesson_id,
                "variation_id": variation_id,
                "variation_name": variation_name,
                "is_main": is_main,
            })

    return steps_out


def _ensure_compiled() -> None:
    global _COMPILED_LESSONS, _FEN_TRANSITIONS
    if _COMPILED_LESSONS is not None:
        return

    compiled: List[Dict[str, Any]] = []
    transitions: Dict[str, Dict[str, Dict[str, Any]]] = {}

    for raw in RAW_LESSONS:
        main_steps = _compile_step_sequence(
            raw["steps"],
            lesson_id=raw["id"],
            lesson_eco=raw["eco"],
            lesson_name=raw["name"],
            variation_id="main",
            variation_name="Ana Varyant",
            is_main=True,
            transitions=transitions,
        )

        variations_out: List[Dict[str, Any]] = [
            {
                "id": "main",
                "name": "Ana Varyant",
                "tag": "Ana Çizgi",
                "summary": raw["summary"],
                "is_main": True,
                "total_plies": len(main_steps),
                "steps": main_steps,
            }
        ]

        for sl in raw.get("sidelines") or []:
            sl_steps = _compile_step_sequence(
                sl["steps"],
                lesson_id=raw["id"],
                lesson_eco=raw["eco"],
                lesson_name=raw["name"],
                variation_id=sl["id"],
                variation_name=sl["name"],
                is_main=False,
                transitions=transitions,
            )
            variations_out.append({
                "id": sl["id"],
                "name": sl["name"],
                "tag": sl.get("tag", "Yan Varyant"),
                "summary": sl.get("summary", raw["summary"]),
                "is_main": False,
                "total_plies": len(sl_steps),
                "steps": sl_steps,
            })

        compiled.append({
            "id": raw["id"],
            "eco": raw["eco"],
            "name": raw["name"],
            "category": raw["category"],
            "side": raw["side"],
            "difficulty": raw["difficulty"],
            "is_gambit": bool(raw.get("is_gambit", False)),
            "summary": raw["summary"],
            "ideas": raw["ideas"],
            "trap_tip": raw["trap_tip"],
            "total_plies": len(main_steps),
            "variation_count": len(variations_out),
            "variation_names": [v["name"] for v in variations_out],
            "preview_line": " ".join(
                f"{s['move_number']}. {s['san']}" if s["color"] == "white" else s["san"]
                for s in main_steps[:6]
            ),
            "preview_line_tr": " ".join(
                f"{s['move_number']}. {s['tr_san']}" if s["color"] == "white" else s["tr_san"]
                for s in main_steps[:6]
            ),
            "start_fen": chess.STARTING_FEN,
            "steps": main_steps,
            "variations": variations_out,
        })

    _COMPILED_LESSONS = compiled
    _FEN_TRANSITIONS = transitions


def list_opening_lessons(category: str = "all", query: str = "") -> List[Dict[str, Any]]:
    _ensure_compiled()
    assert _COMPILED_LESSONS is not None
    q = query.strip().lower()
    out = []
    for item in _COMPILED_LESSONS:
        if category == "gambit":
            if not item["is_gambit"] and "gambit" not in item["name"].lower() and not any("gambit" in vn.lower() for vn in item["variation_names"]):
                continue
        elif category and category != "all" and item["category"] != category:
            continue
        if q:
            hay = " ".join([
                item["name"],
                item["eco"],
                item["summary"],
                *item["variation_names"],
            ]).lower()
            if q not in hay:
                continue
        out.append({
            "id": item["id"],
            "eco": item["eco"],
            "name": item["name"],
            "category": item["category"],
            "side": item["side"],
            "difficulty": item["difficulty"],
            "is_gambit": item["is_gambit"],
            "summary": item["summary"],
            "total_plies": item["total_plies"],
            "variation_count": item["variation_count"],
            "preview_line": item["preview_line"],
            "preview_line_tr": item["preview_line_tr"],
        })
    return out


def get_opening_lesson(lesson_id: str) -> Optional[Dict[str, Any]]:
    _ensure_compiled()
    assert _COMPILED_LESSONS is not None
    return next((x for x in _COMPILED_LESSONS if x["id"] == lesson_id), None)


def _count_eco_children(board: chess.Board, eco_idx: Dict[str, Tuple[str, str, str]]) -> int:
    """Count how many legal replies from `board` remain in the 7,982-position ECO database (~0.1ms)."""
    cnt = 0
    for reply in board.legal_moves:
        board.push(reply)
        if _fen_key(board.fen()) in eco_idx:
            cnt += 1
        board.pop()
    return cnt


def explore_opening_fen(
    fen: str,
    lesson_id: Optional[str] = None,
    variation_id: Optional[str] = None,
) -> Dict[str, Any]:
    """
    Explore ALL known opening continuations from any FEN using:
    - All 24 curated lessons + 64 Turkish-annotated variations
    - 7,982-position named Turkish ECO database (transposition-aware)
    - 319,664-entry / 275,513-position Polyglot master opening book (real GM play frequencies!)
    Returns detected opening, legal moves, and ranked alternative book continuations.
    """
    _ensure_compiled()
    assert _FEN_TRANSITIONS is not None

    board = chess.Board(fen)
    eco_idx = get_eco_book_index()
    pos_opening = lookup_position_opening(board)

    # Query 275,513-position master Polyglot book (~0.01ms) for deep theory + real GM frequencies!
    master_entries = get_master_book_moves(board)
    master_total_w = sum(w for _, w in master_entries) or 1
    master_map: Dict[str, int] = {mv.uci(): w for mv, w in master_entries}

    fkey = _fen_key(board.fen())
    curated_map = _FEN_TRANSITIONS.get(fkey, {})
    continuations: List[Dict[str, Any]] = []

    for mv in board.legal_moves:
        uci = mv.uci()
        cur = curated_map.get(uci)
        master_w = master_map.get(uci, 0)

        san = board.san(mv)
        tr_san = san_to_turkish(san)
        is_cap = board.is_capture(mv)
        is_castle = board.is_castling(mv)
        from_sq = chess.square_name(mv.from_square)
        to_sq = chess.square_name(mv.to_square)

        board.push(mv)
        child_fen = board.fen()
        child_key = _fen_key(child_fen)
        eco_hit = eco_idx.get(child_key)

        if cur is None and eco_hit is None and master_w <= 0:
            board.pop()
            continue

        child_branches = _count_eco_children(board, eco_idx)
        if child_branches == 0 and master_w > 0:
            child_branches = len(get_master_book_moves(board))
        is_chk = board.is_check()
        board.pop()

        master_pct = int(round((master_w / master_total_w) * 100)) if master_w > 0 else 0
        eco_code = (
            eco_hit[0]
            if eco_hit
            else (cur["openings"][0]["eco"] if cur and cur["openings"] else (pos_opening["eco"] if pos_opening else ""))
        )
        opening_name = (
            eco_hit[1]
            if eco_hit
            else (cur["openings"][0]["name"] if cur and cur["openings"] else (pos_opening["name"] if pos_opening else "Usta Teorisi"))
        )

        # Determine badge, priority, variation match, and best Turkish note
        badge = "book"
        badge_label = "ECO Teori"
        matched_var_id: Optional[str] = None
        matched_var_name: Optional[str] = None
        note = ""
        priority = 0

        if cur is not None:
            notes_by_key = cur.get("notes_by_key") or {}
            if lesson_id and variation_id and (lesson_id, variation_id) in notes_by_key:
                note = notes_by_key[(lesson_id, variation_id)]
            elif lesson_id:
                for (lid, vid), ntxt in notes_by_key.items():
                    if lid == lesson_id:
                        note = ntxt
                        break
            if not note:
                note = cur.get("note", "")

            lesson_vars = [v for v in cur["variations"] if lesson_id and v["lesson_id"] == lesson_id]
            exact_var = next((v for v in lesson_vars if variation_id and v["variation_id"] == variation_id), None)
            if exact_var is not None:
                badge = "main"
                badge_label = "Seçili Çizgi" if not exact_var["is_main"] else "Ana Çizgi"
                matched_var_id = exact_var["variation_id"]
                matched_var_name = exact_var["variation_name"]
                priority = 1200
            elif lesson_vars:
                v0 = lesson_vars[0]
                badge = "variation"
                badge_label = "Yan Varyant"
                matched_var_id = v0["variation_id"]
                matched_var_name = v0["variation_name"]
                priority = 850
            else:
                badge = "lesson"
                badge_label = "Ders Teorisi"
                priority = 520 + min(150, len(cur["openings"]) * 25)
        elif eco_hit is not None:
            low_name = opening_name.lower()
            if "gambit" in low_name or "trap" in low_name or "tuzak" in low_name:
                badge = "gambit"
                badge_label = "Gambit"
                priority = 220
            else:
                badge = "book"
                badge_label = "Usta Teori" if master_pct >= 8 else "ECO Teori"
                priority = 180
        else:
            badge = "book"
            badge_label = "Usta Kitabı"
            priority = 150

        # Boost popular master mainlines cleanly via GM play share + subtree richness
        rank_score = priority + master_pct * 4 + child_branches * 12 + (40 if cur else 0)

        continuations.append({
            "uci": uci,
            "san": san,
            "tr_san": tr_san,
            "from": from_sq,
            "to": to_sq,
            "is_capture": is_cap,
            "is_castling": is_castle,
            "is_check": is_chk,
            "fen_after": child_fen,
            "eco": eco_code,
            "opening_name": opening_name,
            "note": note,
            "badge": badge,
            "badge_label": badge_label,
            "variation_id": matched_var_id,
            "variation_name": matched_var_name,
            "branch_count": child_branches,
            "master_pct": master_pct,
            "related_lessons": cur["openings"][:3] if cur else [],
            "_rank": rank_score,
        })

    continuations.sort(key=lambda x: (-x["_rank"], -x["master_pct"], -x["branch_count"], x["san"]))
    trimmed: List[Dict[str, Any]] = []
    for item in continuations:
        if len(trimmed) < 14 or item["badge"] in ("main", "variation", "lesson"):
            item.pop("_rank", None)
            trimmed.append(item)

    return {
        "fen": board.fen(),
        "turn": "white" if board.turn == chess.WHITE else "black",
        "position_opening": pos_opening,
        "is_book": pos_opening is not None or len(trimmed) > 0,
        "total_book_moves": len(continuations),
        "continuations": trimmed,
        "legal_moves": legal_moves_map(board),
    }
