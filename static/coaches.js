/* 5 Studio-Illustrated Turkish Chess Coaches (including Koç Sabo with local XTTS-v2 cloned voice). */

(() => {
  const COACHES = [
    {
      id: "sabo",
      name: "Koç Sabo",
      role: "Satranç Yayıncısı & Analist",
      badge: "Sabo Klon Ses",
      voiceId: "custom_profile",
      voiceStyle: "energetic",
      voiceRate: 2,
      voicePitch: 0,
      accent: "#10b981",
      greeting: "Selam arkadaşlar! Hadi maçı birlikte inceleyelim, bakalım kim neler oynamış!",
      openingStart: (name) => `Bakalım "${name}" açılışı nasıl oynanıyor, varyantları tek tek görelim!`,
      practiceStart: (name, sideTr) => `Hadi sıra sende! ${sideTr} taşlarla "${name}" hamlelerini tahtada göster bakalım!`,
      practiceRight: [
        "Vallahi helal olsun! Doğru açılışı oynadın.",
        "İşte bu! Varyantları da iyi biliyorsun bu arada.",
        "Çok temiz, gerçekten iyi hamle!",
        "Harika! Tam zamanında nokta atışı hamle geldi.",
      ],
      practiceWrong: (hint) => `Eyvah eyvah, bu hamle biraz sıkıntılı oldu, tekrar dene! (İpucu: ${hint})`,
      practiceDone: (name) => `Vallahi helal olsun! "${name}" açılışını hatasız bitirdin, kendine çok iyi bak!`,
      movePrefix: {
        brilliant: "Oha! Oha! İnanılmaz parlak bir hamle geldi!",
        great: "Vallahi helal olsun, çok kritik bir hamle!",
        best: "Çok temiz, en iyi hamle bu arada!",
        book: "Doğru açılış hamlesini oynadı.",
        excellent: "Çok sağlam devam, varyantı iyi biliyor.",
        good: "Şöyle gelelim, oynanabilir güzel bir hamle.",
        inaccuracy: "Burada biraz zor bir pozisyona giriyor.",
        mistake: "Eyvah, burada ciddi bir hata var!",
        blunder: "Eyvah eyvah! Büyük hata geldi, neler oluyor şurada!",
      },
      avatar: `<svg viewBox="0 0 120 120" class="coach-avatar-svg" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="csb_bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#065f46"/><stop offset="100%" stop-color="#0f172a"/>
          </linearGradient>
          <linearGradient id="csb_skin" x1="0.3" y1="0" x2="0.7" y2="1">
            <stop offset="0%" stop-color="#f7cfb0"/><stop offset="100%" stop-color="#dfa57c"/>
          </linearGradient>
        </defs>
        <rect width="120" height="120" rx="18" fill="url(#csb_bg)"/>
        <!-- Headphones Band -->
        <path d="M27 56 C27 24, 93 24, 93 56" fill="none" stroke="#10b981" stroke-width="5.5" stroke-linecap="round"/>
        <rect x="21" y="47" width="12" height="24" rx="6" fill="#0f172a" stroke="#10b981" stroke-width="2.2"/>
        <rect x="87" y="47" width="12" height="24" rx="6" fill="#0f172a" stroke="#10b981" stroke-width="2.2"/>
        <!-- Hoodie / Jacket -->
        <path d="M18 120 C20 96, 35 88, 60 88 C85 88, 100 96, 102 120 Z" fill="#1e293b"/>
        <path d="M46 89 L60 112 L74 89 Z" fill="#10b981" opacity="0.28"/>
        <!-- Neck -->
        <rect x="52" y="74" width="16" height="18" rx="7" fill="#d99f77"/>
        <!-- Face -->
        <path d="M37 51 C37 33, 47 26, 60 26 C73 26, 83 33, 83 51 C83 68, 73 83, 60 84 C47 83, 37 68, 37 51 Z" fill="url(#csb_skin)"/>
        <!-- Hair -->
        <path d="M36 47 C35 27, 46 18, 61 18 C75 18, 85 28, 84 47 C80 35, 72 30, 60 30 C48 30, 40 36, 36 47 Z" fill="#1e293b"/>
        <!-- Subtle beard/stubble -->
        <path d="M42 66 C45 78, 52 83, 60 84 C68 83, 75 78, 78 66 C73 73, 67 77, 60 77 C53 77, 47 73, 42 66 Z" fill="#1e293b" opacity="0.22"/>
        <!-- Eyes & Brows -->
        <path d="M43 46 Q49 43 54 45.5" fill="none" stroke="#1e293b" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M66 45.5 Q71 43 77 46" fill="none" stroke="#1e293b" stroke-width="2.4" stroke-linecap="round"/>
        <ellipse cx="49" cy="53" rx="3.4" ry="3.5" fill="#0f172a"/>
        <ellipse cx="71" cy="53" rx="3.4" ry="3.5" fill="#0f172a"/>
        <circle cx="50.2" cy="51.8" r="1.1" fill="#fff"/>
        <circle cx="72.2" cy="51.8" r="1.1" fill="#fff"/>
        <!-- Nose & Smile -->
        <path d="M60 55 L58.6 62 Q60 63.5 61.4 62" fill="none" stroke="#c88d67" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M51 69 Q60 75 69 69" fill="none" stroke="#991b1b" stroke-width="2.4" stroke-linecap="round"/>
        <!-- Stream Mic Boom -->
        <path d="M90 66 Q84 79 70 78" fill="none" stroke="#334155" stroke-width="2.6" stroke-linecap="round"/>
        <ellipse cx="67" cy="78" rx="4.5" ry="3" fill="#10b981"/>
      </svg>`,
    },
    {
      id: "defne",
      name: "Koç Defne",
      role: "Açılış & Gelişim Eğitmeni",
      badge: "Teşvik Edici",
      voiceId: "tr-TR-EmelNeural",
      voiceStyle: "classic",
      voiceRate: 6,
      voicePitch: 2,
      accent: "#f97316",
      greeting: "Hoş geldin! Hadi hamlelerini birlikte inceleyelim ya da yeni bir açılış öğrenelim.",
      openingStart: (name) => `Harika seçim! Şimdi "${name}" açılışını adım adım, mantığını anlayarak öğrenelim.`,
      practiceStart: (name, sideTr) => `Sıra sende! ${sideTr} taşlarla "${name}" açılışının doğru hamlelerini tahtada oyna, takılırsan ipucu isteyebilirsin.`,
      practiceRight: [
        "Süpersin! Tam da açılışın ruhuna uygun doğru hamle.",
        "Harika! Merkez kontrolünü ve taş gelişimini çok güzel kurdun.",
        "Doğru hamle! Bu açılışı hızla kavrıyorsun.",
        "Mükemmel! Tam zamanında ve çok isabetli bir devam.",
      ],
      practiceWrong: (hint) => `Çok yaklaştın ama bu hamle teori dışına çıkıyor. Tekrar dene! (İpucu: ${hint})`,
      practiceDone: (name) => `Tebrikler! "${name}" açılışını hatasız tamamladın — artık maçlarında güvenle oynayabilirsin!`,
      movePrefix: {
        brilliant: "Vay canına, parlak bir hamle!",
        great: "Harika buldun!",
        best: "Çok temiz, en iyi hamle!",
        book: "Kitap gibi sağlam açılış hamlesi.",
        excellent: "Çok güçlü ve sağlam bir devam.",
        good: "Güzel, oynanabilir bir hamle.",
        inaccuracy: "Küçük bir fırsat kaçtı ama telaş yok.",
        mistake: "Dikkat, burada biraz avantaj kaybettik.",
        blunder: "Eyvah, burada kritik bir hata oldu — birlikte doğrusuna bakalım!",
      },
      avatar: `<svg viewBox="0 0 120 120" class="coach-avatar-svg" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="cd_bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#334155"/><stop offset="100%" stop-color="#1e293b"/>
          </linearGradient>
          <linearGradient id="cd_hair" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#ea580c"/><stop offset="55%" stop-color="#c2410c"/><stop offset="100%" stop-color="#7c2d12"/>
          </linearGradient>
          <linearGradient id="cd_skin" x1="0.3" y1="0" x2="0.7" y2="1">
            <stop offset="0%" stop-color="#fde1c9"/><stop offset="100%" stop-color="#f2be98"/>
          </linearGradient>
        </defs>
        <rect width="120" height="120" rx="18" fill="url(#cd_bg)"/>
        <!-- Back wavy auburn hair -->
        <path d="M26 52 C22 72, 20 92, 28 112 L92 112 C100 92, 98 72, 94 52 C92 26, 78 14, 60 14 C42 14, 28 26, 26 52 Z" fill="url(#cd_hair)"/>
        <!-- Blazer & Ivory Shirt -->
        <path d="M18 120 C20 97, 34 89, 60 89 C86 89, 100 97, 102 120 Z" fill="#334155"/>
        <path d="M46 90 L60 116 L74 90 Z" fill="#f8fafc"/>
        <path d="M44 89 L56 116 L41 114 L34 95 Z" fill="#1e293b"/>
        <path d="M76 89 L64 116 L79 114 L86 95 Z" fill="#1e293b"/>
        <!-- Neck -->
        <rect x="52" y="75" width="16" height="19" rx="7" fill="#e8b08a"/>
        <!-- Face -->
        <path d="M38 50 C38 33, 48 26, 60 26 C72 26, 82 33, 82 50 C82 67, 73 82, 60 83 C47 82, 38 67, 38 50 Z" fill="url(#cd_skin)"/>
        <!-- Soft blush -->
        <ellipse cx="46" cy="61" rx="5.5" ry="3" fill="#f43f5e" opacity="0.16"/>
        <ellipse cx="74" cy="61" rx="5.5" ry="3" fill="#f43f5e" opacity="0.16"/>
        <!-- Eyes & Brows -->
        <path d="M44 47 Q49 44 54 46.5" fill="none" stroke="#7c2d12" stroke-width="2.1" stroke-linecap="round"/>
        <path d="M66 46.5 Q71 44 76 47" fill="none" stroke="#7c2d12" stroke-width="2.1" stroke-linecap="round"/>
        <ellipse cx="49" cy="53" rx="3.4" ry="3.7" fill="#1e293b"/>
        <ellipse cx="71" cy="53" rx="3.4" ry="3.7" fill="#1e293b"/>
        <circle cx="50.2" cy="51.8" r="1.2" fill="#fff"/>
        <circle cx="72.2" cy="51.8" r="1.2" fill="#fff"/>
        <!-- Nose & Warm Smile -->
        <path d="M60 55 L58.5 62 Q60 63.5 61.5 62" fill="none" stroke="#d4966e" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M51.5 68.5 Q60 75 68.5 68.5" fill="none" stroke="#b91c1c" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M53.5 69.5 Q60 73.5 66.5 69.5" fill="#fff" opacity="0.85"/>
        <!-- Swept front auburn hair locks -->
        <path d="M35 50 C34 30, 48 16, 65 18 C82 20, 91 34, 86 58 C84 42, 76 32, 65 29 C54 34, 43 40, 35 50 Z" fill="url(#cd_hair)"/>
        <path d="M29 64 C26 80, 32 95, 38 103 C34 88, 37 74, 40 64 Z" fill="#ea580c" opacity="0.85"/>
        <path d="M50 22 C60 20, 72 24, 78 33" fill="none" stroke="#fdba74" stroke-width="2" stroke-linecap="round" opacity="0.45"/>
      </svg>`,
    },
    {
      id: "kerem",
      name: "Koç Kerem",
      role: "Enerjik Maç Yorumcusu",
      badge: "Yayıncı Tarzı",
      voiceId: "tr-TR-AhmetNeural",
      voiceStyle: "energetic",
      voiceRate: 10,
      voicePitch: 1,
      accent: "#22c55e",
      greeting: "Selam şampiyon! Hamlelerini gönder, maçın tüm kırılma anlarını tek tek yakalayalım!",
      openingStart: (name) => `Efsane bir açılış seçtin! "${name}" ile rakiplerini daha ilk 10 hamlede şaşırtmaya hazır mısın?`,
      practiceStart: (name, sideTr) => `Hadi bakalım! ${sideTr} taşlar sende — "${name}" hamlelerini tahtada göster!`,
      practiceRight: [
        "İşte bu! Nokta atışı hamle!",
        "Helal be! Tam usta işi oynadın.",
        "Boom! Doğru devam yolu geldi!",
        "Çok temiz, rakibe nefes aldırmıyorsun!",
      ],
      practiceWrong: (hint) => `Hop, orada dur bakalım! Başka bir hamle arıyoruz. (İpucu: ${hint})`,
      practiceDone: (name) => `Şahane bitirdin! "${name}" artık repertuarında — sıradaki maçta hemen dene!`,
      movePrefix: {
        brilliant: "Vay be! Tahtayı yakan parlak hamle!",
        great: "İşte bu! Kritik anda tek doğru hamle!",
        best: "Çok temiz, motorun bir numaralı tercihi!",
        book: "Kitap gibi açılış hamlesi.",
        excellent: "Gayet sağlam oynadın!",
        good: "İyi hamle, oyun sürüyor.",
        inaccuracy: "Ufak bir kusur geldi.",
        mistake: "Ayy, burada ciddi bir hata var!",
        blunder: "Eyvah! Büyük hata geldi!",
      },
      avatar: `<svg viewBox="0 0 120 120" class="coach-avatar-svg" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="ck_bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#14532d"/><stop offset="100%" stop-color="#0f172a"/>
          </linearGradient>
          <linearGradient id="ck_skin" x1="0.3" y1="0" x2="0.7" y2="1">
            <stop offset="0%" stop-color="#f7cfb0"/><stop offset="100%" stop-color="#dfa67e"/>
          </linearGradient>
        </defs>
        <rect width="120" height="120" rx="18" fill="url(#ck_bg)"/>
        <!-- Jacket & Crewneck -->
        <path d="M16 120 C18 96, 33 88, 60 88 C87 88, 102 96, 104 120 Z" fill="#15803d"/>
        <path d="M44 89 C48 103, 72 103, 76 89 L72 120 L48 120 Z" fill="#1e293b"/>
        <path d="M36 92 L49 120 L42 120 L31 98 Z" fill="#166534"/>
        <path d="M84 92 L71 120 L78 120 L89 98 Z" fill="#166534"/>
        <!-- Neck -->
        <rect x="51" y="75" width="18" height="18" rx="7" fill="#d4966e"/>
        <!-- Ears -->
        <ellipse cx="37" cy="56" rx="4.5" ry="6.5" fill="#dfa67e"/>
        <ellipse cx="83" cy="56" rx="4.5" ry="6.5" fill="#dfa67e"/>
        <!-- Face -->
        <path d="M38 48 C38 30, 48 24, 60 24 C72 24, 82 30, 82 48 C82 67, 73 83, 60 84 C47 83, 38 67, 38 48 Z" fill="url(#ck_skin)"/>
        <!-- Short Beard -->
        <path d="M39 58 C40 74, 49 85, 60 85 C71 85, 80 74, 81 58 C78 67, 71 72, 60 72 C49 72, 42 67, 39 58 Z" fill="#3b2820" opacity="0.88"/>
        <path d="M51 67 Q60 63 69 67 L68 72 Q60 76 52 72 Z" fill="url(#ck_skin)"/>
        <!-- Hair -->
        <path d="M35 49 C33 27, 45 14, 62 15 C79 16, 88 28, 84 49 C81 36, 75 29, 63 29 C50 29, 41 34, 35 49 Z" fill="#271c19"/>
        <path d="M44 21 C56 17, 69 19, 76 26" fill="none" stroke="#57423c" stroke-width="2.2" stroke-linecap="round" opacity="0.6"/>
        <!-- Eyes & Expressive Brows -->
        <path d="M43 45 Q49 41.5 55 44.5" fill="none" stroke="#271c19" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M65 44.5 Q71 41.5 77 45" fill="none" stroke="#271c19" stroke-width="2.5" stroke-linecap="round"/>
        <ellipse cx="49" cy="52" rx="3.4" ry="3.5" fill="#18181b"/>
        <ellipse cx="71" cy="52" rx="3.4" ry="3.5" fill="#18181b"/>
        <circle cx="50.2" cy="50.8" r="1.15" fill="#fff"/>
        <circle cx="72.2" cy="50.8" r="1.15" fill="#fff"/>
        <!-- Nose & Big Grin -->
        <path d="M60 53 L58.5 60.5 Q60 62 61.8 60.5" fill="none" stroke="#c08057" stroke-width="1.7" stroke-linecap="round"/>
        <path d="M51.5 67 Q60 74.5 68.5 67 Z" fill="#fff"/>
        <path d="M51.5 67 Q60 74.5 68.5 67" fill="none" stroke="#7c2d12" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`,
    },
    {
      id: "hakan",
      name: "Usta Hakan",
      role: "Kıdemli Strateji Ustası",
      badge: "Derin Strateji",
      voiceId: "tr-TR-AhmetNeural",
      voiceStyle: "classic",
      voiceRate: 0,
      voicePitch: -5,
      accent: "#eab308",
      greeting: "Hoş geldin dostum. Acele etmeden konumu okuyalım; satranç sabır ve plan oyunudur.",
      openingStart: (name) => `"${name}" köklü bir stratejik mirasa sahiptir. Her hamlenin arkasındaki planı dikkatle inceleyelim.`,
      practiceStart: (name, sideTr) => `Sakin ol ve planı hatırla. ${sideTr} taşlarla "${name}" hamlelerini sırasıyla uygula.`,
      practiceRight: [
        "Çok yerinde bir hamle, konumsal anlayışın güçleniyor.",
        "Aferin, temel ilkelere sadık kaldın.",
        "Doğru karar. Taşların artık çok daha uyumlu.",
        "Mükemmel, tam bir usta disiplini.",
      ],
      practiceWrong: (hint) => `Bir an durup merkez kontrolünü düşün. Tekrar deneyelim. (İpucu: ${hint})`,
      practiceDone: (name) => `Tebrik ederim. "${name}" açılışının temel yapısını artık biliyorsun.`,
      movePrefix: {
        brilliant: "Olağanüstü bir taktik sezgi.",
        great: "Çok kritik ve isabetli bir karar.",
        best: "Konumun gerektirdiği en doğru hamle.",
        book: "Klasik açılış teorisi.",
        excellent: "Sağlam ve dengeli bir devam yolu.",
        good: "Mantıklı bir hamle.",
        inaccuracy: "Küçük bir konumsal taviz verildi.",
        mistake: "Burada konumun dengesi bozuldu.",
        blunder: "Ciddi bir taktik gözden kaçırma — mutlaka doğrusunu inceleyelim.",
      },
      avatar: `<svg viewBox="0 0 120 120" class="coach-avatar-svg" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="ch_bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#422006"/><stop offset="100%" stop-color="#1c1917"/>
          </linearGradient>
          <linearGradient id="ch_skin" x1="0.3" y1="0" x2="0.7" y2="1">
            <stop offset="0%" stop-color="#f6d1b6"/><stop offset="100%" stop-color="#d9a47e"/>
          </linearGradient>
        </defs>
        <rect width="120" height="120" rx="18" fill="url(#ch_bg)"/>
        <!-- Tweed Vest & Shirt & Tie -->
        <path d="M16 120 C18 96, 33 88, 60 88 C87 88, 102 96, 104 120 Z" fill="#78350f"/>
        <path d="M46 89 L60 116 L74 89 Z" fill="#f8fafc"/>
        <path d="M57 93 L63 93 L65 117 L60 120 L55 117 Z" fill="#991b1b"/>
        <!-- Neck -->
        <rect x="51" y="75" width="18" height="18" rx="7" fill="#cfa07e"/>
        <!-- Ears -->
        <ellipse cx="37" cy="56" rx="4.5" ry="6.5" fill="#d9a47e"/>
        <ellipse cx="83" cy="56" rx="4.5" ry="6.5" fill="#d9a47e"/>
        <!-- Face -->
        <path d="M38 48 C38 30, 48 24, 60 24 C72 24, 82 30, 82 48 C82 67, 73 83, 60 84 C47 83, 38 67, 38 48 Z" fill="url(#ch_skin)"/>
        <!-- Silver-gray beard & mustache -->
        <path d="M39 58 C40 76, 49 87, 60 87 C71 87, 80 76, 81 58 C78 67, 71 71, 60 71 C49 71, 42 67, 39 58 Z" fill="#cbd5e1"/>
        <path d="M49 65 Q60 61 71 65 Q69 70 60 69 Q51 70 49 65 Z" fill="#e2e8f0"/>
        <!-- Silver Hair -->
        <path d="M35 48 C34 27, 46 15, 60 15 C74 15, 86 27, 85 48 C81 36, 74 28, 60 28 C46 28, 39 36, 35 48 Z" fill="#94a3b8"/>
        <path d="M44 21 C54 18, 66 18, 76 23" fill="none" stroke="#f1f5f9" stroke-width="2" stroke-linecap="round" opacity="0.6"/>
        <!-- Round Glasses -->
        <circle cx="49" cy="52" r="8.2" fill="rgba(255,255,255,0.12)" stroke="#d97706" stroke-width="2.2"/>
        <circle cx="71" cy="52" r="8.2" fill="rgba(255,255,255,0.12)" stroke="#d97706" stroke-width="2.2"/>
        <line x1="57.2" y1="52" x2="62.8" y2="52" stroke="#d97706" stroke-width="2.2"/>
        <!-- Eyes & Silver Brows -->
        <path d="M43 42.5 Q49 40 55 42" fill="none" stroke="#cbd5e1" stroke-width="2.3" stroke-linecap="round"/>
        <path d="M65 42 Q71 40 77 42.5" fill="none" stroke="#cbd5e1" stroke-width="2.3" stroke-linecap="round"/>
        <circle cx="49" cy="52" r="2.8" fill="#1e293b"/>
        <circle cx="71" cy="52" r="2.8" fill="#1e293b"/>
        <circle cx="50" cy="51" r="1" fill="#fff"/>
        <circle cx="72" cy="51" r="1" fill="#fff"/>
        <!-- Gentle Smile -->
        <path d="M54 72 Q60 76 66 72" fill="none" stroke="#64748b" stroke-width="2" stroke-linecap="round"/>
      </svg>`,
    },
    {
      id: "selin",
      name: "Koç Selin",
      role: "Taktik & Kombinasyon Uzmanı",
      badge: "Keskin Taktik",
      voiceId: "tr-TR-EmelNeural",
      voiceStyle: "energetic",
      voiceRate: 12,
      voicePitch: 4,
      accent: "#22d3ee",
      greeting: "Merhaba! Taktik fırsatları, çatalları ve gizli matları birlikte avlamaya hazır mısın?",
      openingStart: (name) => `"${name}" çok keskin taktik fikirlerle dolu! Gel ana varyantı ve tuzakları hemen görelim.`,
      practiceStart: (name, sideTr) => `Odaklan! ${sideTr} taşlarla "${name}" hamlelerini keskin bir şekilde oynama sırası sende.`,
      practiceRight: [
        "Keskin hamle! Tam hedefi vurdun.",
        "Harika! Rakibe hiç şans tanımıyorsun.",
        "Doğru! Taktik gözün giderek keskinleşiyor.",
        "Süper devam, tam teoriye uygun!",
      ],
      practiceWrong: (hint) => `Burada daha keskin bir fikir var! Tekrar bak. (İpucu: ${hint})`,
      practiceDone: (name) => `Mükemmel performans! "${name}" artık tamamen kontrolünde.`,
      movePrefix: {
        brilliant: "İnanılmaz bir taktik vuruş!",
        great: "Çok keskin, tek kazanan hamle!",
        best: "Tam isabet, en güçlü hamle!",
        book: "Sağlam teori hamlesi.",
        excellent: "Çok etkili devam!",
        good: "Güzel hamle.",
        inaccuracy: "Daha keskin bir seçenek vardı.",
        mistake: "Taktik bir açık verildi!",
        blunder: "Büyük taktik hata! Hemen doğrusunu görelim!",
      },
      avatar: `<svg viewBox="0 0 120 120" class="coach-avatar-svg" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="cs_bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#164e63"/><stop offset="100%" stop-color="#0f172a"/>
          </linearGradient>
          <linearGradient id="cs_skin" x1="0.3" y1="0" x2="0.7" y2="1">
            <stop offset="0%" stop-color="#fde2ce"/><stop offset="100%" stop-color="#efc09d"/>
          </linearGradient>
        </defs>
        <rect width="120" height="120" rx="18" fill="url(#cs_bg)"/>
        <!-- High Ponytail -->
        <path d="M74 22 C94 20, 106 38, 100 62 C93 52, 86 42, 78 34 Z" fill="#1e1b4b"/>
        <circle cx="77" cy="24" r="5" fill="#22d3ee"/>
        <!-- Teal Turtleneck Sweater -->
        <path d="M18 120 C20 97, 34 89, 60 89 C86 89, 100 97, 102 120 Z" fill="#0f766e"/>
        <rect x="49" y="76" width="22" height="18" rx="6" fill="#0d9488"/>
        <!-- Face -->
        <path d="M38 50 C38 33, 48 25, 60 25 C72 25, 82 33, 82 50 C82 67, 73 82, 60 83 C47 82, 38 67, 38 50 Z" fill="url(#cs_skin)"/>
        <!-- Sleek Hair Bangs -->
        <path d="M36 50 C35 28, 46 16, 60 16 C75 16, 85 28, 84 50 C81 36, 73 30, 62 29 C50 30, 42 38, 36 50 Z" fill="#1e1b4b"/>
        <!-- Stylish Glasses -->
        <rect x="40.5" y="46.5" width="16.5" height="12" rx="4.5" fill="rgba(34,211,238,0.1)" stroke="#22d3ee" stroke-width="2"/>
        <rect x="63" y="46.5" width="16.5" height="12" rx="4.5" fill="rgba(34,211,238,0.1)" stroke="#22d3ee" stroke-width="2"/>
        <line x1="57" y1="52" x2="63" y2="52" stroke="#22d3ee" stroke-width="2"/>
        <!-- Eyes & Brows -->
        <path d="M43 43 Q48.5 40.5 54 43" fill="none" stroke="#1e1b4b" stroke-width="2" stroke-linecap="round"/>
        <path d="M66 43 Q71.5 40.5 77 43" fill="none" stroke="#1e1b4b" stroke-width="2" stroke-linecap="round"/>
        <circle cx="49" cy="52.5" r="3" fill="#0f172a"/>
        <circle cx="71" cy="52.5" r="3" fill="#0f172a"/>
        <circle cx="50" cy="51.4" r="1.1" fill="#fff"/>
        <circle cx="72" cy="51.4" r="1.1" fill="#fff"/>
        <!-- Confident Smile -->
        <path d="M60 55 L58.8 61.5 Q60 62.8 61.2 61.5" fill="none" stroke="#d4966e" stroke-width="1.5" stroke-linecap="round"/>
        <path d="M52 68.5 Q60 75 68 68.5" fill="none" stroke="#be123c" stroke-width="2.3" stroke-linecap="round"/>
      </svg>`,
    },
  ];

  window.CHESS_COACHES = COACHES;
  window.getCoachById = (id) => COACHES.find((c) => c.id === id) || COACHES[0];
})();
