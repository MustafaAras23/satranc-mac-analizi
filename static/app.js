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
    { key: "brilliant", label: "Parlak", symbol: "!!", color: "#22d3ee" },
    { key: "great", label: "Harika", symbol: "!", color: "#38bdf8" },
    { key: "best", label: "En İyi", symbol: "★", color: "#22c55e" },
    { key: "book", label: "Kitap", symbol: "📖", color: "#c084fc" },
    { key: "excellent", label: "Mükemmel", symbol: "✓", color: "#4ade80" },
    { key: "good", label: "İyi", symbol: "•", color: "#86efac" },
    { key: "inaccuracy", label: "Kusur", symbol: "?!", color: "#facc15" },
    { key: "mistake", label: "Hata", symbol: "?", color: "#fb923c" },
    { key: "blunder", label: "Büyük Hata", symbol: "??", color: "#ef4444" },
  ];

  const BOARD_THEMES = [
    { id: "theme-vintage", name: "Turkuaz & Ahşap", badge: "Özel", light: "#f3dac0", dark: "#5e8286", frame: "#3a2417" },
    { id: "theme-marquetry", name: "Mozaik & Sedef Kakma", badge: "Şekilli ✨", light: "#f0d29c", dark: "#783f1c", frame: "#d4a44c" },
    { id: "theme-royal-marble", name: "Kraliyet Mermer", badge: "Şekilli ✨", light: "#f1f0ec", dark: "#25544d", frame: "#d4af37" },
    { id: "theme-green", name: "Turnuva Yeşili", badge: "Temel", light: "#ebecd0", dark: "#739552", frame: "#4a6332" },
    { id: "theme-wood", name: "Klasik Ceviz", badge: "Temel", light: "#f0d9b5", dark: "#b58863", frame: "#7d5a3c" },
    { id: "theme-walnut", name: "Koyu Maun", badge: "Temel", light: "#e8cfa8", dark: "#7d4e2d", frame: "#4a2712" },
    { id: "theme-slate", name: "Gece Mavisi", badge: "Temel", light: "#dee3e6", dark: "#6f8799", frame: "#3d5161" },
    { id: "theme-purple", name: "Mor Kadife", badge: "Temel", light: "#e9e3f5", dark: "#765898", frame: "#4a3366" },
    { id: "theme-neon", name: "Neon Siber", badge: "Şekilli ✨", light: "#242b42", dark: "#121626", frame: "#22d3ee" },
  ];

  const state = {
    notation: "en", // "en" | "tr"
    flipped: false,
    showArrows: true,
    soundOn: true,
    voiceCoachOn: false,
    boardTheme: "theme-vintage",
    pieceSet: "vintage",
    coachId: "sabo",
    animSpeedMs: 220,
    showCoords: true,
    showLegalHints: true,
    voiceId: "custom_profile",
    voiceStyle: "energetic",
    voiceRate: 8,
    voicePitch: 0,
    neuralTtsReady: true,
    customSounds: {}, // slot -> {url, original_name}
    activeView: "vs", // "vs" | "analysis" | "puzzles" | "openings" | "history"
    activeTab: "input", // analysis subtab: "input" | "analysis" | "summary"
    filter: "all", // "all" | "errors" | "critical"
    importPlatform: "chesscom",
    currentSource: "manual",
    historyFavOnly: false,
    historyItems: [],

    // Openings Trainer state
    openingsCatalog: [],
    openingCategory: "all",
    activeLesson: null,
    lessonMode: "study", // "study" | "practice"
    lessonPly: 0,
    practiceHintArrow: null,
    practiceBusy: false,
    lastBubbleText: "",

    // VS Match Arena state
    vsOpponents: { bots: [], grandmasters: [] },
    vsSubTab: "bots", // "bots" | "gm"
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

    // Engine & settings
    depth: 16,
    timePerMove: 1.4,
    threads: 6,
    multipv: 3,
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
    topAccBadge: $("topAccBadge"),
    bottomColorDot: $("bottomColorDot"),
    bottomPlayerName: $("bottomPlayerName"),
    bottomEloPill: $("bottomEloPill"),
    bottomCaptured: $("bottomCaptured"),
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
    ringWhite: $("ringWhite"),
    ringBlack: $("ringBlack"),
    summaryAccWhite: $("summaryAccWhite"),
    summaryAccBlack: $("summaryAccBlack"),
    summaryNameWhite: $("summaryNameWhite"),
    summaryNameBlack: $("summaryNameBlack"),
    summaryAcplWhite: $("summaryAcplWhite"),
    summaryAcplBlack: $("summaryAcplBlack"),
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
    boardPickerGrid: $("boardPickerGrid"),
    piecePickerGrid: $("piecePickerGrid"),
    prefCoords: $("prefCoords"),
    prefLegalHints: $("prefLegalHints"),
    stageCoachAvatar: $("stageCoachAvatar"),
    stageCoachName: $("stageCoachName"),
    stageSpeechBubble: $("stageSpeechBubble"),
    stageSpeechTag: $("stageSpeechTag"),
    stageSpeechText: $("stageSpeechText"),
    stageSpeakBtn: $("stageSpeakBtn"),
    coachAvatarBtn: $("coachAvatarBtn"),
    openingsCatalog: $("openingsCatalog"),
    openingSearch: $("openingSearch"),
    openingsList: $("openingsList"),
    openingLessonView: $("openingLessonView"),
    lessonTitle: $("lessonTitle"),
    lessonEcoBadge: $("lessonEcoBadge"),
    lessonSummary: $("lessonSummary"),
    practiceBox: $("practiceBox"),
    practiceStatus: $("practiceStatus"),
    practiceCounter: $("practiceCounter"),
    practiceProgress: $("practiceProgress"),
    lessonStepsWrap: $("lessonStepsWrap"),
    lessonIdeasList: $("lessonIdeasList"),
    lessonTrapTip: $("lessonTrapTip"),
    vsLobby: $("vsLobby"),
    vsGmList: $("vsGmList"),
    vsBotGrid: $("vsBotGrid"),
    vsMatchView: $("vsMatchView"),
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

  // --- Lightweight Web Audio Synthesized Chess Sounds ---
  let audioCtx = null;
  function playSound(type = "move") {
    if (!state.soundOn) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (type === "capture") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(95, now + 0.085);
        gain.gain.setValueAtTime(0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        osc.start(now);
        osc.stop(now + 0.095);
      } else if (type === "check") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(620, now);
        osc.frequency.exponentialRampToValueAtTime(420, now + 0.14);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.16);
      } else {
        osc.type = "sine";
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(160, now + 0.055);
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
        osc.start(now);
        osc.stop(now + 0.065);
      }
    } catch {
      // Ignore audio errors
    }
  }

  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.remove("hidden");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.toast.classList.add("hidden"), 2500);
  }

  // --- Neural Turkish Voice Coach + Sequential Speech Queue + Custom Audio Clips ---
  let activeAudioEl = null;
  let activeReactionEl = null;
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

  function playMoveReactionSound(m) {
    if (!state.soundOn) return;
    // Check user's custom uploaded reaction clips by priority!
    if (m?.is_checkmate && playCustomSlot("checkmate")) return;
    if (m?.classification && playCustomSlot(m.classification)) return;
    if (m?.is_check && playCustomSlot("check")) return;
    if (m?.is_capture && playCustomSlot("capture")) return;
    playSound(m?.is_check ? "check" : m?.is_capture ? "capture" : "move");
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
    s = s.replace("x", " alış ");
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

    // Lively Turkish commentator style!
    const cls = m.classification;
    let hype = "";
    if (m.is_checkmate) hype = "Ve şah mat! Harika bir bitiriş!";
    else if (cls === "brilliant") hype = "Vay be! Tahtayı yakan parlak bir hamle geldi!";
    else if (cls === "great") hype = "İşte bu! Kritik anda tek doğru hamleyi buldu!";
    else if (cls === "blunder") hype = "Eyvah! Büyük hata geldi!";
    else if (cls === "mistake") hype = "Ayy, burada ciddi bir hata var!";
    else if (cls === "inaccuracy") hype = "Ufak bir kusur.";
    else if (cls === "best") hype = "Çok temiz, motorun bir numaralı tercihi!";
    else if (cls === "book") hype = "Kitap gibi açılış hamlesi.";

    return `${hype} ${sideText} ${moveSpoken} oynuyor. ${body}`.trim();
  }

  function stopSpeaking() {
    ttsReqSeq++;
    speechQueue.length = 0;
    speechBusy = false;
    if (activeAudioEl) {
      activeAudioEl.pause();
      activeAudioEl.currentTime = 0;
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

  async function playSingleSpeechItem(item, mySeq) {
    const { text, voiceId, rate, pitch } = item;
    const useVoice = voiceId || state.voiceId;
    const useRate = rate !== undefined ? rate : state.voiceRate;
    const usePitch = pitch !== undefined ? pitch : state.voicePitch;

    if (useVoice === "browser" || !state.neuralTtsReady) {
      await speakWithBrowserPromise(text, useRate);
      return;
    }

    el.coachSpeakBtn?.classList.add("speaking");
    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          voice: useVoice,
          rate: useRate,
          pitch: usePitch,
        }),
      });
      if (!res.ok) throw new Error("TTS HTTP error");
      const blob = await res.blob();
      if (mySeq !== ttsReqSeq) return;

      await new Promise((resolve) => {
        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);
        activeAudioEl = audio;
        const done = () => {
          URL.revokeObjectURL(url);
          if (activeAudioEl === audio) activeAudioEl = null;
          el.coachSpeakBtn?.classList.remove("speaking");
          resolve();
        };
        audio.onended = done;
        audio.onerror = done;
        audio.play().catch(done);
      });
    } catch {
      el.coachSpeakBtn?.classList.remove("speaking");
      if (mySeq === ttsReqSeq) {
        await speakWithBrowserPromise(text, useRate);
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
    }
  }

  function enqueueSpeech(fullText, opts = {}) {
    const clean = (fullText || "").trim();
    if (!clean) return;
    if (opts.clearFirst) {
      stopSpeaking();
    }
    const mySeq = ttsReqSeq;
    // Keep queue crisp (max 3 pending utterances so speech never lags behind rapid play)
    while (speechQueue.length >= 3) speechQueue.shift();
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
    const cls = [state.boardTheme];
    if (!state.showCoords) cls.push("hide-coords");
    if (!state.showLegalHints) cls.push("hide-legal-hints");
    document.body.className = cls.join(" ");
  }

  // --- Active Board Position Helpers ---
  function getActiveFen() {
    if (state.vsActive) {
      return state.vsFen;
    }
    if (state.puzzleActive && state.puzzle) {
      return state.puzzleFen;
    }
    if (state.activeLesson) {
      if (state.lessonPly === 0) return state.activeLesson.start_fen;
      return state.activeLesson.steps[state.lessonPly - 1].fen_after;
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
    if (state.vsActive) {
      return state.vsHistory.length > 0 ? state.vsHistory[state.vsHistory.length - 1] : null;
    }
    if (state.puzzleActive && state.puzzle) {
      return state.puzzleLastMove;
    }
    if (state.activeLesson) {
      if (state.lessonPly === 0) return null;
      return state.activeLesson.steps[state.lessonPly - 1];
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
    el.chessboard.querySelectorAll(".legal-dot, .legal-ring").forEach((d) => d.remove());
    if (!sq) return;
    const fromEl = el.chessboard.querySelector(`.square[data-sq="${sq}"]`);
    if (fromEl) fromEl.classList.add("selected");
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
    const { pieces, turn } = parseFenBoard(fen);
    const lastMove = getActiveLastMove();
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
        if (state.selectedSq === sq) {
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
            state.selectedSq = sq;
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

        // Classification badge on destination square for analyzed game moves
        if (!state.exploring && lastMove && lastMove.to === sq && lastMove.classification) {
          const badge = document.createElement("div");
          badge.className = `sq-badge cls-${lastMove.classification}`;
          badge.style.background = lastMove.class_color || "#22c55e";
          badge.textContent = lastMove.class_symbol || "★";
          sqEl.appendChild(badge);
        }

        sqEl.addEventListener("click", () => onSquareClick(sq));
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
    if (animSpec) runMoveAnimation(animSpec);
    renderArrows();
    renderEvalBar();
    renderPlayerBars();
  }

  function renderArrows() {
    if (!state.showArrows) {
      el.arrowOverlay.innerHTML = "";
      return;
    }

    let svg = "";

    // VS Match Hint Arrow
    if (state.vsActive) {
      if (state.vsHintArrow) {
        svg += buildArrowSvg(state.vsHintArrow.from, state.vsHintArrow.to, "#22c55e", 0.9, 15);
      }
      el.arrowOverlay.innerHTML = svg;
      return;
    }

    // Lichess Puzzle Coach Hint Arrow
    if (state.puzzleActive) {
      if (state.puzzleHintArrow) {
        svg += buildArrowSvg(state.puzzleHintArrow.from, state.puzzleHintArrow.to, "#22c55e", 0.92, 15);
      }
      el.arrowOverlay.innerHTML = svg;
      return;
    }

    // Opening Trainer arrows (hint arrow in practice, next-step arrow in study)
    if (state.activeLesson) {
      if (state.lessonMode === "practice" && state.practiceHintArrow) {
        svg += buildArrowSvg(state.practiceHintArrow.from, state.practiceHintArrow.to, "#22c55e", 0.9, 15);
      } else if (state.lessonMode === "study" && state.lessonPly < state.activeLesson.steps.length) {
        const nextSt = state.activeLesson.steps[state.lessonPly];
        svg += buildArrowSvg(nextSt.from, nextSt.to, "#22c55e", 0.72, 13);
      }
      el.arrowOverlay.innerHTML = svg;
      return;
    }

    // Hover PV arrow takes top priority
    if (state.hoverArrow) {
      svg += buildArrowSvg(state.hoverArrow.from, state.hoverArrow.to, "#38bdf8", 0.9, 14);
      el.arrowOverlay.innerHTML = svg;
      return;
    }

    if (state.exploring && state.exploreAnalysis) {
      const { best_from, best_to } = state.exploreAnalysis;
      if (best_from && best_to) {
        svg += buildArrowSvg(best_from, best_to, "#22d3ee", 0.85, 14);
      }
      el.arrowOverlay.innerHTML = svg;
      return;
    }

    // In game review:
    // If current move was suboptimal (inaccuracy/mistake/blunder), show what SHOULD have been played in green!
    // Otherwise show the engine's recommended NEXT move from current position in subtle cyan.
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

    if (state.vsActive && state.vsOpponent) {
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

    if (state.summary && !state.vsActive) {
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
  }

  // --- Interactive Board Move Handling ---
  function onSquareClick(sq) {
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

    // Interactive Opening Practice Mode!
    if (state.activeLesson && state.lessonMode === "practice") {
      handleOpeningPracticeMove(uci);
      return;
    }
    // If studying an opening and user drags a piece manually, step forward if it matches next lesson move
    if (state.activeLesson && state.lessonMode === "study") {
      const nextSt = state.activeLesson.steps[state.lessonPly];
      if (nextSt && nextSt.uci === uci) {
        goToLessonPly(state.lessonPly + 1);
      }
      state.selectedSq = null;
      renderBoard();
      return;
    }

    // If sitting in VS Lobby before choosing an opponent, guide user cleanly
    if (state.activeView === "vs" && !state.vsActive) {
      state.selectedSq = null;
      renderBoard();
      showToast("VS maç başlatmak için sağ panelden bir Elo botu veya Büyükusta seç!");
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

    // Sync top Illustrated Coach Speech Bubble in 100% Turkish!
    const coach = getCurrentCoach();
    const prefix = coach?.movePrefix?.[m.classification] || "";
    const bubbleLine = prefix ? `${prefix} ${m.comment || ""}` : (m.comment || "");
    setStageCoachMessage(bubbleLine, {
      tag: `${sideLabel} ${fmtMove(m)} · ${m.class_label}`,
      tagColor: m.class_color,
      speak: false,
    });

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

    if (m.best_uci && m.best_uci !== m.uci && ["good", "inaccuracy", "mistake", "blunder"].includes(m.classification)) {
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
    if (state.filter === "errors") return ["inaccuracy", "mistake", "blunder"].includes(m.classification);
    if (state.filter === "critical") return ["brilliant", "great", "mistake", "blunder"].includes(m.classification);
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

  // --- Summary Tab ---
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
    el.summaryAccWhite.textContent = `${s.white.accuracy}%`;
    el.summaryAccBlack.textContent = `${s.black.accuracy}%`;
    el.summaryAcplWhite.textContent = `ACPL: ${s.white.acpl}`;
    el.summaryAcplBlack.textContent = `ACPL: ${s.black.acpl}`;

    el.miniAccW.textContent = `${s.white.accuracy}%`;
    el.miniAccB.textContent = `${s.black.accuracy}%`;

    const circ = 2 * Math.PI * 42;
    el.ringWhite.style.strokeDashoffset = circ * (1 - s.white.accuracy / 100);
    el.ringBlack.style.strokeDashoffset = circ * (1 - s.black.accuracy / 100);

    // Breakdown rows
    el.breakdownTable.innerHTML = "";
    for (const cls of CLASS_ORDER) {
      const wCnt = s.white.counts[cls.key] || 0;
      const bCnt = s.black.counts[cls.key] || 0;
      const row = document.createElement("div");
      row.className = "bd-row";
      row.innerHTML = `
        <span class="bd-count" style="color:${wCnt ? cls.color : "var(--text-muted)"}">${wCnt}</span>
        <span class="bd-center">
          <span class="mini-badge" style="background:${cls.color}">${cls.symbol}</span>
          <span>${cls.label}</span>
        </span>
        <span class="bd-count" style="color:${bCnt ? cls.color : "var(--text-muted)"}">${bCnt}</span>
      `;
      el.breakdownTable.appendChild(row);
    }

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
    if (state.vsActive && state.vsOpponent) {
      el.headerModeTitle.textContent = `VS Maç · ${state.vsOpponent.name} (${state.vsOpponent.elo} Elo)`;
      return;
    }
    if (state.puzzleActive && state.puzzle) {
      el.headerModeTitle.textContent = `Bulmaca · #${state.puzzle.id} (${state.puzzle.rating} Elo)`;
      return;
    }
    if (state.activeLesson) {
      el.headerModeTitle.textContent = `Açılış · ${state.activeLesson.name}`;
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
    if (viewName !== "openings" && state.activeLesson) {
      state.activeLesson = null;
      state.practiceHintArrow = null;
      el.openingsCatalog.classList.remove("hidden");
      el.openingLessonView.classList.add("hidden");
    }
    if (viewName !== "vs" && state.vsActive) {
      exitVsToLobby();
    }
    if (viewName !== "puzzles" && state.puzzleActive) {
      state.puzzleSeq++;
      state.puzzleActive = false;
      state.puzzleBusy = false;
      state.puzzleHintArrow = null;
      state.puzzleHighlightSq = null;
    }
    state.activeView = viewName;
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
      showToast(`Analiz tamamlandı ve geçmişe kaydedildi! (${data.elapsed_seconds} sn)`);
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
    if (state.activeLesson) renderLessonSteps();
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
        const defThreads = Math.max(1, Math.min(6, Math.floor(cpu / 2)));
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
  }

  // --- Interactive Turkish Openings Trainer ---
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

      const card = document.createElement("div");
      card.className = "opening-card";
      card.innerHTML = `
        <div class="opening-card-top">
          <div class="opening-card-title">${op.name}</div>
          <div class="opening-card-badges">
            <span class="diff-pill">${op.eco}</span>
            <span class="diff-pill ${diffCls}">${op.difficulty}</span>
          </div>
        </div>
        <div class="opening-preview-moves">${sideText} · ${prevMoves}</div>
        <div class="opening-card-desc">${op.summary}</div>
        <div class="opening-card-actions">
          <button class="btn-xs primary study-btn">İncele (${op.total_plies} hamle)</button>
          <button class="btn-xs practice-btn">Pratik Yap</button>
        </div>
      `;

      card.querySelector(".study-btn").addEventListener("click", () => openLesson(op.id, "study"));
      card.querySelector(".practice-btn").addEventListener("click", () => openLesson(op.id, "practice"));
      el.openingsList.appendChild(card);
    }
  }

  async function openLesson(lessonId, mode = "study") {
    try {
      const res = await fetch(`/api/openings/${encodeURIComponent(lessonId)}`);
      const data = await res.json();
      if (!data.ok || !data.lesson) return;

      state.activeLesson = data.lesson;
      state.lessonMode = mode;
      state.lessonPly = 0;
      state.practiceHintArrow = null;
      state.practiceBusy = false;
      state.flipped = data.lesson.side === "black";

      el.openingsCatalog.classList.add("hidden");
      el.openingLessonView.classList.remove("hidden");
      el.lessonTitle.textContent = data.lesson.name;
      el.lessonEcoBadge.textContent = `${data.lesson.eco} · ${data.lesson.difficulty}`;
      el.lessonSummary.textContent = data.lesson.summary;

      el.lessonIdeasList.innerHTML = (data.lesson.ideas || []).map((i) => `<li>${i}</li>`).join("");
      el.lessonTrapTip.textContent = `İpucu & Tuzak: ${data.lesson.trap_tip}`;

      updateHeaderTitle();
      setLessonMode(mode);
    } catch {
      showToast("Açılış dersi yüklenemedi.");
    }
  }

  function setLessonMode(mode) {
    if (!state.activeLesson) return;
    state.lessonMode = mode;
    state.practiceHintArrow = null;
    state.practiceBusy = false;
    $("lessonModeStudy").classList.toggle("active", mode === "study");
    $("lessonModePractice").classList.toggle("active", mode === "practice");
    el.practiceBox.classList.toggle("hidden", mode !== "practice");
    $("lessonPrevBtn").classList.toggle("hidden", mode === "practice");
    $("lessonNextBtn").classList.toggle("hidden", mode === "practice");

    const coach = getCurrentCoach();
    const sideTr = state.activeLesson.side === "white" ? "Beyaz" : "Siyah";

    if (mode === "study") {
      state.lessonPly = 0;
      renderLessonSteps();
      renderBoard();
      refreshLegalMoves();
      setStageCoachMessage(coach.openingStart(state.activeLesson.name), {
        tag: `📖 ${state.activeLesson.eco} · Ders Modu`,
        tagColor: "#c084fc",
        speak: true,
      });
    } else {
      state.lessonPly = 0;
      updatePracticeProgress();
      renderLessonSteps();
      renderBoard();
      refreshLegalMoves();
      setStageCoachMessage(coach.practiceStart(state.activeLesson.name, sideTr), {
        tag: `🎯 Pratik · ${sideTr}`,
        tagColor: "#38bdf8",
        speak: true,
      });
      // If user is practicing Black, auto-play White's first book move!
      maybeAutoPlayOpponentInPractice();
    }
  }

  function goToLessonPly(targetPly) {
    if (!state.activeLesson) return;
    const prev = state.lessonPly;
    const clamped = Math.max(0, Math.min(state.activeLesson.steps.length, targetPly));
    state.lessonPly = clamped;
    state.selectedSq = null;

    let animSpec = null;
    if (clamped === prev + 1 && clamped > 0) {
      const st = state.activeLesson.steps[clamped - 1];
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
    } else if (clamped === prev - 1 && prev > 0) {
      const st = state.activeLesson.steps[prev - 1];
      animSpec = {
        from: st.to,
        to: st.from,
        rook: st.is_castling ? getCastlingRookSquares(st, true) : null,
      };
    }

    renderLessonSteps();
    renderBoard(animSpec);
    refreshLegalMoves();

    if (clamped === 0) {
      const coach = getCurrentCoach();
      setStageCoachMessage(coach.openingStart(state.activeLesson.name), {
        tag: `📖 ${state.activeLesson.eco} · Başlangıç`,
        tagColor: "#c084fc",
      });
    } else {
      const st = state.activeLesson.steps[clamped - 1];
      const prefix = st.color === "white" ? `${st.move_number}.` : `${st.move_number}...`;
      setStageCoachMessage(`${prefix} ${fmtMove(st)} — ${st.note}`, {
        tag: `📖 ${state.activeLesson.name} (${clamped}/${state.activeLesson.steps.length})`,
        tagColor: "#22c55e",
        speak: true,
      });
    }
  }

  function renderLessonSteps() {
    if (!state.activeLesson || !el.lessonStepsWrap) return;
    el.lessonStepsWrap.innerHTML = "";
    const isPractice = state.lessonMode === "practice";

    for (const st of state.activeLesson.steps) {
      const btn = document.createElement("button");
      const label = st.color === "white" ? `${st.move_number}. ${fmtMove(st)}` : fmtMove(st);
      let cls = "step-chip";
      if (st.ply === state.lessonPly) cls += " active";
      else if (st.ply < state.lessonPly) cls += " done";
      else if (isPractice) cls += " locked";

      btn.className = cls;
      btn.textContent = isPractice && st.ply > state.lessonPly ? "•••" : label;
      if (!isPractice) {
        btn.addEventListener("click", () => goToLessonPly(st.ply));
      }
      el.lessonStepsWrap.appendChild(btn);
    }
  }

  function updatePracticeProgress() {
    if (!state.activeLesson) return;
    const total = state.activeLesson.steps.length;
    const done = state.lessonPly;
    el.practiceCounter.textContent = `${done} / ${total}`;
    el.practiceProgress.style.width = `${Math.round((done / Math.max(1, total)) * 100)}%`;
    if (done >= total) {
      el.practiceStatus.textContent = "🎉 Açılış tamamlandı! Harika iş!";
    } else {
      const next = state.activeLesson.steps[done];
      const isUserTurn = next.color === state.activeLesson.side;
      el.practiceStatus.textContent = isUserTurn
        ? "Sıra sende — doğru açılış hamlesini tahtada oyna!"
        : "Rakip hamlesi oynanıyor…";
    }
  }

  function maybeAutoPlayOpponentInPractice() {
    if (!state.activeLesson || state.lessonMode !== "practice") return;
    if (state.lessonPly >= state.activeLesson.steps.length) return;
    const next = state.activeLesson.steps[state.lessonPly];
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
      refreshLegalMoves();

      if (state.lessonPly >= state.activeLesson.steps.length) {
        const coach = getCurrentCoach();
        setStageCoachMessage(coach.practiceDone(state.activeLesson.name), {
          tag: "🏆 Pratik Tamamlandı!",
          tagColor: "#22c55e",
          speak: true,
        });
      }
    }, pracDelay);
  }

  function handleOpeningPracticeMove(uci) {
    if (!state.activeLesson || state.practiceBusy) return;
    if (state.lessonPly >= state.activeLesson.steps.length) return;

    const expected = state.activeLesson.steps[state.lessonPly];
    const coach = getCurrentCoach();
    state.selectedSq = null;

    if (uci === expected.uci) {
      state.practiceHintArrow = null;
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
      refreshLegalMoves();

      if (state.lessonPly >= state.activeLesson.steps.length) {
        setStageCoachMessage(coach.practiceDone(state.activeLesson.name), {
          tag: "🏆 Tebrikler!",
          tagColor: "#22c55e",
          speak: true,
        });
        showToast("Açılış pratiğini hatasız tamamladın!");
      } else {
        const praise = coach.practiceRight[state.lessonPly % coach.practiceRight.length];
        setStageCoachMessage(`${praise} ${expected.note}`, {
          tag: `✅ Doğru · ${fmtMove(expected)}`,
          tagColor: "#22c55e",
          speak: true,
        });
        maybeAutoPlayOpponentInPractice();
      }
    } else {
      playSound("capture");
      const hintPiece = `${expected.from} karesindeki taşı hareket ettirmeyi dene`;
      setStageCoachMessage(coach.practiceWrong(hintPiece), {
        tag: "Tekrar Dene",
        tagColor: "#fb923c",
        speak: true,
      });
      renderBoard();
    }
  }

  function setVoiceStyle(vstyle) {
    state.voiceStyle = vstyle;
    $("styleEnergetic").classList.toggle("active", vstyle === "energetic");
    $("styleClassic").classList.toggle("active", vstyle === "classic");
    localStorage.setItem("sf_voice_style", vstyle);
  }

  function restoreVisualAndVoicePrefs() {
    state.boardTheme = localStorage.getItem("sf_board_theme") || "theme-vintage";
    state.showCoords = localStorage.getItem("sf_show_coords") !== "0";
    state.showLegalHints = localStorage.getItem("sf_show_legal") !== "0";
    const savedSpeed = parseInt(localStorage.getItem("sf_anim_speed") || "220", 10);
    if (!Number.isNaN(savedSpeed)) state.animSpeedMs = savedSpeed;
    setVsBotSpeed(localStorage.getItem("sf_vs_speed") || "normal");

    applyBodyThemeClasses();

    const savedPieces = localStorage.getItem("sf_piece_set") || "vintage";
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

  function startVsMatch(opponent) {
    stopAutoplay();
    state.vsMatchSeq++;
    state.activeLesson = null;
    state.vsActive = true;
    state.vsOpponent = opponent;
    state.vsUserColor =
      state.vsPreferredColor === "random"
        ? Math.random() < 0.5 ? "white" : "black"
        : state.vsPreferredColor;
    state.flipped = state.vsUserColor === "black";
    state.vsFen = START_FEN;
    state.vsHistory = [];
    state.vsEval = { win_pct: 50, bar_pct: 50, display: "0.00" };
    state.vsThinking = false;
    state.vsGameOver = false;
    state.vsHintArrow = null;
    state.selectedSq = null;
    state.legalMoves = state.vsUserColor === "white" ? START_WHITE_LEGAL_MOVES : {};

    state.headers = {
      White: state.vsUserColor === "white" ? "Sen" : opponent.name,
      Black: state.vsUserColor === "black" ? "Sen" : opponent.name,
      Event: `VS Maç — ${opponent.name} (${opponent.elo} Elo)`,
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
    const startBanter = opponent.banter?.start || `${opponent.elo} Elo seviyesinde hazırım! Güzel bir maç olsun.`;
    appendVsChat("opponent", opponent.name, window.getOpponentAvatar(opponent), startBanter);
    const coachStart = `${opponent.name} (${opponent.elo} Elo) ile maça başladık! Merkeze hâkim ol, taşlarını hızlı geliştir — her hamlede yanındayım.`;
    appendVsChat("coach", coach.name, coach.avatar, coachStart);
    setStageCoachMessage(coachStart, { tag: `VS · ${opponent.name} (${opponent.elo})`, tagColor: "#10b981", speak: true });
    if (state.voiceCoachOn && startBanter) {
      enqueueSpeech(commentToSpokenTurkish(startBanter), { ...getOpponentVoiceSpec(opponent), clearFirst: false });
    }

    renderBoard();

    if (state.vsUserColor === "black") {
      requestVsBotMove();
    } else {
      el.vsStatusText.textContent = "Sıra sende — Beyaz ile ilk hamleni oyna!";
      refreshLegalMoves();
    }
  }

  async function handleVsPlayerMove(uci) {
    if (!state.vsActive || state.vsThinking || state.vsGameOver) return;
    const { turn } = parseFenBoard(state.vsFen);
    if (turn !== state.vsUserColor) return;

    const fenBefore = state.vsFen;
    const beforePieces = parseFenBoard(fenBefore).pieces;
    state.selectedSq = null;
    state.vsHintArrow = null;
    state.vsThinking = true;
    el.vsRetryBanner?.classList.add("hidden");
    el.vsStatusText.textContent = "Hamlen değerlendiriliyor…";

    try {
      const res = await fetch("/api/vs/player-move", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fen: fenBefore, uci, opponent_id: state.vsOpponent.id }),
      });
      const data = await res.json();
      if (!data.ok) {
        state.vsThinking = false;
        el.vsStatusText.textContent = "Sıra sende!";
        showToast(data.error || "Hamle geçersiz veya değerlendirilemedi.");
        renderBoard();
        return;
      }

      const mv = data.move;
      state.vsFen = data.fen;
      state.vsEval = mv.eval_after;
      state.legalMoves = data.legal_moves || {};
      state.vsHistory.push(mv);

      const animSpec = {
        from: mv.from,
        to: mv.to,
        rook: mv.is_castling ? getCastlingRookSquares(mv, false) : null,
        isCapture: mv.is_capture,
        capturedPiece: mv.is_capture ? beforePieces[mv.to] || null : null,
        isCheckmate: mv.is_checkmate,
      };
      playMoveReactionSound(mv);
      renderBoard(animSpec);
      renderVsMovesStrip();

      const coach = getCurrentCoach();
      const prefix = mv.classification === "book" ? "" : (coach?.movePrefix?.[mv.classification] || "");
      const dynamicLine = `${prefix} ${mv.comment}`.trim();
      const badgeHtml = `<span class="mini-badge" style="background:${mv.class_color}">${mv.class_symbol}</span>`;
      appendVsChat("coach", coach.name, coach.avatar, dynamicLine, badgeHtml);
      setStageCoachMessage(dynamicLine, {
        tag: `${fmtMove(mv)} · ${mv.class_label}`,
        tagColor: mv.class_color,
        speak: true,
        queue: false,
      });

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
      state.vsThinking = false;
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
    el.vsStatusText.textContent = `${state.vsOpponent.name} düşünüyor…`;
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
        playMoveReactionSound(data);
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
      } else {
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
    state.headers.Result = resultStr;
    el.vsResultBanner.classList.remove("hidden");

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
    } else if (outcome === "bot_win") {
      title = `${opp.name} (${opp.elo} Elo) kazandı — Maçı analiz edip nerede kırıldığını görelim!`;
      setStageCoachMessage("Üzülme, her yenilgi en iyi derstir! 'Maçı Analiz Et' ile dönüm noktalarına birlikte bakalım.", {
        tag: "Maç Bitti",
        tagColor: "#f59e0b",
        speak: true,
      });
    } else {
      setStageCoachMessage("Sağlam mücadele, maç berabere bitti!", { tag: "Beraberlik", tagColor: "#94a3b8" });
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
    const pgn = `[Event "${state.headers.Event}"]\n[White "${state.headers.White}"]\n[Black "${state.headers.Black}"]\n[Result "${state.headers.Result}"]\n\n${movesText}`;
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

  // --- Online Game Import (Chess.com / Lichess) ---
  function setImportPlatform(plat) {
    state.importPlatform = plat;
    $("platChesscom").classList.toggle("active", plat === "chesscom");
    $("platLichess").classList.toggle("active", plat === "lichess");
    localStorage.setItem("sf_import_plat", plat);
  }

  async function fetchOnlineGames() {
    const username = el.importUsername.value.trim();
    el.importError.classList.add("hidden");
    if (!username) {
      el.importError.textContent = "Lütfen bir kullanıcı adı girin.";
      el.importError.classList.remove("hidden");
      return;
    }

    localStorage.setItem("sf_import_user", username);
    el.importFetchBtn.disabled = true;
    el.importFetchBtn.textContent = "…";

    try {
      const ep = state.importPlatform === "lichess" ? "/api/import/lichess" : "/api/import/chesscom";
      const res = await fetch(`${ep}?username=${encodeURIComponent(username)}&limit=15`);
      const data = await res.json();
      if (!data.ok) {
        throw new Error(data.error || "Maçlar getirilemedi.");
      }
      renderImportedGames(data.games || []);
    } catch (err) {
      el.importError.textContent = err.message;
      el.importError.classList.remove("hidden");
      el.importList.classList.add("hidden");
    } finally {
      el.importFetchBtn.disabled = false;
      el.importFetchBtn.textContent = "Getir";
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

        playSound(sm.is_check ? "check" : sm.is_capture ? "capture" : "move");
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

      playSound(pm.is_checkmate ? "check" : pm.is_capture ? "capture" : "move");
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

        playSound(om.is_check ? "check" : om.is_capture ? "capture" : "move");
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
      playSound(step.is_check ? "check" : step.is_capture ? "capture" : "move");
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
    // Left Rail Primary Views
    document.querySelectorAll(".rail-btn").forEach((b) => {
      b.addEventListener("click", () => switchView(b.dataset.view));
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
    $("vsSubGm").addEventListener("click", () => {
      state.vsSubTab = "gm";
      $("vsSubGm").classList.add("active");
      $("vsSubBots").classList.remove("active");
      el.vsGmList.classList.remove("hidden");
      el.vsBotGrid.classList.add("hidden");
    });
    $("vsSubBots").addEventListener("click", () => {
      state.vsSubTab = "bots";
      $("vsSubBots").classList.add("active");
      $("vsSubGm").classList.remove("active");
      el.vsBotGrid.classList.remove("hidden");
      el.vsGmList.classList.add("hidden");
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
        setBoardTheme(btn.dataset.comboBoard);
        setPieceSet(btn.dataset.comboPiece);
        showToast(`${btn.textContent.trim()} uygulandı!`);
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

    // Openings Trainer Controls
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
      state.activeLesson = null;
      state.practiceHintArrow = null;
      el.openingLessonView.classList.add("hidden");
      el.openingsCatalog.classList.remove("hidden");
      updateHeaderTitle();
      renderBoard();
      refreshLegalMoves();
      const coach = getCurrentCoach();
      if (coach) setStageCoachMessage(coach.greeting, { tag: coach.role });
    });
    $("lessonModeStudy").addEventListener("click", () => setLessonMode("study"));
    $("lessonModePractice").addEventListener("click", () => setLessonMode("practice"));
    $("lessonPrevBtn").addEventListener("click", () => goToLessonPly(state.lessonPly - 1));
    $("lessonNextBtn").addEventListener("click", () => goToLessonPly(state.lessonPly + 1));
    $("practiceHintBtn").addEventListener("click", () => {
      if (!state.activeLesson || state.lessonPly >= state.activeLesson.steps.length) return;
      const exp = state.activeLesson.steps[state.lessonPly];
      state.practiceHintArrow = { from: exp.from, to: exp.to };
      renderArrows();
      setStageCoachMessage(`İpucu: ${fmtMove(exp)} — ${exp.note}`, {
        tag: "💡 İpucu",
        tagColor: "#facc15",
      });
    });
    $("practiceRestartBtn").addEventListener("click", () => setLessonMode("practice"));
    $("lessonAnalyzeSfBtn").addEventListener("click", () => {
      if (!state.activeLesson) return;
      const pgnMoves = state.activeLesson.steps
        .map((s) => (s.color === "white" ? `${s.move_number}. ${s.san}` : s.san))
        .join(" ");
      el.movesInput.value = pgnMoves;
      el.fenInput.value = "";
      state.currentSource = "manual";
      state.activeLesson = null;
      el.openingLessonView.classList.add("hidden");
      el.openingsCatalog.classList.remove("hidden");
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

    // Transport buttons (work for both Match Analysis and Opening Lesson Study!)
    $("btnFirst").addEventListener("click", () => {
      stopAutoplay();
      if (state.activeLesson && state.lessonMode === "study") goToLessonPly(0);
      else goToPly(0);
    });
    $("btnPrev").addEventListener("click", () => {
      stopAutoplay();
      if (state.activeLesson && state.lessonMode === "study") goToLessonPly(state.lessonPly - 1);
      else goToPly(state.currentPly - 1);
    });
    $("btnNext").addEventListener("click", () => {
      stopAutoplay();
      if (state.activeLesson && state.lessonMode === "study") goToLessonPly(state.lessonPly + 1);
      else goToPly(state.currentPly + 1);
    });
    $("btnLast").addEventListener("click", () => {
      stopAutoplay();
      if (state.activeLesson && state.lessonMode === "study") goToLessonPly(state.activeLesson.steps.length);
      else goToPly(state.moves.length);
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

    // Depth presets
    document.querySelectorAll(".preset-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".preset-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.depth = parseInt(btn.dataset.depth, 10);
        state.timePerMove = parseFloat(btn.dataset.time);
        el.depthSummary.textContent = `Derinlik ${state.depth}`;
      });
    });

    el.threadsSlider.addEventListener("input", () => {
      state.threads = parseInt(el.threadsSlider.value, 10);
      el.threadsVal.textContent = state.threads;
    });

    el.multipvSlider.addEventListener("input", () => {
      state.multipv = parseInt(el.multipvSlider.value, 10);
      el.multipvVal.textContent = state.multipv;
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
        (m) => m.ply > state.currentPly && ["inaccuracy", "mistake", "blunder"].includes(m.classification)
      );
      if (nextErr) {
        goToPly(nextErr.ply);
      } else {
        const firstErr = state.moves.find((m) => ["inaccuracy", "mistake", "blunder"].includes(m.classification));
        if (firstErr) {
          goToPly(firstErr.ply);
        } else {
          showToast("Maçta tespit edilen hata yok!");
        }
      }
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
        if (state.activeLesson && state.lessonMode === "study") goToLessonPly(state.lessonPly - 1);
        else if (state.exploring) undoExploreMove();
        else goToPly(state.currentPly - 1);
      } else if (ev.key === "ArrowRight") {
        ev.preventDefault();
        stopAutoplay();
        if (state.activeLesson && state.lessonMode === "study") goToLessonPly(state.lessonPly + 1);
        else if (!state.exploring) goToPly(state.currentPly + 1);
      } else if (ev.key === "Home") {
        ev.preventDefault();
        stopAutoplay();
        if (state.activeLesson && state.lessonMode === "study") goToLessonPly(0);
        else goToPly(0);
      } else if (ev.key === "End") {
        ev.preventDefault();
        stopAutoplay();
        if (state.activeLesson && state.lessonMode === "study") goToLessonPly(state.activeLesson.steps.length);
        else goToPly(state.moves.length);
      } else if (ev.key === "f" || ev.key === "F") {
        state.flipped = !state.flipped;
        renderBoard();
      } else if (ev.key === " ") {
        ev.preventDefault();
        toggleAutoplay();
      } else if (ev.key === "Escape") {
        el.promoModal.classList.add("hidden");
        el.voiceModal.classList.add("hidden");
        el.customizeModal.classList.add("hidden");
        exitExploreMode();
      }
    });
  }

  init();
})();
