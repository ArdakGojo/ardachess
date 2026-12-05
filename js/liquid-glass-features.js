/* ============================================================================
   MasterChess — Liquid Glass Engine (True LAB.html SVG Refraction & Studio),
   Fixed Magnifying Dock, Authentic Tamerlane Chess (Timur Satrancı),
   Opening Explorer, Digital OTB Chess Clock, Daily Challenge & Vision Trainer
   ============================================================================ */
(function initMasterChessEnhancements(){
  const SVGNS = 'http://www.w3.org/2000/svg';
  const N = 1.5;

  // --------------------------------------------------------------------------
  // 1. LIQUID GLASS STATE & 6 DEDICATED LIQUID GLASS THEMES
  // --------------------------------------------------------------------------
  const LG_THEMES = [
    { id: 'aurora',   name: '🌌 Aurora',   bg: 'linear-gradient(135deg,#ff7a5c,#7b6cff)' },
    { id: 'arctic',   name: '❄️ Arctic',   bg: 'linear-gradient(135deg,#38bdf8,#1d4ed8)' },
    { id: 'sunset',   name: '🌅 Sunset',   bg: 'linear-gradient(135deg,#f43f5e,#fb923c)' },
    { id: 'emerald',  name: '🌿 Emerald',  bg: 'linear-gradient(135deg,#10b981,#0f766e)' },
    { id: 'sakura',   name: '🌸 Sakura',   bg: 'linear-gradient(135deg,#f472b6,#a855f7)' },
    { id: 'obsidian', name: '🖤 Obsidian', bg: 'linear-gradient(135deg,#475569,#0f172a)' }
  ];

  let lgConfig = {
    enabled: true,
    theme: 'aurora',
    refraction: 1.0,
    blur: 20,
    specular: 0.45,
    chroma: true
  };

  try {
    const saved = JSON.parse(localStorage.getItem('mcLiquidGlassCfg_v2') || 'null');
    if(saved) lgConfig = Object.assign(lgConfig, saved);
  } catch(e){}

  function saveLgConfig(){
    try { localStorage.setItem('mcLiquidGlassCfg_v2', JSON.stringify(lgConfig)); } catch(e){}
  }

  // Add Liquid Glass board theme to BOARD_THEMES
  if(typeof BOARD_THEMES !== 'undefined' && Array.isArray(BOARD_THEMES)){
    if(!BOARD_THEMES.some(t => t.id === 'liquid_glass')){
      BOARD_THEMES.unshift({
        id: 'liquid_glass',
        name: '🫧 Liquid Glass',
        light: '#dcebf9',
        dark: '#486c9c',
        border: '#1b2b4a'
      });
    }
  }

  // --------------------------------------------------------------------------
  // 2. TRUE LAB.html SVG REFRACTION FILTER (createElementNS — FIXED!)
  // --------------------------------------------------------------------------
  const ua = navigator.userAgent || '';
  const brands = (navigator.userAgentData && navigator.userAgentData.brands) || [];
  const isChromium = brands.some(b => /Chromium/i.test(b.brand)) || (/Chrome\//.test(ua) && !/Firefox|FxiOS|CriOS|EdgiOS/.test(ua));

  function squircle(t){ return Math.pow(Math.max(0, 1 - Math.pow(1 - t, 4)), 0.25); }
  function slopeOf(t){
    const d = 0.002, a = Math.max(0, t - d), b = Math.min(1, t + d);
    return (squircle(b) - squircle(a)) / (b - a);
  }

  function buildSquircleMap(w, h, r, B, T){
    r = Math.min(r, h / 2, w / 2);
    B = Math.min(B, Math.min(w, h) / 2);
    const out = [];
    let mx = 0;
    for(let i = 0; i < 128; i++){
      const t = i / 127, s = slopeOf(t) * T / B;
      const a1 = Math.atan(Math.abs(s)), a2 = Math.asin(Math.sin(a1) / N);
      const m = (s < 0 ? -1 : 1) * squircle(t) * T * Math.tan(a1 - a2);
      out.push(m);
      if(Math.abs(m) > mx) mx = Math.abs(m);
    }
    mx = mx || 1;
    const disp = new ImageData(w, h), spec = new ImageData(w, h);
    const hw = w / 2, hh = h / 2, rim = Math.max(2.5, B * 0.20);
    const ang = -60 * Math.PI / 180, lx = Math.cos(ang), ly = Math.sin(ang);
    for(let y = 0; y < h; y++){
      for(let x = 0; x < w; x++){
        const px = x + 0.5 - hw, py = y + 0.5 - hh;
        const qx = Math.abs(px) - (hw - r), qy = Math.abs(py) - (hh - r);
        const ox = Math.max(qx, 0), oy = Math.max(qy, 0), len = Math.hypot(ox, oy);
        const dist = -(len + Math.min(Math.max(qx, qy), 0) - r);
        let nx, ny;
        if(len > 0){ nx = ox / len * (px < 0 ? -1 : 1); ny = oy / len * (py < 0 ? -1 : 1); }
        else if(qx > qy){ nx = px < 0 ? -1 : 1; ny = 0; }
        else { nx = 0; ny = py < 0 ? -1 : 1; }
        const k = (y * w + x) * 4;
        let R = 128, G = 128;
        if(dist >= 0 && dist < B){
          const m = out[Math.min(127, Math.round(dist / B * 127))] / mx;
          R = 128 - nx * m * 127;
          G = 128 - ny * m * 127;
        }
        disp.data[k] = R; disp.data[k + 1] = G; disp.data[k + 2] = 128; disp.data[k + 3] = 255;
        let sVal = 0;
        if(dist >= 0 && dist < rim){
          sVal = (1 - dist / rim) * Math.pow(Math.abs(nx * lx + ny * ly), 0.9);
        }
        const mask = Math.max(0, Math.min(1, dist + 0.5));
        spec.data[k] = 255; spec.data[k + 1] = 255; spec.data[k + 2] = 255;
        spec.data[k + 3] = Math.round(Math.max(0, Math.min(1, sVal * mask)) * 235);
      }
    }
    const toURL = img => {
      const c = document.createElement('canvas');
      c.width = img.width; c.height = img.height;
      c.getContext('2d').putImageData(img, 0, 0);
      return c.toDataURL('image/png');
    };
    return { dispUrl: toURL(disp), specUrl: toURL(spec), mx };
  }

  function svgEl(tag, attrs, children){
    const el = document.createElementNS(SVGNS, tag);
    for(const k in attrs) el.setAttribute(k, String(attrs[k]));
    (children || []).forEach(c => el.appendChild(c));
    return el;
  }

  let dockFilterTimer = null;
  let lastDockW = 0, lastDockH = 0;

  function applyDockGlassFilter(force){
    const dock = document.getElementById('mcGlassDock');
    const lens = document.getElementById('mcDockLens');
    const host = document.getElementById('mc-glass-filters');
    if(!dock || !lens || !host) return;

    if(!lgConfig.enabled || !isChromium || lgConfig.refraction <= 0.02){
      lens.style.backdropFilter = '';
      lens.style.webkitBackdropFilter = '';
      return;
    }

    const rect = dock.getBoundingClientRect();
    const w = Math.round(rect.width);
    const h = Math.round(rect.height);
    // Never build filter while dock is hidden (width === 0 on Login)
    if(w < 160 || h < 36) return;
    if(!force && Math.abs(w - lastDockW) < 4 && Math.abs(h - lastDockH) < 4) return;
    lastDockW = w;
    lastDockH = h;

    lens.style.width = '100%';
    lens.style.height = '100%';
    lens.style.borderRadius = '26px';

    const old = document.getElementById('mc-dock-filter');
    if(old) old.remove();

    const maps = buildSquircleMap(w, h, 26, Math.min(26, Math.floor(h / 2) - 1), 78);
    const scale = Math.max(20, maps.mx * 2.8 * lgConfig.refraction);
    const f = svgEl('filter', {
      id: 'mc-dock-filter',
      x: '0', y: '0', width: w, height: h,
      filterUnits: 'userSpaceOnUse',
      'color-interpolation-filters': 'sRGB'
    });

    f.appendChild(svgEl('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: '0.35', result: 'soft' }));
    f.appendChild(svgEl('feImage', { href: maps.dispUrl, x: '0', y: '0', width: w, height: h, preserveAspectRatio: 'none', result: 'map' }));

    if(lgConfig.chroma){
      const ch = 0.18;
      const lane = (k, mult, matrix) => {
        f.appendChild(svgEl('feDisplacementMap', { in: 'soft', in2: 'map', scale: (scale * mult).toFixed(1), xChannelSelector: 'R', yChannelSelector: 'G', result: 'd' + k }));
        f.appendChild(svgEl('feColorMatrix', { in: 'd' + k, type: 'matrix', values: matrix, result: 'c' + k }));
      };
      lane('R', 1 + ch, '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0');
      lane('G', 1,      '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0');
      lane('B', 1 - ch, '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0');
      f.appendChild(svgEl('feBlend', { in: 'cR', in2: 'cG', mode: 'screen', result: 'cRG' }));
      f.appendChild(svgEl('feBlend', { in: 'cRG', in2: 'cB', mode: 'screen', result: 'bent' }));
    } else {
      f.appendChild(svgEl('feDisplacementMap', { in: 'soft', in2: 'map', scale: scale.toFixed(1), xChannelSelector: 'R', yChannelSelector: 'G', result: 'bent' }));
    }

    f.appendChild(svgEl('feColorMatrix', { in: 'bent', type: 'saturate', values: '1.5', result: 'base' }));
    f.appendChild(svgEl('feImage', { href: maps.specUrl, x: '0', y: '0', width: w, height: h, preserveAspectRatio: 'none', result: 'shine' }));
    f.appendChild(svgEl('feComponentTransfer', { in: 'shine', result: 'glow' }, [
      svgEl('feFuncA', { type: 'linear', slope: (lgConfig.specular * 2.1).toFixed(2) })
    ]));
    f.appendChild(svgEl('feBlend', { in: 'glow', in2: 'base', mode: 'screen' }));

    host.appendChild(f);
    lens.style.backdropFilter = 'url(#mc-dock-filter)';
    lens.style.webkitBackdropFilter = 'url(#mc-dock-filter)';
  }

  function scheduleDockGlassFilter(force){
    clearTimeout(dockFilterTimer);
    dockFilterTimer = setTimeout(() => applyDockGlassFilter(force), 90);
  }

  // Watch dock size changes so SVG refraction always matches live dock bounds cleanly
  if(typeof ResizeObserver !== 'undefined'){
    window.addEventListener('load', () => {
      const dock = document.getElementById('mcGlassDock');
      if(dock){
        const ro = new ResizeObserver(() => scheduleDockGlassFilter(false));
        ro.observe(dock);
      }
    });
  }

  function applyLiquidGlassVisuals(){
    document.body.classList.toggle('theme-liquid-glass', !!lgConfig.enabled);
    document.body.setAttribute('data-lg-theme', lgConfig.theme || 'aurora');
    document.documentElement.style.setProperty('--lg-blur', lgConfig.blur + 'px');
    document.documentElement.style.setProperty('--lg-spec', String(lgConfig.specular));

    const btn = document.getElementById('liquidGlassBtn');
    if(btn){
      const th = LG_THEMES.find(t => t.id === lgConfig.theme) || LG_THEMES[0];
      btn.textContent = lgConfig.enabled ? `🫧 Glass: ${th.name.split(' ')[1]}` : '🫧 Liquid Glass: OFF';
    }
    applyDockGlassFilter();
  }

  // --------------------------------------------------------------------------
  // 3. TRUE macOS LIQUID GLASS MAGNIFYING DOCK (DYNAMIC WIDTH/HEIGHT WAVE — ZERO OVERLAP!)
  // --------------------------------------------------------------------------
  function initGlassDock(){
    const dock = document.getElementById('mcGlassDock');
    const items = document.getElementById('mcDockItems');
    if(!dock || !items) return;
    const btns = Array.from(items.querySelectorAll('.mc-dock-btn'));
    const BASE = 42;
    const MAX_SIZE = 70; // 1.67x magnification on hovered icon!
    const INFLUENCE = 125; // Smooth wave across neighbors
    let rafId = null;

    function resetDock(){
      if(rafId){ cancelAnimationFrame(rafId); rafId = null; }
      btns.forEach(b => {
        b.style.width = BASE + 'px';
        b.style.height = BASE + 'px';
        b.style.fontSize = '20px';
        b.style.marginBottom = '0px';
        b.classList.remove('dock-mag-peak');
      });
    }

    function dockLayout(clientX){
      if(clientX === null){ resetDock(); return; }
      const dockRect = dock.getBoundingClientRect();
      const dockCenter = dockRect.left + dockRect.width / 2;
      const count = btns.length;
      const restSpan = count * BASE + (count - 1) * 10;
      const restLeft = dockCenter - restSpan / 2;

      btns.forEach((b, idx) => {
        // Compute distance from untransformed resting center -> zero feedback jitter!
        const restCx = restLeft + idx * (BASE + 10) + BASE / 2;
        const dist = Math.abs(clientX - restCx);
        const norm = Math.min(1, dist / INFLUENCE);
        // Smooth cosine bell curve (exact macOS dock falloff)
        const factor = (1 + Math.cos(norm * Math.PI)) * 0.5;
        const size = BASE + (MAX_SIZE - BASE) * factor;
        const fontSize = 20 + 13 * factor;
        const lift = 8 * factor;

        b.style.width = size.toFixed(1) + 'px';
        b.style.height = size.toFixed(1) + 'px';
        b.style.fontSize = fontSize.toFixed(1) + 'px';
        b.style.marginBottom = lift.toFixed(1) + 'px';
        b.classList.toggle('dock-mag-peak', factor > 0.72);
      });
    }

    dock.addEventListener('pointermove', e => {
      if(e.pointerType === 'touch') return;
      const x = e.clientX;
      if(rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        rafId = null;
        dockLayout(x);
      });
    });
    dock.addEventListener('pointerleave', resetDock);
    dock.addEventListener('pointercancel', resetDock);
    dock.addEventListener('click', () => setTimeout(resetDock, 40));
    window.addEventListener('blur', resetDock);
    window.addEventListener('resize', resetDock);
    resetDock();
    applyDockGlassFilter();
  }

  // --------------------------------------------------------------------------
  // 4. LIQUID GLASS STUDIO (6 THEMES + JELLY SWITCHES + GLASS SLIDERS)
  // --------------------------------------------------------------------------
  window.toggleLiquidGlass = function(){
    openLiquidGlassStudio();
  };

  window.openLiquidGlassStudio = function(){
    if(typeof openModal !== 'function') return;
    const isSnow = (typeof winterSnowEnabled !== 'undefined') ? !!winterSnowEnabled : true;
    const isZen = document.body.classList.contains('zen-focus-mode');

    const themeChips = LG_THEMES.map(t => `
      <button type="button" class="lg-theme-chip ${lgConfig.theme === t.id ? 'active' : ''}"
        style="background:${t.bg}" onclick="setLiquidGlassTheme('${t.id}')">${t.name}</button>
    `).join('');

    openModal(`
      <h2>🫧 Liquid Glass Studio</h2>
      <p style="font-size:12px;color:var(--muted);margin-bottom:10px">
        Customize real-time refractive glass, chromatic rainbow edges, and 6 glass color palettes.
      </p>

      <div style="text-align:left;font-size:11px;font-family:var(--f-mono);color:var(--muted);text-transform:uppercase;letter-spacing:1px">Liquid Glass Themes</div>
      <div class="lg-theme-grid">${themeChips}</div>

      <div class="lg-studio-row">
        <div class="lg-label"><b>🫧 Liquid Glass Theme</b><span>Refractive frosted surfaces & ambient orbs</span></div>
        <button type="button" class="lg-switch" role="switch" aria-checked="${lgConfig.enabled}" onclick="toggleLgSwitch('enabled', this)">
          <span class="lg-switch-thumb"></span>
        </button>
      </div>

      <div class="lg-studio-row">
        <div class="lg-label"><b>🌈 Chromatic Dispersion</b><span>Prismatic RGB edge bending on the dock lens</span></div>
        <button type="button" class="lg-switch" role="switch" aria-checked="${lgConfig.chroma}" onclick="toggleLgSwitch('chroma', this)">
          <span class="lg-switch-thumb"></span>
        </button>
      </div>

      <div class="lg-studio-row">
        <div class="lg-label"><b>❄️ Winter Snow & Wind</b><span>Atmospheric snowfall particles</span></div>
        <button type="button" class="lg-switch" role="switch" aria-checked="${isSnow}" onclick="toggleWinterSnow();this.setAttribute('aria-checked', String(typeof winterSnowEnabled!=='undefined'?winterSnowEnabled:false))">
          <span class="lg-switch-thumb"></span>
        </button>
      </div>

      <div class="lg-studio-row">
        <div class="lg-label"><b>🧘 Zen Focus Mode</b><span>Dim side panels during chess matches</span></div>
        <button type="button" class="lg-switch" role="switch" aria-checked="${isZen}" onclick="toggleZenMode();this.setAttribute('aria-checked', String(document.body.classList.contains('zen-focus-mode')))">
          <span class="lg-switch-thumb"></span>
        </button>
      </div>

      <div class="lg-slider-wrap">
        <div class="lg-slider-head"><span>Refraction Bend</span><b id="lgRefrOut">${lgConfig.refraction.toFixed(2)}x</b></div>
        <input class="lg-slider-input" type="range" min="0" max="2.0" step="0.05" value="${lgConfig.refraction}" oninput="updateLgSlider('refraction', this.value, 'lgRefrOut')">
      </div>

      <div class="lg-slider-wrap">
        <div class="lg-slider-head"><span>Glass Frost Blur</span><b id="lgBlurOut">${lgConfig.blur} px</b></div>
        <input class="lg-slider-input" type="range" min="4" max="32" step="1" value="${lgConfig.blur}" oninput="updateLgSlider('blur', this.value, 'lgBlurOut')">
      </div>

      <div class="lg-slider-wrap">
        <div class="lg-slider-head"><span>Specular Rim Light</span><b id="lgSpecOut">${Math.round(lgConfig.specular * 100)}%</b></div>
        <input class="lg-slider-input" type="range" min="0.1" max="0.85" step="0.05" value="${lgConfig.specular}" oninput="updateLgSlider('specular', this.value, 'lgSpecOut')">
      </div>

      <div class="modal-buttons">
        <button class="primary" onclick="closeModal()">Done</button>
      </div>
    `);
  };

  window.setLiquidGlassTheme = function(themeId){
    lgConfig.theme = themeId;
    lgConfig.enabled = true;
    saveLgConfig();
    applyLiquidGlassVisuals();
    openLiquidGlassStudio();
  };

  window.toggleLgSwitch = function(key, btn){
    lgConfig[key] = !lgConfig[key];
    if(btn) btn.setAttribute('aria-checked', String(lgConfig[key]));
    saveLgConfig();
    applyLiquidGlassVisuals();
  };

  window.updateLgSlider = function(key, val, outId){
    const num = parseFloat(val);
    lgConfig[key] = num;
    const out = document.getElementById(outId);
    if(out){
      if(key === 'blur') out.textContent = Math.round(num) + ' px';
      else if(key === 'specular') out.textContent = Math.round(num * 100) + '%';
      else out.textContent = num.toFixed(2);
    }
    saveLgConfig();
    applyLiquidGlassVisuals();
  };

  window.toggleZenMode = function(){
    const on = document.body.classList.toggle('zen-focus-mode');
    const btn = document.getElementById('zenModeBtn');
    if(btn) btn.textContent = on ? '🧘 Zen: ON' : '🧘 Zen';
    if(typeof showToast === 'function'){
      showToast(on ? '🧘 Zen Focus Mode ON (hover side panels to reveal)' : '🧘 Zen Focus Mode OFF');
    }
  };

  // --------------------------------------------------------------------------
  // 5. AUTHENTIC TAMERLANE CHESS (TİMUR SATRANCI) — CITADELS & ROYAL WAR UNITS
  // --------------------------------------------------------------------------
  let tamerlaneCharges = { camel: 2, elephant: 2, dabbaba: 2, vizier: 1 };

  function decorateTamerlaneBoard(){
    if(typeof gameMode === 'undefined' || gameMode !== 'custom-tamerlane') return;
    const citadels = ['a8', 'h8', 'a1', 'h1'];
    citadels.forEach(sq => {
      const el = document.querySelector(`#board .square[data-square="${sq}"]`);
      if(el) el.classList.add('tamerlane-citadel');
    });
  }

  function renderTamerlaneHUD(){
    if(typeof gameMode === 'undefined' || gameMode !== 'custom-tamerlane') return;
    const panel = document.getElementById('cardsHudPanel');
    const list = document.getElementById('cardsHudList');
    if(!panel || !list) return;
    panel.style.display = 'block';
    const titleEl = panel.querySelector('.panel-title');
    if(titleEl) titleEl.textContent = '🐫 Timur Satrancı — Royal War Units';

    list.innerHTML = `
      <div style="font-size:11px;color:#fde68a;margin-bottom:8px;line-height:1.4">
        🏰 <b>Citadel (Hisn):</b> Reach <b>a8</b> or <b>h8</b> with your Shah (King) for instant Sanctuary Victory!
      </div>
      <button type="button" class="tamerlane-power-btn" ${tamerlaneCharges.camel <= 0 ? 'disabled' : ''} onclick="useTamerlaneUnit('camel')">
        🐫 <b>Camel Leap (Shutur)</b> (${tamerlaneCharges.camel}x)<br>
        <span style="opacity:0.8;font-size:10.5px">Extended (3,1) jump over pieces with Knight/Bishop</span>
      </button>
      <button type="button" class="tamerlane-power-btn" ${tamerlaneCharges.elephant <= 0 ? 'disabled' : ''} onclick="useTamerlaneUnit('elephant')">
        🐘 <b>War Elephant (Alfil)</b> (${tamerlaneCharges.elephant}x)<br>
        <span style="opacity:0.8;font-size:10.5px">Leaps exactly 2 squares diagonally over any piece</span>
      </button>
      <button type="button" class="tamerlane-power-btn" ${tamerlaneCharges.dabbaba <= 0 ? 'disabled' : ''} onclick="useTamerlaneUnit('dabbaba')">
        🏰 <b>Dabbaba Siege Engine</b> (${tamerlaneCharges.dabbaba}x)<br>
        <span style="opacity:0.8;font-size:10.5px">Leaps 2 squares orthogonally over blocking pieces</span>
      </button>
      <button type="button" class="tamerlane-power-btn" ${tamerlaneCharges.vizier <= 0 ? 'disabled' : ''} onclick="useTamerlaneUnit('vizier')">
        👑 <b>Royal Vizier Promotion</b> (${tamerlaneCharges.vizier}x)<br>
        <span style="opacity:0.8;font-size:10.5px">Promote your furthest pawn into a Royal General</span>
      </button>
    `;
  }

  window.useTamerlaneUnit = function(unitType){
    if(typeof game === 'undefined' || !gameStarted || gameMode !== 'custom-tamerlane') return;
    if(!isPlayerTurn){ showToast('Wait for your turn!'); return; }
    if((tamerlaneCharges[unitType] || 0) <= 0){ showToast('No charges left for this war unit!'); return; }

    const files = 'abcdefgh';
    const b = game.board();

    if(unitType === 'vizier'){
      let bestPawn = null;
      for(let r = 0; r < 8; r++){
        for(let c = 0; c < 8; c++){
          const p = b[r][c];
          if(p && p.color === playerColor && p.type === 'p'){
            if(!bestPawn || (playerColor === 'w' ? r < bestPawn.r : r > bestPawn.r)){
              bestPawn = { r, c, sq: files[c] + (8 - r) };
            }
          }
        }
      }
      if(!bestPawn){ showToast('No pawn available to promote!'); return; }
      game.put({ type: 'q', color: playerColor }, bestPawn.sq);
      tamerlaneCharges.vizier--;
      renderCurrentBoard();
      decorateTamerlaneBoard();
      renderTamerlaneHUD();
      showToast(`👑 Timur's Royal Vizier promoted on ${bestPawn.sq}!`, 3000);
      return;
    }

    const deltas = unitType === 'camel'
      ? [[-3,-1],[-3,1],[3,-1],[3,1],[-1,-3],[-1,3],[1,-3],[1,3]]
      : unitType === 'elephant'
      ? [[-2,-2],[-2,2],[2,-2],[2,2]]
      : [[-2,0],[2,0],[0,-2],[0,2]];

    const pieceFilter = unitType === 'camel' ? ['n', 'b'] : unitType === 'elephant' ? ['b', 'p'] : ['r', 'q'];
    let moved = false;

    for(let r = 0; r < 8 && !moved; r++){
      for(let c = 0; c < 8 && !moved; c++){
        const p = b[r][c];
        if(!p || p.color !== playerColor || !pieceFilter.includes(p.type)) continue;
        // Prefer capturing an enemy piece, otherwise jump forward
        let bestTarget = null;
        for(const [dr, dc] of deltas){
          const nr = r + dr, nc = c + dc;
          if(nr < 0 || nr > 7 || nc < 0 || nc > 7) continue;
          const tSq = files[nc] + (8 - nr);
          const targetPiece = game.get(tSq);
          if(targetPiece && targetPiece.color === playerColor) continue;
          if(targetPiece && targetPiece.type === 'k') continue;
          if(targetPiece){ bestTarget = { from: files[c] + (8 - r), to: tSq, piece: p, captured: true }; break; }
          if(!bestTarget && (playerColor === 'w' ? nr < r : nr > r)){
            bestTarget = { from: files[c] + (8 - r), to: tSq, piece: p, captured: false };
          }
        }
        if(bestTarget){
          game.remove(bestTarget.from);
          game.put(bestTarget.piece, bestTarget.to);
          tamerlaneCharges[unitType]--;
          moved = true;
          renderCurrentBoard();
          decorateTamerlaneBoard();
          renderTamerlaneHUD();
          const unitLabel = unitType === 'camel' ? '🐫 Camel Leap' : unitType === 'elephant' ? '🐘 War Elephant' : '🏰 Dabbaba Siege';
          showToast(`${unitLabel}: ${bestTarget.from} ➔ ${bestTarget.to}!`, 2800);
        }
      }
    }
    if(!moved){
      showToast('No valid jump available right now for that Tamerlane unit.');
    }
  };

  // Hook startCustomMode & renderCurrentBoard so Tamerlane visuals & HUD always appear
  if(typeof window.startCustomMode === 'function'){
    const origStartCustom = window.startCustomMode;
    window.startCustomMode = function(mode){
      origStartCustom(mode);
      if(mode === 'tamerlane'){
        tamerlaneCharges = { camel: 2, elephant: 2, dabbaba: 2, vizier: 1 };
        setTimeout(() => {
          decorateTamerlaneBoard();
          renderTamerlaneHUD();
        }, 60);
      }
    };
  }
  if(typeof window.renderCurrentBoard === 'function'){
    const origRenderBoard = window.renderCurrentBoard;
    window.renderCurrentBoard = function(){
      origRenderBoard();
      decorateTamerlaneBoard();
    };
  }

  // --------------------------------------------------------------------------
  // 6. OPENING EXPLORER (10 CLASSIC OPENINGS + PRACTICE VS BOT)
  // --------------------------------------------------------------------------
  const OPENINGS_LIB = [
    { name: "Sicilian Defense", eco: "B20", moves: ["e4", "c5"], desc: "Sharp, asymmetrical counterattacking weapon for Black." },
    { name: "Queen's Gambit", eco: "D06", moves: ["d4", "d5", "c4"], desc: "Classical central fight offering a wing pawn for center control." },
    { name: "Ruy Lopez (Spanish)", eco: "C60", moves: ["e4", "e5", "Nf3", "Nc6", "Bb5"], desc: "Timeless grandmaster opening pressuring Black's e5 defender." },
    { name: "Italian Game", eco: "C50", moves: ["e4", "e5", "Nf3", "Nc6", "Bc4"], desc: "Rapid development targeting the sensitive f7 square." },
    { name: "French Defense", eco: "C00", moves: ["e4", "e6", "d4", "d5"], desc: "Solid pawn chain structure with fierce queenside counterplay." },
    { name: "Caro-Kann Defense", eco: "B10", moves: ["e4", "c6", "d4", "d5"], desc: "Ultra-solid defense keeping the light-squared bishop active." },
    { name: "London System", eco: "D02", moves: ["d4", "d5", "Bf4", "Nf6", "e3"], desc: "Reliable, easy-to-learn setup with a rock-solid pyramid." },
    { name: "King's Indian Defense", eco: "E60", moves: ["d4", "Nf6", "c4", "g6", "Nc3", "Bg7"], desc: "Hypermodern fianchetto setup leading to explosive kingside attacks." },
    { name: "Scotch Game", eco: "C45", moves: ["e4", "e5", "Nf3", "Nc6", "d4"], desc: "Immediate open center battle favored by Garry Kasparov." },
    { name: "English Opening", eco: "A10", moves: ["c4", "e5", "Nc3"], desc: "Flexible flank opening controlling d5 from the side." }
  ];

  window.openOpeningExplorer = function(){
    if(typeof openModal !== 'function') return;
    const rows = OPENINGS_LIB.map((op, i) => `
      <div class="lg-studio-row" style="align-items:center">
        <div class="lg-label">
          <b>${op.name} <span style="color:var(--gold);font-family:var(--f-mono);font-size:11px">[${op.eco}]</span></b>
          <span style="font-family:var(--f-mono);color:#7dd3fc;display:block">${op.moves.join(' ')}</span>
          <span>${op.desc}</span>
        </div>
        <button class="primary" style="padding:7px 11px;font-size:11.5px;flex-shrink:0" onclick="practiceOpeningVsBot(${i})">Play ▶</button>
      </div>
    `).join('');

    openModal(`
      <h2>📚 MasterChess Opening Explorer</h2>
      <p style="font-size:12px;color:var(--muted);margin-bottom:10px">
        Pick any classic opening to jump straight into a live practice match vs Bot from that position!
      </p>
      <div style="max-height:380px;overflow-y:auto;padding-right:4px">${rows}</div>
      <div class="modal-buttons"><button onclick="closeModal()">Close</button></div>
    `);
  };

  window.practiceOpeningVsBot = function(idx){
    const op = OPENINGS_LIB[idx];
    if(!op) return;
    closeModal();
    if(typeof startBotGame === 'function'){
      startBotGame(typeof botDifficulty !== 'undefined' ? botDifficulty : 3);
      setTimeout(() => {
        if(typeof game === 'undefined') return;
        op.moves.forEach(san => {
          const fenBefore = game.fen();
          const res = game.move(san);
          if(res && typeof moveHistory !== 'undefined'){
            moveHistory.push({ from: res.from, to: res.to, san: res.san, fen: game.fen(), fenBefore, color: res.color });
            lastMove = { from: res.from, to: res.to };
          }
        });
        if(typeof renderCurrentBoard === 'function') renderCurrentBoard();
        if(typeof renderMovesList === 'function') renderMovesList();
        if(typeof updateStatus === 'function') updateStatus();
        if(typeof showToast === 'function') showToast(`📚 Practicing ${op.name} (${op.eco})!`);
        if(game.turn() !== playerColor && typeof makeBotMove === 'function'){
          setTimeout(makeBotMove, 400);
        }
      }, 100);
    }
  };

  // --------------------------------------------------------------------------
  // 7. DIGITAL OTB CHESS CLOCK (2-PLAYER OVER-THE-BOARD CLOCK)
  // --------------------------------------------------------------------------
  let otbTimer = null;
  let otbState = { w: 300, b: 300, inc: 2, turn: null, running: false };

  window.openChessClockModal = function(mins = 5, inc = 2){
    if(otbTimer) clearInterval(otbTimer);
    otbState = { w: mins * 60, b: mins * 60, inc, turn: null, running: false };
    const fmt = s => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;

    openModal(`
      <h2>⏱️ Over-The-Board Chess Clock</h2>
      <div style="display:flex;gap:6px;justify-content:center;margin:8px 0;flex-wrap:wrap">
        <button style="padding:5px 9px;font-size:11px" onclick="openChessClockModal(1,0)">1+0</button>
        <button style="padding:5px 9px;font-size:11px" onclick="openChessClockModal(3,2)">3+2</button>
        <button style="padding:5px 9px;font-size:11px" onclick="openChessClockModal(5,0)">5+0</button>
        <button style="padding:5px 9px;font-size:11px" onclick="openChessClockModal(10,0)">10+0</button>
      </div>
      <button type="button" id="otbBtnB" onclick="tapOtbClock('b')" style="width:100%;padding:26px;font-family:var(--f-mono);font-size:34px;font-weight:900;margin:6px 0;border-radius:14px">
        ⬛ ${fmt(otbState.b)}
      </button>
      <button type="button" id="otbBtnW" onclick="tapOtbClock('w')" style="width:100%;padding:26px;font-family:var(--f-mono);font-size:34px;font-weight:900;margin:6px 0;border-radius:14px">
        ⬜ ${fmt(otbState.w)}
      </button>
      <div class="modal-buttons">
        <button onclick="pauseOtbClock()">⏸ Pause</button>
        <button onclick="pauseOtbClock();closeModal()">Close</button>
      </div>
    `);
  };

  window.tapOtbClock = function(side){
    if(otbState.turn === side){
      otbState[side] += otbState.inc;
    }
    otbState.turn = side === 'w' ? 'b' : 'w';
    otbState.running = true;
    if(!otbTimer){
      otbTimer = setInterval(() => {
        if(!otbState.running || !otbState.turn) return;
        otbState[otbState.turn] = Math.max(0, otbState[otbState.turn] - 0.1);
        const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
        const bw = document.getElementById('otbBtnW');
        const bb = document.getElementById('otbBtnB');
        if(bw){
          bw.textContent = `⬜ ${fmt(otbState.w)}`;
          bw.style.borderColor = otbState.turn === 'w' ? '#34d399' : 'rgba(255,255,255,0.2)';
        }
        if(bb){
          bb.textContent = `⬛ ${fmt(otbState.b)}`;
          bb.style.borderColor = otbState.turn === 'b' ? '#34d399' : 'rgba(255,255,255,0.2)';
        }
        if(otbState.w <= 0 || otbState.b <= 0){
          pauseOtbClock();
          if(typeof showToast === 'function') showToast('⏱️ Time Flagged!');
        }
      }, 100);
    }
  };

  window.pauseOtbClock = function(){
    otbState.running = false;
    if(otbTimer){ clearInterval(otbTimer); otbTimer = null; }
  };

  // --------------------------------------------------------------------------
  // 8. DAILY CHESS CHALLENGE & 30-SECOND COORDINATE VISION TRAINER
  // --------------------------------------------------------------------------
  const DAILY_PUZZLES = [
    { title: "Back Rank Thunder", fen: "6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1", solution: "Rd8#", hint: "Deliver checkmate on the 8th rank with your Rook!" },
    { title: "Queen's Royal Fork", fen: "r3k2r/ppp2ppp/2n5/3q4/3P4/2N5/PPP2PPP/R2QKB1R w KQkq - 0 1", solution: "Nxd5", hint: "Capture the undefended enemy Queen!" },
    { title: "Smothered Knight Mate", fen: "6rk/5Npp/8/8/8/8/6PP/6K1 w - - 0 1", solution: "Nh6#", hint: "Check the trapped King with your Knight!" },
    { title: "Arabian Corner Mate", fen: "7k/5N1p/6p1/8/8/8/6PP/3R2K1 w - - 0 1", solution: "Rd8#", hint: "Your Knight guards g8 — slide the Rook to d8!" },
    { title: "Boden's Diagonal Strike", fen: "2kr3r/ppp2ppp/2n5/8/2B5/5Q2/PPP2PPP/R1B2RK1 w - - 0 1", solution: "Qxc6", hint: "Win the Knight on c6!" },
    { title: "Anastasia's Finish", fen: "5rk1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1", solution: "Re8", hint: "Pin and win the Rook on f8!" },
    { title: "Scholar's Precision", fen: "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", solution: "Qxf7#", hint: "Deliver instant checkmate on f7!" }
  ];

  function getTodayKey(){
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  }

  window.openDailyChallenge = function(){
    const dayIdx = Math.floor(Date.now() / 86400000) % DAILY_PUZZLES.length;
    const puz = DAILY_PUZZLES[dayIdx];
    let streakData = { streak: 0, lastDate: null };
    try { streakData = JSON.parse(localStorage.getItem('mcDailyStreak') || '{"streak":0,"lastDate":null}'); } catch(e){}
    const alreadySolved = streakData.lastDate === getTodayKey();

    if(typeof openModal !== 'function') return;
    openModal(`
      <h2>🎯 Daily Chess Challenge</h2>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-size:13px">
        <span style="color:var(--gold);font-weight:800">${puz.title}</span>
        <span style="color:#34d399;font-weight:700">🔥 Streak: ${streakData.streak} days</span>
      </div>
      <div style="width:100%;max-width:340px;aspect-ratio:1;margin:8px auto;border-radius:10px;overflow:hidden;border:3px solid rgba(255,255,255,0.22);position:relative">
        <div class="board" id="dailyChessBoard" style="position:absolute;inset:0"></div>
      </div>
      <p style="font-size:12px;color:var(--muted);margin:8px 0">
        White to move! Type the winning move in SAN notation (e.g. <code>Rd8#</code>):
      </p>
      <div style="display:flex;gap:8px;margin-top:6px">
        <input type="text" id="dailyMoveInput" placeholder="Enter move..." onkeydown="if(event.key==='Enter')submitDailyMove('${puz.solution}')">
        <button class="primary" onclick="submitDailyMove('${puz.solution}')">Check</button>
      </div>
      <div id="dailyChallengeMsg" style="font-size:13px;margin-top:8px;min-height:20px;color:${alreadySolved ? '#34d399' : 'var(--gold)'}">
        ${alreadySolved ? '✓ Today\'s challenge solved!' : ''}
      </div>
      <div class="modal-buttons">
        <button onclick="document.getElementById('dailyChallengeMsg').textContent='💡 Hint: ${puz.hint.replace(/'/g, "\\'")}'">💡 Hint</button>
        <button onclick="closeModal()">Close</button>
      </div>
    `);

    if(typeof Chess !== 'undefined' && typeof renderBoard === 'function'){
      const g = new Chess(puz.fen);
      const boardEl = document.getElementById('dailyChessBoard');
      if(boardEl) renderBoard(g, boardEl, { interactive: false });
    }
  };

  window.submitDailyMove = function(expectedSan){
    const inp = document.getElementById('dailyMoveInput');
    const msg = document.getElementById('dailyChallengeMsg');
    if(!inp || !msg) return;
    const norm = s => String(s || '').trim().replace(/[+#!?]/g, '').toLowerCase();
    if(norm(inp.value) === norm(expectedSan)){
      let streakData = { streak: 0, lastDate: null };
      try { streakData = JSON.parse(localStorage.getItem('mcDailyStreak') || '{"streak":0,"lastDate":null}'); } catch(e){}
      const today = getTodayKey();
      if(streakData.lastDate !== today){
        streakData.streak = (streakData.streak || 0) + 1;
        streakData.lastDate = today;
        try { localStorage.setItem('mcDailyStreak', JSON.stringify(streakData)); } catch(e){}
      }
      msg.style.color = '#34d399';
      msg.textContent = `🎉 Correct! ${expectedSan} wins! 🔥 Streak: ${streakData.streak} days!`;
      if(typeof showToast === 'function') showToast('🎯 Daily Challenge Solved! 🔥');
    } else {
      msg.style.color = '#f87171';
      msg.textContent = '❌ Not quite — try again or click 💡 Hint!';
    }
  };

  let visionTimer = null;
  let visionState = { active: false, target: 'e4', score: 0, attempts: 0, timeLeft: 30 };

  function randomSquare(){
    const files = 'abcdefgh';
    return files[Math.floor(Math.random() * 8)] + (1 + Math.floor(Math.random() * 8));
  }

  window.openCoordinateTrainer = function(){
    if(visionTimer) clearInterval(visionTimer);
    let best = 0;
    try { best = parseInt(localStorage.getItem('mcVisionBest') || '0', 10) || 0; } catch(e){}
    visionState = { active: true, target: randomSquare(), score: 0, attempts: 0, timeLeft: 30 };

    let sqHtml = '';
    for(let r = 8; r >= 1; r--){
      for(let f = 0; f < 8; f++){
        const sq = 'abcdefgh'[f] + r;
        const isLight = (r + f) % 2 === 1;
        sqHtml += `<div class="vision-sq ${isLight ? 'light' : 'dark'}" data-sq="${sq}" onclick="handleVisionClick(this, '${sq}')"></div>`;
      }
    }

    openModal(`
      <h2>🧭 Board Vision — Coordinate Trainer</h2>
      <div style="display:flex;justify-content:space-between;align-items:center;margin:8px 0;font-family:var(--f-mono);font-size:13px">
        <span>Target: <b id="visionTarget" style="font-size:22px;color:var(--gold)">${visionState.target}</b></span>
        <span>Score: <b id="visionScore" style="color:#34d399">0</b></span>
        <span>⏱️ <b id="visionTime">30</b>s</span>
      </div>
      <div class="vision-board-grid">${sqHtml}</div>
      <div style="font-size:12px;color:var(--muted)">Personal Best: <b style="color:var(--gold)">${best}</b> • Click the target square!</div>
      <div class="modal-buttons">
        <button class="primary" onclick="openCoordinateTrainer()">↻ Restart</button>
        <button onclick="stopVisionTrainer();closeModal()">Close</button>
      </div>
    `);

    visionTimer = setInterval(() => {
      visionState.timeLeft--;
      const tEl = document.getElementById('visionTime');
      if(tEl) tEl.textContent = visionState.timeLeft;
      if(visionState.timeLeft <= 0){
        stopVisionTrainer();
        let prevBest = 0;
        try { prevBest = parseInt(localStorage.getItem('mcVisionBest') || '0', 10) || 0; } catch(e){}
        if(visionState.score > prevBest){
          try { localStorage.setItem('mcVisionBest', String(visionState.score)); } catch(e){}
        }
        const acc = visionState.attempts > 0 ? Math.round((visionState.score / visionState.attempts) * 100) : 0;
        const targetEl = document.getElementById('visionTarget');
        if(targetEl) targetEl.textContent = `DONE (${acc}%)`;
        if(typeof showToast === 'function') showToast(`🧭 Vision Drill Done! Score: ${visionState.score} (${acc}%)`, 3400);
      }
    }, 1000);
  };

  window.stopVisionTrainer = function(){
    visionState.active = false;
    if(visionTimer){ clearInterval(visionTimer); visionTimer = null; }
  };

  window.handleVisionClick = function(el, sq){
    if(!visionState.active) return;
    visionState.attempts++;
    if(sq === visionState.target){
      visionState.score++;
      el.classList.add('hit');
      setTimeout(() => el.classList.remove('hit'), 180);
      visionState.target = randomSquare();
      const tEl = document.getElementById('visionTarget');
      const sEl = document.getElementById('visionScore');
      if(tEl) tEl.textContent = visionState.target;
      if(sEl) sEl.textContent = visionState.score;
    } else {
      el.classList.add('miss');
      setTimeout(() => el.classList.remove('miss'), 200);
    }
  };

  // Hide Floating Glass Dock on Login/Register screens for clean auth UX
  function syncDockVisibility(){
    const dock = document.getElementById('mcGlassDock');
    if(!dock) return;
    const onAuth = document.getElementById('loginScreen')?.classList.contains('active') ||
                   document.getElementById('registerScreen')?.classList.contains('active');
    dock.style.display = onAuth ? 'none' : 'flex';
  }
  if(typeof window.showScreen === 'function'){
    const origShowScreen = window.showScreen;
    window.showScreen = function(id){
      origShowScreen(id);
      syncDockVisibility();
      if(id !== 'loginScreen' && id !== 'registerScreen'){
        setTimeout(applyDockGlassFilter, 120);
      }
    };
  }

  // Bootstrap on load
  window.addEventListener('load', () => {
    applyLiquidGlassVisuals();
    initGlassDock();
    syncDockVisibility();
  });
})();


/* ============================================================================
   CURSOR-TRACKING LIQUID GLASS SHEEN, MATCH HISTORY & LOCALSTORAGE/CLOUD SYNC
   ============================================================================ */
(function initGlassSheenAndPersistence(){
  // 1) Interactive cursor-tracking specular sheen across all Liquid Glass cards
  document.addEventListener('pointermove', e => {
    if(!document.body.classList.contains('theme-liquid-glass')) return;
    const card = e.target && e.target.closest ? e.target.closest('.menu-card, .game-panel, .card-select') : null;
    if(!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', (e.clientX - r.left).toFixed(1) + 'px');
    card.style.setProperty('--my', (e.clientY - r.top).toFixed(1) + 'px');
  }, { passive: true });

  // 2) Auto-record every completed match into localStorage (`mcMatchHistory_v1`)
  function loadMatchHistory(){
    try { return JSON.parse(localStorage.getItem('mcMatchHistory_v1') || '[]'); } catch(e){ return []; }
  }
  function saveMatchRecord(entry){
    const list = loadMatchHistory();
    list.unshift(entry);
    try { localStorage.setItem('mcMatchHistory_v1', JSON.stringify(list.slice(0, 50))); } catch(e){}
  }

  if(typeof window.finalizeMatchOutcome === 'function'){
    const origFinalize = window.finalizeMatchOutcome;
    window.finalizeMatchOutcome = function(result, title, msg){
      try {
        const opp = (typeof currentGameInfo !== 'undefined' && currentGameInfo?.opponentName) || 'Opponent';
        const mode = (typeof gameMode !== 'undefined') ? gameMode : 'bot';
        const moves = (typeof moveHistory !== 'undefined') ? moveHistory.length : 0;
        const pgn = (typeof game !== 'undefined' && game && typeof game.pgn === 'function') ? game.pgn() : '';
        const avgAcc = (typeof playerAccuracies !== 'undefined' && playerAccuracies.length)
          ? Math.round(playerAccuracies.reduce((a, b) => a + b, 0) / playerAccuracies.length)
          : null;
        saveMatchRecord({
          id: Date.now(),
          date: new Date().toLocaleString(),
          opponent: opp,
          mode,
          result: result === 1 ? 'WIN' : result === 0.5 ? 'DRAW' : 'LOSS',
          moves,
          accuracy: avgAcc,
          pgn
        });
      } catch(e){}
      origFinalize(result, title, msg);
    };
  }

  // 3) Ensure Admin CLI commands persist to localStorage & Firebase Cloud without bugs
  if(typeof window.executeAdminCliCommand === 'function'){
    const origCli = window.executeAdminCliCommand;
    window.executeAdminCliCommand = function(rawInput){
      try {
        origCli(rawInput);
        if(typeof saveProfile === 'function') saveProfile();
        if(typeof saveRankState === 'function') saveRankState();
        if(window.ArdaFirebase && window.ArdaFirebase.syncCurrentUserToCloud){
          window.ArdaFirebase.syncCurrentUserToCloud();
        }
      } catch(err){
        if(typeof showToast === 'function') showToast('CLI Error: ' + (err.message || err));
      }
    };
  }

  window.openMatchHistoryModal = function(){
    if(typeof openModal !== 'function') return;
    const list = loadMatchHistory();
    const rows = list.length === 0
      ? `<div style="padding:18px;text-align:center;color:var(--muted)">No saved matches yet. Play a game to start recording your history!</div>`
      : list.map((m, idx) => {
          const badgeColor = m.result === 'WIN' ? '#34d399' : m.result === 'DRAW' ? '#fbbf24' : '#f87171';
          return `
            <div class="history-row">
              <div>
                <div style="font-weight:800;color:#fff">
                  <span style="color:${badgeColor}">[${m.result}]</span> vs ${m.opponent}
                </div>
                <div style="font-size:11px;color:var(--muted)">
                  ${m.mode} • ${m.moves} moves${m.accuracy !== null ? ` • ${m.accuracy}% acc` : ''} • ${m.date}
                </div>
              </div>
              <button style="padding:4px 8px;font-size:11px;flex-shrink:0" onclick="copySavedMatchPgn(${idx})">📋 PGN</button>
            </div>
          `;
        }).join('');

    openModal(`
      <h2>📈 Saved Match History (${list.length})</h2>
      <p style="font-size:12px;color:var(--muted);margin-bottom:8px">Automatically saved to localStorage after every match.</p>
      <div style="max-height:360px;overflow-y:auto">${rows}</div>
      <div class="modal-buttons">
        <button class="danger" onclick="if(confirm('Clear match history?')){localStorage.removeItem('mcMatchHistory_v1');openMatchHistoryModal();}">Clear</button>
        <button class="primary" onclick="closeModal()">Close</button>
      </div>
    `);
  };

  window.copySavedMatchPgn = function(idx){
    const list = loadMatchHistory();
    const m = list[idx];
    if(!m || !m.pgn){ showToast('No PGN available for this game'); return; }
    navigator.clipboard?.writeText(m.pgn).then(() => showToast('📋 PGN copied!')).catch(() => showToast('PGN ready'));
  };

  // 4) LocalStorage & Firebase Cloud Save Inspector Modal
  window.openStorageSyncModal = function(){
    if(typeof openModal !== 'function') return;
    const keys = [
      ['ustaUsers', 'Accounts & ELO Profiles'],
      ['ustaSatrancRank', 'Ranked League & RP'],
      ['ustaSolvedEpisodes', 'Chess World (700 Episodes)'],
      ['ustaAchievements', '100 Achievements'],
      ['mcMatchHistory_v1', 'Match History'],
      ['mcDailyStreak', 'Daily Challenge Streak'],
      ['mcVisionBest', 'Vision Trainer High Score'],
      ['mcLiquidGlassCfg_v2', 'Liquid Glass Studio Theme'],
      ['ustaUserSettings_v15', 'Language & Accessibility']
    ];

    const rows = keys.map(([k, label]) => {
      let size = 0;
      let exists = false;
      try {
        const v = localStorage.getItem(k);
        if(v !== null){ exists = true; size = v.length; }
      } catch(e){}
      return `
        <div class="history-row">
          <div>
            <div style="font-weight:700;color:#fff">${label}</div>
            <div style="font-size:11px;font-family:var(--f-mono);color:var(--muted)">${k} • ${exists ? `${(size / 1024).toFixed(2)} KB saved` : 'Not saved yet'}</div>
          </div>
          <span style="font-size:11px;font-weight:800;color:${exists ? '#34d399' : 'var(--muted)'}">${exists ? '✓ Saved' : '—'}</span>
        </div>
      `;
    }).join('');

    openModal(`
      <h2>💾 LocalStorage & Firebase Cloud Sync</h2>
      <p style="font-size:12px;color:var(--muted);margin-bottom:8px">
        All progress is saved automatically to your browser <code>localStorage</code> and synced to Firebase Realtime Database.
      </p>
      <div style="max-height:320px;overflow-y:auto">${rows}</div>
      <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">
        <button class="primary" style="flex:1;font-size:12px" onclick="forceSaveAllLocalAndCloud()">⬆️ Force Save & Cloud Sync</button>
        <button style="flex:1;font-size:12px" onclick="exportUserData()">📥 Export JSON Backup</button>
      </div>
      <div class="modal-buttons">
        <button onclick="closeModal()">Close</button>
      </div>
    `);
  };

  window.forceSaveAllLocalAndCloud = async function(){
    try {
      if(typeof saveProfile === 'function') saveProfile();
      if(typeof saveRankState === 'function') saveRankState();
      if(typeof saveSolvedEpisodes === 'function') saveSolvedEpisodes();
      if(typeof saveUserSettings === 'function') saveUserSettings();
      if(window.ArdaFirebase && window.ArdaFirebase.syncCurrentUserToCloud){
        await window.ArdaFirebase.syncCurrentUserToCloud();
      }
      showToast('✓ All localStorage & Firebase Cloud data synced!');
      openStorageSyncModal();
    } catch(e){
      showToast('Sync error: ' + (e.message || e));
    }
  };
})();


/* ============================================================================
   READABILITY PRESETS, DRAGGABLE GLASS LENS, ENDGAME TRAINER, STATS & BLINDFOLD
   ============================================================================ */
(function initReadabilityAndExtraFeatures(){
  // 1) Readability Presets (persisted in localStorage)
  let readCfg = { largeText: false, highContrast: false, cardAlpha: 0.44 };
  try {
    const saved = JSON.parse(localStorage.getItem('mcReadabilityCfg_v1') || 'null');
    if(saved) readCfg = Object.assign(readCfg, saved);
  } catch(e){}

  function applyReadability(){
    document.body.classList.toggle('readability-large', !!readCfg.largeText);
    document.body.classList.toggle('readability-high-contrast', !!readCfg.highContrast);
    document.documentElement.style.setProperty('--lg-card-alpha', String(readCfg.cardAlpha));
    try { localStorage.setItem('mcReadabilityCfg_v1', JSON.stringify(readCfg)); } catch(e){}
  }

  window.toggleReadabilityOpt = function(key, btn){
    readCfg[key] = !readCfg[key];
    if(btn) btn.setAttribute('aria-checked', String(readCfg[key]));
    applyReadability();
  };

  window.setGlassCardOpacity = function(val){
    readCfg.cardAlpha = parseFloat(val);
    const out = document.getElementById('lgAlphaOut');
    if(out) out.textContent = Math.round(readCfg.cardAlpha * 100) + '%';
    applyReadability();
  };

  // 2) Draggable Floating Liquid Glass Lens (LAB.html Hero Lens over the page!)
  window.toggleFloatingGlassLens = function(){
    const existing = document.getElementById('mcFloatingLens');
    if(existing){
      existing.remove();
      showToast('🔍 Floating Glass Lens hidden');
      return;
    }
    const lens = document.createElement('div');
    lens.id = 'mcFloatingLens';
    lens.className = 'mc-floating-lens';
    lens.innerHTML = '<span>🫧 DRAG LENS</span>';
    document.body.appendChild(lens);

    // Apply existing SVG refraction filter if Chromium
    const dockFilter = document.getElementById('mc-dock-filter');
    if(dockFilter){
      lens.style.backdropFilter = 'url(#mc-dock-filter)';
      lens.style.webkitBackdropFilter = 'url(#mc-dock-filter)';
    } else {
      lens.style.backdropFilter = 'blur(8px) saturate(1.8)';
      lens.style.webkitBackdropFilter = 'blur(8px) saturate(1.8)';
    }

    let drag = null;
    lens.addEventListener('pointerdown', e => {
      const r = lens.getBoundingClientRect();
      drag = { ox: e.clientX - r.left, oy: e.clientY - r.top };
      try { lens.setPointerCapture(e.pointerId); } catch(err){}
      e.preventDefault();
    });
    lens.addEventListener('pointermove', e => {
      if(!drag) return;
      const nx = Math.max(0, Math.min(window.innerWidth - lens.offsetWidth, e.clientX - drag.ox));
      const ny = Math.max(0, Math.min(window.innerHeight - lens.offsetHeight, e.clientY - drag.oy));
      lens.style.left = nx + 'px';
      lens.style.top = ny + 'px';
    });
    const endDrag = () => { drag = null; };
    lens.addEventListener('pointerup', endDrag);
    lens.addEventListener('pointercancel', endDrag);
    lens.addEventListener('dblclick', () => lens.remove());
    showToast('🫧 Drag the Liquid Glass Lens anywhere! Double-click to hide.', 3200);
  };

  // Inject Readability & Floating Lens controls into Liquid Glass Studio
  if(typeof window.openLiquidGlassStudio === 'function'){
    const origStudio = window.openLiquidGlassStudio;
    window.openLiquidGlassStudio = function(){
      origStudio();
      setTimeout(() => {
        const mc = document.getElementById('modalContent');
        const btnBar = mc && mc.querySelector('.modal-buttons');
        if(!mc || !btnBar || document.getElementById('mcReadabilitySection')) return;
        const wrap = document.createElement('div');
        wrap.id = 'mcReadabilitySection';
        wrap.innerHTML = `
          <div class="lg-studio-row">
            <div class="lg-label"><b>📖 Large Readable Text</b><span>Larger typography & comfortable spacing</span></div>
            <button type="button" class="lg-switch" role="switch" aria-checked="${readCfg.largeText}" onclick="toggleReadabilityOpt('largeText', this)">
              <span class="lg-switch-thumb"></span>
            </button>
          </div>
          <div class="lg-studio-row">
            <div class="lg-label"><b>🌓 High-Contrast Glass</b><span>Darker frosted backdrop for max readability</span></div>
            <button type="button" class="lg-switch" role="switch" aria-checked="${readCfg.highContrast}" onclick="toggleReadabilityOpt('highContrast', this)">
              <span class="lg-switch-thumb"></span>
            </button>
          </div>
          <div class="lg-slider-wrap">
            <div class="lg-slider-head"><span>Glass Panel Darkness</span><b id="lgAlphaOut">${Math.round(readCfg.cardAlpha * 100)}%</b></div>
            <input class="lg-slider-input" type="range" min="0.15" max="0.88" step="0.03" value="${readCfg.cardAlpha}" oninput="setGlassCardOpacity(this.value)">
          </div>
          <button type="button" style="width:100%;margin-bottom:8px;font-size:12.5px" onclick="toggleFloatingGlassLens()">🔍 Toggle Draggable Liquid Glass Lens</button>
        `;
        btnBar.parentNode.insertBefore(wrap, btnBar);
      }, 20);
    };
  }

  // 3) Blindfold Chess Training Toggle
  window.toggleBlindfoldMode = function(){
    const on = document.body.classList.toggle('blindfold-mode');
    const btn = document.getElementById('blindfoldBtn');
    if(btn) btn.textContent = on ? '🙈 Blind: ON' : '🙈 Blindfold';
    showToast(on ? '🙈 Blindfold Mode ON — visualize the board in your mind!' : '👁️ Blindfold Mode OFF');
  };

  // 4) Endgame Mastery Trainer (6 Essential Tournament Endgames)
  const ENDGAMES = [
    { name: 'King + Queen Checkmate', fen: '4k3/8/8/8/8/8/4Q3/4K3 w - - 0 1', goal: 'Drive the enemy King to the edge and deliver checkmate!' },
    { name: 'King + Rook Checkmate', fen: '4k3/8/8/8/8/8/R7/4K3 w - - 0 1', goal: 'Cut off the King with your Rook and box it in.' },
    { name: 'Two Bishops Checkmate', fen: '4k3/8/8/8/8/8/2BB4/4K3 w - - 0 1', goal: 'Use parallel diagonals to force the King into a corner.' },
    { name: 'Lucena Rook Position', fen: '1K1k4/1P6/8/8/8/8/r7/4R3 w - - 0 1', goal: 'Build the famous Lucena bridge to promote your pawn!' },
    { name: 'King + Pawn Opposition', fen: '4k3/8/4P3/4K3/8/8/8/8 w - - 0 1', goal: 'Seize key squares and promote your central pawn.' },
    { name: 'Philidor Rook Defense', fen: '8/8/8/3k4/3p4/3R4/8/3K2r1 w - - 0 1', goal: 'Hold the draw with active Rook technique!' }
  ];

  window.openEndgameTrainer = function(){
    if(typeof openModal !== 'function') return;
    const rows = ENDGAMES.map((eg, i) => `
      <div class="lg-studio-row">
        <div class="lg-label">
          <b>🏁 ${eg.name}</b>
          <span>${eg.goal}</span>
        </div>
        <button class="primary" style="padding:7px 11px;font-size:11.5px;flex-shrink:0" onclick="startEndgameDrill(${i})">Train ▶</button>
      </div>
    `).join('');
    openModal(`
      <h2>🏁 Endgame Mastery Drills</h2>
      <p style="font-size:12px;color:var(--muted);margin-bottom:10px">Practice the 6 most important tournament endgames against a strong defensive Bot:</p>
      <div style="max-height:380px;overflow-y:auto">${rows}</div>
      <div class="modal-buttons"><button onclick="closeModal()">Close</button></div>
    `);
  };

  window.startEndgameDrill = function(idx){
    const eg = ENDGAMES[idx];
    if(!eg) return;
    closeModal();
    startBotGame(BOT_DIFFICULTIES[6] || BOT_DIFFICULTIES[3]);
    setTimeout(() => {
      game.load(eg.fen);
      playerColor = 'w';
      boardFlipped = false;
      isPlayerTurn = true;
      renderCurrentBoard();
      updateStatus();
      showToast(`🏁 ${eg.name} — ${eg.goal}`, 3600);
    }, 90);
  };

  // 5) Analytics & Win-Rate Stats Dashboard
  window.openStatsDashboardModal = function(){
    if(typeof openModal !== 'function') return;
    const p = (typeof playerProfile !== 'undefined') ? playerProfile : { elo: 1200, wins: 0, draws: 0, losses: 0 };
    const total = Math.max(1, (p.wins || 0) + (p.draws || 0) + (p.losses || 0));
    const wPct = Math.round(((p.wins || 0) / total) * 100);
    const dPct = Math.round(((p.draws || 0) / total) * 100);
    const lPct = Math.max(0, 100 - wPct - dPct);

    let dailyStreak = 0, visionBest = 0, histCount = 0;
    try {
      dailyStreak = JSON.parse(localStorage.getItem('mcDailyStreak') || '{"streak":0}').streak || 0;
      visionBest = parseInt(localStorage.getItem('mcVisionBest') || '0', 10) || 0;
      histCount = JSON.parse(localStorage.getItem('mcMatchHistory_v1') || '[]').length;
    } catch(e){}

    const solvedCount = (typeof solvedEpisodes !== 'undefined') ? solvedEpisodes.size : 0;
    const achCount = (typeof unlockedAchievements !== 'undefined') ? unlockedAchievements.size : 0;

    openModal(`
      <h2>📊 MasterChess Analytics Dashboard</h2>
      <div class="wdl-bar" title="Win / Draw / Loss Ratio">
        <div style="width:${wPct}%;background:#34d399"></div>
        <div style="width:${dPct}%;background:#fbbf24"></div>
        <div style="width:${lPct}%;background:#f87171"></div>
      </div>
      <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:14px">
        <span style="color:#34d399"><b>${wPct}%</b> Wins (${p.wins || 0})</span>
        <span style="color:#fbbf24"><b>${dPct}%</b> Draws (${p.draws || 0})</span>
        <span style="color:#f87171"><b>${lPct}%</b> Losses (${p.losses || 0})</span>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;text-align:center">
        <div class="history-row" style="flex-direction:column;text-align:center">
          <div style="font-size:20px;font-weight:900;color:var(--gold)">${p.elo || 1200}</div>
          <div style="font-size:11px;color:var(--muted)">CURRENT ELO</div>
        </div>
        <div class="history-row" style="flex-direction:column;text-align:center">
          <div style="font-size:20px;font-weight:900;color:#34d399">🔥 ${dailyStreak}</div>
          <div style="font-size:11px;color:var(--muted)">DAILY PUZZLE STREAK</div>
        </div>
        <div class="history-row" style="flex-direction:column;text-align:center">
          <div style="font-size:20px;font-weight:900;color:#7dd3fc">${visionBest}</div>
          <div style="font-size:11px;color:var(--muted)">VISION TRAINER BEST</div>
        </div>
        <div class="history-row" style="flex-direction:column;text-align:center">
          <div style="font-size:20px;font-weight:900;color:#c084fc">${solvedCount} / 700</div>
          <div style="font-size:11px;color:var(--muted)">WORLD EPISODES</div>
        </div>
        <div class="history-row" style="flex-direction:column;text-align:center">
          <div style="font-size:20px;font-weight:900;color:#fbbf24">${achCount} / 100</div>
          <div style="font-size:11px;color:var(--muted)">ACHIEVEMENTS</div>
        </div>
        <div class="history-row" style="flex-direction:column;text-align:center">
          <div style="font-size:20px;font-weight:900;color:#f8fafc">${histCount}</div>
          <div style="font-size:11px;color:var(--muted)">SAVED MATCHES</div>
        </div>
      </div>
      <div class="modal-buttons">
        <button onclick="openMatchHistoryModal()">📈 History</button>
        <button class="primary" onclick="closeModal()">Close</button>
      </div>
    `);
  };

  window.addEventListener('load', applyReadability);
})();
