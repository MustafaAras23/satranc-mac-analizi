/* Clash-Royale-Inspired Animated Chess King Reaction Emotes (12 Expressive Vector Emotes)
   100% self-contained crisp vector SVGs with lively internal animations:
   - king_hehehaha  : Iconic "HE HE HE HA!" Laughing King with bouncing floating crown & wide-open laugh
   - king_ten       : Beaming Crowned King holding up a rocking "10" scorecard + rainbow aura
   - king_cry       : Sad Crowned King pouring animated twin cyan waterfall tears
   - king_applause  : Proud Crowned King giving a sparkling golden thumbs-up
   - king_shock     : Startled Crowned King with jumping crown & flying sweat drops
   - king_win       : Triumphant Crowned King with golden trophy & starburst rays
   - king_cool      : Confident Crowned King with gleaming dark sunglasses
   - king_angry     : Furious steaming King puffing animated crimson steam clouds
   - king_think     : Deep-thinking King stroking beard with floating "?" & chess knight spark
   - king_fire      : Hyped blazing King with glowing golden eyes & rising flame tongues
   - king_mindblown : Cosmic awestruck King with crown blasting off in rainbow starlight
   - king_sweat     : Nervous relieved grinning King with sliding glossy blue sweat drop
*/

(() => {
  const EMOTES = {
    king_hehehaha: {
      id: "king_hehehaha",
      label: "HE HE HE HA!",
      aura: "laugh",
      caption: "HE HE HE HA! 😂",
      svg: `
        <svg viewBox="0 0 120 120" class="emote-svg emote-king-hehehaha" aria-hidden="true">
          <defs>
            <linearGradient id="ekh_bg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#ffffff"/>
              <stop offset="100%" stop-color="#e0f2fe"/>
            </linearGradient>
            <linearGradient id="ekh_crown" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#fef08a"/>
              <stop offset="52%" stop-color="#f59e0b"/>
              <stop offset="100%" stop-color="#d97706"/>
            </linearGradient>
            <linearGradient id="ekh_skin" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#ffb8ce"/>
              <stop offset="100%" stop-color="#e984a6"/>
            </linearGradient>
            <linearGradient id="ekh_mouth" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#4c0b6b"/>
              <stop offset="100%" stop-color="#7e22ce"/>
            </linearGradient>
          </defs>
          <!-- Outer Glow & Glossy Rounded Sticker Frame -->
          <rect x="8" y="34" width="104" height="76" rx="22" fill="#38bdf8" opacity="0.34"/>
          <rect x="12" y="38" width="96" height="68" rx="18" fill="url(#ekh_bg)" stroke="#11131a" stroke-width="5"/>

          <!-- Laughing King Body & Wide-Open HeheHaha Head -->
          <g class="em-hehe-laugh">
            <!-- Blue Tunic + Orange Shoulder Armor -->
            <path d="M29 103 L35 84 L85 84 L91 103 Z" fill="#1e88b5" stroke="#11131a" stroke-width="3.6" stroke-linejoin="round"/>
            <path d="M34 86 L46 82 L41 96 L30 96 Z" fill="#d97706" stroke="#11131a" stroke-width="2.6" stroke-linejoin="round"/>
            <path d="M86 86 L74 82 L79 96 L90 96 Z" fill="#d97706" stroke="#11131a" stroke-width="2.6" stroke-linejoin="round"/>

            <!-- Head Base (Flat Crown-Seat Top just like Clash Royale King!) -->
            <path d="M36 42 H84 L88 64 C88 86, 75 96, 60 96 C45 96, 32 86, 32 64 Z" fill="url(#ekh_skin)" stroke="#11131a" stroke-width="3.8" stroke-linejoin="round"/>

            <!-- Thick Dark Brown Beard & Mustache Framing Huge Laugh -->
            <path d="M27 56 C24 62, 26 70, 31 73 C32 90, 44 101, 60 101 C76 101, 88 90, 89 73 C94 70, 96 62, 93 56 C86 60, 76 58, 60 58 C44 58, 34 60, 27 56 Z" fill="#23120d" stroke="#11131a" stroke-width="3.4" stroke-linejoin="round"/>

            <!-- HUGE Wide-Open Laughing Mouth (Purple Interior + Bright Pink Tongue) -->
            <path d="M35 61 Q60 65 85 61 C84 86, 74 96, 60 96 C46 96, 36 86, 35 61 Z" fill="url(#ekh_mouth)" stroke="#11131a" stroke-width="3.2" stroke-linejoin="round"/>
            <!-- Pink Laughing Tongue -->
            <path d="M46 86 Q53 77 60 82 Q67 77 74 86 Q67 93 60 93 Q53 93 46 86 Z" fill="#ec4899" stroke="#701a75" stroke-width="1.6"/>
            <!-- Gleaming Top White Teeth Row -->
            <path d="M36 61 Q60 66 84 61 L82 70 Q60 74 38 70 Z" fill="#ffffff" stroke="#11131a" stroke-width="2.4" stroke-linejoin="round"/>
            <path d="M48 63 L48.5 71 M60 64 L60 72 M72 63 L71.5 71" stroke="#cbd5e1" stroke-width="1.6"/>
            <!-- Gleaming Bottom White Teeth Row -->
            <path d="M40 85 Q60 91 80 85 L76 93 Q60 97 44 93 Z" fill="#ffffff" stroke="#11131a" stroke-width="2.4" stroke-linejoin="round"/>
            <path d="M51 88 L52 94 M60 89 L60 95 M69 88 L68 94" stroke="#cbd5e1" stroke-width="1.5"/>

            <!-- Big Pink/Rosy Laughing Nose -->
            <path d="M54 45 H66 L69 57 Q60 61 51 57 Z" fill="#f472b6" stroke="#11131a" stroke-width="2.6" stroke-linejoin="round"/>
            <ellipse cx="58" cy="51" rx="2.2" ry="3.2" fill="#fbcfe8" opacity="0.75"/>

            <!-- Joyful Squinted Crescent Eyes (^ ^) & Thick Dark Brows -->
            <path d="M41 53 Q46 47 51 53" fill="none" stroke="#11131a" stroke-width="3.6" stroke-linecap="round"/>
            <path d="M69 53 Q74 47 79 53" fill="none" stroke="#11131a" stroke-width="3.6" stroke-linecap="round"/>
            <path d="M38 45 L50 42" stroke="#1c0f0a" stroke-width="4.4" stroke-linecap="round"/>
            <path d="M82 45 L70 42" stroke="#1c0f0a" stroke-width="4.4" stroke-linecap="round"/>
          </g>

          <!-- Iconic Floating Bouncing Crown ABOVE Head (exact Clash Royale HeheHaha detail!) -->
          <g class="em-crown-float-laugh">
            <ellipse cx="60" cy="30.5" rx="17" ry="4.5" fill="#ea580c" stroke="#11131a" stroke-width="3"/>
            <path d="M43 30 L39 10 L51 18 L60 6 L69 18 L81 10 L77 30 Q60 35 43 30 Z" fill="url(#ekh_crown)" stroke="#11131a" stroke-width="3.6" stroke-linejoin="round"/>
            <path d="M57 12 L59 19" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" opacity="0.85"/>
          </g>

          <!-- Playful Laugh Burst Accents -->
          <g class="em-sparkle" fill="#facc15" stroke="#11131a" stroke-width="1.2">
            <path d="M18 22 L20 27 L25 29 L20 31 L18 36 L16 31 L11 29 L16 27 Z"/>
            <path d="M102 20 L104 25 L109 27 L104 29 L102 34 L100 29 L95 27 L100 25 Z"/>
          </g>
        </svg>
      `,
    },

    king_ten: {
      id: "king_ten",
      label: "10 / 10!",
      aura: "rainbow",
      caption: "10 Puan!",
      svg: `
        <svg viewBox="0 0 120 120" class="emote-svg emote-king-ten" aria-hidden="true">
          <defs>
            <linearGradient id="ek10_bg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#ffffff"/>
              <stop offset="100%" stop-color="#e8f1ff"/>
            </linearGradient>
            <linearGradient id="ek10_crown" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#fef08a"/>
              <stop offset="48%" stop-color="#f59e0b"/>
              <stop offset="100%" stop-color="#b45309"/>
            </linearGradient>
            <linearGradient id="ek10_skin" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#ffc9be"/>
              <stop offset="100%" stop-color="#f39c93"/>
            </linearGradient>
            <linearGradient id="ek10_aura" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#38bdf8"/>
              <stop offset="50%" stop-color="#a855f7"/>
              <stop offset="100%" stop-color="#ec4899"/>
            </linearGradient>
          </defs>
          <rect x="6" y="18" width="90" height="86" rx="22" fill="url(#ek10_aura)" opacity="0.45"/>
          <rect x="10" y="22" width="82" height="78" rx="18" fill="url(#ek10_bg)" stroke="#11131a" stroke-width="4.5"/>
          <g class="em-king-bounce">
            <path d="M22 98 C24 78, 34 73, 51 73 C68 73, 76 78, 79 98 Z" fill="#1d85d6" stroke="#11131a" stroke-width="3.4" stroke-linejoin="round"/>
            <path d="M41 74 L51 98 L61 74 Z" fill="#dc2626" stroke="#11131a" stroke-width="2.4"/>
            <path d="M47 75 L51 98 L55 75 Z" fill="#facc15"/>
            <ellipse cx="51" cy="57" rx="22" ry="20" fill="url(#ek10_skin)" stroke="#11131a" stroke-width="3.6"/>
            <path d="M25 57 C25 76, 36 84, 51 84 C66 84, 77 76, 77 57 C72 60, 65 56, 51 56 C37 56, 30 60, 25 57 Z" fill="#2c1914" stroke="#11131a" stroke-width="3.2" stroke-linejoin="round"/>
            <path d="M33 61 Q51 64 69 61 Q66 76 51 76 Q36 76 33 61 Z" fill="#ffffff" stroke="#11131a" stroke-width="2.8" stroke-linejoin="round"/>
            <path d="M43 62.5 L43.5 74.5 M51 63 L51 75.5 M59 62.5 L58.5 74.5" stroke="#94a3b8" stroke-width="1.5"/>
            <ellipse cx="51" cy="55.5" rx="6.5" ry="4.5" fill="#f472b6" stroke="#11131a" stroke-width="2.4"/>
            <ellipse cx="49" cy="54" rx="2" ry="1.2" fill="#fbcfe8"/>
            <path d="M36 49 Q40 44 44 49" fill="none" stroke="#11131a" stroke-width="3.2" stroke-linecap="round"/>
            <path d="M58 49 Q62 44 66 49" fill="none" stroke="#11131a" stroke-width="3.2" stroke-linecap="round"/>
            <path d="M34 42 Q40 39 45 42" fill="none" stroke="#1c110d" stroke-width="3.6" stroke-linecap="round"/>
            <path d="M57 42 Q62 39 68 42" fill="none" stroke="#1c110d" stroke-width="3.6" stroke-linecap="round"/>
            <path d="M34 38 L31 19 L43 27 L51 14 L59 27 L71 19 L68 38 Z" fill="url(#ek10_crown)" stroke="#11131a" stroke-width="3.4" stroke-linejoin="round"/>
            <path d="M36 34 H66" stroke="#fef08a" stroke-width="2.2" stroke-linecap="round" opacity="0.8"/>
            <circle cx="51" cy="27" r="2.6" fill="#38bdf8" stroke="#11131a" stroke-width="1.4"/>
          </g>
          <g class="em-sign-wave">
            <rect x="86" y="54" width="6" height="44" rx="3" fill="#c08449" stroke="#11131a" stroke-width="2.6" transform="rotate(8 89 76)"/>
            <g transform="rotate(8 88 42)">
              <rect x="65" y="13" width="48" height="42" rx="7" fill="#ffffff" stroke="#11131a" stroke-width="3.8"/>
              <rect x="69" y="17" width="40" height="34" rx="4" fill="#f8fafc"/>
              <text x="89" y="43" text-anchor="middle" font-family="'Inter', system-ui, sans-serif" font-weight="900" font-size="27" fill="#0f172a" letter-spacing="-1">10</text>
            </g>
            <ellipse cx="85" cy="70" rx="8.5" ry="7" fill="url(#ek10_skin)" stroke="#11131a" stroke-width="3"/>
          </g>
          <g class="em-sparkle" fill="#fef08a" stroke="#11131a" stroke-width="1">
            <path d="M18 14 L20 20 L26 22 L20 24 L18 30 L16 24 L10 22 L16 20 Z"/>
            <path d="M108 66 L109.5 70 L113.5 71.5 L109.5 73 L108 77 L106.5 73 L102.5 71.5 L106.5 70 Z"/>
          </g>
        </svg>
      `,
    },

    king_cry: {
      id: "king_cry",
      label: "Ağlayan Kral",
      aura: "cry",
      caption: "Eyvah! 😭",
      svg: `
        <svg viewBox="0 0 120 120" class="emote-svg emote-king-cry" aria-hidden="true">
          <defs>
            <linearGradient id="ekc_bg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#ffffff"/>
              <stop offset="100%" stop-color="#e0f2fe"/>
            </linearGradient>
            <linearGradient id="ekc_crown" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#fef08a"/>
              <stop offset="52%" stop-color="#f59e0b"/>
              <stop offset="100%" stop-color="#b45309"/>
            </linearGradient>
            <linearGradient id="ekc_skin" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#ffc5bc"/>
              <stop offset="100%" stop-color="#ec928c"/>
            </linearGradient>
            <linearGradient id="ekc_tear" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#a5f3fc"/>
              <stop offset="50%" stop-color="#38bdf8"/>
              <stop offset="100%" stop-color="#0284c7"/>
            </linearGradient>
          </defs>
          <rect x="10" y="18" width="100" height="86" rx="22" fill="#38bdf8" opacity="0.28"/>
          <rect x="14" y="22" width="92" height="78" rx="18" fill="url(#ekc_bg)" stroke="#11131a" stroke-width="4.5"/>
          <g class="em-cry-shiver">
            <path d="M29 98 C31 79, 42 74, 60 74 C78 74, 89 79, 91 98 Z" fill="#1d85d6" stroke="#11131a" stroke-width="3.4" stroke-linejoin="round"/>
            <path d="M51 75 L60 98 L69 75 Z" fill="#b91c1c" stroke="#11131a" stroke-width="2.2"/>
            <ellipse cx="60" cy="57" rx="23" ry="20" fill="url(#ekc_skin)" stroke="#11131a" stroke-width="3.6"/>
            <path d="M33 58 C33 77, 45 86, 60 86 C75 86, 87 77, 87 58 C80 62, 71 57, 60 57 C49 57, 40 62, 33 58 Z" fill="#2c1914" stroke="#11131a" stroke-width="3.2" stroke-linejoin="round"/>
            <path d="M51 74 Q55.5 68 60 71 Q64.5 68 69 74" fill="none" stroke="#ffc5bc" stroke-width="3.2" stroke-linecap="round"/>
            <ellipse cx="48" cy="49" rx="7.2" ry="8" fill="#ffffff" stroke="#11131a" stroke-width="2.8"/>
            <ellipse cx="72" cy="49" rx="7.2" ry="8" fill="#ffffff" stroke="#11131a" stroke-width="2.8"/>
            <circle cx="49" cy="49.5" r="4.2" fill="#0f172a"/>
            <circle cx="71" cy="49.5" r="4.2" fill="#0f172a"/>
            <circle cx="47.2" cy="47.2" r="1.9" fill="#ffffff"/>
            <circle cx="69.2" cy="47.2" r="1.9" fill="#ffffff"/>
            <path d="M41.5 52 Q48 57 54.5 52 Q48 59 41.5 52 Z" fill="#67e8f9"/>
            <path d="M65.5 52 Q72 57 78.5 52 Q72 59 65.5 52 Z" fill="#67e8f9"/>
            <g class="em-tear-streams">
              <rect x="42.5" y="53" width="9.5" height="45" rx="4" fill="url(#ekc_tear)" stroke="#0e7490" stroke-width="1.6"/>
              <rect x="68" y="53" width="9.5" height="45" rx="4" fill="url(#ekc_tear)" stroke="#0e7490" stroke-width="1.6"/>
              <line x1="46" y1="56" x2="46" y2="96" class="em-tear-dash" stroke="#ecfeff" stroke-width="2.2" stroke-dasharray="6 7" stroke-linecap="round"/>
              <line x1="71.5" y1="56" x2="71.5" y2="96" class="em-tear-dash" stroke="#ecfeff" stroke-width="2.2" stroke-dasharray="6 7" stroke-linecap="round"/>
            </g>
            <ellipse cx="60" cy="56" rx="6.2" ry="4.4" fill="#ec4899" stroke="#11131a" stroke-width="2.4"/>
            <ellipse cx="58.2" cy="54.6" rx="1.9" ry="1.1" fill="#fbcfe8"/>
            <path d="M40 42 L52 38" stroke="#1c110d" stroke-width="3.8" stroke-linecap="round"/>
            <path d="M80 42 L68 38" stroke="#1c110d" stroke-width="3.8" stroke-linecap="round"/>
            <path d="M43 36 L40 16 L52 24 L60 11 L68 24 L80 16 L77 36 Z" fill="url(#ekc_crown)" stroke="#11131a" stroke-width="3.4" stroke-linejoin="round"/>
            <path d="M45 32 H75" stroke="#fef08a" stroke-width="2" stroke-linecap="round" opacity="0.8"/>
          </g>
        </svg>
      `,
    },

    king_angry: {
      id: "king_angry",
      label: "Kızgın Kral!",
      aura: "fire",
      caption: "Grrr! 😡",
      svg: `
        <svg viewBox="0 0 120 120" class="emote-svg emote-king-angry" aria-hidden="true">
          <defs>
            <linearGradient id="ekan_crown" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#fef08a"/>
              <stop offset="52%" stop-color="#f59e0b"/>
              <stop offset="100%" stop-color="#b45309"/>
            </linearGradient>
            <linearGradient id="ekan_skin" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#fca5a5"/>
              <stop offset="100%" stop-color="#ef4444"/>
            </linearGradient>
          </defs>
          <rect x="10" y="18" width="100" height="86" rx="22" fill="#ef4444" opacity="0.35"/>
          <rect x="14" y="22" width="92" height="78" rx="18" fill="#fef2f2" stroke="#11131a" stroke-width="4.5"/>
          <!-- Puffing Steam Clouds -->
          <g class="em-steam-puff" fill="#f8fafc" stroke="#94a3b8" stroke-width="2">
            <circle cx="20" cy="48" r="7"/>
            <circle cx="14" cy="40" r="5"/>
            <circle cx="100" cy="48" r="7"/>
            <circle cx="106" cy="40" r="5"/>
          </g>
          <g class="em-cry-shiver">
            <path d="M29 98 C31 79, 42 74, 60 74 C78 74, 89 79, 91 98 Z" fill="#991b1b" stroke="#11131a" stroke-width="3.4"/>
            <ellipse cx="60" cy="58" rx="23" ry="19.5" fill="url(#ekan_skin)" stroke="#11131a" stroke-width="3.6"/>
            <path d="M33 60 C33 78, 45 87, 60 87 C75 87, 87 78, 87 60 C80 63, 71 58, 60 58 C49 58, 40 63, 33 60 Z" fill="#2c1914" stroke="#11131a" stroke-width="3.2"/>
            <!-- Clenched Angry Teeth -->
            <rect x="44" y="65" width="32" height="12" rx="4" fill="#ffffff" stroke="#11131a" stroke-width="2.6"/>
            <path d="M45 71 H75 M52 66 V76 M60 66 V76 M68 66 V76" stroke="#11131a" stroke-width="1.8"/>
            <!-- Sharp Furrowed Eyes & V-Brows -->
            <path d="M40 47 L54 51 L43 54 Z" fill="#ffffff" stroke="#11131a" stroke-width="2.2"/>
            <path d="M80 47 L66 51 L77 54 Z" fill="#ffffff" stroke="#11131a" stroke-width="2.2"/>
            <circle cx="47" cy="50.5" r="2.2" fill="#0f172a"/>
            <circle cx="73" cy="50.5" r="2.2" fill="#0f172a"/>
            <path d="M37 42 L55 48" stroke="#1c110d" stroke-width="4.4" stroke-linecap="round"/>
            <path d="M83 42 L65 48" stroke="#1c110d" stroke-width="4.4" stroke-linecap="round"/>
            <ellipse cx="60" cy="56.5" rx="5.5" ry="4" fill="#dc2626" stroke="#11131a" stroke-width="2.2"/>
            <path d="M43 37 L40 17 L52 25 L60 12 L68 25 L80 17 L77 37 Z" fill="url(#ekan_crown)" stroke="#11131a" stroke-width="3.4" stroke-linejoin="round"/>
          </g>
        </svg>
      `,
    },

    king_applause: {
      id: "king_applause",
      label: "Harika!",
      aura: "good",
      caption: "Helal! ★",
      svg: `
        <svg viewBox="0 0 120 120" class="emote-svg emote-king-good" aria-hidden="true">
          <defs>
            <linearGradient id="eka_crown" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#fef08a"/>
              <stop offset="52%" stop-color="#f59e0b"/>
              <stop offset="100%" stop-color="#b45309"/>
            </linearGradient>
            <linearGradient id="eka_skin" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#ffc9be"/>
              <stop offset="100%" stop-color="#f39c93"/>
            </linearGradient>
          </defs>
          <rect x="8" y="18" width="96" height="86" rx="22" fill="#10b981" opacity="0.32"/>
          <rect x="12" y="22" width="88" height="78" rx="18" fill="#f8fafc" stroke="#11131a" stroke-width="4.5"/>
          <g class="em-king-bounce">
            <path d="M25 98 C27 79, 38 74, 55 74 C72 74, 83 79, 85 98 Z" fill="#059669" stroke="#11131a" stroke-width="3.4"/>
            <ellipse cx="55" cy="57" rx="22" ry="19.5" fill="url(#eka_skin)" stroke="#11131a" stroke-width="3.6"/>
            <path d="M30 58 C30 76, 41 84, 55 84 C69 84, 80 76, 80 58 C74 61, 66 57, 55 57 C44 57, 36 61, 30 58 Z" fill="#2c1914" stroke="#11131a" stroke-width="3.2"/>
            <path d="M40 62 Q55 66 70 62 Q67 75 55 75 Q43 75 40 62 Z" fill="#ffffff" stroke="#11131a" stroke-width="2.6"/>
            <ellipse cx="55" cy="55.5" rx="6" ry="4.2" fill="#f472b6" stroke="#11131a" stroke-width="2.4"/>
            <circle cx="45" cy="48.5" r="3.4" fill="#0f172a"/>
            <circle cx="44" cy="47.2" r="1.2" fill="#ffffff"/>
            <path d="M61 48.5 Q65.5 44 70 48.5" fill="none" stroke="#11131a" stroke-width="3.2" stroke-linecap="round"/>
            <path d="M39 41 Q45 38 50 41" fill="none" stroke="#1c110d" stroke-width="3.4" stroke-linecap="round"/>
            <path d="M60 41 Q66 38 72 41" fill="none" stroke="#1c110d" stroke-width="3.4" stroke-linecap="round"/>
            <path d="M38 38 L35 19 L47 26 L55 13 L63 26 L75 19 L72 38 Z" fill="url(#eka_crown)" stroke="#11131a" stroke-width="3.4" stroke-linejoin="round"/>
          </g>
          <g class="em-sign-wave">
            <path d="M84 68 L84 52 C84 46, 92 44, 93 52 L93 60 L103 60 C108 60, 109 66, 105 68 C108 70, 107 76, 103 77 C105 80, 103 85, 98 85 L84 85 Z" fill="url(#eka_skin)" stroke="#11131a" stroke-width="3.2" stroke-linejoin="round"/>
          </g>
          <g class="em-sparkle" fill="#34d399" stroke="#11131a" stroke-width="1">
            <path d="M97 26 L99 32 L105 34 L99 36 L97 42 L95 36 L89 34 L95 32 Z"/>
          </g>
        </svg>
      `,
    },

    king_fire: {
      id: "king_fire",
      label: "Alev Aldı!",
      aura: "fire",
      caption: "Alev Aldı! 🔥",
      svg: `
        <svg viewBox="0 0 120 120" class="emote-svg emote-king-fire" aria-hidden="true">
          <defs>
            <linearGradient id="ekf_flame" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stop-color="#dc2626"/>
              <stop offset="55%" stop-color="#f97316"/>
              <stop offset="100%" stop-color="#fef08a"/>
            </linearGradient>
            <linearGradient id="ekf_crown" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#fef9c3"/>
              <stop offset="50%" stop-color="#f59e0b"/>
              <stop offset="100%" stop-color="#b45309"/>
            </linearGradient>
            <linearGradient id="ekf_skin" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#ffd0b8"/>
              <stop offset="100%" stop-color="#f59e7a"/>
            </linearGradient>
          </defs>
          <rect x="8" y="18" width="104" height="86" rx="22" fill="#f97316" opacity="0.38"/>
          <rect x="12" y="22" width="96" height="78" rx="18" fill="#1c110d" stroke="#11131a" stroke-width="4.5"/>
          <!-- Rising Animated Flame Backdrop -->
          <path class="em-flame-flicker" d="M18 98 C16 68, 28 52, 34 38 C40 50, 44 30, 60 16 C76 30, 80 50, 86 38 C92 52, 104 68, 102 98 Z" fill="url(#ekf_flame)" opacity="0.92"/>
          <g class="em-king-bounce">
            <path d="M30 98 C32 80, 43 75, 60 75 C77 75, 88 80, 90 98 Z" fill="#b91c1c" stroke="#11131a" stroke-width="3.2"/>
            <ellipse cx="60" cy="59" rx="21.5" ry="18.5" fill="url(#ekf_skin)" stroke="#11131a" stroke-width="3.4"/>
            <path d="M35 60 C35 77, 46 85, 60 85 C74 85, 85 77, 85 60 C78 63, 70 59, 60 59 C50 59, 42 63, 35 60 Z" fill="#2c1914" stroke="#11131a" stroke-width="3"/>
            <path d="M44 64 Q60 69 76 64 Q73 77 60 77 Q47 77 44 64 Z" fill="#ffffff" stroke="#11131a" stroke-width="2.4"/>
            <!-- Blazing Golden Eyes -->
            <ellipse cx="49" cy="51" rx="5" ry="4" fill="#fef08a" stroke="#11131a" stroke-width="2"/>
            <ellipse cx="71" cy="51" rx="5" ry="4" fill="#fef08a" stroke="#11131a" stroke-width="2"/>
            <path d="M40 43 L54 47 M80 43 L66 47" stroke="#1c110d" stroke-width="3.8" stroke-linecap="round"/>
            <ellipse cx="60" cy="57" rx="5.2" ry="3.8" fill="#f97316" stroke="#11131a" stroke-width="2"/>
            <path d="M43 40 L40 21 L52 28 L60 15 L68 28 L80 21 L77 40 Z" fill="url(#ekf_crown)" stroke="#11131a" stroke-width="3.2" stroke-linejoin="round"/>
          </g>
        </svg>
      `,
    },

    king_shock: {
      id: "king_shock",
      label: "Aman Dikkat!",
      aura: "warn",
      caption: "Dikkat! ?!",
      svg: `
        <svg viewBox="0 0 120 120" class="emote-svg emote-king-shock" aria-hidden="true">
          <defs>
            <linearGradient id="eks_crown" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#fef08a"/>
              <stop offset="55%" stop-color="#f59e0b"/>
              <stop offset="100%" stop-color="#b45309"/>
            </linearGradient>
            <linearGradient id="eks_skin" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#ffc9be"/>
              <stop offset="100%" stop-color="#f39c93"/>
            </linearGradient>
          </defs>
          <rect x="10" y="18" width="100" height="86" rx="22" fill="#f59e0b" opacity="0.30"/>
          <rect x="14" y="22" width="92" height="78" rx="18" fill="#fffbeb" stroke="#11131a" stroke-width="4.5"/>
          <g class="em-cry-shiver">
            <path d="M29 98 C31 79, 42 74, 60 74 C78 74, 89 79, 91 98 Z" fill="#d97706" stroke="#11131a" stroke-width="3.4"/>
            <ellipse cx="60" cy="59" rx="23" ry="19.5" fill="url(#eks_skin)" stroke="#11131a" stroke-width="3.6"/>
            <path d="M34 61 C34 78, 45 86, 60 86 C75 86, 86 78, 86 61 C79 65, 70 60, 60 60 C50 60, 41 65, 34 61 Z" fill="#2c1914" stroke="#11131a" stroke-width="3.2"/>
            <ellipse cx="60" cy="73" rx="6.5" ry="7.5" fill="#7f1d1d" stroke="#11131a" stroke-width="2.8"/>
            <circle cx="48" cy="50" r="8" fill="#ffffff" stroke="#11131a" stroke-width="2.8"/>
            <circle cx="72" cy="50" r="8" fill="#ffffff" stroke="#11131a" stroke-width="2.8"/>
            <circle cx="48" cy="50" r="2.6" fill="#0f172a"/>
            <circle cx="72" cy="50" r="2.6" fill="#0f172a"/>
            <ellipse cx="60" cy="57" rx="5.5" ry="4" fill="#f472b6" stroke="#11131a" stroke-width="2.2"/>
            <path d="M39 39 Q47 34 54 39" fill="none" stroke="#1c110d" stroke-width="3.6" stroke-linecap="round"/>
            <path d="M66 39 Q73 34 81 39" fill="none" stroke="#1c110d" stroke-width="3.6" stroke-linecap="round"/>
          </g>
          <g class="em-crown-jump">
            <path d="M43 32 L40 13 L52 21 L60 8 L68 21 L80 13 L77 32 Z" fill="url(#eks_crown)" stroke="#11131a" stroke-width="3.4" stroke-linejoin="round"/>
          </g>
          <path class="em-sparkle" d="M93 34 C97 41, 99 46, 93 48 C87 46, 89 41, 93 34 Z" fill="#38bdf8" stroke="#11131a" stroke-width="2"/>
        </svg>
      `,
    },

    king_think: {
      id: "king_think",
      label: "Hmm...",
      aura: "cool",
      caption: "Hmm... 🤔",
      svg: `
        <svg viewBox="0 0 120 120" class="emote-svg emote-king-think" aria-hidden="true">
          <defs>
            <linearGradient id="ekt_crown" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#fef08a"/>
              <stop offset="52%" stop-color="#f59e0b"/>
              <stop offset="100%" stop-color="#b45309"/>
            </linearGradient>
            <linearGradient id="ekt_skin" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#ffc9be"/>
              <stop offset="100%" stop-color="#f39c93"/>
            </linearGradient>
          </defs>
          <rect x="8" y="18" width="96" height="86" rx="22" fill="#818cf8" opacity="0.32"/>
          <rect x="12" y="22" width="88" height="78" rx="18" fill="#eef2ff" stroke="#11131a" stroke-width="4.5"/>
          <g class="em-king-bounce">
            <path d="M26 98 C28 79, 39 74, 56 74 C73 74, 84 79, 86 98 Z" fill="#4338ca" stroke="#11131a" stroke-width="3.4"/>
            <ellipse cx="56" cy="57" rx="22" ry="19.5" fill="url(#ekt_skin)" stroke="#11131a" stroke-width="3.6"/>
            <path d="M31 58 C31 76, 42 84, 56 84 C70 84, 81 76, 81 58 C75 61, 67 57, 56 57 C45 57, 37 61, 31 58 Z" fill="#2c1914" stroke="#11131a" stroke-width="3.2"/>
            <!-- Thoughtful Mouth -->
            <path d="M49 69 Q56 66 64 70" fill="none" stroke="#ffc9be" stroke-width="3.2" stroke-linecap="round"/>
            <!-- One Raised Skeptical Eyebrow + Looking Up-Right -->
            <circle cx="46" cy="49" r="5.5" fill="#ffffff" stroke="#11131a" stroke-width="2.4"/>
            <circle cx="67" cy="49" r="5.5" fill="#ffffff" stroke="#11131a" stroke-width="2.4"/>
            <circle cx="48" cy="47.5" r="2.6" fill="#0f172a"/>
            <circle cx="69" cy="47.5" r="2.6" fill="#0f172a"/>
            <path d="M39 42 H52" stroke="#1c110d" stroke-width="3.6" stroke-linecap="round"/>
            <path d="M61 40 Q67 34 74 39" fill="none" stroke="#1c110d" stroke-width="3.6" stroke-linecap="round"/>
            <ellipse cx="56" cy="56" rx="5.5" ry="4" fill="#f472b6" stroke="#11131a" stroke-width="2.2"/>
            <!-- Chin-Stroking Hand -->
            <path d="M64 80 C68 74, 77 73, 81 78 C84 82, 81 89, 73 90 L60 88 Z" fill="url(#ekt_skin)" stroke="#11131a" stroke-width="3" stroke-linejoin="round"/>
            <path d="M39 37 L36 18 L48 25 L56 12 L64 25 L76 18 L73 37 Z" fill="url(#ekt_crown)" stroke="#11131a" stroke-width="3.4" stroke-linejoin="round"/>
          </g>
          <!-- Animated Floating Question Mark -->
          <text x="98" y="42" text-anchor="middle" font-family="'Inter', system-ui, sans-serif" font-weight="900" font-size="30" fill="#6366f1" stroke="#11131a" stroke-width="2.2" class="em-crown-jump">?</text>
        </svg>
      `,
    },

    king_win: {
      id: "king_win",
      label: "Şah Mat!",
      aura: "win",
      caption: "Şah Mat! 🏆",
      svg: `
        <svg viewBox="0 0 120 120" class="emote-svg emote-king-win" aria-hidden="true">
          <defs>
            <linearGradient id="ekw_crown" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#fef9c3"/>
              <stop offset="45%" stop-color="#facc15"/>
              <stop offset="100%" stop-color="#b45309"/>
            </linearGradient>
            <linearGradient id="ekw_skin" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#ffc9be"/>
              <stop offset="100%" stop-color="#f39c93"/>
            </linearGradient>
          </defs>
          <rect x="8" y="18" width="104" height="86" rx="22" fill="#facc15" opacity="0.34"/>
          <rect x="12" y="22" width="96" height="78" rx="18" fill="#fefce8" stroke="#11131a" stroke-width="4.5"/>
          <g class="em-king-bounce">
            <path d="M27 98 C29 79, 40 74, 57 74 C74 74, 85 79, 87 98 Z" fill="#2563eb" stroke="#11131a" stroke-width="3.4"/>
            <ellipse cx="57" cy="57" rx="22" ry="19.5" fill="url(#ekw_skin)" stroke="#11131a" stroke-width="3.6"/>
            <path d="M32 58 C32 76, 43 84, 57 84 C71 84, 82 76, 82 58 C76 61, 68 57, 57 57 C46 57, 38 61, 32 58 Z" fill="#2c1914" stroke="#11131a" stroke-width="3.2"/>
            <path d="M40 62 Q57 65 74 62 Q71 78 57 78 Q43 78 40 62 Z" fill="#ffffff" stroke="#11131a" stroke-width="2.6"/>
            <ellipse cx="57" cy="55.5" rx="6" ry="4.2" fill="#f472b6" stroke="#11131a" stroke-width="2.4"/>
            <path d="M42 48 Q46.5 43 51 48" fill="none" stroke="#11131a" stroke-width="3.2" stroke-linecap="round"/>
            <path d="M63 48 Q67.5 43 72 48" fill="none" stroke="#11131a" stroke-width="3.2" stroke-linecap="round"/>
            <path d="M39 38 L35 17 L48 25 L57 10 L66 25 L79 17 L75 38 Z" fill="url(#ekw_crown)" stroke="#11131a" stroke-width="3.4" stroke-linejoin="round"/>
            <circle cx="57" cy="25" r="3.2" fill="#ef4444" stroke="#11131a" stroke-width="1.4"/>
          </g>
          <g class="em-sign-wave">
            <path d="M84 44 H108 L104 64 C103 70, 99 73, 96 73 C93 73, 89 70, 88 64 Z" fill="url(#ekw_crown)" stroke="#11131a" stroke-width="3" stroke-linejoin="round"/>
            <path d="M96 73 V83 M88 83 H104" stroke="#11131a" stroke-width="3.6" stroke-linecap="round"/>
            <path d="M89 83 H103" stroke="#facc15" stroke-width="2" stroke-linecap="round"/>
          </g>
          <g class="em-sparkle" fill="#f59e0b" stroke="#11131a" stroke-width="1">
            <path d="M22 14 L24 20 L30 22 L24 24 L22 30 L20 24 L14 22 L20 20 Z"/>
            <path d="M98 16 L100 22 L106 24 L100 26 L98 32 L96 26 L90 24 L96 22 Z"/>
          </g>
        </svg>
      `,
    },

    king_cool: {
      id: "king_cool",
      label: "Usta!",
      aura: "cool",
      caption: "Usta İşi 😎",
      svg: `
        <svg viewBox="0 0 120 120" class="emote-svg emote-king-cool" aria-hidden="true">
          <defs>
            <linearGradient id="ekcl_crown" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#fef08a"/>
              <stop offset="52%" stop-color="#f59e0b"/>
              <stop offset="100%" stop-color="#b45309"/>
            </linearGradient>
            <linearGradient id="ekcl_skin" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#ffc9be"/>
              <stop offset="100%" stop-color="#f39c93"/>
            </linearGradient>
          </defs>
          <rect x="10" y="18" width="100" height="86" rx="22" fill="#38bdf8" opacity="0.30"/>
          <rect x="14" y="22" width="92" height="78" rx="18" fill="#f0f9ff" stroke="#11131a" stroke-width="4.5"/>
          <g class="em-king-bounce">
            <path d="M29 98 C31 79, 42 74, 60 74 C78 74, 89 79, 91 98 Z" fill="#0f172a" stroke="#11131a" stroke-width="3.4"/>
            <path d="M51 75 L60 98 L69 75 Z" fill="#38bdf8"/>
            <ellipse cx="60" cy="57" rx="22.5" ry="19.5" fill="url(#ekcl_skin)" stroke="#11131a" stroke-width="3.6"/>
            <path d="M34 58 C34 76, 45 84, 60 84 C75 84, 86 76, 86 58 C79 61, 71 57, 60 57 C49 57, 41 61, 34 58 Z" fill="#2c1914" stroke="#11131a" stroke-width="3.2"/>
            <path d="M50 66 Q61 71 71 64" fill="none" stroke="#ffffff" stroke-width="3.4" stroke-linecap="round"/>
            <ellipse cx="60" cy="56" rx="5.5" ry="3.8" fill="#f472b6" stroke="#11131a" stroke-width="2.2"/>
            <rect x="37" y="42" width="20" height="12" rx="4" fill="#090e1a" stroke="#11131a" stroke-width="2.6"/>
            <rect x="63" y="42" width="20" height="12" rx="4" fill="#090e1a" stroke="#11131a" stroke-width="2.6"/>
            <line x1="57" y1="47" x2="63" y2="47" stroke="#11131a" stroke-width="3"/>
            <line x1="41" y1="51" x2="48" y2="44" stroke="#7dd3fc" stroke-width="2.4" stroke-linecap="round" class="em-sparkle"/>
            <line x1="67" y1="51" x2="74" y2="44" stroke="#7dd3fc" stroke-width="2.4" stroke-linecap="round" class="em-sparkle"/>
            <path d="M43 37 L40 17 L52 25 L60 12 L68 25 L80 17 L77 37 Z" fill="url(#ekcl_crown)" stroke="#11131a" stroke-width="3.4" stroke-linejoin="round"/>
          </g>
        </svg>
      `,
    },

    king_mindblown: {
      id: "king_mindblown",
      label: "Efsane!",
      aura: "rainbow",
      caption: "Efsane! 🤯",
      svg: `
        <svg viewBox="0 0 120 120" class="emote-svg emote-king-mindblown" aria-hidden="true">
          <defs>
            <linearGradient id="ekm_bg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#38bdf8"/>
              <stop offset="50%" stop-color="#a855f7"/>
              <stop offset="100%" stop-color="#f43f5e"/>
            </linearGradient>
            <linearGradient id="ekm_crown" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#fef08a"/>
              <stop offset="55%" stop-color="#f59e0b"/>
              <stop offset="100%" stop-color="#b45309"/>
            </linearGradient>
            <linearGradient id="ekm_skin" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#ffc9be"/>
              <stop offset="100%" stop-color="#f39c93"/>
            </linearGradient>
          </defs>
          <rect x="8" y="22" width="104" height="82" rx="22" fill="url(#ekm_bg)" opacity="0.45"/>
          <rect x="12" y="26" width="96" height="74" rx="18" fill="#0f172a" stroke="#11131a" stroke-width="4.5"/>
          <!-- Cosmic Burst Behind Head -->
          <path class="em-sparkle" d="M60 12 L68 34 L94 24 L78 44 L104 54 L78 60 L60 72 L42 60 L16 54 L42 44 L26 24 L52 34 Z" fill="url(#ekm_bg)" opacity="0.85"/>
          <g class="em-cry-shiver">
            <path d="M30 98 C32 82, 43 77, 60 77 C77 77, 88 82, 90 98 Z" fill="#7c3aed" stroke="#11131a" stroke-width="3.2"/>
            <ellipse cx="60" cy="64" rx="22" ry="18" fill="url(#ekm_skin)" stroke="#11131a" stroke-width="3.4"/>
            <path d="M35 66 C35 81, 46 88, 60 88 C74 88, 85 81, 85 66 C78 69, 70 65, 60 65 C50 65, 42 69, 35 66 Z" fill="#2c1914" stroke="#11131a" stroke-width="3"/>
            <ellipse cx="60" cy="77" rx="7.5" ry="6.5" fill="#4c0b6b" stroke="#11131a" stroke-width="2.6"/>
            <!-- Starry Hyped Eyes -->
            <path d="M48 50 L50 55 L55 57 L50 59 L48 64 L46 59 L41 57 L46 55 Z" fill="#fef08a" stroke="#11131a" stroke-width="1.6"/>
            <path d="M72 50 L74 55 L79 57 L74 59 L72 64 L70 59 L65 57 L70 55 Z" fill="#fef08a" stroke="#11131a" stroke-width="1.6"/>
            <ellipse cx="60" cy="62" rx="5" ry="3.5" fill="#f472b6" stroke="#11131a" stroke-width="2"/>
          </g>
          <!-- Crown Blasting Off! -->
          <g class="em-crown-float-laugh">
            <path d="M45 30 L42 12 L53 19 L60 7 L67 19 L78 12 L75 30 Z" fill="url(#ekm_crown)" stroke="#11131a" stroke-width="3.2" stroke-linejoin="round"/>
          </g>
        </svg>
      `,
    },

    king_sweat: {
      id: "king_sweat",
      label: "Zor Kurtuldun!",
      aura: "warn",
      caption: "Ucu Ucuna! 😅",
      svg: `
        <svg viewBox="0 0 120 120" class="emote-svg emote-king-sweat" aria-hidden="true">
          <defs>
            <linearGradient id="eksw_crown" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#fef08a"/>
              <stop offset="52%" stop-color="#f59e0b"/>
              <stop offset="100%" stop-color="#b45309"/>
            </linearGradient>
            <linearGradient id="eksw_skin" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#ffc9be"/>
              <stop offset="100%" stop-color="#f39c93"/>
            </linearGradient>
          </defs>
          <rect x="10" y="18" width="100" height="86" rx="22" fill="#38bdf8" opacity="0.28"/>
          <rect x="14" y="22" width="92" height="78" rx="18" fill="#f8fafc" stroke="#11131a" stroke-width="4.5"/>
          <g class="em-king-bounce">
            <path d="M29 98 C31 79, 42 74, 60 74 C78 74, 89 79, 91 98 Z" fill="#0284c7" stroke="#11131a" stroke-width="3.4"/>
            <ellipse cx="60" cy="58" rx="22.5" ry="19.5" fill="url(#eksw_skin)" stroke="#11131a" stroke-width="3.6"/>
            <path d="M34 59 C34 77, 45 85, 60 85 C75 85, 86 77, 86 59 C79 62, 71 58, 60 58 C49 58, 41 62, 34 59 Z" fill="#2c1914" stroke="#11131a" stroke-width="3.2"/>
            <!-- Nervous Relieved Grin -->
            <rect x="44" y="64" width="32" height="11" rx="5" fill="#ffffff" stroke="#11131a" stroke-width="2.6"/>
            <path d="M52 65 V74 M60 65 V74 M68 65 V74" stroke="#94a3b8" stroke-width="1.5"/>
            <path d="M43 50 Q48 45 53 50" fill="none" stroke="#11131a" stroke-width="3.2" stroke-linecap="round"/>
            <path d="M67 50 Q72 45 77 50" fill="none" stroke="#11131a" stroke-width="3.2" stroke-linecap="round"/>
            <path d="M40 42 L51 39 M80 42 L69 39" stroke="#1c110d" stroke-width="3.4" stroke-linecap="round"/>
            <ellipse cx="60" cy="56" rx="5.5" ry="3.8" fill="#f472b6" stroke="#11131a" stroke-width="2.2"/>
            <path d="M43 37 L40 17 L52 25 L60 12 L68 25 L80 17 L77 37 Z" fill="url(#eksw_crown)" stroke="#11131a" stroke-width="3.4" stroke-linejoin="round"/>
          </g>
          <!-- Big Sliding Glossy Blue Sweat Drop -->
          <path class="em-sweat-slide" d="M89 34 C96 44, 98 52, 89 55 C80 52, 82 44, 89 34 Z" fill="#38bdf8" stroke="#11131a" stroke-width="2.4"/>
          <ellipse class="em-sweat-slide" cx="87" cy="47" rx="2" ry="3.5" fill="#e0f2fe"/>
        </svg>
      `,
    },
  };

  window.COACH_EMOTES = EMOTES;
  window.COACH_EMOTE_LIST = Object.values(EMOTES);
})();
