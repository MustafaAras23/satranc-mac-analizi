/* Stockfish 19 Chess Match Analyzer — Interactive Frontend */

(() => {
  const START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
  const START_WHITE_LEGAL_MOVES = {
    a2: [{ uci: "a2a3", to: "a3", promotion: null }, { uci: "a2a4", to: "a4", promotion: null }],
    b2: [{ uci: "b2b3", to: "b3", promotion: null }, { uci: "b2b4", to: "b4", promotion: null }],
    c2: [{ uci: "c2c3", to: "c3", promotion: null }, { uci: "c2c4", to: "c4", promotion: null }],
    d2: [{ uci: "d2d3", to: "d3", promotion: null }, { uci: "d2d4", to: "d4", promotion: null }],
    e2: [{ uci: "e2e3", to: "e3", promotion: null }, { uci: "e2e4", to: "e4", promotion: null }],
    f2: [{ uci: "f2f3", to: "f3", promotion: null }, { uci: "f2f4", to: "f4", promotion: null }],
    g2: [{ uci: "g2g3", to: "g3", promotion: null }, { uci: "g2g4", to: "g4", promotion: null }],
    h2: [{ uci: "h2h3", to: "h3", promotion: null }, { uci: "h2h4", to: "h4", promotion: null }],
    b1: [{ uci: "b1a3", to: "a3", promotion: null }, { uci: "b1c3", to: "c3", promotion: null }],
    g1: [{ uci: "g1f3", to: "f3", promotion: null }, { uci: "g1h3", to: "h3", promotion: null }],
  };
  const PLAY_SVG = `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>`;
  const PAUSE_SVG = `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>`;
  const USER_MONOGRAM_SVG = `<svg viewBox="0 0 40 40"><rect width="40" height="40" rx="9" fill="#064e3b"/><circle cx="20" cy="15" r="6" fill="#6ee7b7"/><path d="M9 35c1.5-6.5 6-9.5 11-9.5s9.5 3 11 9.5Z" fill="#34d399"/></svg>`;
  const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"];
  const PIECE_VALUES = { p: 1, n: 3, b: 3, r: 5, q: 9 };
  const PIECE_UNICODE_W = { q: "♕", r: "♖", b: "♗", n: "♘", p: "♙" };
  const PIECE_UNICODE_B = { q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };

  const CLASS_ORDER = [
    { key: "brilliant", label: "Parlak", symbol: "!!", color: "#22d3ee", primary: false },
    { key: "great", label: "Çok iyi", symbol: "!", color: "#38bdf8", primary: true },
    { key: "best", label: "En iyi", symbol: "★", color: "#22c55e", primary: true },
    { key: "excellent", label: "Mükemmel", symbol: "✓", color: "#4ade80", primary: true },
    { key: "good", label: "İyi", symbol: "•", color: "#86efac", primary: false },
    { key: "book", label: "Kitap", symbol: "📖", color: "#c084fc", primary: false },
    { key: "inaccuracy", label: "Kusur", symbol: "?!", color: "#facc15", primary: false },
    { key: "mistake", label: "Hata", symbol: "?", color: "#fb923c", primary: true },
    { key: "miss", label: "Kaçırılan hamle", symbol: "✕", color: "#f43f5e", primary: true },
    { key: "blunder", label: "Büyük Hata", symbol: "??", color: "#ef4444", primary: true },
  ];

  const STUDIO_BACKDROPS = [
    // ✦ Canlı Dinamik Dünyalar (6 Farklı 60fps Canlı Sahne: Uzay, Meteor, Yağmur, Aurora, Sakura, Kar)
    { id: "bg-live-earth", cat: "live", catLabel: "✦ Canlı Uzay", name: "Canlı Uzay · Dönen Dünya", isPhoto: false, isLive: true, preview: "url('/wallpapers/earth_night.jpg')" },
    { id: "bg-live-meteors", cat: "live", catLabel: "✦ Canlı Uzay", name: "Meteor Yağmuru · Yörünge", isPhoto: false, isLive: true, preview: "url('/wallpapers/earth_horizon.jpg')" },
    { id: "bg-live-rain", cat: "live", catLabel: "✦ Canlı Şehir", name: "Canlı Yağmur · Tokyo Camı", isPhoto: true, isLive: true, preview: "url('/wallpapers/city_tokyo.jpg')" },
    { id: "bg-live-aurora", cat: "live", catLabel: "✦ Canlı Doğa", name: "Canlı Kuzey Işıkları (Aurora)", isPhoto: true, isLive: true, preview: "url('/wallpapers/earth_aurora.jpg')" },
    { id: "bg-live-sakura", cat: "live", catLabel: "✦ Canlı Japonya", name: "Canlı Kiraz Çiçekleri & Fener", isPhoto: true, isLive: true, preview: "url('/wallpapers/nature_sakura.jpg')" },
    { id: "bg-live-snow", cat: "live", catLabel: "✦ Canlı Kış", name: "Canlı Kar Yağışı · Alpler", isPhoto: true, isLive: true, preview: "url('/wallpapers/lounge_cabin.jpg')" },

    // Uzay & Dünya (Full-HD Uzay ve Yörünge Fotoğrafları)
    { id: "bg-earth-horizon", cat: "earth", catLabel: "Uzay", name: "Yörünge Gün Doğumu", isPhoto: true, preview: "url('/wallpapers/earth_horizon.jpg')" },
    { id: "bg-earth-night", cat: "earth", catLabel: "Uzay", name: "Gece Işıkları (Uzay)", isPhoto: true, preview: "url('/wallpapers/earth_night.jpg')" },
    { id: "bg-space-saturn", cat: "earth", catLabel: "Uzay", name: "Satürn Halkaları", isPhoto: true, preview: "url('/wallpapers/space_saturn.jpg')" },
    { id: "bg-space-nebula", cat: "earth", catLabel: "Uzay", name: "Carina Bulutsusu (Webb)", isPhoto: true, preview: "url('/wallpapers/space_nebula.jpg')" },
    { id: "bg-earth-aurora", cat: "earth", catLabel: "Dünya", name: "Kuzey Işıkları (Fiyort)", isPhoto: true, preview: "url('/wallpapers/earth_aurora.jpg')" },

    // Şehirler (Full-HD Gece & Yağmur Şehir Manzaraları)
    { id: "bg-city-rain", cat: "city", catLabel: "Şehir", name: "Yağmurlu Gece Caddesi", isPhoto: true, preview: "url('/wallpapers/city_rain.jpg')" },
    { id: "bg-city-tokyo", cat: "city", catLabel: "Şehir", name: "Tokyo Neon Yağmur", isPhoto: true, preview: "url('/wallpapers/city_tokyo.jpg')" },
    { id: "bg-city-paris", cat: "city", catLabel: "Şehir", name: "Paris · Yağmurlu Gece", isPhoto: true, preview: "url('/wallpapers/city_paris.jpg')" },
    { id: "bg-city-istanbul", cat: "city", catLabel: "Şehir", name: "İstanbul Boğazı", isPhoto: true, preview: "url('/wallpapers/city_istanbul.jpg')" },
    { id: "bg-city-london", cat: "city", catLabel: "Şehir", name: "Londra · Karlı Köprü", isPhoto: true, preview: "url('/wallpapers/city_london.jpg')" },
    { id: "bg-city-skyline", cat: "city", catLabel: "Şehir", name: "Alacakaranlık Gökdelenler", isPhoto: true, preview: "url('/wallpapers/city_skyline.jpg')" },

    // Doğa & Manzara (Full-HD Fotoğraflar)
    { id: "bg-nature-alps", cat: "nature", catLabel: "Doğa", name: "İsviçre Alpleri · Göl", isPhoto: true, preview: "url('/wallpapers/nature_alps.jpg')" },
    { id: "bg-nature-sakura", cat: "nature", catLabel: "Doğa", name: "Kyoto Kiraz Çiçekleri", isPhoto: true, preview: "url('/wallpapers/nature_sakura.jpg')" },
    { id: "bg-nature-fjord", cat: "nature", catLabel: "Doğa", name: "Norveç Fiyortları · Sis", isPhoto: true, preview: "url('/wallpapers/nature_fjord.jpg')" },
    { id: "bg-nature-desert", cat: "nature", catLabel: "Doğa", name: "Sahra · Samanyolu Çölü", isPhoto: true, preview: "url('/wallpapers/nature_desert.jpg')" },
    { id: "bg-nature-waterfall", cat: "nature", catLabel: "Doğa", name: "İzlanda Bazalt Şelalesi", isPhoto: true, preview: "url('/wallpapers/nature_waterfall.jpg')" },
    { id: "bg-nature-volcano", cat: "nature", catLabel: "Doğa", name: "Ateş & Lav · Yanardağ", isPhoto: true, preview: "url('/wallpapers/nature_volcano.jpg')" },
    { id: "bg-ocean-stars", cat: "nature", catLabel: "Doğa", name: "Yıldızlı Gece Ufku", isPhoto: true, preview: "url('/wallpapers/ocean_biolum.jpg')" },
    { id: "bg-nature-forest", cat: "nature", catLabel: "Doğa", name: "Sisli Çam Ormanı", isPhoto: true, preview: "url('/wallpapers/nature_forest.jpg')" },
    { id: "bg-nature-valley", cat: "nature", catLabel: "Doğa", name: "Sisli Dağ Vadisi", isPhoto: true, preview: "url('/wallpapers/nature_valley.jpg')" },

    // Salon & Kış (Full-HD Mimari & Kış Fotoğrafları)
    { id: "bg-lounge-library", cat: "lounge", catLabel: "Salon", name: "Kraliyet Kütüphanesi", isPhoto: true, preview: "url('/wallpapers/lounge_library.jpg')" },
    { id: "bg-lounge-cabin", cat: "lounge", catLabel: "Kış", name: "Karlı Alpler & Orman", isPhoto: true, preview: "url('/wallpapers/lounge_cabin.jpg')" },
  ];

  const BOARD_THEMES = [
    { id: "theme-transparent-glass", name: "Saydam Kristal", badge: "Saydam Cam", light: "rgba(216,238,255,0.45)", dark: "rgba(10,20,38,0.72)", frame: "#7dd3fc" },
    { id: "theme-oak-club", name: "FIDE Şimşir & Gül", badge: "Gerçekçi Ahşap", light: "#edd6b0", dark: "#9c623d", frame: "#4b2d1b" },
    { id: "theme-tournament-pro", name: "Ustalar Yeşili", badge: "Turnuva", light: "#eeeed2", dark: "#5c8248", frame: "#3b572d" },
    { id: "theme-carrara", name: "Carrara & Zümrüt", badge: "Mermer", light: "#f2f4f5", dark: "#326359", frame: "#d4af37" },
    { id: "theme-obsidian-slate", name: "Antrasit Kayrak", badge: "Doğal Taş", light: "#cfd7e0", dark: "#4c5868", frame: "#334155" },
    { id: "theme-ocean-ice", name: "Buzul & Okyanus", badge: "Modern", light: "#dce9f2", dark: "#3f6a86", frame: "#1d3a4e" },
    { id: "theme-royal-burgundy", name: "Bordo Salon", badge: "Klasik", light: "#efe2cf", dark: "#7b3540", frame: "#4f1d27" },
    { id: "theme-olive-wood", name: "Akdeniz Zeytin", badge: "Gerçekçi Ahşap", light: "#e4d4b4", dark: "#7d623f", frame: "#4a3822" },
    { id: "theme-sandstone", name: "Kumtaşı & Terrakota", badge: "Doğal Taş", light: "#f0dfc4", dark: "#b36b49", frame: "#6e3d28" },
    { id: "theme-wood", name: "Klasik Ceviz", badge: "Ahşap", light: "#e5d2b0", dark: "#a67b5b", frame: "#7d5a3c" },
    { id: "theme-walnut", name: "Koyu Maun", badge: "Ahşap", light: "#e3cba5", dark: "#7e5233", frame: "#4a2712" },
    { id: "theme-vintage", name: "Turkuaz & Ahşap", badge: "Özel", light: "#f1d9be", dark: "#5e8286", frame: "#432c1d" },
    { id: "theme-marquetry", name: "Mozaik & Kakma", badge: "Şekilli", light: "#edd29d", dark: "#7d431e", frame: "#d4a44c" },
    { id: "theme-royal-marble", name: "Kraliyet Mermer", badge: "Şekilli", light: "#ecece8", dark: "#28574f", frame: "#d4af37" },
    { id: "theme-green", name: "Klasik Yeşil", badge: "Temel", light: "#e8ebd0", dark: "#749454", frame: "#4a6332" },
    { id: "theme-slate", name: "Gece Mavisi", badge: "Temel", light: "#dce2e6", dark: "#6b8090", frame: "#3d5161" },
    { id: "theme-purple", name: "Mor Kadife", badge: "Temel", light: "#e5e0f0", dark: "#745b91", frame: "#4a3366" },
    { id: "theme-neon", name: "Neon Siber", badge: "Şekilli", light: "#2d374c", dark: "#181e2c", frame: "#22d3ee" },
  ];

  const state = {
    notation: "en", // "en" | "tr"
    flipped: false,
    showArrows: true,
    soundOn: true,
    soundPack: "studio", // "studio" (Paket 1 — Mevcut) | "chesscom" (Paket 2 — Chess.com)
    voiceCoachOn: false,
    studioBackdrop: "bg-live-earth",
    backdropCategory: "all",
    boardTheme: "theme-oak-club",
    pieceSet: "staunton_pro",
    coachId: "sabo",
    animSpeedMs: 220,
    showCoords: true,
    showLegalHints: true,
    premoveEnabled: true,
    premoveRightClick: true,
    voiceId: "custom_profile",
    voiceStyle: "energetic",
    voiceRate: 0,
    voicePitch: 0,
    neuralTtsReady: true,
    customSounds: {}, // slot -> {url, original_name}
    activeView: "vs", // "vs" | "analysis" | "puzzles" | "openings" | "history"
    activeTab: "input", // analysis subtab: "input" | "analysis" | "summary"
    sidePanelOpen: true,
    filter: "all", // "all" | "errors" | "critical"
    importPlatform: "chesscom",
    currentSource: "manual",
    historyFavOnly: false,
    historyItems: [],

    // Openings Studio 2.0 state (Multi-Variation + 7,982-pos ECO Explorer + Free Branching)
    openingsCatalog: [],
    openingCategory: "all",
    activeLesson: null,
    activeVariationId: "main",
    openingFreeMode: false,
    lessonMode: "study", // "study" | "practice" | "explore"
    lessonPly: 0,
    openingBranch: [],
    openingExplorerData: null,
    openingEngineData: null,
    openingSfEnabled: true,
    openingExploreSeq: 0,
    openingHoverArrow: null,
    practiceHintArrow: null,
    practiceBusy: false,
    practiceFlexible: true,
    practiceAltPending: null,
    lastBubbleText: "",

    // VS Match Arena state
    vsOpponents: { bots: [], grandmasters: [] },
    vsSubTab: "bots", // "bots" | "gm" | "friend"
    vsPreferredColor: "white", // "white" | "black" | "random"
    vsBotSpeed: "normal", // "fast" | "normal" | "calm" | "slow"
    vsMatchSeq: 0,
    vsActive: false,
    vsOpponent: null,
    vsUserColor: "white",
    vsFen: START_FEN,
    vsHistory: [],
    vsEval: null,
    vsThinking: false,
    vsGameOver: false,
    vsHintArrow: null,
    vsBeaten: {},
    voiceProfile: null,

    // Friend 1v1 VS (Arkadaşla VS — Strict Blind Mode: NO eval bar, NO move commentary until post-game review!)
    pvpActive: false,
    pvpMode: "local", // "local" | "room"
    pvpHostColor: "white",
    pvpFen: START_FEN,
    pvpMoves: [], // [{move_number, color, san, tr_san, uci, from, to, is_capture, is_castling, is_check, is_checkmate, fen_after}]
    pvpWhiteName: "Oyuncu 1",
    pvpBlackName: "Oyuncu 2",
    pvpAutoFlip: false,
    pvpTimeControl: "none",
    pvpHasClock: false,
    pvpBaseMs: 0,
    pvpIncMs: 0,
    pvpWhiteMs: 0,
    pvpBlackMs: 0,
    pvpClockStarted: false,
    pvpLastTickAt: 0,
    pvpClockTimer: null,
    pvpGameOver: false,
    pvpResult: "*",
    pvpTermination: "",
    pvpRoomCode: "",
    pvpRoomToken: "",
    pvpMyColor: null,
    pvpRoomStatus: "idle", // "idle" | "waiting" | "playing" | "finished"
    pvpRoomVersion: 0,
    pvpPollTimer: null,
    pvpNetInfo: null,
    pvpDrawOfferBy: null,
    pvpRematchVotes: [],
    pvpBusy: false,

    // Lichess CC0 Puzzles with Coach state
    puzzleActive: false,
    puzzleMeta: null,
    puzzle: null,
    puzzleSeq: 0,
    puzzleFen: START_FEN,
    puzzleStepIndex: 1,
    puzzleLastMove: null,
    puzzleHintLevel: 0,
    puzzleHintArrow: null,
    puzzleHighlightSq: null,
    puzzleSolved: false,
    puzzleFailedAttempt: false,
    puzzleUsedSpoiler: false,
    puzzleBusy: false,
    puzzleBand: "adaptive",
    puzzleTheme: "all",
    puzzleRating: 1200,
    puzzleStreak: 0,
    puzzleSolvedCount: 0,
    puzzleSolvedIds: [],

    // Engine & settings (default Dengeli: d14, 280ms cap, MultiPV 2, warm 256MB hash -> ~10-22s full game)
    depth: 14,
    timePerMove: 0.28,
    threads: 8,
    multipv: 2,
    presetLabel: "Dengeli",
    analyzing: false,
    currentJobId: null,
    abortController: null,

    // Main game state
    headers: { White: "Beyaz", Black: "Siyah", Event: "Satranç Maç Analizi", Result: "*" },
    startFen: START_FEN,
    opening: null,
    moves: [],       // 1..N analyzed or preview moves
    evalsByPly: {},  // 0..N normalized eval objects
    currentPly: 0,
    summary: null,

    // Interactive board input (when in input tab with no active analysis)
    draftMoves: [],  // [{san, tr_san, uci, from, to, fen, is_capture, is_check}]
    draftFen: START_FEN,

    // Exploration ("what-if") branch during analysis review
    exploring: false,
    exploreBasePly: 0,
    exploreStack: [], // [{fen, san, tr_san, uci, from, to, is_capture, is_check}]
    exploreAnalysis: null,
    exploreReqSeq: 0,

    // Interaction state
    legalMoves: {},
    selectedSq: null,
    pendingPromo: null,
    hoverArrow: null,
    autoplayTimer: null,

    // Chess.com-style right-click highlights & tactical arrows (incl. L-shaped Knight arrows)
    userHighlights: new Map(), // sq -> "red" | "green" | "blue" | "orange"
    userArrows: [], // [{ from, to, colorKey }]
    rightDrag: null, // { fromSq, currSq, hlColorKey, arrowColorKey, isPremoveCandidate }

    // Instant Premove (Ön Hamle) queue & optimistic VS move rendering
    premoveQueue: [], // [{ from, to, promotion }]
    premoveSelectedSq: null,
    vsOptimisticMove: null, // { from, to, uci, promotion } while /api/vs/player-move evaluates
  };

  // DOM refs
  const $ = (id) => document.getElementById(id);
  const el = {
    engineStatus: $("engineStatus"),
    engineStatusText: $("engineStatusText"),
    headerModeTitle: $("headerModeTitle"),
    headerCoachChip: $("headerCoachChip"),
    headerCoachAv: $("headerCoachAv"),
    headerCoachLabel: $("headerCoachLabel"),
    sidePanelToggleBtn: $("sidePanelToggleBtn"),
    sidePanelToggleLabel: $("sidePanelToggleLabel"),
    sidePanelEdgeBtn: $("sidePanelEdgeBtn"),
    soundIconOn: $("soundIconOn"),
    soundIconOff: $("soundIconOff"),
    chessboard: $("chessboard"),
    fxLayer: $("fxLayer"),
    arrowOverlay: $("arrowOverlay"),
    evalBar: $("evalBar"),
    evalFillWhite: $("evalFillWhite"),
    evalLabelTop: $("evalLabelTop"),
    evalLabelBottom: $("evalLabelBottom"),
    topAvatarSlot: $("topAvatarSlot"),
    bottomAvatarSlot: $("bottomAvatarSlot"),
    topColorDot: $("topColorDot"),
    topPlayerName: $("topPlayerName"),
    topEloPill: $("topEloPill"),
    topCaptured: $("topCaptured"),
    topClockBadge: $("topClockBadge"),
    topAccBadge: $("topAccBadge"),
    bottomColorDot: $("bottomColorDot"),
    bottomPlayerName: $("bottomPlayerName"),
    bottomEloPill: $("bottomEloPill"),
    bottomCaptured: $("bottomCaptured"),
    bottomClockBadge: $("bottomClockBadge"),
    bottomAccBadge: $("bottomAccBadge"),
    promoModal: $("promoModal"),
    promoChoices: $("promoChoices"),
    exploreBanner: $("exploreBanner"),
    exploreMovesText: $("exploreMovesText"),
    movesInput: $("movesInput"),
    fenInput: $("fenInput"),
    inputError: $("inputError"),
    analyzeBtn: $("analyzeBtn"),
    previewBtn: $("previewBtn"),
    depthSummary: $("depthSummary"),
    threadsSlider: $("threadsSlider"),
    threadsVal: $("threadsVal"),
    multipvSlider: $("multipvSlider"),
    multipvVal: $("multipvVal"),
    examplesList: $("examplesList"),
    progressBanner: $("progressBanner"),
    progressText: $("progressText"),
    progressFill: $("progressFill"),
    cancelBtn: $("cancelBtn"),
    openingChip: $("openingChip"),
    miniAccW: $("miniAccW"),
    miniAccB: $("miniAccB"),
    evalChart: $("evalChart"),
    evalChartWrap: $("evalChartWrap"),
    chartHoverVal: $("chartHoverVal"),
    coachEmpty: $("coachEmpty"),
    coachContent: $("coachContent"),
    coachBadge: $("coachBadge"),
    coachTitle: $("coachTitle"),
    coachSub: $("coachSub"),
    coachEval: $("coachEval"),
    coachComment: $("coachComment"),
    coachTactics: $("coachTactics"),
    coachSpeakBtn: $("coachSpeakBtn"),
    coachBestRow: $("coachBestRow"),
    playBestMoveBtn: $("playBestMoveBtn"),
    pvTitle: $("pvTitle"),
    pvDepth: $("pvDepth"),
    pvList: $("pvList"),
    movesTableWrap: $("movesTableWrap"),
    summaryEmpty: $("summaryEmpty"),
    summaryContent: $("summaryContent"),
    summaryElapsed: $("summaryElapsed"),
    grCoachAv: $("grCoachAv"),
    grCoachVerdict: $("grCoachVerdict"),
    summaryEvalChart: $("summaryEvalChart"),
    summaryEvalChartWrap: $("summaryEvalChartWrap"),
    grWhiteTile: $("grWhiteTile"),
    grBlackTile: $("grBlackTile"),
    summaryAccWhite: $("summaryAccWhite"),
    summaryAccBlack: $("summaryAccBlack"),
    summaryNameWhite: $("summaryNameWhite"),
    summaryNameBlack: $("summaryNameBlack"),
    summaryAcplWhite: $("summaryAcplWhite"),
    summaryAcplBlack: $("summaryAcplBlack"),
    summaryPerfWhite: $("summaryPerfWhite"),
    summaryPerfBlack: $("summaryPerfBlack"),
    grExpandBtn: $("grExpandBtn"),
    grAcplStrip: $("grAcplStrip"),
    grStartReviewBtn: $("grStartReviewBtn"),
    breakdownTable: $("breakdownTable"),
    momentsList: $("momentsList"),
    toast: $("toast"),
    btnPlay: $("btnPlay"),
    btnArrowToggle: $("btnArrowToggle"),
    soundToggle: $("soundToggle"),
    voiceToggle: $("voiceToggle"),
    voiceSettingsBtn: $("voiceSettingsBtn"),
    customizeBtn: $("customizeBtn"),
    customizeModal: $("customizeModal"),
    customizeModalClose: $("customizeModalClose"),
    coachPickerGrid: $("coachPickerGrid"),
    backdropPickerGrid: $("backdropPickerGrid"),
    boardPickerGrid: $("boardPickerGrid"),
    piecePickerGrid: $("piecePickerGrid"),
    prefCoords: $("prefCoords"),
    prefLegalHints: $("prefLegalHints"),
    prefPremove: $("prefPremove"),
    prefPremoveRightClick: $("prefPremoveRightClick"),
    stageCoachAvatar: $("stageCoachAvatar"),
    stageCoachName: $("stageCoachName"),
    stageSpeechBubble: $("stageSpeechBubble"),
    stageSpeechTag: $("stageSpeechTag"),
    stageSpeechText: $("stageSpeechText"),
    stageSpeakBtn: $("stageSpeakBtn"),
    coachAvatarBtn: $("coachAvatarBtn"),
    coachEmotePopup: $("coachEmotePopup"),
    coachEmoteBtn: $("coachEmoteBtn"),
    coachEmoteTray: $("coachEmoteTray"),
    brandLogoBtn: $("brandLogoBtn"),
    openingsCatalog: $("openingsCatalog"),
    openingSearch: $("openingSearch"),
    openingsList: $("openingsList"),
    openingLessonView: $("openingLessonView"),
    lessonTitle: $("lessonTitle"),
    lessonEcoBadge: $("lessonEcoBadge"),
    lessonSummary: $("lessonSummary"),
    lessonVariationsRow: $("lessonVariationsRow"),
    openingBranchBanner: $("openingBranchBanner"),
    openingBranchEco: $("openingBranchEco"),
    openingBranchMoves: $("openingBranchMoves"),
    practiceBox: $("practiceBox"),
    practiceStatus: $("practiceStatus"),
    practiceCounter: $("practiceCounter"),
    practiceProgress: $("practiceProgress"),
    practiceAltRow: $("practiceAltRow"),
    practiceAltText: $("practiceAltText"),
    practiceFlexToggle: $("practiceFlexToggle"),
    lessonStepsWrap: $("lessonStepsWrap"),
    lessonNavRow: $("lessonNavRow"),
    openingExplorerCard: $("openingExplorerCard"),
    openingLiveEval: $("openingLiveEval"),
    openingSfToggleBtn: $("openingSfToggleBtn"),
    openingLivePositionName: $("openingLivePositionName"),
    openingBookList: $("openingBookList"),
    openingEngineSection: $("openingEngineSection"),
    openingEngineDepth: $("openingEngineDepth"),
    openingEngineList: $("openingEngineList"),
    openingSparElo: $("openingSparElo"),
    openingSparSide: $("openingSparSide"),
    lessonIdeasCard: $("lessonIdeasCard"),
    lessonIdeasList: $("lessonIdeasList"),
    lessonTrapTip: $("lessonTrapTip"),
    vsLobby: $("vsLobby"),
    vsBotSettingsGrid: $("vsBotSettingsGrid"),
    vsGmList: $("vsGmList"),
    vsBotGrid: $("vsBotGrid"),
    vsFriendPane: $("vsFriendPane"),
    vsMatchView: $("vsMatchView"),
    pvpLocalForm: $("pvpLocalForm"),
    pvpRoomForm: $("pvpRoomForm"),
    pvpLobbyError: $("pvpLobbyError"),
    pvpWhiteName: $("pvpWhiteName"),
    pvpBlackName: $("pvpBlackName"),
    pvpLocalTime: $("pvpLocalTime"),
    pvpAutoFlip: $("pvpAutoFlip"),
    pvpHostName: $("pvpHostName"),
    pvpRoomTime: $("pvpRoomTime"),
    pvpGuestName: $("pvpGuestName"),
    pvpJoinCodeInput: $("pvpJoinCodeInput"),
    pvpMatchView: $("pvpMatchView"),
    pvpMatchupTitle: $("pvpMatchupTitle"),
    pvpModeBadge: $("pvpModeBadge"),
    pvpStatusText: $("pvpStatusText"),
    pvpWaitingBox: $("pvpWaitingBox"),
    pvpRoomCodeDisplay: $("pvpRoomCodeDisplay"),
    pvpLanLinkRow: $("pvpLanLinkRow"),
    pvpLanLinkText: $("pvpLanLinkText"),
    pvpDrawOfferBanner: $("pvpDrawOfferBanner"),
    pvpDrawOfferText: $("pvpDrawOfferText"),
    pvpResultBanner: $("pvpResultBanner"),
    pvpResultTitle: $("pvpResultTitle"),
    pvpReviewBtn: $("pvpReviewBtn"),
    pvpRematchBtn: $("pvpRematchBtn"),
    pvpUndoBtn: $("pvpUndoBtn"),
    pvpDrawBtn: $("pvpDrawBtn"),
    pvpResignBtn: $("pvpResignBtn"),
    pvpMovesWrap: $("pvpMovesWrap"),
    vsActiveAvatar: $("vsActiveAvatar"),
    vsActiveName: $("vsActiveName"),
    vsActiveElo: $("vsActiveElo"),
    vsStatusText: $("vsStatusText"),
    vsResultBanner: $("vsResultBanner"),
    vsResultTitle: $("vsResultTitle"),
    vsRetryBanner: $("vsRetryBanner"),
    vsRetryMsg: $("vsRetryMsg"),
    vsRetryBtn: $("vsRetryBtn"),
    vsNextEloBtn: $("vsNextEloBtn"),
    vsChatFeed: $("vsChatFeed"),
    vsMovesStrip: $("vsMovesStrip"),
    vsInMatchSpeed: $("vsInMatchSpeed"),
    optCustomVoice: $("optCustomVoice"),
    voiceProfileBadge: $("voiceProfileBadge"),
    voiceConsentChk: $("voiceConsentChk"),
    voiceProfileName: $("voiceProfileName"),
    voiceSampleInput: $("voiceSampleInput"),
    voiceProfileInfo: $("voiceProfileInfo"),
    voiceProfileSummary: $("voiceProfileSummary"),
    xttsBridgeUrl: $("xttsBridgeUrl"),
    voiceModal: $("voiceModal"),
    voiceModalClose: $("voiceModalClose"),
    ttsEngineBadge: $("ttsEngineBadge"),
    voiceSelect: $("voiceSelect"),
    voiceRateSlider: $("voiceRateSlider"),
    voiceRateVal: $("voiceRateVal"),
    voicePitchSlider: $("voicePitchSlider"),
    voicePitchVal: $("voicePitchVal"),
    testVoiceBtn: $("testVoiceBtn"),
    customSlotsList: $("customSlotsList"),
    coachCard: $("coachCard"),
    importUsername: $("importUsername"),
    importFetchBtn: $("importFetchBtn"),
    importError: $("importError"),
    importList: $("importList"),
    historyCount: $("historyCount"),
    historySearch: $("historySearch"),
    historyFavFilter: $("historyFavFilter"),
    historyEmpty: $("historyEmpty"),
    historyList: $("historyList"),
    puzzleSourceSub: $("puzzleSourceSub"),
    puzzleUserElo: $("puzzleUserElo"),
    puzzleStreak: $("puzzleStreak"),
    puzzleBandSelect: $("puzzleBandSelect"),
    puzzleThemeSelect: $("puzzleThemeSelect"),
    puzzleTurnDot: $("puzzleTurnDot"),
    puzzleTurnLabel: $("puzzleTurnLabel"),
    puzzleRatingBadge: $("puzzleRatingBadge"),
    puzzleStepLabel: $("puzzleStepLabel"),
    puzzleIdCode: $("puzzleIdCode"),
    puzzleThemesRow: $("puzzleThemesRow"),
    puzzleResultBar: $("puzzleResultBar"),
    puzzleResultText: $("puzzleResultText"),
    puzzleLichessLink: $("puzzleLichessLink"),
    puzzleHintBtn: $("puzzleHintBtn"),
    puzzleHintBtnLabel: $("puzzleHintBtnLabel"),
    puzzleSolutionBtn: $("puzzleSolutionBtn"),
    puzzleAnalyzeBtn: $("puzzleAnalyzeBtn"),
    puzzleSkipBtn: $("puzzleSkipBtn"),
    puzzleNextPrimaryBtn: $("puzzleNextPrimaryBtn"),
    puzzleCoachFeed: $("puzzleCoachFeed"),
    puzzleSolvedCounter: $("puzzleSolvedCounter"),
  };

  // --- Board Sound Packs: Paket 1 (Stüdyo Sentez) & Paket 2 (Chess.com Klasik MP3) ---
  const SOUND_PACK_META = {
    studio: { id: "studio", badge: "Paket 1 · Stüdyo", title: "Paket 1 — Stüdyo Klasik" },
    chesscom: { id: "chesscom", badge: "Paket 2 · Chess.com", title: "Paket 2 — Chess.com Klasik" },
  };
  const CHESSCOM_SOUND_URLS = {
    move: "/sounds/chesscom/move-self.mp3",
    opponent: "/sounds/chesscom/move-opponent.mp3",
    capture: "/sounds/chesscom/capture.mp3",
    check: "/sounds/chesscom/move-check.mp3",
    castle: "/sounds/chesscom/castle.mp3",
    promote: "/sounds/chesscom/promote.mp3",
    game_start: "/sounds/chesscom/game-start.mp3",
    game_end: "/sounds/chesscom/game-end.mp3",
    premove: "/sounds/chesscom/premove.mp3",
    cancel: "/sounds/chesscom/illegal.mp3",
    illegal: "/sounds/chesscom/illegal.mp3",
    blunder: "/sounds/chesscom/illegal.mp3",
    notify: "/sounds/chesscom/notify.mp3",
  };
  let audioCtx = null;
  const chesscomBuffers = {};
  const chesscomRawCache = {};
  let chesscomPreloadStarted = false;

  function ensureAudioCtx() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function preloadChesscomSounds() {
    if (chesscomPreloadStarted) return;
    chesscomPreloadStarted = true;
    const uniqueUrls = [...new Set(Object.values(CHESSCOM_SOUND_URLS))];
    uniqueUrls.forEach((url) => {
      fetch(url)
        .then((r) => (r.ok ? r.arrayBuffer() : null))
        .then((ab) => {
          if (!ab) return;
          chesscomRawCache[url] = ab;
          if (audioCtx) {
            audioCtx.decodeAudioData(ab.slice(0)).then((buf) => {
              chesscomBuffers[url] = buf;
            }).catch(() => {});
          }
        })
        .catch(() => {});
    });
  }

  function playChesscomClip(type) {
    const url = CHESSCOM_SOUND_URLS[type] || CHESSCOM_SOUND_URLS.move;
    try {
      const ctx = ensureAudioCtx();
      if (chesscomBuffers[url]) {
        const src = ctx.createBufferSource();
        const gain = ctx.createGain();
        src.buffer = chesscomBuffers[url];
        gain.gain.value = 0.9;
        src.connect(gain);
        gain.connect(ctx.destination);
        src.start(0);
        return true;
      }
      if (chesscomRawCache[url]) {
        ctx.decodeAudioData(chesscomRawCache[url].slice(0)).then((buf) => {
          chesscomBuffers[url] = buf;
          const src = ctx.createBufferSource();
          const gain = ctx.createGain();
          src.buffer = buf;
          gain.gain.value = 0.9;
          src.connect(gain);
          gain.connect(ctx.destination);
          src.start(0);
        }).catch(() => {
          const a = new Audio(url);
          a.volume = 0.9;
          a.play().catch(() => {});
        });
        return true;
      }
      const a = new Audio(url);
      a.volume = 0.9;
      a.play().catch(() => {});
      preloadChesscomSounds();
      return true;
    } catch {
      return false;
    }
  }

  function playStudioSynthSound(type = "move") {
    const ctx = ensureAudioCtx();
    const now = ctx.currentTime;
    const playBeep = (wave, fStart, fEnd, dur, vol, offset = 0) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = wave;
      osc.frequency.setValueAtTime(fStart, now + offset);
      osc.frequency.exponentialRampToValueAtTime(fEnd, now + offset + dur);
      gain.gain.setValueAtTime(vol, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + dur + 0.005);
      osc.start(now + offset);
      osc.stop(now + offset + dur + 0.01);
    };

    if (type === "capture") {
      playBeep("triangle", 220, 95, 0.085, 0.16);
    } else if (type === "check") {
      playBeep("sine", 620, 420, 0.14, 0.14);
    } else if (type === "castle") {
      playBeep("sine", 320, 165, 0.055, 0.11, 0);
      playBeep("sine", 290, 150, 0.055, 0.10, 0.068);
    } else if (type === "promote") {
      playBeep("sine", 420, 640, 0.10, 0.12, 0);
      playBeep("sine", 640, 860, 0.11, 0.11, 0.075);
    } else if (type === "game_start") {
      playBeep("sine", 360, 520, 0.09, 0.11, 0);
      playBeep("sine", 520, 660, 0.12, 0.10, 0.085);
    } else if (type === "game_end") {
      playBeep("sine", 540, 390, 0.11, 0.12, 0);
      playBeep("sine", 390, 260, 0.16, 0.11, 0.10);
    } else if (type === "premove") {
      playBeep("sine", 480, 340, 0.045, 0.09);
    } else if (type === "cancel" || type === "illegal" || type === "blunder") {
      playBeep("triangle", 210, 120, 0.055, 0.08);
    } else {
      playBeep("sine", 320, 160, 0.055, 0.11);
    }
  }

  function playSound(type = "move", opts = {}) {
    if (!state.soundOn && !opts.force) return;
    try {
      const pack = opts.pack || state.soundPack || "studio";
      if (pack === "chesscom") {
        if (playChesscomClip(type)) return;
      }
      playStudioSynthSound(type);
    } catch {
      // Ignore audio errors
    }
  }

  function classifyMoveSoundType(m, { isOpponent = false } = {}) {
    if (!m) return isOpponent ? "opponent" : "move";
    const san = String(m.san || "");
    const uci = String(m.uci || "");
    if (m.is_check || m.is_checkmate || san.endsWith("+") || san.endsWith("#")) return "check";
    if (m.is_castling || san.startsWith("O-O") || san.startsWith("0-0")) return "castle";
    if (m.promotion || san.includes("=") || uci.length === 5) return "promote";
    if (m.is_capture || san.includes("x")) return "capture";
    return isOpponent ? "opponent" : "move";
  }

  function setSoundPack(packId, { silent = false } = {}) {
    if (!SOUND_PACK_META[packId]) packId = "studio";
    state.soundPack = packId;
    localStorage.setItem("sf_sound_pack", packId);
    if (packId === "chesscom") preloadChesscomSounds();

    const meta = SOUND_PACK_META[packId];
    const badge = $("soundPackBadge");
    if (badge) badge.textContent = meta.badge;

    document.querySelectorAll("#soundPackGrid .sound-pack-card").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.soundpack === packId);
    });
    document.querySelectorAll("#soundPackQuickGroup .seg-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.soundpack === packId);
    });

    if (!silent) {
      playSound("move", { force: true, pack: packId });
      showToast(`Ses paketi: ${meta.title}`);
    }
  }

  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.remove("hidden");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.toast.classList.add("hidden"), 2500);
  }

  // --- Low-Latency Streaming Turkish Voice Coach (XTTS PCM Stream + Edge MP3 Stream + Prefetch) ---
  let activeAudioEl = null;
  let activeReactionEl = null;
  let activeTtsAbort = null;
  let prefetchAbort = null;
  let activeMseCleanup = null;
  let activeWorkletCleanup = null;
  let pcmWorkletLoadedCtx = null;
  const activePcmSources = new Set();
  const ttsClientCache = new Map(); // cacheKey -> { format: "pcm16le"|"mp3", sampleRate, bytes: Uint8Array }
  const TTS_CLIENT_CACHE_MAX = 80;
  let ttsReqSeq = 0;
  const speechQueue = [];
  let speechBusy = false;

  // --- Client Heartbeat & Auto-Shutdown Lifecycle ---
  const CLIENT_ID = "c_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  function sendHeartbeat() {
    fetch("/api/heartbeat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ client_id: CLIENT_ID }),
    }).catch(() => {});
  }
  sendHeartbeat();
  setInterval(sendHeartbeat, 2500);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) sendHeartbeat();
  });
  window.addEventListener("focus", sendHeartbeat);
  const notifyClientClose = () => {
    try {
      const payload = new Blob([JSON.stringify({ client_id: CLIENT_ID })], { type: "application/json" });
      navigator.sendBeacon("/api/client-close", payload);
    } catch {
      // ignore
    }
  };
  window.addEventListener("pagehide", notifyClientClose);
  window.addEventListener("beforeunload", notifyClientClose);

  function playCustomSlot(slotId) {
    const entry = state.customSounds[slotId];
    if (!entry || !entry.url) return false;
    try {
      if (activeReactionEl) {
        activeReactionEl.pause();
        activeReactionEl = null;
      }
      const a = new Audio(entry.url);
      a.volume = 0.92;
      activeReactionEl = a;
      a.play().catch(() => {});
      return true;
    } catch {
      return false;
    }
  }

  function playMoveReactionSound(m, opts = {}) {
    if (!state.soundOn) return;
    // Check user's custom uploaded reaction clips by priority!
    if (m?.is_checkmate && playCustomSlot("checkmate")) return;
    if (m?.classification && playCustomSlot(m.classification)) return;
    if (m?.is_check && playCustomSlot("check")) return;
    if (m?.is_capture && playCustomSlot("capture")) return;
    const soundType = classifyMoveSoundType(m, opts);
    playSound(soundType);
    if (m?.is_checkmate && state.soundPack === "chesscom") {
      setTimeout(() => playSound("game_end"), 155);
    }
  }

  function sanToSpokenTurkish(san) {
    if (!san) return "";
    let s = san.trim();
    if (s === "O-O-O" || s === "0-0-0") return "uzun rok";
    if (s === "O-O" || s === "0-0") return "kısa rok";
    const pieceMap = {
      N: "At ", B: "Fil ", R: "Kale ", Q: "Vezir ", K: "Şah ",
      A: "At ", F: "Fil ", V: "Vezir ", "Ş": "Şah ",
    };
    let out = "";
    if (pieceMap[s[0]]) {
      out += pieceMap[s[0]];
      s = s.slice(1);
    }
    s = s.replace("x", " çarpı ");
    s = s.replace("=Q", " vezire terfi").replace("=V", " vezire terfi");
    s = s.replace("=R", " kaleye terfi").replace("=K", " kaleye terfi");
    s = s.replace("=B", " file terfi").replace("=F", " file terfi");
    s = s.replace("=N", " ata terfi").replace("=A", " ata terfi");
    s = s.replace("#", " şah mat").replace("+", " şah");
    return (out + s).replace(/\s+/g, " ").trim();
  }

  function commentToSpokenTurkish(text) {
    if (!text) return "";
    return text
      .replace(/→/g, " konumundan ")
      .replace(/\bO-O-O\b/g, "uzun rok")
      .replace(/\bO-O\b/g, "kısa rok")
      .replace(/\b([NBRQK])([a-h]?[1-8]?x?[a-h][1-8](?:=[QRBN])?[+#]?)/g, (_, p, rest) =>
        sanToSpokenTurkish(p + rest)
      )
      .replace(/\b([a-h])x([a-h][1-8](?:=[QRBN])?[+#]?)/g, (_, f, rest) =>
        `${f} çarpı ${sanToSpokenTurkish(rest)}`
      )
      .replace(/\+([0-9]+)\.([0-9]+)/g, "artı $1 nokta $2")
      .replace(/-([0-9]+)\.([0-9]+)/g, "eksi $1 nokta $2")
      .replace(/\bM(\d+)\b/g, "$1 hamlede mat");
  }

  function buildCoachSpeechText(m) {
    const sideText = m.color === "white" ? "Beyaz" : "Siyah";
    const moveSpoken = sanToSpokenTurkish(m.san);
    const body = commentToSpokenTurkish(m.comment || "");

    if (state.voiceStyle !== "energetic") {
      return `${m.move_number}. hamle, ${sideText} ${moveSpoken}. ${body}`;
    }

    // Natural spoken Turkish commentary (avoid duplicating the move or static hype prefix!)
    const rawComment = m.comment || "";
    const alreadyMentionsMove = m.san && rawComment.includes(m.san);
    if (alreadyMentionsMove) {
      const leadIns = [
        `${m.move_number}. hamlede ${sideText} tarafına bakalım.`,
        `${sideText} hamlesini yaptı.`,
        `Şimdi ${m.move_number}. hamlede ${sideText} oynuyor.`,
        "",
        "",
      ];
      const lead = leadIns[(m.ply || 0) % leadIns.length];
      return lead ? `${lead} ${body}` : body;
    }

    const introVariants = [
      `${sideText} ${moveSpoken} oynuyor.`,
      `${sideText} tarafından ${moveSpoken} geldi.`,
      `${m.move_number}. hamlede ${sideText} ${moveSpoken} tercih etti.`,
      `Bakalım, ${sideText} ${moveSpoken} ile devam ediyor.`,
    ];
    const intro = introVariants[(m.ply || 0) % introVariants.length];
    return `${intro} ${body}`.trim();
  }

  function _ttsCacheKey(text, voiceId, rate, pitch) {
    return `${voiceId}|${rate}|${pitch}|${text}`;
  }

  function _ttsCacheSet(key, entry) {
    if (ttsClientCache.has(key)) ttsClientCache.delete(key);
    ttsClientCache.set(key, entry);
    while (ttsClientCache.size > TTS_CLIENT_CACHE_MAX) {
      const oldest = ttsClientCache.keys().next().value;
      ttsClientCache.delete(oldest);
    }
  }

  function _concatUint8(parts) {
    let total = 0;
    for (const p of parts) total += p.length;
    const out = new Uint8Array(total);
    let off = 0;
    for (const p of parts) {
      out.set(p, off);
      off += p.length;
    }
    return out;
  }

  function stopSpeaking() {
    ttsReqSeq++;
    speechQueue.length = 0;
    speechBusy = false;
    if (activeTtsAbort) {
      try { activeTtsAbort.abort(); } catch {}
      activeTtsAbort = null;
    }
    if (prefetchAbort) {
      try { prefetchAbort.abort(); } catch {}
      prefetchAbort = null;
    }
    if (activeWorkletCleanup) {
      try { activeWorkletCleanup(); } catch {}
      activeWorkletCleanup = null;
    }
    for (const src of activePcmSources) {
      try { src.onended = null; src.stop(); src.disconnect(); } catch {}
    }
    activePcmSources.clear();
    if (activeMseCleanup) {
      try { activeMseCleanup(); } catch {}
      activeMseCleanup = null;
    }
    if (activeAudioEl) {
      try {
        activeAudioEl.onended = null;
        activeAudioEl.onerror = null;
        activeAudioEl.pause();
        activeAudioEl.currentTime = 0;
      } catch {}
      activeAudioEl = null;
    }
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    if (el.coachSpeakBtn) el.coachSpeakBtn.classList.remove("speaking");
  }

  function speakWithBrowserPromise(fullText, ratePct) {
    return new Promise((resolve) => {
      if (!("speechSynthesis" in window)) return resolve();
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(fullText);
      utter.lang = "tr-TR";
      utter.rate = Math.max(0.7, Math.min(1.5, 1 + (ratePct ?? state.voiceRate) / 100));
      const voices = window.speechSynthesis.getVoices();
      const trVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("tr"));
      if (trVoice) utter.voice = trVoice;
      utter.onstart = () => el.coachSpeakBtn?.classList.add("speaking");
      utter.onend = () => { el.coachSpeakBtn?.classList.remove("speaking"); resolve(); };
      utter.onerror = () => { el.coachSpeakBtn?.classList.remove("speaking"); resolve(); };
      window.speechSynthesis.speak(utter);
    });
  }

  function prefetchNextQueuedItem(mySeq) {
    if (mySeq !== ttsReqSeq || speechQueue.length === 0 || !state.neuralTtsReady) return;
    const next = speechQueue[0];
    const useVoice = next.voiceId || state.voiceId;
    if (!useVoice || useVoice === "browser") return;
    const useRate = next.rate !== undefined ? next.rate : state.voiceRate;
    const usePitch = next.pitch !== undefined ? next.pitch : state.voicePitch;
    const key = _ttsCacheKey(next.text, useVoice, useRate, usePitch);
    if (ttsClientCache.has(key)) return;

    if (prefetchAbort) {
      try { prefetchAbort.abort(); } catch {}
    }
    const ctrl = new AbortController();
    prefetchAbort = ctrl;

    fetch("/api/tts-stream", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: ctrl.signal,
      body: JSON.stringify({
        text: next.text,
        voice: useVoice,
        rate: useRate,
        pitch: usePitch,
        cancel_stale: false,
      }),
    })
      .then(async (res) => {
        if (!res.ok || mySeq !== ttsReqSeq) return;
        const fmt = res.headers.get("X-Audio-Format") || "mp3";
        const sr = parseInt(res.headers.get("X-Sample-Rate") || "24000", 10);
        const buf = new Uint8Array(await res.arrayBuffer());
        if (buf.length > 0 && mySeq === ttsReqSeq) {
          _ttsCacheSet(key, { format: fmt, sampleRate: sr, bytes: buf });
        }
      })
      .catch(() => {})
      .finally(() => {
        if (prefetchAbort === ctrl) prefetchAbort = null;
      });
  }

  async function ensurePcmWorklet(ctx) {
    if (!ctx || !ctx.audioWorklet) return false;
    if (pcmWorkletLoadedCtx === ctx) return true;
    const workletCode = `
      class SmoothPcmStreamProcessor extends AudioWorkletProcessor {
        constructor(options) {
          super();
          const opts = (options && options.processorOptions) || {};
          this.inRate = opts.inRate || 24000;
          this.step = this.inRate / sampleRate;
          this.prebufferSamples = Math.max(2400, Math.round(this.inRate * (opts.prebufferSec || 0.28)));
          this.rebufferSamples = Math.max(1600, Math.round(this.inRate * 0.16));
          this.queue = [];
          this.queuedSamples = 0;
          this.cur = null;
          this.curIdx = 0;
          this.prevSample = 0;
          this.nextSample = 0;
          this.hasNext = false;
          this.frac = 1.0;
          this.started = false;
          this.buffering = true;
          this.eos = false;
          this.endedPosted = false;
          this.stopped = false;
          this.fadeInLeft = 0;
          this.fadeOutLeft = 0;
          this.fadeTotal = 96;
          this.port.onmessage = (e) => {
            const msg = e.data;
            if (!msg) return;
            if (msg.type === "chunk" && msg.data && msg.data.length) {
              this.queue.push(msg.data);
              this.queuedSamples += msg.data.length;
            } else if (msg.type === "eos") {
              this.eos = true;
            } else if (msg.type === "stop") {
              this.stopped = true;
              this.queue.length = 0;
              this.queuedSamples = 0;
              this.cur = null;
            }
          };
        }
        _popInputSample() {
          while (!this.cur || this.curIdx >= this.cur.length) {
            if (this.queue.length === 0) return null;
            this.cur = this.queue.shift();
            this.curIdx = 0;
          }
          const s = this.cur[this.curIdx++];
          this.queuedSamples = Math.max(0, this.queuedSamples - 1);
          return s;
        }
        process(inputs, outputs) {
          const out = outputs[0] && outputs[0][0];
          if (!out) return !this.stopped;
          if (this.stopped) {
            out.fill(0);
            return false;
          }
          if (this.buffering) {
            const threshold = this.started ? this.rebufferSamples : this.prebufferSamples;
            if (this.queuedSamples >= threshold || (this.eos && this.queuedSamples > 0)) {
              this.buffering = false;
              this.started = true;
              this.fadeInLeft = this.fadeTotal;
            } else if (this.eos && this.queuedSamples === 0) {
              out.fill(0);
              if (!this.endedPosted) {
                this.endedPosted = true;
                this.port.postMessage({ type: "ended" });
              }
              return false;
            } else {
              out.fill(0);
              return true;
            }
          }
          for (let i = 0; i < out.length; i++) {
            while (this.frac >= 1.0) {
              const s = this._popInputSample();
              if (s === null) {
                if (this.eos) {
                  for (let k = i; k < out.length; k++) out[k] = 0;
                  if (!this.endedPosted) {
                    this.endedPosted = true;
                    this.port.postMessage({ type: "ended" });
                  }
                  return false;
                }
                // Rare underrun: ramp smoothly to zero and rebuffer cleanly (zero click!)
                const tail = Math.min(48, out.length - i);
                for (let k = 0; k < tail; k++) {
                  out[i + k] = this.prevSample * (1.0 - (k + 1) / tail);
                }
                for (let k = i + tail; k < out.length; k++) out[k] = 0;
                this.prevSample = 0;
                this.buffering = true;
                return true;
              }
              this.prevSample = this.hasNext ? this.nextSample : s;
              this.nextSample = s;
              this.hasNext = true;
              this.frac -= 1.0;
            }
            let val = this.prevSample + (this.nextSample - this.prevSample) * this.frac;
            if (this.fadeInLeft > 0) {
              val *= 1.0 - (this.fadeInLeft / this.fadeTotal);
              this.fadeInLeft--;
            }
            out[i] = val;
            this.frac += this.step;
          }
          return true;
        }
      }
      registerProcessor("smooth-pcm-stream", SmoothPcmStreamProcessor);
    `;
    try {
      const blob = new Blob([workletCode], { type: "application/javascript" });
      const blobUrl = URL.createObjectURL(blob);
      await ctx.audioWorklet.addModule(blobUrl);
      URL.revokeObjectURL(blobUrl);
      pcmWorkletLoadedCtx = ctx;
      return true;
    } catch {
      return false;
    }
  }

  function _pcm16ToFloat32(bytes) {
    const samples = Math.floor(bytes.length / 2);
    const out = new Float32Array(samples);
    const dv = new DataView(bytes.buffer, bytes.byteOffset, samples * 2);
    for (let i = 0; i < samples; i++) out[i] = dv.getInt16(i * 2, true) / 32768.0;
    return out;
  }

  async function playPcm16Bytes(pcmBytes, sampleRate, mySeq) {
    if (mySeq !== ttsReqSeq || pcmBytes.length < 2) return;
    const ctx = ensureAudioCtx();
    if (ctx.state === "suspended") {
      try { await ctx.resume(); } catch {}
    }
    if (mySeq !== ttsReqSeq) return;
    await new Promise((resolve) => {
      if (mySeq !== ttsReqSeq || pcmBytes.length < 2) return resolve();
      const f32 = _pcm16ToFloat32(pcmBytes);
      const audioBuf = ctx.createBuffer(1, f32.length, sampleRate);
      audioBuf.getChannelData(0).set(f32);

      const src = ctx.createBufferSource();
      src.buffer = audioBuf;
      src.connect(ctx.destination);
      activePcmSources.add(src);
      prefetchNextQueuedItem(mySeq);

      src.onended = () => {
        activePcmSources.delete(src);
        try { src.disconnect(); } catch {}
        resolve();
      };
      src.start(ctx.currentTime + 0.02);
    });
  }

  function playMp3Bytes(mp3Bytes, mySeq) {
    return new Promise((resolve) => {
      if (mySeq !== ttsReqSeq || !mp3Bytes.length) return resolve();
      const blob = new Blob([mp3Bytes], { type: "audio/mpeg" });
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      activeAudioEl = audio;
      prefetchNextQueuedItem(mySeq);
      const done = () => {
        URL.revokeObjectURL(url);
        if (activeAudioEl === audio) activeAudioEl = null;
        resolve();
      };
      audio.onended = done;
      audio.onerror = done;
      audio.play().catch(done);
    });
  }

  async function streamAndPlayPcm16Worklet(ctx, res, sampleRate, cacheKey, mySeq) {
    const node = new AudioWorkletNode(ctx, "smooth-pcm-stream", {
      numberOfInputs: 0,
      numberOfOutputs: 1,
      outputChannelCount: [1],
      processorOptions: { inRate: sampleRate, prebufferSec: 0.45 },
    });
    node.connect(ctx.destination);

    let settled = false;
    let resolveEnded = null;
    const endedPromise = new Promise((resolve) => { resolveEnded = resolve; });

    const cleanup = () => {
      if (settled) return;
      settled = true;
      if (activeWorkletCleanup === cleanup) activeWorkletCleanup = null;
      try { node.port.postMessage({ type: "stop" }); } catch {}
      try { node.disconnect(); } catch {}
      if (resolveEnded) resolveEnded();
    };
    activeWorkletCleanup = cleanup;

    node.port.onmessage = (e) => {
      if (e.data && e.data.type === "ended") cleanup();
    };

    const reader = res.body.getReader();
    const collected = [];
    let carry = null;
    let totalSamples = 0;

    try {
      while (mySeq === ttsReqSeq && !settled) {
        const { value, done } = await reader.read();
        if (done) break;
        if (!value || !value.length) continue;
        collected.push(value);

        let bytes = value;
        if (carry !== null) {
          const merged = new Uint8Array(1 + value.length);
          merged[0] = carry;
          merged.set(value, 1);
          bytes = merged;
          carry = null;
        }
        if (bytes.length % 2 === 1) {
          carry = bytes[bytes.length - 1];
          bytes = bytes.subarray(0, bytes.length - 1);
        }
        if (bytes.length < 2) continue;

        const f32 = _pcm16ToFloat32(bytes);
        totalSamples += f32.length;
        node.port.postMessage({ type: "chunk", data: f32 }, [f32.buffer]);
      }
    } finally {
      try { reader.releaseLock(); } catch {}
    }

    if (mySeq !== ttsReqSeq || settled) {
      cleanup();
      return;
    }

    node.port.postMessage({ type: "eos" });
    const fullPcm = _concatUint8(collected);
    if (fullPcm.length > 0) {
      _ttsCacheSet(cacheKey, { format: "pcm16le", sampleRate, bytes: fullPcm });
    }
    prefetchNextQueuedItem(mySeq);

    const maxWaitMs = Math.max(400, (totalSamples / sampleRate) * 1000 + 2500);
    await Promise.race([
      endedPromise,
      new Promise((r) => setTimeout(() => { cleanup(); r(); }, maxWaitMs)),
    ]);
  }

  async function streamAndPlayPcm16(res, sampleRate, cacheKey, mySeq) {
    const ctx = ensureAudioCtx();
    if (ctx.state === "suspended") {
      try { await ctx.resume(); } catch {}
    }
    if (mySeq !== ttsReqSeq) return;

    // Primary path (100% seamless dedicated audio-thread ring buffer + continuous resampler!)
    if (await ensurePcmWorklet(ctx)) {
      await streamAndPlayPcm16Worklet(ctx, res, sampleRate, cacheKey, mySeq);
      return;
    }

    // Fallback for non-secure LAN HTTP contexts: pre-buffered coalesced large blocks + continuous 2x upsample
    const reader = res.body.getReader();
    const collected = [];
    const pendingParts = [];
    let pendingBytes = 0;
    let carry = null;
    let nextTime = 0;
    let started = false;
    let lastSource = null;
    let lastInSample = 0;
    const PREBUFFER_BYTES = Math.round(sampleRate * 2 * 0.45); // 450 ms jitter cushion
    const BLOCK_BYTES = Math.round(sampleRate * 2 * 0.45);     // 450 ms smooth blocks
    const do2xUpsample = ctx.sampleRate === sampleRate * 2;

    const flushPending = () => {
      if (pendingBytes < 2 || mySeq !== ttsReqSeq) return;
      const merged = _concatUint8(pendingParts);
      pendingParts.length = 0;
      pendingBytes = 0;

      const f32 = _pcm16ToFloat32(merged);
      if (!f32.length) return;

      let audioBuf;
      if (do2xUpsample) {
        audioBuf = ctx.createBuffer(1, f32.length * 2, ctx.sampleRate);
        const ch = audioBuf.getChannelData(0);
        let prev = lastInSample;
        for (let i = 0; i < f32.length; i++) {
          const cur = f32[i];
          ch[i * 2] = 0.5 * (prev + cur);
          ch[i * 2 + 1] = cur;
          prev = cur;
        }
        lastInSample = prev;
      } else {
        audioBuf = ctx.createBuffer(1, f32.length, sampleRate);
        audioBuf.getChannelData(0).set(f32);
      }

      const src = ctx.createBufferSource();
      src.buffer = audioBuf;
      src.connect(ctx.destination);
      const now = ctx.currentTime;
      if (!started) {
        nextTime = now + 0.06;
        started = true;
      } else if (nextTime < now + 0.005) {
        nextTime = now + 0.04;
      }
      src.start(nextTime);
      nextTime += audioBuf.duration;
      activePcmSources.add(src);
      src.onended = () => {
        activePcmSources.delete(src);
        try { src.disconnect(); } catch {}
      };
      lastSource = src;
    };

    try {
      while (mySeq === ttsReqSeq) {
        const { value, done } = await reader.read();
        if (done) break;
        if (!value || !value.length) continue;
        collected.push(value);

        let bytes = value;
        if (carry !== null) {
          const merged = new Uint8Array(1 + value.length);
          merged[0] = carry;
          merged.set(value, 1);
          bytes = merged;
          carry = null;
        }
        if (bytes.length % 2 === 1) {
          carry = bytes[bytes.length - 1];
          bytes = bytes.subarray(0, bytes.length - 1);
        }
        if (bytes.length < 2) continue;

        pendingParts.push(bytes);
        pendingBytes += bytes.length;
        const target = started ? BLOCK_BYTES : PREBUFFER_BYTES;
        if (pendingBytes >= target) {
          flushPending();
        }
      }
      if (mySeq === ttsReqSeq && pendingBytes >= 2) {
        flushPending();
      }
    } finally {
      try { reader.releaseLock(); } catch {}
    }

    if (mySeq !== ttsReqSeq) return;

    const fullPcm = _concatUint8(collected);
    if (fullPcm.length > 0) {
      _ttsCacheSet(cacheKey, { format: "pcm16le", sampleRate, bytes: fullPcm });
    }
    prefetchNextQueuedItem(mySeq);

    if (lastSource && activePcmSources.has(lastSource)) {
      await new Promise((resolve) => {
        const remainingMs = Math.max(0, (nextTime - ctx.currentTime) * 1000) + 150;
        let finished = false;
        const finish = () => {
          if (finished) return;
          finished = true;
          clearTimeout(guard);
          resolve();
        };
        const guard = setTimeout(finish, remainingMs);
        const prevEnd = lastSource.onended;
        lastSource.onended = () => {
          if (prevEnd) prevEnd();
          finish();
        };
      });
    }
  }

  async function streamAndPlayMp3(res, cacheKey, mySeq) {
    const canMse = typeof MediaSource !== "undefined" && MediaSource.isTypeSupported("audio/mpeg");
    if (!canMse || !res.body) {
      const buf = new Uint8Array(await res.arrayBuffer());
      if (mySeq !== ttsReqSeq || !buf.length) return;
      _ttsCacheSet(cacheKey, { format: "mp3", sampleRate: 24000, bytes: buf });
      await playMp3Bytes(buf, mySeq);
      return;
    }

    await new Promise((resolve) => {
      const ms = new MediaSource();
      const objUrl = URL.createObjectURL(ms);
      const audio = new Audio();
      audio.src = objUrl;
      activeAudioEl = audio;

      const collected = [];
      const pending = [];
      let sb = null;
      let streamDone = false;
      let startedPlay = false;
      let settled = false;

      const cleanup = () => {
        if (settled) return;
        settled = true;
        if (activeMseCleanup === cleanup) activeMseCleanup = null;
        if (activeAudioEl === audio) activeAudioEl = null;
        try { audio.pause(); audio.removeAttribute("src"); audio.load(); } catch {}
        try { URL.revokeObjectURL(objUrl); } catch {}
        resolve();
      };
      activeMseCleanup = cleanup;
      audio.onended = cleanup;
      audio.onerror = cleanup;

      const pump = () => {
        if (settled || !sb || sb.updating) return;
        if (pending.length > 0) {
          const nextChunk = pending.shift();
          try {
            sb.appendBuffer(nextChunk);
            if (!startedPlay) {
              startedPlay = true;
              audio.play().catch(() => {});
            }
          } catch {
            cleanup();
          }
        } else if (streamDone && ms.readyState === "open") {
          try { ms.endOfStream(); } catch {}
        }
      };

      ms.addEventListener("sourceopen", async () => {
        if (settled || mySeq !== ttsReqSeq) return cleanup();
        try {
          sb = ms.addSourceBuffer("audio/mpeg");
          sb.addEventListener("updateend", pump);
        } catch {
          return cleanup();
        }
        const reader = res.body.getReader();
        try {
          while (mySeq === ttsReqSeq && !settled) {
            const { value, done } = await reader.read();
            if (done) break;
            if (value && value.length) {
              collected.push(value);
              pending.push(value);
              pump();
            }
          }
          streamDone = true;
          pump();
          if (mySeq === ttsReqSeq && !settled) {
            const full = _concatUint8(collected);
            if (full.length > 0) _ttsCacheSet(cacheKey, { format: "mp3", sampleRate: 24000, bytes: full });
            prefetchNextQueuedItem(mySeq);
          }
        } catch {
          cleanup();
        } finally {
          try { reader.releaseLock(); } catch {}
        }
      });
    });
  }

  async function playSingleSpeechItem(item, mySeq) {
    const { text, voiceId, rate, pitch } = item;
    const useVoice = voiceId || state.voiceId;
    const useRate = rate !== undefined ? rate : state.voiceRate;
    const usePitch = pitch !== undefined ? pitch : state.voicePitch;

    if (useVoice === "browser" || !state.neuralTtsReady) {
      await speakWithBrowserPromise(text, useRate);
      return;
    }

    const cacheKey = _ttsCacheKey(text, useVoice, useRate, usePitch);
    const cached = ttsClientCache.get(cacheKey);
    el.coachSpeakBtn?.classList.add("speaking");

    try {
      if (cached) {
        if (cached.format === "pcm16le") {
          await playPcm16Bytes(cached.bytes, cached.sampleRate || 24000, mySeq);
        } else {
          await playMp3Bytes(cached.bytes, mySeq);
        }
        return;
      }

      if (activeTtsAbort) {
        try { activeTtsAbort.abort(); } catch {}
      }
      const ctrl = new AbortController();
      activeTtsAbort = ctrl;

      const res = await fetch("/api/tts-stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: ctrl.signal,
        body: JSON.stringify({
          text,
          voice: useVoice,
          rate: useRate,
          pitch: usePitch,
          cancel_stale: true,
        }),
      });
      if (!res.ok) throw new Error("TTS Stream HTTP error");
      if (mySeq !== ttsReqSeq) return;

      const fmt = res.headers.get("X-Audio-Format") || "mp3";
      const sr = parseInt(res.headers.get("X-Sample-Rate") || "24000", 10);
      if (fmt === "pcm16le" && res.body) {
        await streamAndPlayPcm16(res, sr, cacheKey, mySeq);
      } else {
        await streamAndPlayMp3(res, cacheKey, mySeq);
      }
    } catch (err) {
      if (err?.name !== "AbortError" && mySeq === ttsReqSeq) {
        await speakWithBrowserPromise(text, useRate);
      }
    } finally {
      if (mySeq === ttsReqSeq) {
        el.coachSpeakBtn?.classList.remove("speaking");
      }
    }
  }

  async function drainSpeechQueue(mySeq) {
    if (speechBusy) return;
    speechBusy = true;
    try {
      while (speechQueue.length > 0 && mySeq === ttsReqSeq) {
        const nextItem = speechQueue.shift();
        await playSingleSpeechItem(nextItem, mySeq);
      }
    } finally {
      speechBusy = false;
      if (speechQueue.length === 0) {
        el.coachSpeakBtn?.classList.remove("speaking");
      }
    }
  }

  function enqueueSpeech(fullText, opts = {}) {
    const clean = (fullText || "").trim();
    if (!clean) return;
    if (opts.clearFirst) {
      stopSpeaking();
    }
    const mySeq = ttsReqSeq;
    // Keep queue ultra-crisp (max 2 pending utterances so voice never falls behind live play)
    while (speechQueue.length >= 2) speechQueue.shift();
    speechQueue.push({
      text: clean,
      voiceId: opts.voiceId,
      rate: opts.rate,
      pitch: opts.pitch,
    });
    drainSpeechQueue(mySeq);
  }

  function speakText(fullText, opts = {}) {
    enqueueSpeech(fullText, { ...opts, clearFirst: opts.clearFirst !== false });
  }

  function getOpponentVoiceSpec(opp) {
    // Give opponent/GM a distinct character voice contrast from the active coach!
    const isFemaleGm = opp?.id === "gm_polgar";
    if (isFemaleGm) {
      return { voiceId: "tr-TR-EmelNeural", rate: 8, pitch: -2 };
    }
    return { voiceId: "tr-TR-AhmetNeural", rate: 5, pitch: -5 };
  }

  function speakMoveCoaching(m) {
    if (!m || !m.comment) return;
    speakText(buildCoachSpeechText(m), { clearFirst: true });
  }

  // --- Notation Helper ---
  function fmtMove(obj) {
    if (!obj) return "";
    return state.notation === "tr" ? (obj.tr_san || obj.san || "") : (obj.san || "");
  }

  function fmtBestMove(obj) {
    if (!obj) return "";
    return state.notation === "tr" ? (obj.best_tr_san || obj.best_san || "") : (obj.best_san || "");
  }

  function fmtCommentText(text) {
    if (!text || state.notation !== "tr") return text || "";
    const map = { N: "A", B: "F", R: "K", Q: "V", K: "Ş" };
    return text.replace(/\b([NBRQK])([a-h]?[1-8]?x?[a-h][1-8](?:=[QRBN])?[+#]?)/g, (_, p, rest) => {
      const convertedRest = rest.replace(/=([QRBN])/g, (__, pr) => "=" + (map[pr] || pr));
      return (map[p] || p) + convertedRest;
    });
  }

  // --- FEN Parsing & Material Diff ---
  function parseFenBoard(fen) {
    const parts = (fen || START_FEN).split(" ");
    const rows = parts[0].split("/");
    const map = {};
    for (let r = 0; r < 8; r++) {
      let c = 0;
      for (const ch of rows[r]) {
        if (ch >= "1" && ch <= "8") {
          c += parseInt(ch, 10);
        } else {
          const sq = FILES[c] + (8 - r);
          map[sq] = ch;
          c++;
        }
      }
    }
    return {
      pieces: map,
      turn: parts[1] === "b" ? "black" : "white",
    };
  }

  function computeCaptured(fen) {
    const startCounts = { P: 8, N: 2, B: 2, R: 2, Q: 1, p: 8, n: 2, b: 2, r: 2, q: 1 };
    const { pieces } = parseFenBoard(fen);
    const curr = { P: 0, N: 0, B: 0, R: 0, Q: 0, p: 0, n: 0, b: 0, r: 0, q: 0 };
    for (const p of Object.values(pieces)) {
      if (curr[p] !== undefined) curr[p]++;
    }
    let whiteMat = 0;
    let blackMat = 0;
    for (const k of ["p", "n", "b", "r", "q"]) {
      whiteMat += curr[k.toUpperCase()] * PIECE_VALUES[k];
      blackMat += curr[k] * PIECE_VALUES[k];
    }
    const capturedByWhite = []; // black pieces missing
    const capturedByBlack = []; // white pieces missing
    for (const k of ["q", "r", "b", "n", "p"]) {
      const missingB = Math.max(0, startCounts[k] - curr[k]);
      for (let i = 0; i < missingB; i++) capturedByWhite.push(PIECE_UNICODE_B[k]);
      const missingW = Math.max(0, startCounts[k.toUpperCase()] - curr[k.toUpperCase()]);
      for (let i = 0; i < missingW; i++) capturedByBlack.push(PIECE_UNICODE_W[k]);
    }
    return {
      capturedByWhite,
      capturedByBlack,
      whiteAdv: whiteMat - blackMat,
    };
  }

  // --- Illustrated Turkish Coach Stage Bubble ---
  function getCurrentCoach() {
    return window.getCoachById ? window.getCoachById(state.coachId) : null;
  }

  function renderCoachPersona() {
    const coach = getCurrentCoach();
    if (!coach) return;
    if (el.stageCoachAvatar) {
      el.stageCoachAvatar.innerHTML = coach.avatar;
      el.stageCoachAvatar.style.borderColor = coach.accent || "#10b981";
    }
    if (el.stageCoachName) el.stageCoachName.textContent = coach.name;
    if (el.headerCoachAv) el.headerCoachAv.innerHTML = coach.avatar;
    if (el.headerCoachLabel) el.headerCoachLabel.textContent = coach.name;
  }

  // --- Animated Clash-Royale-Style Coach King Emotes & Celebratory Board Confetti ---
  let emoteHideTimer = null;
  let lastAnalysisEmoteKey = "";

  function spawnBoardConfetti() {
    if (!el.fxLayer) return;
    const rect = el.fxLayer.getBoundingClientRect();
    if (!rect.width) return;
    const cx = rect.width * 0.5;
    const cy = rect.height * 0.48;
    const palette = ["#38bdf8", "#34d399", "#facc15", "#f472b6", "#e0f2fe", "#a78bfa"];
    for (let i = 0; i < 24; i++) {
      const p = document.createElement("div");
      p.className = "board-confetti";
      const ang = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.25;
      const dist = 70 + Math.random() * 140;
      p.style.left = `${cx}px`;
      p.style.top = `${cy}px`;
      p.style.background = palette[i % palette.length];
      p.style.setProperty("--dx", `${Math.round(Math.cos(ang) * dist)}px`);
      p.style.setProperty("--dy", `${Math.round(Math.sin(ang) * dist + 25)}px`);
      p.style.setProperty("--rot", `${Math.round((Math.random() - 0.5) * 520)}deg`);
      el.fxLayer.appendChild(p);
      setTimeout(() => p.remove(), 960);
    }
  }

  function showCoachEmote(emoteId, customCaption = "", { confetti = false, duration = 3100 } = {}) {
    const emote = window.COACH_EMOTES?.[emoteId];
    if (!emote || !el.coachEmotePopup) return;
    clearTimeout(emoteHideTimer);
    el.coachEmotePopup.className = `coach-emote-popup aura-${emote.aura || "rainbow"}`;
    const cap = customCaption || emote.caption || emote.label;
    el.coachEmotePopup.innerHTML = `${emote.svg}<span class="coach-emote-caption">${cap}</span>`;
    void el.coachEmotePopup.offsetWidth;
    if (confetti) spawnBoardConfetti();
    emoteHideTimer = setTimeout(() => {
      if (!el.coachEmotePopup) return;
      el.coachEmotePopup.classList.add("leaving");
      setTimeout(() => {
        el.coachEmotePopup?.classList.add("hidden");
        el.coachEmotePopup?.classList.remove("leaving");
      }, 260);
    }, duration);
  }

  function triggerMoveReactionEmote(mv, { isPlayerMove = true } = {}) {
    if (!mv) return;
    if (mv.is_checkmate) {
      showCoachEmote(isPlayerMove ? "king_win" : "king_cry", isPlayerMove ? "Şah Mat! 🏆" : "Mat Oldun 😭", {
        confetti: isPlayerMove,
        duration: 4200,
      });
      return;
    }
    const cls = mv.classification;
    if (cls === "brilliant") {
      showCoachEmote("king_mindblown", "Efsane Parlak!! 🤯", { confetti: true, duration: 3700 });
    } else if (cls === "great") {
      showCoachEmote("king_fire", "Alev Aldı! Çok İyi! 🔥", { confetti: true, duration: 3300 });
    } else if (cls === "best") {
      showCoachEmote(
        mv.is_capture && (mv.win_after || 50) >= 72 ? "king_hehehaha" : "king_applause",
        mv.is_capture && (mv.win_after || 50) >= 72 ? "HE HE HE HA! 😂" : "En İyi Hamle! ★",
        { duration: 2800 }
      );
    } else if (cls === "book") {
      showCoachEmote("king_cool", "Kitap Hamlesi 😎", { duration: 2400 });
    } else if (cls === "inaccuracy") {
      showCoachEmote("king_think", "Hmm... Daha İyisi Var 🤔", { duration: 2600 });
    } else if (cls === "miss") {
      showCoachEmote("king_sweat", "Fırsat Kaçtı! 😅", { duration: 2900 });
    } else if (cls === "mistake") {
      showCoachEmote("king_shock", "Aman Dikkat! ?", { duration: 2800 });
    } else if (cls === "blunder") {
      showCoachEmote((mv.win_loss || 0) >= 45 ? "king_angry" : "king_cry", "Eyvah! Büyük Hata 😭", { duration: 3400 });
    }
  }

  function initEmoteTray() {
    if (!el.coachEmoteTray || !window.COACH_EMOTE_LIST) return;
    el.coachEmoteTray.innerHTML = "";
    for (const em of window.COACH_EMOTE_LIST) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "emote-tray-btn";
      b.dataset.emoteId = em.id;
      b.title = `${em.label} — ${em.caption}`;
      b.innerHTML = em.svg;
      b.addEventListener("click", (ev) => {
        ev.stopPropagation();
        el.coachEmoteTray.classList.add("hidden");
        showCoachEmote(em.id, em.caption, {
          confetti: ["king_ten", "king_win", "king_mindblown", "king_fire", "king_hehehaha"].includes(em.id),
          duration: 3300,
        });
      });
      el.coachEmoteTray.appendChild(b);
    }
  }

  // Global Crisp White Light Press Flash on Every Button & Interactive Card
  function initWhitePressFlash() {
    document.addEventListener(
      "pointerdown",
      (ev) => {
        if (ev.button !== 0) return;
        const target = ev.target?.closest?.(
          "button, .bot-card, .gm-card, .opening-card, .history-card, .move-cell, .upload-label"
        );
        if (!target || target.disabled) return;

        // Brief bright white edge & glow flash
        target.classList.remove("is-white-flashing");
        void target.offsetWidth;
        target.classList.add("is-white-flashing");
        clearTimeout(target._whiteFlashT);
        target._whiteFlashT = setTimeout(() => {
          target.classList.remove("is-white-flashing");
        }, 210);

        // Expanding radial white light pulse from click coordinates
        const rect = target.getBoundingClientRect();
        if (rect.width < 12 || rect.height < 12) return;
        const wave = document.createElement("span");
        wave.className = "press-white-flash";
        const sz = Math.max(rect.width, rect.height) * 0.95;
        wave.style.width = `${sz}px`;
        wave.style.height = `${sz}px`;
        wave.style.left = `${ev.clientX - rect.left}px`;
        wave.style.top = `${ev.clientY - rect.top}px`;
        target.appendChild(wave);
        setTimeout(() => wave.remove(), 380);
      },
      { passive: true }
    );
  }

  function setStageCoachMessage(text, { tag = "", tagColor = "", speak = false, queue = false } = {}) {
    const clean = fmtCommentText(text || "");
    state.lastBubbleText = clean;
    if (el.stageSpeechText) el.stageSpeechText.textContent = clean;
    if (el.stageSpeechTag) {
      if (tag) {
        el.stageSpeechTag.textContent = tag;
        el.stageSpeechTag.style.background = tagColor || "#e2e8f0";
        el.stageSpeechTag.style.color = tagColor ? "#0b0f17" : "#0f172a";
        el.stageSpeechTag.classList.remove("hidden");
      } else {
        el.stageSpeechTag.classList.add("hidden");
      }
    }
    if (el.stageSpeechBubble) {
      el.stageSpeechBubble.classList.remove("pop");
      void el.stageSpeechBubble.offsetWidth;
      el.stageSpeechBubble.classList.add("pop");
    }
    if (speak && state.voiceCoachOn && clean) {
      enqueueSpeech(commentToSpokenTurkish(clean), { clearFirst: !queue });
    }
  }

  function applyBodyThemeClasses() {
    const bgId = state.studioBackdrop || "bg-live-earth";
    const bgMeta = STUDIO_BACKDROPS.find((b) => b.id === bgId);
    const cls = [bgId, state.boardTheme];
    if (bgMeta?.isPhoto) cls.push("bg-photo");
    if (bgMeta?.isLive) cls.push("bg-live");
    if (state.pvpActive) cls.push("pvp-blind-mode");
    if (!state.sidePanelOpen) cls.push("side-panel-collapsed");
    if (!state.showCoords) cls.push("hide-coords");
    if (!state.showLegalHints) cls.push("hide-legal-hints");
    document.body.className = cls.join(" ");
    if (el.sidePanelToggleBtn) {
      el.sidePanelToggleBtn.classList.toggle("active", state.sidePanelOpen);
      el.sidePanelToggleBtn.setAttribute("aria-expanded", state.sidePanelOpen ? "true" : "false");
    }
    if (el.sidePanelToggleLabel) {
      el.sidePanelToggleLabel.textContent = state.sidePanelOpen ? "Paneli Gizle" : "Paneli Aç";
    }
    if (el.sidePanelEdgeBtn) {
      el.sidePanelEdgeBtn.title = state.sidePanelOpen ? "Yan paneli gizle (P)" : "Yan paneli aç (P)";
    }
    if (window.SpaceBackdrop) {
      window.SpaceBackdrop.setMode(bgMeta?.isLive ? bgId : null);
    }
  }

  function setSidePanelOpen(open, save = true) {
    state.sidePanelOpen = !!open;
    if (save) localStorage.setItem("sf_side_panel_open", state.sidePanelOpen ? "1" : "0");
    applyBodyThemeClasses();
  }

  function setStudioBackdrop(bgId) {
    state.studioBackdrop = bgId || "bg-studio-emerald";
    applyBodyThemeClasses();
    localStorage.setItem("sf_studio_backdrop", state.studioBackdrop);
    renderCustomizeStudio();
  }

  // --- Active Board Position Helpers ---
  function isInOpeningStudio() {
    return Boolean(state.activeLesson || state.openingFreeMode);
  }

  function getActiveLessonVariation() {
    if (!state.activeLesson) return null;
    const vars = state.activeLesson.variations || [];
    return vars.find((v) => v.id === state.activeVariationId) || vars[0] || null;
  }

  function getActiveLessonSteps() {
    const v = getActiveLessonVariation();
    if (v && Array.isArray(v.steps)) return v.steps;
    return state.activeLesson?.steps || [];
  }

  function getActiveFen() {
    if (state.pvpActive) {
      return state.pvpFen;
    }
    if (state.vsActive) {
      return state.vsFen;
    }
    if (state.puzzleActive && state.puzzle) {
      return state.puzzleFen;
    }
    if (isInOpeningStudio()) {
      if (state.openingBranch.length > 0) {
        return state.openingBranch[state.openingBranch.length - 1].fen;
      }
      if (state.activeLesson) {
        const steps = getActiveLessonSteps();
        if (state.lessonPly === 0 || !steps.length) return state.activeLesson.start_fen;
        return steps[Math.min(state.lessonPly, steps.length) - 1].fen_after;
      }
      return START_FEN;
    }
    if (state.exploring && state.exploreStack.length > 0) {
      return state.exploreStack[state.exploreStack.length - 1].fen;
    }
    if (state.moves.length > 0) {
      if (state.currentPly === 0) return state.startFen;
      return state.moves[state.currentPly - 1].fen_after;
    }
    return state.draftFen;
  }

  function getActiveLastMove() {
    if (state.pvpActive) {
      return state.pvpMoves.length > 0 ? state.pvpMoves[state.pvpMoves.length - 1] : null;
    }
    if (state.vsActive) {
      return state.vsHistory.length > 0 ? state.vsHistory[state.vsHistory.length - 1] : null;
    }
    if (state.puzzleActive && state.puzzle) {
      return state.puzzleLastMove;
    }
    if (isInOpeningStudio()) {
      if (state.openingBranch.length > 0) {
        return state.openingBranch[state.openingBranch.length - 1];
      }
      if (state.activeLesson && state.lessonPly > 0) {
        const steps = getActiveLessonSteps();
        if (steps.length) return steps[Math.min(state.lessonPly, steps.length) - 1];
      }
      return null;
    }
    if (state.exploring && state.exploreStack.length > 0) {
      return state.exploreStack[state.exploreStack.length - 1];
    }
    if (state.moves.length > 0 && state.currentPly > 0) {
      return state.moves[state.currentPly - 1];
    }
    if (state.moves.length === 0 && state.draftMoves.length > 0) {
      return state.draftMoves[state.draftMoves.length - 1];
    }
    return null;
  }

  function getActiveEval() {
    if (state.vsActive && state.vsEval) {
      return state.vsEval;
    }
    if (isInOpeningStudio() && state.openingEngineData) {
      return state.openingEngineData;
    }
    if (state.exploring && state.exploreAnalysis) {
      return state.exploreAnalysis;
    }
    if (state.evalsByPly[state.currentPly]) {
      return state.evalsByPly[state.currentPly];
    }
    return { win_pct: 50, bar_pct: 50, display: "0.00" };
  }

  // --- Fetch Legal Moves for Active FEN ---
  async function refreshLegalMoves() {
    const fen = getActiveFen();
    try {
      const res = await fetch("/api/legal-moves", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fen }),
      });
      const data = await res.json();
      if (data.ok && getActiveFen() === fen) {
        state.legalMoves = data.legal_moves || {};
        if (state.selectedSq) {
          renderBoard();
        }
      }
    } catch {
      state.legalMoves = {};
    }
  }

  // --- Square Coordinate Math for SVG Arrows ---
  function squareCenter(sq) {
    const fileIdx = FILES.indexOf(sq[0]);
    const rankNum = parseInt(sq[1], 10);
    const col = state.flipped ? 7 - fileIdx : fileIdx;
    const row = state.flipped ? rankNum - 1 : 8 - rankNum;
    return { x: col * 100 + 50, y: row * 100 + 50 };
  }

  function buildArrowSvg(from, to, color, opacity = 0.85, width = 14) {
    const a = squareCenter(from);
    const b = squareCenter(to);
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy);
    if (len < 1) return "";
    const ux = dx / len;
    const uy = dy / len;
    const startX = a.x + ux * 16;
    const startY = a.y + uy * 16;
    const headLen = 28;
    const endX = b.x - ux * headLen;
    const endY = b.y - uy * headLen;
    const px = -uy;
    const py = ux;
    const tipX = b.x - ux * 6;
    const tipY = b.y - uy * 6;
    const p1x = endX + px * (width * 1.15);
    const p1y = endY + py * (width * 1.15);
    const p2x = endX - px * (width * 1.15);
    const p2y = endY - py * (width * 1.15);

    return `
      <g opacity="${opacity}">
        <line class="arrow-line" x1="${startX}" y1="${startY}" x2="${endX}" y2="${endY}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" />
        <polygon class="arrow-head" points="${tipX},${tipY} ${p1x},${p1y} ${p2x},${p2y}" fill="${color}" />
      </g>
    `;
  }

  // --- Chess.com Right-Click Arrows (Straight, Diagonal, & L-Shaped Knight) ---
  const USER_ARROW_COLORS = {
    orange: "#f59e0b",
    green: "#22c55e",
    blue: "#38bdf8",
    red: "#ef4444",
  };

  function getRightClickColors(ev) {
    if (ev.shiftKey) return { hlColorKey: "green", arrowColorKey: "green" };
    if (ev.altKey) return { hlColorKey: "blue", arrowColorKey: "blue" };
    if (ev.ctrlKey) return { hlColorKey: "orange", arrowColorKey: "red" };
    // Chess.com default: coral-red square highlight, golden-orange arrow
    return { hlColorKey: "red", arrowColorKey: "orange" };
  }

  function buildUserArrowSvg(from, to, colorKey = "orange", isPreview = false) {
    const a = squareCenter(from);
    const b = squareCenter(to);
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy);
    if (len < 1) return "";

    const color = USER_ARROW_COLORS[colorKey] || USER_ARROW_COLORS.orange;
    const opacity = isPreview ? 0.62 : 0.82;
    const width = 22;
    const headLen = 36;
    const headHalfW = 28;

    const absDx = Math.round(Math.abs(dx));
    const absDy = Math.round(Math.abs(dy));
    const isKnight = (absDx === 100 && absDy === 200) || (absDx === 200 && absDy === 100);

    if (isKnight) {
      // Exact Chess.com L-shaped Knight arrow: long leg first (2 squares), crisp 90deg corner, short leg (1 square) + arrowhead
      let elbowX, elbowY, sx, sy, u2x, u2y;
      if (absDy === 200) {
        const dirY = dy > 0 ? 1 : -1;
        const dirX = dx > 0 ? 1 : -1;
        sx = a.x;
        sy = a.y + dirY * 14;
        elbowX = a.x;
        elbowY = b.y;
        u2x = dirX;
        u2y = 0;
      } else {
        const dirX = dx > 0 ? 1 : -1;
        const dirY = dy > 0 ? 1 : -1;
        sx = a.x + dirX * 14;
        sy = a.y;
        elbowX = b.x;
        elbowY = a.y;
        u2x = 0;
        u2y = dirY;
      }
      const tipX = b.x - u2x * 8;
      const tipY = b.y - u2y * 8;
      const baseX = tipX - u2x * headLen;
      const baseY = tipY - u2y * headLen;
      const px = -u2y;
      const py = u2x;
      const p1x = baseX + px * headHalfW;
      const p1y = baseY + py * headHalfW;
      const p2x = baseX - px * headHalfW;
      const p2y = baseY - py * headHalfW;

      return `
        <g class="user-arrow-g" opacity="${opacity}">
          <path d="M ${sx} ${sy} L ${elbowX} ${elbowY} L ${baseX} ${baseY}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="butt" stroke-linejoin="miter" />
          <polygon points="${tipX},${tipY} ${p1x},${p1y} ${p2x},${p2y}" fill="${color}" />
        </g>
      `;
    }

    const ux = dx / len;
    const uy = dy / len;
    const startOffset = len <= 145 ? 10 : 20;
    const startX = a.x + ux * startOffset;
    const startY = a.y + uy * startOffset;
    const tipX = b.x - ux * 8;
    const tipY = b.y - uy * 8;
    const baseX = tipX - ux * headLen;
    const baseY = tipY - uy * headLen;
    const px = -uy;
    const py = ux;
    const p1x = baseX + px * headHalfW;
    const p1y = baseY + py * headHalfW;
    const p2x = baseX - px * headHalfW;
    const p2y = baseY - py * headHalfW;

    return `
      <g class="user-arrow-g" opacity="${opacity}">
        <line x1="${startX}" y1="${startY}" x2="${baseX}" y2="${baseY}" stroke="${color}" stroke-width="${width}" stroke-linecap="butt" />
        <polygon points="${tipX},${tipY} ${p1x},${p1y} ${p2x},${p2y}" fill="${color}" />
      </g>
    `;
  }

  function clearUserDrawings(rerender = false) {
    const hadAny = state.userHighlights.size > 0 || state.userArrows.length > 0;
    state.userHighlights.clear();
    state.userArrows = [];
    if (rerender && hadAny) {
      renderUserOverlaysInPlace();
      renderArrows();
    }
  }

  // --- Instant Premove (Ön Hamle) Engine ---
  function isOwnPieceChar(ch, color) {
    if (!ch) return false;
    return color === "white" ? ch === ch.toUpperCase() : ch === ch.toLowerCase();
  }

  function canPremoveNow() {
    if (!state.premoveEnabled || !state.vsActive || state.vsGameOver) return false;
    if (state.vsThinking) return true;
    const { turn } = parseFenBoard(state.vsFen);
    return turn !== state.vsUserColor;
  }

  function applyVirtualMoveToPieces(pieces, mv) {
    const next = { ...pieces };
    const p = next[mv.from];
    if (!p) return next;
    delete next[mv.from];
    // Handle castling rook shift
    if ((p === "K" || p === "k") && mv.from[0] === "e" && (mv.to[0] === "g" || mv.to[0] === "c")) {
      const rookInfo = getCastlingRookSquares(mv, false);
      if (rookInfo && next[rookInfo.from]) {
        next[rookInfo.to] = next[rookInfo.from];
        delete next[rookInfo.from];
      }
    }
    if (mv.promotion && (p === "P" || p === "p")) {
      next[mv.to] = p === "P" ? mv.promotion.toUpperCase() : mv.promotion.toLowerCase();
    } else {
      next[mv.to] = p;
    }
    return next;
  }

  function getDisplayedPieces() {
    const base = parseFenBoard(getActiveFen()).pieces;
    if (state.vsActive && state.vsOptimisticMove) {
      return applyVirtualMoveToPieces(base, state.vsOptimisticMove);
    }
    return base;
  }

  function getVirtualPremovePieces() {
    let cur = getDisplayedPieces();
    for (const pm of state.premoveQueue) {
      cur = applyVirtualMoveToPieces(cur, pm);
    }
    return cur;
  }

  function getPremoveTargets(pieces, fromSq, userColor) {
    const p = pieces[fromSq];
    if (!isOwnPieceChar(p, userColor)) return new Set();
    const f0 = FILES.indexOf(fromSq[0]);
    const r0 = parseInt(fromSq[1], 10);
    const pt = p.toLowerCase();
    const targets = new Set();

    const addIfInBounds = (f, r) => {
      if (f >= 0 && f < 8 && r >= 1 && r <= 8) {
        const dest = FILES[f] + r;
        if (dest !== fromSq) targets.add(dest);
      }
    };

    if (pt === "p") {
      const dir = userColor === "white" ? 1 : -1;
      const startRank = userColor === "white" ? 2 : 7;
      addIfInBounds(f0, r0 + dir);
      if (r0 === startRank) addIfInBounds(f0, r0 + 2 * dir);
      // Diagonal forward captures always allowed in premove (opponent may land there!)
      addIfInBounds(f0 - 1, r0 + dir);
      addIfInBounds(f0 + 1, r0 + dir);
    } else if (pt === "n") {
      for (const [df, dr] of [[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]]) {
        addIfInBounds(f0 + df, r0 + dr);
      }
    } else if (pt === "b" || pt === "r" || pt === "q") {
      const dirs = [];
      if (pt === "b" || pt === "q") dirs.push([1,1],[1,-1],[-1,1],[-1,-1]);
      if (pt === "r" || pt === "q") dirs.push([1,0],[-1,0],[0,1],[0,-1]);
      for (const [df, dr] of dirs) {
        for (let k = 1; k < 8; k++) {
          const nf = f0 + df * k;
          const nr = r0 + dr * k;
          if (nf < 0 || nf > 7 || nr < 1 || nr > 8) break;
          targets.add(FILES[nf] + nr);
        }
      }
    } else if (pt === "k") {
      for (let df = -1; df <= 1; df++) {
        for (let dr = -1; dr <= 1; dr++) {
          if (df !== 0 || dr !== 0) addIfInBounds(f0 + df, r0 + dr);
        }
      }
      // Castling premove targets (e1->g1/c1 or e8->g8/c8)
      if (userColor === "white" && fromSq === "e1") {
        targets.add("g1");
        targets.add("c1");
      } else if (userColor === "black" && fromSq === "e8") {
        targets.add("g8");
        targets.add("c8");
      }
    }
    return targets;
  }

  function normalizePremoveDestination(pieces, fromSq, toSq, userColor) {
    // Allow dragging King onto own corner Rook (e1->h1 / e1->a1) for castling premove!
    const p = pieces[fromSq];
    if (p && p.toLowerCase() === "k") {
      if (userColor === "white" && fromSq === "e1") {
        if (toSq === "h1") return "g1";
        if (toSq === "a1") return "c1";
      } else if (userColor === "black" && fromSq === "e8") {
        if (toSq === "h8") return "g8";
        if (toSq === "a8") return "c8";
      }
    }
    return toSq;
  }

  function isValidPremoveMove(pieces, fromSq, rawToSq, userColor) {
    if (!fromSq || !rawToSq || fromSq === rawToSq) return false;
    const toSq = normalizePremoveDestination(pieces, fromSq, rawToSq, userColor);
    return getPremoveTargets(pieces, fromSq, userColor).has(toSq);
  }

  function updateVsPremoveStatus() {
    if (!state.vsActive || !el.vsStatusText) return;
    if (state.premoveQueue.length > 0) {
      const summary = state.premoveQueue.map((pm) => `${pm.from}→${pm.to}`).join(", ");
      el.vsStatusText.textContent = `Ön hamle hazır: ${summary} (İptal: sağ tık)`;
    } else if (state.vsThinking && state.vsOpponent) {
      el.vsStatusText.textContent = `${state.vsOpponent.name} düşünüyor…`;
    } else if (!state.vsGameOver) {
      el.vsStatusText.textContent = "Sıra sende — hamleni oyna!";
    }
  }

  function queuePremove(fromSq, rawToSq) {
    if (!canPremoveNow()) return false;
    const virtualPieces = getVirtualPremovePieces();
    const toSq = normalizePremoveDestination(virtualPieces, fromSq, rawToSq, state.vsUserColor);
    if (!getPremoveTargets(virtualPieces, fromSq, state.vsUserColor).has(toSq)) {
      return false;
    }
    if (state.premoveQueue.length >= 5) {
      showToast("En fazla 5 ön hamle sıraya alınabilir.");
      return false;
    }
    const piece = virtualPieces[fromSq];
    const destRank = parseInt(toSq[1], 10);
    const isPromo = piece && piece.toLowerCase() === "p" && (destRank === 8 || destRank === 1);
    state.premoveQueue.push({ from: fromSq, to: toSq, promotion: isPromo ? "q" : null });
    state.premoveSelectedSq = null;
    playSound("premove");
    updateVsPremoveStatus();
    renderUserOverlaysInPlace();
    renderArrows();
    return true;
  }

  function clearPremoves(withSound = false) {
    const hadAny = state.premoveQueue.length > 0 || !!state.premoveSelectedSq;
    state.premoveQueue = [];
    state.premoveSelectedSq = null;
    if (hadAny) {
      if (withSound) playSound("cancel");
      updateVsPremoveStatus();
      renderUserOverlaysInPlace();
      renderArrows();
    }
  }

  function tryExecuteNextPremove() {
    if (!state.vsActive || state.vsGameOver || state.vsThinking) return false;
    if (state.premoveQueue.length === 0) return false;
    const { turn } = parseFenBoard(state.vsFen);
    if (turn !== state.vsUserColor) return false;

    const pm = state.premoveQueue.shift();
    const legals = state.legalMoves[pm.from] || [];
    const match = legals.find(
      (m) => m.to === pm.to && (!m.promotion || m.promotion === (pm.promotion || "q"))
    );

    if (!match) {
      state.premoveQueue = [];
      state.premoveSelectedSq = null;
      playSound("cancel");
      renderUserOverlaysInPlace();
      if (el.vsStatusText) el.vsStatusText.textContent = "Ön hamle geçersiz oldu — sıra sende!";
      return false;
    }

    const mySeq = state.vsMatchSeq;
    setTimeout(() => {
      if (!state.vsActive || state.vsGameOver || mySeq !== state.vsMatchSeq) return;
      handleVsPlayerMove(match.uci, { isPremove: true });
    }, 55);
    return true;
  }

  // Fast in-place sync of user right-click highlights + premove highlights + premove dots (60fps!)
  function renderUserOverlaysInPlace() {
    if (!el.chessboard) return;
    el.chessboard.querySelectorAll(".sq-overlay, .premove-dot, .premove-ring, .premove-order-badge").forEach((n) => n.remove());

    const premoveMap = new Map(); // sq -> order index (1-based)
    state.premoveQueue.forEach((pm, idx) => {
      premoveMap.set(pm.from, idx + 1);
      premoveMap.set(pm.to, idx + 1);
    });

    // Live right-drag premove preview squares
    let previewFrom = null;
    let previewTo = null;
    if (state.rightDrag && state.rightDrag.isPremoveCandidate && state.rightDrag.fromSq !== state.rightDrag.currSq) {
      const vp = getVirtualPremovePieces();
      if (isValidPremoveMove(vp, state.rightDrag.fromSq, state.rightDrag.currSq, state.vsUserColor)) {
        previewFrom = state.rightDrag.fromSq;
        previewTo = normalizePremoveDestination(vp, state.rightDrag.fromSq, state.rightDrag.currSq, state.vsUserColor);
      }
    }

    // Left-click premove selection target hints
    let premoveTargets = null;
    if (state.premoveSelectedSq && canPremoveNow()) {
      premoveTargets = getPremoveTargets(getVirtualPremovePieces(), state.premoveSelectedSq, state.vsUserColor);
    }

    const showOrderNums = state.premoveQueue.length > 1;
    el.chessboard.querySelectorAll(".square").forEach((sqEl) => {
      const sq = sqEl.dataset.sq;
      if (premoveMap.has(sq)) {
        const ov = document.createElement("div");
        ov.className = "sq-overlay premove-sq";
        sqEl.appendChild(ov);
        if (showOrderNums) {
          const ord = premoveMap.get(sq);
          const badge = document.createElement("div");
          badge.className = "premove-order-badge";
          badge.textContent = String(ord);
          sqEl.appendChild(badge);
        }
      } else if (sq === previewFrom || sq === previewTo) {
        const ov = document.createElement("div");
        ov.className = "sq-overlay premove-preview";
        sqEl.appendChild(ov);
      } else if (state.userHighlights.has(sq)) {
        const ov = document.createElement("div");
        ov.className = `sq-overlay user-hl-${state.userHighlights.get(sq)}`;
        sqEl.appendChild(ov);
      }

      if (premoveTargets && premoveTargets.has(sq)) {
        const hasPiece = !!sqEl.querySelector(".piece-wrap");
        const dot = document.createElement("div");
        dot.className = hasPiece ? "premove-ring" : "premove-dot";
        sqEl.appendChild(dot);
      }
    });
  }

  function handleSquareMouseDown(ev, sq) {
    if (ev.button !== 2) return;
    ev.preventDefault();
    const { hlColorKey, arrowColorKey } = getRightClickColors(ev);
    const hasModifier = ev.shiftKey || ev.altKey || ev.ctrlKey;
    const isPremoveCandidate =
      !hasModifier &&
      canPremoveNow() &&
      state.premoveRightClick &&
      isOwnPieceChar(getVirtualPremovePieces()[sq], state.vsUserColor);

    state.rightDrag = {
      fromSq: sq,
      currSq: sq,
      hlColorKey,
      arrowColorKey,
      isPremoveCandidate,
    };
  }

  function handleSquareMouseEnter(sq) {
    if (!state.rightDrag) return;
    if (state.rightDrag.currSq === sq) return;
    state.rightDrag.currSq = sq;
    if (state.rightDrag.isPremoveCandidate) {
      renderUserOverlaysInPlace();
    }
    renderArrows();
  }

  function finishRightDrag(ev) {
    if (!state.rightDrag) return;
    const drag = state.rightDrag;
    state.rightDrag = null;

    // Resolve final square under pointer if released on board
    let targetSq = drag.currSq;
    if (ev && typeof ev.clientX === "number") {
      const hitEl = document.elementFromPoint(ev.clientX, ev.clientY)?.closest?.(".square");
      if (hitEl?.dataset?.sq) {
        targetSq = hitEl.dataset.sq;
      }
    }

    if (drag.fromSq === targetSq) {
      // Single right-click: if premoves are queued, cancel them (Chess.com feel); else toggle square highlight!
      if (state.premoveQueue.length > 0 || state.premoveSelectedSq) {
        clearPremoves(true);
        return;
      }
      if (state.userHighlights.get(drag.fromSq) === drag.hlColorKey) {
        state.userHighlights.delete(drag.fromSq);
      } else {
        state.userHighlights.set(drag.fromSq, drag.hlColorKey);
      }
      renderUserOverlaysInPlace();
      renderArrows();
      return;
    }

    // Right-click drag from A -> B:
    if (drag.isPremoveCandidate) {
      const vp = getVirtualPremovePieces();
      if (isValidPremoveMove(vp, drag.fromSq, targetSq, state.vsUserColor)) {
        queuePremove(drag.fromSq, targetSq);
        return;
      }
    }

    // Toggle tactical user arrow (straight, diagonal, or L-shaped Knight arrow!)
    const existingIdx = state.userArrows.findIndex(
      (a) => a.from === drag.fromSq && a.to === targetSq
    );
    if (existingIdx !== -1) {
      if (state.userArrows[existingIdx].colorKey === drag.arrowColorKey) {
        state.userArrows.splice(existingIdx, 1);
      } else {
        state.userArrows[existingIdx].colorKey = drag.arrowColorKey;
      }
    } else {
      state.userArrows.push({
        from: drag.fromSq,
        to: targetSq,
        colorKey: drag.arrowColorKey,
      });
    }
    renderUserOverlaysInPlace();
    renderArrows();
  }

  // --- Smooth 60fps Piece Slide & Capture / Checkmate FX ---
  function squareToVisualGrid(sq) {
    const fileIdx = FILES.indexOf(sq[0]);
    const rankNum = parseInt(sq[1], 10);
    const col = state.flipped ? 7 - fileIdx : fileIdx;
    const row = state.flipped ? rankNum - 1 : 8 - rankNum;
    return { col, row };
  }

  function getCastlingRookSquares(mv, reversed = false) {
    if (!mv) return null;
    const key = `${mv.from}-${mv.to}`;
    const table = {
      "e1-g1": { from: "h1", to: "f1" },
      "e1-c1": { from: "a1", to: "d1" },
      "e8-g8": { from: "h8", to: "f8" },
      "e8-c8": { from: "a8", to: "d8" },
    };
    const hit = table[key];
    if (!hit) return null;
    return reversed ? { from: hit.to, to: hit.from } : hit;
  }

  function animatePieceGlide(fromSq, toSq) {
    if (!state.animSpeedMs || state.animSpeedMs <= 0) return;
    const destEl = el.chessboard.querySelector(`.square[data-sq="${toSq}"] .piece-wrap`);
    if (!destEl) return;
    const a = squareToVisualGrid(fromSq);
    const b = squareToVisualGrid(toSq);
    const sqSize = el.chessboard.clientWidth / 8;
    if (!sqSize) return;
    const dx = (a.col - b.col) * sqSize;
    const dy = (a.row - b.row) * sqSize;
    if (dx === 0 && dy === 0) return;

    const dur = state.animSpeedMs;
    destEl.classList.add("sliding");
    destEl.style.transition = "none";
    destEl.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(1.07)`;
    // Force layout flush so browser starts smooth GPU transition
    destEl.getBoundingClientRect();
    destEl.style.transition = `transform ${dur}ms cubic-bezier(0.22, 1, 0.36, 1)`;
    destEl.style.transform = "translate3d(0, 0, 0) scale(1)";

    const cleanup = () => {
      destEl.classList.remove("sliding");
      destEl.style.transition = "";
      destEl.style.transform = "";
    };
    setTimeout(cleanup, dur + 30);
  }

  function spawnSquareFx(sq, { capturedPiece = null, isCapture = false, isCheckmate = false } = {}) {
    if (!el.fxLayer) return;
    const { col, row } = squareToVisualGrid(sq);
    const leftPct = col * 12.5;
    const topPct = row * 12.5;

    if (capturedPiece && window.CHESS_PIECES[capturedPiece]) {
      const ghost = document.createElement("div");
      ghost.className = "capture-ghost";
      ghost.style.cssText = `left:${leftPct}%;top:${topPct}%;width:12.5%;height:12.5%;padding:0.7%;`;
      ghost.innerHTML = window.CHESS_PIECES[capturedPiece];
      el.fxLayer.appendChild(ghost);
      setTimeout(() => ghost.remove(), 250);
    }

    if (isCapture) {
      const rip = document.createElement("div");
      rip.className = "capture-ripple";
      rip.style.cssText = `left:${leftPct + 1.2}%;top:${topPct + 1.2}%;width:10.1%;height:10.1%;`;
      el.fxLayer.appendChild(rip);
      setTimeout(() => rip.remove(), 380);
    }

    if (isCheckmate) {
      const burst = document.createElement("div");
      burst.className = "checkmate-burst";
      burst.style.cssText = `left:${leftPct + 0.5}%;top:${topPct + 0.5}%;width:11.5%;height:11.5%;`;
      el.fxLayer.appendChild(burst);
      setTimeout(() => burst.remove(), 700);
    }
  }

  function runMoveAnimation(animSpec) {
    if (!animSpec) return;
    animatePieceGlide(animSpec.from, animSpec.to);
    if (animSpec.rook) {
      animatePieceGlide(animSpec.rook.from, animSpec.rook.to);
    }
    if (animSpec.isCapture || animSpec.isCheckmate) {
      spawnSquareFx(animSpec.to, {
        capturedPiece: animSpec.capturedPiece,
        isCapture: animSpec.isCapture,
        isCheckmate: animSpec.isCheckmate,
      });
    }
  }

  // In-place selection & legal hint highlight during dragstart (never wipes chessboard DOM mid-drag!)
  function highlightSelectionInPlace(sq) {
    el.chessboard.querySelectorAll(".square.selected").forEach((s) => s.classList.remove("selected"));
    el.chessboard.querySelectorAll(".legal-dot, .legal-ring, .premove-dot, .premove-ring").forEach((d) => d.remove());
    if (!sq) return;
    const fromEl = el.chessboard.querySelector(`.square[data-sq="${sq}"]`);
    if (fromEl) fromEl.classList.add("selected");

    if (canPremoveNow()) {
      const targets = getPremoveTargets(getVirtualPremovePieces(), sq, state.vsUserColor);
      for (const dest of targets) {
        const targetEl = el.chessboard.querySelector(`.square[data-sq="${dest}"]`);
        if (!targetEl) continue;
        const hasPiece = !!targetEl.querySelector(".piece-wrap");
        const hint = document.createElement("div");
        hint.className = hasPiece ? "premove-ring" : "premove-dot";
        targetEl.appendChild(hint);
      }
      return;
    }

    const legals = state.legalMoves[sq] || [];
    const seen = new Set();
    for (const m of legals) {
      if (seen.has(m.to)) continue;
      seen.add(m.to);
      const targetEl = el.chessboard.querySelector(`.square[data-sq="${m.to}"]`);
      if (!targetEl) continue;
      const hasPiece = !!targetEl.querySelector(".piece-wrap");
      const hint = document.createElement("div");
      hint.className = hasPiece ? "legal-ring" : "legal-dot";
      targetEl.appendChild(hint);
    }
  }

  // --- Render Chessboard & Overlays ---
  function renderBoard(animSpec = null) {
    const fen = getActiveFen();
    const { turn } = parseFenBoard(fen);
    const pieces = getDisplayedPieces();
    const lastMove = state.vsActive && state.vsOptimisticMove ? state.vsOptimisticMove : getActiveLastMove();
    const checkedKingColor = lastMove && lastMove.is_check ? turn : null;

    const legalTargets = new Map();
    if (state.selectedSq && state.legalMoves[state.selectedSq]) {
      for (const m of state.legalMoves[state.selectedSq]) {
        legalTargets.set(m.to, m);
      }
    }

    const frag = document.createDocumentFragment();
    for (let visualRow = 0; visualRow < 8; visualRow++) {
      for (let visualCol = 0; visualCol < 8; visualCol++) {
        const rank = state.flipped ? visualRow + 1 : 8 - visualRow;
        const fileIdx = state.flipped ? 7 - visualCol : visualCol;
        const sq = FILES[fileIdx] + rank;
        const isLight = (fileIdx + rank) % 2 === 1;

        const sqEl = document.createElement("div");
        sqEl.className = `square ${isLight ? "light" : "dark"}`;
        sqEl.dataset.sq = sq;

        if (lastMove && (lastMove.from === sq || lastMove.to === sq)) {
          sqEl.classList.add("last-move");
        }
        if (state.selectedSq === sq || state.premoveSelectedSq === sq) {
          sqEl.classList.add("selected");
        }
        if (state.puzzleActive && state.puzzleHighlightSq === sq) {
          sqEl.classList.add("puzzle-hint-sq");
        }

        const p = pieces[sq];
        if (
          checkedKingColor &&
          ((checkedKingColor === "white" && p === "K") || (checkedKingColor === "black" && p === "k"))
        ) {
          sqEl.classList.add("in-check");
        }

        if (visualCol === 0) {
          const rSpan = document.createElement("span");
          rSpan.className = "coord-rank";
          rSpan.textContent = rank;
          sqEl.appendChild(rSpan);
        }
        if (visualRow === 7) {
          const fSpan = document.createElement("span");
          fSpan.className = "coord-file";
          fSpan.textContent = FILES[fileIdx];
          sqEl.appendChild(fSpan);
        }

        if (p && window.CHESS_PIECES[p]) {
          const pw = document.createElement("div");
          pw.className = "piece-wrap";
          pw.innerHTML = window.CHESS_PIECES[p];
          pw.draggable = true;
          pw.addEventListener("dragstart", (ev) => {
            clearUserDrawings(true);
            if (canPremoveNow()) {
              state.premoveSelectedSq = sq;
              state.selectedSq = null;
            } else {
              state.selectedSq = sq;
            }
            ev.dataTransfer.setData("text/plain", sq);
            ev.dataTransfer.effectAllowed = "move";
            highlightSelectionInPlace(sq);
          });
          sqEl.appendChild(pw);
        }

        if (legalTargets.has(sq)) {
          const hint = document.createElement("div");
          hint.className = p ? "legal-ring" : "legal-dot";
          sqEl.appendChild(hint);
        }

        // Classification badge on destination square for analyzed game moves (NEVER in Friend 1v1 VS!)
        if (!state.pvpActive && !state.exploring && lastMove && lastMove.to === sq && lastMove.classification) {
          const badge = document.createElement("div");
          badge.className = `sq-badge cls-${lastMove.classification}`;
          badge.style.background = lastMove.class_color || "#22c55e";
          badge.textContent = lastMove.class_symbol || "★";
          sqEl.appendChild(badge);
        }

        sqEl.addEventListener("click", () => onSquareClick(sq));
        sqEl.addEventListener("mousedown", (ev) => handleSquareMouseDown(ev, sq));
        sqEl.addEventListener("mouseenter", () => handleSquareMouseEnter(sq));
        sqEl.addEventListener("contextmenu", (ev) => ev.preventDefault());
        sqEl.addEventListener("dragover", (ev) => {
          ev.preventDefault();
          sqEl.classList.add("drag-over");
        });
        sqEl.addEventListener("dragleave", () => sqEl.classList.remove("drag-over"));
        sqEl.addEventListener("drop", (ev) => {
          ev.preventDefault();
          sqEl.classList.remove("drag-over");
          const fromSq = ev.dataTransfer.getData("text/plain");
          if (fromSq && fromSq !== sq) {
            attemptBoardMove(fromSq, sq);
          }
        });

        frag.appendChild(sqEl);
      }
    }

    el.chessboard.innerHTML = "";
    el.chessboard.appendChild(frag);
    renderUserOverlaysInPlace();
    if (animSpec) runMoveAnimation(animSpec);
    renderArrows();
    renderEvalBar();
    renderPlayerBars();
  }

  function renderArrows() {
    let svg = "";

    // 1. Engine / Coach / Lesson / Puzzle Arrows (NEVER shown during Friend 1v1 VS!)
    if (state.showArrows && !state.pvpActive) {
      if (state.vsActive) {
        if (state.vsHintArrow) {
          svg += buildArrowSvg(state.vsHintArrow.from, state.vsHintArrow.to, "#22c55e", 0.9, 15);
        }
      } else if (state.puzzleActive) {
        if (state.puzzleHintArrow) {
          svg += buildArrowSvg(state.puzzleHintArrow.from, state.puzzleHintArrow.to, "#22c55e", 0.92, 15);
        }
      } else if (isInOpeningStudio()) {
        if (state.openingHoverArrow) {
          svg += buildArrowSvg(
            state.openingHoverArrow.from,
            state.openingHoverArrow.to,
            state.openingHoverArrow.color || "#38bdf8",
            0.92,
            15
          );
        } else if (state.lessonMode === "practice") {
          if (state.practiceHintArrow) {
            svg += buildArrowSvg(state.practiceHintArrow.from, state.practiceHintArrow.to, "#22c55e", 0.9, 15);
          }
        } else if (state.openingBranch.length === 0 && state.activeLesson && state.lessonMode === "study") {
          const steps = getActiveLessonSteps();
          const mainNext = state.lessonPly < steps.length ? steps[state.lessonPly] : null;
          // Show subtle sideline arrows first, then crisp main-line arrow on top
          const conts = state.openingExplorerData?.continuations || [];
          let altShown = 0;
          for (const c of conts) {
            if (mainNext && c.uci === mainNext.uci) continue;
            if (c.badge === "variation" || c.badge === "gambit") {
              svg += buildArrowSvg(c.from, c.to, c.badge === "gambit" ? "#fb7185" : "#38bdf8", 0.42, 10);
              altShown++;
              if (altShown >= 2) break;
            }
          }
          if (mainNext) {
            svg += buildArrowSvg(mainNext.from, mainNext.to, "#22c55e", 0.78, 13);
          }
        } else if (state.openingSfEnabled && state.openingEngineData?.best_from && state.openingEngineData?.best_to) {
          svg += buildArrowSvg(state.openingEngineData.best_from, state.openingEngineData.best_to, "#22d3ee", 0.74, 13);
        }
      } else if (state.hoverArrow) {
        svg += buildArrowSvg(state.hoverArrow.from, state.hoverArrow.to, "#38bdf8", 0.9, 14);
      } else if (state.exploring && state.exploreAnalysis) {
        const { best_from, best_to } = state.exploreAnalysis;
        if (best_from && best_to) {
          svg += buildArrowSvg(best_from, best_to, "#22d3ee", 0.85, 14);
        }
      } else {
        const mv = state.currentPly > 0 ? state.moves[state.currentPly - 1] : null;
        if (
          mv &&
          mv.best_from &&
          mv.best_to &&
          mv.best_uci !== mv.uci &&
          ["inaccuracy", "mistake", "blunder"].includes(mv.classification)
        ) {
          svg += buildArrowSvg(mv.best_from, mv.best_to, "#22c55e", 0.88, 15);
        } else {
          const ev = state.evalsByPly[state.currentPly];
          if (ev && ev.best_from && ev.best_to) {
            svg += buildArrowSvg(ev.best_from, ev.best_to, "#22d3ee", 0.65, 12);
          }
        }
      }
    }

    // 2. User Right-Click Tactical Arrows (ALWAYS visible regardless of engine "Oklar" toggle!)
    for (const ua of state.userArrows) {
      svg += buildUserArrowSvg(ua.from, ua.to, ua.colorKey, false);
    }

    // 3. Live Right-Drag Arrow / Premove Guide Preview
    if (state.rightDrag && state.rightDrag.fromSq !== state.rightDrag.currSq) {
      const isPm =
        state.rightDrag.isPremoveCandidate &&
        isValidPremoveMove(getVirtualPremovePieces(), state.rightDrag.fromSq, state.rightDrag.currSq, state.vsUserColor);
      svg += buildUserArrowSvg(
        state.rightDrag.fromSq,
        state.rightDrag.currSq,
        isPm ? "red" : state.rightDrag.arrowColorKey,
        true
      );
    }

    el.arrowOverlay.innerHTML = svg;
  }

  function renderEvalBar() {
    const ev = getActiveEval();
    const whitePct = Math.max(2, Math.min(98, ev.bar_pct ?? ev.win_pct ?? 50));
    el.evalFillWhite.style.height = `${whitePct}%`;
    el.evalBar.classList.toggle("flipped", state.flipped);

    const isWhiteAhead = (ev.win_pct ?? 50) >= 50;
    const disp = ev.display || "0.00";
    if (state.flipped) {
      el.evalLabelTop.textContent = isWhiteAhead ? disp : "";
      el.evalLabelBottom.textContent = isWhiteAhead ? "" : disp;
    } else {
      el.evalLabelBottom.textContent = isWhiteAhead ? disp : "";
      el.evalLabelTop.textContent = isWhiteAhead ? "" : disp;
    }
  }

  function renderPlayerBars() {
    const fen = getActiveFen();
    const cap = computeCaptured(fen);

    const topIsWhite = state.flipped;
    const topName = topIsWhite ? state.headers.White : state.headers.Black;
    const botName = topIsWhite ? state.headers.Black : state.headers.White;

    el.topPlayerName.textContent = topName || (topIsWhite ? "Beyaz" : "Siyah");
    el.bottomPlayerName.textContent = botName || (topIsWhite ? "Siyah" : "Beyaz");

    if (state.pvpActive) {
      if (el.topAvatarSlot) {
        el.topAvatarSlot.innerHTML = `<span class="color-dot ${topIsWhite ? "white" : "black"}"></span>`;
      }
      if (el.bottomAvatarSlot) {
        el.bottomAvatarSlot.innerHTML = `<span class="color-dot ${topIsWhite ? "black" : "white"}"></span>`;
      }
      el.topEloPill?.classList.add("hidden");
      el.bottomEloPill?.classList.add("hidden");
    } else if (state.vsActive && state.vsOpponent) {
      const oppIsWhite = state.vsUserColor === "black";
      const oppAtTop = (oppIsWhite && topIsWhite) || (!oppIsWhite && !topIsWhite);
      const oppAvHtml = window.getOpponentAvatar(state.vsOpponent);
      if (el.topAvatarSlot) el.topAvatarSlot.innerHTML = oppAtTop ? oppAvHtml : USER_MONOGRAM_SVG;
      if (el.bottomAvatarSlot) el.bottomAvatarSlot.innerHTML = oppAtTop ? USER_MONOGRAM_SVG : oppAvHtml;
      if (el.topEloPill) {
        el.topEloPill.textContent = oppAtTop ? `${state.vsOpponent.elo} Elo` : "";
        el.topEloPill.classList.toggle("hidden", !oppAtTop);
      }
      if (el.bottomEloPill) {
        el.bottomEloPill.textContent = oppAtTop ? "" : `${state.vsOpponent.elo} Elo`;
        el.bottomEloPill.classList.toggle("hidden", oppAtTop);
      }
    } else if (state.puzzleActive && state.puzzle) {
      const oppIsWhite = state.puzzle.player_color === "black";
      const oppAtTop = (oppIsWhite && topIsWhite) || (!oppIsWhite && !topIsWhite);
      el.topPlayerName.textContent = oppAtTop ? `Lichess Bulmaca #${state.puzzle.id}` : "Sen";
      el.bottomPlayerName.textContent = oppAtTop ? "Sen" : `Lichess Bulmaca #${state.puzzle.id}`;
      if (el.topAvatarSlot) {
        el.topAvatarSlot.innerHTML = `<span class="color-dot ${topIsWhite ? "white" : "black"}"></span>`;
      }
      if (el.bottomAvatarSlot) {
        el.bottomAvatarSlot.innerHTML = `<span class="color-dot ${topIsWhite ? "black" : "white"}"></span>`;
      }
      if (el.topEloPill) {
        el.topEloPill.textContent = oppAtTop ? `${state.puzzle.rating} Elo` : `${state.puzzleRating} Elo`;
        el.topEloPill.classList.remove("hidden");
      }
      if (el.bottomEloPill) {
        el.bottomEloPill.textContent = oppAtTop ? `${state.puzzleRating} Elo` : `${state.puzzle.rating} Elo`;
        el.bottomEloPill.classList.remove("hidden");
      }
    } else {
      if (el.topAvatarSlot) {
        el.topAvatarSlot.innerHTML = `<span class="color-dot ${topIsWhite ? "white" : "black"}"></span>`;
      }
      if (el.bottomAvatarSlot) {
        el.bottomAvatarSlot.innerHTML = `<span class="color-dot ${topIsWhite ? "black" : "white"}"></span>`;
      }
      el.topEloPill?.classList.add("hidden");
      el.bottomEloPill?.classList.add("hidden");
    }

    const topPieces = topIsWhite ? cap.capturedByWhite : cap.capturedByBlack;
    const botPieces = topIsWhite ? cap.capturedByBlack : cap.capturedByWhite;
    const topAdv = topIsWhite ? cap.whiteAdv : -cap.whiteAdv;
    const botAdv = -topAdv;

    el.topCaptured.innerHTML =
      topPieces.join("") + (topAdv > 0 ? `<span class="mat-diff">+${topAdv}</span>` : "");
    el.bottomCaptured.innerHTML =
      botPieces.join("") + (botAdv > 0 ? `<span class="mat-diff">+${botAdv}</span>` : "");

    if (state.summary && !state.vsActive && !state.pvpActive) {
      const topAcc = topIsWhite ? state.summary.white.accuracy : state.summary.black.accuracy;
      const botAcc = topIsWhite ? state.summary.black.accuracy : state.summary.white.accuracy;
      el.topAccBadge.textContent = `${topAcc}%`;
      el.bottomAccBadge.textContent = `${botAcc}%`;
      el.topAccBadge.classList.remove("hidden");
      el.bottomAccBadge.classList.remove("hidden");
    } else {
      el.topAccBadge.classList.add("hidden");
      el.bottomAccBadge.classList.add("hidden");
    }

    renderPvpClocks();
  }

  // --- Interactive Board Move Handling ---
  function onSquareClick(sq) {
    // Left-clicking clears user right-click drawings (standard Chess.com / Lichess behavior)
    clearUserDrawings(true);

    // Premove click-to-click support during opponent's turn in VS Maç!
    if (canPremoveNow()) {
      const vp = getVirtualPremovePieces();
      if (state.premoveSelectedSq) {
        if (state.premoveSelectedSq === sq) {
          state.premoveSelectedSq = null;
          renderBoard();
          return;
        }
        if (isValidPremoveMove(vp, state.premoveSelectedSq, sq, state.vsUserColor)) {
          queuePremove(state.premoveSelectedSq, sq);
          renderBoard();
          return;
        }
      }
      if (isOwnPieceChar(vp[sq], state.vsUserColor)) {
        state.premoveSelectedSq = sq;
        renderBoard();
      } else {
        state.premoveSelectedSq = null;
        renderBoard();
      }
      return;
    }

    if (state.selectedSq) {
      if (state.selectedSq === sq) {
        state.selectedSq = null;
        renderBoard();
        return;
      }
      const legals = state.legalMoves[state.selectedSq] || [];
      if (legals.some((m) => m.to === sq)) {
        attemptBoardMove(state.selectedSq, sq);
        return;
      }
    }

    if (state.legalMoves[sq] && state.legalMoves[sq].length > 0) {
      state.selectedSq = sq;
      renderBoard();
    } else {
      state.selectedSq = null;
      renderBoard();
    }
  }

  function attemptBoardMove(fromSq, toSq) {
    // Drag-and-drop Premove during opponent's turn!
    if (canPremoveNow()) {
      state.premoveSelectedSq = null;
      if (queuePremove(fromSq, toSq)) {
        renderBoard();
      } else {
        renderBoard();
      }
      return;
    }

    const legals = (state.legalMoves[fromSq] || []).filter((m) => m.to === toSq);
    if (legals.length === 0) {
      state.selectedSq = null;
      renderBoard();
      return;
    }

    // Check if promotion choice is needed
    const promos = legals.filter((m) => m.promotion);
    if (promos.length > 1) {
      openPromotionModal(fromSq, toSq, promos);
      return;
    }

    executeBoardMove(legals[0].uci);
  }

  function openPromotionModal(fromSq, toSq, promos) {
    const { turn } = parseFenBoard(getActiveFen());
    el.promoChoices.innerHTML = "";
    for (const p of ["q", "r", "b", "n"]) {
      const match = promos.find((m) => m.promotion === p);
      if (!match) continue;
      const pieceKey = turn === "white" ? p.toUpperCase() : p;
      const btn = document.createElement("button");
      btn.className = "promo-choice";
      btn.innerHTML = window.CHESS_PIECES[pieceKey];
      btn.addEventListener("click", () => {
        el.promoModal.classList.add("hidden");
        executeBoardMove(match.uci);
      });
      el.promoChoices.appendChild(btn);
    }
    el.promoModal.classList.remove("hidden");
  }

  async function executeBoardMove(uci) {
    stopAutoplay();

    // Friend 1v1 VS Mode (ZERO Stockfish commentary / eval!)
    if (state.pvpActive) {
      handlePvpBoardMove(uci);
      return;
    }

    // Live VS Match Mode!
    if (state.vsActive) {
      handleVsPlayerMove(uci);
      return;
    }

    // Lichess Puzzle Mode with Coach!
    if (state.puzzleActive && state.puzzle) {
      handlePuzzleMove(uci);
      return;
    }

    // Interactive Opening Studio 2.0 (Practice with flexible alternatives + Free branching in Study/Explore!)
    if (isInOpeningStudio()) {
      if (state.activeLesson && state.lessonMode === "practice") {
        handleOpeningPracticeMove(uci);
      } else {
        handleOpeningStudioMove(uci);
      }
      return;
    }

    // If sitting in VS Lobby before choosing an opponent, guide user cleanly
    if (state.activeView === "vs" && !state.vsActive && !state.pvpActive) {
      state.selectedSq = null;
      renderBoard();
      showToast("Maç başlatmak için sağ panelden bir rakip seç veya Arkadaşla VS başlat!");
      return;
    }

    const fen = getActiveFen();
    const beforePieces = parseFenBoard(fen).pieces;
    state.selectedSq = null;

    try {
      const res = await fetch("/api/make-move", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fen, uci }),
      });
      const data = await res.json();
      if (!data.ok) {
        renderBoard();
        return;
      }

      playMoveReactionSound(data);
      state.legalMoves = data.legal_moves || {};

      const isCastleMove = (beforePieces[data.from] === "K" || beforePieces[data.from] === "k") && Math.abs(FILES.indexOf(data.from[0]) - FILES.indexOf(data.to[0])) === 2;
      const animSpec = {
        from: data.from,
        to: data.to,
        rook: isCastleMove ? getCastlingRookSquares(data, false) : null,
        isCapture: data.is_capture,
        capturedPiece: data.is_capture ? beforePieces[data.to] || null : null,
        isCheckmate: data.is_checkmate,
      };

      // Mode A: Building a game on the Input tab (no loaded game yet)
      if (state.moves.length === 0 && state.activeView === "analysis" && state.activeTab === "input") {
        state.draftMoves.push(data);
        state.draftFen = data.fen;
        syncDraftToTextarea();
        renderBoard(animSpec);
        return;
      }

      // Mode B: Stepping along main game line if user played the exact next game move!
      if (
        !state.exploring &&
        state.currentPly < state.moves.length &&
        state.moves[state.currentPly].uci === data.uci
      ) {
        goToPly(state.currentPly + 1, true);
        return;
      }

      // Mode C: Entering/continuing Exploration ("what-if") mode!
      if (!state.exploring) {
        state.exploring = true;
        state.exploreBasePly = state.currentPly;
        state.exploreStack = [];
      }
      state.exploreStack.push(data);
      updateExploreBanner();
      renderBoard(animSpec);
      requestLivePositionEval(data.fen);
    } catch {
      renderBoard();
    }
  }

  function syncDraftToTextarea() {
    const parts = [];
    for (let i = 0; i < state.draftMoves.length; i++) {
      const m = state.draftMoves[i];
      const txt = state.notation === "tr" ? m.tr_san : m.san;
      if (i % 2 === 0) {
        parts.push(`${Math.floor(i / 2) + 1}. ${txt}`);
      } else {
        parts.push(txt);
      }
    }
    el.movesInput.value = parts.join(" ");
  }

  async function requestLivePositionEval(fen) {
    const seq = ++state.exploreReqSeq;
    el.pvTitle.textContent = "Canlı Varyant Analizi (Stockfish)";
    el.pvDepth.textContent = "Hesaplanıyor…";
    try {
      const res = await fetch("/api/position", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fen,
          depth: Math.min(state.depth, 18),
          time_limit: 1.0,
          multipv: state.multipv,
        }),
      });
      const data = await res.json();
      if (!data.ok || seq !== state.exploreReqSeq || !state.exploring) return;
      state.exploreAnalysis = data.analysis;
      renderBoard();
      renderPvLines(data.analysis.pv_lines, data.analysis.depth, "Canlı Varyant Analizi (Stockfish)");
    } catch {
      // ignore
    }
  }

  function updateExploreBanner() {
    if (!state.exploring || state.exploreStack.length === 0) {
      el.exploreBanner.classList.add("hidden");
      return;
    }
    el.exploreBanner.classList.remove("hidden");
    el.exploreMovesText.textContent = state.exploreStack.map((m) => fmtMove(m)).join(" ");
  }

  function exitExploreMode() {
    if (!state.exploring) return;
    state.exploring = false;
    state.exploreStack = [];
    state.exploreAnalysis = null;
    state.selectedSq = null;
    updateExploreBanner();
    goToPly(state.exploreBasePly, true);
  }

  function undoExploreMove() {
    if (!state.exploring) return;
    state.exploreStack.pop();
    if (state.exploreStack.length === 0) {
      exitExploreMode();
      return;
    }
    updateExploreBanner();
    refreshLegalMoves();
    renderBoard();
    requestLivePositionEval(getActiveFen());
  }

  // --- Navigation ---
  function goToPly(ply, silent = false) {
    if (state.exploring) {
      state.exploring = false;
      state.exploreStack = [];
      state.exploreAnalysis = null;
      updateExploreBanner();
    }

    const prevPly = state.currentPly;
    const clamped = Math.max(0, Math.min(state.moves.length, ply));
    const changed = clamped !== prevPly;
    state.currentPly = clamped;
    state.selectedSq = null;
    state.hoverArrow = null;
    if (changed) clearUserDrawings(false);

    // Build smooth glide animation when stepping 1 ply forward or backward
    let animSpec = null;
    if (changed && clamped === prevPly + 1 && clamped > 0) {
      const m = state.moves[clamped - 1];
      const beforePieces = parseFenBoard(m.fen_before).pieces;
      animSpec = {
        from: m.from,
        to: m.to,
        rook: m.is_castling ? getCastlingRookSquares(m, false) : null,
        isCapture: m.is_capture,
        capturedPiece: m.is_capture ? beforePieces[m.to] || null : null,
        isCheckmate: m.is_checkmate,
      };
    } else if (changed && clamped === prevPly - 1 && prevPly > 0) {
      const m = state.moves[prevPly - 1];
      animSpec = {
        from: m.to,
        to: m.from,
        rook: m.is_castling ? getCastlingRookSquares(m, true) : null,
        isCapture: false,
        capturedPiece: null,
        isCheckmate: false,
      };
    }

    if (!silent && changed && clamped > 0) {
      const m = state.moves[clamped - 1];
      playMoveReactionSound(m);
      if (state.voiceCoachOn && m.classification) {
        speakMoveCoaching(m);
      }
    } else if (changed && clamped === 0) {
      stopSpeaking();
    }

    renderBoard(animSpec);
    renderCoachCard(changed);
    renderCurrentPv();
    renderEvalChart();
    highlightActiveMoveInTable(true);
    refreshLegalMoves();
  }

  function toggleAutoplay() {
    if (state.autoplayTimer) {
      stopAutoplay();
      return;
    }
    if (state.moves.length === 0) return;
    if (state.currentPly >= state.moves.length) {
      goToPly(0, true);
    }
    el.btnPlay.innerHTML = PAUSE_SVG;
    state.autoplayTimer = setInterval(() => {
      if (state.currentPly >= state.moves.length) {
        stopAutoplay();
        return;
      }
      goToPly(state.currentPly + 1);
    }, 900);
  }

  function stopAutoplay() {
    if (state.autoplayTimer) {
      clearInterval(state.autoplayTimer);
      state.autoplayTimer = null;
      el.btnPlay.innerHTML = PLAY_SVG;
    }
  }

  // --- Rendering Coach Card & PV Lines ---
  function renderCoachCard(animatePop = false) {
    if (animatePop && el.coachCard) {
      el.coachCard.classList.remove("pop");
      void el.coachCard.offsetWidth;
      el.coachCard.classList.add("pop");
    }
    if (state.moves.length === 0) {
      el.coachEmpty.classList.remove("hidden");
      el.coachContent.classList.add("hidden");
      return;
    }

    el.coachEmpty.classList.add("hidden");
    el.coachContent.classList.remove("hidden");

    if (state.currentPly === 0) {
      const ev0 = state.evalsByPly[0];
      el.coachBadge.textContent = "♟";
      el.coachBadge.style.background = "#94a3b8";
      el.coachTitle.textContent = "Başlangıç Konumu";
      el.coachSub.textContent = state.opening ? `${state.opening.eco} · ${state.opening.name}` : "Analize hazır";
      el.coachEval.textContent = ev0 ? ev0.display : "0.00";
      el.coachTactics.classList.add("hidden");
      el.coachTactics.innerHTML = "";
      el.coachSpeakBtn.classList.add("hidden");
      el.coachComment.textContent = "İleri tuşuna (→) basarak veya listeden bir hamle seçerek maçı inceleyebilirsiniz.";
      el.coachBestRow.classList.add("hidden");
      return;
    }

    const m = state.moves[state.currentPly - 1];
    const sideLabel = m.color === "white" ? `${m.move_number}.` : `${m.move_number}...`;
    el.coachTitle.textContent = `${sideLabel} ${fmtMove(m)}`;

    if (!m.classification) {
      el.coachBadge.textContent = "…";
      el.coachBadge.style.background = "#64748b";
      el.coachSub.textContent = "Analiz bekleniyor";
      el.coachEval.textContent = "—";
      el.coachTactics.classList.add("hidden");
      el.coachTactics.innerHTML = "";
      el.coachSpeakBtn.classList.add("hidden");
      el.coachComment.textContent = "Bu hamle henüz Stockfish tarafından analiz edilmedi.";
      el.coachBestRow.classList.add("hidden");
      return;
    }

    el.coachBadge.textContent = m.class_symbol || "★";
    el.coachBadge.style.background = m.class_color || "#22c55e";
    el.coachSub.textContent = `${m.class_label} · Doğruluk %${m.accuracy} · Kayıp ${m.cp_loss} cp`;
    el.coachEval.textContent = m.eval_after ? m.eval_after.display : "—";
    el.coachSpeakBtn.classList.remove("hidden");
    el.coachComment.textContent = fmtCommentText(m.comment || "");

    // Sync top Illustrated Coach Speech Bubble in 100% natural, non-repetitive Turkish!
    const bubbleLine = (m.comment || "").trim();
    setStageCoachMessage(bubbleLine, {
      tag: `${sideLabel} ${fmtMove(m)} · ${m.class_label}`,
      tagColor: m.class_color,
      speak: false,
    });

    // Pop expressive King emote on key moves during Analysis review (without repeating on re-render)
    const emoteKey = `ana_${m.ply}_${m.uci}_${m.classification}`;
    if (emoteKey !== lastAnalysisEmoteKey && !state.exploring) {
      lastAnalysisEmoteKey = emoteKey;
      if (m.is_checkmate || ["brilliant", "great", "blunder", "miss", "mistake"].includes(m.classification)) {
        triggerMoveReactionEmote(m, { isPlayerMove: !m.is_checkmate || m.color === "white" });
      }
    }

    // Render tactical motif chips
    const tactics = m.tactics || [];
    if (tactics.length > 0) {
      el.coachTactics.classList.remove("hidden");
      el.coachTactics.innerHTML = tactics
        .map((t) => {
          const tone = ["hanging", "allowed_mate", "missed_mate"].includes(t.id)
            ? "warn"
            : ["fork", "double_check", "discovered_check", "back_rank", "checkmate"].includes(t.id)
            ? "gold"
            : "";
          return `<span class="tactic-pill ${tone}">${t.icon || "⚡"} ${t.label}</span>`;
        })
        .join("");
    } else {
      el.coachTactics.classList.add("hidden");
      el.coachTactics.innerHTML = "";
    }

    if (m.best_uci && m.best_uci !== m.uci && ["good", "inaccuracy", "mistake", "miss", "blunder"].includes(m.classification)) {
      el.coachBestRow.classList.remove("hidden");
      el.playBestMoveBtn.textContent = fmtBestMove(m);
      el.playBestMoveBtn.onclick = () => {
        // Jump to position before this move and play Stockfish's best move in exploration mode!
        const prevPly = m.ply - 1;
        state.exploring = true;
        state.exploreBasePly = m.ply;
        state.exploreStack = [];
        state.currentPly = prevPly;
        executeBoardMove(m.best_uci);
      };
    } else {
      el.coachBestRow.classList.add("hidden");
    }
  }

  function renderCurrentPv() {
    if (state.exploring && state.exploreAnalysis) {
      renderPvLines(state.exploreAnalysis.pv_lines, state.exploreAnalysis.depth, "Canlı Varyant Analizi (Stockfish)");
      return;
    }
    const ev = state.evalsByPly[state.currentPly];
    if (!ev || !ev.pv_lines || ev.pv_lines.length === 0) {
      el.pvTitle.textContent = "Stockfish Devam Yolları";
      el.pvDepth.textContent = "";
      el.pvList.innerHTML = `<div class="pv-empty">Bu konum için motor çizgisi yok.</div>`;
      return;
    }
    renderPvLines(ev.pv_lines, ev.depth, "Bu Konumdaki En İyi Devam Yolları");
  }

  function renderPvLines(lines, depth, title) {
    el.pvTitle.textContent = title;
    el.pvDepth.textContent = depth ? `d${depth}` : "";
    if (!lines || lines.length === 0) {
      el.pvList.innerHTML = `<div class="pv-empty">Devam yolu bulunamadı (oyun sonu).</div>`;
      return;
    }

    el.pvList.innerHTML = "";
    for (const line of lines) {
      const row = document.createElement("div");
      row.className = "pv-row";
      const isPos = (line.win_pct ?? 50) >= 50;
      const moveNames = state.notation === "tr" ? line.tr_san : line.san;

      row.innerHTML = `
        <span class="pv-score ${isPos ? "pos" : "neg"}">${line.display}</span>
        <span class="pv-moves">${(moveNames || []).join(" ")}</span>
      `;

      row.addEventListener("mouseenter", () => {
        if (line.first_from && line.first_to) {
          state.hoverArrow = { from: line.first_from, to: line.first_to };
          renderArrows();
        }
      });
      row.addEventListener("mouseleave", () => {
        state.hoverArrow = null;
        renderArrows();
      });
      row.addEventListener("click", () => {
        if (line.first_uci) {
          executeBoardMove(line.first_uci);
        }
      });

      el.pvList.appendChild(row);
    }
  }

  // --- Evaluation Chart (Interactive SVG) ---
  function renderEvalChart() {
    const total = state.moves.length;
    const W = 420;
    const H = 96;
    if (total === 0) {
      el.evalChart.innerHTML = `
        <line x1="0" y1="${H / 2}" x2="${W}" y2="${H / 2}" stroke="rgba(255,255,255,0.14)" stroke-dasharray="4 4" />
      `;
      return;
    }

    const points = [];
    for (let ply = 0; ply <= total; ply++) {
      const ev = state.evalsByPly[ply];
      if (!ev) continue;
      const x = (ply / Math.max(1, total)) * W;
      const win = ev.win_pct ?? 50;
      const y = H - (win / 100) * H;
      points.push({ ply, x, y, ev });
    }

    if (points.length === 0) {
      el.evalChart.innerHTML = "";
      return;
    }

    const lastPt = points[points.length - 1];
    const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
    const areaWhite = `${linePath} L${lastPt.x.toFixed(1)},${H} L0,${H} Z`;
    const curX = (state.currentPly / Math.max(1, total)) * W;

    let markers = "";
    for (const p of points) {
      if (p.ply === 0) continue;
      const mv = state.moves[p.ply - 1];
      if (!mv || !mv.classification) continue;
      if (["blunder", "mistake", "brilliant", "great"].includes(mv.classification)) {
        const r = mv.classification === "blunder" || mv.classification === "brilliant" ? 3.8 : 2.8;
        markers += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r}" fill="${mv.class_color}" stroke="#0e1117" stroke-width="1" />`;
      }
    }

    el.evalChart.innerHTML = `
      <rect x="0" y="0" width="${W}" height="${H}" fill="#1b202b" />
      <path d="${areaWhite}" fill="rgba(241, 245, 249, 0.85)" />
      <line x1="0" y1="${H / 2}" x2="${W}" y2="${H / 2}" stroke="rgba(100,116,139,0.55)" stroke-width="1" stroke-dasharray="3 3" />
      <path d="${linePath}" fill="none" stroke="#22c55e" stroke-width="1.6" />
      ${markers}
      <line x1="${curX.toFixed(1)}" y1="0" x2="${curX.toFixed(1)}" y2="${H}" stroke="#38bdf8" stroke-width="2" />
    `;
  }

  function bindChartInteraction() {
    const getPlyFromEvent = (ev) => {
      if (state.moves.length === 0) return 0;
      const rect = el.evalChartWrap.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width));
      return Math.round(ratio * state.moves.length);
    };

    el.evalChartWrap.addEventListener("mousemove", (ev) => {
      const ply = getPlyFromEvent(ev);
      const e = state.evalsByPly[ply];
      if (!e) {
        el.chartHoverVal.textContent = "";
        return;
      }
      if (ply === 0) {
        el.chartHoverVal.textContent = `Başlangıç (${e.display})`;
      } else {
        const m = state.moves[ply - 1];
        const side = m.color === "white" ? `${m.move_number}.` : `${m.move_number}...`;
        el.chartHoverVal.textContent = `${side} ${fmtMove(m)} (${e.display})`;
      }
    });

    el.evalChartWrap.addEventListener("mouseleave", () => {
      el.chartHoverVal.textContent = "";
    });

    el.evalChartWrap.addEventListener("click", (ev) => {
      const ply = getPlyFromEvent(ev);
      goToPly(ply);
    });
  }

  // --- Move List Table ---
  function moveMatchesFilter(m) {
    if (!m) return false;
    if (state.filter === "all") return true;
    if (state.filter === "errors") return ["inaccuracy", "mistake", "miss", "blunder"].includes(m.classification);
    if (state.filter === "critical") return ["brilliant", "great", "mistake", "miss", "blunder"].includes(m.classification);
    return true;
  }

  function renderMoveTable(scrollToActive = false) {
    if (state.moves.length === 0) {
      el.movesTableWrap.innerHTML = `<div class="moves-empty">Henüz maç yüklenmedi.</div>`;
      return;
    }

    const frag = document.createDocumentFragment();
    let shownAny = false;

    // Pair moves by move_number + color cleanly (handles custom FEN starting on Black's turn!)
    let i = 0;
    while (i < state.moves.length) {
      const first = state.moves[i];
      let wMove = null;
      let bMove = null;
      const num = first.move_number;
      if (first.color === "white") {
        wMove = first;
        if (i + 1 < state.moves.length && state.moves[i + 1].color === "black") {
          bMove = state.moves[i + 1];
          i += 2;
        } else {
          i += 1;
        }
      } else {
        bMove = first;
        i += 1;
      }

      if (state.filter !== "all" && !moveMatchesFilter(wMove) && !moveMatchesFilter(bMove)) {
        continue;
      }

      shownAny = true;
      const row = document.createElement("div");
      row.className = "move-pair-row";

      const numEl = document.createElement("div");
      numEl.className = "move-num";
      numEl.textContent = `${num}.`;
      row.appendChild(numEl);

      row.appendChild(buildMoveCell(wMove));
      row.appendChild(buildMoveCell(bMove));
      frag.appendChild(row);
    }

    el.movesTableWrap.innerHTML = "";
    if (!shownAny) {
      el.movesTableWrap.innerHTML = `<div class="moves-empty">Bu filtreye uyan hamle bulunamadı.</div>`;
    } else {
      el.movesTableWrap.appendChild(frag);
    }
    highlightActiveMoveInTable(scrollToActive);
  }

  function buildMoveCell(m) {
    if (!m) {
      const empty = document.createElement("div");
      return empty;
    }
    const btn = document.createElement("button");
    btn.className = "move-cell";
    btn.dataset.ply = m.ply;
    if (m.ply === state.currentPly) btn.classList.add("active");

    const badgeHtml = m.classification
      ? `<span class="mini-badge" style="background:${m.class_color}" title="${m.class_label}">${m.class_symbol}</span>`
      : "";
    const evalHtml = m.eval_after ? `<span class="move-eval-mini">${m.eval_after.display}</span>` : "";

    btn.innerHTML = `
      <span class="move-cell-left">${badgeHtml}<span>${fmtMove(m)}</span></span>
      ${evalHtml}
    `;
    btn.addEventListener("click", () => goToPly(m.ply));
    return btn;
  }

  function highlightActiveMoveInTable(shouldScroll = false) {
    const cells = el.movesTableWrap.querySelectorAll(".move-cell");
    cells.forEach((c) => {
      const isAct = parseInt(c.dataset.ply, 10) === state.currentPly;
      c.classList.toggle("active", isAct);
      if (isAct && shouldScroll) {
        c.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }
    });
  }

  // --- Summary Tab (Transparent Chess.com-Style Oyun İncelemesi Scorecard) ---
  let grExpanded = false;

  function parseHeaderElo(val) {
    const n = parseInt(String(val || "").replace(/[^\d]/g, ""), 10);
    return !Number.isNaN(n) && n >= 100 && n <= 3500 ? n : null;
  }

  function estimateGameRating(sideStats, { isWinner, isLoser, myElo, oppElo, totalMoves } = {}) {
    const acc = Math.max(0, Math.min(100, Number(sideStats?.accuracy ?? 50)));
    const acpl = Math.max(0, Number(sideStats?.acpl ?? 75));
    const counts = sideStats?.counts || {};
    const blunders = counts.blunder || 0;
    const mistakes = counts.mistake || 0;
    const misses = counts.miss || 0;
    const greats = (counts.brilliant || 0) + (counts.great || 0);
    const moves = Math.max(1, Number(sideStats?.moves ?? totalMoves ?? 15));
    // Short-game dampening: avoids inflating 4-move blowouts to 2500 Elo
    const lenFactor = Math.min(1.0, Math.max(0.45, moves / 12));

    let elo;
    if (myElo || oppElo) {
      // Elo-anchored calibration (Chess.com style): uses real player ratings from PGN headers
      const anchor = myElo && oppElo ? 0.45 * myElo + 0.55 * oppElo : (myElo || oppElo);
      const expectedAcc = Math.max(
        48,
        Math.min(
          92,
          47 + Math.min(2800, anchor) * 0.0185 - Math.pow(Math.max(0, anchor - 1000) / 1000, 1.5) * 2.5
        )
      );
      let delta = (acc - expectedAcc) * 24 * lenFactor;
      delta += Math.min(120, greats * 35);
      delta -= Math.min(420, blunders * 80 + mistakes * 25 + misses * 30);
      if (isWinner) delta += 70 * lenFactor;
      else if (isLoser) delta -= 60 * lenFactor;
      delta = Math.max(-650, Math.min(750, delta));
      elo = anchor + delta;
    } else {
      // Conservative standalone curve when no PGN Elo headers exist (~1500-1700 for ~88% club game!)
      let base = 250 + Math.pow(acc / 100, 3.15) * 2150;
      if (acpl < 22) base += (22 - acpl) * 5;
      else if (acpl > 65) base -= Math.min(220, (acpl - 65) * 1.4);
      base += Math.min(110, greats * 30);
      base -= Math.min(400, blunders * 85 + mistakes * 25 + misses * 25);
      if (isWinner) base += 55;
      else if (isLoser) base -= 50;
      // Gently dampen extreme standalone estimates on very short games
      elo = 1150 + (base - 1150) * Math.min(1.0, 0.52 + moves / 22);
    }

    elo = Math.max(200, Math.min(3000, elo));
    return Math.round(elo / 50) * 50;
  }

  function buildReviewVerdict(s) {
    const wAcc = Number(s.white.accuracy || 0);
    const bAcc = Number(s.black.accuracy || 0);
    const wBl = s.white.counts?.blunder || 0;
    const bBl = s.black.counts?.blunder || 0;
    const wBr = (s.white.counts?.brilliant || 0) + (s.white.counts?.great || 0);
    const bBr = (s.black.counts?.brilliant || 0) + (s.black.counts?.great || 0);
    const res = state.headers?.Result || "*";

    if (Math.max(wAcc, bAcc) >= 92 && wBl + bBl === 0) {
      return "Usta seviyesinde tertemiz bir maç! İki taraf da çok yüksek doğrulukla oynadı.";
    }
    if (wBr + bBr >= 2) {
      const hero = wBr >= bBr ? s.white.name : s.black.name;
      return `Harika! ${hero} kritik taktik fırsatları çok keskin gördü.`;
    }
    if (res === "1-0" && bBl > 0) {
      return `${s.white.name} %${wAcc.toFixed(1)} doğrulukla fırsatları iyi değerlendirdi; Siyah'ın hataları maçı belirledi.`;
    }
    if (res === "0-1" && wBl > 0) {
      return `${s.black.name} %${bAcc.toFixed(1)} doğrulukla keskin cezalandırdı; Beyaz'ın hataları dönüm noktası oldu.`;
    }
    if (wAcc - bAcc >= 10) {
      return `${s.white.name} maç genelinde belirgin üstünlük kurdu (%${wAcc.toFixed(1)} vs %${bAcc.toFixed(1)}).`;
    }
    if (bAcc - wAcc >= 10) {
      return `${s.black.name} çok daha isabetli hamleler buldu (%${bAcc.toFixed(1)} vs %${wAcc.toFixed(1)}).`;
    }
    return `Dengeli ve çekişmeli bir maç! Tüm hamleleri adım adım inceleyip gelişim noktalarına bakalım.`;
  }

  function renderSummaryEvalChart() {
    if (!el.summaryEvalChart) return;
    const n = state.moves.length;
    const W = 420;
    const H = 74;
    const midY = H / 2;

    if (n === 0) {
      el.summaryEvalChart.innerHTML = `<line x1="0" y1="${midY}" x2="${W}" y2="${midY}" stroke="rgba(255,255,255,0.22)" stroke-dasharray="3 3" />`;
      return;
    }

    const pts = [];
    for (let ply = 0; ply <= n; ply++) {
      const ev = state.evalsByPly[ply];
      const pct = ev ? (ev.bar_pct ?? ev.win_pct ?? 50) : 50;
      const x = (ply / Math.max(1, n)) * W;
      const y = H - (pct / 100) * H;
      pts.push({ ply, x, y });
    }

    const lineD = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
    const whiteAreaD = `${lineD} L${W},${H} L0,${H} Z`;
    const blackAreaD = `M0,0 L${W},0 L${W},${pts[pts.length - 1].y.toFixed(1)} ${pts
      .slice()
      .reverse()
      .map((p) => `L${p.x.toFixed(1)},${p.y.toFixed(1)}`)
      .join(" ")} Z`;

    let dots = "";
    for (let i = 0; i < state.moves.length; i++) {
      const m = state.moves[i];
      if (!m || !["brilliant", "great", "mistake", "miss", "blunder"].includes(m.classification)) continue;
      const pt = pts[i + 1];
      if (!pt) continue;
      dots += `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="3.4" fill="${m.class_color}" stroke="rgba(8,11,18,0.85)" stroke-width="1.2" />`;
    }

    el.summaryEvalChart.innerHTML = `
      <path d="${blackAreaD}" fill="rgba(8, 12, 22, 0.42)" />
      <path d="${whiteAreaD}" fill="rgba(248, 250, 252, 0.84)" />
      <line x1="0" y1="${midY}" x2="${W}" y2="${midY}" stroke="rgba(255,255,255,0.26)" stroke-width="1" stroke-dasharray="3 3" />
      <path d="${lineD}" fill="none" stroke="rgba(224, 164, 88, 0.85)" stroke-width="1.6" />
      ${dots}
    `;
  }

  function renderSummary() {
    if (!state.summary) {
      el.summaryEmpty.classList.remove("hidden");
      el.summaryContent.classList.add("hidden");
      return;
    }

    const s = state.summary;
    el.summaryEmpty.classList.add("hidden");
    el.summaryContent.classList.remove("hidden");

    el.summaryElapsed.textContent = `${s.elapsed_seconds} sn`;
    el.summaryNameWhite.textContent = s.white.name;
    el.summaryNameBlack.textContent = s.black.name;

    const wAccNum = Number(s.white.accuracy || 0);
    const bAccNum = Number(s.black.accuracy || 0);
    el.summaryAccWhite.textContent = wAccNum.toFixed(1);
    el.summaryAccBlack.textContent = bAccNum.toFixed(1);
    el.summaryAcplWhite.textContent = `${s.white.acpl} cp · ${s.white.moves || 0} hm`;
    el.summaryAcplBlack.textContent = `${s.black.acpl} cp · ${s.black.moves || 0} hm`;

    el.miniAccW.textContent = `${wAccNum.toFixed(1)}%`;
    el.miniAccB.textContent = `${bAccNum.toFixed(1)}%`;

    // Coach avatar & verdict + white/black piece emblem tiles
    const coach = getCurrentCoach();
    if (el.grCoachAv && coach) el.grCoachAv.innerHTML = coach.avatar;
    if (el.grCoachVerdict) el.grCoachVerdict.textContent = buildReviewVerdict(s);
    if (el.grWhiteTile && window.CHESS_PIECES?.P) el.grWhiteTile.innerHTML = window.CHESS_PIECES.P;
    if (el.grBlackTile && window.CHESS_PIECES?.p) el.grBlackTile.innerHTML = window.CHESS_PIECES.p;

    // Estimated Game Performance Rating (Oyun Puanı — anchored to PGN Elo when available!)
    const resStr = state.headers?.Result || "*";
    const wHdrElo = parseHeaderElo(state.headers?.WhiteElo);
    const bHdrElo = parseHeaderElo(state.headers?.BlackElo);
    const wPerf = estimateGameRating(s.white, {
      isWinner: resStr === "1-0",
      isLoser: resStr === "0-1",
      myElo: wHdrElo,
      oppElo: bHdrElo,
      totalMoves: s.white.moves,
    });
    const bPerf = estimateGameRating(s.black, {
      isWinner: resStr === "0-1",
      isLoser: resStr === "1-0",
      myElo: bHdrElo,
      oppElo: wHdrElo,
      totalMoves: s.black.moves,
    });
    if (el.summaryPerfWhite) el.summaryPerfWhite.textContent = String(wPerf);
    if (el.summaryPerfBlack) el.summaryPerfBlack.textContent = String(bPerf);

    renderSummaryEvalChart();

    // Symmetrical 4-Column Chess.com-style Move Quality Breakdown
    el.breakdownTable.innerHTML = "";
    for (const cls of CLASS_ORDER) {
      const wCnt = s.white.counts[cls.key] || 0;
      const bCnt = s.black.counts[cls.key] || 0;
      const alwaysShow = cls.primary || (cls.key === "brilliant" && (wCnt > 0 || bCnt > 0));
      if (!grExpanded && !alwaysShow) continue;

      const row = document.createElement("div");
      row.className = "gr-bd-row";
      row.innerHTML = `
        <span class="gr-bd-label">${cls.label}</span>
        <button type="button" class="gr-bd-num ${wCnt === 0 ? "zero" : ""}" data-side="white" data-cls="${cls.key}" style="color:${wCnt ? cls.color : "var(--text-muted)"}">${wCnt}</button>
        <span class="gr-bd-icon" style="background:${cls.color}" title="${cls.label}">${cls.symbol}</span>
        <button type="button" class="gr-bd-num ${bCnt === 0 ? "zero" : ""}" data-side="black" data-cls="${cls.key}" style="color:${bCnt ? cls.color : "var(--text-muted)"}">${bCnt}</button>
      `;
      row.querySelectorAll(".gr-bd-num:not(.zero)").forEach((btn) => {
        btn.title = `${btn.dataset.side === "white" ? s.white.name : s.black.name} — ilk ${cls.label} hamlesine git`;
        btn.addEventListener("click", () => {
          const hit = state.moves.find(
            (m) => m && m.color === btn.dataset.side && m.classification === btn.dataset.cls
          );
          if (hit) {
            switchTab("analysis");
            goToPly(hit.ply);
          }
        });
      });
      el.breakdownTable.appendChild(row);
    }

    el.grExpandBtn?.classList.toggle("expanded", grExpanded);
    el.grAcplStrip?.classList.toggle("hidden", !grExpanded);

    // Key moments
    el.momentsList.innerHTML = "";
    if (!s.key_moments || s.key_moments.length === 0) {
      el.momentsList.innerHTML = `<div class="pv-empty">Büyük hata veya kritik taktik dönüm noktası yok — oldukça temiz bir maç!</div>`;
    } else {
      for (const km of s.key_moments) {
        const item = document.createElement("button");
        item.className = "moment-item";
        const side = km.color === "white" ? `${km.move_number}.` : `${km.move_number}...`;
        item.innerHTML = `
          <span class="mini-badge" style="background:${km.class_color}; margin-top:2px;">${km.class_symbol}</span>
          <div class="moment-text">
            <strong>${side} ${fmtMove(km)} — ${km.class_label}</strong>
            <span>${fmtCommentText(km.comment)}</span>
          </div>
        `;
        item.addEventListener("click", () => {
          switchTab("analysis");
          goToPly(km.ply);
        });
        el.momentsList.appendChild(item);
      }
    }
  }

  // --- Navigation (Left Rail Views + Analysis Sub-tabs) ---
  function updateHeaderTitle() {
    if (!el.headerModeTitle) return;
    if (state.pvpActive) {
      const tag = state.pvpMode === "room" && state.pvpRoomCode ? `Oda ${state.pvpRoomCode}` : "1v1";
      el.headerModeTitle.textContent = `Arkadaşla VS · ${state.pvpWhiteName} vs ${state.pvpBlackName} (${tag})`;
      return;
    }
    if (state.vsActive && state.vsOpponent) {
      el.headerModeTitle.textContent = `VS Maç · ${state.vsOpponent.name} (${state.vsOpponent.elo} Elo)`;
      return;
    }
    if (state.puzzleActive && state.puzzle) {
      el.headerModeTitle.textContent = `Bulmaca · #${state.puzzle.id} (${state.puzzle.rating} Elo)`;
      return;
    }
    if (state.openingFreeMode && !state.activeLesson) {
      const liveOp = state.openingExplorerData?.position_opening;
      el.headerModeTitle.textContent = liveOp ? `Açılış Gezgini · ${liveOp.name}` : "Serbest Açılış Gezgini";
      return;
    }
    if (state.activeLesson) {
      const v = getActiveLessonVariation();
      const vSuffix = v && !v.is_main ? ` · ${v.name}` : "";
      el.headerModeTitle.textContent = `Açılış · ${state.activeLesson.name}${vSuffix}`;
      return;
    }
    const labels = {
      vs: "VS Arena",
      analysis: "Maç Analizi",
      puzzles: "Lichess Bulmacaları",
      openings: "Açılış Akademisi",
      history: "Maç Geçmişi",
    };
    el.headerModeTitle.textContent = labels[state.activeView] || "Satranç Stüdyosu";
  }

  function exitVsToLobby() {
    state.vsMatchSeq++;
    state.vsActive = false;
    state.vsThinking = false;
    state.vsHintArrow = null;
    state.vsOptimisticMove = null;
    state.premoveQueue = [];
    state.premoveSelectedSq = null;
    clearUserDrawings(false);
    el.vsStatusText?.classList.remove("thinking");
    el.vsRetryBanner?.classList.add("hidden");
    el.vsMatchView.classList.add("hidden");
    el.vsLobby.classList.remove("hidden");
    if (state.moves.length === 0) {
      state.headers = { White: "Beyaz", Black: "Siyah", Event: "Satranç Stüdyosu", Result: "*" };
      state.flipped = false;
    }
    const coach = getCurrentCoach();
    if (coach) {
      setStageCoachMessage(coach.greeting, { tag: coach.role });
    }
  }

  function switchView(viewName) {
    if (viewName !== "openings" && isInOpeningStudio()) {
      closeOpeningStudioUI();
    }
    if (viewName !== "vs" && state.vsActive) {
      exitVsToLobby();
    }
    if (viewName !== "vs" && state.pvpActive) {
      exitPvpToLobby({ silent: true });
    }
    if (viewName !== "puzzles" && state.puzzleActive) {
      state.puzzleSeq++;
      state.puzzleActive = false;
      state.puzzleBusy = false;
      state.puzzleHintArrow = null;
      state.puzzleHighlightSq = null;
    }
    state.activeView = viewName;
    if (!state.sidePanelOpen) {
      setSidePanelOpen(true);
    }
    document.querySelectorAll(".rail-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.view === viewName);
    });
    document.querySelectorAll(".view-pane").forEach((p) => {
      p.classList.toggle("active", p.id === `view-${viewName}`);
    });
    if (viewName === "puzzles") {
      enterPuzzlesMode();
      return;
    }
    updateHeaderTitle();
    renderBoard();
    refreshLegalMoves();
  }

  function switchTab(tabName) {
    if (["vs", "puzzles", "openings", "history"].includes(tabName)) {
      switchView(tabName);
      return;
    }
    if (state.activeView !== "analysis") {
      switchView("analysis");
    }
    state.activeTab = tabName;
    document.querySelectorAll(".subtab-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.subtab === tabName);
    });
    document.querySelectorAll("#view-analysis .tab-pane").forEach((p) => {
      p.classList.toggle("active", p.id === `tab-${tabName}`);
    });
    updateHeaderTitle();
    renderBoard();
    refreshLegalMoves();
  }

  // --- Preview Game Without Analysis ---
  async function previewMoves() {
    hideInputError();
    const raw = el.movesInput.value.trim();
    const fen = el.fenInput.value.trim();
    if (!raw) {
      showInputError("Lütfen hamle veya PGN girin.");
      return;
    }

    try {
      const res = await fetch("/api/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ moves: raw, fen: fen || null }),
      });
      const data = await res.json();
      if (!data.ok) {
        showInputError(data.error || "Hamleler okunamadı.");
        return;
      }

      loadGameMeta(data.game);
      switchTab("analysis");
      goToPly(data.game.total_plies, true);
      showToast(`${data.game.total_plies} yarım hamle tahtaya yüklendi.`);
    } catch (err) {
      showInputError(`Sunucuya erişilemedi: ${err.message}`);
    }
  }

  function loadGameMeta(meta) {
    state.headers = meta.headers || { White: "Beyaz", Black: "Siyah" };
    state.startFen = meta.start_fen || START_FEN;
    state.opening = meta.opening || null;
    state.moves = meta.moves || [];
    state.evalsByPly = {};
    state.summary = null;
    state.exploring = false;
    state.exploreStack = [];
    state.exploreAnalysis = null;
    updateExploreBanner();

    if (state.opening) {
      el.openingChip.textContent = `${state.opening.eco} · ${state.opening.name}`;
    } else {
      el.openingChip.textContent = meta.start_fen === START_FEN ? "Standart Açılış" : "Özel FEN Konumu";
    }
    el.miniAccW.textContent = "—";
    el.miniAccB.textContent = "—";
    renderMoveTable();
    renderEvalChart();
    renderSummary();
  }

  // --- Full Streaming Stockfish Analysis ---
  async function startAnalysis() {
    hideInputError();
    const raw = el.movesInput.value.trim();
    const fen = el.fenInput.value.trim();
    if (!raw) {
      showInputError("Lütfen analiz etmek istediğiniz hamleleri girin veya tahtada oynayın.");
      return;
    }

    if (state.analyzing) {
      await cancelAnalysis();
    }

    const jobId = Math.random().toString(36).slice(2, 12);
    state.analyzing = true;
    state.currentJobId = jobId;
    state.abortController = new AbortController();

    el.analyzeBtn.disabled = true;
    el.progressBanner.classList.remove("hidden");
    el.progressText.textContent = "Stockfish 19 başlatılıyor…";
    el.progressFill.style.width = "3%";
    switchTab("analysis");

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: state.abortController.signal,
        body: JSON.stringify({
          moves: raw,
          fen: fen || null,
          source: state.currentSource || "manual",
          save_history: true,
          depth: state.depth,
          time_per_move: state.timePerMove,
          threads: state.threads,
          hash_mb: 256,
          multipv: state.multipv,
          job_id: jobId,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `HTTP ${res.status}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let nlIdx;
        while ((nlIdx = buffer.indexOf("\n")) !== -1) {
          const line = buffer.slice(0, nlIdx).trim();
          buffer = buffer.slice(nlIdx + 1);
          if (!line) continue;
          handleStreamEvent(JSON.parse(line));
        }
      }
    } catch (err) {
      if (err.name !== "AbortError") {
        showInputError(err.message || "Analiz sırasında hata oluştu.");
        switchTab("input");
      }
    } finally {
      state.analyzing = false;
      state.currentJobId = null;
      el.analyzeBtn.disabled = false;
      el.progressBanner.classList.add("hidden");
    }
  }

  function handleStreamEvent(evt) {
    const { event, data } = evt;

    if (event === "meta") {
      loadGameMeta(data);
      // Auto-switch to Turkish notation if user wrote Turkish moves!
      if (data.turkish_detected && state.notation !== "tr") {
        setNotation("tr");
      }
      goToPly(0, true);
      el.progressText.textContent = `Analiz ediliyor: 0 / ${data.total_plies} hamle (Derinlik ${data.settings.depth})`;
    } else if (event === "position_eval") {
      state.evalsByPly[0] = data.eval;
      if (state.currentPly === 0) {
        renderBoard();
        renderCoachCard();
        renderCurrentPv();
      }
      renderEvalChart();
    } else if (event === "move_analyzed") {
      const idx = data.ply - 1;
      state.moves[idx] = data.move;
      state.evalsByPly[data.ply] = {
        ...data.move.eval_after,
        best_uci: data.move.eval_after.pv_lines?.[0]?.first_uci || null,
        best_san: data.move.eval_after.pv_lines?.[0]?.first_san || null,
        best_tr_san: data.move.eval_after.pv_lines?.[0]?.first_tr_san || null,
        best_from: data.move.eval_after.pv_lines?.[0]?.first_from || null,
        best_to: data.move.eval_after.pv_lines?.[0]?.first_to || null,
      };

      const pct = Math.round((data.ply / Math.max(1, data.total_plies)) * 100);
      el.progressFill.style.width = `${pct}%`;
      el.progressText.textContent = `Analiz ediliyor: ${data.ply} / ${data.total_plies} hamle (%${pct})`;

      renderMoveTable();
      renderEvalChart();
      if (state.currentPly === data.ply || state.currentPly === 0) {
        if (state.currentPly === 0 && data.ply === 1) {
          goToPly(1, true);
        } else {
          renderBoard();
          renderCoachCard();
          renderCurrentPv();
        }
      }
    } else if (event === "complete") {
      state.summary = data;
      renderSummary();
      renderPlayerBars();
      renderCoachCard();
      renderCurrentPv();
      loadHistoryList();
      // Auto-open the transparent Oyun İncelemesi scorecard right when Stockfish finishes!
      switchTab("summary");
      showToast(`Oyun İncelemesi hazır! (${data.elapsed_seconds} sn)`);
    } else if (event === "cancelled") {
      showToast("Analiz durduruldu.");
    } else if (event === "error") {
      showInputError(data.message || "Motor hatası.");
    }
  }

  async function cancelAnalysis() {
    if (!state.currentJobId) return;
    const jid = state.currentJobId;
    try {
      await fetch("/api/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ job_id: jid }),
      });
    } catch {
      // ignore
    }
    if (state.abortController) {
      state.abortController.abort();
    }
  }

  function showInputError(msg) {
    el.inputError.textContent = msg;
    el.inputError.classList.remove("hidden");
  }

  function hideInputError() {
    el.inputError.classList.add("hidden");
  }

  function setNotation(lang) {
    state.notation = lang;
    $("notationEn").classList.toggle("active", lang === "en");
    $("notationTr").classList.toggle("active", lang === "tr");
    renderMoveTable();
    renderCoachCard();
    renderCurrentPv();
    renderSummary();
    renderOpeningsList();
    if (isInOpeningStudio()) {
      renderLessonSteps();
      renderOpeningBranchBanner();
      renderOpeningExplorer();
    }
    if (state.pvpActive) renderPvpMoves();
    updateExploreBanner();
    if (state.moves.length === 0 && state.draftMoves.length > 0) {
      syncDraftToTextarea();
    }
  }

  // --- Initialization ---
  async function init() {
    // Load engine info and example games
    try {
      const res = await fetch("/api/health");
      const data = await res.json();
      if (data.ok) {
        const cpu = data.engine.cpu_count || 4;
        el.engineStatus.classList.add("ready");
        el.engineStatusText.textContent = `${data.engine.name} Hazır · ${cpu} Çekirdek`;
        el.threadsSlider.max = Math.min(16, cpu);
        const defThreads = Math.max(2, Math.min(8, Math.floor(cpu / 2)));
        state.threads = defThreads;
        el.threadsSlider.value = defThreads;
        el.threadsVal.textContent = defThreads;

        renderExamples(data.examples || []);
      } else {
        throw new Error(data.error);
      }
    } catch (err) {
      el.engineStatus.classList.add("error");
      el.engineStatusText.textContent = "Motor bağlantısı başarısız";
    }

    bindEvents();
    bindChartInteraction();
    initEmoteTray();
    initWhitePressFlash();
    restoreVisualAndVoicePrefs();
    renderCoachPersona();
    renderCustomizeStudio();
    updateHeaderTitle();
    renderBoard();
    refreshLegalMoves();
    loadHistoryList();
    loadVoiceAndCustomSounds();
    loadOpeningsCatalog();
    loadVsOpponents();
    loadPuzzleState();
    loadVoiceProfile();

    const coach = getCurrentCoach();
    if (coach) {
      setStageCoachMessage(coach.greeting, { tag: coach.role });
    }

    // Restore saved username preference
    const savedUser = localStorage.getItem("sf_import_user");
    const savedPlat = localStorage.getItem("sf_import_plat");
    if (savedUser) el.importUsername.value = savedUser;
    if (savedPlat === "lichess") setImportPlatform("lichess");

    // Auto-detect Friend VS Room invite link (?oda=XXXXXX)
    try {
      const inviteCode = (new URLSearchParams(window.location.search).get("oda") || "").trim().toUpperCase();
      if (inviteCode && inviteCode.length >= 4) {
        switchView("vs");
        setVsLobbySubTab("friend");
        setPvpLobbyMode("room");
        if (el.pvpJoinCodeInput) el.pvpJoinCodeInput.value = inviteCode;
        showToast(`Davet odası (${inviteCode}) hazır — adını yazıp Katıl'a tıkla!`);
      }
    } catch {
      // ignore
    }
  }

  function setPieceSet(setName) {
    if (!window.PIECE_SETS || !window.PIECE_SETS[setName]) return;
    state.pieceSet = setName;
    window.CHESS_PIECES = window.PIECE_SETS[setName];
    localStorage.setItem("sf_piece_set", setName);
    renderCustomizeStudio();
    renderBoard();
  }

  function setBoardTheme(themeName) {
    state.boardTheme = themeName;
    applyBodyThemeClasses();
    localStorage.setItem("sf_board_theme", themeName);
    renderCustomizeStudio();
  }

  function setCoach(coachId, announce = true) {
    const coach = window.getCoachById ? window.getCoachById(coachId) : null;
    if (!coach) return;
    state.coachId = coach.id;
    localStorage.setItem("sf_coach_id", coach.id);
    // Sync coach's signature neural voice automatically
    state.voiceId = coach.voiceId;
    localStorage.setItem("sf_voice_id", coach.voiceId);
    state.voiceStyle = coach.voiceStyle;
    state.voiceRate = coach.voiceRate;
    state.voicePitch = coach.voicePitch;
    el.voiceSelect.value = coach.voiceId;
    setVoiceStyle(coach.voiceStyle);
    el.voiceRateSlider.value = coach.voiceRate;
    el.voiceRateVal.textContent = `${coach.voiceRate >= 0 ? "+" : ""}${coach.voiceRate}%`;
    el.voicePitchSlider.value = coach.voicePitch;
    el.voicePitchVal.textContent = `${coach.voicePitch >= 0 ? "+" : ""}${coach.voicePitch} Hz`;

    renderCoachPersona();
    renderCustomizeStudio();
    if (announce) {
      setStageCoachMessage(coach.greeting, { tag: coach.role, speak: true });
      showToast(`${coach.name} seçildi!`);
    }
  }

  function renderCustomizeStudio() {
    // 0. Chrome-style Categorized Background Picker (Dünya, Şehir Manzaraları, Düz Renkler, Stüdyo)
    if (el.backdropPickerGrid) {
      el.backdropPickerGrid.innerHTML = "";
      const list =
        state.backdropCategory === "all"
          ? STUDIO_BACKDROPS
          : STUDIO_BACKDROPS.filter((b) => b.cat === state.backdropCategory);
      for (const bg of list) {
        const btn = document.createElement("button");
        btn.className = `backdrop-opt ${state.studioBackdrop === bg.id ? "active" : ""}`;
        btn.innerHTML = `
          <div class="backdrop-swatch" style="background:${bg.preview};background-size:cover;background-position:center;">
            <span class="backdrop-cat-tag ${bg.isLive ? "live" : ""}">${bg.catLabel}</span>
          </div>
          <span class="backdrop-name">${bg.name}</span>
        `;
        btn.addEventListener("click", () => {
          setStudioBackdrop(bg.id);
          showToast(`Arka plan: ${bg.name}`);
        });
        el.backdropPickerGrid.appendChild(btn);
      }
    }

    // 1. Coaches grid
    if (el.coachPickerGrid && window.CHESS_COACHES) {
      el.coachPickerGrid.innerHTML = "";
      for (const c of window.CHESS_COACHES) {
        const btn = document.createElement("button");
        btn.className = `coach-opt ${state.coachId === c.id ? "active" : ""}`;
        btn.innerHTML = `
          <div class="coach-opt-av">${c.avatar}</div>
          <div class="coach-opt-name">${c.name}</div>
          <div class="coach-opt-role">${c.role}</div>
          <span class="diff-pill easy">${c.badge}</span>
        `;
        btn.addEventListener("click", () => setCoach(c.id, true));
        el.coachPickerGrid.appendChild(btn);
      }
    }

    // 2. Board Themes grid (9 themes)
    if (el.boardPickerGrid) {
      el.boardPickerGrid.innerHTML = "";
      for (const b of BOARD_THEMES) {
        const btn = document.createElement("button");
        btn.className = `board-opt ${state.boardTheme === b.id ? "active" : ""}`;
        btn.innerHTML = `
          <div class="mini-board-swatch" style="border-color:${b.frame}">
            <div style="background:${b.light}"></div>
            <div style="background:${b.dark}"></div>
            <div style="background:${b.dark}"></div>
            <div style="background:${b.light}"></div>
          </div>
          <div class="opt-meta">
            <strong>${b.name}</strong>
            <span>${b.badge}</span>
          </div>
        `;
        btn.addEventListener("click", () => {
          setBoardTheme(b.id);
          showToast(`Tahta teması: ${b.name}`);
        });
        el.boardPickerGrid.appendChild(btn);
      }
    }

    // 3. Piece Sets grid (6 sets with live SVG previews)
    if (el.piecePickerGrid && window.PIECE_SET_META) {
      el.piecePickerGrid.innerHTML = "";
      for (const ps of window.PIECE_SET_META) {
        const setObj = window.PIECE_SETS[ps.id];
        const btn = document.createElement("button");
        btn.className = `piece-opt ${state.pieceSet === ps.id ? "active" : ""}`;
        btn.innerHTML = `
          <div class="piece-preview-row">
            ${setObj.K}${setObj.N}${setObj.q}${setObj.r}
          </div>
          <div class="opt-meta">
            <strong>${ps.name}</strong>
            <span>${ps.badge} · ${ps.desc}</span>
          </div>
        `;
        btn.addEventListener("click", () => {
          setPieceSet(ps.id);
          showToast(`Taş seti: ${ps.name}`);
        });
        el.piecePickerGrid.appendChild(btn);
      }
    }

    // 4. Animation speed & toggles
    document.querySelectorAll("#animSpeedGroup .seg-btn").forEach((b) => {
      b.classList.toggle("active", parseInt(b.dataset.speed, 10) === state.animSpeedMs);
    });
    if (el.prefCoords) el.prefCoords.checked = state.showCoords;
    if (el.prefLegalHints) el.prefLegalHints.checked = state.showLegalHints;
    if (el.prefPremove) el.prefPremove.checked = state.premoveEnabled;
    if (el.prefPremoveRightClick) el.prefPremoveRightClick.checked = state.premoveRightClick;
  }

  // --- Interactive Turkish Openings Studio 2.0 (Multi-Variation + 7,982-pos ECO + Live SF19) ---
  function closeOpeningStudioUI() {
    state.openingExploreSeq++;
    state.activeLesson = null;
    state.activeVariationId = "main";
    state.openingFreeMode = false;
    state.lessonPly = 0;
    state.openingBranch = [];
    state.openingExplorerData = null;
    state.openingEngineData = null;
    state.openingHoverArrow = null;
    state.practiceHintArrow = null;
    state.practiceAltPending = null;
    state.practiceBusy = false;
    el.openingsCatalog?.classList.remove("hidden");
    el.openingLessonView?.classList.add("hidden");
  }

  async function loadOpeningsCatalog() {
    const q = el.openingSearch ? el.openingSearch.value.trim() : "";
    try {
      const res = await fetch(
        `/api/openings?category=${encodeURIComponent(state.openingCategory)}&q=${encodeURIComponent(q)}`
      );
      const data = await res.json();
      if (!data.ok) return;
      state.openingsCatalog = data.openings || [];
      renderOpeningsList();
    } catch {
      // ignore
    }
  }

  function renderOpeningsList() {
    if (!el.openingsList) return;
    el.openingsList.innerHTML = "";
    if (!state.openingsCatalog.length) {
      el.openingsList.innerHTML = `<div class="moves-empty">Aramanıza uygun açılış bulunamadı.</div>`;
      return;
    }

    for (const op of state.openingsCatalog) {
      const diffCls = op.difficulty === "Başlangıç" ? "easy" : op.difficulty === "Orta" ? "mid" : "hard";
      const sideText = op.side === "white" ? "Beyaz" : "Siyah";
      const prevMoves = state.notation === "tr" ? op.preview_line_tr : op.preview_line;
      const varCount = op.variation_count || 1;

      const card = document.createElement("div");
      card.className = "opening-card";
      card.innerHTML = `
        <div class="opening-card-top">
          <div class="opening-card-title">${op.name}</div>
          <div class="opening-card-badges">
            <span class="diff-pill var-count">${varCount} Varyant</span>
            <span class="diff-pill">${op.eco}</span>
            <span class="diff-pill ${diffCls}">${op.difficulty}</span>
          </div>
        </div>
        <div class="opening-preview-moves">${sideText} · ${prevMoves}</div>
        <div class="opening-card-desc">${op.summary}</div>
        <div class="opening-card-actions">
          <button class="btn-xs primary study-btn">İncele &amp; Dallan</button>
          <button class="btn-xs practice-btn">Pratik Yap</button>
        </div>
      `;

      card.querySelector(".study-btn").addEventListener("click", () => openLesson(op.id, "study"));
      card.querySelector(".practice-btn").addEventListener("click", () => openLesson(op.id, "practice"));
      el.openingsList.appendChild(card);
    }
  }

  function openFreeOpeningExplorer() {
    state.openingExploreSeq++;
    state.activeLesson = null;
    state.activeVariationId = "main";
    state.openingFreeMode = true;
    state.lessonMode = "explore";
    state.lessonPly = 0;
    state.openingBranch = [];
    state.openingExplorerData = null;
    state.openingEngineData = null;
    state.openingHoverArrow = null;
    state.practiceHintArrow = null;
    state.practiceAltPending = null;
    state.practiceBusy = false;
    state.flipped = false;

    el.openingsCatalog.classList.add("hidden");
    el.openingLessonView.classList.remove("hidden");
    el.lessonTitle.textContent = "Serbest Açılış Gezgini";
    el.lessonEcoBadge.textContent = "275B+ Konum";
    el.lessonSummary.textContent =
      "Tahtada istediğin her açılış hamlesini özgürce oyna — anında tüm kitap alternatiflerini, transpozisyonları ve Stockfish 19 değerlendirmesini gör.";
    el.lessonVariationsRow.classList.add("hidden");
    el.lessonIdeasCard.classList.add("hidden");
    if (el.openingSparSide) el.openingSparSide.value = "white";

    $("lessonModeStudy").classList.add("hidden");
    $("lessonModePractice").classList.add("hidden");
    $("lessonModeExplore").classList.remove("hidden");
    $("lessonModeExplore").classList.add("active");
    el.practiceBox.classList.add("hidden");
    el.lessonNavRow.classList.remove("hidden");
    el.openingExplorerCard.classList.remove("hidden");

    updateHeaderTitle();
    renderOpeningBranchBanner();
    renderLessonSteps();
    renderBoard();
    refreshOpeningExplorer({ silent: true });

    setStageCoachMessage(
      "Serbest Açılış Gezgini hazır! Tahtada istediğin açılış hamlesini oyna veya sağdaki kitap alternatiflerinden dilediğine tıkla — tüm yan varyantları birlikte keşfedelim.",
      { tag: "🧭 Serbest Gezgin", tagColor: "#38bdf8", speak: true }
    );
  }

  async function openLesson(lessonId, mode = "study") {
    try {
      const res = await fetch(`/api/openings/${encodeURIComponent(lessonId)}`);
      const data = await res.json();
      if (!data.ok || !data.lesson) return;

      state.openingExploreSeq++;
      state.activeLesson = data.lesson;
      state.activeVariationId = "main";
      state.openingFreeMode = false;
      state.lessonMode = mode;
      state.lessonPly = 0;
      state.openingBranch = [];
      state.openingExplorerData = null;
      state.openingEngineData = null;
      state.openingHoverArrow = null;
      state.practiceHintArrow = null;
      state.practiceAltPending = null;
      state.practiceBusy = false;
      state.flipped = data.lesson.side === "black";

      el.openingsCatalog.classList.add("hidden");
      el.openingLessonView.classList.remove("hidden");
      $("lessonModeStudy").classList.remove("hidden");
      $("lessonModePractice").classList.remove("hidden");
      $("lessonModeExplore").classList.remove("hidden");
      el.lessonIdeasCard.classList.remove("hidden");

      el.lessonTitle.textContent = data.lesson.name;
      el.lessonEcoBadge.textContent = `${data.lesson.eco} · ${data.lesson.difficulty}`;
      el.lessonSummary.textContent = data.lesson.summary;
      if (el.openingSparSide) el.openingSparSide.value = data.lesson.side || "white";

      el.lessonIdeasList.innerHTML = (data.lesson.ideas || []).map((i) => `<li>${i}</li>`).join("");
      el.lessonTrapTip.textContent = `İpucu & Tuzak: ${data.lesson.trap_tip}`;

      renderLessonVariations();
      updateHeaderTitle();
      setLessonMode(mode);
    } catch {
      showToast("Açılış dersi yüklenemedi.");
    }
  }

  function renderLessonVariations() {
    if (!el.lessonVariationsRow) return;
    const vars = state.activeLesson?.variations || [];
    if (vars.length <= 1) {
      el.lessonVariationsRow.classList.add("hidden");
      el.lessonVariationsRow.innerHTML = "";
      return;
    }
    el.lessonVariationsRow.classList.remove("hidden");
    el.lessonVariationsRow.innerHTML = "";
    for (const v of vars) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `var-pill ${v.id === state.activeVariationId ? "active" : ""}`;
      btn.innerHTML = `<span>${v.is_main ? "★ " : ""}${v.name}</span><span class="var-pill-tag">${v.tag}</span>`;
      btn.addEventListener("click", () => selectLessonVariation(v.id, 0, true));
      el.lessonVariationsRow.appendChild(btn);
    }
  }

  function selectLessonVariation(varId, targetPly = 0, announce = false) {
    if (!state.activeLesson) return;
    const vars = state.activeLesson.variations || [];
    const target = vars.find((v) => v.id === varId);
    if (!target) return;

    state.activeVariationId = target.id;
    state.openingBranch = [];
    state.practiceHintArrow = null;
    state.practiceAltPending = null;
    state.practiceBusy = false;
    el.practiceAltRow?.classList.add("hidden");

    el.lessonSummary.textContent = target.summary || state.activeLesson.summary;
    renderLessonVariations();
    updateHeaderTitle();

    if (state.lessonMode === "practice") {
      state.lessonPly = 0;
      updatePracticeProgress();
      renderOpeningBranchBanner();
      renderLessonSteps();
      renderBoard();
      refreshOpeningExplorer({ silent: true, skipEngine: true });
      maybeAutoPlayOpponentInPractice();
      if (announce) showToast(`Pratik varyantı: ${target.name}`);
    } else {
      goToLessonPly(Math.max(0, Math.min(target.steps.length, targetPly)), { speakNote: true });
      if (announce) showToast(`Varyant seçildi: ${target.name}`);
    }
  }

  function setLessonMode(mode) {
    if (!isInOpeningStudio()) return;
    if (!state.activeLesson && mode !== "explore") {
      mode = "explore";
    }
    state.lessonMode = mode;
    state.practiceHintArrow = null;
    state.practiceAltPending = null;
    state.practiceBusy = false;
    state.openingHoverArrow = null;
    el.practiceAltRow?.classList.add("hidden");

    $("lessonModeStudy").classList.toggle("active", mode === "study");
    $("lessonModePractice").classList.toggle("active", mode === "practice");
    $("lessonModeExplore").classList.toggle("active", mode === "explore");
    el.practiceBox.classList.toggle("hidden", mode !== "practice");
    el.lessonNavRow.classList.toggle("hidden", mode === "practice");
    el.openingExplorerCard.classList.toggle("hidden", mode === "practice");

    const coach = getCurrentCoach();
    const sideTr = state.activeLesson?.side === "black" ? "Siyah" : "Beyaz";

    if (mode === "practice" && state.activeLesson) {
      state.openingBranch = [];
      state.lessonPly = 0;
      updatePracticeProgress();
      renderOpeningBranchBanner();
      renderLessonSteps();
      renderBoard();
      refreshOpeningExplorer({ silent: true, skipEngine: true });
      setStageCoachMessage(coach.practiceStart(state.activeLesson.name, sideTr), {
        tag: `🎯 Pratik · ${sideTr}`,
        tagColor: "#38bdf8",
        speak: true,
      });
      maybeAutoPlayOpponentInPractice();
    } else if (mode === "explore") {
      renderOpeningBranchBanner();
      renderLessonSteps();
      renderBoard();
      refreshOpeningExplorer({ silent: true });
      setStageCoachMessage(
        "Gezgin Modu aktif! Tahtada istediğin her alternatif hamleyi özgürce dene; sağda tüm ECO teori devamlarını ve Stockfish 19 önerilerini canlı görebilirsin.",
        { tag: "🧭 Açılış Gezgini", tagColor: "#38bdf8" }
      );
    } else if (state.activeLesson) {
      state.openingBranch = [];
      state.lessonPly = 0;
      renderOpeningBranchBanner();
      renderLessonSteps();
      renderBoard();
      refreshOpeningExplorer({ silent: true });
      setStageCoachMessage(
        `${coach.openingStart(state.activeLesson.name)} İstersen herhangi bir hamlede farklı bir alternatif oynayıp yan varyantları da keşfedebilirsin!`,
        {
          tag: `📖 ${state.activeLesson.eco} · İncele & Dallan`,
          tagColor: "#c084fc",
          speak: true,
        }
      );
    }
  }

  function renderOpeningBranchBanner() {
    if (!el.openingBranchBanner) return;
    if (state.openingBranch.length === 0) {
      el.openingBranchBanner.classList.add("hidden");
      return;
    }
    el.openingBranchBanner.classList.remove("hidden");
    const liveOp = state.openingExplorerData?.position_opening;
    if (liveOp) {
      el.openingBranchEco.textContent = `${liveOp.eco} · ${liveOp.name}`;
    } else {
      el.openingBranchEco.textContent = "Kitap Dışı / Özgün Varyant";
    }
    const movesStr = state.openingBranch
      .map((m, idx) =>
        m.color === "white"
          ? `${m.move_number}. ${fmtMove(m)}`
          : idx === 0
            ? `${m.move_number}... ${fmtMove(m)}`
            : fmtMove(m)
      )
      .join(" ");
    el.openingBranchMoves.textContent = movesStr;
    const resetBtn = $("openingBranchResetBtn");
    if (resetBtn) {
      resetBtn.textContent = state.activeLesson ? "⟲ Ana Çizgiye Dön" : "⟲ Baştan Başla";
    }
  }

  function goToLessonPly(targetPly, opts = {}) {
    if (!state.activeLesson) return;
    const steps = getActiveLessonSteps();
    const prev = state.lessonPly;
    const wasInBranch = state.openingBranch.length > 0;
    state.openingBranch = [];
    const clamped = Math.max(0, Math.min(steps.length, targetPly));
    state.lessonPly = clamped;
    state.selectedSq = null;
    state.openingHoverArrow = null;
    clearUserDrawings(false);

    let animSpec = null;
    if (!wasInBranch && clamped === prev + 1 && clamped > 0) {
      const st = steps[clamped - 1];
      const beforePieces = parseFenBoard(st.fen_before).pieces;
      animSpec = {
        from: st.from,
        to: st.to,
        rook: st.is_castling ? getCastlingRookSquares(st, false) : null,
        isCapture: st.is_capture,
        capturedPiece: st.is_capture ? beforePieces[st.to] || null : null,
        isCheckmate: st.is_checkmate,
      };
      playMoveReactionSound(st);
    } else if (!wasInBranch && clamped === prev - 1 && prev > 0) {
      const st = steps[prev - 1];
      animSpec = {
        from: st.to,
        to: st.from,
        rook: st.is_castling ? getCastlingRookSquares(st, true) : null,
      };
    }

    renderOpeningBranchBanner();
    renderLessonSteps();
    renderBoard(animSpec);
    refreshOpeningExplorer({ silent: true });

    const v = getActiveLessonVariation();
    const vTitle = v && !v.is_main ? v.name : state.activeLesson.name;
    if (clamped === 0) {
      const coach = getCurrentCoach();
      setStageCoachMessage(coach.openingStart(state.activeLesson.name), {
        tag: `📖 ${state.activeLesson.eco} · Başlangıç`,
        tagColor: "#c084fc",
      });
    } else {
      const st = steps[clamped - 1];
      const prefix = st.color === "white" ? `${st.move_number}.` : `${st.move_number}...`;
      setStageCoachMessage(`${prefix} ${fmtMove(st)} — ${st.note}`, {
        tag: `📖 ${vTitle} (${clamped}/${steps.length})`,
        tagColor: "#22c55e",
        speak: opts.speakNote !== false,
      });
    }
  }

  function stepOpeningBackward() {
    if (!isInOpeningStudio()) return;
    if (state.openingBranch.length > 0) {
      undoOpeningBranchMove();
    } else if (state.activeLesson) {
      goToLessonPly(state.lessonPly - 1);
    }
  }

  function stepOpeningForward() {
    if (!isInOpeningStudio()) return;
    if (state.openingBranch.length === 0 && state.activeLesson) {
      const steps = getActiveLessonSteps();
      if (state.lessonPly < steps.length) {
        goToLessonPly(state.lessonPly + 1);
        return;
      }
    }
    // Inside a branch, at end of lesson, or in Free Explorer: play top book/engine continuation!
    const topBook = state.openingExplorerData?.continuations?.[0];
    if (topBook?.uci) {
      handleOpeningStudioMove(topBook.uci);
      return;
    }
    const topEng = state.openingEngineData?.pv_lines?.[0]?.first_uci;
    if (topEng) {
      handleOpeningStudioMove(topEng);
    }
  }

  function undoOpeningBranchMove() {
    if (!state.openingBranch.length) return;
    const popped = state.openingBranch.pop();
    state.selectedSq = null;
    state.openingHoverArrow = null;
    const animSpec = popped ? { from: popped.to, to: popped.from } : null;
    renderOpeningBranchBanner();
    renderLessonSteps();
    renderBoard(animSpec);
    refreshOpeningExplorer({ silent: true });
    if (state.openingBranch.length === 0 && state.activeLesson) {
      goToLessonPly(state.lessonPly, { speakNote: false });
    }
  }

  function resetOpeningBranch() {
    state.openingBranch = [];
    state.selectedSq = null;
    state.openingHoverArrow = null;
    if (state.activeLesson) {
      goToLessonPly(state.lessonPly, { speakNote: false });
    } else {
      renderOpeningBranchBanner();
      renderLessonSteps();
      renderBoard();
      refreshOpeningExplorer({ silent: true });
      setStageCoachMessage("Başlangıç konumuna dönüldü — yeni bir açılış fikri dene!", {
        tag: "🧭 Serbest Gezgin",
        tagColor: "#38bdf8",
      });
    }
  }

  function renderLessonSteps() {
    if (!el.lessonStepsWrap || !isInOpeningStudio()) return;
    el.lessonStepsWrap.innerHTML = "";
    const isPractice = state.activeLesson && state.lessonMode === "practice";
    const steps = state.activeLesson ? getActiveLessonSteps() : [];
    const inBranch = state.openingBranch.length > 0;

    if (!steps.length && !inBranch) {
      el.lessonStepsWrap.innerHTML = `<span class="muted-tag">Tahtadan ilk hamleni oyna veya aşağıdan bir kitap hamlesi seç.</span>`;
      return;
    }

    const showCount = inBranch ? state.lessonPly : steps.length;
    for (let i = 0; i < showCount; i++) {
      const st = steps[i];
      const btn = document.createElement("button");
      const label = st.color === "white" ? `${st.move_number}. ${fmtMove(st)}` : fmtMove(st);
      let cls = "step-chip";
      if (!inBranch && st.ply === state.lessonPly) cls += " active";
      else if (st.ply <= state.lessonPly) cls += " done";
      else if (isPractice) cls += " locked";

      btn.className = cls;
      btn.textContent = isPractice && st.ply > state.lessonPly ? "•••" : label;
      if (!isPractice) {
        btn.addEventListener("click", () => goToLessonPly(st.ply));
      }
      el.lessonStepsWrap.appendChild(btn);
    }

    for (let i = 0; i < state.openingBranch.length; i++) {
      const bm = state.openingBranch[i];
      const btn = document.createElement("button");
      const label =
        bm.color === "white"
          ? `${bm.move_number}. ${fmtMove(bm)}`
          : i === 0
            ? `${bm.move_number}... ${fmtMove(bm)}`
            : fmtMove(bm);
      btn.className = `step-chip branch ${i === state.openingBranch.length - 1 ? "active" : ""}`;
      btn.textContent = label;
      btn.title = "Bu hamleye geri dönüp farklı bir alternatif dene";
      btn.addEventListener("click", () => {
        state.openingBranch = state.openingBranch.slice(0, i + 1);
        state.openingHoverArrow = null;
        renderOpeningBranchBanner();
        renderLessonSteps();
        renderBoard();
        refreshOpeningExplorer({ silent: true });
      });
      el.lessonStepsWrap.appendChild(btn);
    }
  }

  async function refreshOpeningExplorer(opts = {}) {
    if (!isInOpeningStudio()) return;
    const fen = getActiveFen();
    const seq = ++state.openingExploreSeq;

    // 1. Instant 7,982-position ECO + 64-variation book lookup (~8ms)
    try {
      const res = await fetch("/api/openings/explore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fen,
          lesson_id: state.activeLesson?.id || null,
          variation_id: state.activeLesson ? state.activeVariationId : null,
        }),
      });
      const data = await res.json();
      if (!data.ok || seq !== state.openingExploreSeq || !isInOpeningStudio()) return;

      state.openingExplorerData = data;
      if (data.legal_moves) {
        state.legalMoves = data.legal_moves;
      }
      renderOpeningBranchBanner();
      renderOpeningExplorer();
      renderArrows();
      updateHeaderTitle();

      if (opts.announceMove) {
        const mv = opts.announceMove;
        const prefix = mv.color === "white" ? `${mv.move_number}.` : `${mv.move_number}...`;
        const op = data.position_opening;
        if (op) {
          setStageCoachMessage(
            `Alternatif hamle: ${prefix} ${fmtMove(mv)}! Bu devamla "${op.name}" (${op.eco}) konumuna geçtin. Aşağıdaki kitap devamlarına bakabilir veya istediğin hamleyi deneyebilirsin.`,
            { tag: `🌿 ${op.eco} · ${op.name}`, tagColor: "#10b981", speak: true }
          );
        } else {
          setStageCoachMessage(
            `Özgün hamle: ${prefix} ${fmtMove(mv)}! Kitap teorisinden çıktın — Stockfish 19 konumu anlık olarak değerlendiriyor.`,
            { tag: "🧪 Özgün Varyant", tagColor: "#38bdf8", speak: true }
          );
        }
      }
    } catch {
      // ignore network error
    }

    // 2. Live Stockfish 19 evaluation + Top-3 continuations (async, non-blocking!)
    if (opts.skipEngine || !state.openingSfEnabled || state.lessonMode === "practice") {
      if (!state.openingSfEnabled) {
        state.openingEngineData = null;
        renderOpeningEnginePanel();
      }
      return;
    }

    try {
      const res = await fetch("/api/position", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fen, depth: 13, time_limit: 0.22, multipv: 3 }),
      });
      const data = await res.json();
      if (!data.ok || seq !== state.openingExploreSeq || !isInOpeningStudio()) return;
      state.openingEngineData = data.analysis;
      renderOpeningEnginePanel();
      renderEvalBar();
      renderArrows();

      if (opts.announceMove && data.analysis) {
        const mv = opts.announceMove;
        const ev = data.analysis;
        const moverWhite = mv.color === "white";
        const winPctForMover = moverWhite ? ev.win_pct : 100 - ev.win_pct;
        const bestReply = ev.pv_lines?.[0]
          ? state.notation === "tr"
            ? ev.pv_lines[0].first_tr_san || ev.pv_lines[0].first_san
            : ev.pv_lines[0].first_san
          : null;
        const op = state.openingExplorerData?.position_opening;
        if (winPctForMover < 35) {
          const warnMsg = `Dikkat! ${fmtMove(mv)} hamlesi riskli görünüyor (Stockfish: ${ev.display}). Rakip ${bestReply || "en iyi yanıtla"} üstünlük kurabilir — Geri Al ile başka bir alternatif dene!`;
          setStageCoachMessage(warnMsg, { tag: `⚠ Riskli · ${ev.display}`, tagColor: "#f97316", speak: true });
        } else if (!op && bestReply) {
          setStageCoachMessage(
            `İlginç alternatif: ${fmtMove(mv)} (Stockfish: ${ev.display}). Rakip için en güçlü devam ${bestReply} görünüyor — oynamaya devam et!`,
            { tag: `🤖 SF19 · ${ev.display}`, tagColor: "#22d3ee" }
          );
        }
      }
    } catch {
      // ignore
    }
  }

  function renderOpeningExplorer() {
    if (!el.openingBookList || !isInOpeningStudio()) return;
    const data = state.openingExplorerData;
    const posOp = data?.position_opening;
    const conts = data?.continuations || [];

    if (el.openingLivePositionName) {
      if (posOp) {
        el.openingLivePositionName.innerHTML = `Konum: <strong>${posOp.eco} · ${posOp.name}</strong> — İstediğin hamleyi tahtada oyna veya aşağıdan seç.`;
      } else if (state.openingBranch.length > 0 || state.lessonPly > 0) {
        el.openingLivePositionName.innerHTML = `Kitap teorisi dışı özgün konum — <strong>Stockfish 19</strong> ile serbestçe analiz edebilirsin.`;
      } else {
        el.openingLivePositionName.innerHTML = `Başlangıç konumu — tahtada istediğin açılışı başlat veya aşağıdan seç.`;
      }
    }

    el.openingBookList.innerHTML = "";
    if (!conts.length) {
      el.openingBookList.innerHTML = `<div class="moves-empty">Bu konumda kayıtlı kitap devamı bitti — aşağıdaki Stockfish 19 önerilerini veya tahtada istediğin hamleyi oynayabilirsin!</div>`;
    } else {
      for (const c of conts) {
        const row = document.createElement("button");
        row.type = "button";
        row.className = `book-move-row ${c.badge === "main" ? "is-main" : c.badge === "variation" ? "is-variation" : ""}`;
        const sanTxt = state.notation === "tr" ? c.tr_san || c.san : c.san;
        const depthTxt =
          c.master_pct >= 2
            ? `%${c.master_pct}`
            : c.branch_count > 0
              ? `${c.branch_count} devam`
              : c.eco || "";
        const titleTxt = c.variation_name || c.opening_name || "";
        row.innerHTML = `
          <div class="book-move-head">
            <span class="book-move-san">${sanTxt}</span>
            <span class="book-move-badge ${c.badge}">${c.badge_label}</span>
            <span class="book-move-name">${titleTxt}</span>
            <span class="book-move-depth">${depthTxt}</span>
          </div>
          ${c.note ? `<div class="book-move-note">${c.note}</div>` : ""}
        `;
        row.addEventListener("mouseenter", () => {
          const clr =
            c.badge === "main"
              ? "#22c55e"
              : c.badge === "variation"
                ? "#10b981"
                : c.badge === "gambit"
                  ? "#fb7185"
                  : "#38bdf8";
          state.openingHoverArrow = { from: c.from, to: c.to, color: clr };
          renderArrows();
        });
        row.addEventListener("mouseleave", () => {
          state.openingHoverArrow = null;
          renderArrows();
        });
        row.addEventListener("click", () => {
          state.openingHoverArrow = null;
          handleOpeningStudioMove(c.uci);
        });
        el.openingBookList.appendChild(row);
      }
    }

    renderOpeningEnginePanel();
  }

  function renderOpeningEnginePanel() {
    if (!el.openingEngineList || !el.openingLiveEval) return;
    if (!state.openingSfEnabled) {
      el.openingLiveEval.textContent = "Kapalı";
      el.openingLiveEval.className = "opening-eval-badge";
      el.openingEngineSection?.classList.add("hidden");
      return;
    }
    el.openingEngineSection?.classList.remove("hidden");
    const ev = state.openingEngineData;
    if (!ev) {
      el.openingLiveEval.textContent = "…";
      el.openingLiveEval.className = "opening-eval-badge";
      el.openingEngineDepth.textContent = "Hesaplanıyor…";
      el.openingEngineList.innerHTML = "";
      return;
    }

    el.openingLiveEval.textContent = ev.display || "0.00";
    const cpEq = ev.cp_equiv ?? 0;
    el.openingLiveEval.className = `opening-eval-badge ${cpEq >= 40 ? "pos" : cpEq <= -40 ? "neg" : ""}`;
    el.openingEngineDepth.textContent = `d${ev.depth || 13}`;

    el.openingEngineList.innerHTML = "";
    const lines = (ev.pv_lines || []).slice(0, 3);
    for (let i = 0; i < lines.length; i++) {
      const pv = lines[i];
      if (!pv.first_uci) continue;
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "engine-move-chip";
      const mvTxt = state.notation === "tr" ? pv.first_tr_san || pv.first_san : pv.first_san;
      chip.innerHTML = `<span>${i + 1}. ${mvTxt}</span><span class="eng-ev">${pv.display}</span>`;
      chip.title = (state.notation === "tr" ? pv.tr_san : pv.san || []).slice(0, 5).join(" ");
      chip.addEventListener("mouseenter", () => {
        if (pv.first_from && pv.first_to) {
          state.openingHoverArrow = { from: pv.first_from, to: pv.first_to, color: "#22d3ee" };
          renderArrows();
        }
      });
      chip.addEventListener("mouseleave", () => {
        state.openingHoverArrow = null;
        renderArrows();
      });
      chip.addEventListener("click", () => {
        state.openingHoverArrow = null;
        handleOpeningStudioMove(pv.first_uci);
      });
      el.openingEngineList.appendChild(chip);
    }
  }

  async function handleOpeningStudioMove(uci) {
    if (!isInOpeningStudio()) return;
    state.selectedSq = null;
    state.openingHoverArrow = null;

    // 1. If sitting on a lesson variation (not branched yet), check exact match or named sideline switch!
    if (state.activeLesson && state.openingBranch.length === 0) {
      const steps = getActiveLessonSteps();
      const nextSt = steps[state.lessonPly];
      if (nextSt && nextSt.uci === uci) {
        goToLessonPly(state.lessonPly + 1);
        return;
      }

      const currFenKey = getActiveFen().split(" ").slice(0, 4).join(" ");
      for (const v of state.activeLesson.variations || []) {
        if (v.id === state.activeVariationId) continue;
        const candSt = v.steps?.[state.lessonPly];
        if (candSt && candSt.uci === uci && candSt.fen_before.split(" ").slice(0, 4).join(" ") === currFenKey) {
          selectLessonVariation(v.id, state.lessonPly + 1, false);
          showToast(`🌿 Yan varyanta geçildi: ${v.name}`);
          return;
        }
      }
    }

    // 2. Execute ANY legal alternative move freely via /api/make-move and branch!
    const fenBefore = getActiveFen();
    const beforeParsed = parseFenBoard(fenBefore);
    const fenParts = fenBefore.split(" ");
    const moveNum = parseInt(fenParts[5] || "1", 10) || 1;
    const turnColor = beforeParsed.turn;

    try {
      const res = await fetch("/api/make-move", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fen: fenBefore, uci }),
      });
      const data = await res.json();
      if (!data.ok) {
        renderBoard();
        return;
      }

      const movedPiece = beforeParsed.pieces[data.from];
      const isCastleMove =
        (movedPiece === "K" || movedPiece === "k") &&
        Math.abs(FILES.indexOf(data.from[0]) - FILES.indexOf(data.to[0])) === 2;
      const animSpec = {
        from: data.from,
        to: data.to,
        rook: isCastleMove ? getCastlingRookSquares(data, false) : null,
        isCapture: data.is_capture,
        capturedPiece: data.is_capture ? beforeParsed.pieces[data.to] || null : null,
        isCheckmate: data.is_checkmate,
      };

      const branchEntry = {
        ...data,
        fen_before: fenBefore,
        fen_after: data.fen,
        is_castling: isCastleMove,
        move_number: moveNum,
        color: turnColor,
      };
      state.openingBranch.push(branchEntry);
      state.legalMoves = data.legal_moves || {};
      playMoveReactionSound(branchEntry);

      renderOpeningBranchBanner();
      renderLessonSteps();
      renderBoard(animSpec);
      refreshOpeningExplorer({ announceMove: branchEntry });
    } catch {
      renderBoard();
    }
  }

  function updatePracticeProgress() {
    if (!state.activeLesson) return;
    const steps = getActiveLessonSteps();
    const total = steps.length;
    const done = state.lessonPly;
    el.practiceCounter.textContent = `${done} / ${total}`;
    el.practiceProgress.style.width = `${Math.round((done / Math.max(1, total)) * 100)}%`;
    if (done >= total) {
      el.practiceStatus.textContent = "🎉 Açılış tamamlandı! Harika iş!";
    } else {
      const next = steps[done];
      const isUserTurn = next.color === state.activeLesson.side;
      el.practiceStatus.textContent = isUserTurn
        ? "Sıra sende — doğru açılış hamlesini tahtada oyna!"
        : "Rakip hamlesi oynanıyor…";
    }
  }

  function maybeAutoPlayOpponentInPractice() {
    if (!state.activeLesson || state.lessonMode !== "practice") return;
    const steps = getActiveLessonSteps();
    if (state.lessonPly >= steps.length) return;
    const next = steps[state.lessonPly];
    if (next.color === state.activeLesson.side) return;

    state.practiceBusy = true;
    updatePracticeProgress();
    const pracDelay = state.vsBotSpeed === "fast" ? 550 : state.vsBotSpeed === "calm" ? 1300 : state.vsBotSpeed === "slow" ? 1800 : 950;
    setTimeout(() => {
      if (!state.activeLesson || state.lessonMode !== "practice") return;
      state.practiceBusy = false;
      const beforePieces = parseFenBoard(next.fen_before).pieces;
      state.lessonPly++;
      const animSpec = {
        from: next.from,
        to: next.to,
        rook: next.is_castling ? getCastlingRookSquares(next, false) : null,
        isCapture: next.is_capture,
        capturedPiece: next.is_capture ? beforePieces[next.to] || null : null,
      };
      playMoveReactionSound(next);
      updatePracticeProgress();
      renderLessonSteps();
      renderBoard(animSpec);
      refreshOpeningExplorer({ silent: true, skipEngine: true });

      if (state.lessonPly >= steps.length) {
        const coach = getCurrentCoach();
        setStageCoachMessage(coach.practiceDone(state.activeLesson.name), {
          tag: "🏆 Pratik Tamamlandı!",
          tagColor: "#22c55e",
          speak: true,
        });
        showCoachEmote("king_ten", "10 / 10 Açılış!", { confetti: true, duration: 3600 });
      }
    }, pracDelay);
  }

  function handleOpeningPracticeMove(uci) {
    if (!state.activeLesson || state.practiceBusy) return;
    const steps = getActiveLessonSteps();
    if (state.lessonPly >= steps.length) return;

    const expected = steps[state.lessonPly];
    const coach = getCurrentCoach();
    state.selectedSq = null;

    if (uci === expected.uci) {
      state.practiceHintArrow = null;
      state.practiceAltPending = null;
      el.practiceAltRow?.classList.add("hidden");
      const beforePieces = parseFenBoard(expected.fen_before).pieces;
      state.lessonPly++;
      const animSpec = {
        from: expected.from,
        to: expected.to,
        rook: expected.is_castling ? getCastlingRookSquares(expected, false) : null,
        isCapture: expected.is_capture,
        capturedPiece: expected.is_capture ? beforePieces[expected.to] || null : null,
      };
      playMoveReactionSound({ ...expected, classification: "best" });
      updatePracticeProgress();
      renderLessonSteps();
      renderBoard(animSpec);
      refreshOpeningExplorer({ silent: true, skipEngine: true });

      if (state.lessonPly >= steps.length) {
        setStageCoachMessage(coach.practiceDone(state.activeLesson.name), {
          tag: "🏆 Tebrikler!",
          tagColor: "#22c55e",
          speak: true,
        });
        showCoachEmote("king_ten", "10 / 10 Hatasız!", { confetti: true, duration: 3600 });
        showToast("Açılış pratiğini hatasız tamamladın!");
      } else {
        const praise = coach.practiceRight[state.lessonPly % coach.practiceRight.length];
        setStageCoachMessage(`${praise} ${expected.note}`, {
          tag: `✅ Doğru · ${fmtMove(expected)}`,
          tagColor: "#22c55e",
          speak: true,
        });
        if (state.lessonPly % 2 === 1) {
          showCoachEmote("king_applause", "Süper Hamle!", { duration: 2100 });
        }
        maybeAutoPlayOpponentInPractice();
      }
      return;
    }

    if (state.practiceFlexible) {
      const altCont = (state.openingExplorerData?.continuations || []).find((c) => c.uci === uci);
      if (altCont) {
        playSound("move");
        state.practiceAltPending = { uci, cont: altCont };
        const altMoveTxt = state.notation === "tr" ? altCont.tr_san || altCont.san : altCont.san;
        const altLabel = altCont.variation_name || altCont.opening_name || "Kitap Teorisi";
        el.practiceAltText.textContent = `${altMoveTxt} (${altLabel}) geçerli bir alternatif!`;
        el.practiceAltRow?.classList.remove("hidden");
        setStageCoachMessage(
          `Güzel alternatif! ${altMoveTxt} (${altLabel}) da geçerli bir teori hamlesi. Seçili çizgi için farklı bir hamle deneyebilir ya da "Bu Daldan Devam Et" diyerek bu varyantı keşfedebilirsin!`,
          { tag: `💡 Alternatif · ${altMoveTxt}`, tagColor: "#38bdf8", speak: true }
        );
        renderBoard();
        return;
      }
    }

    playSound("capture");
    state.practiceAltPending = null;
    el.practiceAltRow?.classList.add("hidden");
    const hintPiece = `${expected.from} karesindeki taşı hareket ettirmeyi dene`;
    setStageCoachMessage(coach.practiceWrong(hintPiece), {
      tag: "Tekrar Dene",
      tagColor: "#fb923c",
      speak: true,
    });
    showCoachEmote("king_shock", "Tekrar Dene!", { duration: 2400 });
    renderBoard();
  }

  function getOpeningPlayedMovesList() {
    const out = [];
    if (state.activeLesson) {
      const steps = getActiveLessonSteps();
      const upto = state.openingBranch.length > 0 ? state.lessonPly : state.lessonPly || steps.length;
      for (let i = 0; i < Math.min(upto, steps.length); i++) {
        out.push(steps[i]);
      }
    }
    for (const bm of state.openingBranch) {
      out.push(bm);
    }
    return out;
  }

  function launchOpeningSparringMatch() {
    if (!isInOpeningStudio()) return;
    const botId = el.openingSparElo?.value || "bot_1000";
    const userSide = el.openingSparSide?.value || state.activeLesson?.side || "white";
    const startFen = getActiveFen();
    const liveOp = state.openingExplorerData?.position_opening;
    const openingLabel = liveOp?.name || state.activeLesson?.name || "Özel Açılış Konumu";

    const playedSteps = [];
    if (state.activeLesson) {
      const steps = getActiveLessonSteps();
      for (let i = 0; i < Math.min(state.lessonPly, steps.length); i++) {
        const s = steps[i];
        playedSteps.push({
          move_number: s.move_number,
          color: s.color,
          san: s.san,
          tr_san: s.tr_san,
          uci: s.uci,
          from: s.from,
          to: s.to,
          fen_after: s.fen_after,
        });
      }
    }
    for (const bm of state.openingBranch) {
      playedSteps.push({
        move_number: bm.move_number,
        color: bm.color,
        san: bm.san,
        tr_san: bm.tr_san,
        uci: bm.uci,
        from: bm.from,
        to: bm.to,
        fen_after: bm.fen,
      });
    }

    const allOpps = [...(state.vsOpponents.bots || []), ...(state.vsOpponents.grandmasters || [])];
    const opp = allOpps.find((x) => x.id === botId) || allOpps[3] || { id: botId, name: "Amatör Bot", elo: 1000, type: "bot" };

    switchView("vs");
    startVsMatch(opp, {
      startFen,
      userColor: userSide,
      openingLabel,
      preMoves: playedSteps,
    });
    showToast(`⚔️ ${openingLabel} konumundan ${opp.name} (${opp.elo} Elo) ile maç başladı!`);
  }

  function setVoiceStyle(vstyle) {
    state.voiceStyle = vstyle;
    $("styleEnergetic").classList.toggle("active", vstyle === "energetic");
    $("styleClassic").classList.toggle("active", vstyle === "classic");
    localStorage.setItem("sf_voice_style", vstyle);
  }

  function restoreVisualAndVoicePrefs() {
    if (!localStorage.getItem("sf_live_earth_applied_v1")) {
      localStorage.setItem("sf_live_earth_applied_v1", "1");
      localStorage.setItem("sf_studio_backdrop", "bg-live-earth");
    }
    state.studioBackdrop = localStorage.getItem("sf_studio_backdrop") || "bg-live-earth";
    state.boardTheme = localStorage.getItem("sf_board_theme") || "theme-oak-club";
    state.showCoords = localStorage.getItem("sf_show_coords") !== "0";
    state.showLegalHints = localStorage.getItem("sf_show_legal") !== "0";
    state.sidePanelOpen = localStorage.getItem("sf_side_panel_open") !== "0";
    state.premoveEnabled = localStorage.getItem("sf_premove_enabled") !== "0";
    state.premoveRightClick = localStorage.getItem("sf_premove_rightclick") !== "0";
    const savedSpeed = parseInt(localStorage.getItem("sf_anim_speed") || "220", 10);
    if (!Number.isNaN(savedSpeed)) state.animSpeedMs = savedSpeed;
    setSoundPack(localStorage.getItem("sf_sound_pack") || "studio", { silent: true });
    setVsBotSpeed(localStorage.getItem("sf_vs_speed") || "normal");

    applyBodyThemeClasses();

    const savedPieces = localStorage.getItem("sf_piece_set") || "staunton_pro";
    if (window.PIECE_SETS?.[savedPieces]) {
      state.pieceSet = savedPieces;
      window.CHESS_PIECES = window.PIECE_SETS[savedPieces];
    }

    const savedCoach = localStorage.getItem("sf_coach_id") || "defne";
    if (window.getCoachById) {
      state.coachId = window.getCoachById(savedCoach).id;
    }

    const savedVoice = localStorage.getItem("sf_voice_id");
    if (savedVoice) {
      state.voiceId = savedVoice;
      el.voiceSelect.value = savedVoice;
    } else {
      const c = getCurrentCoach();
      if (c) {
        state.voiceId = c.voiceId;
        el.voiceSelect.value = c.voiceId;
      }
    }
    const savedStyle = localStorage.getItem("sf_voice_style") || "energetic";
    setVoiceStyle(savedStyle);

    const savedRate = parseInt(localStorage.getItem("sf_voice_rate") || "8", 10);
    if (!Number.isNaN(savedRate)) {
      state.voiceRate = savedRate;
      el.voiceRateSlider.value = savedRate;
      el.voiceRateVal.textContent = `${savedRate >= 0 ? "+" : ""}${savedRate}%`;
    }
    const savedPitch = parseInt(localStorage.getItem("sf_voice_pitch") || "0", 10);
    if (!Number.isNaN(savedPitch)) {
      state.voicePitch = savedPitch;
      el.voicePitchSlider.value = savedPitch;
      el.voicePitchVal.textContent = `${savedPitch >= 0 ? "+" : ""}${savedPitch} Hz`;
    }
  }

  async function loadVoiceAndCustomSounds() {
    try {
      const r = await fetch("/api/tts/status");
      const d = await r.json();
      if (d.ok) {
        state.neuralTtsReady = !!d.neural_available || !!d.xtts?.installed;
        updateTtsStatusBadge(d);
        if (d.xtts?.loading) {
          setTimeout(loadVoiceAndCustomSounds, 3000);
        } else if (d.xtts?.ready && state.voiceProfile?.configured) {
          renderVoiceProfileState(state.voiceProfile, d.xtts);
        }
      }
    } catch {
      state.neuralTtsReady = false;
    }
    await refreshCustomSounds();
  }

  function updateTtsStatusBadge(d) {
    if (!el.ttsEngineBadge) return;
    if (d.xtts?.ready) {
      el.ttsEngineBadge.textContent = `🎤 ${d.xtts.speaker || "Sabo"} XTTS-v2 (GPU) Hazır`;
    } else if (d.xtts?.loading) {
      el.ttsEngineBadge.textContent = "⏳ Sabo XTTS-v2 (GPU) Yükleniyor…";
    } else {
      el.ttsEngineBadge.textContent = d.neural_available
        ? "Sinirsel Türkçe Ses Hazır"
        : "Çevrimdışı Tarayıcı Sesi";
    }
  }

  async function refreshCustomSounds() {
    try {
      const r = await fetch("/api/custom-sounds");
      const d = await r.json();
      if (!d.ok) return;
      state.customSounds = {};
      for (const s of d.slots || []) {
        if (s.has_clip) {
          state.customSounds[s.slot] = { url: s.url, original_name: s.original_name };
        }
      }
      renderCustomSoundSlots(d.slots || []);
    } catch {
      // ignore
    }
  }

  function renderCustomSoundSlots(slots) {
    if (!el.customSlotsList) return;
    el.customSlotsList.innerHTML = "";
    for (const s of slots) {
      const row = document.createElement("div");
      row.className = "slot-row";
      row.innerHTML = `
        <div class="slot-info">
          <div class="slot-label">${s.label}</div>
          <div class="slot-file ${s.has_clip ? "loaded" : ""}">
            ${s.has_clip ? `Yüklü: ${s.original_name}` : "Varsayılan efekt kullanılıyor"}
          </div>
        </div>
        <div class="slot-actions">
          ${s.has_clip ? `<button class="btn-xs play-slot-btn" title="Dinle">▶</button>` : ""}
          <label class="upload-label">
            📁 Yükle
            <input type="file" accept=".mp3,.wav,.ogg,.webm,.m4a,audio/*" />
          </label>
          ${s.has_clip ? `<button class="btn-xs danger del-slot-btn" title="Kaldır">✕</button>` : ""}
        </div>
      `;

      const fileInput = row.querySelector('input[type="file"]');
      fileInput.addEventListener("change", async () => {
        const file = fileInput.files?.[0];
        if (!file) return;
        try {
          const buf = await file.arrayBuffer();
          const res = await fetch(`/api/custom-sounds/${s.slot}`, {
            method: "POST",
            headers: {
              "Content-Type": "application/octet-stream",
              "X-Filename": encodeURIComponent(file.name),
            },
            body: buf,
          });
          const data = await res.json();
          if (!data.ok) throw new Error(data.error || "Yükleme hatası");
          showToast(`"${s.label}" için ses klibi yüklendi!`);
          await refreshCustomSounds();
        } catch (err) {
          showToast(err.message || "Ses yüklenemedi.");
        }
      });

      const playBtn = row.querySelector(".play-slot-btn");
      if (playBtn) {
        playBtn.addEventListener("click", () => playCustomSlot(s.slot));
      }

      const delBtn = row.querySelector(".del-slot-btn");
      if (delBtn) {
        delBtn.addEventListener("click", async () => {
          await fetch(`/api/custom-sounds/${s.slot}/delete`, { method: "POST" });
          showToast(`"${s.label}" ses klibi kaldırıldı.`);
          await refreshCustomSounds();
        });
      }

      el.customSlotsList.appendChild(row);
    }
  }

  // --- FRIEND 1v1 VS SYSTEM (ARKADAŞLA VS — Local Pass & Play + Live Invite Room) ---
  // Strict Fair-Play Blind Mode: Hides Eval Bar & Coach Commentary completely during the match.
  // Both return ONLY when the match ends and the user explicitly clicks "Maçı İncele"!
  const PVP_TIME_MS = {
    none: [0, 0],
    "1+0": [60_000, 0],
    "3+2": [180_000, 2_000],
    "5+0": [300_000, 0],
    "10+0": [600_000, 0],
    "15+10": [900_000, 10_000],
  };

  function formatClockMs(ms) {
    const clamped = Math.max(0, Math.ceil(ms / 1000));
    const m = Math.floor(clamped / 60);
    const s = clamped % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function renderPvpClocks() {
    if (!el.topClockBadge || !el.bottomClockBadge) return;
    if (!state.pvpActive || !state.pvpHasClock) {
      el.topClockBadge.classList.add("hidden");
      el.bottomClockBadge.classList.add("hidden");
      return;
    }
    const topIsWhite = state.flipped;
    const topMs = topIsWhite ? state.pvpWhiteMs : state.pvpBlackMs;
    const botMs = topIsWhite ? state.pvpBlackMs : state.pvpWhiteMs;
    const { turn } = parseFenBoard(state.pvpFen);
    const activeRunning = !state.pvpGameOver && (state.pvpMode === "local" || state.pvpRoomStatus === "playing");
    const topActive = activeRunning && ((topIsWhite && turn === "white") || (!topIsWhite && turn === "black"));
    const botActive = activeRunning && !topActive;

    el.topClockBadge.textContent = formatClockMs(topMs);
    el.bottomClockBadge.textContent = formatClockMs(botMs);
    el.topClockBadge.classList.remove("hidden");
    el.bottomClockBadge.classList.remove("hidden");
    el.topClockBadge.classList.toggle("active-turn", topActive);
    el.bottomClockBadge.classList.toggle("active-turn", botActive);
    el.topClockBadge.classList.toggle("low-time", topMs > 0 && topMs <= 20_000);
    el.bottomClockBadge.classList.toggle("low-time", botMs > 0 && botMs <= 20_000);
  }

  function stopPvpTimers() {
    if (state.pvpClockTimer) {
      clearInterval(state.pvpClockTimer);
      state.pvpClockTimer = null;
    }
    if (state.pvpPollTimer) {
      clearTimeout(state.pvpPollTimer);
      state.pvpPollTimer = null;
    }
  }

  function startPvpClockLoop() {
    if (state.pvpClockTimer) clearInterval(state.pvpClockTimer);
    if (!state.pvpHasClock) return;
    state.pvpLastTickAt = performance.now();
    state.pvpClockTimer = setInterval(() => {
      if (!state.pvpActive || state.pvpGameOver || !state.pvpHasClock || !state.pvpClockStarted) {
        state.pvpLastTickAt = performance.now();
        renderPvpClocks();
        return;
      }
      if (state.pvpMode === "room" && state.pvpRoomStatus !== "playing") {
        state.pvpLastTickAt = performance.now();
        renderPvpClocks();
        return;
      }
      const now = performance.now();
      const dt = Math.max(0, now - state.pvpLastTickAt);
      state.pvpLastTickAt = now;
      const { turn } = parseFenBoard(state.pvpFen);
      if (turn === "white") {
        state.pvpWhiteMs = Math.max(0, state.pvpWhiteMs - dt);
        if (state.pvpWhiteMs <= 0 && state.pvpMode === "local") {
          finishLocalPvpGame("0-1", "timeout");
        }
      } else {
        state.pvpBlackMs = Math.max(0, state.pvpBlackMs - dt);
        if (state.pvpBlackMs <= 0 && state.pvpMode === "local") {
          finishLocalPvpGame("1-0", "timeout");
        }
      }
      renderPvpClocks();
    }, 120);
  }

  function showPvpLobbyError(msg) {
    if (!el.pvpLobbyError) return;
    if (!msg) {
      el.pvpLobbyError.classList.add("hidden");
      return;
    }
    el.pvpLobbyError.textContent = msg;
    el.pvpLobbyError.classList.remove("hidden");
  }

  function setVsLobbySubTab(sub) {
    state.vsSubTab = sub;
    $("vsSubBots")?.classList.toggle("active", sub === "bots");
    $("vsSubGm")?.classList.toggle("active", sub === "gm");
    $("vsSubFriend")?.classList.toggle("active", sub === "friend");
    el.vsBotGrid?.classList.toggle("hidden", sub !== "bots");
    el.vsGmList?.classList.toggle("hidden", sub !== "gm");
    el.vsFriendPane?.classList.toggle("hidden", sub !== "friend");
    el.vsBotSettingsGrid?.classList.toggle("hidden", sub === "friend");
  }

  function setPvpLobbyMode(mode) {
    showPvpLobbyError("");
    $("pvpModeLocalBtn")?.classList.toggle("active", mode === "local");
    $("pvpModeRoomBtn")?.classList.toggle("active", mode === "room");
    el.pvpLocalForm?.classList.toggle("hidden", mode !== "local");
    el.pvpRoomForm?.classList.toggle("hidden", mode !== "room");
  }

  function formatPvpTerminationText(result, termination) {
    const wName = state.pvpWhiteName || "Beyaz";
    const bName = state.pvpBlackName || "Siyah";
    const reasonMap = {
      checkmate: "Şah Mat!",
      timeout: "Süre Bitti!",
      resign: "Teslim",
      stalemate: "Pat (Beraberlik)",
      agreement: "Anlaşmalı Beraberlik",
      insufficient: "Yetersiz Materyal (Beraberlik)",
      repetition: "Üç Kez Tekrar (Beraberlik)",
      fifty_moves: "50 Hamle Kuralı (Beraberlik)",
    };
    const rLabel = reasonMap[termination] || "";
    if (result === "1-0") return `🏆 ${wName} (Beyaz) Kazandı${rLabel ? ` — ${rLabel}` : "!"}`;
    if (result === "0-1") return `🏆 ${bName} (Siyah) Kazandı${rLabel ? ` — ${rLabel}` : "!"}`;
    return `🤝 Maç Berabere Bitti (½-½)${rLabel ? ` — ${rLabel}` : ""}`;
  }

  function renderPvpMoves() {
    if (!el.pvpMovesWrap) return;
    if (!state.pvpMoves.length) {
      el.pvpMovesWrap.innerHTML = `<div class="moves-empty">${
        state.pvpMode === "room" && state.pvpRoomStatus === "waiting"
          ? "Arkadaşın odaya katıldığında maç başlayacak…"
          : "İlk hamle bekleniyor…"
      }</div>`;
      return;
    }
    const frag = document.createDocumentFragment();
    for (let i = 0; i < state.pvpMoves.length; i += 2) {
      const wm = state.pvpMoves[i];
      const bm = state.pvpMoves[i + 1];
      const row = document.createElement("div");
      row.className = "pvp-move-row";
      const wLatest = i === state.pvpMoves.length - 1 ? "latest" : "";
      const bLatest = bm && i + 1 === state.pvpMoves.length - 1 ? "latest" : "";
      row.innerHTML = `
        <span class="pvp-move-num">${wm.move_number}.</span>
        <span class="pvp-move-san ${wLatest}">${fmtMove(wm)}</span>
        <span class="pvp-move-san ${bLatest}">${bm ? fmtMove(bm) : ""}</span>
      `;
      frag.appendChild(row);
    }
    el.pvpMovesWrap.innerHTML = "";
    el.pvpMovesWrap.appendChild(frag);
    el.pvpMovesWrap.scrollTop = el.pvpMovesWrap.scrollHeight;
  }

  function renderPvpHeaderAndControls() {
    if (!state.pvpActive) return;
    el.pvpMatchupTitle.textContent = `${state.pvpWhiteName} vs ${state.pvpBlackName}`;
    el.pvpModeBadge.textContent =
      state.pvpMode === "room" ? `Canlı Oda · ${state.pvpRoomCode}` : "Aynı Cihaz · 1v1";

    const { turn } = parseFenBoard(state.pvpFen);
    const turnName = turn === "white" ? `${state.pvpWhiteName} (Beyaz)` : `${state.pvpBlackName} (Siyah)`;

    if (state.pvpMode === "room" && state.pvpRoomStatus === "waiting") {
      el.pvpStatusText.textContent = "Arkadaşının katılması bekleniyor…";
    } else if (state.pvpGameOver) {
      el.pvpStatusText.textContent = "Maç tamamlandı";
    } else if (state.pvpMode === "room") {
      el.pvpStatusText.textContent =
        turn === state.pvpMyColor ? `Sıra sende (${turn === "white" ? "Beyaz" : "Siyah"})` : `Rakip düşünüyor (${turnName})`;
    } else {
      el.pvpStatusText.textContent = `Sıra: ${turnName}`;
    }

    const isWaiting = state.pvpMode === "room" && state.pvpRoomStatus === "waiting";
    el.pvpWaitingBox?.classList.toggle("hidden", !isWaiting);
    if (isWaiting && el.pvpRoomCodeDisplay) {
      el.pvpRoomCodeDisplay.textContent = state.pvpRoomCode;
      const lanIp = state.pvpNetInfo?.lan_ip || "";
      const port = state.pvpNetInfo?.port || window.location.port || 8765;
      const isLocal = ["127.0.0.1", "localhost"].includes(window.location.hostname);
      if (isLocal && lanIp && el.pvpLanLinkRow && el.pvpLanLinkText) {
        el.pvpLanLinkText.textContent = `Wi-Fi: http://${lanIp}:${port}/?oda=${state.pvpRoomCode}`;
        el.pvpLanLinkRow.classList.remove("hidden");
      } else {
        el.pvpLanLinkRow?.classList.add("hidden");
      }
    }

    const showDrawBanner =
      state.pvpMode === "room" &&
      !state.pvpGameOver &&
      state.pvpDrawOfferBy &&
      state.pvpDrawOfferBy !== state.pvpMyColor;
    el.pvpDrawOfferBanner?.classList.toggle("hidden", !showDrawBanner);

    el.pvpResultBanner?.classList.toggle("hidden", !state.pvpGameOver);
    if (state.pvpGameOver) {
      el.pvpResultTitle.textContent = formatPvpTerminationText(state.pvpResult, state.pvpTermination);
      if (el.pvpReviewBtn) {
        el.pvpReviewBtn.disabled = state.pvpMoves.length === 0;
      }
      if (el.pvpRematchBtn) {
        if (state.pvpMode === "room") {
          const voted = state.pvpRematchVotes.includes(state.pvpMyColor);
          el.pvpRematchBtn.textContent = voted
            ? `Rövanş Bekleniyor (${state.pvpRematchVotes.length}/2)`
            : state.pvpRematchVotes.length > 0
              ? "Rövanşı Kabul Et!"
              : "Rövanş";
        } else {
          el.pvpRematchBtn.textContent = "Rövanş (Renk Değiş)";
        }
      }
    }

    el.pvpUndoBtn?.classList.toggle("hidden", state.pvpMode === "room");
    if (el.pvpUndoBtn) el.pvpUndoBtn.disabled = state.pvpMoves.length === 0 || state.pvpBusy;
    if (el.pvpDrawBtn) el.pvpDrawBtn.disabled = state.pvpGameOver || isWaiting;
    if (el.pvpResignBtn) el.pvpResignBtn.disabled = state.pvpGameOver || isWaiting;
  }

  function enterPvpBlindUi() {
    stopAutoplay();
    stopSpeaking();
    clearUserDrawings(false);
    clearPremoves(false);
    if (el.coachEmotePopup) el.coachEmotePopup.classList.add("hidden");
    if (el.coachEmoteTray) el.coachEmoteTray.classList.add("hidden");
    if (state.vsActive) exitVsToLobby();

    state.pvpActive = true;
    state.selectedSq = null;
    el.vsLobby.classList.add("hidden");
    el.vsMatchView.classList.add("hidden");
    el.pvpMatchView.classList.remove("hidden");
    applyBodyThemeClasses();
    updateHeaderTitle();
  }

  function exitPvpToLobby({ silent = false } = {}) {
    stopPvpTimers();
    state.pvpActive = false;
    state.pvpBusy = false;
    state.pvpGameOver = false;
    state.pvpHasClock = false;
    state.pvpRoomCode = "";
    state.pvpRoomToken = "";
    state.pvpMyColor = null;
    state.pvpRoomStatus = "idle";
    state.pvpDrawOfferBy = null;
    state.pvpRematchVotes = [];
    clearUserDrawings(false);

    el.pvpMatchView?.classList.add("hidden");
    el.vsLobby?.classList.remove("hidden");
    applyBodyThemeClasses();
    renderPvpClocks();

    if (!silent) {
      if (state.moves.length === 0) {
        state.headers = { White: "Beyaz", Black: "Siyah", Event: "Satranç Stüdyosu", Result: "*" };
        state.flipped = false;
      }
      updateHeaderTitle();
      renderBoard();
      refreshLegalMoves();
    }
  }

  function startLocalPvpMatch({ swapNames = false } = {}) {
    showPvpLobbyError("");
    let wName = (el.pvpWhiteName?.value || "").trim() || "Oyuncu 1";
    let bName = (el.pvpBlackName?.value || "").trim() || "Oyuncu 2";
    if (swapNames) {
      [wName, bName] = [state.pvpBlackName, state.pvpWhiteName];
      if (el.pvpWhiteName) el.pvpWhiteName.value = wName;
      if (el.pvpBlackName) el.pvpBlackName.value = bName;
    }
    const tc = el.pvpLocalTime?.value || "none";
    const [baseMs, incMs] = PVP_TIME_MS[tc] || [0, 0];

    stopPvpTimers();
    state.pvpMode = "local";
    state.pvpWhiteName = wName;
    state.pvpBlackName = bName;
    state.pvpAutoFlip = !!el.pvpAutoFlip?.checked;
    state.pvpTimeControl = tc;
    state.pvpHasClock = baseMs > 0;
    state.pvpBaseMs = baseMs;
    state.pvpIncMs = incMs;
    state.pvpWhiteMs = baseMs;
    state.pvpBlackMs = baseMs;
    state.pvpClockStarted = false;
    state.pvpFen = START_FEN;
    state.pvpMoves = [];
    state.pvpGameOver = false;
    state.pvpResult = "*";
    state.pvpTermination = "";
    state.pvpRoomStatus = "playing";
    state.pvpDrawOfferBy = null;
    state.flipped = false;
    state.legalMoves = START_WHITE_LEGAL_MOVES;
    state.headers = {
      White: wName,
      Black: bName,
      Event: "Arkadaşla VS (Aynı Cihaz)",
      Result: "*",
    };

    enterPvpBlindUi();
    renderPvpHeaderAndControls();
    renderPvpMoves();
    renderBoard();
    playSound("game_start");
    if (state.pvpHasClock) startPvpClockLoop();
    refreshLegalMoves();
  }

  function finishLocalPvpGame(result, termination) {
    state.pvpGameOver = true;
    state.pvpResult = result;
    state.pvpTermination = termination;
    state.headers.Result = result;
    state.legalMoves = {};
    stopPvpTimers();
    playSound("game_end");
    renderPvpHeaderAndControls();
    renderBoard();
  }

  async function createPvpRoom() {
    showPvpLobbyError("");
    const hostName = (el.pvpHostName?.value || "").trim() || "Oyuncu 1";
    const tc = el.pvpRoomTime?.value || "none";
    try {
      const res = await fetch("/api/pvp/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          host_name: hostName,
          color_pref: state.pvpHostColor || "white",
          time_control: tc,
        }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "Oda kurulamadı.");
      state.pvpMode = "room";
      state.pvpRoomCode = data.room.code;
      state.pvpRoomToken = data.token;
      state.pvpNetInfo = data.net || null;
      state.pvpRoomVersion = 0;
      enterPvpBlindUi();
      applyPvpRoomSnapshot(data.room, { isInitial: true });
      schedulePvpPoll();
      showToast(`Oda kuruldu: ${data.room.code} — linki arkadaşına gönder!`);
    } catch (err) {
      showPvpLobbyError(err.message || "Oda oluşturulamadı.");
    }
  }

  async function joinPvpRoom() {
    showPvpLobbyError("");
    const code = (el.pvpJoinCodeInput?.value || "").trim().toUpperCase();
    const guestName = (el.pvpGuestName?.value || "").trim() || "Oyuncu 2";
    if (!code) {
      showPvpLobbyError("Lütfen arkadaşının paylaştığı oda kodunu gir.");
      return;
    }
    try {
      const res = await fetch("/api/pvp/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, guest_name: guestName }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "Odaya katılınamadı.");
      state.pvpMode = "room";
      state.pvpRoomCode = data.room.code;
      state.pvpRoomToken = data.token;
      state.pvpNetInfo = data.net || null;
      state.pvpRoomVersion = 0;
      enterPvpBlindUi();
      applyPvpRoomSnapshot(data.room, { isInitial: true });
      schedulePvpPoll();
      showToast(`${data.room.code} odasına katıldın — iyi oyunlar!`);
    } catch (err) {
      showPvpLobbyError(err.message || "Odaya katılınamadı.");
    }
  }

  function applyPvpRoomSnapshot(room, { isInitial = false } = {}) {
    const prevMoveCount = state.pvpMoves.length;
    const prevFen = state.pvpFen;
    const prevMyColor = state.pvpMyColor;
    const wasWaiting = state.pvpRoomStatus === "waiting";

    state.pvpRoomCode = room.code;
    state.pvpRoomStatus = room.status;
    state.pvpMyColor = room.my_color;
    state.pvpWhiteName = room.white_name;
    state.pvpBlackName = room.black_name;
    state.pvpHasClock = !!room.has_clock;
    state.pvpClockStarted = !!room.clock_started;
    state.pvpWhiteMs = room.white_ms || 0;
    state.pvpBlackMs = room.black_ms || 0;
    state.pvpLastTickAt = performance.now();
    state.pvpFen = room.fen;
    state.pvpMoves = room.moves || [];
    state.pvpGameOver = room.status === "finished";
    state.pvpResult = room.result || "*";
    state.pvpTermination = room.termination || "";
    state.pvpDrawOfferBy = room.draw_offer_by || null;
    state.pvpRematchVotes = room.rematch_votes || [];
    state.legalMoves = room.legal_moves || {};
    state.pvpRoomVersion = room.version || 0;
    state.headers = {
      White: room.white_name,
      Black: room.black_name,
      Event: `Arkadaşla VS (${room.code})`,
      Result: room.result || "*",
    };

    if (isInitial || (prevMyColor && prevMyColor !== room.my_color)) {
      state.flipped = room.my_color === "black";
    }

    if (wasWaiting && room.status === "playing") {
      playSound("game_start");
      showToast("Arkadaşın odaya katıldı — maç başladı!");
    }

    let animSpec = null;
    if (!isInitial && state.pvpMoves.length === prevMoveCount + 1) {
      const lm = state.pvpMoves[state.pvpMoves.length - 1];
      const beforePieces = parseFenBoard(prevFen).pieces;
      animSpec = {
        from: lm.from,
        to: lm.to,
        rook: lm.is_castling ? getCastlingRookSquares(lm, false) : null,
        isCapture: lm.is_capture,
        capturedPiece: lm.is_capture ? beforePieces[lm.to] || null : null,
        isCheckmate: lm.is_checkmate,
      };
      const isOppMv = Boolean(state.pvpMyColor && lm.color && lm.color !== state.pvpMyColor);
      playSound(classifyMoveSoundType(lm, { isOpponent: isOppMv }));
      if (lm.is_checkmate && state.soundPack === "chesscom") {
        setTimeout(() => playSound("game_end"), 155);
      }
    } else if (!isInitial && room.status === "finished" && prevMoveCount === state.pvpMoves.length) {
      playSound("game_end");
    }

    updateHeaderTitle();
    renderPvpHeaderAndControls();
    renderPvpMoves();
    renderBoard(animSpec);
    if (state.pvpHasClock && !state.pvpClockTimer && !state.pvpGameOver) {
      startPvpClockLoop();
    }
  }

  function schedulePvpPoll() {
    if (state.pvpPollTimer) clearTimeout(state.pvpPollTimer);
    if (!state.pvpActive || state.pvpMode !== "room" || !state.pvpRoomCode) return;
    const delay = state.pvpGameOver ? 1100 : 550;
    state.pvpPollTimer = setTimeout(async () => {
      if (!state.pvpActive || state.pvpMode !== "room") return;
      try {
        const res = await fetch(
          `/api/pvp/room/${encodeURIComponent(state.pvpRoomCode)}?token=${encodeURIComponent(state.pvpRoomToken)}`
        );
        const data = await res.json();
        if (!state.pvpActive || state.pvpMode !== "room") return;
        if (!data.ok) {
          showToast("Oda kapatıldı.");
          exitPvpToLobby();
          return;
        }
        if (data.room.version !== state.pvpRoomVersion) {
          applyPvpRoomSnapshot(data.room);
        } else {
          state.pvpWhiteMs = data.room.white_ms || state.pvpWhiteMs;
          state.pvpBlackMs = data.room.black_ms || state.pvpBlackMs;
          state.pvpLastTickAt = performance.now();
          renderPvpClocks();
        }
      } catch {
        // transient hiccup
      }
      schedulePvpPoll();
    }, delay);
  }

  async function handlePvpBoardMove(uci) {
    if (!state.pvpActive || state.pvpGameOver || state.pvpBusy) return;
    state.selectedSq = null;
    clearUserDrawings(false);

    if (state.pvpMode === "local") {
      const fenBefore = state.pvpFen;
      const beforePieces = parseFenBoard(fenBefore).pieces;
      state.pvpBusy = true;
      try {
        const res = await fetch("/api/pvp/local-move", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ fen: fenBefore, uci }),
        });
        const data = await res.json();
        state.pvpBusy = false;
        if (!data.ok || !state.pvpActive) {
          renderBoard();
          return;
        }
        const mv = data.move;
        if (state.pvpHasClock) {
          if (state.pvpClockStarted && state.pvpIncMs > 0) {
            if (mv.color === "white") state.pvpWhiteMs += state.pvpIncMs;
            else state.pvpBlackMs += state.pvpIncMs;
          }
          state.pvpClockStarted = true;
          state.pvpLastTickAt = performance.now();
        }
        state.pvpFen = data.fen;
        state.pvpMoves.push(mv);
        state.legalMoves = data.legal_moves || {};

        playSound(classifyMoveSoundType(mv, { isOpponent: mv.color === "black" }));
        const animSpec = {
          from: mv.from,
          to: mv.to,
          rook: mv.is_castling ? getCastlingRookSquares(mv, false) : null,
          isCapture: mv.is_capture,
          capturedPiece: mv.is_capture ? beforePieces[mv.to] || null : null,
          isCheckmate: mv.is_checkmate,
        };

        if (data.game_over) {
          finishLocalPvpGame(data.result, data.termination);
        } else {
          if (state.pvpAutoFlip) {
            state.flipped = data.turn === "black";
          }
          renderPvpHeaderAndControls();
        }
        renderPvpMoves();
        renderBoard(animSpec);
      } catch {
        state.pvpBusy = false;
        renderBoard();
      }
      return;
    }

    if (state.pvpRoomStatus !== "playing") return;
    const { turn } = parseFenBoard(state.pvpFen);
    if (turn !== state.pvpMyColor) return;
    state.pvpBusy = true;
    try {
      const res = await fetch("/api/pvp/move", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: state.pvpRoomCode,
          token: state.pvpRoomToken,
          uci,
        }),
      });
      const data = await res.json();
      state.pvpBusy = false;
      if (!data.ok) {
        showToast(data.error || "Hamle geçersiz.");
        renderBoard();
        return;
      }
      applyPvpRoomSnapshot(data.room);
    } catch {
      state.pvpBusy = false;
      showToast("Hamle gönderilemedi.");
      renderBoard();
    }
  }

  async function sendPvpRoomAction(action) {
    if (!state.pvpActive || state.pvpMode !== "room" || !state.pvpRoomCode) return;
    try {
      const res = await fetch("/api/pvp/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: state.pvpRoomCode,
          token: state.pvpRoomToken,
          action,
        }),
      });
      const data = await res.json();
      if (!data.ok) {
        showToast(data.error || "İşlem başarısız.");
        return;
      }
      if (data.room?.aborted) {
        showToast("Oda iptal edildi.");
        exitPvpToLobby();
        return;
      }
      applyPvpRoomSnapshot(data.room);
    } catch {
      showToast("Sunucuya ulaşılamadı.");
    }
  }

  function buildPvpPgn() {
    const lines = [
      `[Event "${state.pvpMode === "room" ? `Arkadaşla VS (${state.pvpRoomCode})` : "Arkadaşla VS"}"]`,
      `[White "${state.pvpWhiteName}"]`,
      `[Black "${state.pvpBlackName}"]`,
      `[Result "${state.pvpResult || "*"}"]`,
      "",
    ];
    const parts = [];
    for (const m of state.pvpMoves) {
      parts.push(m.color === "white" ? `${m.move_number}. ${m.san}` : m.san);
    }
    if (state.pvpResult && state.pvpResult !== "*") parts.push(state.pvpResult);
    lines.push(parts.join(" ").trim());
    return lines.join("\n");
  }

  function reviewPvpGame() {
    if (!state.pvpMoves.length) {
      showToast("İncelenecek hamle yok.");
      return;
    }
    const pgn = buildPvpPgn();
    exitPvpToLobby({ silent: true });
    el.movesInput.value = pgn;
    el.fenInput.value = "";
    state.currentSource = "manual";
    startAnalysis();
  }

  // --- VS MATCH ARENA (15 +200 Elo Bots + 10 Real Grandmasters + Live Dynamic Turkish Coach Chat) ---
  async function loadVsOpponents() {
    try {
      state.vsBeaten = JSON.parse(localStorage.getItem("sf_vs_beaten") || "{}");
    } catch {
      state.vsBeaten = {};
    }
    try {
      const res = await fetch("/api/vs/opponents");
      const data = await res.json();
      if (!data.ok) return;
      state.vsOpponents = { bots: data.bots || [], grandmasters: data.grandmasters || [] };
      renderVsLobby();
    } catch {
      // ignore
    }
  }

  function renderVsLobby() {
    if (el.vsGmList) {
      el.vsGmList.innerHTML = "";
      for (const gm of state.vsOpponents.grandmasters || []) {
        const beaten = !!state.vsBeaten[gm.id];
        const card = document.createElement("div");
        card.className = "gm-card";
        card.innerHTML = `
          <div class="gm-av">${window.getOpponentAvatar(gm)}</div>
          <div class="gm-info">
            <div class="gm-top">
              <span class="gm-name">${gm.name}</span>
              <span class="elo-badge">${gm.elo} Elo</span>
              ${beaten ? `<span class="bot-beaten-pill">Yenildi</span>` : ""}
            </div>
            <div class="gm-sub">${gm.rank} · ${gm.era}</div>
            <div class="gm-desc">${gm.desc}</div>
          </div>
          <button type="button" class="btn-xs primary play-vs-btn">Oyna</button>
        `;
        card.addEventListener("click", () => startVsMatch(gm));
        card.querySelector(".play-vs-btn").addEventListener("click", (ev) => {
          ev.stopPropagation();
          startVsMatch(gm);
        });
        el.vsGmList.appendChild(card);
      }
    }

    if (el.vsBotGrid) {
      el.vsBotGrid.innerHTML = "";
      for (const bot of state.vsOpponents.bots || []) {
        const beaten = !!state.vsBeaten[bot.id];
        const pct = Math.min(100, Math.max(8, Math.round(((bot.elo - 200) / 3000) * 100)));
        const card = document.createElement("div");
        card.className = `bot-card ${beaten ? "beaten" : ""}`;
        card.dataset.botId = bot.id;
        card.title = bot.desc;
        card.innerHTML = `
          <div class="bot-card-top">
            <div class="bot-card-av">${window.getOpponentAvatar(bot)}</div>
            <div class="bot-card-meta">
              <div class="bot-card-name">${bot.name}</div>
              <div class="bot-card-rank">${bot.rank}</div>
            </div>
          </div>
          <div class="bot-card-desc">${bot.desc}</div>
          <div class="bot-tier-bar"><div class="bot-tier-fill" style="width:${pct}%;background:${bot.color}"></div></div>
          <div class="bot-card-foot">
            ${beaten ? `<span class="bot-beaten-pill">✓ Yenildi</span>` : `<span class="bot-elo-tag" style="color:${bot.color}">${bot.elo} Elo</span>`}
            <button type="button" class="btn-xs primary play-bot-btn">Oyna</button>
          </div>
        `;
        card.addEventListener("click", () => startVsMatch(bot));
        card.querySelector(".play-bot-btn").addEventListener("click", (ev) => {
          ev.stopPropagation();
          startVsMatch(bot);
        });
        el.vsBotGrid.appendChild(card);
      }
    }
  }

  function appendVsChat(senderType, senderName, avatarHtml, text, badgeHtml = "") {
    if (!el.vsChatFeed) return;
    const clean = fmtCommentText(text);
    const wrap = document.createElement("div");
    wrap.className = `chat-msg ${senderType}`;
    wrap.innerHTML = `
      <div class="chat-mini-av">${avatarHtml}</div>
      <div class="chat-bubble">
        <div class="chat-meta"><span>${senderName}</span>${badgeHtml}</div>
        <div>${clean}</div>
      </div>
    `;
    el.vsChatFeed.appendChild(wrap);
    el.vsChatFeed.scrollTop = el.vsChatFeed.scrollHeight;
  }

  function renderVsMovesStrip() {
    if (!el.vsMovesStrip) return;
    if (!state.vsHistory.length) {
      el.vsMovesStrip.textContent = "Henüz hamle yapılmadı.";
      return;
    }
    const parts = [];
    for (let i = 0; i < state.vsHistory.length; i++) {
      const m = state.vsHistory[i];
      const txt = fmtMove(m);
      parts.push(m.color === "white" ? `${m.move_number}. ${txt}` : txt);
    }
    el.vsMovesStrip.textContent = parts.join(" ");
    el.vsMovesStrip.scrollTop = el.vsMovesStrip.scrollHeight;
  }

  function setVsBotSpeed(speedKey) {
    if (!["fast", "normal", "calm", "slow"].includes(speedKey)) speedKey = "normal";
    state.vsBotSpeed = speedKey;
    localStorage.setItem("sf_vs_speed", speedKey);
    document.querySelectorAll("#vsSpeedPicker .seg-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.vsspeed === speedKey);
    });
    if (el.vsInMatchSpeed) el.vsInMatchSpeed.value = speedKey;
  }

  function getBotThinkDelayMs() {
    // Natural randomized thinking time range per speed preset
    const ranges = {
      fast: [350, 650],
      normal: [1450, 2450],
      calm: [2600, 3800],
      slow: [3900, 5200],
    };
    const [minMs, maxMs] = ranges[state.vsBotSpeed] || ranges.normal;
    return Math.round(minMs + Math.random() * (maxMs - minMs));
  }

  function startVsMatch(opponent, opts = {}) {
    stopAutoplay();
    state.vsMatchSeq++;
    closeOpeningStudioUI();
    state.vsActive = true;
    state.vsOpponent = opponent;
    const requestedColor = opts.userColor || state.vsPreferredColor;
    state.vsUserColor =
      requestedColor === "random"
        ? Math.random() < 0.5 ? "white" : "black"
        : requestedColor;
    state.flipped = state.vsUserColor === "black";
    state.vsFen = opts.startFen || START_FEN;
    state.vsHistory = Array.isArray(opts.preMoves) ? [...opts.preMoves] : [];
    state.vsEval = { win_pct: 50, bar_pct: 50, display: "0.00" };
    state.vsThinking = false;
    state.vsGameOver = false;
    state.vsHintArrow = null;
    state.vsOptimisticMove = null;
    state.premoveQueue = [];
    state.premoveSelectedSq = null;
    clearUserDrawings(false);
    state.selectedSq = null;
    const startTurn = parseFenBoard(state.vsFen).turn;
    state.legalMoves = state.vsFen === START_FEN && state.vsUserColor === "white" ? START_WHITE_LEGAL_MOVES : {};

    state.headers = {
      White: state.vsUserColor === "white" ? "Sen" : opponent.name,
      Black: state.vsUserColor === "black" ? "Sen" : opponent.name,
      Event: opts.openingLabel
        ? `Açılış Pratik VS (${opts.openingLabel}) — ${opponent.name}`
        : `VS Maç — ${opponent.name} (${opponent.elo} Elo)`,
      Result: "*",
    };

    el.vsLobby.classList.add("hidden");
    el.vsMatchView.classList.remove("hidden");
    el.vsResultBanner.classList.add("hidden");
    el.vsRetryBanner?.classList.add("hidden");
    el.vsActiveAvatar.innerHTML = window.getOpponentAvatar(opponent);
    el.vsActiveName.textContent = opponent.name;
    el.vsActiveElo.textContent = `${opponent.elo} Elo`;
    el.vsChatFeed.innerHTML = "";
    renderVsMovesStrip();
    updateHeaderTitle();

    const coach = getCurrentCoach();
    const startBanter = opts.openingLabel
      ? `${opts.openingLabel} konumundan harika bir düello! Bakalım bu açılışı ortaoyunda nasıl sürdüreceksin.`
      : opponent.banter?.start || `${opponent.elo} Elo seviyesinde hazırım! Güzel bir maç olsun.`;
    appendVsChat("opponent", opponent.name, window.getOpponentAvatar(opponent), startBanter);
    const coachStart = opts.openingLabel
      ? `${opts.openingLabel} konumundan ${opponent.name} (${opponent.elo} Elo) ile pratik maç başladı! Planına sadık kal — her hamlede yanındayım.`
      : `${opponent.name} (${opponent.elo} Elo) ile maça başladık! Merkeze hâkim ol, taşlarını hızlı geliştir — her hamlede yanındayım.`;
    appendVsChat("coach", coach.name, coach.avatar, coachStart);
    setStageCoachMessage(coachStart, { tag: `VS · ${opponent.name} (${opponent.elo})`, tagColor: "#10b981", speak: true });
    if (state.voiceCoachOn && startBanter) {
      enqueueSpeech(commentToSpokenTurkish(startBanter), { ...getOpponentVoiceSpec(opponent), clearFirst: false });
    }

    renderBoard();
    playSound("game_start");

    if (startTurn !== state.vsUserColor) {
      requestVsBotMove();
    } else {
      el.vsStatusText.textContent = opts.openingLabel
        ? `Sıra sende — ${opts.openingLabel} konumundan hamleni oyna!`
        : "Sıra sende — Beyaz ile ilk hamleni oyna!";
      refreshLegalMoves();
    }
  }

  async function handleVsPlayerMove(uci, opts = {}) {
    if (!state.vsActive || state.vsThinking || state.vsGameOver) return;
    const { turn } = parseFenBoard(state.vsFen);
    if (turn !== state.vsUserColor) return;

    const mySeq = state.vsMatchSeq;
    const fenBefore = state.vsFen;
    const beforePieces = parseFenBoard(fenBefore).pieces;
    const fromSq = uci.slice(0, 2);
    const toSq = uci.slice(2, 4);
    const promo = uci.length > 4 ? uci[4] : null;
    const movedPiece = beforePieces[fromSq];
    const isCastleOpt =
      (movedPiece === "K" || movedPiece === "k") &&
      Math.abs(FILES.indexOf(fromSq[0]) - FILES.indexOf(toSq[0])) === 2;
    const isCapOpt = !!beforePieces[toSq] || (movedPiece && movedPiece.toLowerCase() === "p" && fromSq[0] !== toSq[0]);

    state.selectedSq = null;
    state.vsHintArrow = null;
    state.vsThinking = true;
    clearUserDrawings(false);
    el.vsRetryBanner?.classList.add("hidden");

    // Optimistic instant piece glide (0ms lag — lets user chain premoves immediately!)
    state.vsOptimisticMove = { from: fromSq, to: toSq, uci, promotion: promo };
    const optAnimSpec = {
      from: fromSq,
      to: toSq,
      rook: isCastleOpt ? getCastlingRookSquares({ from: fromSq, to: toSq }, false) : null,
      isCapture: isCapOpt,
      capturedPiece: isCapOpt ? beforePieces[toSq] || null : null,
      isCheckmate: false,
    };
    playSound(isCastleOpt ? "castle" : promo ? "promote" : isCapOpt ? "capture" : "move");
    renderBoard(optAnimSpec);
    updateVsPremoveStatus();
    if (state.premoveQueue.length === 0) {
      el.vsStatusText.textContent = opts.isPremove ? "Ön hamle oynandı — değerlendiriliyor…" : "Hamlen değerlendiriliyor…";
    }

    try {
      const res = await fetch("/api/vs/player-move", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fen: fenBefore, uci, opponent_id: state.vsOpponent.id }),
      });
      const data = await res.json();
      if (!state.vsActive || mySeq !== state.vsMatchSeq) {
        state.vsOptimisticMove = null;
        return;
      }
      if (!data.ok) {
        state.vsOptimisticMove = null;
        state.vsThinking = false;
        clearPremoves(false);
        el.vsStatusText.textContent = "Sıra sende!";
        showToast(data.error || "Hamle geçersiz veya değerlendirilemedi.");
        renderBoard();
        return;
      }

      const mv = data.move;
      state.vsOptimisticMove = null;
      state.vsFen = data.fen;
      state.vsEval = mv.eval_after;
      state.legalMoves = data.legal_moves || {};
      state.vsHistory.push(mv);

      // Play special reaction sound if checkmate / blunder / brilliant (normal move already sounded optimistically)
      if (mv.is_checkmate || mv.is_check || (mv.classification && state.customSounds[mv.classification])) {
        playMoveReactionSound(mv);
      }
      renderBoard(mv.is_checkmate ? { from: mv.from, to: mv.to, isCapture: false, isCheckmate: true } : null);
      renderVsMovesStrip();

      const coach = getCurrentCoach();
      const dynamicLine = (mv.comment || "").trim();
      const badgeHtml = `<span class="mini-badge" style="background:${mv.class_color}">${mv.class_symbol}</span>`;
      appendVsChat("coach", coach.name, coach.avatar, dynamicLine, badgeHtml);
      setStageCoachMessage(dynamicLine, {
        tag: `${fmtMove(mv)} · ${mv.class_label}`,
        tagColor: mv.class_color,
        speak: true,
        queue: false,
      });
      triggerMoveReactionEmote(mv, { isPlayerMove: true });

      if (data.opponent_banter) {
        appendVsChat("opponent", state.vsOpponent.name, window.getOpponentAvatar(state.vsOpponent), data.opponent_banter);
        if (state.voiceCoachOn) {
          enqueueSpeech(commentToSpokenTurkish(data.opponent_banter), {
            ...getOpponentVoiceSpec(state.vsOpponent),
            clearFirst: false,
          });
        }
      }

      if (data.game_over) {
        finishVsMatch(data.result, mv.is_checkmate ? "user_win" : "draw");
        return;
      }

      await requestVsBotMove();
    } catch (err) {
      state.vsOptimisticMove = null;
      state.vsThinking = false;
      clearPremoves(false);
      el.vsStatusText.textContent = "Bağlantı hatası — hamleni tekrar deneyebilirsin.";
      showToast(`Hamle gönderilemedi: ${err?.message || "Sunucu hatası"}`);
      renderBoard();
    }
  }

  async function requestVsBotMove() {
    if (!state.vsActive || state.vsGameOver) return;
    const mySeq = state.vsMatchSeq;
    state.vsThinking = true;
    el.vsRetryBanner?.classList.add("hidden");
    updateVsPremoveStatus();
    el.vsStatusText.classList.add("thinking");

    const fenBefore = state.vsFen;
    const beforePieces = parseFenBoard(fenBefore).pieces;
    const targetDelay = getBotThinkDelayMs();
    const waitPromise = new Promise((resolve) => setTimeout(resolve, targetDelay));

    try {
      const fetchPromise = fetch("/api/vs/bot-move", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fen: fenBefore, opponent_id: state.vsOpponent.id }),
      }).then((r) => r.json());

      const [data] = await Promise.all([fetchPromise, waitPromise]);
      if (!state.vsActive || mySeq !== state.vsMatchSeq) {
        state.vsThinking = false;
        el.vsStatusText.classList.remove("thinking");
        return;
      }
      if (!data.ok) {
        state.vsThinking = false;
        el.vsStatusText.classList.remove("thinking");
        el.vsStatusText.textContent = "Rakip hamlesi alınamadı — Tekrar Dene'ye tıkla.";
        if (el.vsRetryMsg) el.vsRetryMsg.textContent = data.error || "Rakip hamlesi alınamadı.";
        el.vsRetryBanner?.classList.remove("hidden");
        showToast(data.error || "Rakip hamlesi sırasında hata oluştu.");
        return;
      }
      el.vsStatusText.classList.remove("thinking");

      if (data.uci) {
        const prevFullMove = parseInt(fenBefore.split(" ")[5] || "1", 10);
        const botColor = fenBefore.split(" ")[1] === "w" ? "white" : "black";
        const botMoveRec = {
          fen_before: fenBefore,
          fen_after: data.fen,
          uci: data.uci,
          san: data.san,
          tr_san: data.tr_san,
          from: data.from,
          to: data.to,
          color: botColor,
          move_number: prevFullMove,
          is_capture: data.is_capture,
          is_castling: data.is_castling,
          is_check: data.is_check,
          is_checkmate: data.is_checkmate,
        };
        state.vsHistory.push(botMoveRec);
        state.vsFen = data.fen;
        if (data.eval_after) state.vsEval = data.eval_after;
        state.legalMoves = data.legal_moves || {};

        const animSpec = {
          from: data.from,
          to: data.to,
          rook: data.is_castling ? getCastlingRookSquares(data, false) : null,
          isCapture: data.is_capture,
          capturedPiece: data.is_capture ? beforePieces[data.to] || null : null,
          isCheckmate: data.is_checkmate,
        };
        playMoveReactionSound(data, { isOpponent: true });
        renderBoard(animSpec);
        renderVsMovesStrip();

        if (data.bot_comment) {
          const coach = getCurrentCoach();
          appendVsChat("coach", coach.name, coach.avatar, data.bot_comment, `<span class="mini-badge" style="background:#38bdf8">♟</span>`);
          setStageCoachMessage(data.bot_comment, {
            tag: `${state.vsOpponent.name} · ${fmtMove(botMoveRec)}`,
            tagColor: "#38bdf8",
            speak: true,
            queue: true,
          });
        }

        if (data.banter) {
          appendVsChat("opponent", state.vsOpponent.name, window.getOpponentAvatar(state.vsOpponent), data.banter);
          if (state.voiceCoachOn) {
            enqueueSpeech(commentToSpokenTurkish(data.banter), {
              ...getOpponentVoiceSpec(state.vsOpponent),
              clearFirst: false,
            });
          }
        }
      }

      state.vsThinking = false;
      if (data.game_over) {
        const resStr = data.is_checkmate
          ? (state.vsUserColor === "white" ? "0-1" : "1-0")
          : "1/2-1/2";
        finishVsMatch(resStr, data.is_checkmate ? "bot_win" : "draw");
      } else if (!tryExecuteNextPremove()) {
        el.vsStatusText.textContent = "Sıra sende — hamleni oyna!";
      }
    } catch (err) {
      state.vsThinking = false;
      el.vsStatusText.classList.remove("thinking");
      el.vsStatusText.textContent = "Rakip yanıt veremedi — Tekrar Dene'ye tıkla.";
      if (el.vsRetryMsg) el.vsRetryMsg.textContent = err?.message || "Sunucuya ulaşılamadı.";
      el.vsRetryBanner?.classList.remove("hidden");
      showToast("Rakip hamlesi alınamadı, Tekrar Dene'ye tıklayabilirsin.");
    }
  }

  function finishVsMatch(resultStr, outcome) {
    state.vsGameOver = true;
    state.vsThinking = false;
    state.vsOptimisticMove = null;
    state.premoveQueue = [];
    state.premoveSelectedSq = null;
    state.headers.Result = resultStr;
    el.vsResultBanner.classList.remove("hidden");
    const lastVsMove = state.vsHistory[state.vsHistory.length - 1];
    if (!lastVsMove?.is_checkmate) {
      playSound("game_end");
    }

    const opp = state.vsOpponent;
    let title = "Maç Berabere Bitti (½-½)";
    if (outcome === "user_win") {
      title = `🏆 Tebrikler! ${opp.name} (${opp.elo} Elo) rakibini yendin!`;
      state.vsBeaten[opp.id] = (state.vsBeaten[opp.id] || 0) + 1;
      localStorage.setItem("sf_vs_beaten", JSON.stringify(state.vsBeaten));
      renderVsLobby();
      setStageCoachMessage(`İnanılmaz! ${opp.name} (${opp.elo} Elo) karşısında harika bir galibiyet aldın!`, {
        tag: "🏆 Galibiyet!",
        tagColor: "#22c55e",
        speak: true,
      });
      showCoachEmote("king_win", "Şah Mat Zaferi! 🏆", { confetti: true, duration: 4500 });
    } else if (outcome === "bot_win") {
      title = `${opp.name} (${opp.elo} Elo) kazandı — Maçı analiz edip nerede kırıldığını görelim!`;
      setStageCoachMessage("Üzülme, her yenilgi en iyi derstir! 'Maçı Analiz Et' ile dönüm noktalarına birlikte bakalım.", {
        tag: "Maç Bitti",
        tagColor: "#f59e0b",
        speak: true,
      });
      showCoachEmote("king_cry", "Mat Oldun 😭", { duration: 4200 });
    } else {
      setStageCoachMessage("Sağlam mücadele, maç berabere bitti!", { tag: "Beraberlik", tagColor: "#94a3b8" });
      showCoachEmote("king_cool", "Berabere 🤝", { duration: 3000 });
    }

    el.vsResultTitle.textContent = title;
    el.vsStatusText.textContent = "Maç tamamlandı";

    if (outcome === "user_win" && opp.type === "bot" && opp.elo < 3200) {
      el.vsNextEloBtn.classList.remove("hidden");
      el.vsNextEloBtn.textContent = `⬆ ${opp.elo + 200} Elo'ya Çık`;
    } else {
      el.vsNextEloBtn.classList.add("hidden");
    }
  }

  function exportVsToAnalysis() {
    if (!state.vsHistory.length) {
      showToast("Analiz edilecek hamle yok.");
      return;
    }
    const movesText = state.vsHistory
      .map((m) => (m.color === "white" ? `${m.move_number}. ${m.san}` : m.san))
      .join(" ");
    const oppElo = state.vsOpponent?.elo;
    const eloLines = oppElo
      ? state.vsUserColor === "white"
        ? `[BlackElo "${oppElo}"]\n`
        : `[WhiteElo "${oppElo}"]\n`
      : "";
    const pgn = `[Event "${state.headers.Event}"]\n[White "${state.headers.White}"]\n[Black "${state.headers.Black}"]\n${eloLines}[Result "${state.headers.Result}"]\n\n${movesText}`;
    el.movesInput.value = pgn;
    el.fenInput.value = "";
    state.currentSource = "manual";
    state.vsActive = false;
    el.vsMatchView.classList.add("hidden");
    el.vsLobby.classList.remove("hidden");
    startAnalysis();
  }

  // --- Custom Voice Sample Upload + Pitch Auto-Calibration ---
  async function analyzeAudioPitchHz(arrayBuffer) {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
      const ch = decoded.getChannelData(0);
      const sr = decoded.sampleRate;
      const frameSize = 2048;
      const minLag = Math.floor(sr / 340);
      const maxLag = Math.floor(sr / 70);
      const pitches = [];

      const step = Math.floor(sr * 0.12);
      const maxSamples = Math.min(ch.length - frameSize, sr * 12);
      for (let start = 0; start < maxSamples; start += step) {
        let rms = 0;
        for (let i = 0; i < frameSize; i++) rms += ch[start + i] * ch[start + i];
        rms = Math.sqrt(rms / frameSize);
        if (rms < 0.02) continue;

        let bestLag = -1;
        let bestCorr = 0;
        for (let lag = minLag; lag <= maxLag; lag++) {
          let corr = 0;
          for (let i = 0; i < frameSize - lag; i += 2) {
            corr += ch[start + i] * ch[start + i + lag];
          }
          if (corr > bestCorr) {
            bestCorr = corr;
            bestLag = lag;
          }
        }
        if (bestLag > 0) pitches.push(sr / bestLag);
      }
      ctx.close();
      if (!pitches.length) return 135;
      pitches.sort((a, b) => a - b);
      return pitches[Math.floor(pitches.length / 2)];
    } catch {
      return 135;
    }
  }

  async function loadVoiceProfile() {
    try {
      const r = await fetch("/api/voice-profile");
      const d = await r.json();
      if (!d.ok) return;
      renderVoiceProfileState(d.profile, d.xtts);
    } catch {
      // ignore
    }
  }

  function renderVoiceProfileState(prof, xtts) {
    state.voiceProfile = prof;
    if (prof && prof.configured) {
      el.optCustomVoice.hidden = false;
      const hasXtts = !!(prof.xtts_url && prof.xtts_url.trim());
      el.optCustomVoice.textContent = hasXtts
        ? `🎤 ${prof.name || "Sabo (XTTS-v2 Klon)"}`
        : `🎤 ${prof.name || "Özel Sesim"} (${prof.detected_hz ? prof.detected_hz + " Hz" : "Eşleştirildi"})`;
      if (hasXtts && xtts?.ready) {
        el.voiceProfileBadge.textContent = "XTTS-v2 GPU Aktif";
      } else if (hasXtts && xtts?.loading) {
        el.voiceProfileBadge.textContent = "XTTS-v2 Yükleniyor…";
      } else if (hasXtts) {
        el.voiceProfileBadge.textContent = "XTTS-v2 Hazır";
      } else {
        el.voiceProfileBadge.textContent = `Hazır · ${prof.detected_hz || "?"} Hz`;
      }
      el.voiceProfileInfo.classList.remove("hidden");
      const baseLabel = prof.mapped_voice === "tr-TR-EmelNeural" ? "Emel" : "Ahmet";
      el.voiceProfileSummary.textContent = hasXtts
        ? `${prof.original_name} → Yerel XTTS-v2 GPU Klon (${prof.detected_hz || 142.9} Hz · 14 klip)`
        : `${prof.original_name} → ${prof.detected_hz} Hz (${baseLabel}, ${prof.mapped_pitch >= 0 ? "+" : ""}${prof.mapped_pitch} Hz)`;
      if (prof.xtts_url) el.xttsBridgeUrl.value = prof.xtts_url;
      if (state.voiceId === "custom_profile") {
        el.voiceSelect.value = "custom_profile";
      }
    } else {
      el.optCustomVoice.hidden = true;
      el.voiceProfileBadge.textContent = "Yüklü değil";
      el.voiceProfileInfo.classList.add("hidden");
      if (state.voiceId === "custom_profile") {
        state.voiceId = "tr-TR-AhmetNeural";
        el.voiceSelect.value = state.voiceId;
      }
    }
  }

  // --- Online Game Import (Chess.com / Lichess) with Abort, Auto-Retry & Direct Browser CORS Fallback ---
  let importReqAbort = null;
  let importReqSeq = 0;

  function setImportPlatform(plat) {
    state.importPlatform = plat;
    $("platChesscom").classList.toggle("active", plat === "chesscom");
    $("platLichess").classList.toggle("active", plat === "lichess");
    localStorage.setItem("sf_import_plat", plat);
  }

  function _formatImportDate(tsSec) {
    if (!tsSec) return "";
    try {
      const d = new Date(tsSec * 1000);
      const pad = (n) => String(n).padStart(2, "0");
      return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
    } catch {
      return "";
    }
  }

  async function fetchChesscomDirectBrowser(username, limit, signal) {
    const clean = username.trim().toLowerCase();
    const archRes = await fetch(`https://api.chess.com/pub/player/${encodeURIComponent(clean)}/games/archives`, {
      signal,
      headers: { Accept: "application/json" },
    });
    if (archRes.status === 404) throw new Error("Kullanıcı adı bulunamadı. Lütfen kullanıcı adını kontrol edin.");
    if (archRes.status === 429) throw new Error("Çok fazla istek gönderildi. Lütfen birkaç saniye bekleyip tekrar deneyin.");
    if (!archRes.ok) throw new Error(`Chess.com yanıt vermedi (HTTP ${archRes.status}).`);
    const archData = await archRes.json();
    const archives = archData.archives || [];
    if (!archives.length) throw new Error(`'${username}' kullanıcısı için kayıtlı maç bulunamadı.`);

    const collected = [];
    for (const url of archives.slice(-3).reverse()) {
      const mRes = await fetch(url, { signal, headers: { Accept: "application/json" } });
      if (!mRes.ok) continue;
      const mData = await mRes.json();
      const rawGames = mData.games || [];
      for (let i = rawGames.length - 1; i >= 0; i--) {
        const g = rawGames[i];
        if (g.rules && g.rules !== "chess") continue;
        if (!g.pgn || !g.pgn.trim()) continue;
        const w = g.white || {};
        const b = g.black || {};
        const wName = w.username || "Beyaz";
        const bName = b.username || "Siyah";
        const userColor = wName.toLowerCase() === clean ? "white" : "black";
        let result = "1/2-1/2";
        let outcome = "draw";
        if (w.result === "win") {
          result = "1-0";
          outcome = userColor === "white" ? "win" : "loss";
        } else if (b.result === "win") {
          result = "0-1";
          outcome = userColor === "black" ? "win" : "loss";
        }
        const tc = (g.time_class || "rapid");
        collected.push({
          id: g.uuid || g.url || String(g.end_time || collected.length),
          platform: "chesscom",
          white: wName,
          black: bName,
          white_elo: w.rating,
          black_elo: b.rating,
          user_color: userColor,
          user_outcome: outcome,
          result,
          time_class: tc.charAt(0).toUpperCase() + tc.slice(1),
          time_control: g.time_control || "",
          date: _formatImportDate(g.end_time),
          url: g.url || "",
          opening: "",
          pgn: g.pgn,
        });
        if (collected.length >= limit) return collected;
      }
    }
    if (!collected.length) throw new Error(`'${username}' için standart satranç maçı bulunamadı.`);
    return collected;
  }

  async function fetchLichessDirectBrowser(username, limit, signal) {
    const clean = username.trim();
    const url = `https://lichess.org/api/games/user/${encodeURIComponent(clean)}?max=${limit}&pgnInJson=true&opening=true&clocks=false&evals=false&perfType=bullet,blitz,rapid,classical,correspondence`;
    const res = await fetch(url, { signal, headers: { Accept: "application/x-ndjson" } });
    if (res.status === 404) throw new Error("Kullanıcı adı bulunamadı. Lütfen kullanıcı adını kontrol edin.");
    if (res.status === 429) throw new Error("Çok fazla istek gönderildi. Lütfen birkaç saniye bekleyip tekrar deneyin.");
    if (!res.ok) throw new Error(`Lichess yanıt vermedi (HTTP ${res.status}).`);
    const text = await res.text();
    const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
    const collected = [];
    const low = clean.toLowerCase();
    for (const ln of lines) {
      let g;
      try { g = JSON.parse(ln); } catch { continue; }
      if (g.variant && g.variant !== "standard") continue;
      if (!g.pgn || !g.pgn.trim()) continue;
      const wObj = g.players?.white || {};
      const bObj = g.players?.black || {};
      const wName = wObj.user?.name || (wObj.aiLevel ? "AI" : "Anonim");
      const bName = bObj.user?.name || (bObj.aiLevel ? "AI" : "Anonim");
      const userColor = wName.toLowerCase() === low ? "white" : "black";
      let result = "1/2-1/2";
      let outcome = "draw";
      if (g.winner === "white") {
        result = "1-0";
        outcome = userColor === "white" ? "win" : "loss";
      } else if (g.winner === "black") {
        result = "0-1";
        outcome = userColor === "black" ? "win" : "loss";
      }
      const sp = g.speed || g.perf || "rapid";
      collected.push({
        id: g.id || String(collected.length),
        platform: "lichess",
        white: wName,
        black: bName,
        white_elo: wObj.rating,
        black_elo: bObj.rating,
        user_color: userColor,
        user_outcome: outcome,
        result,
        time_class: sp.charAt(0).toUpperCase() + sp.slice(1),
        time_control: "",
        date: _formatImportDate(Math.floor((g.createdAt || g.lastMoveAt || 0) / 1000)),
        url: `https://lichess.org/${g.id || ""}`,
        opening: g.opening?.name || "",
        pgn: g.pgn,
      });
    }
    if (!collected.length) throw new Error(`'${username}' için standart Lichess maçı bulunamadı.`);
    return collected;
  }

  async function fetchOnlineGames() {
    const username = el.importUsername.value.trim();
    el.importError.classList.add("hidden");
    if (!username) {
      el.importError.textContent = "Lütfen bir kullanıcı adı girin.";
      el.importError.classList.remove("hidden");
      return;
    }

    // Cancel any previous in-flight import so back-to-back searches never collide
    if (importReqAbort) {
      try { importReqAbort.abort(); } catch {}
    }
    const mySeq = ++importReqSeq;
    const ctrl = new AbortController();
    importReqAbort = ctrl;

    localStorage.setItem("sf_import_user", username);
    el.importFetchBtn.disabled = true;
    el.importFetchBtn.textContent = "…";

    const plat = state.importPlatform === "lichess" ? "lichess" : "chesscom";
    const ep = plat === "lichess" ? "/api/import/lichess" : "/api/import/chesscom";
    const url = `${ep}?username=${encodeURIComponent(username)}&limit=15&_t=${Date.now()}`;

    const tryBackendOnce = async () => {
      const res = await fetch(url, { signal: ctrl.signal, cache: "no-store" });
      const text = await res.text();
      let data = null;
      try { data = JSON.parse(text); } catch { data = null; }
      if (!data) {
        const err = new Error(`Sunucu geçici olarak yanıt veremedi (HTTP ${res.status})`);
        err._transient = true;
        throw err;
      }
      if (!data.ok) {
        const err = new Error(data.error || "Maçlar getirilemedi.");
        err._transient = res.status >= 500;
        throw err;
      }
      return data.games || [];
    };

    try {
      let games = null;
      try {
        games = await tryBackendOnce();
      } catch (firstErr) {
        if (firstErr?.name === "AbortError" || mySeq !== importReqSeq) return;
        const isTransportOrServer =
          firstErr?._transient ||
          firstErr instanceof TypeError ||
          /failed to fetch|networkerror|load failed/i.test(firstErr?.message || "");
        if (!isTransportOrServer) throw firstErr;

        // Retry backend once after brief pause (clears any stale socket / wake-up hiccup)
        await new Promise((r) => setTimeout(r, 450));
        if (mySeq !== importReqSeq) return;
        try {
          games = await tryBackendOnce();
        } catch (secondErr) {
          if (secondErr?.name === "AbortError" || mySeq !== importReqSeq) return;
          // Final fallback: fetch directly from Chess.com / Lichess public CORS API from browser!
          games =
            plat === "lichess"
              ? await fetchLichessDirectBrowser(username, 15, ctrl.signal)
              : await fetchChesscomDirectBrowser(username, 15, ctrl.signal);
        }
      }

      if (mySeq !== importReqSeq) return;
      renderImportedGames(games || []);
    } catch (err) {
      if (err?.name === "AbortError" || mySeq !== importReqSeq) return;
      const msg = /failed to fetch|networkerror|load failed/i.test(err?.message || "")
        ? "Bağlantı kurulamadı. İnternet bağlantını kontrol edip tekrar dene."
        : (err?.message || "Maçlar getirilemedi.");
      el.importError.textContent = msg;
      el.importError.classList.remove("hidden");
      el.importList.classList.add("hidden");
    } finally {
      if (mySeq === importReqSeq) {
        importReqAbort = null;
        el.importFetchBtn.disabled = false;
        el.importFetchBtn.textContent = "Getir";
      }
    }
  }

  function renderImportedGames(games) {
    el.importList.innerHTML = "";
    if (!games.length) {
      el.importList.classList.add("hidden");
      return;
    }
    el.importList.classList.remove("hidden");

    const outcomeLabel = { win: "Galibiyet", loss: "Mağlubiyet", draw: "Beraberlik" };
    for (const g of games) {
      const row = document.createElement("div");
      row.className = `import-game-row ${g.user_outcome || "draw"}`;
      const wElo = g.white_elo ? ` (${g.white_elo})` : "";
      const bElo = g.black_elo ? ` (${g.black_elo})` : "";

      row.innerHTML = `
        <div class="import-meta">
          <div class="import-players">${g.white}${wElo} vs ${g.black}${bElo}</div>
          <div class="import-sub">
            <span>${outcomeLabel[g.user_outcome] || g.result} (${g.result})</span>
            <span>·</span>
            <span>${g.time_class}</span>
            ${g.date ? `<span>· ${g.date}</span>` : ""}
          </div>
        </div>
        <div class="import-btns">
          <button class="btn-xs load-only-btn">Yükle</button>
          <button class="btn-xs primary analyze-now-btn">⚡ Analiz</button>
        </div>
      `;

      row.querySelector(".load-only-btn").addEventListener("click", () => {
        el.movesInput.value = g.pgn;
        el.fenInput.value = "";
        state.currentSource = g.platform;
        state.flipped = g.user_color === "black";
        previewMoves();
      });

      row.querySelector(".analyze-now-btn").addEventListener("click", () => {
        el.movesInput.value = g.pgn;
        el.fenInput.value = "";
        state.currentSource = g.platform;
        state.flipped = g.user_color === "black";
        startAnalysis();
      });

      el.importList.appendChild(row);
    }
  }

  // --- Lichess CC0 Puzzles with Coach (1000-2000 Elo) ---
  function loadPuzzleState() {
    try {
      const r = parseInt(localStorage.getItem("sf_puzzle_rating") || "1200", 10);
      if (!Number.isNaN(r) && r >= 800 && r <= 2400) state.puzzleRating = r;
      const st = parseInt(localStorage.getItem("sf_puzzle_streak") || "0", 10);
      if (!Number.isNaN(st) && st >= 0) state.puzzleStreak = st;
      const sc = parseInt(localStorage.getItem("sf_puzzle_solved_cnt") || "0", 10);
      if (!Number.isNaN(sc) && sc >= 0) state.puzzleSolvedCount = sc;
      const ids = JSON.parse(localStorage.getItem("sf_puzzle_solved_ids") || "[]");
      if (Array.isArray(ids)) state.puzzleSolvedIds = ids.slice(-160);
    } catch {
      // ignore storage errors
    }
    renderPuzzleStats();
  }

  function savePuzzleState() {
    try {
      localStorage.setItem("sf_puzzle_rating", String(state.puzzleRating));
      localStorage.setItem("sf_puzzle_streak", String(state.puzzleStreak));
      localStorage.setItem("sf_puzzle_solved_cnt", String(state.puzzleSolvedCount));
      localStorage.setItem("sf_puzzle_solved_ids", JSON.stringify(state.puzzleSolvedIds.slice(-160)));
    } catch {
      // ignore
    }
  }

  function renderPuzzleStats() {
    if (el.puzzleUserElo) el.puzzleUserElo.textContent = `${state.puzzleRating} Elo`;
    if (el.puzzleStreak) el.puzzleStreak.textContent = `Seri: ${state.puzzleStreak}`;
    if (el.puzzleSolvedCounter) el.puzzleSolvedCounter.textContent = `Çözülen: ${state.puzzleSolvedCount}`;
  }

  function updatePuzzleElo(puzzleElo, win) {
    const expected = 1 / (1 + Math.pow(10, (puzzleElo - state.puzzleRating) / 400));
    const k = 24;
    const delta = Math.round(k * ((win ? 1 : 0) - expected));
    state.puzzleRating = Math.max(900, Math.min(2200, state.puzzleRating + delta));
    return delta;
  }

  function appendPuzzleFeed(text, badgeHtml = "", isOpponent = false) {
    if (!el.puzzleCoachFeed) return;
    const coach = getCurrentCoach();
    const row = document.createElement("div");
    row.className = `chat-msg ${isOpponent ? "opponent" : "coach"}`;
    row.innerHTML = `
      <div class="chat-mini-av">${coach?.avatar || ""}</div>
      <div class="chat-bubble">
        <div class="chat-meta"><span>${isOpponent ? "Lichess Bulmaca" : (coach?.name || "Koç")}</span>${badgeHtml}</div>
        <div>${text}</div>
      </div>
    `;
    el.puzzleCoachFeed.appendChild(row);
    el.puzzleCoachFeed.scrollTop = el.puzzleCoachFeed.scrollHeight;
  }

  async function ensurePuzzleMeta() {
    if (state.puzzleMeta) return;
    try {
      const r = await fetch("/api/puzzles/meta");
      const d = await r.json();
      if (!d.ok) return;
      state.puzzleMeta = d;
      if (el.puzzleSourceSub) {
        el.puzzleSourceSub.textContent = `${d.count} açık kaynak (CC0) bulmaca · 1000–2000 Elo`;
      }
      if (el.puzzleThemeSelect && Array.isArray(d.themes)) {
        el.puzzleThemeSelect.innerHTML = "";
        for (const t of d.themes) {
          const opt = document.createElement("option");
          opt.value = t.id;
          opt.textContent = `${t.label} (${t.count})`;
          el.puzzleThemeSelect.appendChild(opt);
        }
        el.puzzleThemeSelect.value = state.puzzleTheme;
      }
    } catch {
      // ignore
    }
  }

  async function enterPuzzlesMode() {
    state.puzzleActive = true;
    renderPuzzleStats();
    await ensurePuzzleMeta();
    if (!state.puzzle) {
      await loadNextPuzzle();
    } else {
      state.flipped = state.puzzle.player_color === "black";
      updateHeaderTitle();
      renderBoard();
      refreshLegalMoves();
    }
  }

  function getPuzzleBandRange() {
    const band = state.puzzleBand || "adaptive";
    if (band === "adaptive") {
      return {
        min_elo: 1000,
        max_elo: 2000,
        target_elo: Math.max(1000, Math.min(2000, state.puzzleRating)),
      };
    }
    if (band === "all") return { min_elo: 1000, max_elo: 2000, target_elo: null };
    const [lo, hi] = band.split("_").map((n) => parseInt(n, 10));
    return { min_elo: lo || 1000, max_elo: hi || 2000, target_elo: null };
  }

  async function loadNextPuzzle() {
    const mySeq = ++state.puzzleSeq;
    state.puzzleBusy = true;
    state.puzzleSolved = false;
    state.puzzleFailedAttempt = false;
    state.puzzleUsedSpoiler = false;
    state.puzzleHintLevel = 0;
    state.puzzleHintArrow = null;
    state.puzzleHighlightSq = null;
    state.selectedSq = null;
    clearUserDrawings(false);
    state.legalMoves = {};

    el.puzzleResultBar?.classList.add("hidden");
    el.puzzleResultBar?.classList.remove("failed");
    el.puzzleThemesRow?.classList.add("hidden");
    if (el.puzzleHintBtnLabel) el.puzzleHintBtnLabel.textContent = "Koç İpucu (1/3)";
    if (el.puzzleHintBtn) el.puzzleHintBtn.disabled = false;
    if (el.puzzleSolutionBtn) el.puzzleSolutionBtn.disabled = false;
    if (el.puzzleTurnLabel) el.puzzleTurnLabel.textContent = "Yeni bulmaca yükleniyor…";

    const range = getPuzzleBandRange();
    try {
      const res = await fetch("/api/puzzles/next", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          min_elo: range.min_elo,
          max_elo: range.max_elo,
          target_elo: range.target_elo,
          theme: state.puzzleTheme,
          exclude_ids: state.puzzleSolvedIds.slice(-100),
        }),
      });
      const data = await res.json();
      if (mySeq !== state.puzzleSeq || !state.puzzleActive) return;
      if (!data.ok || !data.puzzle) throw new Error(data.error || "Bulmaca yüklenemedi");

      const p = data.puzzle;
      state.puzzle = p;
      state.puzzleStepIndex = 1;
      state.puzzleFen = p.fen_before;
      state.puzzleLastMove = null;
      state.flipped = p.player_color === "black";

      const isBlack = p.player_color === "black";
      if (el.puzzleTurnDot) el.puzzleTurnDot.classList.toggle("black", isBlack);
      if (el.puzzleTurnLabel) el.puzzleTurnLabel.textContent = isBlack ? "Siyah Oynar — En İyi Hamleyi Bul" : "Beyaz Oynar — En İyi Hamleyi Bul";
      if (el.puzzleRatingBadge) el.puzzleRatingBadge.textContent = `${p.rating} Elo`;
      if (el.puzzleStepLabel) el.puzzleStepLabel.textContent = `0 / ${p.total_player_moves} hamle`;
      if (el.puzzleIdCode) el.puzzleIdCode.textContent = `#${p.id}`;
      if (el.puzzleCoachFeed) el.puzzleCoachFeed.innerHTML = "";
      if (el.puzzleLichessLink) {
        if (p.game_url) {
          el.puzzleLichessLink.href = p.game_url;
          el.puzzleLichessLink.classList.remove("hidden");
        } else {
          el.puzzleLichessLink.classList.add("hidden");
        }
      }

      updateHeaderTitle();
      renderBoard();

      // Animate opponent's setup move cleanly after 260ms so the player sees the blunder!
      setTimeout(() => {
        if (mySeq !== state.puzzleSeq || !state.puzzleActive || !state.puzzle) return;
        const sm = p.setup_move;
        const beforePieces = parseFenBoard(p.fen_before).pieces;
        state.puzzleFen = p.fen_start;
        state.puzzleLastMove = sm;
        state.legalMoves = p.legal_moves || {};
        state.puzzleBusy = false;

        playSound(classifyMoveSoundType(sm, { isOpponent: true }));
        renderBoard({
          from: sm.from,
          to: sm.to,
          rook: sm.is_castling ? getCastlingRookSquares(sm, false) : null,
          isCapture: sm.is_capture,
          capturedPiece: sm.is_capture ? beforePieces[sm.to] || null : null,
        });

        appendPuzzleFeed(p.coach_intro, `<span class="mini-badge" style="background:#22d3ee">${p.rating}</span>`);
        setStageCoachMessage(p.coach_intro, {
          tag: `Bulmaca · ${p.rating} Elo`,
          tagColor: "#22d3ee",
          speak: true,
        });
      }, 260);
    } catch (err) {
      state.puzzleBusy = false;
      showToast(err.message || "Bulmaca yüklenemedi.");
    }
  }

  function revealPuzzleThemes(themesTr) {
    if (!el.puzzleThemesRow || !themesTr?.length) return;
    el.puzzleThemesRow.innerHTML = themesTr
      .map((t) => `<span class="puzzle-theme-chip">${t}</span>`)
      .join("");
    el.puzzleThemesRow.classList.remove("hidden");
  }

  async function handlePuzzleMove(uci) {
    if (!state.puzzleActive || !state.puzzle || state.puzzleBusy || state.puzzleSolved) return;
    const mySeq = state.puzzleSeq;
    const p = state.puzzle;
    state.puzzleBusy = true;
    state.selectedSq = null;

    try {
      const res = await fetch("/api/puzzles/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          puzzle_id: p.id,
          step_index: state.puzzleStepIndex,
          move_uci: uci,
        }),
      });
      const data = await res.json();
      if (mySeq !== state.puzzleSeq || !state.puzzleActive) return;
      if (!data.ok) throw new Error(data.error || "Hamle kontrol edilemedi");

      if (!data.correct) {
        // Wrong move: coach explains why & lets user retry
        state.puzzleBusy = false;
        if (!state.puzzleFailedAttempt && !state.puzzleUsedSpoiler) {
          state.puzzleFailedAttempt = true;
          const delta = updatePuzzleElo(p.rating, false);
          state.puzzleStreak = 0;
          savePuzzleState();
          renderPuzzleStats();
          appendPuzzleFeed(
            `${data.feedback_tr} (${delta} Elo)`,
            `<span class="mini-badge" style="background:#ef4444">?</span>`
          );
        } else {
          appendPuzzleFeed(data.feedback_tr, `<span class="mini-badge" style="background:#ef4444">?</span>`);
        }
        playSound("blunder");
        setStageCoachMessage(data.feedback_tr, {
          tag: `Tekrar Dene · ${data.attempted_tr || ""}`,
          tagColor: "#ef4444",
          speak: true,
        });
        showCoachEmote("king_cry", "Ah be! 😭", { duration: 2900 });
        renderBoard();
        return;
      }

      // Correct move! Animate player's move first
      const pm = data.player_move;
      const beforePieces = parseFenBoard(state.puzzleFen).pieces;
      state.puzzleFen = data.fen_after_player;
      state.puzzleLastMove = pm;
      state.puzzleHintArrow = null;
      state.puzzleHighlightSq = null;
      state.puzzleHintLevel = 0;
      if (el.puzzleHintBtnLabel) el.puzzleHintBtnLabel.textContent = "Koç İpucu (1/3)";
      if (el.puzzleStepLabel) el.puzzleStepLabel.textContent = `${data.completed_steps} / ${data.total_steps} hamle`;

      playSound(classifyMoveSoundType(pm, { isOpponent: false }));
      renderBoard({
        from: pm.from,
        to: pm.to,
        rook: pm.is_castling ? getCastlingRookSquares(pm, false) : null,
        isCapture: pm.is_capture,
        capturedPiece: pm.is_capture ? beforePieces[pm.to] || null : null,
        isCheckmate: pm.is_checkmate,
      });

      if (data.solved) {
        state.puzzleSolved = true;
        state.puzzleBusy = false;
        state.legalMoves = {};
        let eloMsg = "";
        if (!state.puzzleFailedAttempt && !state.puzzleUsedSpoiler) {
          const delta = updatePuzzleElo(p.rating, true);
          state.puzzleStreak++;
          eloMsg = ` (+${Math.max(1, delta)} Elo)`;
        }
        state.puzzleSolvedCount++;
        if (!state.puzzleSolvedIds.includes(p.id)) state.puzzleSolvedIds.push(p.id);
        savePuzzleState();
        renderPuzzleStats();
        revealPuzzleThemes(data.themes_tr || p.themes_tr);

        if (el.puzzleResultBar && el.puzzleResultText) {
          el.puzzleResultBar.classList.remove("hidden", "failed");
          el.puzzleResultText.textContent = `Bulmaca Çözüldü!${eloMsg}`;
        }
        if (el.puzzleHintBtn) el.puzzleHintBtn.disabled = true;
        if (el.puzzleSolutionBtn) el.puzzleSolutionBtn.disabled = true;

        appendPuzzleFeed(
          `${data.feedback_tr}${eloMsg}`,
          `<span class="mini-badge" style="background:#22c55e">✓</span>`
        );
        setStageCoachMessage(data.feedback_tr, {
          tag: `Çözüldü${eloMsg}`,
          tagColor: "#22c55e",
          speak: true,
        });
        showCoachEmote("king_ten", "10 / 10 Çözüm!", { confetti: true, duration: 3600 });
        return;
      }

      // Multi-move puzzle: animate opponent's forced reply after 520ms
      const om = data.opp_move;
      setTimeout(() => {
        if (mySeq !== state.puzzleSeq || !state.puzzleActive) return;
        const oppBefore = parseFenBoard(state.puzzleFen).pieces;
        state.puzzleFen = data.fen_after;
        state.puzzleLastMove = om;
        state.legalMoves = data.legal_moves || {};
        state.puzzleStepIndex = data.next_step_index;
        state.puzzleBusy = false;

        playSound(classifyMoveSoundType(om, { isOpponent: true }));
        renderBoard({
          from: om.from,
          to: om.to,
          rook: om.is_castling ? getCastlingRookSquares(om, false) : null,
          isCapture: om.is_capture,
          capturedPiece: om.is_capture ? oppBefore[om.to] || null : null,
        });

        appendPuzzleFeed(data.feedback_tr, `<span class="mini-badge" style="background:#22c55e">✓</span>`);
        setStageCoachMessage(data.feedback_tr, {
          tag: `Doğru · Adım ${data.completed_steps}/${data.total_steps}`,
          tagColor: "#22c55e",
          speak: true,
        });
      }, 520);
    } catch (err) {
      state.puzzleBusy = false;
      showToast(err.message || "Hamle doğrulanamadı.");
      renderBoard();
    }
  }

  async function requestPuzzleHint() {
    if (!state.puzzleActive || !state.puzzle || state.puzzleBusy || state.puzzleSolved) return;
    const nextLvl = Math.min(3, state.puzzleHintLevel + 1);
    try {
      const res = await fetch("/api/puzzles/hint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          puzzle_id: state.puzzle.id,
          step_index: state.puzzleStepIndex,
          level: nextLvl,
        }),
      });
      const d = await res.json();
      if (!d.ok) throw new Error(d.error || "İpucu alınamadı");
      state.puzzleHintLevel = d.level;
      if (d.level >= 3) state.puzzleUsedSpoiler = true;
      state.puzzleHighlightSq = d.highlight_from || null;
      state.puzzleHintArrow = d.arrow_from && d.arrow_to ? { from: d.arrow_from, to: d.arrow_to } : null;

      if (d.level === 1 && d.theme_label) {
        revealPuzzleThemes([d.theme_label]);
      }
      if (el.puzzleHintBtnLabel) {
        el.puzzleHintBtnLabel.textContent = d.level < 3 ? `Koç İpucu (${d.level + 1}/3)` : "Hamle Gösterildi";
      }

      renderBoard();
      appendPuzzleFeed(d.text_tr, `<span class="mini-badge" style="background:#eab308">${d.level}/3</span>`);
      setStageCoachMessage(d.text_tr, {
        tag: `Koç İpucu ${d.level}/3`,
        tagColor: "#eab308",
        speak: true,
      });
    } catch (err) {
      showToast(err.message || "İpucu alınamadı.");
    }
  }

  async function showPuzzleSolution() {
    if (!state.puzzleActive || !state.puzzle || state.puzzleBusy || state.puzzleSolved) return;
    const mySeq = state.puzzleSeq;
    const p = state.puzzle;
    state.puzzleBusy = true;
    state.puzzleUsedSpoiler = true;
    state.puzzleStreak = 0;
    if (!state.puzzleFailedAttempt) {
      state.puzzleFailedAttempt = true;
      updatePuzzleElo(p.rating, false);
    }
    savePuzzleState();
    renderPuzzleStats();
    state.puzzleHintArrow = null;
    state.puzzleHighlightSq = null;
    state.legalMoves = {};

    const remaining = (p.solution || []).filter((s) => s.step_index >= state.puzzleStepIndex);
    const lineStr = remaining.map((s) => s.tr_san).join(" → ");
    const introMsg = `Çözümü birlikte izleyelim: ${lineStr}`;
    appendPuzzleFeed(introMsg, `<span class="mini-badge" style="background:#22d3ee">Çözüm</span>`);
    setStageCoachMessage(introMsg, { tag: "Koç Çözümü", tagColor: "#22d3ee", speak: true });
    revealPuzzleThemes(p.themes_tr);

    for (const step of remaining) {
      if (mySeq !== state.puzzleSeq || !state.puzzleActive) return;
      const beforePieces = parseFenBoard(state.puzzleFen).pieces;
      state.puzzleFen = step.fen_after;
      state.puzzleLastMove = step;
      playSound(classifyMoveSoundType(step));
      renderBoard({
        from: step.from,
        to: step.to,
        rook: step.is_castling ? getCastlingRookSquares(step, false) : null,
        isCapture: step.is_capture,
        capturedPiece: step.is_capture ? beforePieces[step.to] || null : null,
        isCheckmate: step.is_checkmate,
      });
      await new Promise((r) => setTimeout(r, 720));
    }

    if (mySeq !== state.puzzleSeq || !state.puzzleActive) return;
    state.puzzleSolved = true;
    state.puzzleBusy = false;
    if (el.puzzleResultBar && el.puzzleResultText) {
      el.puzzleResultBar.classList.remove("hidden");
      el.puzzleResultBar.classList.add("failed");
      el.puzzleResultText.textContent = `Çözüm gösterildi · ${lineStr}`;
    }
    if (el.puzzleHintBtn) el.puzzleHintBtn.disabled = true;
    if (el.puzzleSolutionBtn) el.puzzleSolutionBtn.disabled = true;
  }

  async function exportPuzzleToAnalysis() {
    if (!state.puzzle) return;
    const p = state.puzzle;
    const allSans = [p.setup_move.san, ...(p.solution || []).map((s) => s.san)].join(" ");
    state.currentSource = "lichess";
    state.flipped = p.player_color === "black";
    switchView("analysis");
    switchTab("input");
    el.fenInput.value = p.fen_before;
    el.movesInput.value = allSans;
    await previewMoves();
    if (state.moves.length >= 1) {
      goToPly(1, true);
    }
    showToast(`Lichess #${p.id} bulmacası Stockfish Analiz Stüdyosuna aktarıldı!`);
  }

  // --- Persistent Match History (SQLite) ---
  async function loadHistoryList() {
    const q = el.historySearch ? el.historySearch.value.trim() : "";
    const fav = state.historyFavOnly ? "1" : "0";
    try {
      const res = await fetch(`/api/history?q=${encodeURIComponent(q)}&favorites=${fav}`);
      const data = await res.json();
      if (!data.ok) return;
      state.historyItems = data.matches || [];
      renderHistoryList();
    } catch {
      // ignore
    }
  }

  function renderHistoryList() {
    const items = state.historyItems;
    if (!state.historyFavOnly && !(el.historySearch && el.historySearch.value.trim())) {
      el.historyCount.textContent = items.length;
      el.historyCount.classList.toggle("hidden", items.length === 0);
    }

    el.historyList.innerHTML = "";
    if (!items.length) {
      el.historyEmpty.classList.remove("hidden");
      return;
    }
    el.historyEmpty.classList.add("hidden");

    const srcLabels = { chesscom: "Chess.com", lichess: "Lichess", manual: "Manuel" };

    for (const item of items) {
      const card = document.createElement("div");
      card.className = "history-card";
      const totalBlunders = (item.white_blunders || 0) + (item.black_blunders || 0);
      const openingText = item.opening_name
        ? `${item.opening_eco ? item.opening_eco + " · " : ""}${item.opening_name}`
        : "Standart Maç";

      card.innerHTML = `
        <div class="history-card-top">
          <div class="history-players">${item.white} vs ${item.black} (${item.result})</div>
          <div class="history-actions">
            <button class="hist-icon-btn ${item.favorite ? "fav" : ""}" data-act="fav" title="Favorilere ekle/çıkar">${item.favorite ? "★" : "☆"}</button>
            <button class="hist-icon-btn" data-act="del" title="Sil">🗑</button>
          </div>
        </div>
        <div class="history-card-mid">
          <span>${openingText}</span>
          <span>${item.created_at}</span>
        </div>
        <div class="history-badges">
          <span class="hist-pill src-${item.source}">${srcLabels[item.source] || "Manuel"}</span>
          <span class="hist-pill">⬜ %${item.white_acc}</span>
          <span class="hist-pill">⬛ %${item.black_acc}</span>
          <span class="hist-pill">d${item.depth} · ${Math.ceil(item.total_plies / 2)} hamle</span>
          ${totalBlunders > 0 ? `<span class="hist-pill blunder">?? ${totalBlunders}</span>` : ""}
        </div>
      `;

      card.addEventListener("click", (ev) => {
        if (ev.target.closest("button")) return;
        openSavedMatch(item.id);
      });

      card.querySelector('[data-act="fav"]').addEventListener("click", async (ev) => {
        ev.stopPropagation();
        await fetch(`/api/history/${item.id}/favorite`, { method: "POST" });
        loadHistoryList();
      });

      card.querySelector('[data-act="del"]').addEventListener("click", async (ev) => {
        ev.stopPropagation();
        await fetch(`/api/history/${item.id}/delete`, { method: "POST" });
        showToast("Kayıt geçmişten silindi.");
        loadHistoryList();
      });

      el.historyList.appendChild(card);
    }
  }

  async function openSavedMatch(matchId) {
    try {
      const res = await fetch(`/api/history/${matchId}`);
      const data = await res.json();
      if (!data.ok || !data.match?.payload) {
        showToast("Kayıtlı maç yüklenemedi.");
        return;
      }

      const p = data.match.payload;
      loadGameMeta(p.meta);
      state.moves = p.moves || [];
      state.evalsByPly = {};
      for (const [k, v] of Object.entries(p.evals_by_ply || {})) {
        state.evalsByPly[parseInt(k, 10)] = v;
      }
      state.summary = p.summary || null;
      if (p.raw_moves) el.movesInput.value = p.raw_moves;

      renderMoveTable(false);
      renderEvalChart();
      renderSummary();
      renderPlayerBars();
      switchTab("analysis");
      goToPly(Math.min(1, state.moves.length), true);
      showToast("Kayıtlı analiz yüklendi!");
    } catch {
      showToast("Maç yüklenirken hata oluştu.");
    }
  }

  function renderExamples(examples) {
    el.examplesList.innerHTML = "";
    for (const ex of examples) {
      const btn = document.createElement("button");
      btn.className = "example-item";
      btn.innerHTML = `
        <div class="ex-title">${ex.title}</div>
        <div class="ex-sub">${ex.subtitle}</div>
      `;
      btn.addEventListener("click", () => {
        el.movesInput.value = ex.pgn;
        el.fenInput.value = "";
        state.currentSource = "manual";
        state.draftMoves = [];
        state.draftFen = START_FEN;
        hideInputError();
        showToast(`"${ex.title}" yüklendi — analiz etmeye hazır!`);
      });
      el.examplesList.appendChild(btn);
    }
  }

  function bindEvents() {
    // Left Rail Primary Views (clicking the already-active tab toggles the right panel open/closed!)
    document.querySelectorAll(".rail-btn").forEach((b) => {
      b.addEventListener("click", () => {
        const targetView = b.dataset.view;
        if (targetView === state.activeView) {
          setSidePanelOpen(!state.sidePanelOpen);
        } else {
          switchView(targetView);
        }
      });
    });

    // Coach Emote Popover & Quick Emote Tray + Redesigned Brand Logo Click
    el.coachEmotePopup?.addEventListener("click", () => {
      clearTimeout(emoteHideTimer);
      el.coachEmotePopup.classList.add("hidden");
      el.coachEmotePopup.classList.remove("leaving");
    });
    el.coachEmoteBtn?.addEventListener("click", (ev) => {
      ev.stopPropagation();
      el.coachEmoteTray?.classList.toggle("hidden");
    });
    document.addEventListener("click", (ev) => {
      if (
        el.coachEmoteTray &&
        !el.coachEmoteTray.classList.contains("hidden") &&
        !el.coachEmoteTray.contains(ev.target) &&
        ev.target !== el.coachEmoteBtn &&
        !el.coachEmoteBtn?.contains(ev.target)
      ) {
        el.coachEmoteTray.classList.add("hidden");
      }
    });
    el.brandLogoBtn?.addEventListener("click", () => {
      showCoachEmote("king_ten", "Stockfish 19 · 10/10!", { confetti: true, duration: 2800 });
    });

    // Dedicated Side Panel Collapse / Expand Buttons (Header + Right Divider Edge Handle)
    el.sidePanelToggleBtn?.addEventListener("click", () => {
      setSidePanelOpen(!state.sidePanelOpen);
    });
    el.sidePanelEdgeBtn?.addEventListener("click", () => {
      setSidePanelOpen(!state.sidePanelOpen);
    });

    // Analysis Sub-tabs
    document.querySelectorAll(".subtab-btn").forEach((b) => {
      b.addEventListener("click", () => switchTab(b.dataset.subtab));
    });

    // Notation toggle
    $("notationEn").addEventListener("click", () => setNotation("en"));
    $("notationTr").addEventListener("click", () => setNotation("tr"));

    // Header Coach quick-customize chip
    if (el.headerCoachChip) {
      el.headerCoachChip.addEventListener("click", () => {
        renderCustomizeStudio();
        el.customizeModal.classList.remove("hidden");
      });
    }

    // VS Error Retry Button
    if (el.vsRetryBtn) {
      el.vsRetryBtn.addEventListener("click", () => {
        el.vsRetryBanner?.classList.add("hidden");
        requestVsBotMove();
      });
    }

    // Lichess Puzzles Event Bindings
    el.puzzleBandSelect?.addEventListener("change", () => {
      state.puzzleBand = el.puzzleBandSelect.value;
      if (state.puzzleActive) loadNextPuzzle();
    });
    el.puzzleThemeSelect?.addEventListener("change", () => {
      state.puzzleTheme = el.puzzleThemeSelect.value;
      if (state.puzzleActive) loadNextPuzzle();
    });
    el.puzzleHintBtn?.addEventListener("click", requestPuzzleHint);
    el.puzzleSolutionBtn?.addEventListener("click", showPuzzleSolution);
    el.puzzleAnalyzeBtn?.addEventListener("click", exportPuzzleToAnalysis);
    el.puzzleSkipBtn?.addEventListener("click", loadNextPuzzle);
    el.puzzleNextPrimaryBtn?.addEventListener("click", loadNextPuzzle);

    // VS Match Arena Event Bindings
    $("vsSubGm").addEventListener("click", () => setVsLobbySubTab("gm"));
    $("vsSubBots").addEventListener("click", () => setVsLobbySubTab("bots"));
    $("vsSubFriend")?.addEventListener("click", () => setVsLobbySubTab("friend"));

    // Friend 1v1 VS (Arkadaşla VS) Event Bindings
    $("pvpModeLocalBtn")?.addEventListener("click", () => setPvpLobbyMode("local"));
    $("pvpModeRoomBtn")?.addEventListener("click", () => setPvpLobbyMode("room"));
    document.querySelectorAll("#pvpHostColorPicker .seg-btn").forEach((b) => {
      b.addEventListener("click", () => {
        document.querySelectorAll("#pvpHostColorPicker .seg-btn").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        state.pvpHostColor = b.dataset.pvpcolor || "white";
      });
    });
    $("pvpStartLocalBtn")?.addEventListener("click", () => startLocalPvpMatch({ swapNames: false }));
    $("pvpCreateRoomBtn")?.addEventListener("click", createPvpRoom);
    $("pvpJoinRoomBtn")?.addEventListener("click", joinPvpRoom);
    el.pvpJoinCodeInput?.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter") joinPvpRoom();
    });
    $("pvpBackLobbyBtn")?.addEventListener("click", () => {
      if (state.pvpMode === "room" && state.pvpRoomStatus === "waiting") {
        sendPvpRoomAction("abort");
      } else {
        exitPvpToLobby();
      }
    });
    $("pvpAbortRoomBtn")?.addEventListener("click", () => sendPvpRoomAction("abort"));
    $("pvpCopyCodeBtn")?.addEventListener("click", async () => {
      if (!state.pvpRoomCode) return;
      try {
        await navigator.clipboard.writeText(state.pvpRoomCode);
        showToast(`Oda kodu kopyalandı: ${state.pvpRoomCode}`);
      } catch {
        showToast(`Oda kodu: ${state.pvpRoomCode}`);
      }
    });
    $("pvpCopyLinkBtn")?.addEventListener("click", async () => {
      if (!state.pvpRoomCode) return;
      const link = `${window.location.origin}/?oda=${state.pvpRoomCode}`;
      try {
        await navigator.clipboard.writeText(link);
        showToast("Davet linki kopyalandı!");
      } catch {
        showToast(link);
      }
    });
    $("pvpCopyLanBtn")?.addEventListener("click", async () => {
      const lanIp = state.pvpNetInfo?.lan_ip;
      const port = state.pvpNetInfo?.port || window.location.port || 8765;
      if (!lanIp || !state.pvpRoomCode) return;
      const link = `http://${lanIp}:${port}/?oda=${state.pvpRoomCode}`;
      try {
        await navigator.clipboard.writeText(link);
        showToast("Aynı Wi-Fi davet linki kopyalandı!");
      } catch {
        showToast(link);
      }
    });
    $("pvpUndoBtn")?.addEventListener("click", () => {
      if (!state.pvpActive || state.pvpMode !== "local" || state.pvpMoves.length === 0) return;
      state.pvpMoves.pop();
      state.pvpGameOver = false;
      state.pvpResult = "*";
      state.pvpTermination = "";
      state.pvpFen = state.pvpMoves.length > 0 ? state.pvpMoves[state.pvpMoves.length - 1].fen_after : START_FEN;
      if (state.pvpAutoFlip) {
        const { turn } = parseFenBoard(state.pvpFen);
        state.flipped = turn === "black";
      }
      renderPvpHeaderAndControls();
      renderPvpMoves();
      renderBoard();
      refreshLegalMoves();
      if (state.pvpHasClock && !state.pvpClockTimer) startPvpClockLoop();
    });
    $("pvpDrawBtn")?.addEventListener("click", () => {
      if (!state.pvpActive || state.pvpGameOver) return;
      if (state.pvpMode === "local") {
        finishLocalPvpGame("1/2-1/2", "agreement");
      } else {
        if (state.pvpDrawOfferBy && state.pvpDrawOfferBy !== state.pvpMyColor) {
          sendPvpRoomAction("accept_draw");
        } else {
          sendPvpRoomAction("offer_draw");
          showToast("Rakibine beraberlik teklifi gönderildi!");
        }
      }
    });
    $("pvpAcceptDrawBtn")?.addEventListener("click", () => sendPvpRoomAction("accept_draw"));
    $("pvpDeclineDrawBtn")?.addEventListener("click", () => sendPvpRoomAction("decline_draw"));
    $("pvpResignBtn")?.addEventListener("click", () => {
      if (!state.pvpActive || state.pvpGameOver) return;
      if (state.pvpMode === "local") {
        const { turn } = parseFenBoard(state.pvpFen);
        finishLocalPvpGame(turn === "white" ? "0-1" : "1-0", "resign");
      } else {
        sendPvpRoomAction("resign");
      }
    });
    $("pvpFlipInlineBtn")?.addEventListener("click", () => {
      state.flipped = !state.flipped;
      renderBoard();
    });
    $("pvpReviewBtn")?.addEventListener("click", reviewPvpGame);
    $("pvpRematchBtn")?.addEventListener("click", () => {
      if (!state.pvpActive) return;
      if (state.pvpMode === "local") {
        startLocalPvpMatch({ swapNames: true });
      } else {
        sendPvpRoomAction("rematch");
      }
    });
    $("pvpNewMatchBtn")?.addEventListener("click", () => {
      exitPvpToLobby();
      setVsLobbySubTab("friend");
    });
    document.querySelectorAll("#vsColorPicker .seg-btn").forEach((b) => {
      b.addEventListener("click", () => {
        document.querySelectorAll("#vsColorPicker .seg-btn").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        state.vsPreferredColor = b.dataset.vscolor;
      });
    });
    document.querySelectorAll("#vsSpeedPicker .seg-btn").forEach((b) => {
      b.addEventListener("click", () => setVsBotSpeed(b.dataset.vsspeed));
    });
    if (el.vsInMatchSpeed) {
      el.vsInMatchSpeed.addEventListener("change", () => setVsBotSpeed(el.vsInMatchSpeed.value));
    }
    $("vsBackLobbyBtn").addEventListener("click", () => {
      exitVsToLobby();
      updateHeaderTitle();
      renderBoard();
      refreshLegalMoves();
    });
    $("vsRematchBtn").addEventListener("click", () => {
      if (state.vsOpponent) startVsMatch(state.vsOpponent);
    });
    $("vsNextEloBtn").addEventListener("click", () => {
      if (!state.vsOpponent) return;
      const nextBot = (state.vsOpponents.bots || []).find((b) => b.elo === state.vsOpponent.elo + 200);
      if (nextBot) startVsMatch(nextBot);
    });
    $("vsAnalyzeGameBtn").addEventListener("click", exportVsToAnalysis);
    $("vsAnalyzeLiveBtn").addEventListener("click", exportVsToAnalysis);
    $("vsResignBtn").addEventListener("click", () => {
      if (!state.vsActive || state.vsGameOver) return;
      const resStr = state.vsUserColor === "white" ? "0-1" : "1-0";
      finishVsMatch(resStr, "bot_win");
    });
    $("vsUndoBtn").addEventListener("click", () => {
      if (!state.vsActive || state.vsThinking || state.vsHistory.length === 0) return;
      clearPremoves(false);
      clearUserDrawings(false);
      state.vsGameOver = false;
      el.vsResultBanner.classList.add("hidden");
      let popped = state.vsHistory.pop();
      if (popped && popped.color !== state.vsUserColor && state.vsHistory.length > 0) {
        popped = state.vsHistory.pop();
      }
      state.vsFen = state.vsHistory.length > 0 ? state.vsHistory[state.vsHistory.length - 1].fen_after : START_FEN;
      state.vsHintArrow = null;
      el.vsStatusText.textContent = "Hamle geri alındı — tekrar dene!";
      renderVsMovesStrip();
      renderBoard();
      refreshLegalMoves();
      setStageCoachMessage("Hamleni geri aldım, şimdi daha güçlü bir fikir deneyelim!", { tag: "↩ Geri Alındı", tagColor: "#38bdf8" });
    });
    $("vsHintBtn").addEventListener("click", async () => {
      if (!state.vsActive || state.vsThinking || state.vsGameOver) return;
      try {
        const res = await fetch("/api/vs/hint", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ fen: state.vsFen }),
        });
        const data = await res.json();
        if (!data.ok || !data.hint?.best_from) return;
        const h = data.hint;
        state.vsHintArrow = { from: h.best_from, to: h.best_to };
        renderArrows();
        const bestLabel = state.notation === "tr" ? (h.best_tr_san || h.best_san) : h.best_san;
        const coach = getCurrentCoach();
        const hintMsg = `İpucu: Burada ${bestLabel} oynamak çok güçlü (${h.display}). Tahtadaki yeşil oku takip et!`;
        appendVsChat("coach", coach.name, coach.avatar, hintMsg, `<span class="mini-badge" style="background:#facc15">💡</span>`);
        setStageCoachMessage(hintMsg, { tag: `💡 İpucu · ${bestLabel}`, tagColor: "#facc15", speak: true });
      } catch {
        // ignore
      }
    });

    // Custom Voice Sample Upload & Pitch Calibration
    el.voiceSampleInput.addEventListener("change", async () => {
      const file = el.voiceSampleInput.files?.[0];
      if (!file) return;
      if (!el.voiceConsentChk.checked) {
        showToast("Önce ses kaydının sana ait/izinli olduğunu onaylamalısın.");
        el.voiceSampleInput.value = "";
        return;
      }
      showToast("Ses örneği analiz ediliyor…");
      try {
        const buf = await file.arrayBuffer();
        const hz = await analyzeAudioPitchHz(buf);
        const isHigh = hz >= 175;
        const mappedVoice = isHigh ? "tr-TR-EmelNeural" : "tr-TR-AhmetNeural";
        const baseHz = isHigh ? 215 : 128;
        const mappedPitch = Math.max(-15, Math.min(15, Math.round((hz - baseHz) / 5)));
        const profName = el.voiceProfileName.value.trim() || "Özel Sesim";

        const res = await fetch("/api/voice-profile/upload", {
          method: "POST",
          headers: {
            "Content-Type": "application/octet-stream",
            "X-Filename": encodeURIComponent(file.name),
            "X-Profile-Name": encodeURIComponent(profName),
            "X-Detected-Hz": String(hz.toFixed(1)),
            "X-Mapped-Voice": mappedVoice,
            "X-Mapped-Pitch": String(mappedPitch),
            "X-Mapped-Rate": String(state.voiceRate),
            "X-XTTS-Url": encodeURIComponent(el.xttsBridgeUrl.value.trim()),
          },
          body: buf,
        });
        const data = await res.json();
        if (!data.ok) throw new Error(data.error || "Yükleme hatası");
        renderVoiceProfileState(data.profile);
        state.voiceId = "custom_profile";
        el.voiceSelect.value = "custom_profile";
        localStorage.setItem("sf_voice_id", "custom_profile");
        showToast(`Ses tonun (${Math.round(hz)} Hz) analiz edildi ve Özel Ses Profilin aktif edildi!`);
      } catch (err) {
        showToast(err.message || "Ses örneği işlenemedi.");
      }
      el.voiceSampleInput.value = "";
    });

    $("playRefSampleBtn").addEventListener("click", () => {
      if (state.voiceProfile?.sample_url) {
        new Audio(state.voiceProfile.sample_url).play().catch(() => {});
      }
    });
    $("useCustomProfileBtn").addEventListener("click", () => {
      state.voiceId = "custom_profile";
      el.voiceSelect.value = "custom_profile";
      localStorage.setItem("sf_voice_id", "custom_profile");
      showToast("Özel Ses Profilin seçildi!");
    });
    $("deleteVoiceProfileBtn").addEventListener("click", async () => {
      await fetch("/api/voice-profile/delete", { method: "POST" });
      renderVoiceProfileState({ configured: false });
      showToast("Özel ses profili silindi.");
    });
    $("saveXttsBridgeBtn").addEventListener("click", async () => {
      const url = el.xttsBridgeUrl.value.trim();
      const res = await fetch("/api/voice-profile/bridge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ xtts_url: url }),
      });
      const d = await res.json();
      if (d.ok) {
        renderVoiceProfileState(d.profile, d.xtts);
        showToast(url ? "Yerel XTTS köprüsü kaydedildi!" : "XTTS köprüsü temizlendi.");
        if (d.xtts?.loading) setTimeout(loadVoiceAndCustomSounds, 3000);
      }
    });

    // Customize Studio Modal (Boards, Pieces, Coaches, Animations)
    el.customizeBtn.addEventListener("click", () => {
      renderCustomizeStudio();
      el.customizeModal.classList.remove("hidden");
    });
    el.coachAvatarBtn.addEventListener("click", () => {
      renderCustomizeStudio();
      el.customizeModal.classList.remove("hidden");
    });
    el.customizeModalClose.addEventListener("click", () => el.customizeModal.classList.add("hidden"));
    el.customizeModal.addEventListener("click", (ev) => {
      if (ev.target === el.customizeModal) el.customizeModal.classList.add("hidden");
    });
    el.stageSpeakBtn.addEventListener("click", () => {
      const isPlaying = (activeAudioEl && !activeAudioEl.paused) || ("speechSynthesis" in window && window.speechSynthesis.speaking);
      if (isPlaying) {
        stopSpeaking();
        return;
      }
      if (state.lastBubbleText) {
        speakText(commentToSpokenTurkish(state.lastBubbleText));
      }
    });

    // Quick Combo Presets in Customize Studio
    document.querySelectorAll(".combo-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.comboBg) setStudioBackdrop(btn.dataset.comboBg);
        setBoardTheme(btn.dataset.comboBoard);
        setPieceSet(btn.dataset.comboPiece);
        showToast(`${btn.textContent.trim()} uygulandı!`);
      });
    });

    // Background Category Filter Pills in Customize Studio
    document.querySelectorAll("#backdropCatPills .filter-btn").forEach((b) => {
      b.addEventListener("click", () => {
        document.querySelectorAll("#backdropCatPills .filter-btn").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        state.backdropCategory = b.dataset.bgcat || "all";
        renderCustomizeStudio();
      });
    });

    // Animation speed & board display preferences
    document.querySelectorAll("#animSpeedGroup .seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.animSpeedMs = parseInt(btn.dataset.speed, 10);
        localStorage.setItem("sf_anim_speed", String(state.animSpeedMs));
        renderCustomizeStudio();
      });
    });
    el.prefCoords.addEventListener("change", () => {
      state.showCoords = el.prefCoords.checked;
      localStorage.setItem("sf_show_coords", state.showCoords ? "1" : "0");
      applyBodyThemeClasses();
    });
    el.prefLegalHints.addEventListener("change", () => {
      state.showLegalHints = el.prefLegalHints.checked;
      localStorage.setItem("sf_show_legal", state.showLegalHints ? "1" : "0");
      applyBodyThemeClasses();
    });
    el.prefPremove?.addEventListener("change", () => {
      state.premoveEnabled = el.prefPremove.checked;
      localStorage.setItem("sf_premove_enabled", state.premoveEnabled ? "1" : "0");
      if (!state.premoveEnabled) clearPremoves(false);
    });
    el.prefPremoveRightClick?.addEventListener("change", () => {
      state.premoveRightClick = el.prefPremoveRightClick.checked;
      localStorage.setItem("sf_premove_rightclick", state.premoveRightClick ? "1" : "0");
    });

    // Global right-drag release & contextmenu suppression on board shell
    el.chessboard?.addEventListener("contextmenu", (ev) => ev.preventDefault());
    window.addEventListener("mouseup", (ev) => {
      if (state.rightDrag && ev.button === 2) {
        finishRightDrag(ev);
      }
    });
    window.addEventListener("blur", () => {
      if (state.rightDrag) {
        state.rightDrag = null;
        renderUserOverlaysInPlace();
        renderArrows();
      }
    });

    // Openings Studio 2.0 Controls
    $("openFreeExplorerBtn")?.addEventListener("click", () => openFreeOpeningExplorer());
    el.openingSearch.addEventListener("input", () => {
      clearTimeout(el.openingSearch._t);
      el.openingSearch._t = setTimeout(loadOpeningsCatalog, 160);
    });
    document.querySelectorAll("#openingCatPills .filter-btn").forEach((b) => {
      b.addEventListener("click", () => {
        document.querySelectorAll("#openingCatPills .filter-btn").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        state.openingCategory = b.dataset.cat;
        loadOpeningsCatalog();
      });
    });
    $("lessonBackBtn").addEventListener("click", () => {
      closeOpeningStudioUI();
      updateHeaderTitle();
      renderBoard();
      refreshLegalMoves();
      const coach = getCurrentCoach();
      if (coach) setStageCoachMessage(coach.greeting, { tag: coach.role });
    });
    $("lessonModeStudy").addEventListener("click", () => setLessonMode("study"));
    $("lessonModePractice").addEventListener("click", () => setLessonMode("practice"));
    $("lessonModeExplore")?.addEventListener("click", () => setLessonMode("explore"));
    $("lessonPrevBtn").addEventListener("click", () => stepOpeningBackward());
    $("lessonNextBtn").addEventListener("click", () => stepOpeningForward());
    $("openingBranchUndoBtn")?.addEventListener("click", () => undoOpeningBranchMove());
    $("openingBranchResetBtn")?.addEventListener("click", () => resetOpeningBranch());
    el.openingSfToggleBtn?.addEventListener("click", () => {
      state.openingSfEnabled = !state.openingSfEnabled;
      el.openingSfToggleBtn.classList.toggle("active", state.openingSfEnabled);
      if (state.openingSfEnabled) {
        refreshOpeningExplorer({ silent: true });
      } else {
        state.openingEngineData = null;
        renderOpeningEnginePanel();
        renderArrows();
      }
    });
    $("practiceHintBtn").addEventListener("click", () => {
      if (!state.activeLesson) return;
      const steps = getActiveLessonSteps();
      if (state.lessonPly >= steps.length) return;
      const exp = steps[state.lessonPly];
      state.practiceHintArrow = { from: exp.from, to: exp.to };
      renderArrows();
      setStageCoachMessage(`İpucu: ${fmtMove(exp)} — ${exp.note}`, {
        tag: "💡 İpucu",
        tagColor: "#facc15",
      });
    });
    $("practiceRestartBtn").addEventListener("click", () => setLessonMode("practice"));
    el.practiceFlexToggle?.addEventListener("click", () => {
      state.practiceFlexible = !state.practiceFlexible;
      el.practiceFlexToggle.classList.toggle("active", state.practiceFlexible);
      el.practiceFlexToggle.textContent = state.practiceFlexible ? "Esnek: Açık" : "Tam Ezber";
      showToast(
        state.practiceFlexible
          ? "Esnek Pratik açık — geçerli alternatif hamleler tanınır."
          : "Tam Ezber modu — sadece seçili çizginin hamlesi kabul edilir."
      );
    });
    $("practiceContinueAltBtn")?.addEventListener("click", () => {
      if (!state.practiceAltPending) return;
      const { uci, cont } = state.practiceAltPending;
      const savedPly = state.lessonPly;
      state.practiceAltPending = null;
      el.practiceAltRow?.classList.add("hidden");
      if (cont?.variation_id && state.activeLesson) {
        setLessonMode("study");
        selectLessonVariation(cont.variation_id, savedPly + 1, true);
      } else {
        state.lessonMode = "study";
        $("lessonModeStudy").classList.add("active");
        $("lessonModePractice").classList.remove("active");
        el.practiceBox.classList.add("hidden");
        el.lessonNavRow.classList.remove("hidden");
        el.openingExplorerCard.classList.remove("hidden");
        handleOpeningStudioMove(uci);
      }
    });
    $("openingSparBtn")?.addEventListener("click", () => launchOpeningSparringMatch());
    $("lessonAnalyzeSfBtn").addEventListener("click", () => {
      if (!isInOpeningStudio()) return;
      const played = getOpeningPlayedMovesList();
      if (!played.length) {
        showToast("Analiz etmek için en az 1 hamle oyna.");
        return;
      }
      const pgnMoves = played
        .map((s) => (s.color === "white" ? `${s.move_number}. ${s.san}` : s.san))
        .join(" ");
      el.movesInput.value = pgnMoves;
      el.fenInput.value = "";
      state.currentSource = "manual";
      closeOpeningStudioUI();
      startAnalysis();
    });

    // Voice & Custom Sound Studio Modal
    el.voiceSettingsBtn.addEventListener("click", () => {
      el.voiceModal.classList.remove("hidden");
      refreshCustomSounds();
    });
    el.voiceModalClose.addEventListener("click", () => el.voiceModal.classList.add("hidden"));
    el.voiceModal.addEventListener("click", (ev) => {
      if (ev.target === el.voiceModal) el.voiceModal.classList.add("hidden");
    });
    el.voiceSelect.addEventListener("change", () => {
      state.voiceId = el.voiceSelect.value;
      localStorage.setItem("sf_voice_id", state.voiceId);
    });
    $("styleEnergetic").addEventListener("click", () => setVoiceStyle("energetic"));
    $("styleClassic").addEventListener("click", () => setVoiceStyle("classic"));
    el.voiceRateSlider.addEventListener("input", () => {
      state.voiceRate = parseInt(el.voiceRateSlider.value, 10);
      el.voiceRateVal.textContent = `${state.voiceRate >= 0 ? "+" : ""}${state.voiceRate}%`;
      localStorage.setItem("sf_voice_rate", String(state.voiceRate));
    });
    el.voicePitchSlider.addEventListener("input", () => {
      state.voicePitch = parseInt(el.voicePitchSlider.value, 10);
      el.voicePitchVal.textContent = `${state.voicePitch >= 0 ? "+" : ""}${state.voicePitch} Hz`;
      localStorage.setItem("sf_voice_pitch", String(state.voicePitch));
    });
    el.testVoiceBtn.addEventListener("click", () => {
      const sample =
        state.voiceStyle === "energetic"
          ? "Vay be! At f7 ile Vezir ve Kaleye müthiş bir çatal geldi! Tahta alev alıyor!"
          : "Altıncı hamlede At f7 oynandı. Bu hamle Vezir ve Kaleye çatal atarak güçlü bir üstünlük sağlıyor.";
      speakText(sample);
    });

    // Sound Pack selector (Paket 1 · Stüdyo / Paket 2 · Chess.com) — synced in Ses & Görünüm modals
    document.querySelectorAll("#soundPackGrid .sound-pack-card, #soundPackQuickGroup .seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        setSoundPack(btn.dataset.soundpack);
      });
    });
    document.querySelectorAll("#soundPreviewBar [data-test-sound]").forEach((btn) => {
      btn.addEventListener("click", () => {
        playSound(btn.dataset.testSound, { force: true });
      });
    });

    // Sound toggle
    el.soundToggle.addEventListener("click", () => {
      state.soundOn = !state.soundOn;
      el.soundToggle.classList.toggle("active", state.soundOn);
      el.soundIconOn?.classList.toggle("hidden", !state.soundOn);
      el.soundIconOff?.classList.toggle("hidden", state.soundOn);
    });

    // Voice Coach auto-read toggle
    el.voiceToggle.addEventListener("click", () => {
      state.voiceCoachOn = !state.voiceCoachOn;
      el.voiceToggle.classList.toggle("active", state.voiceCoachOn);
      if (!state.voiceCoachOn) {
        stopSpeaking();
        showToast("Otomatik sesli koç kapatıldı.");
      } else {
        showToast("Otomatik Türkçe sesli koç açıldı!");
        if (state.currentPly > 0 && state.moves[state.currentPly - 1]?.classification) {
          speakMoveCoaching(state.moves[state.currentPly - 1]);
        }
      }
    });

    // Single-move listen button on Coach Card
    el.coachSpeakBtn.addEventListener("click", () => {
      const isPlaying = (activeAudioEl && !activeAudioEl.paused) || ("speechSynthesis" in window && window.speechSynthesis.speaking);
      if (isPlaying) {
        stopSpeaking();
        return;
      }
      if (state.currentPly > 0 && state.moves[state.currentPly - 1]) {
        speakMoveCoaching(state.moves[state.currentPly - 1]);
      }
    });

    // Online import controls
    $("platChesscom").addEventListener("click", () => setImportPlatform("chesscom"));
    $("platLichess").addEventListener("click", () => setImportPlatform("lichess"));
    el.importFetchBtn.addEventListener("click", fetchOnlineGames);
    el.importUsername.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter") fetchOnlineGames();
    });
    el.movesInput.addEventListener("input", () => {
      state.currentSource = "manual";
    });

    // History tab controls
    el.historySearch.addEventListener("input", () => {
      clearTimeout(el.historySearch._t);
      el.historySearch._t = setTimeout(loadHistoryList, 200);
    });
    el.historyFavFilter.addEventListener("click", () => {
      state.historyFavOnly = !state.historyFavOnly;
      el.historyFavFilter.classList.toggle("active", state.historyFavOnly);
      loadHistoryList();
    });

    // Transport buttons (work for Match Analysis, Opening Lessons, Alternative Branches & Free Explorer!)
    $("btnFirst").addEventListener("click", () => {
      stopAutoplay();
      if (isInOpeningStudio() && state.lessonMode !== "practice") {
        state.openingBranch = [];
        if (state.activeLesson) goToLessonPly(0);
        else resetOpeningBranch();
      } else {
        goToPly(0);
      }
    });
    $("btnPrev").addEventListener("click", () => {
      stopAutoplay();
      if (isInOpeningStudio() && state.lessonMode !== "practice") stepOpeningBackward();
      else goToPly(state.currentPly - 1);
    });
    $("btnNext").addEventListener("click", () => {
      stopAutoplay();
      if (isInOpeningStudio() && state.lessonMode !== "practice") stepOpeningForward();
      else goToPly(state.currentPly + 1);
    });
    $("btnLast").addEventListener("click", () => {
      stopAutoplay();
      if (isInOpeningStudio() && state.lessonMode !== "practice" && state.activeLesson) {
        goToLessonPly(getActiveLessonSteps().length);
      } else {
        goToPly(state.moves.length);
      }
    });
    el.btnPlay.addEventListener("click", toggleAutoplay);
    $("btnFlip").addEventListener("click", () => {
      state.flipped = !state.flipped;
      renderBoard();
    });
    el.btnArrowToggle.addEventListener("click", () => {
      state.showArrows = !state.showArrows;
      el.btnArrowToggle.classList.toggle("active", state.showArrows);
      renderArrows();
    });

    // Explore controls
    $("exploreUndoBtn").addEventListener("click", undoExploreMove);
    $("exploreReturnBtn").addEventListener("click", exitExploreMode);

    // Input actions
    el.analyzeBtn.addEventListener("click", startAnalysis);
    el.previewBtn.addEventListener("click", previewMoves);
    el.cancelBtn.addEventListener("click", cancelAnalysis);

    $("clearInputBtn").addEventListener("click", () => {
      el.movesInput.value = "";
      el.fenInput.value = "";
      state.draftMoves = [];
      state.draftFen = START_FEN;
      state.moves = [];
      state.evalsByPly = {};
      state.currentPly = 0;
      state.summary = null;
      state.opening = null;
      exitExploreMode();
      hideInputError();
      renderBoard();
      renderMoveTable();
      renderEvalChart();
      renderCoachCard();
      renderSummary();
      refreshLegalMoves();
    });

    $("boardUndoBtn").addEventListener("click", () => {
      if (state.moves.length === 0 && state.draftMoves.length > 0) {
        state.draftMoves.pop();
        state.draftFen =
          state.draftMoves.length > 0
            ? state.draftMoves[state.draftMoves.length - 1].fen
            : START_FEN;
        syncDraftToTextarea();
        renderBoard();
        refreshLegalMoves();
      }
    });

    // Depth presets (syncs depth, per-move time cap, and MultiPV together)
    document.querySelectorAll(".preset-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".preset-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.depth = parseInt(btn.dataset.depth, 10);
        state.timePerMove = parseFloat(btn.dataset.time);
        state.presetLabel = btn.dataset.label || `d${state.depth}`;
        if (btn.dataset.multipv) {
          state.multipv = parseInt(btn.dataset.multipv, 10);
          el.multipvSlider.value = state.multipv;
          el.multipvVal.textContent = state.multipv;
        }
        el.depthSummary.textContent = `${state.presetLabel} · d${state.depth} · PV ${state.multipv}`;
      });
    });

    el.threadsSlider.addEventListener("input", () => {
      state.threads = parseInt(el.threadsSlider.value, 10);
      el.threadsVal.textContent = state.threads;
    });

    el.multipvSlider.addEventListener("input", () => {
      state.multipv = parseInt(el.multipvSlider.value, 10);
      el.multipvVal.textContent = state.multipv;
      el.depthSummary.textContent = `${state.presetLabel || "Özel"} · d${state.depth} · PV ${state.multipv}`;
    });

    // Filter pills (scoped strictly to Analysis move table!)
    document.querySelectorAll("#analysisFilterPills .filter-btn").forEach((b) => {
      b.addEventListener("click", () => {
        document.querySelectorAll("#analysisFilterPills .filter-btn").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        state.filter = b.dataset.filter;
        renderMoveTable();
      });
    });

    // Next Error jump button
    $("nextErrorBtn").addEventListener("click", () => {
      const nextErr = state.moves.find(
        (m) => m.ply > state.currentPly && ["inaccuracy", "mistake", "miss", "blunder"].includes(m.classification)
      );
      if (nextErr) {
        goToPly(nextErr.ply);
      } else {
        const firstErr = state.moves.find((m) => ["inaccuracy", "mistake", "miss", "blunder"].includes(m.classification));
        if (firstErr) {
          goToPly(firstErr.ply);
        } else {
          showToast("Maçta tespit edilen hata yok!");
        }
      }
    });

    // Game Review (Oyun İncelemesi) Expand Toggle, Start Review CTA & Clickable Mini Chart
    el.grExpandBtn?.addEventListener("click", () => {
      grExpanded = !grExpanded;
      renderSummary();
    });
    el.grStartReviewBtn?.addEventListener("click", () => {
      switchTab("analysis");
      goToPly(state.moves.length > 0 ? 1 : 0);
    });
    el.summaryEvalChartWrap?.addEventListener("click", (ev) => {
      const n = state.moves.length;
      if (n === 0) return;
      const rect = el.summaryEvalChartWrap.getBoundingClientRect();
      const frac = Math.max(0, Math.min(1, (ev.clientX - rect.left) / Math.max(1, rect.width)));
      const ply = Math.round(frac * n);
      switchTab("analysis");
      goToPly(ply);
    });

    // Export PGN buttons
    $("copyPgnBtn").addEventListener("click", async () => {
      if (!state.summary?.annotated_pgn) return;
      try {
        await navigator.clipboard.writeText(state.summary.annotated_pgn);
        showToast("Analizli PGN panoya kopyalandı!");
      } catch {
        showToast("Kopyalama başarısız — PGN İndir butonunu kullanabilirsiniz.");
      }
    });

    $("downloadPgnBtn").addEventListener("click", () => {
      if (!state.summary?.annotated_pgn) return;
      const blob = new Blob([state.summary.annotated_pgn], { type: "application/x-chess-pgn;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "stockfish-analiz.pgn";
      a.click();
      URL.revokeObjectURL(url);
      showToast("stockfish-analiz.pgn indirildi!");
    });

    // Keyboard shortcuts
    document.addEventListener("keydown", (ev) => {
      if (["TEXTAREA", "INPUT"].includes(document.activeElement.tagName)) return;
      if (ev.key === "ArrowLeft") {
        ev.preventDefault();
        stopAutoplay();
        if (isInOpeningStudio() && state.lessonMode !== "practice") stepOpeningBackward();
        else if (state.exploring) undoExploreMove();
        else goToPly(state.currentPly - 1);
      } else if (ev.key === "ArrowRight") {
        ev.preventDefault();
        stopAutoplay();
        if (isInOpeningStudio() && state.lessonMode !== "practice") stepOpeningForward();
        else if (!state.exploring) goToPly(state.currentPly + 1);
      } else if (ev.key === "Home") {
        ev.preventDefault();
        stopAutoplay();
        if (isInOpeningStudio() && state.lessonMode !== "practice") {
          state.openingBranch = [];
          if (state.activeLesson) goToLessonPly(0);
          else resetOpeningBranch();
        } else {
          goToPly(0);
        }
      } else if (ev.key === "End") {
        ev.preventDefault();
        stopAutoplay();
        if (isInOpeningStudio() && state.lessonMode !== "practice" && state.activeLesson) {
          goToLessonPly(getActiveLessonSteps().length);
        } else {
          goToPly(state.moves.length);
        }
      } else if (ev.key === "f" || ev.key === "F") {
        state.flipped = !state.flipped;
        renderBoard();
      } else if (ev.key === "p" || ev.key === "P") {
        setSidePanelOpen(!state.sidePanelOpen);
      } else if (ev.key === " ") {
        ev.preventDefault();
        toggleAutoplay();
      } else if (ev.key === "Escape") {
        el.promoModal.classList.add("hidden");
        el.voiceModal.classList.add("hidden");
        el.customizeModal.classList.add("hidden");
        clearPremoves(true);
        clearUserDrawings(true);
        exitExploreMode();
      }
    });
  }

  init();
})();
