/* 11 Self-Contained SVG Chess Piece Sets:
   --- Realistic 3D Tournament Staunton Series ---
   1. staunton_pro    — Turnuva 3B Staunton (Gerçekçi Fildişi & Abanoz)
   2. staunton_wood   — FIDE Şimşir & Gül Ağacı (Gerçekçi Doğal Ahşap)
   3. staunton_marble — İtalyan Mermer & Oniks (Gerçekçi Taş)
   4. staunton_metal  — Fırçalanmış Gümüş & Antik Bronz (Gerçekçi Metal)
   5. staunton_glass  — Kristal & Füme Cam (3B Cam)
   --- Classic & Artisanal Series ---
   6. classic         — Klasik Staunton (Turnuva)
   7. vintage         — Çizim (Kalın Kontur)
   8. artisanal_metal — Kraliyet Altın & Gümüş (Yakut/Safir Detaylı)
   9. carved_wood     — Cilalı Oyma Ceviz
   10. neo            — Modern Neo
   11. neon_crystal   — Neon Kristal
*/

(() => {
  // --- REALISTIC 3D STAUNTON GENERATOR (Authentic FIDE/CBurnett Tournament Geometry + 3D Cylindrical Shading) ---
  function buildStauntonSet(prefix, wCfg, bCfg) {
    const makePiece = (key, isW) => {
      const cfg = isW ? wCfg : bCfg;
      const uid = `${prefix}_${key}`;
      const fill = `url(#${uid}_body)`;
      const sheen = `url(#${uid}_sheen)`;
      const st = cfg.stroke;
      const dt = cfg.detail;
      const hi = cfg.hi;
      const rim = cfg.rim || hi;
      const sw = cfg.sw || 1.35;
      const alpha = cfg.opacity != null ? cfg.opacity : 1;

      const defs = `
        <defs>
          ${cfg.bodyGrad(`${uid}_body`)}
          <linearGradient id="${uid}_sheen" x1="18%" y1="6%" x2="78%" y2="85%">
            <stop offset="0%" stop-color="${hi}" stop-opacity="${cfg.sheenTop ?? 0.45}"/>
            <stop offset="38%" stop-color="${hi}" stop-opacity="0.06"/>
            <stop offset="72%" stop-color="#000000" stop-opacity="0"/>
            <stop offset="100%" stop-color="#000000" stop-opacity="${cfg.shadeBot ?? 0.28}"/>
          </linearGradient>
        </defs>`;

      const shadow = `<ellipse cx="22.8" cy="40.6" rx="13.8" ry="2.6" fill="#000" opacity="${cfg.shadowOp ?? 0.30}"/>`;
      const pt = key.toLowerCase();
      let body = "";

      if (pt === "k") {
        body = `
          <g fill="none" fill-rule="evenodd" stroke="${st}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" opacity="${alpha}">
            <path d="M22.5 11.6V5.5M19.6 7.9h5.8" stroke="${st}" stroke-width="${sw + 0.65}" stroke-linejoin="miter"/>
            <path d="M22.5 11.6V5.8M19.9 7.9h5.2" stroke="${hi}" stroke-width="0.7" opacity="0.55" stroke-linejoin="miter"/>
            <path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" fill="${fill}" stroke-linecap="butt" stroke-linejoin="miter"/>
            <path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" fill="${fill}"/>
            <path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" fill="${sheen}" stroke="none"/>
            <path d="M10.2 19.6c-1.6 3.2.8 6.3 3.6 8.1" fill="none" stroke="${hi}" stroke-width="1.4" opacity="0.55"/>
            <path d="M32 29.5s8.2-3.9 5.9-9.5C34.1 14.3 25 18 22.5 24.5v2.1-2.1C20 18 10.1 14.3 7.1 19.9c-2.4 5.5 4.7 9 4.7 9" fill="none" stroke="${dt}" stroke-width="1.15" opacity="0.88"/>
            <path d="M11.5 30c5.5-2.9 15.5-2.9 21 0m-21 3.5c5.5-2.9 15.5-2.9 21 0m-21 3.3c5.5-2.7 15.5-2.7 21 0" fill="none" stroke="${dt}" stroke-width="1.2"/>
            <path d="M13 38.6c5 2.4 14 2.4 19 0" fill="none" stroke="${rim}" stroke-width="0.9" opacity="0.45"/>
          </g>`;
      } else if (pt === "q") {
        body = `
          <g fill="${fill}" fill-rule="evenodd" stroke="${st}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" opacity="${alpha}">
            <circle cx="6.2" cy="12" r="2.65"/><circle cx="14" cy="9" r="2.65"/><circle cx="22.5" cy="7.9" r="2.8"/><circle cx="31" cy="9" r="2.65"/><circle cx="38.8" cy="12" r="2.65"/>
            <path d="M9 26c8.5-1.5 21-1.5 27 0l2.2-12.2-7.1 11.2-.2-13.8-5.3 13.4-3.1-14.5-3.1 14.5-5.3-13.4-.2 13.8-7.1-11.2L9 26z" stroke-linecap="butt"/>
            <path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1.1 16.5 1.1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" stroke-linecap="butt"/>
            <path d="M9 26c8.5-1.5 21-1.5 27 0l2.2-12.2-7.1 11.2-.2-13.8-5.3 13.4-3.1-14.5-3.1 14.5-5.3-13.4-.2 13.8-7.1-11.2L9 26z" fill="${sheen}" stroke="none"/>
            <path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1.1 16.5 1.1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" fill="${sheen}" stroke="none"/>
            <path d="M11.2 29.4c4.5-1.1 18.1-1.1 22.6 0M11.8 32.8c5.2-1 16.2-1 21.4 0M11.2 36.2c6.2-1 16.4-1 22.6 0" fill="none" stroke="${dt}" stroke-width="1.2"/>
            <circle cx="13.3" cy="8.2" r="0.85" fill="${hi}" stroke="none" opacity="0.8"/>
            <circle cx="21.8" cy="7.1" r="0.95" fill="${hi}" stroke="none" opacity="0.85"/>
            <circle cx="30.4" cy="8.2" r="0.85" fill="${hi}" stroke="none" opacity="0.75"/>
          </g>`;
      } else if (pt === "r") {
        body = `
          <g fill="${fill}" fill-rule="evenodd" stroke="${st}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" opacity="${alpha}">
            <path d="M9 39h27v-3.2H9V39zM12 35.8v-4h21v4H12zM11 14V8.8h4.2v2.4h4.8V8.8h5v2.4h4.8V8.8H34V14" stroke-linecap="butt"/>
            <path d="M34 14l-3 3H14l-3-3z"/>
            <path d="M31 17v12.5H14V17z" stroke-linecap="butt" stroke-linejoin="miter"/>
            <path d="M31 29.5l2 2.3H12l2-2.3z"/>
            <path d="M11 8.8h4.2v2.4h4.8V8.8h5v2.4h4.8V8.8H34V14l-3 3v12.5l2 2.3v4h3V39H9v-3.2h3v-4l2-2.3V17l-3-3V8.8z" fill="${sheen}" stroke="none"/>
            <path d="M16.5 18.2v10.2" fill="none" stroke="${hi}" stroke-width="1.9" opacity="0.52"/>
            <path d="M11.5 14h22M14 17h17M14 29.5h17M12.2 31.8h20.6M12.2 35.8h20.6" fill="none" stroke="${dt}" stroke-width="1.1"/>
          </g>`;
      } else if (pt === "b") {
        body = `
          <g fill="none" fill-rule="evenodd" stroke="${st}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" opacity="${alpha}">
            <g fill="${fill}" stroke-linecap="butt">
              <path d="M9 36.2c3.4-.95 10.1.42 13.5-2 3.4 2.42 10.1 1.05 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.4-.97-10.1.46-13.5-1-3.4 1.46-10.1.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.46 3-2 3-2z"/>
              <path d="M15 32c2.5 2.4 12.5 2.4 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/>
              <circle cx="22.5" cy="7.8" r="2.6"/>
            </g>
            <path d="M15 32c2.5 2.4 12.5 2.4 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z" fill="${sheen}" stroke="none"/>
            <path d="M18.2 14.5c-2.6 2.1-3.6 5.8-2.4 9.1" fill="none" stroke="${hi}" stroke-width="1.6" opacity="0.58"/>
            <circle cx="21.7" cy="7.1" r="0.9" fill="${hi}" stroke="none" opacity="0.8"/>
            <path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" stroke="${dt}" stroke-width="1.25" stroke-linejoin="miter"/>
          </g>`;
      } else if (pt === "n") {
        body = `
          <g fill="none" fill-rule="evenodd" stroke="${st}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" opacity="${alpha}">
            <path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" fill="${fill}"/>
            <path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.04-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.99-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.99 2.5-3c1 0 1 3 1 3" fill="${fill}"/>
            <path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" fill="${sheen}" stroke="none"/>
            <path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.04-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.99-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.99 2.5-3c1 0 1 3 1 3" fill="${sheen}" stroke="none"/>
            <path d="M24.6 10.6c3.3 1.1 6 3 8.1 7.2 2.2 4.3 3.4 10.6 3 20.6" fill="none" stroke="${hi}" stroke-width="1.8" opacity="0.58"/>
            <path d="M16 37.2h20.5" fill="none" stroke="${dt}" stroke-width="1.2" opacity="0.75"/>
            <circle cx="9.6" cy="25.5" r="0.85" fill="${dt}" stroke="none"/>
            <ellipse cx="15" cy="15.7" rx="0.8" ry="1.6" transform="rotate(30 15 15.7)" fill="${dt}" stroke="none"/>
          </g>`;
      } else {
        // Classic sculpted Staunton Pawn with collar ring & stepped base
        body = `
          <g fill="${fill}" stroke="${st}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" opacity="${alpha}">
            <path d="M22.5 9c-2.3 0-4.2 1.85-4.2 4.15 0 .92.3 1.76.82 2.45-2.05 1.15-3.42 3.28-3.42 5.75 0 2.08.96 3.92 2.48 5.12-3.15 1.1-7.48 5.42-7.48 12.93h23.6c0-7.51-4.33-11.83-7.48-12.93 1.52-1.2 2.48-3.04 2.48-5.12 0-2.47-1.37-4.6-3.42-5.75.52-.69.82-1.53.82-2.45 0-2.3-1.9-4.15-4.2-4.15z"/>
            <path d="M22.5 9c-2.3 0-4.2 1.85-4.2 4.15 0 .92.3 1.76.82 2.45-2.05 1.15-3.42 3.28-3.42 5.75 0 2.08.96 3.92 2.48 5.12-3.15 1.1-7.48 5.42-7.48 12.93h23.6c0-7.51-4.33-11.83-7.48-12.93 1.52-1.2 2.48-3.04 2.48-5.12 0-2.47-1.37-4.6-3.42-5.75.52-.69.82-1.53.82-2.45 0-2.3-1.9-4.15-4.2-4.15z" fill="${sheen}" stroke="none"/>
            <path d="M20.5 10.6c-1.1.7-1.6 1.8-1.3 3.1" fill="none" stroke="${hi}" stroke-width="1.35" opacity="0.68"/>
            <path d="M18 18.6c-1.1 1.4-1.3 3.3-.6 4.9" fill="none" stroke="${hi}" stroke-width="1.45" opacity="0.55"/>
            <path d="M18.2 26.4c2.8.85 5.8.85 8.6 0M12.8 36.8h19.4" fill="none" stroke="${dt}" stroke-width="1.15" opacity="0.82"/>
          </g>`;
      }

      return `<svg viewBox="0 0 45 45" class="piece-svg">${defs}${shadow}${body}</svg>`;
    };

    const set = {};
    for (const k of ["P", "R", "N", "B", "Q", "K"]) set[k] = makePiece(k, true);
    for (const k of ["p", "r", "n", "b", "q", "k"]) set[k] = makePiece(k, false);
    return set;
  }

  // 1. TURNUVA 3B STAUNTON (Realistic FIDE Championship 3D Ivory & Satin Ebony)
  const STAUNTON_PRO = buildStauntonSet(
    "sp",
    {
      bodyGrad: (id) => `<linearGradient id="${id}" x1="12%" y1="10%" x2="88%" y2="85%"><stop offset="0%" stop-color="#fffef9"/><stop offset="45%" stop-color="#f3ead8"/><stop offset="82%" stop-color="#d8c8ad"/><stop offset="100%" stop-color="#bfa989"/></linearGradient>`,
      stroke: "#1d1a16",
      detail: "#3f382f",
      hi: "#ffffff",
      rim: "#fffbeb",
      sw: 1.35,
      sheenTop: 0.55,
      shadeBot: 0.24,
      shadowOp: 0.32,
    },
    {
      bodyGrad: (id) => `<linearGradient id="${id}" x1="12%" y1="10%" x2="90%" y2="88%"><stop offset="0%" stop-color="#5a6476"/><stop offset="32%" stop-color="#2e3440"/><stop offset="72%" stop-color="#181c23"/><stop offset="100%" stop-color="#0b0d12"/></linearGradient>`,
      stroke: "#090b0f",
      detail: "#cbd5e1",
      hi: "#cbd5e1",
      rim: "#94a3b8",
      sw: 1.35,
      sheenTop: 0.34,
      shadeBot: 0.38,
      shadowOp: 0.38,
    }
  );

  // 2. FIDE ŞİMŞİR & GÜL AĞACI (Authentic Hand-Turned Boxwood & Rosewood Staunton)
  const STAUNTON_WOOD = buildStauntonSet(
    "sw",
    {
      bodyGrad: (id) => `<linearGradient id="${id}" x1="10%" y1="8%" x2="90%" y2="88%"><stop offset="0%" stop-color="#fff4db"/><stop offset="36%" stop-color="#e8c384"/><stop offset="74%" stop-color="#c3914f"/><stop offset="100%" stop-color="#8c5a26"/></linearGradient>`,
      stroke: "#3b1f0b",
      detail: "#5e3315",
      hi: "#fffbeb",
      rim: "#fde68a",
      sw: 1.35,
      sheenTop: 0.52,
      shadeBot: 0.26,
      shadowOp: 0.34,
    },
    {
      bodyGrad: (id) => `<linearGradient id="${id}" x1="10%" y1="8%" x2="90%" y2="88%"><stop offset="0%" stop-color="#a36240"/><stop offset="30%" stop-color="#69341d"/><stop offset="70%" stop-color="#3c1a0d"/><stop offset="100%" stop-color="#1e0b05"/></linearGradient>`,
      stroke: "#160803",
      detail: "#e4bc9a",
      hi: "#f3cdb0",
      rim: "#d6a481",
      sw: 1.35,
      sheenTop: 0.36,
      shadeBot: 0.34,
      shadowOp: 0.38,
    }
  );

  // 3. İTALYAN MERMER & ONİKS (Sculpted Carrara Marble & Deep Jade Onyx Staunton)
  const STAUNTON_MARBLE = buildStauntonSet(
    "sm",
    {
      bodyGrad: (id) => `<linearGradient id="${id}" x1="8%" y1="6%" x2="92%" y2="90%"><stop offset="0%" stop-color="#ffffff"/><stop offset="38%" stop-color="#edf0f4"/><stop offset="72%" stop-color="#cbd4df"/><stop offset="100%" stop-color="#9aa7b8"/></linearGradient>`,
      stroke: "#263240",
      detail: "#526378",
      hi: "#ffffff",
      rim: "#f8fafc",
      sw: 1.3,
      sheenTop: 0.65,
      shadeBot: 0.22,
      shadowOp: 0.32,
    },
    {
      bodyGrad: (id) => `<linearGradient id="${id}" x1="8%" y1="6%" x2="92%" y2="90%"><stop offset="0%" stop-color="#4d7369"/><stop offset="28%" stop-color="#234039"/><stop offset="68%" stop-color="#11221e"/><stop offset="100%" stop-color="#07100e"/></linearGradient>`,
      stroke: "#07100e",
      detail: "#d8c38e",
      hi: "#a7f3d0",
      rim: "#d4af37",
      sw: 1.3,
      sheenTop: 0.35,
      shadeBot: 0.35,
      shadowOp: 0.36,
    }
  );

  // 4. FIRÇALANMIŞ GÜMÜŞ & ANTİK BRONZ (Realistic Satin Metallic Staunton)
  const STAUNTON_METAL = buildStauntonSet(
    "smt",
    {
      bodyGrad: (id) => `<linearGradient id="${id}" x1="0%" y1="15%" x2="100%" y2="80%"><stop offset="0%" stop-color="#e2e8f0"/><stop offset="26%" stop-color="#ffffff"/><stop offset="56%" stop-color="#94a3b8"/><stop offset="82%" stop-color="#cbd5e1"/><stop offset="100%" stop-color="#475569"/></linearGradient>`,
      stroke: "#1e293b",
      detail: "#334155",
      hi: "#ffffff",
      rim: "#f1f5f9",
      sw: 1.3,
      sheenTop: 0.58,
      shadeBot: 0.25,
      shadowOp: 0.34,
    },
    {
      bodyGrad: (id) => `<linearGradient id="${id}" x1="0%" y1="15%" x2="100%" y2="80%"><stop offset="0%" stop-color="#b0895c"/><stop offset="26%" stop-color="#d6b081"/><stop offset="54%" stop-color="#694b2b"/><stop offset="82%" stop-color="#3e2a16"/><stop offset="100%" stop-color="#1f140a"/></linearGradient>`,
      stroke: "#170e06",
      detail: "#f3d5a5",
      hi: "#fef3c7",
      rim: "#d6b081",
      sw: 1.3,
      sheenTop: 0.42,
      shadeBot: 0.34,
      shadowOp: 0.38,
    }
  );

  // 5b. KOZMİK KRİSTAL (Specially crafted for Transparent Glass Board & Live Space Backdrops!)
  const CRYSTAL_LUMEN = buildStauntonSet(
    "cl",
    {
      bodyGrad: (id) => `<linearGradient id="${id}" x1="10%" y1="6%" x2="88%" y2="94%"><stop offset="0%" stop-color="#ffffff"/><stop offset="32%" stop-color="#f0f9ff"/><stop offset="68%" stop-color="#bae6fd"/><stop offset="100%" stop-color="#7dd3fc"/></linearGradient>`,
      stroke: "#0c2340",
      detail: "#0369a1",
      hi: "#ffffff",
      rim: "#ffffff",
      sw: 1.45,
      opacity: 0.96,
      sheenTop: 0.84,
      shadeBot: 0.16,
      shadowOp: 0.34,
    },
    {
      bodyGrad: (id) => `<linearGradient id="${id}" x1="10%" y1="6%" x2="90%" y2="94%"><stop offset="0%" stop-color="#475c7a"/><stop offset="32%" stop-color="#1a2740"/><stop offset="68%" stop-color="#0b1222"/><stop offset="100%" stop-color="#030712"/></linearGradient>`,
      stroke: "#7dd3fc",
      detail: "#bae6fd",
      hi: "#e0f2fe",
      rim: "#7dd3fc",
      sw: 1.28,
      opacity: 0.96,
      sheenTop: 0.50,
      shadeBot: 0.32,
      shadowOp: 0.42,
    }
  );

  // 5. KRİSTAL & FÜME CAM (Translucent Frosted Glass & Smoky Obsidian Glass Staunton)
  const STAUNTON_GLASS = buildStauntonSet(
    "sg",
    {
      bodyGrad: (id) => `<linearGradient id="${id}" x1="12%" y1="5%" x2="88%" y2="92%"><stop offset="0%" stop-color="#ffffff"/><stop offset="35%" stop-color="#e0f2fe"/><stop offset="72%" stop-color="#93c5fd"/><stop offset="100%" stop-color="#60a5fa"/></linearGradient>`,
      stroke: "#1e40af",
      detail: "#1d4ed8",
      hi: "#ffffff",
      rim: "#e0f2fe",
      sw: 1.25,
      opacity: 0.94,
      sheenTop: 0.72,
      shadeBot: 0.18,
      shadowOp: 0.28,
    },
    {
      bodyGrad: (id) => `<linearGradient id="${id}" x1="12%" y1="5%" x2="88%" y2="92%"><stop offset="0%" stop-color="#64748b"/><stop offset="32%" stop-color="#1e293b"/><stop offset="70%" stop-color="#0f172a"/><stop offset="100%" stop-color="#020617"/></linearGradient>`,
      stroke: "#020617",
      detail: "#7dd3fc",
      hi: "#bae6fd",
      rim: "#38bdf8",
      sw: 1.25,
      opacity: 0.94,
      sheenTop: 0.45,
      shadeBot: 0.32,
      shadowOp: 0.35,
    }
  );

  // --- EXISTING ARTISANAL MATERIAL GENERATOR ---
  function buildMaterialSet(prefix, whiteStyle, blackStyle, extraWhite = {}, extraBlack = {}) {
    const wDef = (id) => `<defs>${whiteStyle.grad(`${prefix}_w_${id}`)}</defs>`;
    const bDef = (id) => `<defs>${blackStyle.grad(`${prefix}_b_${id}`)}</defs>`;
    const ws = whiteStyle.stroke;
    const bs = blackStyle.stroke;
    const wh = whiteStyle.hi;
    const bh = blackStyle.hi;
    const wAcc = whiteStyle.accent || "#b91c1c";
    const bAcc = blackStyle.accent || "#38bdf8";

    const make = (id, isW, bodyPaths, crownExtra = "") => {
      const def = isW ? wDef(id) : bDef(id);
      const fill = `url(#${prefix}_${isW ? "w" : "b"}_${id})`;
      const st = isW ? ws : bs;
      const hi = isW ? wh : bh;
      const acc = isW ? wAcc : bAcc;
      const sw = isW ? (whiteStyle.sw || 1.9) : (blackStyle.sw || 1.9);
      const rendered = bodyPaths
        .replaceAll("{FILL}", fill)
        .replaceAll("{HI}", hi)
        .replaceAll("{ACC}", acc)
        .replaceAll("{ST}", st);
      return `<svg viewBox="0 0 45 45" class="piece-svg">${def}<g stroke="${st}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${rendered}${crownExtra.replaceAll("{ACC}", acc).replaceAll("{HI}", hi)}</g></svg>`;
    };

    const P_BODY = `
      <path d="M9.5 40.5c0-2.3 2.1-3.8 5-4.5l1.1-1.9c1.5-2.6 2.5-6.2 2.4-9.8-2-.6-3.2-1.8-3.2-3.2 0-1.5 1.3-2.6 3.1-3a6.5 6.5 0 1 1 9.2 0c1.8.4 3.1 1.5 3.1 3 0 1.4-1.2 2.6-3.2 3.2-.1 3.6.9 7.2 2.4 9.8l1.1 1.9c2.9.7 5 2.2 5 4.5 0 .7-.6 1.2-1.4 1.2H10.9c-.8 0-1.4-.5-1.4-1.2z" fill="{FILL}"/>
      <path d="M16.4 21.5c3.5 1.1 8.7 1.1 12.2 0M13 35.8h19M11.5 38.8h22" fill="none" stroke="{HI}" stroke-width="1.35" opacity=".68"/>
      <path d="M19.8 10.4c-1.8.8-2.7 2.4-2.4 4.2" fill="none" stroke="{HI}" stroke-width="1.6" opacity=".75"/>`;

    const R_BODY = `
      <path d="M9.5 40.5c-.7 0-1.2-.5-1.2-1.2v-2.1c0-1.6 1.6-2.9 3.8-3.5l2.1-2V18.2l-3.1-2.8V8.4c0-.7.5-1.2 1.2-1.2h4.4c.6 0 1 .4 1 1v3h2.4v-3c0-.6.4-1 1-1h2.8c.6 0 1 .4 1 1v3h2.4v-3c0-.6.4-1 1-1h4.4c.7 0 1.2.5 1.2 1.2v7l-3.1 2.8v13.5l2.1 2c2.2.6 3.8 1.9 3.8 3.5v2.1c0 .7-.5 1.2-1.2 1.2h-26z" fill="{FILL}"/>
      <path d="M14.2 18.2h16.6M14.2 31.7h16.6M11.8 35.8h21.4M10.8 38.8h23.4" fill="none" stroke="{HI}" stroke-width="1.35" opacity=".68"/>
      <path d="M17.5 20.4v9.2M22.5 20.4v9.2M27.5 20.4v9.2" fill="none" stroke="{HI}" stroke-width="1.2" opacity=".45"/>`;

    const N_BODY = `
      <path d="M9.8 40.5c-.7 0-1.2-.5-1.2-1.2v-1.7c0-2.1 2.3-3.6 5.2-4.3.9-3.6 3.7-6.5 7-9.1-2 .9-4.5 2.4-6.4 3.1-2 .7-4.2.1-5-1.3-.8-1.4-.4-3.3 1-4.8l5-5.5c.8-1.6 1.3-3.7 1.1-5.9-.1-1.1 1-1.8 1.9-1.2 1.6 1 2.9 2.3 3.6 3.6 1.8-.5 3.8-.3 5.7.4 5.8 2 9.2 8.2 8.6 17.5-.1 1.5-.2 2.5-.2 3.2 1.5 1 2.4 2.2 2.4 4v1.8c0 .7-.5 1.2-1.2 1.2H9.8z" fill="{FILL}"/>
      <circle cx="16.4" cy="17.8" r="1.45" fill="{HI}" stroke="{ST}" stroke-width=".9"/>
      <path d="M23.2 13.8c4.6 1.6 7.3 5.8 7.4 12.6M12.2 36.2h20.6M11 39h23" fill="none" stroke="{HI}" stroke-width="1.4" opacity=".65"/>`;

    const B_BODY = `
      <circle cx="22.5" cy="7.8" r="2.8" fill="{FILL}"/>
      <path d="M9.8 40.5c-.7 0-1.2-.5-1.2-1.2v-1.5c0-2.5 2.9-4.2 6.5-4.9l-.7-2.5c-3.7-2.7-4.5-8.1-1.6-13.2 2-3.4 5.6-5.9 9.7-6.7 4.1.8 7.7 3.3 9.7 6.7 2.9 5.1 2.1 10.5-1.6 13.2l-.7 2.5c3.6.7 6.5 2.4 6.5 4.9v1.5c0 .7-.5 1.2-1.2 1.2H9.8z" fill="{FILL}"/>
      <path d="M29.6 15.8l-6.8 6.8" fill="none" stroke="{HI}" stroke-width="2.2" opacity=".82"/>
      <path d="M15 30.8c4.6 1.2 10.4 1.2 15 0M12.2 36.2h20.6M11 39h23" fill="none" stroke="{HI}" stroke-width="1.35" opacity=".65"/>
      <path d="M18.2 15.4c-2.2 2-3.4 5.2-3 8.4" fill="none" stroke="{HI}" stroke-width="1.5" opacity=".6"/>`;

    const Q_BODY = `
      <path d="M9.8 40.5c-.7 0-1.2-.5-1.2-1.2v-1.6c0-2.2 2.2-3.9 5.1-4.6l-1.5-3.9L7.4 17.2l7 6.5 1.3-10.5 5.3 9.4 1.5-11.2 1.5 11.2 5.3-9.4 1.3 10.5 7-6.5-4.8 12-1.5 3.9c2.9.7 5.1 2.4 5.1 4.6v1.6c0 .7-.5 1.2-1.2 1.2H9.8z" fill="{FILL}"/>
      <circle cx="7" cy="14.8" r="2.4" fill="{FILL}"/>
      <circle cx="15.2" cy="11" r="2.4" fill="{FILL}"/>
      <circle cx="22.5" cy="9.2" r="2.7" fill="{FILL}"/>
      <circle cx="29.8" cy="11" r="2.4" fill="{FILL}"/>
      <circle cx="38" cy="14.8" r="2.4" fill="{FILL}"/>
      <path d="M13 31.4c6 1.3 13 1.3 19 0M12 36.2h21M11 39h23" fill="none" stroke="{HI}" stroke-width="1.35" opacity=".68"/>`;

    const K_BODY = `
      <path d="M20.2 15v-3.8H17c-.7 0-1.2-.5-1.2-1.2V8.5c0-.7.5-1.2 1.2-1.2h3.2V5.1c0-.7.5-1.2 1.2-1.2h2.2c.7 0 1.2.5 1.2 1.2v2.2H28c.7 0 1.2.5 1.2 1.2V10c0 .7-.5 1.2-1.2 1.2h-3.2V15" fill="{FILL}"/>
      <path d="M9.8 40.5c-.7 0-1.2-.5-1.2-1.2v-1.7c0-2.2 2.2-3.8 5.1-4.5l-1-2.9C8.4 27.6 6.8 23 8.2 19c1.3-3.7 5-5.9 8.7-5.3 2.5.4 4.5 1.8 5.6 3.6 1.1-1.8 3.1-3.2 5.6-3.6 3.7-.6 7.4 1.6 8.7 5.3 1.4 4-.2 8.6-4.5 11.2l-1 2.9c2.9.7 5.1 2.3 5.1 4.5v1.7c0 .7-.5 1.2-1.2 1.2H9.8z" fill="{FILL}"/>
      <path d="M22.5 17.6v13.2M13.2 31.6c6 1.3 12.6 1.3 18.6 0M12 36.2h21M11 39h23" fill="none" stroke="{HI}" stroke-width="1.35" opacity=".68"/>`;

    return {
      P: make("P", true, P_BODY, extraWhite.P || ""),
      R: make("R", true, R_BODY, extraWhite.R || ""),
      N: make("N", true, N_BODY, extraWhite.N || ""),
      B: make("B", true, B_BODY, extraWhite.B || ""),
      Q: make("Q", true, Q_BODY, extraWhite.Q || ""),
      K: make("K", true, K_BODY, extraWhite.K || ""),
      p: make("p", false, P_BODY, extraBlack.p || ""),
      r: make("r", false, R_BODY, extraBlack.r || ""),
      n: make("n", false, N_BODY, extraBlack.n || ""),
      b: make("b", false, B_BODY, extraBlack.b || ""),
      q: make("q", false, Q_BODY, extraBlack.q || ""),
      k: make("k", false, K_BODY, extraBlack.k || ""),
    };
  }

  // 6. CLASSIC STAUNTON (International Tournament Standard)
  const CLASSIC = {
    K: `<svg viewBox="0 0 45 45" class="piece-svg"><g fill="none" fill-rule="evenodd" stroke="#18181b" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22.5 11.63V6M20 8h5" stroke-linejoin="miter"/><path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" fill="#fff" stroke-linecap="butt" stroke-linejoin="miter"/><path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" fill="#fff"/><path d="M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0"/></g></svg>`,
    Q: `<svg viewBox="0 0 45 45" class="piece-svg"><g fill="#fff" fill-rule="evenodd" stroke="#18181b" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="12" r="2.75"/><circle cx="14" cy="9" r="2.75"/><circle cx="22.5" cy="8" r="2.75"/><circle cx="31" cy="9" r="2.75"/><circle cx="39" cy="12" r="2.75"/><path d="M9 26c8.5-1.5 21-1.5 27 0l2-12-7 11V11l-5.5 13.5-3-15-3 15-5.5-14V25L7 14l2 12z" stroke-linecap="butt"/><path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" stroke-linecap="butt"/><path d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0" fill="none"/></g></svg>`,
    R: `<svg viewBox="0 0 45 45" class="piece-svg"><g fill="#fff" fill-rule="evenodd" stroke="#18181b" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5" stroke-linecap="butt"/><path d="M34 14l-3 3H14l-3-3"/><path d="M31 17v12.5H14V17" stroke-linecap="butt" stroke-linejoin="miter"/><path d="M31 29.5l1.5 2.5h-20l1.5-2.5"/><path d="M11 14h23" fill="none" stroke-linejoin="miter"/></g></svg>`,
    B: `<svg viewBox="0 0 45 45" class="piece-svg"><g fill="none" fill-rule="evenodd" stroke="#18181b" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><g fill="#fff" stroke-linecap="butt"><path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.46 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><circle cx="22.5" cy="8" r="2.5"/></g><path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" stroke-linejoin="miter"/></g></svg>`,
    N: `<svg viewBox="0 0 45 45" class="piece-svg"><g fill="none" fill-rule="evenodd" stroke="#18181b" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" fill="#fff"/><path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3" fill="#fff"/><circle cx="9.5" cy="25.5" r=".75" fill="#18181b"/><ellipse cx="15" cy="15.75" rx=".75" ry="1.5" transform="rotate(30 15 15.75)" fill="#18181b"/></g></svg>`,
    P: `<svg viewBox="0 0 45 45" class="piece-svg"><path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" fill="#fff" stroke="#18181b" stroke-width="1.5" stroke-linecap="round"/></svg>`,
    k: `<svg viewBox="0 0 45 45" class="piece-svg"><g fill="none" fill-rule="evenodd" stroke="#09090b" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22.5 11.63V6" stroke-linejoin="miter"/><path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" fill="#1e2028" stroke-linecap="butt" stroke-linejoin="miter"/><path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" fill="#1e2028"/><path d="M20 8h5" stroke-linejoin="miter"/><path d="M32 29.5s8.5-4 6.03-9.65C34.15 14 25 18 22.5 24.5l.01 2.1-.01-2.1C20 18 9.906 14 6.997 19.85c-2.497 5.65 4.853 9 4.853 9" stroke="#e4e4e7"/><path d="M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0" stroke="#e4e4e7"/></g></svg>`,
    q: `<svg viewBox="0 0 45 45" class="piece-svg"><g fill="#1e2028" fill-rule="evenodd" stroke="#09090b" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="12" r="2.75"/><circle cx="14" cy="9" r="2.75"/><circle cx="22.5" cy="8" r="2.75"/><circle cx="31" cy="9" r="2.75"/><circle cx="39" cy="12" r="2.75"/><path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z" stroke-linecap="butt"/><path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" stroke-linecap="butt"/><path d="M11 29a35 35 1 0 1 23 0m-21.5 2.5h20m-21 3a35 35 1 0 0 22 0m-23 3a35 35 1 0 0 24 0" fill="none" stroke="#e4e4e7"/></g></svg>`,
    r: `<svg viewBox="0 0 45 45" class="piece-svg"><g fill="#1e2028" fill-rule="evenodd" stroke="#09090b" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 39h27v-3H9v3zM12.5 32l1.5-2.5h17l1.5 2.5h-20zM12 36v-4h21v4H12z" stroke-linecap="butt"/><path d="M14 29.5v-13h17v13H14z" stroke-linecap="butt" stroke-linejoin="miter"/><path d="M14 16.5L11 14h23l-3 2.5H14zM11 14V9h4v2h5V9h5v2h5V9h4v5H11z" stroke-linecap="butt"/><path d="M12 35.5h21m-20-4h19m-18-2h17m-17-13h17M11 14h23" fill="none" stroke="#e4e4e7" stroke-width="1" stroke-linejoin="miter"/></g></svg>`,
    b: `<svg viewBox="0 0 45 45" class="piece-svg"><g fill="none" fill-rule="evenodd" stroke="#09090b" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><g fill="#1e2028" stroke-linecap="butt"><path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.46 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><circle cx="22.5" cy="8" r="2.5"/></g><path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" stroke="#e4e4e7" stroke-linejoin="miter"/></g></svg>`,
    n: `<svg viewBox="0 0 45 45" class="piece-svg"><g fill="none" fill-rule="evenodd" stroke="#09090b" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" fill="#1e2028"/><path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3" fill="#1e2028"/><circle cx="9.5" cy="25.5" r=".75" fill="#e4e4e7" stroke="#e4e4e7"/><ellipse cx="15" cy="15.75" rx=".75" ry="1.5" transform="rotate(30 15 15.75)" fill="#e4e4e7" stroke="#e4e4e7"/><path d="M24.55 10.4l-.45 1.45.5.15c3.15 1 5.65 2.49 7.9 6.75S35.75 29.06 35.25 39l-.05.5h2.25l.05-.5c.5-10.06-.88-16.85-3.25-21.34-2.37-4.49-5.79-6.64-9.19-7.16l-.51-.1z" fill="#e4e4e7" stroke="none"/></g></svg>`,
    p: `<svg viewBox="0 0 45 45" class="piece-svg"><path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" fill="#1e2028" stroke="#09090b" stroke-width="1.5" stroke-linecap="round"/></svg>`,
  };

  // 7. VINTAGE ILLUSTRATED INK
  const wFill = (id) => `<defs><linearGradient id="wg_${id}" x1="15%" y1="8%" x2="88%" y2="95%"><stop offset="0%" stop-color="#f2ece1"/><stop offset="52%" stop-color="#dfd6c8"/><stop offset="100%" stop-color="#c4b8a6"/></linearGradient></defs>`;
  const bFill = (id) => `<defs><linearGradient id="bg_${id}" x1="15%" y1="8%" x2="88%" y2="95%"><stop offset="0%" stop-color="#554d48"/><stop offset="48%" stop-color="#38322f"/><stop offset="100%" stop-color="#221d1b"/></linearGradient></defs>`;

  const VINTAGE = {
    P: `<svg viewBox="0 0 45 45" class="piece-svg">${wFill("P")}<g stroke="#1b1512" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M11 39.5c0-3 2.5-5.2 5.4-6.3 1.4-2.5 2.2-6 2.1-9.6-1.5-.6-2.4-1.7-2.4-3.1 0-1.3.9-2.4 2.2-2.8a6.3 6.3 0 1 1 8.4 0c1.3.4 2.2 1.5 2.2 2.8 0 1.4-.9 2.5-2.4 3.1-.1 3.6.7 7.1 2.1 9.6 2.9 1.1 5.4 3.3 5.4 6.3 0 .8-.6 1.3-1.5 1.3h-20c-.9 0-1.5-.5-1.5-1.3z" fill="url(#wg_P)"/><path d="M18.4 22.8c2.6.8 5.6.8 8.2 0" fill="none" stroke-width="1.4" opacity=".65"/><path d="M15 37.8h15" fill="none" stroke-width="1.3" opacity=".45"/><path d="M20.2 10.6c-1.5.7-2.3 2-2.2 3.6" fill="none" stroke="#fff" stroke-width="1.4" opacity=".6"/></g></svg>`,
    p: `<svg viewBox="0 0 45 45" class="piece-svg">${bFill("p")}<g stroke="#120d0c" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M11 39.5c0-3 2.5-5.2 5.4-6.3 1.4-2.5 2.2-6 2.1-9.6-1.5-.6-2.4-1.7-2.4-3.1 0-1.3.9-2.4 2.2-2.8a6.3 6.3 0 1 1 8.4 0c1.3.4 2.2 1.5 2.2 2.8 0 1.4-.9 2.5-2.4 3.1-.1 3.6.7 7.1 2.1 9.6 2.9 1.1 5.4 3.3 5.4 6.3 0 .8-.6 1.3-1.5 1.3h-20c-.9 0-1.5-.5-1.5-1.3z" fill="url(#bg_p)"/><path d="M19.8 10.6c-1.5.7-2.4 2.1-2.2 3.7" fill="none" stroke="#8c817a" stroke-width="1.4" opacity=".5"/><path d="M18.5 22.8c2.5.7 5.5.7 8 0" fill="none" stroke="#7c726b" stroke-width="1.2" opacity=".45"/><path d="M15 38h15" fill="none" stroke="#7c726b" stroke-width="1.2" opacity=".4"/></g></svg>`,
    R: `<svg viewBox="0 0 45 45" class="piece-svg">${wFill("R")}<g stroke="#1b1512" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M10.5 40.2c-.8 0-1.3-.6-1.3-1.4v-2.4c0-1.4 1.3-2.5 3.1-3l2-1.8V18l-2.6-2.5V8.6c0-.7.5-1.2 1.2-1.2h4.2c.6 0 1 .4 1 1v2.8h2.5V8.4c0-.6.4-1 1-1h2.8c.6 0 1 .4 1 1v2.8h2.5V8.4c0-.6.4-1 1-1h4.2c.7 0 1.2.5 1.2 1.2v6.9L30.7 18v13.6l2 1.8c1.8.5 3.1 1.6 3.1 3v2.4c0 .8-.5 1.4-1.3 1.4h-24z" fill="url(#wg_R)"/><path d="M14.3 18h16.4M14.3 31.6h16.4M12.2 35.8h20.6" fill="none" stroke-width="1.5" opacity=".7"/><path d="M17.2 20.4v9" fill="none" stroke="#fff" stroke-width="1.5" opacity=".55"/></g></svg>`,
    r: `<svg viewBox="0 0 45 45" class="piece-svg">${bFill("r")}<g stroke="#120d0c" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M10.5 40.2c-.8 0-1.3-.6-1.3-1.4v-2.4c0-1.4 1.3-2.5 3.1-3l2-1.8V18l-2.6-2.5V8.6c0-.7.5-1.2 1.2-1.2h4.2c.6 0 1 .4 1 1v2.8h2.5V8.4c0-.6.4-1 1-1h2.8c.6 0 1 .4 1 1v2.8h2.5V8.4c0-.6.4-1 1-1h4.2c.7 0 1.2.5 1.2 1.2v6.9L30.7 18v13.6l2 1.8c1.8.5 3.1 1.6 3.1 3v2.4c0 .8-.5 1.4-1.3 1.4h-24z" fill="url(#bg_r)"/><path d="M14.5 18h16M14.5 31.6h16M12.5 36h20" fill="none" stroke="#7a7069" stroke-width="1.3" opacity=".5"/><path d="M17.2 20.5v8.8" fill="none" stroke="#8c817a" stroke-width="1.4" opacity=".45"/></g></svg>`,
    N: `<svg viewBox="0 0 45 45" class="piece-svg">${wFill("N")}<g stroke="#1b1512" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M10.5 40.2c-.8 0-1.3-.6-1.3-1.4v-1.7c0-2 2.2-3.4 5-4.1.7-3.4 3.5-6.2 6.8-8.8-1.9.8-4.5 2.4-6.4 3.1-1.9.7-4 .2-4.8-1.1-.8-1.3-.4-3.1.9-4.5l4.9-5.5c.7-1.4 1.2-3.5 1.1-5.6-.1-1 .9-1.7 1.8-1.2 1.5.9 2.7 2.2 3.4 3.4 1.6-.4 3.4-.3 5.2.3 5.6 1.8 8.9 7.8 8.4 16.9-.1 1.6-.2 2.6-.2 3.3 1.2.9 2 2 2 3.7v1.8c0 .8-.5 1.4-1.3 1.4H10.5z" fill="url(#wg_N)"/><circle cx="16.4" cy="17.6" r="1.45" fill="#1b1512" stroke="none"/><path d="M13.6 35.8h18.4" fill="none" stroke-width="1.5" opacity=".65"/><path d="M23.5 13.8c4.4 1.5 7 5.7 7.1 12.2" fill="none" stroke="#fff" stroke-width="1.5" opacity=".5"/></g></svg>`,
    n: `<svg viewBox="0 0 45 45" class="piece-svg">${bFill("n")}<g stroke="#120d0c" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M10.5 40.2c-.8 0-1.3-.6-1.3-1.4v-1.7c0-2 2.2-3.4 5-4.1.7-3.4 3.5-6.2 6.8-8.8-1.9.8-4.5 2.4-6.4 3.1-1.9.7-4 .2-4.8-1.1-.8-1.3-.4-3.1.9-4.5l4.9-5.5c.7-1.4 1.2-3.5 1.1-5.6-.1-1 .9-1.7 1.8-1.2 1.5.9 2.7 2.2 3.4 3.4 1.6-.4 3.4-.3 5.2.3 5.6 1.8 8.9 7.8 8.4 16.9-.1 1.6-.2 2.6-.2 3.3 1.2.9 2 2 2 3.7v1.8c0 .8-.5 1.4-1.3 1.4H10.5z" fill="url(#bg_n)"/><circle cx="16.4" cy="17.6" r="1.4" fill="#c9bfb6" stroke="none"/><path d="M13.8 36h18" fill="none" stroke="#7a7069" stroke-width="1.3" opacity=".5"/><path d="M23.5 13.8c4.4 1.5 7 5.7 7.1 12.2" fill="none" stroke="#8c817a" stroke-width="1.4" opacity=".45"/></g></svg>`,
    B: `<svg viewBox="0 0 45 45" class="piece-svg">${wFill("B")}<g stroke="#1b1512" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="22.5" cy="8.2" r="2.7" fill="url(#wg_B)"/><path d="M10.5 40.2c-.8 0-1.3-.6-1.3-1.4v-1.3c0-2.5 2.8-4.2 6.2-4.8l-.6-2.4c-3.5-2.6-4.2-7.8-1.4-12.7 1.9-3.3 5.4-5.7 9.1-6.5 3.7.8 7.2 3.2 9.1 6.5 2.8 4.9 2.1 10.1-1.4 12.7l-.6 2.4c3.4.6 6.2 2.3 6.2 4.8v1.3c0 .8-.5 1.4-1.3 1.4h-24z" fill="url(#wg_B)"/><path d="M29.4 16.2l-6.6 6.6" fill="none" stroke="#1b1512" stroke-width="2.4"/><path d="M15.4 31.2c4.4 1 9.8 1 14.2 0M13 36.2h19" fill="none" stroke-width="1.5" opacity=".7"/><path d="M18.4 15.8c-2.2 2-3.4 5.1-3 8.2" fill="none" stroke="#fff" stroke-width="1.5" opacity=".55"/></g></svg>`,
    b: `<svg viewBox="0 0 45 45" class="piece-svg">${bFill("b")}<g stroke="#120d0c" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="22.5" cy="8.2" r="2.7" fill="url(#bg_b)"/><path d="M10.5 40.2c-.8 0-1.3-.6-1.3-1.4v-1.3c0-2.5 2.8-4.2 6.2-4.8l-.6-2.4c-3.5-2.6-4.2-7.8-1.4-12.7 1.9-3.3 5.4-5.7 9.1-6.5 3.7.8 7.2 3.2 9.1 6.5 2.8 4.9 2.1 10.1-1.4 12.7l-.6 2.4c3.4.6 6.2 2.3 6.2 4.8v1.3c0 .8-.5 1.4-1.3 1.4h-24z" fill="url(#bg_b)"/><path d="M29.4 16.2l-6.6 6.6" fill="none" stroke="#b8aea5" stroke-width="2.1" opacity=".75"/><path d="M15.6 31.2c4.4 1 9.6 1 13.8 0M13.2 36.4h18.6" fill="none" stroke="#7a7069" stroke-width="1.3" opacity=".5"/><path d="M18.4 15.8c-2.2 2-3.4 5.1-3 8.2" fill="none" stroke="#8c817a" stroke-width="1.4" opacity=".45"/></g></svg>`,
    Q: `<svg viewBox="0 0 45 45" class="piece-svg">${wFill("Q")}<g stroke="#1b1512" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M10.6 40.2c-.8 0-1.3-.6-1.3-1.4v-1.5c0-2.1 2-3.7 4.7-4.4l-1.4-3.8L7.8 17.4l6.8 6.4 1.2-10.2 5.2 9.2 1.5-11 1.5 11 5.2-9.2 1.2 10.2 6.8-6.4-4.8 11.7-1.4 3.8c2.7.7 4.7 2.3 4.7 4.4v1.5c0 .8-.5 1.4-1.3 1.4H10.6z" fill="url(#wg_Q)"/><circle cx="7.4" cy="15.2" r="2.3" fill="url(#wg_Q)"/><circle cx="15.3" cy="11.4" r="2.3" fill="url(#wg_Q)"/><circle cx="22.5" cy="9.6" r="2.5" fill="url(#wg_Q)"/><circle cx="29.7" cy="11.4" r="2.3" fill="url(#wg_Q)"/><circle cx="37.6" cy="15.2" r="2.3" fill="url(#wg_Q)"/><path d="M13.4 31.6c5.8 1.2 12.4 1.2 18.2 0M12.5 36.4h20" fill="none" stroke-width="1.5" opacity=".7"/></g></svg>`,
    q: `<svg viewBox="0 0 45 45" class="piece-svg">${bFill("q")}<g stroke="#120d0c" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M10.6 40.2c-.8 0-1.3-.6-1.3-1.4v-1.5c0-2.1 2-3.7 4.7-4.4l-1.4-3.8L7.8 17.4l6.8 6.4 1.2-10.2 5.2 9.2 1.5-11 1.5 11 5.2-9.2 1.2 10.2 6.8-6.4-4.8 11.7-1.4 3.8c2.7.7 4.7 2.3 4.7 4.4v1.5c0 .8-.5 1.4-1.3 1.4H10.6z" fill="url(#bg_q)"/><circle cx="7.4" cy="15.2" r="2.3" fill="url(#bg_q)"/><circle cx="15.3" cy="11.4" r="2.3" fill="url(#bg_q)"/><circle cx="22.5" cy="9.6" r="2.5" fill="url(#bg_q)"/><circle cx="29.7" cy="11.4" r="2.3" fill="url(#bg_q)"/><circle cx="37.6" cy="15.2" r="2.3" fill="url(#bg_q)"/><path d="M13.6 31.6c5.6 1.2 12.2 1.2 17.8 0M12.8 36.5h19.4" fill="none" stroke="#7a7069" stroke-width="1.3" opacity=".5"/></g></svg>`,
    K: `<svg viewBox="0 0 45 45" class="piece-svg">${wFill("K")}<g stroke="#1b1512" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M20.3 15.2v-3.7h-3.2c-.7 0-1.2-.5-1.2-1.2V8.8c0-.7.5-1.2 1.2-1.2h3.2V5.4c0-.7.5-1.2 1.2-1.2h2c.7 0 1.2.5 1.2 1.2v2.2h3.2c.7 0 1.2.5 1.2 1.2v1.5c0 .7-.5 1.2-1.2 1.2h-3.2v3.7" fill="url(#wg_K)"/><path d="M10.6 40.2c-.8 0-1.3-.6-1.3-1.4v-1.6c0-2.1 2-3.6 4.7-4.3l-.9-2.8C9 27.6 7.4 23.2 8.7 19.3c1.2-3.6 4.8-5.7 8.4-5.2 2.4.3 4.3 1.7 5.4 3.4 1.1-1.7 3-3.1 5.4-3.4 3.6-.5 7.2 1.6 8.4 5.2 1.3 3.9-.3 8.3-4.4 10.8l-.9 2.8c2.7.7 4.7 2.2 4.7 4.3v1.6c0 .8-.5 1.4-1.3 1.4H10.6z" fill="url(#wg_K)"/><path d="M22.5 17.5v13.2M13.6 31.8c5.6 1.2 12.2 1.2 17.8 0M12.5 36.4h20" fill="none" stroke-width="1.5" opacity=".7"/><path d="M13 18.8c-1.5 1.8-1.8 4.4-.6 6.8" fill="none" stroke="#fff" stroke-width="1.5" opacity=".55"/></g></svg>`,
    k: `<svg viewBox="0 0 45 45" class="piece-svg">${bFill("k")}<g stroke="#120d0c" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M20.3 15.2v-3.7h-3.2c-.7 0-1.2-.5-1.2-1.2V8.8c0-.7.5-1.2 1.2-1.2h3.2V5.4c0-.7.5-1.2 1.2-1.2h2c.7 0 1.2.5 1.2 1.2v2.2h3.2c.7 0 1.2.5 1.2 1.2v1.5c0 .7-.5 1.2-1.2 1.2h-3.2v3.7" fill="url(#bg_k)"/><path d="M10.6 40.2c-.8 0-1.3-.6-1.3-1.4v-1.6c0-2.1 2-3.6 4.7-4.3l-.9-2.8C9 27.6 7.4 23.2 8.7 19.3c1.2-3.6 4.8-5.7 8.4-5.2 2.4.3 4.3 1.7 5.4 3.4 1.1-1.7 3-3.1 5.4-3.4 3.6-.5 7.2 1.6 8.4 5.2 1.3 3.9-.3 8.3-4.4 10.8l-.9 2.8c2.7.7 4.7 2.2 4.7 4.3v1.6c0 .8-.5 1.4-1.3 1.4H10.6z" fill="url(#bg_k)"/><path d="M22.5 17.5v13.2M13.6 31.8c5.6 1.2 12.2 1.2 17.8 0M12.8 36.5h19.4" fill="none" stroke="#7a7069" stroke-width="1.35" opacity=".52"/><path d="M13 18.8c-1.5 1.8-1.8 4.4-.6 6.8" fill="none" stroke="#8c817a" stroke-width="1.4" opacity=".45"/></g></svg>`,
  };

  // 8. ARTISANAL ROYAL GOLD & PEWTER METAL
  const ARTISANAL_METAL = buildMaterialSet(
    "am",
    {
      grad: (id) => `<linearGradient id="${id}" x1="10%" y1="5%" x2="90%" y2="95%"><stop offset="0%" stop-color="#fef08a"/><stop offset="32%" stop-color="#eab308"/><stop offset="70%" stop-color="#b45309"/><stop offset="100%" stop-color="#78350f"/></linearGradient>`,
      stroke: "#3b1d06",
      hi: "#fef9c3",
      accent: "#dc2626",
      sw: 1.75,
    },
    {
      grad: (id) => `<linearGradient id="${id}" x1="10%" y1="5%" x2="90%" y2="95%"><stop offset="0%" stop-color="#cbd5e1"/><stop offset="30%" stop-color="#64748b"/><stop offset="68%" stop-color="#334155"/><stop offset="100%" stop-color="#0f172a"/></linearGradient>`,
      stroke: "#090d16",
      hi: "#e2e8f0",
      accent: "#e11d48",
      sw: 1.75,
    },
    {
      K: `<circle cx="22.5" cy="24.2" r="2.7" fill="{ACC}" stroke="#fef08a" stroke-width="1"/><circle cx="15" cy="23.5" r="1.4" fill="{ACC}" stroke="none"/><circle cx="30" cy="23.5" r="1.4" fill="{ACC}" stroke="none"/>`,
      Q: `<circle cx="22.5" cy="26.5" r="2.5" fill="{ACC}" stroke="#fef08a" stroke-width="1"/><circle cx="22.5" cy="9.2" r="1.4" fill="{ACC}" stroke="none"/>`,
      B: `<circle cx="22.5" cy="7.8" r="1.4" fill="{ACC}" stroke="none"/>`,
    },
    {
      k: `<circle cx="22.5" cy="24.2" r="2.7" fill="{ACC}" stroke="#e2e8f0" stroke-width="1"/><circle cx="15" cy="23.5" r="1.4" fill="{ACC}" stroke="none"/><circle cx="30" cy="23.5" r="1.4" fill="{ACC}" stroke="none"/>`,
      q: `<circle cx="22.5" cy="26.5" r="2.5" fill="{ACC}" stroke="#e2e8f0" stroke-width="1"/><circle cx="22.5" cy="9.2" r="1.4" fill="{ACC}" stroke="none"/>`,
      b: `<circle cx="22.5" cy="7.8" r="1.4" fill="{ACC}" stroke="none"/>`,
    }
  );

  // 9. HIGH-GLOSS CARVED WOOD
  const CARVED_WOOD = buildMaterialSet(
    "cw",
    {
      grad: (id) => `<linearGradient id="${id}" x1="12%" y1="6%" x2="90%" y2="94%"><stop offset="0%" stop-color="#fff4db"/><stop offset="35%" stop-color="#e7be82"/><stop offset="72%" stop-color="#c0884a"/><stop offset="100%" stop-color="#875223"/></linearGradient>`,
      stroke: "#42210b",
      hi: "#fffbeb",
      sw: 1.85,
    },
    {
      grad: (id) => `<linearGradient id="${id}" x1="12%" y1="6%" x2="90%" y2="94%"><stop offset="0%" stop-color="#8c5a3c"/><stop offset="28%" stop-color="#5c351f"/><stop offset="68%" stop-color="#3a1e10"/><stop offset="100%" stop-color="#1e0e07"/></linearGradient>`,
      stroke: "#120703",
      hi: "#d6a481",
      sw: 1.85,
    }
  );

  // 10. MODERN NEO
  const NEO = buildMaterialSet(
    "neo",
    {
      grad: (id) => `<linearGradient id="${id}" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#ffffff"/><stop offset="100%" stop-color="#e2e8f0"/></linearGradient>`,
      stroke: "#1e293b",
      hi: "#94a3b8",
      sw: 1.5,
    },
    {
      grad: (id) => `<linearGradient id="${id}" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#334155"/><stop offset="100%" stop-color="#0f172a"/></linearGradient>`,
      stroke: "#020617",
      hi: "#94a3b8",
      sw: 1.5,
    }
  );

  // 11. NEON CRYSTAL
  const NEON_CRYSTAL = buildMaterialSet(
    "nc",
    {
      grad: (id) => `<linearGradient id="${id}" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#ecfeff"/><stop offset="45%" stop-color="#67e8f9"/><stop offset="100%" stop-color="#0284c7"/></linearGradient>`,
      stroke: "#0c4a6e",
      hi: "#ffffff",
      accent: "#38bdf8",
      sw: 1.7,
    },
    {
      grad: (id) => `<linearGradient id="${id}" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#c084fc"/><stop offset="45%" stop-color="#7e22ce"/><stop offset="100%" stop-color="#2e1065"/></linearGradient>`,
      stroke: "#1e0744",
      hi: "#f5d0fe",
      accent: "#facc15",
      sw: 1.7,
    }
  );

  window.PIECE_SETS = {
    crystal_lumen: CRYSTAL_LUMEN,
    staunton_pro: STAUNTON_PRO,
    staunton_wood: STAUNTON_WOOD,
    staunton_marble: STAUNTON_MARBLE,
    staunton_metal: STAUNTON_METAL,
    staunton_glass: STAUNTON_GLASS,
    classic: CLASSIC,
    vintage: VINTAGE,
    artisanal_metal: ARTISANAL_METAL,
    carved_wood: CARVED_WOOD,
    neo: NEO,
    neon_crystal: NEON_CRYSTAL,
  };

  window.PIECE_SET_META = [
    { id: "crystal_lumen", name: "Kozmik Kristal", badge: "Saydam Özel", desc: "Saydam cam tahta için ışıklı buzul beyaz ve gümüş kenarlı obsidyen set" },
    { id: "staunton_pro", name: "Turnuva 3B Staunton", badge: "Gerçekçi", desc: "Doğal ışıklı 3B fildişi ve saten abanoz turnuva taşları" },
    { id: "staunton_wood", name: "FIDE Şimşir & Gül Ağacı", badge: "Gerçekçi Ahşap", desc: "El tornası vernikli şimşir ve koyu gül ağacı Staunton set" },
    { id: "staunton_marble", name: "İtalyan Mermer & Oniks", badge: "Gerçekçi Taş", desc: "Cilalı Carrara mermeri ve koyu zümrüt oniks taşlar" },
    { id: "staunton_metal", name: "Gümüş & Antik Bronz", badge: "Gerçekçi Metal", desc: "Fırçalanmış gümüş ve eskitme bronz metalik Staunton set" },
    { id: "staunton_glass", name: "Kristal & Füme Cam", badge: "Gerçekçi Cam", desc: "Buzlu kristal cam ve füme safir cam 3B Staunton set" },
    { id: "classic", name: "Klasik Staunton", badge: "Temel", desc: "Dünya turnuva standardı sade klasik taş seti" },
    { id: "vintage", name: "Çizim (Kalın Kontur)", badge: "Özel", desc: "Sıcak fildişi ve kömür tonlu el çizimi taşlar" },
    { id: "artisanal_metal", name: "Kraliyet Altın & Gümüş", badge: "Şekilli", desc: "Yakut detaylı altın ve kurşun antik metal set" },
    { id: "carved_wood", name: "Cilalı Oyma Ceviz", badge: "Şekilli", desc: "Parlak vernikli akçaağaç ve oyma ceviz taşlar" },
    { id: "neo", name: "Modern Neo", badge: "Temel", desc: "Yüksek kontrastlı sade ve modern çizgiler" },
    { id: "neon_crystal", name: "Neon Kristal", badge: "Şekilli", desc: "Parıltılı camgöbeği ve mor kristal taş seti" },
  ];

  window.CHESS_PIECES = STAUNTON_PRO;
})();
