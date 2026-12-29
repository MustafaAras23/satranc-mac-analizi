/* Full-HD GPU WebGL 3D Live Space Backdrop Engine
   - Hardware-accelerated GLSL ray-sphere 3D Earth with NASA-grade HD satellite textures
     (day terrain + mountain relief bump, drifting 3D clouds + cloud shadows, Black Marble night city lights,
      ocean specular sun-glint, Rayleigh blue atmospheric limb & golden twilight terminator)
   - Hardware-accelerated GLSL 3D cratered Moon with lunar mare & micro-crater bump shading
   - Full-HD Hubble-grade Milky Way astrophotography starfield
   - Native DPR crisp transparent FX canvas for needle-sharp shooting stars & glowing meteors
   - Zero CPU/GPU cost when static themes are active or tab is hidden. */

(() => {
  let glCanvas = null;
  let fxCanvas = null;
  let gl = null;
  let fxCtx = null;
  let program = null;
  let uniforms = {};
  let textures = {};
  let texturesLoaded = false;
  let texturesLoading = false;

  let mode = null; // null | "bg-live-earth" | "bg-live-meteors" | "bg-live-rain" | "bg-live-aurora" | "bg-live-sakura" | "bg-live-snow"
  const LIVE_SPACE_MODES = new Set(["bg-live-earth", "bg-live-meteors"]);
  const LIVE_ATMOS_MODES = new Set(["bg-live-rain", "bg-live-aurora", "bg-live-sakura", "bg-live-snow"]);
  let rafId = null;
  let lastTs = 0;
  let elapsed = 0;
  let earthLon = -0.22; // Starts with sunlit Europe / Mediterranean / Turkey / Africa clearly framed!
  let cloudLon = 0.04;
  let moonLon = 0.15;

  let vw = 0;
  let vh = 0;
  let dpr = 1;
  let smoothPanelW = 432;

  // FX layer entities (space + atmospheric live modes)
  let glintStars = [];
  let shootingStars = [];
  let meteors = [];
  let sparks = [];
  let nextStarTimer = 0.35;
  let nextMeteorTimer = 0.85;

  // Atmospheric live world pools (Rain, Aurora, Sakura & Lanterns, Snow)
  let rainStreaks = [];
  let glassDrops = [];
  let rainBokeh = [];
  let auroraStars = [];
  let sakuraPetals = [];
  let skyLanterns = [];
  let fireflies = [];
  let snowFlakes = [];

  const VERT_SRC = `
    attribute vec2 aPos;
    varying vec2 vUv;
    void main() {
      vUv = aPos * 0.5 + 0.5;
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;

  const FRAG_SRC = `
    precision highp float;

    varying vec2 vUv;

    uniform vec2 uRes;
    uniform float uTime;
    uniform float uEarthLon;
    uniform float uCloudLon;
    uniform float uMoonLon;
    uniform vec3 uEarthGeom;   // (cxPx, cyPx, radiusPx) in bottom-left pixel space
    uniform vec3 uMoonGeom;    // (cxPx, cyPx, radiusPx)
    uniform float uMeteorMode; // 0.0 = Full Rotating Earth, 1.0 = Orbital Horizon + Meteor Shower
    uniform float uTexReady;

    uniform sampler2D uSpaceTex;
    uniform sampler2D uEarthDayTex;
    uniform sampler2D uEarthNightTex;
    uniform sampler2D uEarthCloudTex;
    uniform sampler2D uMoonTex;

    const float PI = 3.14159265359;
    const float TWO_PI = 6.28318530718;

    float hash12(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }

    vec3 renderSpaceBackdrop(vec2 fragPx) {
      // Aspect-preserving cover mapping of 16:9 HD Milky Way astrophotography
      float texAspect = 16.0 / 9.0;
      float viewAspect = uRes.x / max(1.0, uRes.y);
      vec2 uv = fragPx / uRes;
      vec2 cov = uv;
      if (viewAspect > texAspect) {
        float scale = texAspect / viewAspect;
        cov.y = (uv.y - 0.5) * scale + 0.5;
      } else {
        float scale = viewAspect / texAspect;
        cov.x = (uv.x - 0.5) * scale + 0.5;
      }
      // Ultra-gentle cosmic parallax drift (clamped cleanly with tiny zoom margin)
      cov = (cov - 0.5) * 0.94 + 0.5;
      cov.x += sin(uTime * 0.015) * 0.012;
      cov.y += cos(uTime * 0.011) * 0.008;

      vec3 col = texture2D(uSpaceTex, vec2(cov.x, 1.0 - cov.y)).rgb;
      // Rich deep-space contrast curve so Milky Way dust & stars stay crisp and deep
      col = pow(max(col, vec3(0.0)), vec3(1.08)) * (uMeteorMode > 0.5 ? 1.18 : 1.05);

      // Subtle atmospheric depth tint in Meteor Shower mode
      if (uMeteorMode > 0.5) {
        vec2 d1 = uv - vec2(0.72, 0.72);
        col += vec3(0.015, 0.035, 0.075) * exp(-dot(d1, d1) * 3.8);
      }
      return col;
    }

    vec4 renderEarth(vec2 fragPx, vec3 sunDir) {
      vec2 delta = (fragPx - uEarthGeom.xy) / uEarthGeom.z;
      float r2 = dot(delta, delta);
      float r = sqrt(r2);

      // Smooth outer Rayleigh atmospheric corona outside limb (no hard ring!)
      if (r > 1.0) {
        float outDist = r - 1.0;
        if (outDist > 0.42) return vec4(0.0);
        vec2 dir2 = delta / max(r, 0.0001);
        float sunSide = clamp(dot(normalize(vec3(dir2, 0.18)), sunDir) * 0.85 + 0.42, 0.0, 1.0);
        float haloTight = exp(-outDist * 16.5) * 0.82;
        float haloWide = exp(-outDist * 5.8) * 0.24;
        vec3 atmoCol = mix(vec3(0.08, 0.34, 0.88), vec3(0.36, 0.78, 1.0), haloTight);
        float intensity = (haloTight + haloWide) * (0.14 + 0.86 * sunSide);
        return vec4(atmoCol * intensity, 0.0); // additive-style glow (alpha 0 signals pure glow)
      }

      // Inside Earth sphere
      float nz = sqrt(max(0.0, 1.0 - r2));
      vec3 N = vec3(delta.x, delta.y, nz);
      vec3 V = vec3(0.0, 0.0, 1.0);

      // Smooth sub-pixel anti-aliasing at planet silhouette
      float aa = clamp((1.0 - r) * uEarthGeom.z * 0.9, 0.0, 1.0);

      // True Earth axial tilt (~21 deg roll, ~11 deg forward pitch)
      float roll = 0.36;
      float cr = cos(roll);
      float sr = sin(roll);
      vec3 tN = vec3(N.x * cr - N.y * sr, N.x * sr + N.y * cr, N.z);
      float pitch = -0.18;
      float cp = cos(pitch);
      float sp = sin(pitch);
      vec3 localN = vec3(tN.x, tN.y * cp - tN.z * sp, tN.y * sp + tN.z * cp);

      float lat = asin(clamp(localN.y, -1.0, 1.0));
      float lon = atan(localN.x, localN.z); // -PI..PI

      // West-to-East rotation (subtracting uEarthLon moves continents left -> right)
      float u = fract((lon / TWO_PI) + 0.5 - uEarthLon / TWO_PI);
      float v = clamp(0.5 - lat / PI, 0.002, 0.998);
      vec2 surfUv = vec2(u, v);

      vec3 dayTex = texture2D(uEarthDayTex, surfUv).rgb;
      vec3 nightTex = texture2D(uEarthNightTex, surfUv).rgb;

      // Detect ocean water for crisp specular sun-glint vs matte terrain
      float blueExcess = dayTex.b - max(dayTex.r, dayTex.g);
      float oceanMask = smoothstep(0.03, 0.16, blueExcess) * smoothstep(0.76, 0.45, dayTex.r);

      // Subtle mountain relief normal perturbation from HD satellite texture gradients
      vec2 eps = vec2(1.0 / 2048.0, 1.0 / 1024.0);
      float lumC = dot(dayTex, vec3(0.299, 0.587, 0.114));
      float lumR = dot(texture2D(uEarthDayTex, surfUv + vec2(eps.x, 0.0)).rgb, vec3(0.299, 0.587, 0.114));
      float lumD = dot(texture2D(uEarthDayTex, surfUv + vec2(0.0, eps.y)).rgb, vec3(0.299, 0.587, 0.114));
      float landMask = 1.0 - oceanMask;
      vec3 bumpN = normalize(N + vec3((lumC - lumR), (lumD - lumC), 0.0) * (1.85 * landMask));

      // Realistic diffuse sunlight + soft atmospheric terminator
      float ndotlRaw = dot(N, sunDir);
      float ndotlBump = dot(bumpN, sunDir);
      float diffuse = smoothstep(-0.12, 0.24, ndotlRaw) * (0.35 + 0.65 * clamp(ndotlBump * 1.15 + 0.18, 0.0, 1.0));

      // Warm subtle surface color grading (rich satellite vibrancy)
      vec3 surfCol = dayTex * (0.022 + diffuse * 1.14);

      // Specular ocean glint reflecting sunlight cleanly
      vec3 H = normalize(sunDir + V);
      float spec = pow(max(0.0, dot(N, H)), 36.0) * oceanMask * smoothstep(-0.02, 0.22, ndotlRaw);
      surfCol += vec3(0.88, 0.94, 1.0) * spec * 0.48;

      // Swirling drifting 3D cloud layer + real cloud shadows cast onto oceans/continents
      // Fade polar cap overlap (>62 deg lat) smoothly so ice caps in cloud map never double-ghost
      float latFade = smoothstep(0.80, 0.54, abs(localN.y));
      vec2 cloudUv = vec2(fract(u - uCloudLon / TWO_PI), v);
      float cloudRaw = texture2D(uEarthCloudTex, cloudUv).r;
      float cloudAlpha = smoothstep(0.26, 0.86, cloudRaw) * latFade * 0.74;

      // Cloud shadow sampled slightly offset toward the sun
      vec2 shadowUv = vec2(fract(cloudUv.x - sunDir.x * 0.0045), clamp(cloudUv.y + sunDir.y * 0.0045, 0.002, 0.998));
      float shadowRaw = smoothstep(0.30, 0.84, texture2D(uEarthCloudTex, shadowUv).r) * latFade;
      surfCol *= (1.0 - shadowRaw * 0.34 * smoothstep(-0.05, 0.25, ndotlRaw));

      // Blend sunlit clouds with subtle golden terminator tinting
      float cloudLit = 0.03 + smoothstep(-0.14, 0.26, ndotlRaw) * 1.06;
      float twilightBand = exp(-pow((ndotlRaw - 0.01) / 0.11, 2.0));
      vec3 cloudCol = vec3(0.95, 0.97, 1.0) * cloudLit + vec3(0.42, 0.17, 0.06) * twilightBand * 0.55;
      surfCol = mix(surfCol, cloudCol, cloudAlpha);

      // NASA Black Marble golden city lights on the dark night hemisphere
      float nightMask = smoothstep(0.07, -0.18, ndotlRaw);
      vec3 cityLights = pow(max(nightTex, vec3(0.0)), vec3(0.90)) * vec3(1.55, 1.15, 0.72);
      surfCol += cityLights * nightMask * (1.0 - cloudAlpha * 0.68) * 1.15;

      // Thin warm sunset scatter along terminator on atmosphere
      surfCol += vec3(0.32, 0.12, 0.04) * twilightBand * 0.36;

      // Crisp blue Rayleigh atmospheric Fresnel rim across sunlit limb
      float fresnel = pow(1.0 - nz, 3.0);
      float sunLimb = smoothstep(-0.24, 0.38, ndotlRaw);
      vec3 rimCol = mix(vec3(0.14, 0.48, 0.96), vec3(0.54, 0.86, 1.0), fresnel);
      surfCol += rimCol * fresnel * (0.14 + 0.88 * sunLimb) * 0.92;

      return vec4(surfCol, aa);
    }

    vec4 renderMoon(vec2 fragPx, vec3 sunDir) {
      vec2 delta = (fragPx - uMoonGeom.xy) / uMoonGeom.z;
      float r2 = dot(delta, delta);
      float r = sqrt(r2);

      if (r > 1.0) {
        float outDist = r - 1.0;
        if (outDist > 0.65) return vec4(0.0);
        float glow = exp(-outDist * 6.5) * 0.14;
        return vec4(vec3(0.76, 0.84, 0.96) * glow, 0.0);
      }

      float nz = sqrt(max(0.0, 1.0 - r2));
      vec3 N = vec3(delta.x, delta.y, nz);
      float aa = clamp((1.0 - r) * uMoonGeom.z * 0.95, 0.0, 1.0);

      float lat = asin(clamp(N.y, -1.0, 1.0));
      float lon = atan(N.x, N.z);
      float u = fract((lon / TWO_PI) + 0.5 - uMoonLon / TWO_PI);
      float v = clamp(0.5 - lat / PI, 0.002, 0.998);
      vec2 mUv = vec2(u, v);

      vec3 albedo = texture2D(uMoonTex, mUv).rgb;

      // Crisp micro-crater normal perturbation from HD LRO lunar texture
      vec2 eps = vec2(1.0 / 2048.0, 1.0 / 1024.0);
      float hC = albedo.r;
      float hR = texture2D(uMoonTex, mUv + vec2(eps.x, 0.0)).r;
      float hD = texture2D(uMoonTex, mUv + vec2(0.0, eps.y)).r;
      vec3 mN = normalize(N + vec3((hC - hR), (hD - hC), 0.0) * 3.1);

      // Dusty lunar phase lighting (Oren-Nayar style soft roll-off, crisp shadowed crescent)
      float ndotl = dot(mN, sunDir);
      float rawPhase = smoothstep(-0.08, 0.16, dot(N, sunDir));
      float lit = rawPhase * (0.28 + 0.88 * pow(max(0.0, ndotl), 0.78));
      // Very subtle earthshine on dark lunar limb so the sphere feels grounded in space
      vec3 col = albedo * (0.045 + lit * 1.12);
      col *= vec3(0.96, 0.98, 1.02); // crisp silver-lunar balance

      return vec4(col, aa);
    }

    void main() {
      vec2 fragPx = gl_FragCoord.xy;
      if (uTexReady < 0.5) {
        gl_FragColor = vec4(0.008, 0.018, 0.042, 1.0);
        return;
      }

      vec3 sunDir = normalize(vec3(-0.74, 0.24, 0.62));
      vec3 col = renderSpaceBackdrop(fragPx);

      // Distant crisp 3D Moon behind Earth
      vec4 moon = renderMoon(fragPx, sunDir);
      if (moon.a > 0.001) {
        col = mix(col, moon.rgb, moon.a);
      } else {
        col += moon.rgb;
      }

      // Main Full-HD 3D Rotating Earth + Rayleigh Atmosphere Halo
      vec4 earth = renderEarth(fragPx, sunDir);
      if (earth.a > 0.001) {
        col = mix(col, earth.rgb, earth.a);
      } else {
        col += earth.rgb;
      }

      // Subtle cinematic vignette so center chessboard & panels pop cleanly
      vec2 cen = vUv - 0.5;
      float vig = 1.0 - dot(cen, cen) * 0.24;
      col *= vig;

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  function compileShader(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error("[SpaceBG] Shader compile error:", gl.getShaderInfoLog(sh));
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  function createPotTextureFromImage(img, potW, potH) {
    // Draw image onto crisp Power-of-Two canvas so WebGL 1.0 supports GL_REPEAT + Trilinear Mipmaps + Anisotropy!
    const tmp = document.createElement("canvas");
    tmp.width = potW;
    tmp.height = potH;
    const tctx = tmp.getContext("2d");
    tctx.imageSmoothingEnabled = true;
    tctx.imageSmoothingQuality = "high";
    tctx.drawImage(img, 0, 0, potW, potH);

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tmp);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    const aniso =
      gl.getExtension("EXT_texture_filter_anisotropic") ||
      gl.getExtension("MOZ_EXT_texture_filter_anisotropic") ||
      gl.getExtension("WEBKIT_EXT_texture_filter_anisotropic");
    if (aniso) {
      const maxAniso = gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
      gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, maxAniso));
    }
    return tex;
  }

  function loadImage(url) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`Failed to load ${url}`));
      img.src = url;
    });
  }

  function loadAllTextures() {
    if (texturesLoaded || texturesLoading || !gl) return;
    texturesLoading = true;
    const v = "hd1";
    Promise.all([
      loadImage(`/space/space_milkyway_hd.jpg?v=${v}`),
      loadImage(`/space/earth_day_hd.jpg?v=${v}`),
      loadImage(`/space/earth_night_hd.jpg?v=${v}`),
      loadImage(`/space/earth_clouds_hd.jpg?v=${v}`),
      loadImage(`/space/moon_hd.jpg?v=${v}`),
    ])
      .then(([spaceImg, dayImg, nightImg, cloudImg, moonImg]) => {
        if (!gl) return;
        textures.space = createPotTextureFromImage(spaceImg, 2048, 1024);
        textures.day = createPotTextureFromImage(dayImg, 2048, 1024);
        textures.night = createPotTextureFromImage(nightImg, 2048, 1024);
        textures.clouds = createPotTextureFromImage(cloudImg, 2048, 1024);
        textures.moon = createPotTextureFromImage(moonImg, 1024, 512);
        texturesLoaded = true;
        texturesLoading = false;
      })
      .catch((err) => {
        console.error("[SpaceBG] Texture load error:", err);
        texturesLoading = false;
      });
  }

  function initWebGL() {
    if (gl) return true;
    glCanvas = document.getElementById("dynamicSpaceCanvas");
    fxCanvas = document.getElementById("dynamicSpaceFxCanvas");
    if (!glCanvas || !fxCanvas) return false;

    fxCtx = fxCanvas.getContext("2d");
    gl =
      glCanvas.getContext("webgl", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "high-performance" }) ||
      glCanvas.getContext("experimental-webgl", { alpha: false, antialias: false });
    if (!gl) {
      console.warn("[SpaceBG] WebGL unavailable.");
      return false;
    }

    const vs = compileShader(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return false;

    program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error("[SpaceBG] Program link error:", gl.getProgramInfoLog(program));
      return false;
    }

    const quadBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    gl.useProgram(program);
    uniforms = {
      uRes: gl.getUniformLocation(program, "uRes"),
      uTime: gl.getUniformLocation(program, "uTime"),
      uEarthLon: gl.getUniformLocation(program, "uEarthLon"),
      uCloudLon: gl.getUniformLocation(program, "uCloudLon"),
      uMoonLon: gl.getUniformLocation(program, "uMoonLon"),
      uEarthGeom: gl.getUniformLocation(program, "uEarthGeom"),
      uMoonGeom: gl.getUniformLocation(program, "uMoonGeom"),
      uMeteorMode: gl.getUniformLocation(program, "uMeteorMode"),
      uTexReady: gl.getUniformLocation(program, "uTexReady"),
      uSpaceTex: gl.getUniformLocation(program, "uSpaceTex"),
      uEarthDayTex: gl.getUniformLocation(program, "uEarthDayTex"),
      uEarthNightTex: gl.getUniformLocation(program, "uEarthNightTex"),
      uEarthCloudTex: gl.getUniformLocation(program, "uEarthCloudTex"),
      uMoonTex: gl.getUniformLocation(program, "uMoonTex"),
    };

    window.addEventListener("resize", handleResize);
    handleResize();
    loadAllTextures();
    return true;
  }

  // --- Crisp Native-DPR Shooting Stars, Photorealistic Meteors & Subtle Shimmer Stars ---
  function rebuildGlintStars() {
    glintStars = [];
    const count = 48;
    for (let i = 0; i < count; i++) {
      glintStars.push({
        x: Math.random() * vw,
        y: Math.random() * vh,
        r: 0.7 + Math.random() * 0.9,
        speed: 1.0 + Math.random() * 2.4,
        phase: Math.random() * Math.PI * 2,
        warm: Math.random() < 0.25,
        cross: i < 10,
      });
    }
  }

  function spawnShootingStar() {
    const fromRight = Math.random() < 0.36;
    const x = fromRight
      ? vw * (0.48 + Math.random() * 0.48)
      : vw * (0.04 + Math.random() * 0.72);
    const y = vh * (0.04 + Math.random() * 0.48);
    const angle = fromRight
      ? Math.PI * (0.65 + Math.random() * 0.16)
      : Math.PI * (0.14 + Math.random() * 0.18);
    const speed = 880 + Math.random() * 620;
    const len = 90 + Math.random() * 145;

    shootingStars.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      len,
      age: 0,
      life: 0.46 + Math.random() * 0.42,
      width: 0.85 + Math.random() * 0.65,
      cyan: Math.random() < 0.6,
    });
  }

  function spawnMeteor() {
    const fromRight = Math.random() < 0.40;
    const x = fromRight
      ? vw * (0.56 + Math.random() * 0.40)
      : vw * (0.05 + Math.random() * 0.62);
    const y = vh * (0.03 + Math.random() * 0.36);
    const angle = fromRight
      ? Math.PI * (0.67 + Math.random() * 0.14)
      : Math.PI * (0.16 + Math.random() * 0.16);
    const speed = 420 + Math.random() * 280;
    const paletteRoll = Math.random();
    // Realistic atmospheric entry colors: ice-cyan, warm amber-gold, or magnesium emerald-white
    const palette = paletteRoll < 0.45 ? "cyan" : paletteRoll < 0.82 ? "amber" : "emerald";

    meteors.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      len: 140 + Math.random() * 120,
      size: 2.0 + Math.random() * 1.15,
      age: 0,
      life: 1.15 + Math.random() * 0.85,
      palette,
      sparkAcc: 0,
    });
  }

  function renderFxOverlay(dt) {
    if (!fxCtx) return;
    fxCtx.clearRect(0, 0, vw, vh);
    fxCtx.save();
    fxCtx.globalCompositeOperation = "lighter";

    // 1. Subtle crisp starlight glints over the Milky Way
    for (let i = 0; i < glintStars.length; i++) {
      const s = glintStars[i];
      const tw = 0.5 + 0.5 * Math.sin(elapsed * s.speed + s.phase);
      const peak = Math.pow(tw, 3.0);
      if (peak < 0.15) continue;
      const a = peak * 0.65;
      fxCtx.fillStyle = s.warm
        ? `rgba(254, 240, 199, ${a.toFixed(3)})`
        : `rgba(219, 238, 255, ${a.toFixed(3)})`;
      fxCtx.beginPath();
      fxCtx.arc(s.x, s.y, s.r * (0.7 + peak * 0.4), 0, Math.PI * 2);
      fxCtx.fill();

      if (s.cross && peak > 0.55) {
        const arm = 4.5 + peak * 4.5;
        fxCtx.strokeStyle = `rgba(219, 238, 255, ${(a * 0.42).toFixed(3)})`;
        fxCtx.lineWidth = 0.65;
        fxCtx.beginPath();
        fxCtx.moveTo(s.x - arm, s.y);
        fxCtx.lineTo(s.x + arm, s.y);
        fxCtx.moveTo(s.x, s.y - arm);
        fxCtx.lineTo(s.x, s.y + arm);
        fxCtx.stroke();
      }
    }

    // 2. Needle-sharp shooting stars (yıldız kayması)
    nextStarTimer -= dt;
    if (nextStarTimer <= 0) {
      spawnShootingStar();
      nextStarTimer =
        mode === "bg-live-meteors"
          ? 0.42 + Math.random() * 0.72
          : 0.90 + Math.random() * 1.45;
    }

    fxCtx.lineCap = "round";
    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const st = shootingStars[i];
      st.age += dt;
      st.x += st.vx * dt;
      st.y += st.vy * dt;
      const p = st.age / st.life;
      if (p >= 1) {
        shootingStars.splice(i, 1);
        continue;
      }
      const fade = p < 0.15 ? p / 0.15 : Math.pow(1 - (p - 0.15) / 0.85, 1.4);
      const spd = Math.hypot(st.vx, st.vy);
      const dx = (st.vx / spd) * st.len;
      const dy = (st.vy / spd) * st.len;

      const grad = fxCtx.createLinearGradient(st.x, st.y, st.x - dx, st.y - dy);
      grad.addColorStop(0, `rgba(255, 255, 255, ${(0.96 * fade).toFixed(3)})`);
      grad.addColorStop(
        0.22,
        st.cyan
          ? `rgba(147, 219, 255, ${(0.62 * fade).toFixed(3)})`
          : `rgba(226, 232, 240, ${(0.55 * fade).toFixed(3)})`
      );
      grad.addColorStop(1, "rgba(56, 189, 248, 0)");

      fxCtx.strokeStyle = grad;
      fxCtx.lineWidth = st.width;
      fxCtx.beginPath();
      fxCtx.moveTo(st.x, st.y);
      fxCtx.lineTo(st.x - dx, st.y - dy);
      fxCtx.stroke();

      // Tiny diamond head glow
      const hR = st.width * 3.8;
      const hg = fxCtx.createRadialGradient(st.x, st.y, 0, st.x, st.y, hR);
      hg.addColorStop(0, `rgba(255, 255, 255, ${(0.95 * fade).toFixed(3)})`);
      hg.addColorStop(0.4, `rgba(186, 230, 253, ${(0.35 * fade).toFixed(3)})`);
      hg.addColorStop(1, "rgba(0,0,0,0)");
      fxCtx.fillStyle = hg;
      fxCtx.beginPath();
      fxCtx.arc(st.x, st.y, hR, 0, Math.PI * 2);
      fxCtx.fill();
    }

    // 3. Photorealistic glowing meteors (fireballs) + micro-ember dust wake
    nextMeteorTimer -= dt;
    if (nextMeteorTimer <= 0) {
      spawnMeteor();
      nextMeteorTimer =
        mode === "bg-live-meteors"
          ? 1.35 + Math.random() * 1.5
          : 2.6 + Math.random() * 2.5;
    }

    for (let i = meteors.length - 1; i >= 0; i--) {
      const m = meteors[i];
      m.age += dt;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      const p = m.age / m.life;
      if (p >= 1 || m.x < -280 || m.x > vw + 280 || m.y > vh + 280) {
        meteors.splice(i, 1);
        continue;
      }
      const fade = p < 0.14 ? p / 0.14 : Math.pow(1 - (p - 0.14) / 0.86, 1.35);
      const spd = Math.hypot(m.vx, m.vy);
      const ux = m.vx / spd;
      const uy = m.vy / spd;
      const tx = m.x - ux * m.len;
      const ty = m.y - uy * m.len;

      // Shed crisp micro-sparks
      m.sparkAcc += dt * 46;
      while (m.sparkAcc >= 1) {
        m.sparkAcc -= 1;
        sparks.push({
          x: m.x - ux * (3 + Math.random() * 16) + (Math.random() - 0.5) * 2.8,
          y: m.y - uy * (3 + Math.random() * 16) + (Math.random() - 0.5) * 2.8,
          vx: m.vx * 0.12 + (Math.random() - 0.5) * 26,
          vy: m.vy * 0.12 + (Math.random() - 0.5) * 26,
          r: 0.65 + Math.random() * 0.95,
          age: 0,
          life: 0.30 + Math.random() * 0.42,
          palette: m.palette,
        });
      }

      // Outer plasma wake
      const outerGrad = fxCtx.createLinearGradient(m.x, m.y, tx, ty);
      if (m.palette === "cyan") {
        outerGrad.addColorStop(0, `rgba(219, 244, 255, ${(0.56 * fade).toFixed(3)})`);
        outerGrad.addColorStop(0.32, `rgba(56, 189, 248, ${(0.34 * fade).toFixed(3)})`);
        outerGrad.addColorStop(0.75, `rgba(99, 102, 241, ${(0.10 * fade).toFixed(3)})`);
        outerGrad.addColorStop(1, "rgba(99, 102, 241, 0)");
      } else if (m.palette === "emerald") {
        outerGrad.addColorStop(0, `rgba(209, 250, 229, ${(0.56 * fade).toFixed(3)})`);
        outerGrad.addColorStop(0.32, `rgba(52, 211, 153, ${(0.34 * fade).toFixed(3)})`);
        outerGrad.addColorStop(0.75, `rgba(14, 165, 233, ${(0.10 * fade).toFixed(3)})`);
        outerGrad.addColorStop(1, "rgba(14, 165, 233, 0)");
      } else {
        outerGrad.addColorStop(0, `rgba(254, 243, 199, ${(0.60 * fade).toFixed(3)})`);
        outerGrad.addColorStop(0.30, `rgba(251, 146, 60, ${(0.38 * fade).toFixed(3)})`);
        outerGrad.addColorStop(0.74, `rgba(220, 38, 38, ${(0.11 * fade).toFixed(3)})`);
        outerGrad.addColorStop(1, "rgba(220, 38, 38, 0)");
      }
      fxCtx.strokeStyle = outerGrad;
      fxCtx.lineWidth = m.size * 2.15;
      fxCtx.beginPath();
      fxCtx.moveTo(m.x, m.y);
      fxCtx.lineTo(tx, ty);
      fxCtx.stroke();

      // Razor-sharp incandescent plasma core streak
      const coreGrad = fxCtx.createLinearGradient(
        m.x,
        m.y,
        m.x - ux * m.len * 0.56,
        m.y - uy * m.len * 0.56
      );
      coreGrad.addColorStop(0, `rgba(255, 255, 255, ${(0.98 * fade).toFixed(3)})`);
      coreGrad.addColorStop(0.45, `rgba(224, 242, 254, ${(0.58 * fade).toFixed(3)})`);
      coreGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
      fxCtx.strokeStyle = coreGrad;
      fxCtx.lineWidth = m.size * 0.65;
      fxCtx.beginPath();
      fxCtx.moveTo(m.x, m.y);
      fxCtx.lineTo(m.x - ux * m.len * 0.56, m.y - uy * m.len * 0.56);
      fxCtx.stroke();

      // Tight photographic bloom around blazing head
      const hRad = m.size * 5.6;
      const headGlow = fxCtx.createRadialGradient(m.x, m.y, 0, m.x, m.y, hRad);
      headGlow.addColorStop(0, `rgba(255, 255, 255, ${(0.98 * fade).toFixed(3)})`);
      headGlow.addColorStop(
        0.24,
        m.palette === "amber"
          ? `rgba(253, 186, 116, ${(0.72 * fade).toFixed(3)})`
          : m.palette === "emerald"
            ? `rgba(110, 231, 183, ${(0.68 * fade).toFixed(3)})`
            : `rgba(125, 211, 252, ${(0.70 * fade).toFixed(3)})`
      );
      headGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
      fxCtx.fillStyle = headGlow;
      fxCtx.beginPath();
      fxCtx.arc(m.x, m.y, hRad, 0, Math.PI * 2);
      fxCtx.fill();
    }

    // 4. Crisp cooling micro-sparks
    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i];
      sp.age += dt;
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      const p = sp.age / sp.life;
      if (p >= 1) {
        sparks.splice(i, 1);
        continue;
      }
      const a = (1 - p) * 0.85;
      fxCtx.fillStyle =
        sp.palette === "amber"
          ? `rgba(253, 186, 116, ${a.toFixed(3)})`
          : sp.palette === "emerald"
            ? `rgba(167, 243, 208, ${a.toFixed(3)})`
            : `rgba(186, 230, 253, ${a.toFixed(3)})`;
      fxCtx.beginPath();
      fxCtx.arc(sp.x, sp.y, sp.r * (1 - p * 0.55), 0, Math.PI * 2);
      fxCtx.fill();
    }

    fxCtx.restore();
  }

  function renderWebGLFrame() {
    if (!gl || !program) return;
    const w = glCanvas.width;
    const h = glCanvas.height;
    gl.viewport(0, 0, w, h);
    gl.useProgram(program);

    const navW = vw > 920 ? 64 : 0;
    const panelW = smoothPanelW;
    const stageLeft = navW;
    const stageW = Math.max(320, vw - navW - panelW);

    // Grand full-screen Earth framing so the entire rotating Full-HD Earth shines vividly
    // across the full monitor — through the transparent board, crystal left rail, AND crystal right panel!
    let ex, ey, er;
    if (mode === "bg-live-meteors") {
      er = Math.min(vh * 0.76, vw * 0.56, 700) * dpr;
      ex = (vw * 0.44) * dpr;
      ey = (vh * -0.06) * dpr; // sweeping grand orbital horizon across the entire bottom of screen
    } else {
      er = Math.min(vh * 0.47, vw * 0.36, 460) * dpr;
      ex = (vw * 0.46 - smoothPanelW * 0.08) * dpr;
      ey = (vh * 0.49) * dpr; // grand full-screen rotating 3D Earth spanning behind board & panels!
    }

    // Photorealistic 3D cratered Moon gracefully orbiting upper-right corner of the cosmos
    const mOrbit = elapsed * 0.032;
    const mx = (vw * 0.86 + Math.cos(mOrbit) * 16) * dpr;
    const my = (vh * 0.84 - Math.sin(mOrbit) * 9) * dpr;
    const mr = Math.max(26, Math.min(44, vh * 0.044)) * dpr;

    gl.uniform2f(uniforms.uRes, w, h);
    gl.uniform1f(uniforms.uTime, elapsed);
    gl.uniform1f(uniforms.uEarthLon, earthLon);
    gl.uniform1f(uniforms.uCloudLon, cloudLon);
    gl.uniform1f(uniforms.uMoonLon, moonLon);
    gl.uniform3f(uniforms.uEarthGeom, ex, ey, er);
    gl.uniform3f(uniforms.uMoonGeom, mx, my, mr);
    gl.uniform1f(uniforms.uMeteorMode, mode === "bg-live-meteors" ? 1.0 : 0.0);
    gl.uniform1f(uniforms.uTexReady, texturesLoaded ? 1.0 : 0.0);

    if (texturesLoaded) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, textures.space);
      gl.uniform1i(uniforms.uSpaceTex, 0);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, textures.day);
      gl.uniform1i(uniforms.uEarthDayTex, 1);

      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, textures.night);
      gl.uniform1i(uniforms.uEarthNightTex, 2);

      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, textures.clouds);
      gl.uniform1i(uniforms.uEarthCloudTex, 3);

      gl.activeTexture(gl.TEXTURE4);
      gl.bindTexture(gl.TEXTURE_2D, textures.moon);
      gl.uniform1i(uniforms.uMoonTex, 4);
    }

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  function ensureFxCanvas() {
    if (!fxCanvas) {
      fxCanvas = document.getElementById("dynamicSpaceFxCanvas");
    }
    if (!fxCanvas) return false;
    if (!fxCtx) {
      fxCtx = fxCanvas.getContext("2d", { alpha: true });
      window.addEventListener("resize", handleResize);
    }
    if (!vw || !vh) handleResize();
    return !!fxCtx;
  }

  function rebuildAtmosPools() {
    const w = vw || window.innerWidth || 1440;
    const h = vh || window.innerHeight || 900;

    // 1. Live Rain (streaks + window droplets + soft neon bokeh)
    rainStreaks = [];
    for (let i = 0; i < 135; i++) {
      const depth = Math.random();
      rainStreaks.push({
        x: Math.random() * (w + 220) - 110,
        y: Math.random() * h,
        len: 16 + depth * 36,
        vy: 520 + depth * 640,
        vx: -85 - depth * 65,
        alpha: 0.09 + depth * 0.24,
        width: 0.65 + depth * 0.9,
        tint: Math.random() < 0.32 ? "amber" : Math.random() < 0.65 ? "cyan" : "white",
      });
    }
    glassDrops = [];
    for (let i = 0; i < 28; i++) {
      glassDrops.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 2.2 + Math.random() * 4.2,
        vy: 14 + Math.random() * 46,
        pauseT: Math.random() * 2.5,
        wobble: Math.random() * Math.PI * 2,
        trailLen: 24 + Math.random() * 68,
      });
    }
    rainBokeh = [];
    for (let i = 0; i < 16; i++) {
      rainBokeh.push({
        x: Math.random() * w,
        y: h * (0.18 + Math.random() * 0.72),
        r: 18 + Math.random() * 52,
        phase: Math.random() * Math.PI * 2,
        speed: 0.6 + Math.random() * 1.1,
        hue: Math.random() < 0.55 ? "amber" : "cyan",
      });
    }

    // 2. Live Aurora stars
    auroraStars = [];
    for (let i = 0; i < 85; i++) {
      auroraStars.push({
        x: Math.random() * w,
        y: Math.random() * h * 0.62,
        r: 0.6 + Math.random() * 1.35,
        phase: Math.random() * Math.PI * 2,
        speed: 1.0 + Math.random() * 2.4,
      });
    }

    // 3. Live Sakura petals + Floating Lanterns + Fireflies
    sakuraPetals = [];
    for (let i = 0; i < 62; i++) {
      const z = Math.random();
      sakuraPetals.push({
        x: Math.random() * (w + 160) - 80,
        y: Math.random() * h,
        size: 4.5 + z * 7.5,
        vx: 16 + z * 34,
        vy: 20 + z * 38,
        rot: Math.random() * Math.PI * 2,
        rotSpd: (Math.random() - 0.5) * 2.4,
        flip: Math.random() * Math.PI * 2,
        flipSpd: 1.6 + Math.random() * 2.6,
        swayPh: Math.random() * Math.PI * 2,
        alpha: 0.48 + z * 0.46,
      });
    }
    skyLanterns = [];
    for (let i = 0; i < 15; i++) {
      const z = Math.random();
      skyLanterns.push({
        x: w * (0.04 + Math.random() * 0.92),
        y: Math.random() * h,
        w: 9 + z * 13,
        h: 13 + z * 17,
        vy: -(11 + z * 18),
        swayPh: Math.random() * Math.PI * 2,
        swayAmp: 10 + z * 18,
        flickerPh: Math.random() * Math.PI * 2,
        alpha: 0.45 + z * 0.5,
      });
    }
    fireflies = [];
    for (let i = 0; i < 34; i++) {
      fireflies.push({
        x: Math.random() * w,
        y: h * (0.35 + Math.random() * 0.62),
        vx: (Math.random() - 0.5) * 18,
        vy: (Math.random() - 0.5) * 12,
        r: 1.2 + Math.random() * 2.1,
        phase: Math.random() * Math.PI * 2,
        speed: 1.4 + Math.random() * 2.4,
      });
    }

    // 4. Live Snow (3-layer parallax 3D snowfall)
    snowFlakes = [];
    for (let i = 0; i < 155; i++) {
      const layer = i < 75 ? 0 : i < 135 ? 1 : 2; // 0=far, 1=mid, 2=foreground bokeh
      const r = layer === 0 ? 1.0 + Math.random() * 1.4 : layer === 1 ? 2.0 + Math.random() * 2.4 : 4.6 + Math.random() * 5.2;
      snowFlakes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r,
        layer,
        vy: layer === 0 ? 24 + Math.random() * 22 : layer === 1 ? 48 + Math.random() * 38 : 74 + Math.random() * 44,
        vx: (layer === 0 ? 6 : layer === 1 ? 14 : 22) * (Math.random() * 0.7 + 0.5),
        swayPh: Math.random() * Math.PI * 2,
        swayAmp: layer === 0 ? 8 : layer === 1 ? 22 : 34,
        alpha: layer === 0 ? 0.36 + Math.random() * 0.3 : layer === 1 ? 0.55 + Math.random() * 0.35 : 0.20 + Math.random() * 0.22,
      });
    }
  }

  function renderRainOverlay(dt) {
    fxCtx.clearRect(0, 0, vw, vh);
    fxCtx.save();

    // 1. Softly pulsing wet night neon bokeh
    fxCtx.globalCompositeOperation = "lighter";
    for (const b of rainBokeh) {
      const pulse = 0.45 + 0.55 * Math.sin(elapsed * b.speed + b.phase);
      const a = 0.045 * pulse;
      const g = fxCtx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
      if (b.hue === "amber") {
        g.addColorStop(0, `rgba(251, 191, 36, ${a.toFixed(3)})`);
        g.addColorStop(1, "rgba(251, 146, 60, 0)");
      } else {
        g.addColorStop(0, `rgba(56, 189, 248, ${a.toFixed(3)})`);
        g.addColorStop(1, "rgba(14, 165, 233, 0)");
      }
      fxCtx.fillStyle = g;
      fxCtx.beginPath();
      fxCtx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      fxCtx.fill();
    }
    fxCtx.globalCompositeOperation = "source-over";

    // 2. Angled falling rain streaks
    fxCtx.lineCap = "round";
    for (const r of rainStreaks) {
      r.x += r.vx * dt;
      r.y += r.vy * dt;
      if (r.y > vh + 60 || r.x < -120) {
        r.y = -40 - Math.random() * 140;
        r.x = Math.random() * (vw + 260) - 60;
      }
      const dx = (r.vx / r.vy) * r.len;
      const grad = fxCtx.createLinearGradient(r.x, r.y, r.x - dx, r.y - r.len);
      const rgb = r.tint === "amber" ? "254, 215, 170" : r.tint === "cyan" ? "186, 230, 253" : "226, 232, 240";
      grad.addColorStop(0, `rgba(${rgb}, ${r.alpha.toFixed(3)})`);
      grad.addColorStop(1, `rgba(${rgb}, 0)`);
      fxCtx.strokeStyle = grad;
      fxCtx.lineWidth = r.width;
      fxCtx.beginPath();
      fxCtx.moveTo(r.x, r.y);
      fxCtx.lineTo(r.x - dx, r.y - r.len);
      fxCtx.stroke();
    }

    // 3. Realistic glass window raindrops trickling with refracted specular highlight
    for (const d of glassDrops) {
      d.pauseT -= dt;
      if (d.pauseT <= 0) {
        d.y += d.vy * dt;
        d.x += Math.sin(elapsed * 2.2 + d.wobble) * 5.5 * dt;
        if (Math.random() < dt * 0.45) {
          d.pauseT = 0.25 + Math.random() * 0.85;
        }
      }
      if (d.y > vh + 30) {
        d.y = -20 - Math.random() * 120;
        d.x = Math.random() * vw;
      }
      // Subtle wet streak behind drop
      const tg = fxCtx.createLinearGradient(d.x, d.y, d.x, d.y - d.trailLen);
      tg.addColorStop(0, "rgba(210, 236, 255, 0.20)");
      tg.addColorStop(1, "rgba(210, 236, 255, 0)");
      fxCtx.strokeStyle = tg;
      fxCtx.lineWidth = Math.max(1, d.r * 0.48);
      fxCtx.beginPath();
      fxCtx.moveTo(d.x, d.y - d.r * 0.5);
      fxCtx.lineTo(d.x, d.y - d.trailLen);
      fxCtx.stroke();

      // Drop body + glass refraction crescent
      const dg = fxCtx.createRadialGradient(d.x - d.r * 0.25, d.y - d.r * 0.28, d.r * 0.1, d.x, d.y, d.r * 1.15);
      dg.addColorStop(0, "rgba(255, 255, 255, 0.72)");
      dg.addColorStop(0.45, "rgba(186, 230, 253, 0.22)");
      dg.addColorStop(0.85, "rgba(15, 23, 42, 0.26)");
      dg.addColorStop(1, "rgba(255, 255, 255, 0)");
      fxCtx.fillStyle = dg;
      fxCtx.beginPath();
      fxCtx.ellipse(d.x, d.y, d.r * 0.86, d.r * 1.15, 0, 0, Math.PI * 2);
      fxCtx.fill();
    }

    fxCtx.restore();
  }

  function renderAuroraOverlay(dt) {
    fxCtx.clearRect(0, 0, vw, vh);
    fxCtx.save();

    // 1. Twinkling polar night stars
    for (const s of auroraStars) {
      const tw = 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(elapsed * s.speed + s.phase));
      fxCtx.fillStyle = `rgba(226, 242, 255, ${(0.58 * tw).toFixed(3)})`;
      fxCtx.beginPath();
      fxCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      fxCtx.fill();
    }

    // 2. Smoothly rippling silk Aurora Borealis curtains (3 overlapping harmonic ribbons)
    fxCtx.globalCompositeOperation = "lighter";
    const ribbons = [
      { baseY: vh * 0.25, amp: vh * 0.065, freq: 0.0024, speed: 0.36, h: vh * 0.26, c1: "34, 211, 238", c2: "16, 185, 129", c3: "139, 92, 246", alpha: 0.20 },
      { baseY: vh * 0.19, amp: vh * 0.052, freq: 0.0031, speed: -0.28, h: vh * 0.22, c1: "52, 211, 153", c2: "56, 189, 248", c3: "168, 85, 247", alpha: 0.16 },
      { baseY: vh * 0.31, amp: vh * 0.045, freq: 0.0018, speed: 0.22, h: vh * 0.19, c1: "16, 185, 129", c2: "45, 212, 191", c3: "56, 189, 248", alpha: 0.14 },
    ];
    const stepX = Math.max(18, Math.floor(vw / 78));
    for (const rb of ribbons) {
      for (let x = -stepX; x <= vw + stepX; x += stepX) {
        const wave =
          Math.sin(x * rb.freq + elapsed * rb.speed) * rb.amp +
          Math.cos(x * rb.freq * 1.9 - elapsed * rb.speed * 0.72) * (rb.amp * 0.45);
        const yBot = rb.baseY + wave;
        const beamH = rb.h * (0.72 + 0.36 * Math.sin(x * 0.006 + elapsed * 0.8));
        const shimmer = 0.55 + 0.45 * Math.sin(x * 0.011 - elapsed * 1.35 + rb.baseY);
        const a = rb.alpha * shimmer;
        const g = fxCtx.createLinearGradient(x, yBot, x, yBot - beamH);
        g.addColorStop(0, `rgba(${rb.c1}, 0)`);
        g.addColorStop(0.16, `rgba(${rb.c2}, ${a.toFixed(3)})`);
        g.addColorStop(0.54, `rgba(${rb.c1}, ${(a * 0.65).toFixed(3)})`);
        g.addColorStop(0.84, `rgba(${rb.c3}, ${(a * 0.36).toFixed(3)})`);
        g.addColorStop(1, `rgba(${rb.c3}, 0)`);
        fxCtx.fillStyle = g;
        fxCtx.fillRect(x, yBot - beamH, stepX + 3, beamH);
      }
    }

    // 3. Soft shimmering aurora reflection in lower fjord water
    const waterY = vh * 0.76;
    const wg = fxCtx.createLinearGradient(0, waterY, 0, vh);
    const wPulse = 0.065 + 0.03 * Math.sin(elapsed * 0.7);
    wg.addColorStop(0, "rgba(16, 185, 129, 0)");
    wg.addColorStop(0.45, `rgba(45, 212, 191, ${wPulse.toFixed(3)})`);
    wg.addColorStop(1, `rgba(56, 189, 248, ${(wPulse * 0.55).toFixed(3)})`);
    fxCtx.fillStyle = wg;
    fxCtx.fillRect(0, waterY, vw, vh - waterY);

    fxCtx.restore();
  }

  function renderSakuraOverlay(dt) {
    fxCtx.clearRect(0, 0, vw, vh);
    fxCtx.save();

    // 1. Gently rising warm Japanese glowing paper lanterns
    for (const l of skyLanterns) {
      l.y += l.vy * dt;
      const lx = l.x + Math.sin(elapsed * 0.55 + l.swayPh) * l.swayAmp;
      if (l.y < -60) {
        l.y = vh + 40 + Math.random() * 80;
        l.x = vw * (0.04 + Math.random() * 0.92);
      }
      const flick = 0.84 + 0.16 * Math.sin(elapsed * 4.5 + l.flickerPh);
      // Warm atmospheric lantern halo
      const halo = fxCtx.createRadialGradient(lx, l.y, 0, lx, l.y, l.h * 2.4);
      halo.addColorStop(0, `rgba(253, 186, 116, ${(0.34 * l.alpha * flick).toFixed(3)})`);
      halo.addColorStop(0.45, `rgba(249, 115, 22, ${(0.14 * l.alpha * flick).toFixed(3)})`);
      halo.addColorStop(1, "rgba(249, 115, 22, 0)");
      fxCtx.fillStyle = halo;
      fxCtx.beginPath();
      fxCtx.arc(lx, l.y, l.h * 2.4, 0, Math.PI * 2);
      fxCtx.fill();

      // Paper lantern silhouette
      const lg = fxCtx.createLinearGradient(lx, l.y - l.h * 0.5, lx, l.y + l.h * 0.5);
      lg.addColorStop(0, `rgba(251, 146, 60, ${(0.72 * l.alpha).toFixed(3)})`);
      lg.addColorStop(0.65, `rgba(254, 215, 170, ${(0.92 * l.alpha * flick).toFixed(3)})`);
      lg.addColorStop(1, `rgba(255, 251, 235, ${(0.95 * l.alpha * flick).toFixed(3)})`);
      fxCtx.fillStyle = lg;
      fxCtx.beginPath();
      fxCtx.roundRect(lx - l.w * 0.5, l.y - l.h * 0.5, l.w, l.h, l.w * 0.32);
      fxCtx.fill();
    }

    // 2. Twinkling golden fireflies near lower canal
    fxCtx.globalCompositeOperation = "lighter";
    for (const f of fireflies) {
      f.x += (f.vx + Math.sin(elapsed * 0.9 + f.phase) * 9) * dt;
      f.y += (f.vy + Math.cos(elapsed * 1.1 + f.phase) * 6) * dt;
      if (f.x < -20) f.x = vw + 20;
      if (f.x > vw + 20) f.x = -20;
      if (f.y < vh * 0.25) f.y = vh * 0.95;
      if (f.y > vh + 20) f.y = vh * 0.45;
      const glow = Math.pow(0.5 + 0.5 * Math.sin(elapsed * f.speed + f.phase), 2);
      const rad = f.r * (3.0 + glow * 2.5);
      const fg = fxCtx.createRadialGradient(f.x, f.y, 0, f.x, f.y, rad);
      fg.addColorStop(0, `rgba(254, 240, 138, ${(0.88 * glow).toFixed(3)})`);
      fg.addColorStop(0.45, `rgba(251, 191, 36, ${(0.36 * glow).toFixed(3)})`);
      fg.addColorStop(1, "rgba(251, 191, 36, 0)");
      fxCtx.fillStyle = fg;
      fxCtx.beginPath();
      fxCtx.arc(f.x, f.y, rad, 0, Math.PI * 2);
      fxCtx.fill();
    }
    fxCtx.globalCompositeOperation = "source-over";

    // 3. 3D-tumbling cherry blossom petals drifting across wind currents
    for (const p of sakuraPetals) {
      p.x += (p.vx + Math.sin(elapsed * 0.7 + p.swayPh) * 18) * dt;
      p.y += p.vy * dt;
      p.rot += p.rotSpd * dt;
      p.flip += p.flipSpd * dt;
      if (p.y > vh + 30 || p.x > vw + 50) {
        p.y = -20 - Math.random() * 90;
        p.x = Math.random() * (vw + 220) - 160;
      }
      const scaleY = 0.32 + 0.68 * Math.abs(Math.cos(p.flip));
      fxCtx.save();
      fxCtx.translate(p.x, p.y);
      fxCtx.rotate(p.rot);
      fxCtx.scale(1, scaleY);
      const pg = fxCtx.createLinearGradient(-p.size, 0, p.size, 0);
      pg.addColorStop(0, `rgba(255, 241, 245, ${p.alpha.toFixed(3)})`);
      pg.addColorStop(0.55, `rgba(251, 182, 206, ${p.alpha.toFixed(3)})`);
      pg.addColorStop(1, `rgba(244, 114, 182, ${(p.alpha * 0.85).toFixed(3)})`);
      fxCtx.fillStyle = pg;
      fxCtx.beginPath();
      fxCtx.moveTo(0, -p.size * 0.55);
      fxCtx.bezierCurveTo(p.size * 0.85, -p.size * 0.9, p.size * 1.05, p.size * 0.35, 0, p.size * 0.75);
      fxCtx.bezierCurveTo(-p.size * 1.05, p.size * 0.35, -p.size * 0.85, -p.size * 0.9, 0, -p.size * 0.55);
      fxCtx.fill();
      fxCtx.restore();
    }

    fxCtx.restore();
  }

  function renderSnowOverlay(dt) {
    fxCtx.clearRect(0, 0, vw, vh);
    fxCtx.save();

    // Subtle warm fireplace/cabin ambient glow pulsing gently near lower horizon
    const hearthPulse = 0.055 + 0.022 * Math.sin(elapsed * 2.1) + 0.012 * Math.sin(elapsed * 5.3);
    const hg = fxCtx.createRadialGradient(vw * 0.52, vh * 0.84, 10, vw * 0.52, vh * 0.84, vh * 0.42);
    hg.addColorStop(0, `rgba(251, 146, 60, ${hearthPulse.toFixed(3)})`);
    hg.addColorStop(1, "rgba(251, 146, 60, 0)");
    fxCtx.fillStyle = hg;
    fxCtx.fillRect(0, vh * 0.4, vw, vh * 0.6);

    // 3-layer parallax 3D drifting snowflakes
    for (const f of snowFlakes) {
      f.y += f.vy * dt;
      f.x += (f.vx + Math.sin(elapsed * (0.65 + f.layer * 0.25) + f.swayPh) * f.swayAmp) * dt;
      if (f.y > vh + 24) {
        f.y = -20 - Math.random() * 40;
        f.x = Math.random() * (vw + 120) - 60;
      }
      if (f.x > vw + 30) f.x = -24;
      if (f.x < -30) f.x = vw + 24;

      if (f.layer === 2) {
        const sg = fxCtx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
        sg.addColorStop(0, `rgba(241, 248, 255, ${f.alpha.toFixed(3)})`);
        sg.addColorStop(0.55, `rgba(224, 242, 254, ${(f.alpha * 0.45).toFixed(3)})`);
        sg.addColorStop(1, "rgba(224, 242, 254, 0)");
        fxCtx.fillStyle = sg;
      } else {
        fxCtx.fillStyle = `rgba(240, 249, 255, ${f.alpha.toFixed(3)})`;
      }
      fxCtx.beginPath();
      fxCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      fxCtx.fill();
    }

    fxCtx.restore();
  }

  function stepFrame(ts) {
    if (!mode) {
      rafId = null;
      return;
    }
    rafId = requestAnimationFrame(stepFrame);
    if (document.hidden) {
      lastTs = ts;
      return;
    }

    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    elapsed += dt;

    if (LIVE_SPACE_MODES.has(mode)) {
      // Majestic, silky-smooth planetary rotation
      earthLon = (earthLon + dt * 0.058) % (Math.PI * 2);
      cloudLon = (cloudLon + dt * 0.014) % (Math.PI * 2);
      moonLon = (moonLon + dt * 0.012) % (Math.PI * 2);

      const collapsed = document.body.classList.contains("side-panel-collapsed");
      const targetPanelW = collapsed ? 0 : vw > 1120 ? 432 : vw > 920 ? 380 : 0;
      smoothPanelW += (targetPanelW - smoothPanelW) * Math.min(1, dt * 11);

      renderWebGLFrame();
      renderFxOverlay(dt);
    } else if (mode === "bg-live-rain") {
      renderRainOverlay(dt);
    } else if (mode === "bg-live-aurora") {
      renderAuroraOverlay(dt);
    } else if (mode === "bg-live-sakura") {
      renderSakuraOverlay(dt);
    } else if (mode === "bg-live-snow") {
      renderSnowOverlay(dt);
    }
  }

  function handleResize() {
    vw = window.innerWidth;
    vh = window.innerHeight;
    dpr = Math.min(2, window.devicePixelRatio || 1);

    if (glCanvas) {
      glCanvas.width = Math.floor(vw * dpr);
      glCanvas.height = Math.floor(vh * dpr);
    }
    if (fxCanvas) {
      fxCanvas.width = Math.floor(vw * dpr);
      fxCanvas.height = Math.floor(vh * dpr);
      if (fxCtx) fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    const collapsed = document.body.classList.contains("side-panel-collapsed");
    smoothPanelW = collapsed ? 0 : vw > 1120 ? 432 : vw > 920 ? 380 : 0;

    rebuildGlintStars();
    rebuildAtmosPools();
  }

  function setMode(nextMode) {
    const isSpace = LIVE_SPACE_MODES.has(nextMode);
    const isAtmos = LIVE_ATMOS_MODES.has(nextMode);

    if (!isSpace && !isAtmos) {
      mode = null;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (glCanvas) glCanvas.classList.add("hidden");
      if (fxCanvas) {
        fxCanvas.classList.add("hidden");
        if (fxCtx) fxCtx.clearRect(0, 0, vw, vh);
      }
      return;
    }

    const changed = mode !== nextMode;
    if (isSpace) {
      if (!initWebGL()) return;
      mode = nextMode;
      glCanvas.classList.remove("hidden");
      fxCanvas.classList.remove("hidden");
      loadAllTextures();
      if (changed) {
        shootingStars = [];
        meteors = [];
        sparks = [];
        nextStarTimer = 0.25;
        nextMeteorTimer = 0.65;
      }
    } else {
      if (!ensureFxCanvas()) return;
      mode = nextMode;
      if (glCanvas) glCanvas.classList.add("hidden");
      fxCanvas.classList.remove("hidden");
      if (changed || !rainStreaks.length) {
        rebuildAtmosPools();
      }
    }

    if (!rafId) {
      lastTs = 0;
      rafId = requestAnimationFrame(stepFrame);
    }
  }

  window.SpaceBackdrop = {
    setMode,
    getState: () => ({
      active: !!mode,
      mode,
      webgl: !!(gl && LIVE_SPACE_MODES.has(mode)),
      texturesLoaded,
      earthLon: Number(earthLon.toFixed(3)),
      resolution: fxCanvas ? `${fxCanvas.width}x${fxCanvas.height}` : "0x0",
    }),
  };
})();
