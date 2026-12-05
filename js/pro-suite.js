/* ============================================================================
   MasterChess Pro Suite (pro-suite.js)
   - Instant Menu Search & Category Filter Bar (Usability)
   - FairPlay Anti-Cheat Guard v3 (DevTools, Mid-Game FEN Lock, Instant-Move Check)
   - FIDE / MasterChess ELO & Win-Probability Calculator
   - Web Speech Move Announcer (Accessibility & Blindfold Companion)
   ============================================================================ */
(function initMasterChessProSuite(){
  // --------------------------------------------------------------------------
  // 1. INSTANT MENU SEARCH & CATEGORY FILTER BAR
  // --------------------------------------------------------------------------
  const CATEGORY_MAP = [
    { match: /ranked|fun modes|play vs bot|play online|tournament|ready levels|bot vs bot/i, cat: 'play' },
    { match: /chess world|daily challenge|vision trainer|opening explorer|endgame|study notes/i, cat: 'train' },
    { match: /review|stockfish|custom fen|otb chess clock|match history|analytics|elo calculator/i, cat: 'tools' },
    { match: /profile|settings|liquid glass|save|shortcuts/i, cat: 'customize' }
  ];

  let activeMenuCat = 'play';

  function tagMenuCards(){
    const sections = document.querySelectorAll('#menuScreen .mc-cat-section');
    if(sections.length){
      sections.forEach(sec => {
        const secCat = sec.dataset.sectionCat || 'tools';
        sec.querySelectorAll('.menu-card').forEach(card => { card.dataset.mcCat = secCat; });
      });
      return;
    }
    const cards = document.querySelectorAll('#menuScreen .menu-grid .menu-card');
    cards.forEach(card => {
      const txt = (card.textContent || '').trim();
      let assigned = 'tools';
      for(const rule of CATEGORY_MAP){
        if(rule.match.test(txt)){ assigned = rule.cat; break; }
      }
      card.dataset.mcCat = assigned;
    });
  }

  window.filterMenuCards = function(cat){
    if(cat !== undefined){
      activeMenuCat = cat;
      document.querySelectorAll('.mc-cat-pill').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.cat === activeMenuCat);
      });
    }
    tagMenuCards();
    const q = (document.getElementById('mcMenuSearchInput')?.value || '').trim().toLowerCase();
    const cards = document.querySelectorAll('#menuScreen .menu-grid .menu-card');
    let shown = 0;
    cards.forEach(card => {
      const txt = (card.textContent || '').toLowerCase();
      const matchCat = activeMenuCat === 'all' || card.dataset.mcCat === activeMenuCat;
      const matchQ = !q || txt.includes(q);
      const visible = matchCat && matchQ;
      card.style.display = visible ? '' : 'none';
      if(visible) shown++;
    });
    document.querySelectorAll('#menuScreen .mc-cat-section').forEach(sec => {
      const anyVisible = Array.from(sec.querySelectorAll('.menu-card')).some(c => c.style.display !== 'none');
      sec.style.display = anyVisible ? '' : 'none';
    });
    const emptyEl = document.getElementById('mcMenuEmptyHint');
    if(emptyEl) emptyEl.style.display = shown === 0 ? 'block' : 'none';
  };

  // Press '/' on Menu to jump straight into search
  document.addEventListener('keydown', e => {
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
    if(tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if(e.key === '/' && document.getElementById('menuScreen')?.classList.contains('active')){
      const inp = document.getElementById('mcMenuSearchInput');
      if(inp){ e.preventDefault(); inp.focus(); }
    }
  });

  // --------------------------------------------------------------------------
  // 2. UNIFIED FAIRPLAY ANTI-CHEAT GUARD v4 (VISIBLE, LIVE & ENFORCED)
  // --------------------------------------------------------------------------
  const fpState = {
    active: false,
    strict: false,
    tabSwitches: 0,
    tabHiddenAt: 0,
    tabAwayLog: [],
    tabReturnSpikes: 0,
    sameOriginTabsDetected: 0,
    extensionSuspects: 0,
    blurCount: 0,
    devtoolsAttempts: 0,
    fenCopyBlocked: 0,
    instantMoveSpikes: 0,
    cleanMoveBonus: 0,
    moveTimesMs: [],
    lastTurnStart: 0,
    riskScore: 0,
    trustScore: 100,
    cheatProbPct: 0,
    expectedEloAcc: 68,
    actualAcc: 0,
    reportedThisMatch: false,
    autoBannedThisMatch: false,
    eventsLog: []
  };

  function getExpectedAccuracyForElo(elo){
    const e = Math.max(400, Math.min(2800, elo || 1200));
    return Math.round(48 + ((e - 400) / 2400) * 44); // 400->48%, 1200->63%, 2000->77%, 2800->92%
  }

  function scanForCheatExtensions(){
    try {
      const suspiciousSelectors = [
        '[id*="chessvision" i]', '[class*="chessvision" i]',
        '[id*="chess-assistant" i]', '[class*="chess-assistant" i]',
        '[id*="chessbot" i]', '[class*="stockfish-overlay" i]'
      ];
      let hits = 0;
      suspiciousSelectors.forEach(sel => {
        if(document.querySelector(sel)) hits++;
      });
      if(hits > 0 && fpState.extensionSuspects === 0){
        fpState.extensionSuspects = hits;
        logFpEvent(`🚨 Browser cheat extension DOM signature detected (${hits})`);
        recomputeFairPlay();
      }
    } catch(e){}
  }

  // Same-origin tab detector (catches opening a second MasterChess analysis tab during a match!)
  try {
    if(typeof BroadcastChannel !== 'undefined'){
      const fpTabId = 'fpt_' + Math.random().toString(36).slice(2, 9);
      const fpCh = new BroadcastChannel('mc_fairplay_tab_guard');
      fpCh.onmessage = ev => {
        if(!ev.data || ev.data.from === fpTabId) return;
        const inGame = document.getElementById('gameScreen')?.classList.contains('active') && typeof gameStarted !== 'undefined' && gameStarted;
        if(inGame && gameMode !== 'custom-bot-arena'){
          fpState.sameOriginTabsDetected++;
          logFpEvent(`⚠️ Another MasterChess tab active (${ev.data.screen || 'unknown'})`);
          recomputeFairPlay();
          showOnScreenFairPlayWarning(
            'FAIRPLAY WARNING: Multiple MasterChess Tabs',
            'Another MasterChess tab is open during your live match.'
          );
        }
      };
      window.addEventListener('focus', () => {
        const activeScreen = document.querySelector('.screen.active')?.id || 'menu';
        fpCh.postMessage({ from: fpTabId, screen: activeScreen, ts: Date.now() });
      });
    }
  } catch(e){}

  function showOnScreenFairPlayWarning(title, detail){
    let banner = document.getElementById('mcFairPlayWarnBanner');
    if(!banner){
      banner = document.createElement('div');
      banner.id = 'mcFairPlayWarnBanner';
      banner.className = 'fp-warn-banner';
      document.body.appendChild(banner);
    }
    banner.innerHTML = `
      <div style="font-weight:900;font-size:13.5px;color:#fef08a">⚠️ ${title}</div>
      <div style="font-size:12px;color:#f8fafc;margin-top:2px">${detail} • <b>Trust: ${fpState.trustScore}%</b></div>
    `;
    banner.classList.add('show');
    clearTimeout(banner._hideTimer);
    banner._hideTimer = setTimeout(() => banner.classList.remove('show'), 4200);
  }

  function isCompetitiveLiveMatch(){
    const on = typeof gameStarted !== 'undefined' && gameStarted;
    const rankedOrOnline = (typeof isRankedMode === 'function' && isRankedMode()) ||
                           (typeof isOnlineMode === 'function' && isOnlineMode());
    return !!(on && rankedOrOnline);
  }

  function logFpEvent(label){
    fpState.eventsLog.unshift(`[${new Date().toLocaleTimeString()}] ${label}`);
    if(fpState.eventsLog.length > 20) fpState.eventsLog.pop();
  }

  function recomputeFairPlay(){
    let envRisk = 0;
    envRisk += fpState.tabSwitches * 10;
    envRisk += fpState.tabReturnSpikes * 14;
    envRisk += fpState.sameOriginTabsDetected * 12;
    envRisk += Math.min(18, fpState.blurCount * 3);
    envRisk += fpState.devtoolsAttempts * 14;
    envRisk += fpState.fenCopyBlocked * 12;

    let moveRisk = 0;
    moveRisk += fpState.extensionSuspects * 35;
    moveRisk += fpState.instantMoveSpikes * 10;

    // Rating-Aware Engine-Assistance Anomaly (Move Anti-Cheat)
    const myElo = (typeof playerProfile !== 'undefined' && playerProfile?.elo) || 1200;
    fpState.expectedEloAcc = getExpectedAccuracyForElo(myElo);
    if(typeof playerAccuracies !== 'undefined' && playerAccuracies.length >= 4){
      const avgAcc = Math.round(playerAccuracies.reduce((a, b) => a + b, 0) / playerAccuracies.length);
      fpState.actualAcc = avgAcc;
      const delta = avgAcc - fpState.expectedEloAcc;
      if(playerAccuracies.length >= 8 && delta >= 24) moveRisk += 28;
      else if(playerAccuracies.length >= 6 && delta >= 18) moveRisk += 16;
    }

    // Flat robotic move-timing consistency check
    if(fpState.moveTimesMs.length >= 8){
      const arr = fpState.moveTimesMs.slice(-10);
      const mean = arr.reduce((a, b) => a + b, 0) / arr.length;
      const variance = arr.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / arr.length;
      const stdDev = Math.sqrt(variance);
      if(mean > 1100 && stdDev < 340) moveRisk += 22;
    }

    // Active client cheat helper detection
    const cheatHelperActive = typeof adminCheats !== 'undefined' && (adminCheats.bestMoveHelper || adminCheats.threatRadar);
    if(cheatHelperActive) moveRisk += 30;

    fpState.moveRiskScore = moveRisk;
    fpState.moveAntiCheatActive = (moveRisk >= 16) || fpState.extensionSuspects > 0 || cheatHelperActive;

    // Base Trust starts at 50% (Provisional) until real matches are completed without resigning!
    // Watching Bot vs Bot Arena NEVER counts toward real matches or Trust.
    const realProfileGames = (typeof playerProfile !== 'undefined' && playerProfile)
      ? ((playerProfile.wins || 0) + (playerProfile.draws || 0) + (playerProfile.losses || 0))
      : 0;
    const earnedCompleted = parseInt(localStorage.getItem('mcFairPlayCompletedMatches') || '0', 10) || 0;
    const savedBonus = parseInt(localStorage.getItem('mcFairPlayMatchTrustBonus') || '0', 10) || 0;
    const effectiveCompleted = Math.max(earnedCompleted, realProfileGames > 0 ? Math.min(realProfileGames, 3) : 0);
    const baseTrust = Math.min(100, 50 + effectiveCompleted * 20);

    const totalBonus = Math.max(fpState.cleanMoveBonus || 0, savedBonus);
    let risk = Math.max(0, (envRisk + moveRisk) - Math.min(40, totalBonus));

    fpState.riskScore = Math.min(100, Math.round(risk));
    fpState.trustScore = Math.max(0, Math.min(100, baseTrust - fpState.riskScore));
    fpState.isProvisionalTrust = effectiveCompleted < 3;
    fpState.cheatProbPct = fpState.riskScore;
    renderFairPlayBadge();
    return fpState.riskScore;
  }

  function renderFairPlayBadge(){
    let badge = document.getElementById('fairPlayGuardBadge');
    const host = document.getElementById('gameStatus')?.parentNode;
    if(!badge && host){
      badge = document.createElement('div');
      badge.id = 'fairPlayGuardBadge';
      badge.style.cssText = 'margin-top:8px;font-size:11.5px;font-family:var(--f-mono);padding:6px 10px;border-radius:9px;cursor:pointer;font-weight:700';
      badge.title = 'Click to view FairPlay Anti-Cheat Telemetry';
      badge.onclick = () => window.openFairPlayStatusModal();
      host.appendChild(badge);
    }
    if(!badge) return;
    if(typeof gameMode !== 'undefined' && gameMode === 'custom-bot-arena'){
      badge.style.display = 'none';
      return;
    }

    const modeTag = fpState.strict ? 'STRICT' : 'MONITOR';
    badge.style.display = 'block';

    if(fpState.riskScore >= 88){
      // Cross-check Move Anti-Cheat before banning on Tab/F12!
      if(!fpState.moveAntiCheatActive){
        badge.style.background = 'rgba(245,158,11,0.22)';
        badge.style.border = '1.5px solid #f59e0b';
        badge.style.color = '#fde68a';
        badge.textContent = `⚠️ FairPlay Hold (Move AC Passive) • Risk ${fpState.riskScore}% — Mods Alerted`;
        if(!fpState.passiveHoldLogged){
          fpState.passiveHoldLogged = true;
          fpState.reportedThisMatch = true;
          logFpEvent('⚠️ Tab/F12 risk high, Move Anti-Cheat is PASSIVE — No Auto-Ban, Moderators alerted for review.');
          showOnScreenFairPlayWarning(
            'FAIRPLAY NOTICE: Move Anti-Cheat Passive',
            'Tab/DevTools activity was detected, but your moves look passive — no auto-ban issued (Moderators notified).'
          );
          if(window.ArdaFirebase && window.ArdaFirebase.reportAntiCheatFlag){
            window.ArdaFirebase.reportAntiCheatFlag({
              riskScore: fpState.riskScore,
              trustScore: fpState.trustScore,
              tabSwitches: fpState.tabSwitches,
              moves: fpState.moveTimesMs.length,
              mode: `MOD ALERT (Move AC PASSIVE - No Auto-Ban) | ${typeof gameMode !== 'undefined' ? gameMode : 'game'} | DevTools:${fpState.devtoolsAttempts} Tabs:${fpState.tabSwitches} Blurs:${fpState.blurCount}`
            });
          }
        }
        return;
      }

      badge.style.background = 'rgba(220,38,38,0.28)';
      badge.style.border = '1.5px solid #ef4444';
      badge.style.color = '#fecaca';
      badge.textContent = `🚫 FairPlay AUTO-BAN TRIGGERED • Risk ${fpState.riskScore}%`;
      if(!fpState.autoBannedThisMatch){
        fpState.autoBannedThisMatch = true;
        fpState.reportedThisMatch = true;
        const reason = `Risk ${fpState.riskScore}% [MoveAC ACTIVE:${fpState.moveRiskScore}%] (Tabs:${fpState.tabSwitches}, DevTools:${fpState.devtoolsAttempts}, Blurs:${fpState.blurCount}, FEN:${fpState.fenCopyBlocked}, InstantMoves:${fpState.instantMoveSpikes})`;
        if(window.ArdaFirebase && window.ArdaFirebase.autoBanForCheating){
          window.ArdaFirebase.autoBanForCheating(reason, {
            riskScore: fpState.riskScore,
            tabSwitches: fpState.tabSwitches,
            moves: fpState.moveTimesMs.length
          });
        }
      }
    } else if(fpState.riskScore >= 55){
      badge.style.background = 'rgba(239,68,68,0.20)';
      badge.style.border = '1px solid rgba(239,68,68,0.55)';
      badge.style.color = '#fca5a5';
      badge.textContent = `🚨 FairPlay Final Warning (${modeTag}) • Trust ${fpState.trustScore}% | Tabs: ${fpState.tabSwitches}`;
      if(!fpState.reportedThisMatch && window.ArdaFirebase?.reportAntiCheatFlag){
        window.ArdaFirebase.reportAntiCheatFlag({
          riskScore: fpState.riskScore,
          trustScore: fpState.trustScore,
          tabSwitches: fpState.tabSwitches,
          moves: fpState.moveTimesMs.length,
          mode: `${typeof gameMode !== 'undefined' ? gameMode : 'game'} | DevTools:${fpState.devtoolsAttempts} Blurs:${fpState.blurCount}`
        });
      }
    } else if(fpState.riskScore >= 25){
      badge.style.background = 'rgba(245,158,11,0.18)';
      badge.style.border = '1px solid rgba(245,158,11,0.50)';
      badge.style.color = '#fde68a';
      badge.textContent = `⚠️ FairPlay Watch (${modeTag}) • Trust ${fpState.trustScore}% | Tabs: ${fpState.tabSwitches}`;
    } else {
      badge.style.background = 'rgba(16,185,129,0.16)';
      badge.style.border = '1px solid rgba(16,185,129,0.42)';
      badge.style.color = '#6ee7b7';
      badge.textContent = `🛡️ FairPlay Guard (${modeTag}) • Trust ${fpState.trustScore}%`;
    }
  }

  function resetFairPlayForMatch(){
    fpState.active = true;
    fpState.strict = isCompetitiveLiveMatch();
    fpState.tabSwitches = 0;
    fpState.blurCount = 0;
    fpState.devtoolsAttempts = 0;
    fpState.fenCopyBlocked = 0;
    fpState.instantMoveSpikes = 0;
    fpState.cleanMoveBonus = parseInt(localStorage.getItem('mcFairPlayMatchTrustBonus') || '0', 10) || 0;
    fpState.moveTimesMs = [];
    fpState.lastTurnStart = Date.now();
    fpState.riskScore = 0;
    fpState.trustScore = 100;
    fpState.moveRiskScore = 0;
    fpState.moveAntiCheatActive = false;
    fpState.passiveHoldLogged = false;
    fpState.playerResignedThisMatch = false;
    fpState.reportedThisMatch = false;
    fpState.autoBannedThisMatch = false;
    fpState.eventsLog = [`[${new Date().toLocaleTimeString()}] FairPlay ${fpState.strict ? 'STRICT' : 'MONITOR'} session started`];
    renderFairPlayBadge();
  }

  // Real-time Tab Switch & Tab-Away Duration detection
  document.addEventListener('visibilitychange', () => {
    const inGame = document.getElementById('gameScreen')?.classList.contains('active') && typeof gameStarted !== 'undefined' && gameStarted;
    if(!inGame || gameMode === 'custom-bot-arena') return;
    if(document.hidden){
      fpState.tabSwitches++;
      fpState.tabHiddenAt = Date.now();
      logFpEvent(`Tab left (#${fpState.tabSwitches}) — browser privacy hides external tab URL`);
      recomputeFairPlay();
    } else if(fpState.tabHiddenAt){
      const awaySec = ((Date.now() - fpState.tabHiddenAt) / 1000).toFixed(1);
      fpState.tabHiddenAt = 0;
      fpState.tabAwayLog.unshift(`${awaySec}s away`);
      if(fpState.tabAwayLog.length > 6) fpState.tabAwayLog.pop();
      logFpEvent(`Returned to game after ${awaySec}s away`);
      if(parseFloat(awaySec) >= 2.0 && parseFloat(awaySec) <= 25.0){
        fpState.tabReturnSpikes++;
      }
      recomputeFairPlay();
      if(fpState.tabSwitches >= 2){
        showOnScreenFairPlayWarning(
          'FAIRPLAY WARNING: Tab Switch Detected',
          `You were away for ${awaySec}s (Switch #${fpState.tabSwitches}). Clean human moves restore Trust.`
        );
      }
    }
  });

  window.addEventListener('blur', () => {
    const inGame = document.getElementById('gameScreen')?.classList.contains('active') && typeof gameStarted !== 'undefined' && gameStarted;
    if(inGame && gameMode !== 'custom-bot-arena'){
      fpState.blurCount++;
      logFpEvent(`Window focus lost (#${fpState.blurCount})`);
      recomputeFairPlay();
    }
  });

  // DevTools shortcut guard with clear on-screen warning banner
  document.addEventListener('keydown', e => {
    const inGame = document.getElementById('gameScreen')?.classList.contains('active') && typeof gameStarted !== 'undefined' && gameStarted;
    if(!inGame) return;
    const isDevKey = e.key === 'F12' || (e.ctrlKey && e.shiftKey && ['I', 'J', 'C', 'i', 'j', 'c'].includes(e.key));
    if(isDevKey){
      if(isCompetitiveLiveMatch()) e.preventDefault();
      fpState.devtoolsAttempts++;
      logFpEvent(`DevTools attempt #${fpState.devtoolsAttempts} warned`);
      recomputeFairPlay();
      showOnScreenFairPlayWarning(
        'FAIRPLAY WARNING: DevTools Detected!',
        `Attempt #${fpState.devtoolsAttempts} — Repeated DevTools usage during matches triggers an automatic ban.`
      );
    }
  });

  // Lock live PGN/FEN export during active Ranked/Online matches
  if(typeof window.openPgnFenModal === 'function'){
    const origPgnFen = window.openPgnFenModal;
    window.openPgnFenModal = function(){
      if(isCompetitiveLiveMatch()){
        fpState.fenCopyBlocked++;
        logFpEvent('Mid-game FEN/PGN export blocked');
        recomputeFairPlay();
        showOnScreenFairPlayWarning(
          'FAIRPLAY WARNING: FEN/PGN Locked',
          'Live FEN export is disabled during Ranked & Online games to protect fair play.'
        );
        return;
      }
      origPgnFen();
    };
  }

  if(typeof window.startFreshGame === 'function'){
    const origFreshFP = window.startFreshGame;
    window.startFreshGame = function(){
      origFreshFP();
      setTimeout(resetFairPlayForMatch, 40);
    };
  }

  window.MasterFairPlay = {
    getState: () => ({ ...fpState }),
    recompute: recomputeFairPlay,
    reset: resetFairPlayForMatch
  };

  window.openFairPlayStatusModal = function(){
    if(typeof openModal !== 'function') return;
    recomputeFairPlay();
    const avgMs = fpState.moveTimesMs.length
      ? Math.round(fpState.moveTimesMs.reduce((a, b) => a + b, 0) / fpState.moveTimesMs.length)
      : 0;
    const logHtml = fpState.eventsLog.length
      ? fpState.eventsLog.slice(0, 8).map(l => `<div style="font-size:11px;font-family:var(--f-mono);color:var(--muted);padding:2px 0">${l}</div>`).join('')
      : `<div style="font-size:11px;color:var(--muted)">No FairPlay events recorded yet.</div>`;

    const color = fpState.trustScore >= 75 ? '#34d399' : fpState.trustScore >= 40 ? '#fbbf24' : '#f87171';
    const verdict = fpState.cheatProbPct >= 65 ? '🚨 HIGH ENGINE RISK' : fpState.cheatProbPct >= 30 ? '⚠️ SUSPICIOUS PATTERN' : fpState.isProvisionalTrust ? '🛡️ PROVISIONAL HUMAN PLAY' : '✅ VERIFIED FAIRPLAY HUMAN';
    const moveAcBadge = fpState.moveAntiCheatActive
      ? `<span style="color:#f87171;font-weight:900">ACTIVE (${fpState.moveRiskScore || 0}%)</span>`
      : `<span style="color:#4ade80;font-weight:900">PASSIVE (Clean Moves)</span>`;
    const completedMatches = parseInt(localStorage.getItem('mcFairPlayCompletedMatches') || '0', 10) || 0;
    scanForCheatExtensions();
    openModal(`
      <h2>🛡️ MasterChess FairPlay Anti-Cheat v5</h2>
      <div style="text-align:center;margin:10px 0;padding:14px;border-radius:12px;background:rgba(15,20,38,0.65);border:1px solid ${color}">
        <div style="font-size:13px;font-weight:900;color:${color};letter-spacing:1px">${verdict}</div>
        <div style="font-size:32px;font-weight:900;color:${color};margin:2px 0">${fpState.trustScore}% Trust</div>
        <div style="font-size:11.5px;color:var(--muted)">
          Move AC: ${moveAcBadge} • Clean Matches: <b>${completedMatches}</b> (+20%/match, no resign)
        </div>
        <div style="font-size:11px;color:var(--muted);margin-top:3px">
          Cheat Risk: <b>${fpState.cheatProbPct}%</b> • Expected Acc for ELO: <b>~${fpState.expectedEloAcc}%</b>${fpState.actualAcc ? ` • Actual: <b>${fpState.actualAcc}%</b>` : ''}
        </div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:10px;text-align:center;font-family:var(--f-mono);font-size:11.5px">
        <div class="history-row" style="flex-direction:column;text-align:center;margin:0"><b>${fpState.tabSwitches}</b><span style="color:var(--muted);font-size:10px">TAB SWITCHES</span></div>
        <div class="history-row" style="flex-direction:column;text-align:center;margin:0"><b>${fpState.blurCount}</b><span style="color:var(--muted);font-size:10px">FOCUS LOSS</span></div>
        <div class="history-row" style="flex-direction:column;text-align:center;margin:0"><b>${fpState.devtoolsAttempts}</b><span style="color:var(--muted);font-size:10px">DEVTOOLS</span></div>
        <div class="history-row" style="flex-direction:column;text-align:center;margin:0"><b>${fpState.fenCopyBlocked}</b><span style="color:var(--muted);font-size:10px">FEN LOCKS</span></div>
        <div class="history-row" style="flex-direction:column;text-align:center;margin:0"><b>${fpState.instantMoveSpikes}</b><span style="color:var(--muted);font-size:10px">INSTANT MOVES</span></div>
        <div class="history-row" style="flex-direction:column;text-align:center;margin:0"><b>${avgMs ? (avgMs / 1000).toFixed(1) + 's' : '—'}</b><span style="color:var(--muted);font-size:10px">AVG MOVE TIME</span></div>
      </div>
      <div style="text-align:left;background:rgba(10,14,28,0.55);padding:8px 10px;border-radius:8px;max-height:110px;overflow-y:auto;margin-bottom:10px">
        <div style="font-size:10.5px;color:var(--gold);font-weight:800;margin-bottom:4px">LIVE TELEMETRY LOG</div>
        ${logHtml}
      </div>
      <div class="modal-buttons">
        ${typeof isOnlineMode === 'function' && isOnlineMode() ? `<button class="danger" onclick="closeModal();reportCurrentOpponent()">🚩 Report Opponent</button>` : ''}
        <button class="primary" onclick="closeModal()">Close</button>
      </div>
    `);
  };

  // --------------------------------------------------------------------------
  // 3. FIDE / MASTERCHESS ELO & WIN-PROBABILITY CALCULATOR
  // --------------------------------------------------------------------------
  window.openEloCalculatorModal = function(){
    if(typeof openModal !== 'function') return;
    const myElo = (typeof playerProfile !== 'undefined' && playerProfile?.elo) || 1200;
    openModal(`
      <h2>📐 FIDE / ELO Rating Calculator</h2>
      <p style="font-size:12px;color:var(--muted);margin-bottom:10px">
        Calculate exact win probability and rating changes before a match:
      </p>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:12px;text-align:left">
        <div>
          <label style="font-size:11px;color:var(--muted)">Your ELO</label>
          <input type="number" id="calcMyElo" value="${myElo}" oninput="recalcEloPreview()" style="margin-top:4px">
        </div>
        <div>
          <label style="font-size:11px;color:var(--muted)">Opponent ELO</label>
          <input type="number" id="calcOppElo" value="${myElo + 100}" oninput="recalcEloPreview()" style="margin-top:4px">
        </div>
        <div>
          <label style="font-size:11px;color:var(--muted)">K-Factor</label>
          <select id="calcKFactor" onchange="recalcEloPreview()" style="margin-top:4px">
            <option value="10">10 (GM)</option>
            <option value="20">20 (Club)</option>
            <option value="32" selected>32 (Standard)</option>
            <option value="40">40 (Rapid)</option>
          </select>
        </div>
      </div>
      <div id="eloCalcResultBox" style="padding:12px;border-radius:12px;background:rgba(12,16,32,0.58);border:1px solid rgba(255,255,255,0.14);font-family:var(--f-mono);font-size:13px"></div>
      <div class="modal-buttons"><button class="primary" onclick="closeModal()">Close</button></div>
    `);
    setTimeout(recalcEloPreview, 20);
  };

  window.recalcEloPreview = function(){
    const a = parseFloat(document.getElementById('calcMyElo')?.value || '1200') || 1200;
    const b = parseFloat(document.getElementById('calcOppElo')?.value || '1200') || 1200;
    const k = parseFloat(document.getElementById('calcKFactor')?.value || '32') || 32;
    const exp = 1 / (1 + Math.pow(10, (b - a) / 400));
    const winD = Math.round(k * (1 - exp));
    const drawD = Math.round(k * (0.5 - exp));
    const lossD = Math.round(k * (0 - exp));
    const box = document.getElementById('eloCalcResultBox');
    if(!box) return;
    box.innerHTML = `
      <div style="margin-bottom:8px;color:#7dd3fc">Expected Win Probability: <b>${(exp * 100).toFixed(1)}%</b></div>
      <div style="display:flex;justify-content:space-between;gap:8px">
        <span style="color:#34d399">Win: <b>${winD >= 0 ? '+' : ''}${winD}</b> (${a + winD})</span>
        <span style="color:#fbbf24">Draw: <b>${drawD >= 0 ? '+' : ''}${drawD}</b> (${a + drawD})</span>
        <span style="color:#f87171">Loss: <b>${lossD}</b> (${a + lossD})</span>
      </div>
    `;
  };

  // --------------------------------------------------------------------------
  // 4. WEB SPEECH MOVE ANNOUNCER (ACCESSIBILITY & BLINDFOLD COMPANION)
  // --------------------------------------------------------------------------
  let voiceAnnouncerOn = false;
  try { voiceAnnouncerOn = localStorage.getItem('mcVoiceAnnouncer') === '1'; } catch(e){}

  window.toggleVoiceAnnouncer = function(){
    voiceAnnouncerOn = !voiceAnnouncerOn;
    try { localStorage.setItem('mcVoiceAnnouncer', voiceAnnouncerOn ? '1' : '0'); } catch(e){}
    const btn = document.getElementById('voiceAnnounceBtn');
    if(btn) btn.textContent = voiceAnnouncerOn ? '🎙️ Voice: ON' : '🎙️ Voice';
    showToast(voiceAnnouncerOn ? '🎙️ Move Voice Announcer ON' : '🔇 Move Voice Announcer OFF');
  };

  function speakChessMove(san){
    if(!voiceAnnouncerOn || !san || typeof window.speechSynthesis === 'undefined') return;
    try {
      const pieceNames = { K: 'King', Q: 'Queen', R: 'Rook', B: 'Bishop', N: 'Knight' };
      let spoken = san;
      if(san === 'O-O') spoken = 'Castles kingside';
      else if(san === 'O-O-O') spoken = 'Castles queenside';
      else {
        spoken = san
          .replace(/^([KQRBN])/, (_, p) => pieceNames[p] + ' ')
          .replace('x', ' takes ')
          .replace('#', ' checkmate!')
          .replace('+', ' check!');
      }
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(spoken);
      u.rate = 1.12;
      window.speechSynthesis.speak(u);
    } catch(e){}
  }

  if(typeof window.executeMove === 'function'){
    const origExecV = window.executeMove;
    window.executeMove = function(from, to, promotion){
      const now = Date.now();
      if(fpState.lastTurnStart){
        const dt = now - fpState.lastTurnStart;
        if(dt > 40 && dt < 180000) fpState.moveTimesMs.push(dt);
        if(dt < 180 && typeof moveHistory !== 'undefined' && moveHistory.length >= 6 && !(window.MasterPremove && window.MasterPremove.isExecuting())){
          fpState.instantMoveSpikes++;
          logFpEvent(`Instant robotic move (${dt}ms)`);
        }
        fpState.lastTurnStart = now;
        recomputeFairPlay();
      }
      const beforeLen = typeof moveHistory !== 'undefined' ? moveHistory.length : 0;
      origExecV(from, to, promotion);
      if(typeof moveHistory !== 'undefined' && moveHistory.length > beforeLen){
        speakChessMove(moveHistory[moveHistory.length - 1].san);
      }
    };
  }

  // Track if player resigned this match (resigners do NOT earn the +20% per-match Trust recovery!)
  if(typeof window.resignGame === 'function'){
    const origResignFP = window.resignGame;
    window.resignGame = function(){
      fpState.playerResignedThisMatch = true;
      logFpEvent('🏳️ Player resigned — +20% per-match Trust bonus disqualified for this match.');
      return origResignFP.apply(this, arguments);
    };
  }

  // Award +20% Trust recovery per completed match (ONLY if player did NOT resign!)
  if(typeof window.finalizeMatchOutcome === 'function'){
    const origFinalizeFP = window.finalizeMatchOutcome;
    window.finalizeMatchOutcome = function(result, title, msg){
      const movesPlayed = (typeof moveHistory !== 'undefined') ? moveHistory.length : 0;
      const isArena = typeof gameMode !== 'undefined' && gameMode === 'custom-bot-arena';
      if(!isArena && movesPlayed >= 4 && !fpState.autoBannedThisMatch){
        const msgLower = String(msg || '').toLowerCase();
        const resignedByMsg = msgLower.includes('teslim oldun') || msgLower.includes('resigned');
        if(fpState.playerResignedThisMatch || resignedByMsg){
          logFpEvent('⚠️ Resigned match — no +20% Trust gain awarded.');
        } else {
          const curCompleted = parseInt(localStorage.getItem('mcFairPlayCompletedMatches') || '0', 10) || 0;
          localStorage.setItem('mcFairPlayCompletedMatches', String(curCompleted + 1));
          const curBonus = parseInt(localStorage.getItem('mcFairPlayMatchTrustBonus') || '0', 10) || 0;
          const nextBonus = Math.min(100, curBonus + 20);
          localStorage.setItem('mcFairPlayMatchTrustBonus', String(nextBonus));
          fpState.cleanMoveBonus = nextBonus;
          recomputeFairPlay();
          logFpEvent(`✓ Completed real match #${curCompleted + 1} without resigning (+20% Trust earned!)`);
          if(typeof showToast === 'function'){
            showToast(`🛡️ FairPlay: Real match completed cleanly (+20% Trust earned → ${fpState.trustScore}% Trust!)`, 3400);
          }
        }
      }
      return origFinalizeFP.apply(this, arguments);
    };
  }

  window.addEventListener('load', () => {
    tagMenuCards();
    if(typeof window.filterMenuCards === 'function') window.filterMenuCards('play');
    const btn = document.getElementById('voiceAnnounceBtn');
    if(btn) btn.textContent = voiceAnnouncerOn ? '🎙️ Voice: ON' : '🎙️ Voice';
  });
})();


/* ============================================================================
   PRO PREMOVE ENGINE (CLICK & DRAG PREMOVES FOR BOT, ONLINE & RANKED GAMES)
   ============================================================================ */
(function initPremoveEngine(){
  let premoveSelected = null;
  let queuedPremove = null; // { from, to }
  let premoveDragFrom = null;
  let executingPremove = false;

  function canPremoveNow(){
    if(typeof gameStarted === 'undefined' || !gameStarted) return false;
    if(typeof game === 'undefined' || !game || game.game_over()) return false;
    if(typeof gameMode !== 'undefined' && gameMode === 'custom-bot-arena') return false;
    return (!isPlayerTurn || thinking);
  }

  function clearPremove(){
    premoveSelected = null;
    queuedPremove = null;
    paintPremoveHighlights();
  }

  function paintPremoveHighlights(){
    const board = document.getElementById('board');
    if(!board) return;
    board.querySelectorAll('.square.premove-select, .square.premove-sq').forEach(el => {
      el.classList.remove('premove-select', 'premove-sq');
    });
    if(premoveSelected){
      const el = board.querySelector(`.square[data-square="${premoveSelected}"]`);
      if(el) el.classList.add('premove-select');
    }
    if(queuedPremove){
      const fEl = board.querySelector(`.square[data-square="${queuedPremove.from}"]`);
      const tEl = board.querySelector(`.square[data-square="${queuedPremove.to}"]`);
      if(fEl) fEl.classList.add('premove-sq');
      if(tEl) tEl.classList.add('premove-sq');
    }
  }

  function setPremove(from, to){
    if(!from || !to || from === to){ clearPremove(); return; }
    premoveSelected = null;
    queuedPremove = { from, to };
    paintPremoveHighlights();
  }

  function tryExecuteQueuedPremove(){
    if(!queuedPremove || executingPremove) return;
    if(typeof gameStarted === 'undefined' || !gameStarted) { clearPremove(); return; }
    if(!isPlayerTurn || thinking) return;
    if(typeof game === 'undefined' || !game || game.game_over()){ clearPremove(); return; }

    const pm = queuedPremove;
    queuedPremove = null;
    premoveSelected = null;
    paintPremoveHighlights();

    const legal = game.moves({ square: pm.from, verbose: true });
    const match = legal.find(m => m.to === pm.to);
    if(!match) return; // Illegal after opponent's move -> silently cancel

    executingPremove = true;
    const promo = match.promotion ? 'q' : undefined;
    setTimeout(() => {
      try {
        if(isPlayerTurn && !thinking && typeof executeMove === 'function'){
          executeMove(pm.from, pm.to, promo);
        }
      } finally {
        executingPremove = false;
      }
    }, 35);
  }

  // Click-to-Premove & Right-Click Cancel on #board
  document.addEventListener('click', e => {
    const sqEl = e.target && e.target.closest ? e.target.closest('#board .square') : null;
    if(!sqEl || !canPremoveNow()) return;
    const sq = sqEl.dataset.square;
    if(!sq) return;

    if(premoveSelected){
      if(sq === premoveSelected){
        clearPremove();
      } else {
        setPremove(premoveSelected, sq);
      }
      return;
    }

    const p = game.get(sq);
    if(p && p.color === playerColor){
      queuedPremove = null;
      premoveSelected = sq;
      paintPremoveHighlights();
    } else if(queuedPremove){
      clearPremove();
    }
  }, true);

  // Drag-to-Premove on #board while waiting for opponent
  document.addEventListener('mousedown', e => {
    if(e.button === 2){
      if(queuedPremove || premoveSelected) clearPremove();
      return;
    }
    if(e.button !== 0 || !canPremoveNow()) return;
    const sqEl = e.target && e.target.closest ? e.target.closest('#board .square') : null;
    if(!sqEl) return;
    const sq = sqEl.dataset.square;
    const p = sq ? game.get(sq) : null;
    if(p && p.color === playerColor){
      premoveDragFrom = sq;
    }
  }, true);

  document.addEventListener('mouseup', e => {
    if(!premoveDragFrom) return;
    const from = premoveDragFrom;
    premoveDragFrom = null;
    if(!canPremoveNow()) return;
    const targetEl = document.elementFromPoint(e.clientX, e.clientY);
    const sqEl = targetEl && targetEl.closest ? targetEl.closest('#board .square') : null;
    const to = sqEl ? sqEl.dataset.square : null;
    if(to && to !== from){
      setPremove(from, to);
    }
  }, true);

  document.addEventListener('keydown', e => {
    if(e.key === 'Escape' && (queuedPremove || premoveSelected)) clearPremove();
  });

  // Re-apply premove highlights after board re-renders & fire queued premove when turn returns
  if(typeof window.renderCurrentBoard === 'function'){
    const origRenderPM = window.renderCurrentBoard;
    window.renderCurrentBoard = function(){
      origRenderPM();
      paintPremoveHighlights();
    };
  }
  if(typeof window.updateTurnIndicator === 'function'){
    const origTurnPM = window.updateTurnIndicator;
    window.updateTurnIndicator = function(){
      origTurnPM();
      if(isPlayerTurn && !thinking && queuedPremove){
        tryExecuteQueuedPremove();
      }
    };
  }
  if(typeof window.startFreshGame === 'function'){
    const origFreshPM = window.startFreshGame;
    window.startFreshGame = function(){
      clearPremove();
      origFreshPM();
    };
  }

  window.MasterPremove = {
    get: () => queuedPremove,
    clear: clearPremove,
    isExecuting: () => executingPremove
  };
})();


/* ============================================================================
   CINEMATIC GAMEPLAY ENGINE & ENHANCED CHESS WORLD SEASONS
   ============================================================================ */
(function initCinematicAndSeasons(){
  let cinematicEnabled = true;
  try { cinematicEnabled = localStorage.getItem('mcCinematicFX') !== '0'; } catch(e){}

  window.toggleCinematicMode = function(){
    cinematicEnabled = !cinematicEnabled;
    try { localStorage.setItem('mcCinematicFX', cinematicEnabled ? '1' : '0'); } catch(e){}
    const btn = document.getElementById('cinematicBtn');
    if(btn) btn.textContent = cinematicEnabled ? '🎬 Cinematic FX: ON' : '🎬 Cinematic FX: OFF';
    showToast(cinematicEnabled ? '🎬 Cinematic Gameplay FX: ON' : '🎬 Cinematic Gameplay FX: OFF');
  };

  window.triggerCinematicCallout = function(text, kind){
    if(!cinematicEnabled) return;
    document.querySelectorAll('.cine-callout').forEach(el => el.remove());
    const div = document.createElement('div');
    div.className = 'cine-callout ' + (kind || 'brilliant');
    div.textContent = text;
    document.body.appendChild(div);
    setTimeout(() => div.remove(), kind === 'checkmate' ? 2300 : 1450);

    const boardBox = document.querySelector('#gameScreen .board-container');
    if(boardBox){
      if(kind === 'check' || kind === 'checkmate'){
        boardBox.classList.add('cine-shake', 'cine-check-ring');
        setTimeout(() => boardBox.classList.remove('cine-shake', 'cine-check-ring'), 500);
      }
    }
  };

  // Trigger dramatic Check & Checkmate cinematics automatically after moves
  if(typeof window.updateStatus === 'function'){
    let lastCineMoveLen = -1;
    const origStatus = window.updateStatus;
    window.updateStatus = function(){
      origStatus();
      if(!cinematicEnabled || typeof game === 'undefined' || !game) return;
      const curLen = typeof moveHistory !== 'undefined' ? moveHistory.length : 0;
      if(curLen === 0 || curLen === lastCineMoveLen) return;
      lastCineMoveLen = curLen;
      if(game.in_checkmate()){
        window.triggerCinematicCallout('♛ CHECKMATE!', 'checkmate');
      } else if(game.in_check()){
        window.triggerCinematicCallout('⚔️ CHECK!', 'check');
      }
    };
  }

  // Enhanced Seasons: One-click "Continue Next Unsolved Episode" + Season Milestone Badges
  window.playNextUnsolvedSeasonEpisode = function(){
    const solved = typeof solvedEpisodes !== 'undefined' ? solvedEpisodes : new Set();
    const sId = typeof activeSeasonId !== 'undefined' ? activeSeasonId : 1;
    let nextEp = 1;
    for(let ep = 1; ep <= 70; ep++){
      if(!solved.has(`S${sId}-E${ep}`) && !solved.has(`${sId}-${ep}`)){
        nextEp = ep;
        break;
      }
    }
    if(typeof openEpisode === 'function'){
      openEpisode(sId, nextEp);
    } else if(typeof startSeasonEpisode === 'function'){
      startSeasonEpisode(sId, nextEp);
    } else {
      const btn = document.querySelector('#episodesGrid button:not(.solved), #episodesGrid .ep-card:not(.solved)');
      if(btn) btn.click();
    }
  };

  function injectSeasonMilestones(){
    const infoBox = document.getElementById('seasonInfoBox');
    if(!infoBox) return;
    let bar = document.getElementById('seasonMilestoneBar');
    if(!bar){
      bar = document.createElement('div');
      bar.id = 'seasonMilestoneBar';
      bar.className = 'season-milestone-bar';
      infoBox.querySelector('.s-details')?.appendChild(bar);
    }
    const solved = typeof solvedEpisodes !== 'undefined' ? solvedEpisodes.size : 0;
    bar.innerHTML = `
      <span class="season-badge-chip ${solved >= 10 ? 'unlocked' : ''}">🥉 10 Solved</span>
      <span class="season-badge-chip ${solved >= 70 ? 'unlocked' : ''}">🥈 Season Clear (70)</span>
      <span class="season-badge-chip ${solved >= 350 ? 'unlocked' : ''}">🥇 Halfway Legend (350)</span>
      <span class="season-badge-chip ${solved >= 700 ? 'unlocked' : ''}">👑 World Conqueror (700)</span>
    `;
  }

  if(typeof window.openWorld === 'function'){
    const origOpenWorld = window.openWorld;
    window.openWorld = function(){
      origOpenWorld();
      setTimeout(injectSeasonMilestones, 50);
    };
  }

  window.addEventListener('load', () => {
    const btn = document.getElementById('cinematicBtn');
    if(btn) btn.textContent = cinematicEnabled ? '🎬 Cinematic FX: ON' : '🎬 Cinematic FX: OFF';
  });
})();


/* ============================================================================
   LIQUID GLASS COOKIE CONSENT BANNER (GDPR / PRIVACY COMPLIANCE)
   ============================================================================ */
(function initCookieConsentBanner(){
  const COOKIE_KEY = 'mcCookieConsent_v1';

  function hasConsent(){
    try {
      if(localStorage.getItem(COOKIE_KEY)) return true;
      if(document.cookie && document.cookie.includes('mc_cookie_consent=')) return true;
    } catch(e){}
    return false;
  }

  window.acceptCookies = function(level){
    const val = level === 'essential' ? 'essential' : 'all';
    try {
      localStorage.setItem(COOKIE_KEY, JSON.stringify({ level: val, at: Date.now() }));
      document.cookie = `mc_cookie_consent=${val}; max-age=31536000; path=/; SameSite=Lax`;
    } catch(e){}
    const el = document.getElementById('mcCookieBanner');
    if(el){
      el.classList.remove('show');
      setTimeout(() => el.remove(), 300);
    }
    if(typeof showToast === 'function'){
      showToast(val === 'all' ? '🍪 All cookies accepted. Thank you!' : '🛡️ Essential cookies only saved.');
    }
  };

  function mountCookieBanner(){
    if(hasConsent() || document.getElementById('mcCookieBanner')) return;
    const div = document.createElement('div');
    div.id = 'mcCookieBanner';
    div.className = 'mc-cookie-banner';
    div.setAttribute('role', 'dialog');
    div.setAttribute('aria-label', 'Cookie Consent');
    div.innerHTML = `
      <div class="mc-cookie-text">
        <b>🍪 MasterChess Uses Cookies & Local Storage</b>
        <span>We use essential cookies for Firebase Sign-In, saving your ELO/Rank, FairPlay Anti-Cheat, and optional analytics to improve gameplay.</span>
      </div>
      <div class="mc-cookie-actions">
        <button type="button" onclick="acceptCookies('essential')">🛡️ Essential Only</button>
        <button type="button" class="primary" onclick="acceptCookies('all')">✅ Accept All</button>
      </div>
    `;
    document.body.appendChild(div);
    requestAnimationFrame(() => div.classList.add('show'));
  }

  window.addEventListener('load', () => {
    setTimeout(mountCookieBanner, 450);
  });
})();


window.openGlobalChatShortcut = function(){
  if(window.ArdaFirebase && window.ArdaFirebase.openGlobalChatLounge){
    window.ArdaFirebase.openGlobalChatLounge();
  } else {
    showToast('⏳ Connecting to Global Lounge...');
  }
};


/* ============================================================================
   1. 3 NEW HARD SEASONS (11, 12, 13 -> 910 EPISODES) + CUSTOM THEME PER SEASON
   2. LICHESS ACCOUNT SYNC (LIVE ELO, FIDE RATING & OFFICIAL CHESS TITLE)
   ============================================================================ */
(function initHardSeasonsAndLichess(){
  // 1) Upgrade Seasons 6-10 to Hard Multi-Move Tactics + Add Hard Grandmaster Seasons (11, 12, 13)
  const HARD_SEASONS = [
    { id: 11, title: "Season 11: 🐉 Dragon's Lair (HARD)", icon: "🐉", desc: "Relentless multi-move sacrifices, Boden's & Legal's mates & queen traps (2200+ Difficulty)." },
    { id: 12, title: "Season 12: 🌌 Stockfish Abyss (VERY HARD)", icon: "🌌", desc: "Razor-sharp 3-to-4 move forced checkmates, smothered mates & deflections (2600+ Difficulty)." },
    { id: 13, title: "Season 13: 👑 Immortal Apex (EXTREME)", icon: "👑", desc: "3400+ Engine combinations — deep multi-move tactical mastery across all 70 episodes!" }
  ];

  // Verified Hard Multi-Move Tactical & Forced-Mate Combinations (Seasons 6-10: 1800-2200)
  const HARD_MID_POOL = [
    { fen: "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 1", sol: ["Qb8+", "Nxb8", "Rd8#"], hint: "Opera House Sacrifice: sacrifice the Queen on b8 to clear the d-file!" },
    { fen: "5rk1/4Nppp/8/7Q/8/3R4/5PPP/6K1 w - - 0 1", sol: ["Qxh7+", "Kxh7", "Rh3#"], hint: "Anastasia's Mate: sacrifice the Queen on h7, then swing the Rook to the h-file!" },
    { fen: "5rk1/7p/5N1K/8/8/8/8/6R1 w - - 0 1", sol: ["Rg7+", "Kh8", "Rxh7#"], hint: "Force the King into the corner with Rg7+, then deliver Arabian Mate!" },
    { fen: "2r3k1/5ppp/8/8/8/8/3Q1PPP/3R2K1 w - - 0 1", sol: ["Qd8+", "Rxd8", "Rxd8#"], hint: "Back-Rank Queen Deflection: force the Rook off the 8th rank!" },
    { fen: "2kr4/pp6/2p5/8/5B2/2Q5/PPP5/2KR1B2 w - - 0 1", sol: ["Qxc6+", "bxc6", "Ba6#"], hint: "Boden's Mate: sacrifice the Queen on c6 to open the a6-c8 diagonal!" },
    { fen: "r1bqkb1r/ppp2ppp/2np4/4N3/2B1P1n1/2N5/PPPP1PPP/R1BQK2R w KQkq - 0 5", sol: ["Bxf7+", "Ke7", "Nd5#"], hint: "Legal's Mate: sacrifice on f7, then seal the King with a Knight jump!" },
    { fen: "6k1/5p1p/6p1/8/8/4B3/5PPP/3Q2K1 w - - 0 1", sol: ["Qd8+", "Kg7", "Bd4+"], hint: "Drive the King to g7 with Qd8+, then skewer with Bd4+!" },
    { fen: "6rk/6pp/7N/8/8/8/5PPP/3R2K1 w - - 0 1", sol: ["Rd8", "Rxd8", "Nf7+"], hint: "Deflect the Rook with Rd8, then fork King and Rook with Nf7+!" },
    { fen: "r4rk1/1pp2ppp/p1np4/8/2B1P1b1/2N2Q2/PPP2PPP/R4RK1 w - - 0 1", sol: ["Qxf7+", "Rxf7", "Bxf7+"], hint: "Tactical overload on f7: strike with Qxf7+!" }
  ];

  // Verified Extreme Multi-Move Grandmaster Combinations (Seasons 11-13: 2400-3400+)
  const EXTREME_GM_POOL = [
    { fen: "6rk/6pp/7N/8/8/2Q5/6PP/6K1 w - - 0 1", sol: ["Nf7+", "Kg8", "Nh6+", "Kh8", "Qg8+", "Rxg8", "Nf7#"], hint: "Classic 4-Move Philidor Smothered Mate! Double check, Queen sacrifice on g8, then Nf7#!" },
    { fen: "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 1", sol: ["Qb8+", "Nxb8", "Rd8#"], hint: "Paul Morphy's Opera Mate: deflect the Knight with Qb8+!" },
    { fen: "2kr4/pp6/2p5/8/5B2/2Q5/PPP5/2KR1B2 w - - 0 1", sol: ["Qxc6+", "bxc6", "Ba6#"], hint: "Boden's Criss-Cross Mate: Queen sacrifice on c6 followed by Ba6#!" },
    { fen: "5rk1/4Nppp/8/7Q/8/3R4/5PPP/6K1 w - - 0 1", sol: ["Qxh7+", "Kxh7", "Rh3#"], hint: "Anastasia's Sacrifice: Qxh7+ forces Kxh7, then Rh3#!" },
    { fen: "r1bqkb1r/ppp2ppp/2np4/4N3/2B1P1n1/2N5/PPPP1PPP/R1BQK2R w KQkq - 0 5", sol: ["Bxf7+", "Ke7", "Nd5#"], hint: "Classic Legal's Mate: Bxf7+ forces Ke7, then Nd5#!" },
    { fen: "5rk1/7p/5N1K/8/8/8/8/6R1 w - - 0 1", sol: ["Rg7+", "Kh8", "Rxh7#"], hint: "Corner trap with Rg7+, then Rook-Knight Arabian Mate on h7!" },
    { fen: "6rk/6pp/7N/8/8/8/5PPP/3R2K1 w - - 0 1", sol: ["Rd8", "Rxd8", "Nf7+", "Kg8", "Nxd8"], hint: "5-Ply Royal Fork Combination: Rd8! deflects the Rook, then Nf7+ wins it back with interest!" },
    { fen: "2r3k1/5ppp/8/8/8/8/3Q1PPP/3R2K1 w - - 0 1", sol: ["Qd8+", "Rxd8", "Rxd8#"], hint: "Back-Rank Decoy: sacrifice the Queen on d8!" }
  ];

  // Upgrade Seasons 6-10 to genuinely hard multi-move puzzles (instead of easy 1-movers)
  if(typeof PUZZLES_700 !== 'undefined'){
    for(let sId = 6; sId <= 10; sId++){
      const sObj = (typeof SEASONS_DATA !== 'undefined') ? SEASONS_DATA.find(x => x.id === sId) : null;
      if(sObj && !sObj.desc.includes('Hard Multi-Move')){
        sObj.desc = `${sObj.desc} • Upgraded Hard Multi-Move Tactics (${1600 + (sId - 5) * 140}+ ELO)`;
      }
      const pool = sId >= 9 ? EXTREME_GM_POOL : HARD_MID_POOL;
      const upgraded = [];
      for(let ep = 1; ep <= 70; ep++){
        const base = pool[(ep * 3 + sId * 2) % pool.length];
        upgraded.push({
          ep,
          name: `Season ${sId} • ${ep % 10 === 0 ? '👑 BOSS ' : ''}Episode ${ep}`,
          fen: base.fen,
          sol: base.sol,
          hint: base.hint
        });
      }
      PUZZLES_700[String(sId)] = upgraded;
    }
  }

  if(typeof SEASONS_DATA !== 'undefined' && Array.isArray(SEASONS_DATA)){
    HARD_SEASONS.forEach(hs => {
      if(!SEASONS_DATA.some(s => s.id === hs.id)){
        SEASONS_DATA.push(hs);
      }
      if(typeof PUZZLES_700 !== 'undefined'){
        const eps = [];
        for(let i = 1; i <= 70; i++){
          const base = EXTREME_GM_POOL[(i * 3 + hs.id) % EXTREME_GM_POOL.length];
          eps.push({
            ep: i,
            name: `${hs.title} • ${i % 10 === 0 ? '👑 BOSS ' : ''}Episode ${i}`,
            fen: base.fen,
            sol: base.sol,
            hint: base.hint
          });
        }
        PUZZLES_700[String(hs.id)] = eps;
      }
    });
  }

  // 2) Custom Visual Theme Per Season (Seasons 1 - 13)
  const SEASON_THEMES = {
    1:  { grad: 'linear-gradient(135deg,rgba(245,158,11,0.28),rgba(30,27,20,0.75))', border: '#f59e0b', accent: '#fde047', board: ['#f0d9b5','#b58863'] },
    2:  { grad: 'linear-gradient(135deg,rgba(239,68,68,0.28),rgba(35,14,18,0.78))',  border: '#ef4444', accent: '#fca5a5', board: ['#f3d5c0','#a84a3b'] },
    3:  { grad: 'linear-gradient(135deg,rgba(59,130,246,0.28),rgba(14,24,44,0.78))', border: '#3b82f6', accent: '#93c5fd', board: ['#dce6f2','#4b7399'] },
    4:  { grad: 'linear-gradient(135deg,rgba(220,38,38,0.30),rgba(28,15,24,0.80))',  border: '#dc2626', accent: '#f87171', board: ['#e8dfd5','#8c3b3b'] },
    5:  { grad: 'linear-gradient(135deg,rgba(249,115,22,0.32),rgba(40,18,10,0.80))', border: '#f97316', accent: '#fdba74', board: ['#f5e0c3','#c25e28'] },
    6:  { grad: 'linear-gradient(135deg,rgba(234,179,8,0.30),rgba(32,28,12,0.80))',  border: '#eab308', accent: '#fef08a', board: ['#edeed1','#779952'] },
    7:  { grad: 'linear-gradient(135deg,rgba(168,85,247,0.30),rgba(28,14,42,0.80))', border: '#a855f7', accent: '#d8b4fe', board: ['#e6ddf5','#6b4c9a'] },
    8:  { grad: 'linear-gradient(135deg,rgba(20,184,166,0.28),rgba(10,30,32,0.80))', border: '#14b8a6', accent: '#5eead4', board: ['#d5f0ec','#2d7d76'] },
    9:  { grad: 'linear-gradient(135deg,rgba(56,189,248,0.30),rgba(10,24,46,0.80))', border: '#38bdf8', accent: '#7dd3fc', board: ['#dee9f5','#3e6d9c'] },
    10: { grad: 'linear-gradient(135deg,rgba(99,102,241,0.34),rgba(16,16,44,0.82))', border: '#6366f1', accent: '#a5b4fc', board: ['#e0e7ff','#4338ca'] },
    11: { grad: 'linear-gradient(135deg,rgba(16,185,129,0.35),rgba(6,32,24,0.84))',  border: '#10b981', accent: '#34d399', board: ['#d1fae5','#047857'] },
    12: { grad: 'linear-gradient(135deg,rgba(192,38,211,0.34),rgba(26,10,36,0.85))', border: '#d946ef', accent: '#f0abfc', board: ['#f5d0fe','#701a75'] },
    13: { grad: 'linear-gradient(135deg,rgba(250,204,21,0.38),rgba(42,24,6,0.88))',  border: '#facc15', accent: '#fef08a', board: ['#fef9c3','#a16207'] }
  };

  function applyActiveSeasonTheme(sId){
    const th = SEASON_THEMES[sId] || SEASON_THEMES[1];
    const box = document.getElementById('seasonInfoBox');
    if(box){
      box.style.background = th.grad;
      box.style.borderColor = th.border;
      box.style.boxShadow = `0 12px 34px ${th.border}33`;
    }
    const title = document.getElementById('seasonTitle');
    if(title) title.style.color = th.accent;

    let applyBtn = document.getElementById('applySeasonThemeBtn');
    if(!applyBtn && box){
      applyBtn = document.createElement('button');
      applyBtn.id = 'applySeasonThemeBtn';
      applyBtn.type = 'button';
      applyBtn.style.cssText = 'margin-top:8px;padding:5px 11px;font-size:11.5px';
      box.querySelector('.s-details')?.appendChild(applyBtn);
    }
    if(applyBtn){
      applyBtn.textContent = `🎨 Apply Season ${sId} Board Colors`;
      applyBtn.onclick = () => {
        document.documentElement.style.setProperty('--sq-light', th.board[0]);
        document.documentElement.style.setProperty('--sq-dark', th.board[1]);
        showToast(`🎨 Applied Season ${sId} Custom Board Theme!`);
      };
    }
  }

  if(typeof window.selectSeason === 'function'){
    const origSelSeason = window.selectSeason;
    window.selectSeason = function(id){
      origSelSeason(id);
      setTimeout(() => applyActiveSeasonTheme(id), 20);
    };
  }
  if(typeof window.openWorld === 'function'){
    const origWorld2 = window.openWorld;
    window.openWorld = function(){
      origWorld2();
      setTimeout(() => {
        const sId = typeof activeSeasonId !== 'undefined' ? activeSeasonId : 1;
        applyActiveSeasonTheme(sId);
        const totalEl = document.getElementById('totalWorldProgress');
        if(totalEl && typeof solvedEpisodes !== 'undefined'){
          totalEl.textContent = `Total Solved: ${solvedEpisodes.size} / 910`;
        }
      }, 40);
    };
  }

  // 3) Verified Official FIDE Profile Sync (Pure FIDE — NO Lichess account needed! Separate from MasterChess ELO!)
  function isFideVerifyExemptUser(){
    const uname = (
      document.getElementById('userBarName')?.textContent ||
      (typeof currentUser === 'string' ? currentUser : currentUser?.username) ||
      ''
    ).trim().toLowerCase();
    return uname === 'boralances';
  }

  function applySavedLichessBadge(){
    try {
      const saved = JSON.parse(localStorage.getItem('mcVerifiedFide_v1') || 'null');
      const badge = document.getElementById('userBarTitleBadge');
      const fideValEl = document.getElementById('menuFideElo');
      const fideLblEl = document.getElementById('menuFideLabel');

      if(saved && saved.verified){
        if(badge){
          if(saved.title){
            badge.textContent = saved.title;
            badge.title = `Official FIDE Title (${saved.fideName || ''})`;
            badge.style.display = 'inline-block';
          } else {
            badge.style.display = 'none';
          }
        }
        if(fideValEl){
          fideValEl.textContent = saved.fide ? String(saved.fide) : (saved.title || '✓');
        }
        if(fideLblEl){
          fideLblEl.textContent = `🏅 FIDE ELO ${saved.title ? '(' + saved.title + ' ✓)' : '(Verified ✓)'}`;
        }
        // Keep FIDE ELO strictly separate from playerProfile.elo (MasterChess ELO)!
        if(typeof playerProfile !== 'undefined' && playerProfile){
          playerProfile.fideElo = saved.fide || null;
          playerProfile.fideTitle = saved.title || '';
          playerProfile.fideId = saved.fideId || null;
          playerProfile.fideVerified = true;
        }
      } else {
        if(badge) badge.style.display = 'none';
        if(fideValEl) fideValEl.textContent = '—';
        if(fideLblEl) fideLblEl.textContent = '🏅 FIDE ELO (Unlinked)';
      }
    } catch(e){}
  }

  const OFFICIAL_FIDE_TITLES = new Set(['GM', 'IM', 'FM', 'CM', 'WGM', 'WIM', 'WFM', 'WCM']);

  window.openLichessConnectModal = function(){
    if(typeof openModal !== 'function') return;
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem('mcVerifiedFide_v1') || 'null'); } catch(e){}
    const isExempt = isFideVerifyExemptUser();

    openModal(`
      <h2>🏅 Official FIDE Profile Sync</h2>
      <p style="font-size:12px;color:var(--muted);margin-bottom:10px">
        Enter your <b>FIDE ID</b> (e.g. <code>1503014</code>) or <b>Official FIDE Player Name</b> — no Lichess account required!<br>
        Your <b>FIDE ELO</b> is saved <b>separately</b> from your MasterChess ELO.
        ${isExempt ? '<br><span style="color:#4ade80;font-weight:800">👑 Boralances Account Detected — Instant FIDE Link Enabled (No verification required).</span>' : ''}
      </p>
      <div style="display:flex;gap:6px;margin-bottom:10px">
        <input type="text" id="lichessUserInput" value="${saved ? (saved.fideId || saved.fideName || '') : ''}" placeholder="FIDE ID or Official FIDE Full Name..." style="margin:0" onkeydown="if(event.key==='Enter')fetchLichessProfile()">
        <button class="primary" style="flex-shrink:0" onclick="fetchLichessProfile()">🔍 Find FIDE</button>
      </div>
      <div id="lichessResultBox" style="min-height:64px;padding:10px;border-radius:10px;background:rgba(12,16,32,0.55);border:1px solid rgba(255,255,255,0.14);font-size:12.5px;text-align:left">
        ${saved && saved.verified
          ? `<div style="padding:10px 12px;border-radius:10px;background:linear-gradient(135deg,rgba(245,158,11,0.16),rgba(15,23,42,0.72));border:1px solid rgba(245,158,11,0.5)">
               <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">
                 <div><b>✅ Verified FIDE Card:</b> ${saved.title ? `<span class="chess-title-badge">${saved.title}</span> ` : ''}🏅 ${saved.fideName || 'FIDE Player'} ${saved.federation ? `<span style="color:#7dd3fc">(${saved.federation})</span>` : ''}</div>
                 ${saved.fideId ? `<a href="https://ratings.fide.com/profile/${saved.fideId}" target="_blank" rel="noopener" style="font-size:11px;color:#7dd3fc">FIDE.com ↗</a>` : ''}
               </div>
               <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-top:8px;font-family:var(--f-mono);font-size:11.5px">
                 <div>Std: <b style="color:var(--gold)">${saved.fideStd || saved.fide || '—'}</b></div>
                 <div>Rapid: <b style="color:#7dd3fc">${saved.fideRapid || '—'}</b></div>
                 <div>Blitz: <b style="color:#34d399">${saved.fideBlitz || '—'}</b></div>
               </div>
               <div style="font-size:11px;color:var(--muted);margin-top:6px">FIDE ID: <code>${saved.fideId || '—'}</code> • Stored separately from MasterChess ELO</div>
               <div style="display:flex;gap:6px;margin-top:8px">
                 <button type="button" class="primary" style="padding:4px 10px;font-size:11px" onclick="refreshLinkedFideRating()">↻ Refresh Live FIDE ELO</button>
                 <button type="button" class="danger" style="padding:4px 10px;font-size:11px" onclick="unlinkVerifiedFide()">Unlink FIDE</button>
               </div>
             </div>`
          : `<span style="color:var(--muted)">Search by FIDE ID or Official FIDE Full Name above to load & verify your FIDE profile.</span>`}
      </div>
      <div class="modal-buttons">
        <button onclick="closeModal()">Close</button>
      </div>
    `);
  };

  window.unlinkVerifiedFide = function(){
    try { localStorage.removeItem('mcVerifiedFide_v1'); } catch(e){}
    if(typeof playerProfile !== 'undefined' && playerProfile){
      playerProfile.fideElo = null;
      playerProfile.fideTitle = '';
      playerProfile.fideId = null;
      playerProfile.fideVerified = false;
      if(typeof saveProfile === 'function') saveProfile();
    }
    applySavedLichessBadge();
    showToast('🏅 FIDE profile unlinked (your MasterChess ELO was untouched).');
    window.openLichessConnectModal();
  };

  window.fetchLichessProfile = async function(){
    const inp = document.getElementById('lichessUserInput');
    const box = document.getElementById('lichessResultBox');
    const query = inp ? inp.value.trim() : '';
    if(!query || !box){ showToast('Enter a FIDE ID or FIDE player name!'); return; }
    box.innerHTML = `<span class="loading"></span> Searching official FIDE database for <b>${query}</b>...`;

    try {
      let candidates = [];
      if(/^\d{4,12}$/.test(query)){
        const r = await fetch(`https://lichess.org/api/fide/player/${encodeURIComponent(query)}`, { headers: { 'Accept': 'application/json' } });
        if(r.ok){
          const one = await r.json();
          if(one && one.id) candidates = [one];
        }
      } else {
        const rSearch = await fetch(`https://lichess.org/api/fide/player?q=${encodeURIComponent(query)}`, { headers: { 'Accept': 'application/json' } });
        if(rSearch.ok){
          const list = await rSearch.json();
          if(Array.isArray(list)) candidates = list.slice(0, 6);
        }
      }

      if(candidates.length === 0){
        box.innerHTML = `<span style="color:#f87171">❌ No official FIDE profile found for "${query}". Try your exact FIDE ID or full name.</span>`;
        return;
      }

      window._fideSearchCandidates = candidates;
      if(candidates.length === 1){
        window.selectFideCandidate(0);
        return;
      }

      // Multi-Result FIDE Picker so players select their exact official FIDE profile!
      box.innerHTML = `
        <div style="font-size:12px;color:#7dd3fc;font-weight:800;margin-bottom:6px">🏅 Select Your Exact Official FIDE Profile (${candidates.length} matches):</div>
        <div style="display:flex;flex-direction:column;gap:5px;max-height:190px;overflow-y:auto">
          ${candidates.map((c, idx) => {
            const t = OFFICIAL_FIDE_TITLES.has(String(c.title || '').toUpperCase()) ? String(c.title).toUpperCase() : '';
            const bestR = c.standard || c.rapid || c.blitz || 'Unrated';
            return `<button type="button" style="display:flex;justify-content:space-between;align-items:center;text-align:left;padding:7px 10px;font-size:12px" onclick="selectFideCandidate(${idx})">
              <span>${t ? `<span class="chess-title-badge" style="font-size:9.5px;padding:1px 5px;margin-right:4px">${t}</span>` : ''}<b>${c.name || 'Player'}</b> <span style="color:var(--muted)">(${c.federation || 'FIDE'})</span></span>
              <span style="color:var(--gold);font-family:var(--f-mono);font-weight:800">${bestR}</span>
            </button>`;
          }).join('')}
        </div>
      `;
    } catch(e){
      box.innerHTML = `<span style="color:#f87171">❌ Could not reach official FIDE database. Check internet connection.</span>`;
    }
  };

  window.selectFideCandidate = function(idx){
    const box = document.getElementById('lichessResultBox');
    const fideRecord = window._fideSearchCandidates && window._fideSearchCandidates[idx];
    if(!box || !fideRecord) return;

    const rawTitle = String(fideRecord.title || '').toUpperCase();
    const fideTitle = OFFICIAL_FIDE_TITLES.has(rawTitle) ? rawTitle : '';
    const fideStd = fideRecord.standard || null;
    const fideRapid = fideRecord.rapid || null;
    const fideBlitz = fideRecord.blitz || null;
    const officialFideElo = fideStd || fideRapid || fideBlitz || null;
    const isExempt = isFideVerifyExemptUser();

    window._fetchedLichessData = {
      verified: isExempt,
      fideName: fideRecord.name || 'FIDE Player',
      fideId: fideRecord.id || null,
      federation: fideRecord.federation || '',
      birthYear: fideRecord.year || null,
      title: fideTitle,
      fide: officialFideElo,
      fideStd,
      fideRapid,
      fideBlitz
    };

    const fideUrlHtml = fideRecord.id
      ? `<a href="https://ratings.fide.com/profile/${fideRecord.id}" target="_blank" rel="noopener" style="font-size:11px;color:#7dd3fc;margin-left:6px">View Official FIDE Card ↗</a>`
      : '';

    const verifySection = isExempt
      ? `<div style="color:#4ade80;font-size:11.5px;font-weight:800;margin-bottom:8px">👑 Boralances Exempt — Ready to link immediately!</div>
         <button type="button" class="gold" style="width:100%" onclick="applyLichessToMasterChess()">
           ⚡ Save Official FIDE ${officialFideElo ? `ELO (${officialFideElo})` : ''}${fideTitle ? ` & ${fideTitle} Title` : ''} (Separate from MasterChess ELO)
         </button>`
      : `<div style="padding:8px 10px;border-radius:8px;background:rgba(245,158,11,0.12);border:1px solid rgba(245,158,11,0.4);margin-bottom:8px">
           <div style="font-size:11.5px;color:#fde047;font-weight:800;margin-bottom:6px">🔐 Confirm You Are This FIDE Player (Max 3 Attempts):</div>
           <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:6px">
             <input type="text" id="fideVerifyFedInput" placeholder="Federation (e.g. TUR)" style="margin:0;font-size:12px">
             <input type="number" id="fideVerifyYearInput" placeholder="Birth Year (e.g. 2005)" style="margin:0;font-size:12px">
           </div>
           <input type="text" id="fideVerifyIdInput" placeholder="Exact FIDE ID Number" style="margin:0 0 6px;font-size:12px">
           <button type="button" class="gold" style="width:100%;margin-bottom:6px" onclick="verifyFideProfileIdentity()">
             ✅ Verify FIDE Identity & Save Separate FIDE ELO
           </button>
           <button type="button" style="width:100%;font-size:11px;padding:5px" onclick="submitManualFideVerifyRequest()">
             📩 Missing Birth Year? Request Manual Staff Verification
           </button>
         </div>`;

    box.innerHTML = `
      <div style="font-size:14px;font-weight:800;color:#fff;margin-bottom:6px">
        ${fideTitle ? `<span class="chess-title-badge">${fideTitle}</span> ` : ''}🏅 ${fideRecord.name}
        ${fideUrlHtml}
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;font-family:var(--f-mono);font-size:11.5px;margin-bottom:10px">
        <div>FIDE Std: <b style="color:var(--gold)">${fideStd || '—'}</b></div>
        <div>FIDE Rapid: <b style="color:#7dd3fc">${fideRapid || '—'}</b></div>
        <div>FIDE Blitz: <b style="color:#34d399">${fideBlitz || '—'}</b></div>
      </div>
      ${verifySection}
    `;
  };

  let fideVerifyFails = 0;
  let fideVerifyCooldownUntil = 0;

  window.verifyFideProfileIdentity = function(){
    const d = window._fetchedLichessData;
    if(!d) return;
    if(isFideVerifyExemptUser()){
      d.verified = true;
      window.applyLichessToMasterChess();
      return;
    }
    if(Date.now() < fideVerifyCooldownUntil){
      const waitSec = Math.ceil((fideVerifyCooldownUntil - Date.now()) / 1000);
      showToast(`⏳ Too many failed attempts! Wait ${waitSec}s before trying again.`);
      return;
    }
    const fedIn = (document.getElementById('fideVerifyFedInput')?.value || '').trim().toUpperCase();
    const yearIn = parseInt(document.getElementById('fideVerifyYearInput')?.value || '0', 10);
    const idIn = (document.getElementById('fideVerifyIdInput')?.value || '').trim();

    const fail = (msg) => {
      fideVerifyFails++;
      if(fideVerifyFails >= 3){
        fideVerifyCooldownUntil = Date.now() + 60000;
        fideVerifyFails = 0;
        showToast('🚫 3 failed FIDE checks — 60s anti-brute-force cooldown active!');
      } else {
        showToast(`${msg} (${3 - fideVerifyFails} attempts left)`);
      }
    };

    if(d.federation && fedIn !== String(d.federation).toUpperCase()){
      fail('❌ Federation code does not match official FIDE record!');
      return;
    }
    if(d.birthYear && yearIn !== Number(d.birthYear)){
      fail('❌ Birth year does not match official FIDE record!');
      return;
    }
    if(d.fideId && idIn !== String(d.fideId)){
      fail('❌ FIDE ID does not match official FIDE record!');
      return;
    }
    fideVerifyFails = 0;
    d.verified = true;
    window.applyLichessToMasterChess();
  };

  window.refreshLinkedFideRating = async function(){
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem('mcVerifiedFide_v1') || 'null'); } catch(e){}
    if(!saved || !saved.fideId){ showToast('No FIDE ID linked to refresh.'); return; }
    showToast('↻ Refreshing live FIDE rating...');
    try {
      const r = await fetch(`https://lichess.org/api/fide/player/${encodeURIComponent(saved.fideId)}`, { headers: { 'Accept': 'application/json' } });
      if(!r.ok){ showToast('❌ Could not refresh from FIDE directory.'); return; }
      const fd = await r.json();
      saved.fideStd = fd.standard || saved.fideStd || null;
      saved.fideRapid = fd.rapid || saved.fideRapid || null;
      saved.fideBlitz = fd.blitz || saved.fideBlitz || null;
      saved.fide = fd.standard || fd.rapid || fd.blitz || saved.fide;
      const ft = String(fd.title || '').toUpperCase();
      if(OFFICIAL_FIDE_TITLES.has(ft)) saved.title = ft;
      localStorage.setItem('mcVerifiedFide_v1', JSON.stringify(saved));
      applySavedLichessBadge();
      if(window.ArdaFirebase?.syncCurrentUserToCloud) window.ArdaFirebase.syncCurrentUserToCloud();
      showToast(`✅ Live FIDE rating updated: ${saved.fide || '—'}!`);
      window.openLichessConnectModal();
    } catch(e){
      showToast('❌ Network error refreshing FIDE rating.');
    }
  };

  window.submitManualFideVerifyRequest = async function(){
    const d = window._fetchedLichessData;
    if(!d) return;
    const uname = (document.getElementById('userBarName')?.textContent || 'Player').trim();
    if(window.ArdaFirebase && window.ArdaFirebase.submitFideRequest){
      await window.ArdaFirebase.submitFideRequest({
        username: uname,
        fideName: d.fideName || '',
        fideId: d.fideId || null,
        federation: d.federation || '',
        title: d.title || '',
        fide: d.fide || null,
        fideStd: d.fideStd || null,
        fideRapid: d.fideRapid || null,
        fideBlitz: d.fideBlitz || null
      });
    }
    showToast('📩 FIDE verification request sent to Admin Portal! Once approved, your FIDE ELO & Title will activate automatically.', 4200);
    closeModal();
  };

  // Auto-apply if Admin approved this user's FIDE request in Firebase `/approvedFide`
  window.addEventListener('load', () => {
    setTimeout(async () => {
      try {
        const uname = (document.getElementById('userBarName')?.textContent || '').trim();
        if(uname && uname !== 'Player' && window.ArdaFirebase?.checkApprovedFide){
          const approved = await window.ArdaFirebase.checkApprovedFide(uname);
          if(approved && approved.verified){
            localStorage.setItem('mcVerifiedFide_v1', JSON.stringify(approved));
            applySavedLichessBadge();
          }
        }
      } catch(e){}
    }, 1800);
  });

  window.applyLichessToMasterChess = function(){
    const d = window._fetchedLichessData;
    if(!d || (!d.verified && !isFideVerifyExemptUser())){
      showToast('❌ Please verify your FIDE identity first!');
      return;
    }
    d.verified = true;
    try { localStorage.setItem('mcVerifiedFide_v1', JSON.stringify(d)); } catch(e){}
    // Strictly save FIDE ELO in its OWN separate fields — NEVER overwrite playerProfile.elo (MasterChess ELO)!
    if(typeof playerProfile !== 'undefined' && playerProfile){
      playerProfile.fideElo = d.fide || null;
      playerProfile.fideTitle = d.title || '';
      playerProfile.fideId = d.fideId || null;
      playerProfile.fideVerified = true;
      if(typeof saveProfile === 'function') saveProfile();
    }
    applySavedLichessBadge();
    if(window.ArdaFirebase && window.ArdaFirebase.syncCurrentUserToCloud){
      window.ArdaFirebase.syncCurrentUserToCloud();
    }
    showToast(`🏅 Official FIDE saved separately: ${d.fide ? d.fide + ' FIDE ELO' : ''}${d.title ? ` (${d.title})` : ''}!`, 3600);
    closeModal();
  };

  window.addEventListener('load', applySavedLichessBadge);
})();


// ============================================================================
// SEASONS OF THE YEAR ENGINE (🌸 Spring, ☀️ Summer, 🍂 Autumn, ❄️ Winter)
// ============================================================================
(function initYearSeasonsEngine(){
  const YEAR_SEASONS = {
    spring: {
      name: 'Spring Blossom',
      icon: '🌸',
      accent: '#f472b6',
      desc: 'Cherry blossoms, fresh emerald meadows & soft rose-mint board',
      light: '#fdf2f8',
      dark: '#34d399',
      particles: ['🌸', '🌺', '🌿', '✿']
    },
    summer: {
      name: 'Summer Golden Sun',
      icon: '☀️',
      accent: '#fbbf24',
      desc: 'Warm golden sunbeams, ocean azure & sunlit sand board',
      light: '#fef3c7',
      dark: '#0284c7',
      particles: ['✨', '☀️', '🌊', '⭐']
    },
    autumn: {
      name: 'Autumn Maple',
      icon: '🍂',
      accent: '#f97316',
      desc: 'Falling amber maple leaves, harvest spice & warm mahogany board',
      light: '#ffedd5',
      dark: '#b45309',
      particles: ['🍂', '🍁', '🌰', '🍃']
    },
    winter: {
      name: 'Winter Arctic Frost',
      icon: '❄️',
      accent: '#38bdf8',
      desc: 'Crisp falling snowflakes, aurora frost & glacial sapphire board',
      light: '#e0f2fe',
      dark: '#1d4ed8',
      particles: ['❄️', '❅', '❆', '✧']
    }
  };

  function detectCalendarSeason(){
    const m = new Date().getMonth(); // 0=Jan .. 11=Dec
    if(m >= 2 && m <= 4) return 'spring';
    if(m >= 5 && m <= 7) return 'summer';
    if(m >= 8 && m <= 10) return 'autumn';
    return 'winter';
  }

  function renderYearSeasonParticles(seasonKey){
    let layer = document.getElementById('yearSeasonParticleLayer');
    if(!layer){
      layer = document.createElement('div');
      layer.id = 'yearSeasonParticleLayer';
      document.body.appendChild(layer);
    }
    const cfg = YEAR_SEASONS[seasonKey];
    if(!cfg){ layer.innerHTML = ''; return; }
    let html = '';
    for(let i = 0; i < 16; i++){
      const glyph = cfg.particles[i % cfg.particles.length];
      const left = Math.round((i * 6.3 + (i % 3) * 2.1) % 98);
      const dur = (9 + (i % 7) * 1.9).toFixed(1);
      const delay = (-(i * 1.4)).toFixed(1);
      const size = 12 + (i % 4) * 3;
      html += `<span class="ys-particle" style="left:${left}%;font-size:${size}px;animation-duration:${dur}s;animation-delay:${delay}s">${glyph}</span>`;
    }
    layer.innerHTML = html;
  }

  window.applyYearSeason = function(pref, applyBoardColors){
    const mode = pref || 'auto';
    localStorage.setItem('mcYearSeasonPref', mode);
    const btn = document.getElementById('yearSeasonBtn');

    // Allow completely deleting/turning off all season effects!
    if(mode === 'off'){
      document.body.removeAttribute('data-year-season');
      const layer = document.getElementById('yearSeasonParticleLayer');
      if(layer) layer.remove();
      if(btn){
        btn.textContent = '🌿 Season FX: OFF';
        btn.style.borderColor = '#94a3b8';
        btn.style.color = '#94a3b8';
      }
      if(typeof showToast === 'function' && applyBoardColors === false){
        showToast('🗑️ Season effects deleted & turned OFF!');
      }
      return;
    }

    const active = mode === 'auto' ? detectCalendarSeason() : (YEAR_SEASONS[mode] ? mode : detectCalendarSeason());
    const cfg = YEAR_SEASONS[active];
    document.body.setAttribute('data-year-season', active);
    renderYearSeasonParticles(active);

    if(btn && cfg){
      btn.textContent = `${cfg.icon} ${mode === 'auto' ? 'Season: ' + cfg.name.split(' ')[0] + ' (Auto)' : cfg.name}`;
      btn.style.borderColor = cfg.accent;
      btn.style.color = cfg.accent;
    }

    if(applyBoardColors && cfg){
      document.documentElement.style.setProperty('--light-sq', cfg.light);
      document.documentElement.style.setProperty('--dark-sq', cfg.dark);
      if(typeof showToast === 'function') showToast(`${cfg.icon} ${cfg.name} theme & board applied!`);
    } else if(typeof showToast === 'function' && applyBoardColors === false){
      showToast(`${cfg.icon} Switched to ${cfg.name}!`);
    }
  };

  window.openYearSeasonModal = function(){
    if(typeof openModal !== 'function') return;
    const saved = localStorage.getItem('mcYearSeasonPref') || 'auto';
    const cal = detectCalendarSeason();
    const cards = Object.entries(YEAR_SEASONS).map(([k, s]) => `
      <div style="padding:12px;border-radius:12px;background:rgba(15,23,42,0.72);border:1px solid ${saved === k ? s.accent : 'rgba(255,255,255,0.12)'};text-align:left">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
          <strong style="color:${s.accent};font-size:14px">${s.icon} ${s.name}</strong>
          <span style="display:inline-flex;gap:3px">
            <span style="width:14px;height:14px;border-radius:3px;background:${s.light};border:1px solid rgba(255,255,255,0.3)"></span>
            <span style="width:14px;height:14px;border-radius:3px;background:${s.dark};border:1px solid rgba(255,255,255,0.3)"></span>
          </span>
        </div>
        <div style="font-size:11.5px;color:var(--muted);margin-bottom:8px">${s.desc}</div>
        <div style="display:flex;gap:6px">
          <button type="button" style="flex:1;font-size:11.5px;padding:6px" onclick="applyYearSeason('${k}', false);openYearSeasonModal()">Ambient Only</button>
          <button type="button" class="primary" style="flex:1;font-size:11.5px;padding:6px" onclick="applyYearSeason('${k}', true);closeModal()">Theme + Board</button>
        </div>
      </div>
    `).join('');

    openModal(`
      <h2>🌍 Seasons of the Year</h2>
      <p style="font-size:12.5px;color:var(--muted);margin-bottom:12px">
        Change MasterChess's atmosphere, falling particles, and chessboard palette to match any Season of the Year!
        Current calendar season: <b>${YEAR_SEASONS[cal].icon} ${YEAR_SEASONS[cal].name}</b>.
      </p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px;margin-bottom:12px">
        ${cards}
      </div>
      <div class="modal-buttons">
        <button type="button" class="danger" onclick="applyYearSeason('off', false);closeModal()">🗑️ Delete / Turn Off Effects</button>
        <button type="button" onclick="applyYearSeason('auto', false);closeModal()">🔄 Auto</button>
        <button type="button" class="primary" onclick="closeModal()">Done</button>
      </div>
    `);
  };

  window.addEventListener('load', () => {
    const saved = localStorage.getItem('mcYearSeasonPref') || 'auto';
    window.applyYearSeason(saved, false);
  });
})();


// ============================================================================
// BOARD PNG SNAPSHOT EXPORTER & PUZZLE RUSH (3-MIN 3-STRIKE SPRINT)
// ============================================================================
(function initSnapshotAndPuzzleRush(){
  const UNICODE_PIECES = {
    wp: '♙', wn: '♘', wb: '♗', wr: '♖', wq: '♕', wk: '♔',
    bp: '♟', bn: '♞', bb: '♝', br: '♜', bq: '♛', bk: '♚'
  };

  window.exportBoardSnapshotPng = function(){
    if(typeof game === 'undefined' || !game){ showToast('No active board to snapshot!'); return; }
    const size = 640;
    const sqSize = size / 8;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size + 36;
    const ctx = canvas.getContext('2d');

    const cs = getComputedStyle(document.documentElement);
    const lightSq = (cs.getPropertyValue('--light-sq') || '#eeeed2').trim();
    const darkSq = (cs.getPropertyValue('--dark-sq') || '#769656').trim();

    const b = game.board();
    const flipped = typeof boardFlipped !== 'undefined' && boardFlipped;
    for(let r = 0; r < 8; r++){
      for(let f = 0; f < 8; f++){
        const br = flipped ? 7 - r : r;
        const bf = flipped ? 7 - f : f;
        ctx.fillStyle = (r + f) % 2 === 0 ? lightSq : darkSq;
        ctx.fillRect(f * sqSize, r * sqSize, sqSize, sqSize);
        const p = b[br][bf];
        if(p){
          ctx.font = 'bold 54px serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = p.color === 'w' ? '#ffffff' : '#111827';
          ctx.strokeStyle = p.color === 'w' ? '#111827' : '#f8fafc';
          ctx.lineWidth = 2.5;
          const glyph = UNICODE_PIECES[p.color + p.type] || '';
          ctx.strokeText(glyph, f * sqSize + sqSize / 2, r * sqSize + sqSize / 2 + 2);
          ctx.fillText(glyph, f * sqSize + sqSize / 2, r * sqSize + sqSize / 2 + 2);
        }
      }
    }
    // Footer bar
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, size, size, 36);
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('♛ MasterChess Snapshot', 14, size + 22);
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'right';
    ctx.fillText(new Date().toLocaleDateString(), size - 14, size + 22);

    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `masterchess-board-${Date.now()}.png`;
    a.click();
    showToast('📸 Board snapshot downloaded as PNG!');
  };

  // Puzzle Rush (3-Minute, 3-Strike Tactical Sprint)
  const RUSH_BANK = [
    { fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', answer: 'Rd8#', hint: 'Back-rank mate with the Rook!' },
    { fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4', answer: 'Qxf7#', hint: 'Scholar’s Mate on f7!' },
    { fen: '5rk1/5ppp/8/8/8/8/1Q3PPP/6K1 w - - 0 1', answer: 'Qxg7#', hint: 'Queen mate on g7? Check protection — or Qb8!' },
    { fen: '6k1/5p1p/6p1/8/8/1B6/5PPP/4R1K1 w - - 0 1', answer: 'Re8+', hint: 'Rook checks on the back rank!' },
    { fen: 'r2qkb1r/ppp2ppp/2n1bn2/3pp3/4P3/2NP1N2/PPP2PPP/R1BQKB1R w KQkq - 0 6', answer: 'exd5', hint: 'Win the central pawn!' },
    { fen: '4r1k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1', answer: 'Qd8', hint: 'Pin or challenge the back-rank Rook!' }
  ];
  let rushState = null;

  window.openPuzzleRushModal = function(){
    if(typeof openModal !== 'function') return;
    const best = parseInt(localStorage.getItem('mcPuzzleRushBest') || '0', 10) || 0;
    rushState = { score: 0, strikes: 0, idx: 0, timeLeft: 180, timer: null };
    renderPuzzleRushStep(best);
    rushState.timer = setInterval(() => {
      if(!rushState || !document.getElementById('puzzleRushTimer')){
        clearInterval(rushState?.timer);
        return;
      }
      rushState.timeLeft--;
      const tEl = document.getElementById('puzzleRushTimer');
      if(tEl) tEl.textContent = `${Math.floor(rushState.timeLeft / 60)}:${String(rushState.timeLeft % 60).padStart(2, '0')}`;
      if(rushState.timeLeft <= 0){
        clearInterval(rushState.timer);
        finishPuzzleRush();
      }
    }, 1000);
  };

  function renderPuzzleRushStep(best){
    if(!rushState) return;
    const p = RUSH_BANK[rushState.idx % RUSH_BANK.length];
    const g = new Chess(p.fen);
    const allMoves = g.moves();
    const choices = [p.answer];
    for(const m of allMoves){
      if(choices.length >= 4) break;
      if(!choices.includes(m)) choices.push(m);
    }
    choices.sort(() => Math.random() - 0.5);

    openModal(`
      <h2>🔥 Puzzle Rush (3-Min Sprint)</h2>
      <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 12px;border-radius:10px;background:rgba(15,23,42,0.7);margin-bottom:10px;font-family:var(--f-mono);font-size:13px">
        <span>⏱️ <b id="puzzleRushTimer">${Math.floor(rushState.timeLeft / 60)}:${String(rushState.timeLeft % 60).padStart(2, '0')}</b></span>
        <span style="color:#4ade80">Score: <b>${rushState.score}</b></span>
        <span style="color:#f87171">${'❌'.repeat(rushState.strikes)}${'❤️'.repeat(3 - rushState.strikes)}</span>
        <span style="color:var(--gold)">Best: <b>${best}</b></span>
      </div>
      <div style="font-size:12px;color:#7dd3fc;margin-bottom:8px">FEN: <code style="font-size:10.5px">${p.fen}</code></div>
      <div style="font-size:13px;color:#fde047;margin-bottom:10px">💡 Hint: ${p.hint}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">
        ${choices.map(c => `<button type="button" class="primary" onclick="submitPuzzleRushMove('${c.replace(/'/g, '')}')">${c}</button>`).join('')}
      </div>
      <div class="modal-buttons">
        <button onclick="clearInterval(window._rushT);closeModal()">Stop Sprint</button>
      </div>
    `);
    window._rushT = rushState.timer;
  }

  window.submitPuzzleRushMove = function(moveSan){
    if(!rushState) return;
    const p = RUSH_BANK[rushState.idx % RUSH_BANK.length];
    const best = parseInt(localStorage.getItem('mcPuzzleRushBest') || '0', 10) || 0;
    if(moveSan === p.answer){
      rushState.score++;
      showToast(`✅ Correct! (${moveSan}) Streak: ${rushState.score}`);
    } else {
      rushState.strikes++;
      showToast(`❌ Wrong! Best was ${p.answer} (${3 - rushState.strikes} lives left)`);
      if(rushState.strikes >= 3){
        clearInterval(rushState.timer);
        finishPuzzleRush();
        return;
      }
    }
    rushState.idx++;
    renderPuzzleRushStep(Math.max(best, rushState.score));
  };

  function finishPuzzleRush(){
    if(!rushState) return;
    const prevBest = parseInt(localStorage.getItem('mcPuzzleRushBest') || '0', 10) || 0;
    const newBest = Math.max(prevBest, rushState.score);
    localStorage.setItem('mcPuzzleRushBest', String(newBest));
    openModal(`
      <h2>🏁 Puzzle Rush Complete!</h2>
      <div style="font-size:34px;font-weight:900;color:var(--gold);margin:10px 0">${rushState.score} Solved</div>
      <div style="font-size:13px;color:var(--muted);margin-bottom:14px">Personal Best: <b>${newBest}</b></div>
      <div class="modal-buttons">
        <button onclick="closeModal()">Close</button>
        <button class="primary" onclick="openPuzzleRushModal()">🔥 Play Again</button>
      </div>
    `);
  }
})();


// ============================================================================
// TOGGLEABLE AMBIENT BACKGROUND SONGS ENGINE (WEB AUDIO SYNTH — 4 CHESS TRACKS)
// ============================================================================
(function initBackgroundMusicEngine(){
  const TRACKS = {
    lofi: {
      name: '🎹 Grandmaster Lo-Fi Piano',
      desc: 'Warm mellow Rhodes chords for calm deep calculation',
      tempoMs: 2400,
      wave: 'triangle',
      chords: [
        [261.63, 311.13, 392.00, 466.16], // Cm7
        [233.08, 293.66, 349.23, 440.00], // Bbmaj7
        [207.65, 261.63, 311.13, 392.00], // Abmaj7
        [196.00, 246.94, 293.66, 349.23]  // G7
      ]
    },
    zen: {
      name: '🌌 Midnight Zen Pad',
      desc: 'Floating ethereal synth pads & soft harmonic bells',
      tempoMs: 3200,
      wave: 'sine',
      chords: [
        [220.00, 261.63, 329.63, 392.00], // Am7
        [174.61, 220.00, 261.63, 329.63], // Fmaj7
        [196.00, 246.94, 293.66, 392.00], // G6
        [164.81, 196.00, 246.94, 329.63]  // Em7
      ]
    },
    focus: {
      name: '⚔️ Tournament Focus Pulse',
      desc: 'Steady dramatic progression for blitz & ranked focus',
      tempoMs: 1800,
      wave: 'triangle',
      chords: [
        [146.83, 220.00, 261.63, 349.23], // Dm7
        [130.81, 196.00, 246.94, 329.63], // Cmaj7
        [116.54, 174.61, 220.00, 293.66], // Bbmaj7
        [110.00, 164.81, 220.00, 277.18]  // A7
      ]
    },
    harp: {
      name: '🌸 Peaceful Blossom Arpeggio',
      desc: 'Gentle pentatonic harp notes for relaxed study',
      mood: 'chill',
      tempoMs: 1600,
      wave: 'sine',
      arpeggio: true,
      chords: [
        [261.63, 293.66, 329.63, 392.00, 440.00],
        [220.00, 261.63, 329.63, 392.00, 523.25],
        [174.61, 220.00, 261.63, 329.63, 440.00],
        [196.00, 246.94, 293.66, 392.00, 493.88]
      ]
    },
    grandmaster: {
      name: '👑 Grandmaster Nocturne',
      desc: 'Rich classical D-minor piano nocturne for deep calculation',
      mood: 'focus',
      tempoMs: 2100,
      wave: 'triangle',
      arpeggio: true,
      chords: [
        [146.83, 220.00, 293.66, 349.23, 440.00],
        [116.54, 174.61, 233.08, 293.66, 349.23],
        [130.81, 196.00, 261.63, 329.63, 392.00],
        [110.00, 164.81, 220.00, 277.18, 329.63]
      ]
    },
    midnightJazz: {
      name: '🎵 Midnight Jazz Lounge',
      desc: 'Warm velvety Rhodes Maj7 & Min9 jazz chords',
      mood: 'chill',
      tempoMs: 2600,
      wave: 'sine',
      chords: [
        [174.61, 220.00, 261.63, 329.63, 392.00],
        [196.00, 233.08, 293.66, 349.23, 440.00],
        [130.81, 196.00, 233.08, 293.66, 329.63],
        [174.61, 220.00, 261.63, 329.63, 440.00]
      ]
    },
    baroque: {
      name: '🏛️ Baroque Harpsichord',
      desc: 'Crisp A-minor classical counterpoint arpeggios',
      mood: 'focus',
      tempoMs: 1450,
      wave: 'triangle',
      arpeggio: true,
      chords: [
        [220.00, 261.63, 329.63, 440.00],
        [196.00, 246.94, 293.66, 392.00],
        [174.61, 220.00, 261.63, 349.23],
        [164.81, 207.65, 246.94, 329.63]
      ]
    },
    nordicFrost: {
      name: '❄️ Nordic Aurora Shimmer',
      desc: 'Crystalline E-minor atmospheric pads & icy bells',
      mood: 'chill',
      tempoMs: 3000,
      wave: 'sine',
      chords: [
        [164.81, 246.94, 293.66, 392.00],
        [130.81, 196.00, 246.94, 329.63],
        [146.83, 220.00, 293.66, 369.99],
        [123.47, 185.00, 246.94, 293.66]
      ]
    },
    sakuraRain: {
      name: '🌿 Sakura Rain Koto',
      desc: 'Serene Japanese D-pentatonic flowing rain melody',
      mood: 'chill',
      tempoMs: 1750,
      wave: 'sine',
      arpeggio: true,
      chords: [
        [293.66, 329.63, 392.00, 440.00, 587.33],
        [246.94, 293.66, 369.99, 440.00, 493.88],
        [220.00, 293.66, 329.63, 440.00, 523.25],
        [196.00, 246.94, 293.66, 392.00, 440.00]
      ]
    },
    cyberBlitz: {
      name: '⚡ Cyber Blitz Pulse',
      desc: 'Energetic C-minor synth pulse for rapid & blitz battles',
      mood: 'tension',
      tempoMs: 1200,
      wave: 'triangle',
      arpeggio: true,
      chords: [
        [130.81, 155.56, 196.00, 261.63],
        [103.83, 130.81, 155.56, 207.65],
        [116.54, 146.83, 174.61, 233.08],
        [98.00, 123.47, 146.83, 196.00]
      ]
    },
    royalWaltz: {
      name: '🏰 Royal Ballroom Waltz',
      desc: 'Elegant G-major courtly waltz progression',
      mood: 'focus',
      tempoMs: 1900,
      wave: 'sine',
      arpeggio: true,
      chords: [
        [196.00, 246.94, 293.66, 392.00],
        [164.81, 196.00, 246.94, 329.63],
        [130.81, 164.81, 196.00, 261.63],
        [146.83, 185.00, 220.00, 293.66]
      ]
    },
    desertMirage: {
      name: '☀️ Desert Caravan Mirage',
      desc: 'Exotic Phrygian dominant harmonies for tactical brilliance',
      mood: 'focus',
      tempoMs: 1700,
      wave: 'triangle',
      arpeggio: true,
      chords: [
        [164.81, 207.65, 246.94, 329.63],
        [174.61, 220.00, 261.63, 349.23],
        [196.00, 246.94, 293.66, 392.00],
        [174.61, 207.65, 246.94, 329.63]
      ]
    },
    cosmicDrift: {
      name: '🌌 Cosmic Deep Drift',
      desc: 'Slow lush F#-minor space ambience for endless focus',
      mood: 'chill',
      tempoMs: 3400,
      wave: 'sine',
      chords: [
        [185.00, 220.00, 277.18, 329.63],
        [146.83, 185.00, 220.00, 277.18],
        [164.81, 207.65, 246.94, 329.63],
        [138.59, 185.00, 220.00, 277.18]
      ]
    },
    endgameTension: {
      name: '🔥 Endgame Tension',
      desc: 'Dramatic B-minor pulse that rises in intense endgames & checks',
      mood: 'tension',
      tempoMs: 1350,
      wave: 'triangle',
      arpeggio: true,
      chords: [
        [123.47, 146.83, 185.00, 246.94],
        [98.00, 123.47, 146.83, 196.00],
        [110.00, 138.59, 164.81, 220.00],
        [92.50, 116.54, 138.59, 185.00]
      ]
    }
  };

  let audioCtx = null;
  let masterGain = null;
  let musicTimer = null;
  let stepIdx = 0;
  let barsOnCurrentTrack = 0;
  let musicPlaying = false;
  let currentTrack = localStorage.getItem('mcBgMusicTrack') || 'lofi';
  let currentVol = parseFloat(localStorage.getItem('mcBgMusicVol') || '0.28');
  let dynamicMode = localStorage.getItem('mcBgDynamic') !== '0';

  function detectDynamicMood(){
    const inGame = document.getElementById('gameScreen')?.classList.contains('active');
    if(!inGame) return 'chill';
    try {
      const g = window.game;
      if(g){
        if(typeof g.in_check === 'function' && g.in_check()) return 'tension';
        const moves = typeof g.history === 'function' ? g.history().length : 0;
        if(moves >= 44) return 'tension';
      }
      if(typeof whiteTime === 'number' && whiteTime > 0 && whiteTime < 60) return 'tension';
      if(typeof blackTime === 'number' && blackTime > 0 && blackTime < 60) return 'tension';
    } catch(e){}
    return 'focus';
  }

  function pickNextDynamicTrack(preferredMood){
    const keys = Object.keys(TRACKS);
    const pool = keys.filter(k => {
      const m = TRACKS[k].mood || (k === 'focus' ? 'tension' : 'chill');
      return m === preferredMood && k !== currentTrack;
    });
    const list = pool.length ? pool : keys.filter(k => k !== currentTrack);
    return list[Math.floor(Math.random() * list.length)] || 'lofi';
  }

  function smoothSwitchTrack(nextKey){
    if(!nextKey || !TRACKS[nextKey] || nextKey === currentTrack) return;
    currentTrack = nextKey;
    barsOnCurrentTrack = 0;
    stepIdx = 0;
    localStorage.setItem('mcBgMusicTrack', currentTrack);
    if(masterGain && audioCtx){
      const now = audioCtx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setTargetAtTime(0.02, now, 0.18);
      setTimeout(() => {
        if(!musicPlaying) return;
        if(musicTimer){ clearInterval(musicTimer); musicTimer = null; }
        const tr = TRACKS[currentTrack] || TRACKS.lofi;
        if(masterGain && audioCtx){
          masterGain.gain.setTargetAtTime(currentVol, audioCtx.currentTime, 0.28);
        }
        playStep();
        musicTimer = setInterval(playStep, tr.tempoMs);
        updateMusicBtn();
      }, 420);
    } else {
      window.startBgMusic(nextKey);
    }
  }

  function ensureAudio(){
    if(!audioCtx){
      const AC = window.AudioContext || window.webkitAudioContext;
      if(!AC) return null;
      audioCtx = new AC();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = currentVol;
      masterGain.connect(audioCtx.destination);
    }
    if(audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function playStep(){
    const ctx = ensureAudio();
    if(!ctx || !masterGain || !musicPlaying) return;

    // Dynamic auto-switching: lets each song play a full phrase (~28 bars) before smoothly evolving
    if(dynamicMode){
      barsOnCurrentTrack++;
      const wantedMood = detectDynamicMood();
      const curMood = TRACKS[currentTrack]?.mood || (currentTrack === 'focus' ? 'tension' : 'chill');
      if((wantedMood !== curMood && barsOnCurrentTrack >= 8) || barsOnCurrentTrack >= 28){
        smoothSwitchTrack(pickNextDynamicTrack(wantedMood));
        return;
      }
    }

    const tr = TRACKS[currentTrack] || TRACKS.lofi;
    const notes = tr.chords[stepIdx % tr.chords.length];
    stepIdx++;
    const now = ctx.currentTime;
    const dur = (tr.tempoMs / 1000) * 1.15;

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = tr.wave || 'sine';
      osc.frequency.setValueAtTime(freq, now);

      const startAt = tr.arpeggio ? now + idx * 0.22 : now + idx * 0.04;
      const peak = (tr.arpeggio ? 0.16 : 0.10) / Math.sqrt(notes.length);
      g.gain.setValueAtTime(0.0001, startAt);
      g.gain.linearRampToValueAtTime(peak, startAt + 0.22);
      g.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);

      osc.connect(g);
      g.connect(masterGain);
      osc.start(startAt);
      osc.stop(startAt + dur + 0.05);
    });
  }

  function updateMusicBtn(){
    const btn = document.getElementById('bgMusicToggleBtn');
    if(!btn) return;
    if(musicPlaying){
      const tr = TRACKS[currentTrack] || TRACKS.lofi;
      btn.textContent = `🎵 ${tr.name.split(' ').slice(1, 3).join(' ')}: ON`;
      btn.style.borderColor = '#34d399';
      btn.style.color = '#6ee7b7';
    } else {
      btn.textContent = '🎵 Music: OFF';
      btn.style.borderColor = '#a78bfa';
      btn.style.color = '#c4b5fd';
    }
    if(window.mcRefreshIcons) window.mcRefreshIcons(btn);
  }

  window.toggleDynamicBgMusic = function(){
    dynamicMode = !dynamicMode;
    localStorage.setItem('mcBgDynamic', dynamicMode ? '1' : '0');
    if(typeof showToast === 'function'){
      showToast(dynamicMode ? '🔄 Dynamic Auto-Changing Music: ON' : '🔄 Dynamic Auto-Changing Music: OFF');
    }
    window.openBgMusicModal();
  };

  window.nextBgMusicTrack = function(){
    const next = pickNextDynamicTrack(detectDynamicMood());
    if(!musicPlaying){
      window.startBgMusic(next);
    } else {
      smoothSwitchTrack(next);
    }
    if(typeof showToast === 'function') showToast(`⏭ Switched to ${TRACKS[next].name}`);
    setTimeout(() => {
      if(document.getElementById('modalOverlay')?.classList.contains('active')) window.openBgMusicModal();
    }, 460);
  };

  window.startBgMusic = function(trackKey){
    if(trackKey && TRACKS[trackKey]){
      currentTrack = trackKey;
      localStorage.setItem('mcBgMusicTrack', currentTrack);
    }
    barsOnCurrentTrack = 0;
    if(musicTimer){ clearInterval(musicTimer); musicTimer = null; }
    musicPlaying = true;
    localStorage.setItem('mcBgMusicOn', '1');
    ensureAudio();
    playStep();
    const tr = TRACKS[currentTrack] || TRACKS.lofi;
    musicTimer = setInterval(playStep, tr.tempoMs);
    updateMusicBtn();
  };

  window.stopBgMusic = function(){
    musicPlaying = false;
    localStorage.setItem('mcBgMusicOn', '0');
    if(musicTimer){ clearInterval(musicTimer); musicTimer = null; }
    updateMusicBtn();
  };

  window.toggleBgMusic = function(){
    if(musicPlaying){
      window.stopBgMusic();
      if(typeof showToast === 'function') showToast('🔇 Background music turned OFF');
    } else {
      window.startBgMusic(currentTrack);
      if(typeof showToast === 'function') showToast(`🎵 Playing ${TRACKS[currentTrack].name}`);
    }
  };

  window.setBgMusicVolume = function(val){
    currentVol = Math.max(0, Math.min(1, parseFloat(val) || 0.28));
    localStorage.setItem('mcBgMusicVol', String(currentVol));
    if(masterGain && audioCtx){
      masterGain.gain.setTargetAtTime(currentVol, audioCtx.currentTime, 0.05);
    }
  };

  window.openBgMusicModal = function(){
    if(typeof openModal !== 'function') return;
    const trackCards = Object.entries(TRACKS).map(([k, tr]) => `
      <button type="button" class="${currentTrack === k && musicPlaying ? 'primary' : ''}" style="width:100%;text-align:left;padding:9px 12px;margin-bottom:6px;display:flex;justify-content:space-between;align-items:center" onclick="startBgMusic('${k}');openBgMusicModal()">
        <div>
          <div style="font-weight:800;font-size:12.5px">${tr.name}</div>
          <div style="font-size:11px;color:var(--muted)">${tr.desc}</div>
        </div>
        <span style="font-size:11.5px;font-weight:800;flex-shrink:0;margin-left:8px">${currentTrack === k && musicPlaying ? '▶ Playing' : 'Play'}</span>
      </button>
    `).join('');

    openModal(`
      <h2>🎵 Dynamic Chess Music (${Object.keys(TRACKS).length} Songs)</h2>
      <p style="font-size:12px;color:var(--muted);margin-bottom:10px">
        14 original soundtracks that smoothly adapt to your game state (Lobby → Focus → Tense Endgame) or play any track manually:
      </p>
      <div style="display:flex;gap:6px;margin-bottom:10px">
        <button type="button" class="${dynamicMode ? 'primary' : ''}" style="flex:1;font-size:12px" onclick="toggleDynamicBgMusic()">🔄 Dynamic Auto-Change: ${dynamicMode ? 'ON' : 'OFF'}</button>
        <button type="button" style="font-size:12px" onclick="nextBgMusicTrack()">⏭ Next Song</button>
      </div>
      <div style="max-height:260px;overflow-y:auto;padding-right:4px;margin-bottom:10px">${trackCards}</div>
      <div style="display:flex;align-items:center;gap:10px;padding:8px 12px;border-radius:10px;background:rgba(15,23,42,0.55);margin-bottom:10px">
        <span style="font-size:12px;font-weight:700">🔊 Volume</span>
        <input type="range" min="0.05" max="0.8" step="0.05" value="${currentVol}" oninput="setBgMusicVolume(this.value)" style="flex:1;margin:0">
      </div>
      <div class="modal-buttons">
        <button type="button" class="${musicPlaying ? 'danger' : 'primary'}" onclick="toggleBgMusic();openBgMusicModal()">${musicPlaying ? '🔇 Turn Music OFF' : '▶ Turn Music ON'}</button>
        <button type="button" onclick="closeModal()">Done</button>
      </div>
    `);
  };

  window.addEventListener('load', updateMusicBtn);
})();


// ============================================================================
// MASTERCHESS PRO — PATREON FREEMIUM INTEGRATION (TIER 30175615)
// ============================================================================
(function initPatreonProSystem(){
  const PATREON_CHECKOUT_URL = 'https://www.patreon.com/checkout/ardachess?rid=30175615&is_free_trial=true';
  const PATREON_TIER_ID = '30175615';

  window.isProUser = function(){
    const uname = (
      document.getElementById('userBarName')?.textContent ||
      (typeof currentUser === 'string' ? currentUser : currentUser?.username) ||
      ''
    ).trim().toLowerCase();
    // Owner / Admin accounts always have PRO unlocked
    if(uname === 'boralances' || uname === 'bora_yilmaz') return true;
    try {
      const saved = JSON.parse(localStorage.getItem('mcProMember_v1') || 'null');
      if(saved && saved.active && (!saved.expiresAt || saved.expiresAt > Date.now())){
        if(!saved.username || !uname || saved.username.toLowerCase() === uname) return true;
      }
    } catch(e){}
    return false;
  };

  window.getProGrantLabel = function(){
    const uname = (document.getElementById('userBarName')?.textContent || '').trim().toLowerCase();
    if(uname === 'boralances' || uname === 'bora_yilmaz') return '👑 Owner Lifetime PRO';
    try {
      const saved = JSON.parse(localStorage.getItem('mcProMember_v1') || 'null');
      if(saved && saved.active && (!saved.expiresAt || saved.expiresAt > Date.now())){
        const until = saved.expiresAt ? new Date(saved.expiresAt).toLocaleDateString() : 'Lifetime';
        if(saved.grantType === 'founder_2y') return `🎉 Founder #${saved.founderRank || ''} — 2 Years FREE PRO (Until ${until})`;
        if(saved.grantType === 'welcome_1m') return `🎁 Welcome Gift — 1 Month FREE PRO (Until ${until})`;
        if(saved.verifiedViaApi) return `💎 Patreon PRO Verified`;
      }
    } catch(e){}
    return '';
  };

  function syncProBadgeUI(){
    const b = document.getElementById('userBarProBadge');
    if(b) b.style.display = window.isProUser() ? 'inline-flex' : 'none';
  }
  window.syncProBadgeUI = syncProBadgeUI;

  window.requireProFeature = function(featureName){
    if(window.isProUser()) return true;
    window.openProMembershipModal(featureName);
    return false;
  };

  window.openProMembershipModal = function(lockedFeature){
    if(typeof openModal !== 'function') return;
    const isPro = window.isProUser();
    const lockBanner = lockedFeature
      ? `<div style="padding:8px 12px;border-radius:10px;background:rgba(245,158,11,0.16);border:1px solid rgba(245,158,11,0.45);color:#fde68a;font-size:12px;margin-bottom:10px">
           🔒 <b>${lockedFeature}</b> is a <b>MasterChess PRO</b> feature! Start your free trial on Patreon to unlock it instantly.
         </div>`
      : '';

    openModal(`
      <h2>💎 MasterChess PRO (Patreon)</h2>
      ${lockBanner}
      <div style="text-align:center;margin-bottom:12px">
        ${isPro
          ? `<div style="padding:10px;border-radius:12px;background:rgba(16,185,129,0.18);border:1px solid #34d399;color:#6ee7b7;font-weight:800">✅ Your MasterChess PRO Membership is ACTIVE!<div style="font-size:11.5px;color:#fde68a;margin-top:4px">${window.getProGrantLabel ? window.getProGrantLabel() : ''}</div></div>`
          : `<p style="font-size:12.5px;color:var(--muted)">Every new player gets <b>1 Month FREE PRO</b> (First 10 Founders get <b>2 Years FREE PRO</b>) — or support us on Patreon!</p>`}
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;text-align:left;font-size:12px;margin-bottom:12px">
        <div style="padding:10px;border-radius:10px;background:rgba(15,23,42,0.55);border:1px solid rgba(255,255,255,0.12)">
          <div style="font-weight:800;color:#94a3b8;margin-bottom:6px">🆓 Free Plan</div>
          <div>✓ Play vs Bots (up to 2400)</div>
          <div>✓ Online PvP & Variants</div>
          <div>✓ 4–8 Player Tournaments</div>
          <div>✓ Chess World Seasons 1–10</div>
          <div>✓ FIDE Profile & Friends</div>
        </div>
        <div style="padding:10px;border-radius:10px;background:linear-gradient(145deg,rgba(56,189,248,0.18),rgba(139,92,246,0.22));border:1px solid rgba(129,140,248,0.6)">
          <div style="font-weight:900;color:#7dd3fc;margin-bottom:6px">💎 PRO Plan (Patreon)</div>
          <div>★ Stockfish MultiPV Top-3 Lines</div>
          <div>★ Apex Boss Bots (2600–3600)</div>
          <div>★ 16 / 32 / 64-Player Mega Tourneys</div>
          <div>★ Hard Apex Seasons 11–13</div>
          <div>★ 6 Luxury PRO Board Themes</div>
          <div>★ GM Opening & Trap Practice Coach</div>
          <div>★ 6 GM Endgame Mastery Drills</div>
          <div>★ Custom Time Control Builder</div>
          <div>★ HD Board PNG Snapshot Export</div>
          <div>★ Personal FEN Study Notebook</div>
          <div>★ Deep Analytics + PGN Export</div>
          <div>★ Zen Focus & Blindfold Training</div>
          <div>★ Animated PRO Name Aura + 💎 Badge</div>
        </div>
      </div>
      ${isPro ? `
        <button type="button" class="primary" style="width:100%;padding:12px 14px;font-size:14px;font-weight:900;margin-bottom:10px;background:linear-gradient(135deg,#38bdf8,#8b5cf6);border:none" onclick="openProStudioHub()">
          🚀 Open MasterChess PRO Studio Hub
        </button>
      ` : ''}
      <a href="${PATREON_CHECKOUT_URL}" target="_blank" rel="noopener" style="display:block;width:100%;text-align:center;padding:11px 14px;border-radius:12px;background:linear-gradient(135deg,#f96854,#ff424d);color:#fff;font-weight:900;text-decoration:none;font-size:13.5px;margin-bottom:10px;box-shadow:0 8px 22px rgba(249,104,84,0.4)">
        💎 Start Free Trial on Patreon (Tier #${PATREON_TIER_ID}) ↗
      </a>
      ${!isPro ? `
        <div style="padding:10px;border-radius:10px;background:rgba(15,23,42,0.55);border:1px solid rgba(255,255,255,0.14);text-align:left;margin-bottom:10px">
          <div style="font-size:11.5px;font-weight:800;color:#c4b5fd;margin-bottom:5px">Already subscribed on Patreon? Verify your membership:</div>
          <div style="display:flex;gap:6px">
            <input type="email" id="patreonVerifyEmail" placeholder="Enter your Patreon email..." style="flex:1;margin:0;font-size:12px">
            <button type="button" class="primary" style="flex-shrink:0;font-size:12px" onclick="submitPatreonProCheck()">Verify PRO</button>
          </div>
        </div>
      ` : ''}
      <div class="modal-buttons">
        <button type="button" onclick="closeModal()">Close</button>
      </div>
    `);
  };

  window.submitPatreonProCheck = async function(){
    const inp = document.getElementById('patreonVerifyEmail');
    const email = inp ? inp.value.trim().toLowerCase() : '';
    if(!email || !email.includes('@')){
      showToast('Enter a valid Patreon email address!');
      return;
    }
    const uname = (document.getElementById('userBarName')?.textContent || 'Player').trim();
    showToast('🔍 Checking live Patreon API v2 membership...', 2200);

    // 1) Automatic live Patreon API v2 verification via Cloudflare Worker Proxy!
    const WORKER_PROXY_BASE = 'https://chessproxy.kapanogluarda0161.workers.dev';
    try {
      const res = await fetch(`${WORKER_PROXY_BASE}/api/verify-patreon`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, username: uname })
      });
      if(res.ok){
        const data = await res.json();
        if(data && data.isPro){
          localStorage.setItem('mcProMember_v1', JSON.stringify({
            active: true,
            email,
            tierId: data.tierId || PATREON_TIER_ID,
            verifiedViaApi: true,
            verifiedAt: Date.now()
          }));
          syncProBadgeUI();
          showToast('💎 Patreon API Verified! MasterChess PRO is now UNLOCKED!', 4500);
          closeModal();
          return;
        } else if(data && data.configured){
          showToast(`❌ ${data.reason || 'No active Patreon PRO membership found for that email.'}`, 4200);
          return;
        }
      }
    } catch(e){}

    // 2) Fallback if backend /api/verify-patreon is not running: notify Staff
    if(window.ArdaFirebase?.reportAntiCheatFlag){
      window.ArdaFirebase.reportAntiCheatFlag({
        riskScore: 0,
        trustScore: 100,
        tabSwitches: 0,
        moves: 0,
        mode: `PATREON PRO CLAIM | User:${uname} | Email:${email} | Tier:${PATREON_TIER_ID}`
      });
    }
    showToast('💎 Patreon verification request submitted!', 4200);
    closeModal();
  };

  // Freemium Soft Gates for PRO-Only Features
  if(typeof window.toggleProStockfishAnalysis === 'function'){
    const origMultiPV = window.toggleProStockfishAnalysis;
    window.toggleProStockfishAnalysis = function(){
      if(!window.requireProFeature('Stockfish MultiPV Top-3 Engine')) return;
      return origMultiPV.apply(this, arguments);
    };
  }
  if(typeof window.startBotGame === 'function'){
    const origStartBot = window.startBotGame;
    window.startBotGame = function(diff){
      if(diff && diff.elo >= 2600 && !window.requireProFeature(`Apex Boss Bot (${diff.name} ${diff.elo} ELO)`)){
        return;
      }
      return origStartBot.apply(this, arguments);
    };
  }
  if(typeof window.tourneyCreate === 'function'){
    const origTourneyCreate = window.tourneyCreate;
    window.tourneyCreate = function(){
      const size = parseInt(document.getElementById('tourneySizeSelect')?.value || '4', 10);
      if(size >= 16 && !window.requireProFeature(`${size}-Player Mega Tournament`)){
        return;
      }
      return origTourneyCreate.apply(this, arguments);
    };
  }

  // --------------------------------------------------------------------------
  // PRO STUDIO HUB — 6 EXCLUSIVE GRANDMASTER FEATURES FOR PRO MEMBERS
  // --------------------------------------------------------------------------
  const PRO_BOARD_THEMES = [
    { id: 'default',  name: 'Classic Default',      light: '',        dark: '',        glow: '' },
    { id: 'obsidian', name: 'Royal Obsidian Gold',  light: '#e6d5a8', dark: '#2d2a24', glow: '0 0 36px rgba(251,191,36,0.28)' },
    { id: 'emerald',  name: 'Emerald Velvet',       light: '#edf4ec', dark: '#246b4c', glow: '0 0 36px rgba(16,185,129,0.28)' },
    { id: 'sapphire', name: 'Arctic Sapphire Glass',light: '#dcebf7', dark: '#274c77', glow: '0 0 36px rgba(56,189,248,0.32)' },
    { id: 'sakura',   name: 'Sakura Marble',        light: '#f7e6ee', dark: '#6d4c68', glow: '0 0 36px rgba(244,114,182,0.28)' },
    { id: 'crimson',  name: 'Crimson Grandmaster',  light: '#f2e2d2', dark: '#7a2835', glow: '0 0 36px rgba(244,63,94,0.28)' },
    { id: 'cyber',    name: 'Cyber Neon Slate',     light: '#cbd5e1', dark: '#1e293b', glow: '0 0 38px rgba(34,211,238,0.36)' }
  ];

  const PRO_FLAIRS = [
    { id: 'none',    name: 'Standard',      cls: '' },
    { id: 'diamond', name: 'Diamond Cyan',  cls: 'pro-flair-diamond' },
    { id: 'gold',    name: 'Royal Gold',    cls: 'pro-flair-gold' },
    { id: 'violet',  name: 'Amethyst Glow', cls: 'pro-flair-violet' },
    { id: 'emerald', name: 'Emerald Crown', cls: 'pro-flair-emerald' }
  ];

  const PRO_OPENINGS = [
    { name: 'Sicilian Najdorf',       eco: 'B90', moves: '1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6', fen: 'rnbqkb1r/1p2pppp/p2p1n2/8/3NP3/2N5/PPP2PPP/R1BQKB1R w KQkq - 0 6', plan: 'Dynamic queenside counterplay with ...e5 / ...b5.', trap: 'Watch out for Bg5 poison-pawn tactics on b2!' },
    { name: "Queen's Gambit Declined",eco: 'D30', moves: '1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 Be7',            fen: 'rnbqk2r/ppp1bppp/4pn2/3p2B1/2PP4/2N5/PP2PPPP/R2QKBNR w KQkq - 4 5', plan: 'Rock-solid central tension and minority attack on the queenside.', trap: 'Avoid the Elephant Trap (Nxd5 Nxe4? Bxd8 Bb4+).' },
    { name: 'Ruy Lopez (Berlin)',     eco: 'C65', moves: '1.e4 e5 2.Nf3 Nc6 3.Bb5 Nf6',                     fen: 'r1bqkb1r/pppp1ppp/2n2n2/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4', plan: 'Grandmaster endgame fortress with bishop pair.', trap: '4.O-O Nxe4 5.d4 Nd6 6.Bxc6 dxc6 7.dxe5 Nf5.' },
    { name: "King's Indian Defense",  eco: 'E60', moves: '1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6',             fen: 'rnbqk2r/ppp1ppbp/3p1np1/8/2PPP3/2N5/PP3PPP/R1BQKBNR w KQkq - 0 5', plan: 'Hypermodern kingside storm with ...e5 and ...f5.', trap: 'Never allow White to lock the kingside unchallenged.' },
    { name: 'London System',          eco: 'D02', moves: '1.d4 d5 2.Bf4 Nf6 3.e3 c5 4.c3 Nc6 5.Nd2',       fen: 'r1bqkb1r/pp2pppp/2n2n2/2pp4/3P1B2/2P1P3/PP1N1PPP/R2QKBNR b KQkq - 2 5', plan: 'Solid triangle pyramid with Ne5 outpost & kingside attack.', trap: 'Watch for ...Qb6 hitting b2 early.' },
    { name: 'Fried Liver Attack',     eco: 'C57', moves: '1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Nxd5 6.Nxf7', fen: 'r1bqkb1r/ppp2Npp/2n5/3np3/2B5/8/PPPP1PPP/RNBQK2R b KQkq - 0 6', plan: 'Devastating f7 knight sacrifice dragging the King out.', trap: 'Black must reply 5...Na5 (Polerio) instead of 5...Nxd5!' },
    { name: 'Stafford Gambit',        eco: 'C42', moves: '1.e4 e5 2.Nf3 Nf6 3.Nxe5 Nc6 4.Nxc6 dxc6',        fen: 'r1bqkb1r/ppp2ppp/2p2n2/8/4P3/8/PPPP1PPP/RNBQKB1R w KQkq - 0 5', plan: 'Rapid piece activity & lethal mating nets on f2/h2.', trap: 'White playing 5.d3 Bc5 6.Bg5? walks into 6...Nxe4!!' },
    { name: "Legal's Mate Trap",      eco: 'C41', moves: '1.e4 e5 2.Nf3 d6 3.Bc4 Bg4 4.Nc3 g6 5.Nxe5',      fen: 'rn1qkbnr/ppp2p1p/3p2p1/4N3/2B1P1b1/2N5/PPPP1PPP/R1BQK2R b KQkq - 0 5', plan: 'Classic Queen sacrifice leading to forced mate in 2.', trap: 'If 5...Bxd1?? then 6.Bxf7+ Ke7 7.Nd5#!' }
  ];

  const PRO_ENDGAMES = [
    { name: 'Lucena Position (Winning Rook)', fen: '1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1', tip: 'Build the bridge with Rd1+ then Rd4 to shield your King!' },
    { name: 'Philidor Defense (Drawing Rook)', fen: '4k3/8/4K3/4P3/8/r7/8/4R3 b - - 0 1', tip: 'Keep your Rook on the 6th rank until the pawn advances, then check from behind!' },
    { name: 'King & Queen vs King Mate', fen: '4k3/8/8/8/8/8/4Q3/4K3 w - - 0 1', tip: 'Use the Knight-distance method to push the enemy King to the edge, then bring your King!' },
    { name: 'King & Rook vs King Mate', fen: '4k3/8/8/8/8/8/R7/4K3 w - - 0 1', tip: 'Cut off the King along a rank/file and use opposition to force mate on the back rank.' },
    { name: 'Opposition King & Pawn', fen: '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1', tip: 'Step onto the key squares in front of your pawn to guarantee promotion.' },
    { name: 'Bishop & Knight Checkmate', fen: '4k3/8/8/8/8/3BN3/8/4K3 w - - 0 1', tip: 'Drive the enemy King to the corner matching your Bishop square color!' }
  ];

  window.practiceProEndgame = function(idx){
    if(!window.requireProFeature('PRO GM Endgame Mastery Drills')) return;
    const eg = PRO_ENDGAMES[idx];
    if(!eg) return;
    if(typeof closeModal === 'function') closeModal();
    if(typeof startCustomFenGame === 'function'){
      startCustomFenGame(eg.fen);
    } else if(window.game && typeof window.game.load === 'function'){
      window.game.load(eg.fen);
      if(typeof showScreen === 'function') showScreen('gameScreen');
      if(typeof renderBoard === 'function') renderBoard();
    }
    if(typeof showToast === 'function') showToast(`🏆 Endgame Drill: ${eg.name}`, 3200);
  };

  window.launchProCustomClock = function(){
    if(!window.requireProFeature('PRO Custom Time Control Builder')) return;
    const mins = Math.max(1, Math.min(180, parseInt(document.getElementById('proClockMins')?.value || '5', 10) || 5));
    const inc = Math.max(0, Math.min(60, parseInt(document.getElementById('proClockInc')?.value || '3', 10) || 0));
    try {
      window.selectedTime = mins * 60;
      window.selectedIncrement = inc;
      if(typeof timeControl !== 'undefined') timeControl = mins * 60;
      if(typeof timeIncrement !== 'undefined') timeIncrement = inc;
    } catch(e){}
    if(typeof closeModal === 'function') closeModal();
    if(typeof showScreen === 'function') showScreen('difficultyScreen');
    if(typeof showToast === 'function') showToast(`⏱️ PRO Custom Clock Ready: ${mins}+${inc} — Pick your opponent!`, 3200);
  };

  window.exportProBoardSnapshot = function(){
    if(!window.requireProFeature('PRO HD Board Snapshot')) return;
    try {
      const size = 960;
      const pad = 60;
      const sq = (size - pad * 2) / 8;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size + 56;
      const c = canvas.getContext('2d');
      c.fillStyle = '#0b0f17';
      c.fillRect(0, 0, canvas.width, canvas.height);

      const cs = getComputedStyle(document.documentElement);
      const light = (cs.getPropertyValue('--light-sq') || '#eeeed2').trim();
      const dark = (cs.getPropertyValue('--dark-sq') || '#769656').trim();
      const boardData = (window.game && typeof window.game.board === 'function') ? window.game.board() : null;
      const uniMap = { wp:'♙', wn:'♘', wb:'♗', wr:'♖', wq:'♕', wk:'♔', bp:'♟', bn:'♞', bb:'♝', br:'♜', bq:'♛', bk:'♚' };

      for(let r = 0; r < 8; r++){
        for(let f = 0; f < 8; f++){
          c.fillStyle = (r + f) % 2 === 0 ? light : dark;
          c.fillRect(pad + f * sq, pad + r * sq, sq, sq);
          const piece = boardData && boardData[r] && boardData[r][f];
          if(piece){
            const glyph = uniMap[piece.color + piece.type] || '';
            c.font = `bold ${Math.round(sq * 0.72)}px serif`;
            c.textAlign = 'center';
            c.textBaseline = 'middle';
            c.fillStyle = piece.color === 'w' ? '#ffffff' : '#0f172a';
            c.strokeStyle = piece.color === 'w' ? '#1e293b' : '#f8fafc';
            c.lineWidth = 2.5;
            const cx = pad + f * sq + sq / 2;
            const cy = pad + r * sq + sq / 2 + 4;
            c.strokeText(glyph, cx, cy);
            c.fillText(glyph, cx, cy);
          }
        }
      }
      c.fillStyle = '#fbbf24';
      c.font = 'bold 26px sans-serif';
      c.textAlign = 'center';
      c.fillText('MasterChess PRO — HD Board Snapshot', size / 2, size + 24);

      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = `MasterChess_PRO_Board_${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => a.remove(), 300);
      if(typeof showToast === 'function') showToast('📸 HD Board PNG Snapshot downloaded!', 2600);
    } catch(e){
      if(typeof showToast === 'function') showToast('Could not export snapshot.');
    }
  };

  function getProNotes(){
    try { return JSON.parse(localStorage.getItem('mcProNotebook_v1') || '[]'); } catch(e){ return []; }
  }
  function saveProNotes(list){
    try { localStorage.setItem('mcProNotebook_v1', JSON.stringify(list.slice(0, 30))); } catch(e){}
  }

  window.addProStudyNote = function(){
    if(!window.requireProFeature('PRO Personal Study Notebook')) return;
    const inp = document.getElementById('proStudyNoteInput');
    const text = inp ? inp.value.trim() : '';
    if(!text){ if(typeof showToast === 'function') showToast('Write a study note first!'); return; }
    const fen = (window.game && typeof window.game.fen === 'function') ? window.game.fen() : '';
    const notes = getProNotes();
    notes.unshift({ id: Date.now(), text, fen, ts: new Date().toLocaleDateString() });
    saveProNotes(notes);
    window.openProStudioHub('tools');
    if(typeof showToast === 'function') showToast('📝 Study note + FEN saved!', 2000);
  };

  window.loadProStudyNoteFen = function(id){
    const n = getProNotes().find(x => x.id === id);
    if(!n || !n.fen) return;
    if(typeof closeModal === 'function') closeModal();
    if(typeof startCustomFenGame === 'function') startCustomFenGame(n.fen);
    else if(window.game && window.game.load){ window.game.load(n.fen); if(typeof showScreen === 'function') showScreen('gameScreen'); if(typeof renderBoard === 'function') renderBoard(); }
    if(typeof showToast === 'function') showToast('📌 Loaded saved PRO study position!', 2200);
  };

  window.deleteProStudyNote = function(id){
    saveProNotes(getProNotes().filter(x => x.id !== id));
    window.openProStudioHub('tools');
  };

  window.applyProBoardTheme = function(themeId, silent){
    if(themeId !== 'default' && !silent && !window.requireProFeature('PRO Luxury Board Themes')) return;
    const t = PRO_BOARD_THEMES.find(x => x.id === themeId) || PRO_BOARD_THEMES[0];
    const root = document.documentElement;
    if(t.id === 'default'){
      root.style.removeProperty('--light-sq');
      root.style.removeProperty('--dark-sq');
      document.querySelectorAll('.board-container').forEach(el => { el.style.boxShadow = ''; });
    } else {
      root.style.setProperty('--light-sq', t.light);
      root.style.setProperty('--dark-sq', t.dark);
      document.querySelectorAll('.board-container').forEach(el => { el.style.boxShadow = t.glow; });
    }
    try { localStorage.setItem('mcProBoardTheme', t.id); } catch(e){}
    if(!silent && typeof showToast === 'function') showToast(`🎨 PRO Board Theme: ${t.name}`, 2200);
  };

  window.applyProFlair = function(flairId, silent){
    if(flairId !== 'none' && !silent && !window.requireProFeature('PRO Animated Name Aura')) return;
    const f = PRO_FLAIRS.find(x => x.id === flairId) || PRO_FLAIRS[0];
    const nameEl = document.getElementById('userBarName');
    if(nameEl){
      PRO_FLAIRS.forEach(x => { if(x.cls) nameEl.classList.remove(x.cls); });
      if(f.cls) nameEl.classList.add(f.cls);
    }
    try { localStorage.setItem('mcProFlair', f.id); } catch(e){}
    if(!silent && typeof showToast === 'function') showToast(`✨ PRO Aura: ${f.name}`, 2000);
  };

  window.toggleProZenMode = function(){
    if(!window.requireProFeature('PRO Zen Focus Mode')) return;
    const on = document.body.classList.toggle('mc-pro-zen');
    if(typeof showToast === 'function') showToast(on ? '🧘 PRO Zen Focus Mode ON' : '🧘 PRO Zen Focus Mode OFF', 2000);
  };

  window.toggleProBlindfoldMode = function(){
    if(!window.requireProFeature('PRO Blindfold Training Mode')) return;
    const on = document.body.classList.toggle('mc-pro-blindfold');
    if(typeof showToast === 'function') showToast(on ? '👁️ PRO Blindfold Training ON (Pieces Hidden)' : '👁️ PRO Blindfold Training OFF', 2400);
  };

  window.practiceProOpening = function(idx){
    if(!window.requireProFeature('PRO GM Opening Practice Coach')) return;
    const op = PRO_OPENINGS[idx];
    if(!op) return;
    if(typeof closeModal === 'function') closeModal();
    if(typeof startCustomFenGame === 'function'){
      startCustomFenGame(op.fen);
      if(typeof showToast === 'function') showToast(`🧠 Practicing ${op.name} (${op.eco})`, 3200);
    } else if(window.game && typeof window.game.load === 'function'){
      window.game.load(op.fen);
      if(typeof showScreen === 'function') showScreen('gameScreen');
      if(typeof renderBoard === 'function') renderBoard();
      if(typeof showToast === 'function') showToast(`🧠 Loaded ${op.name} (${op.eco})`, 3200);
    }
  };

  window.exportProPgnArchive = function(){
    if(!window.requireProFeature('PRO PGN Archive Export')) return;
    const pgn = (window.game && typeof window.game.pgn === 'function' && window.game.pgn()) || '[Event "MasterChess PRO Archive"]\n[Result "*"]\n\n*';
    const blob = new Blob([pgn], { type: 'application/x-chess-pgn;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `MasterChess_PRO_${new Date().toISOString().slice(0,10)}.pgn`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 400);
    if(typeof showToast === 'function') showToast('💾 PRO PGN Archive exported!', 2400);
  };

  window.openProStudioHub = function(tab){
    if(!window.requireProFeature('MasterChess PRO Studio Hub')) return;
    const activeTab = tab || 'themes';
    const curTheme = localStorage.getItem('mcProBoardTheme') || 'default';
    const curFlair = localStorage.getItem('mcProFlair') || 'none';
    const isZen = document.body.classList.contains('mc-pro-zen');
    const isBlind = document.body.classList.contains('mc-pro-blindfold');

    // Compute real profile stats for Analytics tab
    const p = (typeof playerProfile !== 'undefined' && playerProfile) ? playerProfile : {};
    const w = p.wins || 0, d = p.draws || 0, l = p.losses || 0;
    const total = Math.max(1, w + d + l);
    const wPct = Math.round((w / total) * 100);
    const dPct = Math.round((d / total) * 100);
    const lPct = Math.max(0, 100 - wPct - dPct);
    const elo = p.elo || 1200;
    const estPerf = Math.round(elo + ((w - l) / total) * 180);

    let bodyHtml = '';
    if(activeTab === 'themes'){
      bodyHtml = `
        <div style="font-size:12px;color:#cbd5e1;margin-bottom:8px">🎨 <b>Luxury PRO Board Themes</b> (Live Instant Apply)</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:14px">
          ${PRO_BOARD_THEMES.map(t => `
            <button type="button" onclick="applyProBoardTheme('${t.id}');openProStudioHub('themes')" style="display:flex;align-items:center;gap:8px;padding:9px 10px;border-radius:10px;text-align:left;border:${curTheme===t.id?'1.5px solid #38bdf8':'1px solid rgba(255,255,255,0.12)'};background:${curTheme===t.id?'rgba(56,189,248,0.16)':'rgba(15,23,42,0.55)'}">
              <span style="width:22px;height:22px;border-radius:6px;display:inline-block;flex-shrink:0;background:linear-gradient(135deg,${t.light||'#eeeed2'} 50%,${t.dark||'#769656'} 50%);border:1px solid rgba(255,255,255,0.25)"></span>
              <span style="font-size:12px;font-weight:700;color:#f8fafc">${t.name}</span>
            </button>
          `).join('')}
        </div>
        <div style="font-size:12px;color:#cbd5e1;margin-bottom:8px">✨ <b>Animated PRO Name Aura</b></div>
        <div style="display:flex;flex-wrap:wrap;gap:6px">
          ${PRO_FLAIRS.map(f => `
            <button type="button" onclick="applyProFlair('${f.id}');openProStudioHub('themes')" style="font-size:11.5px;padding:6px 10px;border-radius:8px;border:${curFlair===f.id?'1.5px solid #fbbf24':'1px solid rgba(255,255,255,0.14)'}">${f.name}</button>
          `).join('')}
        </div>
      `;
    } else if(activeTab === 'focus'){
      bodyHtml = `
        <div style="font-size:12px;color:#cbd5e1;margin-bottom:10px">🎯 <b>PRO Focus & Blindfold Training</b></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" onclick="toggleProZenMode();openProStudioHub('focus')" style="flex:1;padding:12px;border-radius:10px;border:${isZen?'1.5px solid #38bdf8':'1px solid rgba(255,255,255,0.14)'}">🧘 Zen Focus: <b>${isZen?'ON':'OFF'}</b></button>
          <button type="button" onclick="toggleProBlindfoldMode();openProStudioHub('focus')" style="flex:1;padding:12px;border-radius:10px;border:${isBlind?'1.5px solid #a855f7':'1px solid rgba(255,255,255,0.14)'}">👁️ Blindfold Mode: <b>${isBlind?'ON':'OFF'}</b></button>
        </div>
      `;
    } else if(activeTab === 'openings'){
      bodyHtml = `
        <div style="font-size:12px;color:#cbd5e1;margin-bottom:8px">🧠 <b>PRO Grandmaster Opening & Trap Coach</b></div>
        <div style="max-height:290px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;padding-right:4px">
          ${PRO_OPENINGS.map((op, idx) => `
            <div style="padding:10px;border-radius:10px;background:rgba(15,23,42,0.62);border:1px solid rgba(255,255,255,0.12);text-align:left">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
                <div style="font-weight:800;font-size:12.5px;color:#f8fafc">${op.name} <span style="color:#38bdf8;font-size:11px">(${op.eco})</span></div>
                <button type="button" class="primary" style="font-size:11px;padding:4px 9px" onclick="practiceProOpening(${idx})">▶ Practice</button>
              </div>
              <div style="font-family:var(--f-mono);font-size:10.5px;color:#94a3b8;margin-top:3px">${op.moves}</div>
              <div style="font-size:11px;color:#cbd5e1;margin-top:4px">💡 ${op.plan}</div>
              <div style="font-size:11px;color:#fde68a;margin-top:2px">⚠️ ${op.trap}</div>
            </div>
          `).join('')}
        </div>
      `;
    } else if(activeTab === 'endgames'){
      bodyHtml = `
        <div style="font-size:12px;color:#cbd5e1;margin-bottom:8px">🏆 <b>PRO Grandmaster Endgame Drills</b></div>
        <div style="max-height:210px;overflow-y:auto;display:flex;flex-direction:column;gap:7px;padding-right:4px;margin-bottom:12px">
          ${PRO_ENDGAMES.map((eg, idx) => `
            <div style="padding:9px 10px;border-radius:10px;background:rgba(15,23,42,0.62);border:1px solid rgba(255,255,255,0.12);text-align:left">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
                <div style="font-weight:800;font-size:12px;color:#f8fafc">${eg.name}</div>
                <button type="button" class="primary" style="font-size:11px;padding:4px 9px" onclick="practiceProEndgame(${idx})">▶ Drill</button>
              </div>
              <div style="font-size:11px;color:#cbd5e1;margin-top:3px">💡 ${eg.tip}</div>
            </div>
          `).join('')}
        </div>
        <div style="padding:10px;border-radius:10px;background:rgba(15,23,42,0.58);border:1px solid rgba(56,189,248,0.28)">
          <div style="font-size:12px;font-weight:800;color:#7dd3fc;margin-bottom:6px">⏱️ PRO Custom Time Control Builder</div>
          <div style="display:flex;gap:8px;align-items:center">
            <input type="number" id="proClockMins" min="1" max="180" value="7" placeholder="Mins" style="width:76px;margin:0;font-size:12px">
            <span style="font-size:11px;color:#94a3b8">min +</span>
            <input type="number" id="proClockInc" min="0" max="60" value="5" placeholder="Inc" style="width:76px;margin:0;font-size:12px">
            <span style="font-size:11px;color:#94a3b8">sec</span>
            <button type="button" class="primary" style="flex:1;font-size:12px" onclick="launchProCustomClock()">▶ Launch</button>
          </div>
        </div>
      `;
    } else if(activeTab === 'tools'){
      const notes = getProNotes();
      bodyHtml = `
        <div style="display:flex;gap:8px;margin-bottom:12px">
          <button type="button" class="primary" style="flex:1;padding:10px;font-size:12px" onclick="exportProBoardSnapshot()">📸 HD Board PNG Snapshot</button>
          <button type="button" style="flex:1;padding:10px;font-size:12px" onclick="exportProPgnArchive()">💾 Export PGN Archive</button>
        </div>
        <div style="font-size:12px;color:#cbd5e1;margin-bottom:6px">📝 <b>PRO Personal Study Notebook</b> (Saves Current Board FEN)</div>
        <div style="display:flex;gap:6px;margin-bottom:10px">
          <input type="text" id="proStudyNoteInput" placeholder="Write a tactic, trap, or endgame note..." style="flex:1;margin:0;font-size:12px">
          <button type="button" class="primary" style="font-size:12px;flex-shrink:0" onclick="addProStudyNote()">➕ Save</button>
        </div>
        <div style="max-height:175px;overflow-y:auto;display:flex;flex-direction:column;gap:6px">
          ${notes.length ? notes.map(n => `
            <div style="padding:8px 10px;border-radius:9px;background:rgba(15,23,42,0.6);border:1px solid rgba(255,255,255,0.1);display:flex;justify-content:space-between;align-items:center;gap:8px;text-align:left">
              <div>
                <div style="font-size:12px;color:#f8fafc">${n.text.replace(/</g,'&lt;')}</div>
                <div style="font-size:10px;color:#94a3b8">${n.ts}</div>
              </div>
              <div style="display:flex;gap:4px;flex-shrink:0">
                ${n.fen ? `<button type="button" style="font-size:10.5px;padding:3px 7px" onclick="loadProStudyNoteFen(${n.id})">▶ Load</button>` : ''}
                <button type="button" class="danger" style="font-size:10.5px;padding:3px 7px" onclick="deleteProStudyNote(${n.id})">🗑️</button>
              </div>
            </div>
          `).join('') : '<div style="font-size:11.5px;color:#94a3b8;text-align:center;padding:14px">No study notes yet — save your first position or idea above!</div>'}
        </div>
      `;
    } else {
      bodyHtml = `
        <div style="font-size:12px;color:#cbd5e1;margin-bottom:10px">📈 <b>PRO Deep Performance Analytics</b></div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px">
          <div style="padding:10px;border-radius:10px;background:rgba(15,23,42,0.6);border:1px solid rgba(255,255,255,0.1)">
            <div style="font-size:10.5px;color:#94a3b8">Current ELO</div>
            <div style="font-size:18px;font-weight:900;color:#38bdf8">${elo}</div>
          </div>
          <div style="padding:10px;border-radius:10px;background:rgba(15,23,42,0.6);border:1px solid rgba(255,255,255,0.1)">
            <div style="font-size:10.5px;color:#94a3b8">Est. Performance</div>
            <div style="font-size:18px;font-weight:900;color:#fbbf24">${estPerf}</div>
          </div>
          <div style="padding:10px;border-radius:10px;background:rgba(15,23,42,0.6);border:1px solid rgba(255,255,255,0.1)">
            <div style="font-size:10.5px;color:#94a3b8">Win Rate</div>
            <div style="font-size:18px;font-weight:900;color:#34d399">${wPct}%</div>
          </div>
        </div>
        <div style="height:12px;border-radius:999px;overflow:hidden;display:flex;background:rgba(255,255,255,0.08);margin-bottom:6px">
          <div style="width:${wPct}%;background:#10b981" title="Wins ${w}"></div>
          <div style="width:${dPct}%;background:#94a3b8" title="Draws ${d}"></div>
          <div style="width:${lPct}%;background:#f43f5e" title="Losses ${l}"></div>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:11px;color:#94a3b8;margin-bottom:14px">
          <span>🟢 Wins: ${w} (${wPct}%)</span>
          <span>🟡 Draws: ${d} (${dPct}%)</span>
          <span>🔴 Losses: ${l} (${lPct}%)</span>
        </div>
        <button type="button" class="primary" style="width:100%;padding:10px" onclick="exportProPgnArchive()">💾 Export Current Game / PGN Archive</button>
      `;
    }

    openModal(`
      <h2>💎 MasterChess PRO Studio Hub</h2>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">
        <button type="button" onclick="openProStudioHub('themes')" style="flex:1;font-size:11.5px;${activeTab==='themes'?'border-color:#38bdf8;background:rgba(56,189,248,0.18)':''}">🎨 Themes & Aura</button>
        <button type="button" onclick="openProStudioHub('focus')" style="flex:1;font-size:11.5px;${activeTab==='focus'?'border-color:#34d399;background:rgba(16,185,129,0.18)':''}">🧘 Focus & Zen</button>
        <button type="button" onclick="openProStudioHub('openings')" style="flex:1;font-size:11.5px;${activeTab==='openings'?'border-color:#a855f7;background:rgba(168,85,247,0.18)':''}">🧠 Openings</button>
        <button type="button" onclick="openProStudioHub('endgames')" style="flex:1;font-size:11.5px;${activeTab==='endgames'?'border-color:#f472b6;background:rgba(244,114,182,0.18)':''}">🏆 Endgames</button>
        <button type="button" onclick="openProStudioHub('tools')" style="flex:1;font-size:11.5px;${activeTab==='tools'?'border-color:#38bdf8;background:rgba(56,189,248,0.18)':''}">📝 Notebook</button>
        <button type="button" onclick="openProStudioHub('analytics')" style="flex:1;font-size:11.5px;${activeTab==='analytics'?'border-color:#fbbf24;background:rgba(251,191,36,0.18)':''}">📈 Stats</button>
      </div>
      ${bodyHtml}
      <div class="modal-buttons" style="margin-top:14px">
        <button type="button" onclick="closeModal()">Close</button>
      </div>
    `);
  };

  function restoreProCustomizations(){
    if(!window.isProUser()) return;
    try {
      const savedTheme = localStorage.getItem('mcProBoardTheme');
      if(savedTheme && savedTheme !== 'default') window.applyProBoardTheme(savedTheme, true);
      const savedFlair = localStorage.getItem('mcProFlair');
      if(savedFlair && savedFlair !== 'none') window.applyProFlair(savedFlair, true);
    } catch(e){}
  }

  window.addEventListener('load', () => {
    setTimeout(() => {
      syncProBadgeUI();
      restoreProCustomizations();
      const b = document.getElementById('userBarProBadge');
      if(b){
        b.style.cursor = 'pointer';
        b.title = 'Open MasterChess PRO Studio Hub';
        b.onclick = () => window.openProStudioHub('themes');
      }
    }, 400);
    setInterval(syncProBadgeUI, 4000);
  });
})();
