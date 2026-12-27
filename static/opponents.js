/* Illustrated Vector Portraits for 10 Famous Real Grandmasters + Geometric Pro Badges for 200-Elo Bots. */

(() => {
  // Distinctive studio-illustrated portrait SVGs for each real chess legend
  const GM_AVATARS = {
    gm_morphy: `<svg viewBox="0 0 100 100" class="opp-avatar-svg"><defs><linearGradient id="gm1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#78350f"/><stop offset="100%" stop-color="#1c1917"/></linearGradient></defs><rect width="100" height="100" rx="16" fill="url(#gm1)"/><path d="M16 100 C18 80,32 73,50 73 C68 73,82 80,84 100 Z" fill="#18181b"/><path d="M40 74 L50 93 L60 74 Z" fill="#f8fafc"/><path d="M46 77 L54 77 L52 84 L48 84 Z" fill="#111827"/><rect x="44" y="62" width="12" height="14" rx="5" fill="#e5b899"/><path d="M32 42 C32 25,40 20,50 20 C60 20,68 25,68 42 C68 57,61 69,50 70 C39 69,32 57,32 42 Z" fill="#f6d5bc"/><path d="M30 43 C28 24,39 12,51 12 C64 12,72 22,70 43 C67 31,61 26,50 25 C40 26,34 32,30 43 Z" fill="#3b2618"/><circle cx="42" cy="44" r="2.6" fill="#1e293b"/><circle cx="58" cy="44" r="2.6" fill="#1e293b"/><path d="M45 57 Q50 61 55 57" fill="none" stroke="#9a5c3c" stroke-width="1.8" stroke-linecap="round"/></svg>`,

    gm_capablanca: `<svg viewBox="0 0 100 100" class="opp-avatar-svg"><defs><linearGradient id="gm2" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0c4a6e"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs><rect width="100" height="100" rx="16" fill="url(#gm2)"/><path d="M16 100 C18 80,32 73,50 73 C68 73,82 80,84 100 Z" fill="#1e293b"/><path d="M40 74 L50 94 L60 74 Z" fill="#f8fafc"/><path d="M47 76 L53 76 L54 96 L46 96 Z" fill="#0369a1"/><rect x="44" y="62" width="12" height="14" rx="5" fill="#dfa983"/><path d="M33 43 C33 26,41 21,50 21 C59 21,67 26,67 43 C67 57,60 69,50 70 C40 69,33 57,33 43 Z" fill="#f0c4a2"/><path d="M31 40 C31 21,40 13,50 13 C62 13,69 21,69 40 C65 29,58 24,49 24 C40 24,35 30,31 40 Z" fill="#18181b"/><path d="M39 20 Q50 15 62 21" fill="none" stroke="#64748b" stroke-width="1.6" opacity=".6"/><circle cx="42" cy="45" r="2.6" fill="#0f172a"/><circle cx="58" cy="45" r="2.6" fill="#0f172a"/><path d="M44 58 Q50 61.5 56 58" fill="none" stroke="#8c5434" stroke-width="1.8" stroke-linecap="round"/></svg>`,

    gm_tal: `<svg viewBox="0 0 100 100" class="opp-avatar-svg"><defs><linearGradient id="gm3" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#7f1d1d"/><stop offset="100%" stop-color="#18181b"/></linearGradient></defs><rect width="100" height="100" rx="16" fill="url(#gm3)"/><path d="M16 100 C18 80,32 73,50 73 C68 73,82 80,84 100 Z" fill="#27272a"/><path d="M41 74 L50 94 L59 74 Z" fill="#e4e4e7"/><rect x="44" y="62" width="12" height="14" rx="5" fill="#dfae8d"/><path d="M33 43 C33 26,41 21,50 21 C59 21,67 26,67 43 C67 57,60 69,50 70 C40 69,33 57,33 43 Z" fill="#f2cbb0"/><path d="M29 44 C26 22,38 10,51 11 C65 11,74 22,70 44 C66 31,60 25,50 26 C40 25,34 31,29 44 Z" fill="#1c1917"/><path d="M37 40 Q42 36.5 47 40" fill="none" stroke="#1c1917" stroke-width="2.4" stroke-linecap="round"/><path d="M53 40 Q58 36.5 63 40" fill="none" stroke="#1c1917" stroke-width="2.4" stroke-linecap="round"/><circle cx="42" cy="45" r="3" fill="#09090b"/><circle cx="58" cy="45" r="3" fill="#09090b"/><circle cx="43" cy="44" r="1" fill="#ef4444"/><circle cx="59" cy="44" r="1" fill="#ef4444"/><path d="M43 58 Q50 63 57 57" fill="none" stroke="#7c2d12" stroke-width="2" stroke-linecap="round"/></svg>`,

    gm_polgar: `<svg viewBox="0 0 100 100" class="opp-avatar-svg"><defs><linearGradient id="gm4" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#831843"/><stop offset="100%" stop-color="#1e1b4b"/></linearGradient></defs><rect width="100" height="100" rx="16" fill="url(#gm4)"/><path d="M24 44 C20 65,20 84,26 96 L74 96 C80 84,80 65,76 44 C74 22,64 13,50 13 C36 13,26 22,24 44 Z" fill="#7c2d12"/><path d="M18 100 C20 81,33 74,50 74 C67 74,80 81,82 100 Z" fill="#312e81"/><path d="M42 74 L50 91 L58 74 Z" fill="#fdf2f8"/><rect x="44" y="62" width="12" height="14" rx="5" fill="#ecc0a2"/><path d="M33 43 C33 27,41 21,50 21 C59 21,67 27,67 43 C67 57,60 69,50 70 C40 69,33 57,33 43 Z" fill="#fce0cb"/><path d="M31 44 C30 24,42 14,54 15 C66 16,74 27,70 46 C67 33,60 27,51 25 C42 28,36 35,31 44 Z" fill="#9a3412"/><circle cx="42" cy="45" r="2.7" fill="#1e293b"/><circle cx="58" cy="45" r="2.7" fill="#1e293b"/><circle cx="43" cy="44" r="1" fill="#fff"/><circle cx="59" cy="44" r="1" fill="#fff"/><path d="M43 58 Q50 63 57 58" fill="none" stroke="#be123c" stroke-width="2" stroke-linecap="round"/></svg>`,

    gm_karpov: `<svg viewBox="0 0 100 100" class="opp-avatar-svg"><defs><linearGradient id="gm5" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1e3a8a"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs><rect width="100" height="100" rx="16" fill="url(#gm5)"/><path d="M16 100 C18 80,32 73,50 73 C68 73,82 80,84 100 Z" fill="#334155"/><path d="M41 74 L50 93 L59 74 Z" fill="#f8fafc"/><path d="M47 76 L53 76 L54 96 L46 96 Z" fill="#1d4ed8"/><rect x="44" y="62" width="12" height="14" rx="5" fill="#e2b99b"/><path d="M33 43 C33 26,41 21,50 21 C59 21,67 26,67 43 C67 57,60 69,50 70 C40 69,33 57,33 43 Z" fill="#f5d5bd"/><path d="M32 40 C32 22,41 14,52 14 C64 14,70 22,68 40 C64 30,58 25,49 25 C40 26,35 31,32 40 Z" fill="#64748b"/><circle cx="42" cy="45" r="2.5" fill="#1e293b"/><circle cx="58" cy="45" r="2.5" fill="#1e293b"/><path d="M44 58 L56 58" fill="none" stroke="#9a674a" stroke-width="1.8" stroke-linecap="round"/></svg>`,

    gm_fischer: `<svg viewBox="0 0 100 100" class="opp-avatar-svg"><defs><linearGradient id="gm6" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#9a3412"/><stop offset="100%" stop-color="#18181b"/></linearGradient></defs><rect width="100" height="100" rx="16" fill="url(#gm6)"/><path d="M16 100 C18 80,32 73,50 73 C68 73,82 80,84 100 Z" fill="#57534e"/><path d="M40 74 L50 94 L60 74 Z" fill="#fef3c7"/><path d="M47 76 L53 76 L54 96 L46 96 Z" fill="#7c2d12"/><rect x="44" y="62" width="12" height="14" rx="5" fill="#e2b798"/><path d="M33 43 C33 26,41 21,50 21 C59 21,67 26,67 43 C67 57,60 69,50 70 C40 69,33 57,33 43 Z" fill="#f7d7be"/><path d="M31 41 C31 20,41 13,52 13 C64 13,70 21,69 41 C65 28,58 24,49 24 C40 24,35 30,31 41 Z" fill="#5c3a21"/><path d="M37 40 L46 41.5M54 41.5 L63 40" stroke="#452814" stroke-width="2" stroke-linecap="round"/><circle cx="42" cy="45" r="2.6" fill="#0f172a"/><circle cx="58" cy="45" r="2.6" fill="#0f172a"/><path d="M44 58 Q50 61 56 58" fill="none" stroke="#8c5434" stroke-width="1.8" stroke-linecap="round"/></svg>`,

    gm_nakamura: `<svg viewBox="0 0 100 100" class="opp-avatar-svg"><defs><linearGradient id="gm7" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#155e75"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs><rect width="100" height="100" rx="16" fill="url(#gm7)"/><path d="M16 100 C18 80,32 73,50 73 C68 73,82 80,84 100 Z" fill="#0f172a"/><path d="M39 74 L50 93 L61 74 Z" fill="#06b6d4"/><rect x="44" y="62" width="12" height="14" rx="5" fill="#dca984"/><path d="M32 44 C32 27,40 21,50 21 C60 21,68 27,68 44 C68 58,61 69,50 70 C39 69,32 58,32 44 Z" fill="#f0c4a0"/><path d="M31 41 C30 22,40 13,50 13 C62 13,70 22,69 41 C64 29,57 25,50 25 C43 25,36 29,31 41 Z" fill="#18181b"/><circle cx="42" cy="45" r="2.6" fill="#09090b"/><circle cx="58" cy="45" r="2.6" fill="#09090b"/><circle cx="43" cy="44" r=".9" fill="#fff"/><circle cx="59" cy="44" r=".9" fill="#fff"/><path d="M42 57 Q50 63.5 58 57 Z" fill="#fff"/><path d="M42 57 Q50 63.5 58 57" fill="none" stroke="#7c2d12" stroke-width="1.6"/></svg>`,

    gm_anand: `<svg viewBox="0 0 100 100" class="opp-avatar-svg"><defs><linearGradient id="gm8" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#581c87"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs><rect width="100" height="100" rx="16" fill="url(#gm8)"/><path d="M16 100 C18 80,32 73,50 73 C68 73,82 80,84 100 Z" fill="#1e293b"/><path d="M41 74 L50 93 L59 74 Z" fill="#f1f5f9"/><rect x="44" y="62" width="12" height="14" rx="5" fill="#b47952"/><path d="M32 44 C32 27,40 21,50 21 C60 21,68 27,68 44 C68 58,61 69,50 70 C39 69,32 58,32 44 Z" fill="#c98e67"/><path d="M31 40 C31 22,40 14,50 14 C61 14,69 22,69 40 C65 29,58 25,50 25 C42 25,35 29,31 40 Z" fill="#1c1917"/><rect x="35" y="40" width="13" height="9.5" rx="3.5" fill="rgba(255,255,255,0.12)" stroke="#e2e8f0" stroke-width="1.6"/><rect x="52" y="40" width="13" height="9.5" rx="3.5" fill="rgba(255,255,255,0.12)" stroke="#e2e8f0" stroke-width="1.6"/><line x1="48" y1="45" x2="52" y2="45" stroke="#e2e8f0" stroke-width="1.6"/><circle cx="41.5" cy="45" r="2.4" fill="#09090b"/><circle cx="58.5" cy="45" r="2.4" fill="#09090b"/><path d="M43 58 Q50 63 57 58" fill="none" stroke="#5c2d16" stroke-width="1.9" stroke-linecap="round"/></svg>`,

    gm_kasparov: `<svg viewBox="0 0 100 100" class="opp-avatar-svg"><defs><linearGradient id="gm9" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#991b1b"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs><rect width="100" height="100" rx="16" fill="url(#gm9)"/><path d="M15 100 C17 79,32 72,50 72 C68 72,83 79,85 100 Z" fill="#1e293b"/><path d="M40 73 L50 94 L60 73 Z" fill="#f8fafc"/><path d="M47 76 L53 76 L54 96 L46 96 Z" fill="#b91c1c"/><rect x="43" y="61" width="14" height="14" rx="5" fill="#d8a27c"/><path d="M31 43 C31 26,40 20,50 20 C60 20,69 26,69 43 C69 57,61 69,50 70 C39 69,31 57,31 43 Z" fill="#ecc09e"/><path d="M30 41 C29 21,39 12,50 12 C62 12,71 21,70 41 C66 29,59 24,50 24 C41 24,34 29,30 41 Z" fill="#3f3f46"/><path d="M36 39 L46 41M54 41 L64 39" stroke="#27272a" stroke-width="2.6" stroke-linecap="round"/><circle cx="42" cy="45" r="2.7" fill="#09090b"/><circle cx="58" cy="45" r="2.7" fill="#09090b"/><path d="M43 58 Q50 60 57 58" fill="none" stroke="#7c2d12" stroke-width="2" stroke-linecap="round"/></svg>`,

    gm_carlsen: `<svg viewBox="0 0 100 100" class="opp-avatar-svg"><defs><linearGradient id="gm10" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#065f46"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs><rect width="100" height="100" rx="16" fill="url(#gm10)"/><path d="M16 100 C18 80,32 73,50 73 C68 73,82 80,84 100 Z" fill="#1e293b"/><path d="M40 74 L50 93 L60 74 Z" fill="#e2e8f0"/><rect x="44" y="62" width="12" height="14" rx="5" fill="#e5b999"/><path d="M32 43 C32 26,40 20,50 20 C60 20,68 26,68 43 C68 57,61 69,50 70 C39 69,32 57,32 43 Z" fill="#fae0ca"/><path d="M30 42 C29 22,40 12,52 13 C64 13,72 22,69 42 C66 30,58 25,49 25 C40 26,34 31,30 42 Z" fill="#785134"/><path d="M36 40 Q42 38 47 40.5" fill="none" stroke="#5c3a21" stroke-width="2.2" stroke-linecap="round"/><path d="M53 40.5 Q58 38 64 40" fill="none" stroke="#5c3a21" stroke-width="2.2" stroke-linecap="round"/><circle cx="42" cy="45" r="2.7" fill="#0f172a"/><circle cx="58" cy="45" r="2.7" fill="#0f172a"/><circle cx="43" cy="44" r="1" fill="#fff"/><circle cx="59" cy="44" r="1" fill="#fff"/><path d="M44 58 Q50 61.5 56 58" fill="none" stroke="#9a5c3c" stroke-width="1.9" stroke-linecap="round"/></svg>`,
  };

  // Crisp custom vector emblems (no raw OS emojis) scaled by Elo tier
  function botEmblemPath(elo) {
    if (elo >= 3000) {
      // Lightning bolt emblem (Engine / 3000+)
      return `<path d="M54 15 L33 44 H48 L44 63 L67 34 H52 Z" fill="currentColor"/>`;
    }
    if (elo >= 2400) {
      // Imperial Crown emblem (IM/GM 2400-2800)
      return `<path d="M26 53 L30 28 L42 40 L50 21 L58 40 L70 28 L74 53 Z M27 57 H73 V62 H27 Z" fill="currentColor"/>`;
    }
    if (elo >= 1800) {
      // Rook Bastion emblem (Tournament / CM / FM)
      return `<path d="M34 21 H41 V27 H46.5 V21 H53.5 V27 H59 V21 H66 V32 L61 36 V52 L67 57 V61 H33 V57 L39 52 V36 L34 32 Z" fill="currentColor"/>`;
    }
    if (elo >= 1200) {
      // Knight emblem (Club / Developing)
      return `<path d="M35 60 V56 C35 52 39 50 43 49 C44 43 49 38 54 35 C50 37 45 39 41 38 C38 37 37 33 40 30 L47 23 C48 20 49 18 51 19 C54 21 56 23 58 24 C66 27 69 36 67 48 C68 51 69 53 69 56 V60 Z" fill="currentColor"/>`;
    }
    // Pawn emblem (Beginner 400-1000)
    return `<circle cx="50" cy="26" r="8.5" fill="currentColor"/><path d="M40 38 C40 35 44 33 50 33 C56 33 60 35 60 38 C60 40 58 41 56 42 C57 47 59 52 64 55 V60 H36 V55 C41 52 43 47 44 42 C42 41 40 40 40 38 Z" fill="currentColor"/>`;
  }

  function buildBotAvatar(elo, color = "#22c55e") {
    const uid = `b_${elo}`;
    return `<svg viewBox="0 0 100 100" class="opp-avatar-svg">
      <defs>
        <linearGradient id="${uid}_bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#172030"/>
          <stop offset="100%" stop-color="#0b1019"/>
        </linearGradient>
      </defs>
      <rect width="100" height="100" rx="18" fill="url(#${uid}_bg)"/>
      <rect x="2" y="2" width="96" height="96" rx="16" fill="none" stroke="${color}" stroke-opacity="0.45" stroke-width="2.5"/>
      <circle cx="50" cy="40" r="24" fill="${color}" opacity="0.12"/>
      <g color="${color}">${botEmblemPath(elo)}</g>
      <rect x="15" y="69" width="70" height="20" rx="8" fill="${color}" fill-opacity="0.16" stroke="${color}" stroke-opacity="0.55" stroke-width="1.4"/>
      <text x="50" y="83" text-anchor="middle" font-size="13.5" font-weight="800" fill="${color}" font-family="Segoe UI, system-ui, sans-serif" letter-spacing="0.4">${elo}</text>
    </svg>`;
  }

  window.getOpponentAvatar = (opp) => {
    if (!opp) return buildBotAvatar(800, "#22c55e");
    if (GM_AVATARS[opp.id]) return GM_AVATARS[opp.id];
    return buildBotAvatar(opp.elo || 800, opp.color || "#22c55e");
  };
})();
