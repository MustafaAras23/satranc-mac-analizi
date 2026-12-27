"""Interactive Turkish Chess Opening Lessons & Explorer."""

from __future__ import annotations

from typing import Any, Dict, List, Optional
import chess

from parser import san_to_turkish

# Each lesson:
# id, eco, name, category (white_e4 | black_e4 | white_d4 | black_d4),
# side ("white" | "black"), difficulty ("Başlangıç" | "Orta" | "İleri"),
# summary, ideas (list of Turkish bullet strings), trap_tip, steps: [(san, tr_explanation), ...]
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
            "c3 hamlesiyle merkezde güçlü d4 piyon sürüşü hazırlanır.",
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
    },
    {
        "id": "fried_liver",
        "eco": "C57",
        "name": "Kızarmış Ciğer Saldırısı (Fried Liver)",
        "category": "white_e4",
        "side": "white",
        "difficulty": "Başlangıç",
        "summary": "İki At Savunması'na karşı f7 karesine yapılan keskin at fedasıyla siyah şahı tahtanın ortasına çeken agresif bir saldırı açılışıdır.",
        "ideas": [
            "4. Ag5 ile f7 karesine At ve Fil ikilisiyle çift saldırı kurulur.",
            "Siyah 5... Axd5 oynarsa 6. Axf7! fedası Şah'ı merkeze sürükler.",
            "7. Vf3+ ile hem şah çekilir hem de açmazdaki d5 atına yüklenilir.",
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
            "b1 atı Abd2-Af1-Ag3/Ae3 rotasıyla şah kanadına manevra yapar.",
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
            "e4 piyonu sayesinde şah kanadında alan üstünlüğü elde edilir.",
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
    },
    {
        "id": "vienna_gambit",
        "eco": "C29",
        "name": "Viyana Gambiti",
        "category": "white_e4",
        "side": "white",
        "difficulty": "Orta",
        "summary": "2. Ac3 ardından 3. f4 sürüşüyle f dikeyini hızla açan, şah kanadından agresif hücum arayan oyuncuların favorisi.",
        "ideas": [
            "f4 sürüşü siyahın e5 merkezini parçalamayı hedefler.",
            "Siyah exf4 alırsa 4. e5! ile f6 atı geri kovulur ve büyük alan kazanılır.",
            "Açılan f dikeyi kısa rok sonrası beyaz kale için harika bir saldırı hattı olur.",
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
    },
    {
        "id": "evans_gambit",
        "eco": "C51",
        "name": "Evans Gambiti",
        "category": "white_e4",
        "side": "white",
        "difficulty": "Orta",
        "summary": "4. b4! piyon fedasıyla tempo üstüne tempo kazanarak şah kanadına fırtına gibi saldırı başlatan romantik klasik gambit.",
        "ideas": [
            "Bir kanat piyonu feda edilerek c3 ve d4 tempo ile oynanır.",
            "a3-f8 çaprazı açılır ve beyaz fil siyahın rokunu engelleyebilir.",
            "Hızlı gelişim farkıyla siyah şah merkezde yakalanır.",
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
            "Merkezde ...e5 ve ardından d5 karesi için dinamik mücadele verilir.",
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
            "Ters kanatlara rok yapıldığında hız her şeydir!",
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
            "Oyunsonuna girildiğinde siyahın piyon yapısı genellikle çok üstündür.",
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
            "Gerektiğinde ...f6 ile piyon zincirinin tepesi olan e5'e de darbe vurulur.",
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
            "...c6, ...Af6, ...Ff5 ve ...e6 ile Caro-Kann benzeri kaya gibi piyon yapısı kurulur.",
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
            "Siyah temiz gelişim ve eşit merkezle kolayca dengeye ulaşır.",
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
            "e5 karesine at oturtulup şah kanadı saldırısı başlatılır.",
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
            "c4-d4 baskısı siyahın merkezini sürekli gerilimde tutar.",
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
            "Oyunsonuna kadar süren uzun vadeli konumsal üstünlük sağlar.",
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
            "g3-Fg2 ile uzun açık diyagonalde güçlü taş oyunu kurulur.",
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
            "g7 fili zamanı geldiğinde tahtayı boydan boya kesen bir canavara dönüşür.",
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
            "Gerektiğinde ...Fxc3+ ile beyazın c dikeyinde duble piyon bırakır.",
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
            "Siyahın piyon yapısı zayıflık bırakmaz.",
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
            "Klasik d4 şablonlarına alışık rakipleri ilk hamleden şaşırtır.",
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
    },
]

_COMPILED_LESSONS: Optional[List[Dict[str, Any]]] = None
_FEN_TRANSITIONS: Optional[Dict[str, List[Dict[str, Any]]]] = None


def _fen_key(fen: str) -> str:
    return " ".join(fen.split(" ")[:4])


def _ensure_compiled() -> None:
    global _COMPILED_LESSONS, _FEN_TRANSITIONS
    if _COMPILED_LESSONS is not None:
        return

    compiled: List[Dict[str, Any]] = []
    transitions: Dict[str, List[Dict[str, Any]]] = {}

    for raw in RAW_LESSONS:
        board = chess.Board()
        steps_out: List[Dict[str, Any]] = []
        valid = True

        for ply_idx, (san_tok, note) in enumerate(raw["steps"], start=1):
            fen_before = board.fen()
            turn_white = board.turn == chess.WHITE
            move_num = board.fullmove_number
            try:
                mv = board.parse_san(san_tok)
            except ValueError as exc:
                raise RuntimeError(f"Invalid move {san_tok!r} in opening {raw['id']}: {exc}") from exc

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

            # Register in interactive Opening Explorer tree
            fkey = _fen_key(fen_before)
            bucket = transitions.setdefault(fkey, [])
            existing = next((x for x in bucket if x["uci"] == mv.uci()), None)
            if existing is None:
                bucket.append({
                    "uci": mv.uci(),
                    "san": san,
                    "tr_san": tr_san,
                    "from": from_sq,
                    "to": to_sq,
                    "note": note,
                    "openings": [{"id": raw["id"], "eco": raw["eco"], "name": raw["name"]}],
                })
            else:
                if not any(o["id"] == raw["id"] for o in existing["openings"]):
                    existing["openings"].append({"id": raw["id"], "eco": raw["eco"], "name": raw["name"]})

        if valid:
            compiled.append({
                "id": raw["id"],
                "eco": raw["eco"],
                "name": raw["name"],
                "category": raw["category"],
                "side": raw["side"],
                "difficulty": raw["difficulty"],
                "summary": raw["summary"],
                "ideas": raw["ideas"],
                "trap_tip": raw["trap_tip"],
                "total_plies": len(steps_out),
                "preview_line": " ".join(
                    f"{s['move_number']}. {s['san']}" if s["color"] == "white" else s["san"]
                    for s in steps_out[:6]
                ),
                "preview_line_tr": " ".join(
                    f"{s['move_number']}. {s['tr_san']}" if s["color"] == "white" else s["tr_san"]
                    for s in steps_out[:6]
                ),
                "start_fen": chess.STARTING_FEN,
                "steps": steps_out,
            })

    _COMPILED_LESSONS = compiled
    _FEN_TRANSITIONS = transitions


def list_opening_lessons(category: str = "all", query: str = "") -> List[Dict[str, Any]]:
    _ensure_compiled()
    assert _COMPILED_LESSONS is not None
    q = query.strip().lower()
    out = []
    for item in _COMPILED_LESSONS:
        if category and category != "all" and item["category"] != category:
            continue
        if q and q not in item["name"].lower() and q not in item["eco"].lower() and q not in item["summary"].lower():
            continue
        out.append({
            "id": item["id"],
            "eco": item["eco"],
            "name": item["name"],
            "category": item["category"],
            "side": item["side"],
            "difficulty": item["difficulty"],
            "summary": item["summary"],
            "total_plies": item["total_plies"],
            "preview_line": item["preview_line"],
            "preview_line_tr": item["preview_line_tr"],
        })
    return out


def get_opening_lesson(lesson_id: str) -> Optional[Dict[str, Any]]:
    _ensure_compiled()
    assert _COMPILED_LESSONS is not None
    return next((x for x in _COMPILED_LESSONS if x["id"] == lesson_id), None)


def explore_opening_fen(fen: str) -> List[Dict[str, Any]]:
    """Return known opening continuations from a given FEN position."""
    _ensure_compiled()
    assert _FEN_TRANSITIONS is not None
    return _FEN_TRANSITIONS.get(_fen_key(fen), [])
