/* ============================================================================
   MasterChess — Professional Stockfish UCI MultiPV Engine Suite,
   Live Best-Move Arrows, Engine Model Profiles, Bot vs Bot Spectate Arena
   & Full PGN Importer
   ============================================================================ */
(function initStockfishPro(){
  const ENGINE_MODELS = [
    { id: 'sf_apex',     name: '⚡ Stockfish Apex (Aggressive)', skill: 20, contempt: 24,  depth: 16, multiPV: 3, desc: 'Maximum tactical aggression, sharp sacrifices & forcing lines' },
    { id: 'sf_gm',       name: '🧠 Stockfish GM (Objective)',    skill: 20, contempt: 0,   depth: 16, multiPV: 3, desc: 'Pure objective Grandmaster evaluation & balanced lines' },
    { id: 'sf_fortress', name: '🛡️ Stockfish Fortress (Solid)',  skill: 20, contempt: -18, depth: 15, multiPV: 3, desc: 'Iron positional defense & endgame fortress technique' },
    { id: 'sf_fast',     name: '🚀 Stockfish Turbo (Rapid)',     skill: 20, contempt: 8,   depth: 12, multiPV: 2, desc: 'Ultra-fast real-time analysis for rapid & blitz review' }
  ];

  let activeModel = ENGINE_MODELS[0];
  let proWorker = null;
  let proReady = false;
  let proAnalysisEnabled = false;
  let proLines = {}; // { 1: { scoreText, cp, pv, depth, nps }, 2: ..., 3: ... }
  let proBestArrow = null;
  let botArenaInterval = null;
  let botArenaRunning = false;

  const SF_CDNS = [
    'https://cdnjs.cloudflare.com/ajax/libs/stockfish.js/10.0.2/stockfish.js',
    'https://cdn.jsdelivr.net/npm/stockfish.js@10.0.2/stockfish.js'
  ];

  function bootProAnalysisWorker(cdnIdx = 0){
    if(proWorker) return;
    if(cdnIdx === 0 && typeof WebAssembly === 'object'){
      try {
        proWorker = new Worker('vendor/stockfish/stockfish.wasm.js');
        proWorker.onmessage = e => handleProUciLine(typeof e.data === 'string' ? e.data : '');
        proWorker.onerror = () => {
          if(!proReady){
            try { proWorker.terminate(); } catch(e){}
            proWorker = null;
            bootProAnalysisWorker(1);
          }
        };
        proWorker.postMessage('uci');
        return;
      } catch(e){
        proWorker = null;
      }
    }
    const urlIdx = Math.max(0, cdnIdx - 1);
    if(urlIdx >= SF_CDNS.length) return;
    fetch(SF_CDNS[urlIdx])
      .then(r => r.ok ? r.text() : Promise.reject('fetch_failed'))
      .then(code => {
        const blob = new Blob([code], { type: 'application/javascript' });
        proWorker = new Worker(URL.createObjectURL(blob));
        proWorker.onmessage = e => handleProUciLine(typeof e.data === 'string' ? e.data : '');
        proWorker.postMessage('uci');
      })
      .catch(() => bootProAnalysisWorker(cdnIdx + 1));
  }

  function applyProModelOptions(){
    if(!proWorker || !proReady) return;
    proWorker.postMessage(`setoption name Skill Level value ${activeModel.skill}`);
    proWorker.postMessage(`setoption name Contempt value ${activeModel.contempt}`);
    proWorker.postMessage(`setoption name MultiPV value ${activeModel.multiPV}`);
    proWorker.postMessage('isready');
  }

  function uciLineToSan(fen, uciMoves){
    if(typeof Chess === 'undefined') return uciMoves.slice(0, 5).join(' ');
    const tmp = new Chess();
    if(!tmp.load(fen)) return uciMoves.slice(0, 5).join(' ');
    const sans = [];
    for(const uci of uciMoves.slice(0, 6)){
      if(!uci || uci.length < 4) break;
      const mv = tmp.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || 'q' });
      if(!mv) break;
      sans.push(mv.san);
    }
    return sans.join(' ');
  }

  function handleProUciLine(line){
    if(!line) return;
    if(line.includes('uciok')){
      proReady = true;
      applyProModelOptions();
      updateProEngineUI();
      if(proAnalysisEnabled) runProAnalysisOnCurrentBoard();
      return;
    }
    if(!line.startsWith('info ') || !line.includes(' pv ')) return;

    const depthM = line.match(/\bdepth (\d+)/);
    const mpvM = line.match(/\bmultipv (\d+)/);
    const npsM = line.match(/\bnps (\d+)/);
    const cpM = line.match(/\bscore cp (-?\d+)/);
    const mateM = line.match(/\bscore mate (-?\d+)/);
    const pvM = line.match(/\bpv (.+)$/);
    if(!pvM) return;

    const pvIdx = mpvM ? parseInt(mpvM[1], 10) : 1;
    const depth = depthM ? parseInt(depthM[1], 10) : 0;
    const nps = npsM ? parseInt(npsM[1], 10) : 0;
    const uciMoves = pvM[1].trim().split(/\s+/);

    const turnMult = (typeof game !== 'undefined' && game && game.turn() === 'b') ? -1 : 1;
    let scoreText = '0.00';
    let whiteCp = 0;

    if(mateM){
      const mVal = parseInt(mateM[1], 10) * turnMult;
      scoreText = (mVal > 0 ? '+M' : '-M') + Math.abs(mVal);
      whiteCp = mVal > 0 ? 10000 : -10000;
    } else if(cpM){
      whiteCp = parseInt(cpM[1], 10) * turnMult;
      scoreText = (whiteCp >= 0 ? '+' : '') + (whiteCp / 100).toFixed(2);
    }

    const fen = (typeof game !== 'undefined' && game) ? game.fen() : '';
    const sanStr = uciLineToSan(fen, uciMoves);
    proLines[pvIdx] = { scoreText, cp: whiteCp, san: sanStr, firstUci: uciMoves[0], depth, nps };

    if(pvIdx === 1){
      proBestArrow = uciMoves[0];
      updateLiveEvalFromStockfish(whiteCp, scoreText);
      drawBestMoveArrow(proBestArrow);
    }
    updateProEngineUI();
  }

  function updateLiveEvalFromStockfish(whiteCp, scoreText){
    const fill = document.getElementById('liveEvalFill');
    const txt = document.getElementById('liveEvalText');
    if(!fill || !txt) return;
    const clamped = Math.max(-800, Math.min(800, whiteCp));
    const pct = 50 + (clamped / 800) * 46;
    fill.style.height = Math.max(4, Math.min(96, pct)).toFixed(1) + '%';
    txt.textContent = scoreText;
  }

  function drawBestMoveArrow(uci){
    const svg = document.getElementById('boardDrawingSvg');
    if(!svg) return;
    svg.querySelectorAll('.sf-pro-arrow').forEach(el => el.remove());
    if(!proAnalysisEnabled || !uci || uci.length < 4) return;
    if(typeof isRankedMode === 'function' && isRankedMode()) return;
    if(typeof isOnlineMode === 'function' && isOnlineMode()) return;

    const files = 'abcdefgh';
    const ff = files.indexOf(uci[0]), fr = parseInt(uci[1], 10) - 1;
    const tf = files.indexOf(uci[2]), tr = parseInt(uci[3], 10) - 1;
    if(ff < 0 || tf < 0) return;

    const flipped = (typeof boardFlipped !== 'undefined') ? !!boardFlipped : false;
    const toPct = (f, r) => {
      const col = flipped ? (7 - f) : f;
      const row = flipped ? r : (7 - r);
      return { x: (col + 0.5) * 12.5, y: (row + 0.5) * 12.5 };
    };
    const p1 = toPct(ff, fr);
    const p2 = toPct(tf, tr);

    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('class', 'sf-pro-arrow');
    line.setAttribute('x1', p1.x + '%');
    line.setAttribute('y1', p1.y + '%');
    line.setAttribute('x2', p2.x + '%');
    line.setAttribute('y2', p2.y + '%');
    line.setAttribute('stroke', '#34d399');
    line.setAttribute('stroke-width', '2.4%');
    line.setAttribute('stroke-linecap', 'round');
    line.setAttribute('opacity', '0.78');
    line.setAttribute('marker-end', 'url(#arrowhead)');
    svg.appendChild(line);
  }

  function updateProEngineUI(){
    const panel = document.getElementById('proEnginePanel');
    const body = document.getElementById('proEngineBody');
    const status = document.getElementById('proEngineStatus');
    if(!panel || !body) return;

    const fairPlayLock = (typeof isRankedMode === 'function' && isRankedMode()) ||
                         (typeof isOnlineMode === 'function' && isOnlineMode());
    if(fairPlayLock){
      panel.style.display = 'none';
      return;
    }
    panel.style.display = 'block';

    if(status){
      const l1 = proLines[1];
      status.textContent = !proReady
        ? 'Loading Stockfish...'
        : !proAnalysisEnabled
        ? 'OFF (Click Toggle)'
        : `Depth ${l1?.depth || 0} • ${l1?.nps ? Math.round(l1.nps / 1000) + 'k nps' : 'Thinking...'}`;
    }

    if(!proAnalysisEnabled){
      body.innerHTML = `<div style="font-size:11.5px;color:var(--muted)">Enable live <b>Stockfish MultiPV</b> to see top 3 Grandmaster lines, centipawn eval & best-move arrow.</div>`;
      return;
    }

    const keys = [1, 2, 3].filter(k => proLines[k]);
    if(keys.length === 0){
      body.innerHTML = `<div style="font-size:11.5px;color:var(--gold)"><span class="loading"></span>Stockfish calculating top lines...</div>`;
      return;
    }

    body.innerHTML = keys.map(k => {
      const l = proLines[k];
      const badgeColor = l.cp > 50 ? '#34d399' : l.cp < -50 ? '#f87171' : '#cbd5e1';
      return `
        <div class="sf-pv-row">
          <span class="sf-pv-score" style="color:${badgeColor}">${l.scoreText}</span>
          <span class="sf-pv-moves">${l.san || l.firstUci}</span>
        </div>
      `;
    }).join('');
  }

  function runProAnalysisOnCurrentBoard(){
    if(!proAnalysisEnabled || !proWorker || !proReady) return;
    if(typeof game === 'undefined' || !game || game.game_over()) return;
    if(typeof isRankedMode === 'function' && isRankedMode()) return;
    if(typeof isOnlineMode === 'function' && isOnlineMode()) return;

    proLines = {};
    proBestArrow = null;
    try {
      proWorker.postMessage('stop');
      proWorker.postMessage('position fen ' + game.fen());
      proWorker.postMessage('go depth ' + activeModel.depth);
    } catch(e){}
    updateProEngineUI();
  }

  window.toggleProStockfishAnalysis = function(){
    if((typeof isRankedMode === 'function' && isRankedMode()) ||
       (typeof isOnlineMode === 'function' && isOnlineMode())){
      showToast('⚠️ Live Stockfish Analysis is disabled in Ranked & Online matches for Fair Play!');
      return;
    }
    proAnalysisEnabled = !proAnalysisEnabled;
    const btn = document.getElementById('proEngineToggleBtn');
    if(btn) btn.textContent = proAnalysisEnabled ? '⚡ Stockfish: ON' : '⚡ Stockfish: OFF';
    if(proAnalysisEnabled){
      if(!proWorker) bootProAnalysisWorker(0);
      runProAnalysisOnCurrentBoard();
      showToast(`🔬 ${activeModel.name} Live MultiPV Activated!`);
    } else {
      try { if(proWorker) proWorker.postMessage('stop'); } catch(e){}
      drawBestMoveArrow(null);
      updateProEngineUI();
    }
  };

  window.openStockfishStudioModal = function(){
    if(typeof openModal !== 'function') return;
    const modelCards = ENGINE_MODELS.map(m => `
      <div class="lg-studio-row" style="cursor:pointer;${activeModel.id === m.id ? 'border-color:var(--gold);background:rgba(226,183,20,0.12)' : ''}" onclick="selectStockfishModel('${m.id}')">
        <div class="lg-label">
          <b>${m.name}</b>
          <span>${m.desc} (Depth ${m.depth} • MultiPV ${m.multiPV})</span>
        </div>
        <span style="font-size:12px;font-weight:800;color:${activeModel.id === m.id ? 'var(--gold)' : 'var(--muted)'}">${activeModel.id === m.id ? '✓ Active' : 'Select'}</span>
      </div>
    `).join('');

    openModal(`
      <h2>🔬 Stockfish Pro Engine Models</h2>
      <p style="font-size:12px;color:var(--muted);margin-bottom:10px">
        Choose your professional UCI Stockfish model profile for live MultiPV analysis, arrows, and bot training:
      </p>
      <div style="margin-bottom:10px">${modelCards}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="primary" style="flex:1" onclick="closeModal();openBotVsBotArena()">🤖 Bot vs Bot Arena</button>
        <button style="flex:1" onclick="closeModal();openPgnImporter()">📜 Import PGN Game</button>
      </div>
      <div class="modal-buttons">
        <button onclick="closeModal()">Close</button>
      </div>
    `);
  };

  window.selectStockfishModel = function(modelId){
    const found = ENGINE_MODELS.find(m => m.id === modelId);
    if(!found) return;
    activeModel = found;
    applyProModelOptions();
    if(proAnalysisEnabled) runProAnalysisOnCurrentBoard();
    showToast(`🔬 Active Engine Model: ${found.name}`);
    openStockfishStudioModal();
  };

  // --------------------------------------------------------------------------
  // 2. BOT VS BOT SPECTATE ARENA (WATCH ANY 2 OF THE 22 BOTS BATTLE LIVE!)
  // --------------------------------------------------------------------------
  window.openBotVsBotArena = function(){
    if(typeof openModal !== 'function' || typeof BOT_DIFFICULTIES === 'undefined') return;
    const opts = BOT_DIFFICULTIES.map((b, i) => `<option value="${i}">${b.avatar} ${b.name} (${b.elo} ELO)</option>`).join('');
    openModal(`
      <h2>⚔️ Bot vs Bot Spectate Arena</h2>
      <p style="font-size:12px;color:var(--muted);margin-bottom:12px">
        Pit any two MasterChess bots against each other and watch them clash live with Stockfish evaluation!
      </p>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px;text-align:left">
        <div>
          <label style="font-size:11px;color:var(--muted)">⬜ White Bot:</label>
          <select id="arenaWhiteBot" style="margin-top:4px">${opts}</select>
        </div>
        <div>
          <label style="font-size:11px;color:var(--muted)">⬛ Black Bot:</label>
          <select id="arenaBlackBot" style="margin-top:4px">${opts}</select>
        </div>
      </div>
      <div class="modal-buttons">
        <button onclick="closeModal()">Cancel</button>
        <button class="gold" onclick="startBotVsBotMatch()">⚔️ Start Live Clash</button>
      </div>
    `);
    setTimeout(() => {
      const wSel = document.getElementById('arenaWhiteBot');
      const bSel = document.getElementById('arenaBlackBot');
      if(wSel) wSel.value = String(Math.max(0, BOT_DIFFICULTIES.length - 3));
      if(bSel) bSel.value = String(Math.max(0, BOT_DIFFICULTIES.length - 1));
    }, 20);
  };

  window.stopBotVsBotArena = function(){
    botArenaRunning = false;
    if(botArenaInterval){ clearTimeout(botArenaInterval); botArenaInterval = null; }
  };

  window.startBotVsBotMatch = function(){
    const wIdx = parseInt(document.getElementById('arenaWhiteBot')?.value || '0', 10);
    const bIdx = parseInt(document.getElementById('arenaBlackBot')?.value || '1', 10);
    const wBot = BOT_DIFFICULTIES[wIdx] || BOT_DIFFICULTIES[0];
    const bBot = BOT_DIFFICULTIES[bIdx] || BOT_DIFFICULTIES[1];
    closeModal();
    stopBotVsBotArena();

    gameMode = 'custom-bot-arena';
    playerColor = 'w';
    boardFlipped = false;
    isPlayerTurn = false;
    gameStarted = true;
    botArenaRunning = true;

    startFreshGame();
    setupGameUI(`${bBot.name} (⬛)`, `ELO ${bBot.elo} • Spectate (No ELO Impact)`, bBot.avatar);
    const botNameEl = document.getElementById('bottomName');
    const botEloEl = document.getElementById('bottomElo');
    if(botNameEl) botNameEl.textContent = `${wBot.name} (⬜)`;
    if(botEloEl) botEloEl.textContent = `ELO ${wBot.elo}`;

    const badge = document.getElementById('gameModeBadge');
    if(badge){
      badge.style.display = 'inline-block';
      badge.textContent = `⚔️ BOT ARENA: ${wBot.name} vs ${bBot.name}`;
    }

    showScreen('gameScreen');
    showToast(`⚔️ Live Clash: ${wBot.avatar} ${wBot.name} vs ${bBot.avatar} ${bBot.name}!`, 3200);

    async function stepArena(){
      if(!botArenaRunning || !gameStarted || game.game_over()){
        botArenaRunning = false;
        if(game && game.game_over()) handleGameOver();
        return;
      }
      const turnBot = game.turn() === 'w' ? wBot : bBot;
      let move = null;
      try {
        const res = await findScaledBotMove(game, turnBot);
        if(res && res.move) move = res.move;
      } catch(e){}
      if(!move){
        const all = game.moves({ verbose: true });
        if(all.length) move = all[0];
      }
      if(!move || !botArenaRunning) return;
      const fenBefore = game.fen();
      const res = game.move({ from: move.from, to: move.to, promotion: move.promotion || 'q' });
      if(res){
        lastMove = { from: res.from, to: res.to };
        moveHistory.push({ from: res.from, to: res.to, san: res.san, fen: game.fen(), fenBefore, color: res.color });
        renderCurrentBoard();
        renderMovesList();
        updateStatus();
        updateLiveEvalBar();
        if(proAnalysisEnabled) runProAnalysisOnCurrentBoard();
      }
      if(game.game_over()){
        botArenaRunning = false;
        gameStarted = false;
        const winner = game.in_checkmate() ? (game.turn() === 'w' ? `${bBot.avatar} ${bBot.name} (Black)` : `${wBot.avatar} ${wBot.name} (White)`) : 'Draw';
        openModal(`
          <h2>⚔️ Bot vs Bot Clash Complete</h2>
          <p style="font-size:15px;margin:10px 0">Result: <b style="color:var(--gold)">${winner === 'Draw' ? '🤝 Draw' : '🏆 ' + winner + ' Wins!'}</b></p>
          <p style="font-size:12px;color:var(--muted)">Spectator Arena — your personal ELO and Rank were not affected.</p>
          <div class="modal-buttons">
            <button onclick="closeModal();openBotVsBotArena()">New Clash</button>
            <button class="primary" onclick="closeModal();showScreen('menuScreen')">Menu</button>
          </div>
        `);
      } else {
        botArenaInterval = setTimeout(stepArena, 350);
      }
    }
    botArenaInterval = setTimeout(stepArena, 500);
  };

  // --------------------------------------------------------------------------
  // 3. PGN GAME IMPORTER & REPLAYER
  // --------------------------------------------------------------------------
  const FAMOUS_PGNS = {
    opera: '1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8#',
    scholars: '1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7#'
  };

  window.openPgnImporter = function(){
    if(typeof openModal !== 'function') return;
    openModal(`
      <h2>📜 Import & Analyze PGN Game</h2>
      <p style="font-size:12px;color:var(--muted);margin-bottom:8px">
        Paste any PGN move list below to load it into MasterChess Review & Stockfish Analysis:
      </p>
      <textarea id="pgnImportText" rows="5" style="width:100%;background:rgba(10,14,28,0.65);color:#f8fafc;border:1px solid rgba(255,255,255,0.22);border-radius:10px;padding:10px;font-family:var(--f-mono);font-size:12px" placeholder="1. e4 e5 2. Nf3 Nc6 3. Bb5 ..."></textarea>
      <div style="display:flex;gap:6px;margin-top:8px">
        <button style="flex:1;font-size:11px" onclick="document.getElementById('pgnImportText').value='${FAMOUS_PGNS.opera}'">🎭 Morphy's Opera Game</button>
        <button style="flex:1;font-size:11px" onclick="document.getElementById('pgnImportText').value='${FAMOUS_PGNS.scholars}'">⚡ Scholar's Mate</button>
      </div>
      <div class="modal-buttons">
        <button onclick="closeModal()">Cancel</button>
        <button class="primary" onclick="loadImportedPgn()">Load & Review ▶</button>
      </div>
    `);
  };

  window.loadImportedPgn = function(){
    const txt = document.getElementById('pgnImportText')?.value.trim() || '';
    if(!txt){ showToast('Paste a PGN first!'); return; }
    const parser = new Chess();
    if(!parser.load_pgn(txt)){
      showToast('❌ Invalid PGN format!');
      return;
    }
    const verbose = parser.history({ verbose: true });
    const replay = new Chess();
    moveHistory = [];
    verbose.forEach(m => {
      const fenBefore = replay.fen();
      replay.move(m);
      moveHistory.push({ from: m.from, to: m.to, san: m.san, fen: replay.fen(), fenBefore, color: m.color });
    });
    closeModal();
    if(typeof saveLastGame === 'function') saveLastGame();
    if(typeof openReview === 'function') openReview();
    showToast(`📜 Loaded ${moveHistory.length} moves into Review & Analysis!`);
  };

  // Hook board updates & screen switches so Pro Analysis tracks every move cleanly
  if(typeof window.renderCurrentBoard === 'function'){
    const origRender3 = window.renderCurrentBoard;
    window.renderCurrentBoard = function(){
      origRender3();
      if(proAnalysisEnabled) runProAnalysisOnCurrentBoard();
      else updateProEngineUI();
    };
  }
  if(typeof window.showScreen === 'function'){
    const origShow3 = window.showScreen;
    window.showScreen = function(id){
      if(id !== 'gameScreen') stopBotVsBotArena();
      origShow3(id);
      try { window.scrollTo(0, 0); } catch(e){}
      if(id === 'gameScreen') updateProEngineUI();
    };
  }

  window.addEventListener('load', () => {
    setTimeout(() => bootProAnalysisWorker(0), 600);
  });
})();


/* ============================================================================
   ENHANCED STOCKFISH UCI SKILL SCALING, FAIRPLAY ANTI-CHEAT GUARD
   & 5-TIER READY BOT LEVELS LADDER (X / 22 DEFEATED TRACKER)
   ============================================================================ */
(function initFairPlayAndReadyLevels(){
  // 1) Fair-Play Anti-Cheat Telemetry Engine (Online & Ranked Matches)
  let acState = {
    active: false,
    tabSwitches: 0,
    blurCount: 0,
    moveTimesMs: [],
    lastTurnStart: 0,
    riskScore: 0,
    reportedThisMatch: false
  };

  function resetAntiCheat(){
    acState = {
      active: (typeof isOnlineMode === 'function' && isOnlineMode()) ||
              (typeof isRankedMode === 'function' && isRankedMode()),
      tabSwitches: 0,
      blurCount: 0,
      moveTimesMs: [],
      lastTurnStart: Date.now(),
      riskScore: 0,
      reportedThisMatch: false
    };
    updateFairPlayBadge();
  }

  function computeFairPlayRisk(){
    let risk = 0;
    // Tab switches during live ranked/online match
    if(acState.tabSwitches >= 2) risk += Math.min(45, acState.tabSwitches * 10);
    if(acState.blurCount >= 3) risk += Math.min(20, acState.blurCount * 4);

    // Robotic flat timing variance check (8+ moves with tiny std-dev)
    if(acState.moveTimesMs.length >= 8){
      const arr = acState.moveTimesMs.slice(-12);
      const mean = arr.reduce((a, b) => a + b, 0) / arr.length;
      const variance = arr.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / arr.length;
      const stdDev = Math.sqrt(variance);
      if(mean > 1200 && stdDev < 380) risk += 30;
    }

    // Extreme accuracy combined with tab-switching
    if(typeof playerAccuracies !== 'undefined' && playerAccuracies.length >= 8){
      const avgAcc = playerAccuracies.reduce((a, b) => a + b, 0) / playerAccuracies.length;
      if(avgAcc >= 96 && acState.tabSwitches >= 2) risk += 35;
      else if(avgAcc >= 98 && playerAccuracies.length >= 12) risk += 25;
    }

    acState.riskScore = Math.min(100, Math.round(risk));
    return acState.riskScore;
  }

  function updateFairPlayBadge(){
    if(window.MasterFairPlay && window.MasterFairPlay.recompute){
      window.MasterFairPlay.recompute();
    }
  }

  document.addEventListener('visibilitychange', () => {
    if(document.hidden && acState.active && typeof gameStarted !== 'undefined' && gameStarted){
      acState.tabSwitches++;
      updateFairPlayBadge();
    }
  });
  window.addEventListener('blur', () => {
    if(acState.active && typeof gameStarted !== 'undefined' && gameStarted){
      acState.blurCount++;
      updateFairPlayBadge();
    }
  });

  if(typeof window.executeMove === 'function'){
    const origExecAC = window.executeMove;
    window.executeMove = function(from, to, promotion){
      if(acState.active && acState.lastTurnStart){
        const dt = Date.now() - acState.lastTurnStart;
        if(dt > 80 && dt < 180000) acState.moveTimesMs.push(dt);
        acState.lastTurnStart = Date.now();
        updateFairPlayBadge();
      }
      origExecAC(from, to, promotion);
    };
  }

  if(typeof window.startFreshGame === 'function'){
    const origFreshAC = window.startFreshGame;
    window.startFreshGame = function(){
      origFreshAC();
      setTimeout(resetAntiCheat, 50);
    };
  }

  // 2) Ready Levels — 5-Tier Bot Progression Ladder (`mcDefeatedBots_v1`)
  function getDefeatedBots(){
    try { return new Set(JSON.parse(localStorage.getItem('mcDefeatedBots_v1') || '[]')); } catch(e){ return new Set(); }
  }
  function markBotDefeated(botId){
    if(!botId) return;
    const set = getDefeatedBots();
    set.add(botId);
    try { localStorage.setItem('mcDefeatedBots_v1', JSON.stringify([...set])); } catch(e){}
  }

  if(typeof window.finalizeMatchOutcome === 'function'){
    const origFinBot = window.finalizeMatchOutcome;
    window.finalizeMatchOutcome = function(result, title, msg){
      if(result === 1 && typeof botDifficulty !== 'undefined' && botDifficulty && botDifficulty.id &&
         typeof isBotMode === 'function' && isBotMode()){
        markBotDefeated(botDifficulty.id);
      }
      origFinBot(result, title, msg);
    };
  }

  const READY_TIERS = [
    { tier: '🌱 Tier 1: Starter Ready Levels (100–600 ELO)',      min: 0,    max: 700 },
    { tier: '⚔️ Tier 2: Club Contender (800–1400 ELO)',           min: 701,  max: 1500 },
    { tier: '🔥 Tier 3: Master Class (1600–2200 ELO)',            min: 1501, max: 2300 },
    { tier: '👑 Tier 4: Grandmaster Arena (2400–2850 ELO)',       min: 2301, max: 2900 },
    { tier: '🐉 Tier 5: Superhuman Stockfish Apex (3000–3600)',   min: 2901, max: 5000 }
  ];

  window.openReadyLevelsModal = function(){
    if(typeof openModal !== 'function' || typeof BOT_DIFFICULTIES === 'undefined') return;
    const defeated = getDefeatedBots();
    const totalBots = BOT_DIFFICULTIES.length;

    const sectionsHtml = READY_TIERS.map(t => {
      const bots = BOT_DIFFICULTIES.filter(b => b.elo >= t.min && b.elo <= t.max).sort((a, b) => a.elo - b.elo);
      if(!bots.length) return '';
      const cards = bots.map(b => {
        const done = defeated.has(b.id);
        const idx = BOT_DIFFICULTIES.indexOf(b);
        return `
          <button type="button" onclick="closeModal();startBotGame(BOT_DIFFICULTIES[${idx}])"
            style="text-align:left;padding:9px 10px;border-radius:10px;display:flex;justify-content:space-between;align-items:center;gap:8px;${done ? 'border-color:#34d399;background:rgba(16,185,129,0.14)' : ''}">
            <span><b>${b.avatar} ${b.name}</b> <span style="color:var(--gold);font-family:var(--f-mono);font-size:11px">(${b.elo})</span></span>
            <span style="font-size:11px;font-weight:800;color:${done ? '#34d399' : '#7dd3fc'}">${done ? '✅ Won' : 'Play ▶'}</span>
          </button>
        `;
      }).join('');
      return `
        <div class="admin-section" style="margin-bottom:10px;text-align:left">
          <h4 style="margin-bottom:8px">${t.tier}</h4>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:6px">${cards}</div>
        </div>
      `;
    }).join('');

    openModal(`
      <h2>🎯 Ready Levels — 22-Bot Mastery Ladder</h2>
      <div style="font-size:12.5px;color:#34d399;font-weight:800;margin-bottom:10px">
        Progress: ${defeated.size} / ${totalBots} Bots Defeated
      </div>
      <div style="max-height:62vh;overflow-y:auto;padding-right:4px">${sectionsHtml}</div>
      <div class="modal-buttons">
        <button onclick="openStockfishStudioModal()">🔬 Stockfish Models</button>
        <button class="primary" onclick="closeModal()">Close</button>
      </div>
    `);
  };

  // 3) Synchronized Stockfish bot worker scaling is handled directly by app.js + upgradeStockfishBots below.
})();


/* ============================================================================
   MOD PORTAL SHORTCUT, PLAYER ANTI-CHEAT REPORTING, NEXT READY LEVEL & NOTES
   ============================================================================ */
window.openModeratorPortalShortcut = function(){
  if(window.ArdaFirebase && window.ArdaFirebase.openModeratorPortal){
    window.ArdaFirebase.openModeratorPortal();
  } else {
    showToast('⏳ Connecting to Firebase Moderation Server...');
  }
};

window.reportCurrentOpponent = function(){
  if(typeof isOnlineMode !== 'function' || !isOnlineMode()){
    showToast('You can only report opponents during live online matches.');
    return;
  }
  const opp = (typeof currentGameInfo !== 'undefined' && currentGameInfo?.opponentName) || 'Opponent';
  const reason = prompt(`Report ${opp} to MasterChess FairPlay Moderators — Reason:`, 'Suspected engine / fair-play violation');
  if(!reason) return;
  if(window.ArdaFirebase && window.ArdaFirebase.reportAntiCheatFlag){
    window.ArdaFirebase.reportAntiCheatFlag({
      riskScore: 85,
      trustScore: 15,
      tabSwitches: 0,
      moves: (typeof moveHistory !== 'undefined') ? moveHistory.length : 0,
      mode: `PLAYER_REPORT vs ${opp}: ${reason}`
    });
  }
  showToast(`🚩 FairPlay report submitted against ${opp}. Moderators notified!`);
};

window.playNextReadyLevel = function(){
  if(typeof BOT_DIFFICULTIES === 'undefined') return;
  let defeated = new Set();
  try { defeated = new Set(JSON.parse(localStorage.getItem('mcDefeatedBots_v1') || '[]')); } catch(e){}
  const nextBot = BOT_DIFFICULTIES.find(b => !defeated.has(b.id)) || BOT_DIFFICULTIES[BOT_DIFFICULTIES.length - 1];
  if(typeof closeModal === 'function') closeModal();
  if(typeof startBotGame === 'function') startBotGame(nextBot);
  showToast(`🎯 Ready Level Launched: ${nextBot.avatar} ${nextBot.name} (${nextBot.elo} ELO)!`);
};

// Add "Play Next Undefeated Level" quick button inside Ready Levels Modal
if(typeof window.openReadyLevelsModal === 'function'){
  const origReady = window.openReadyLevelsModal;
  window.openReadyLevelsModal = function(){
    origReady();
    setTimeout(() => {
      const btnBar = document.querySelector('#modalContent .modal-buttons');
      if(btnBar && !document.getElementById('nextReadyLvlBtn')){
        const btn = document.createElement('button');
        btn.id = 'nextReadyLvlBtn';
        btn.className = 'gold';
        btn.textContent = '⚡ Play Next Undefeated';
        btn.onclick = () => window.playNextReadyLevel();
        btnBar.prepend(btn);
      }
    }, 20);
  };
}

// Personal Chess Study Notes (persisted in localStorage `mcStudyNotes_v1`)
window.openStudyNotesModal = function(){
  if(typeof openModal !== 'function') return;
  let saved = '';
  try { saved = localStorage.getItem('mcStudyNotes_v1') || ''; } catch(e){}
  openModal(`
    <h2>📝 Personal Chess Study Notes</h2>
    <p style="font-size:12px;color:var(--muted);margin-bottom:8px">
      Save your favorite opening lines, traps, and endgame notes (stored automatically in <code>localStorage</code>):
    </p>
    <textarea id="studyNotesArea" rows="8" style="width:100%;background:rgba(10,14,28,0.65);color:#f8fafc;border:1px solid rgba(255,255,255,0.22);border-radius:10px;padding:10px;font-family:var(--f-body);font-size:13.5px;line-height:1.55" placeholder="e.g. Sicilian Najdorf: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6...">${saved.replace(/</g, '&lt;')}</textarea>
    <div class="modal-buttons">
      <button onclick="closeModal()">Close</button>
      <button class="primary" onclick="saveStudyNotes()">💾 Save Notes</button>
    </div>
  `);
};

window.saveStudyNotes = function(){
  const val = document.getElementById('studyNotesArea')?.value || '';
  try { localStorage.setItem('mcStudyNotes_v1', val); } catch(e){}
  showToast('📝 Study notes saved!');
  closeModal();
};


/* ============================================================================
   TRUE ELO-CALIBRATED STOCKFISH MULTIPV BOT ENGINE (100 – 3600 ELO)
   - Synchronized UCI isready/readyok handshake (zero stale bestmove leaks)
   - MultiPV centipawn-window move selection so every bot plays ACCURATELY to its ELO
   - Full-strength deep Stockfish (950–1600ms, Skill 20, MultiPV 1) for 2400–3600 ELO
   ============================================================================ */
(function upgradeStockfishBots(){
  function getBotEloProfile(diff){
    const d = diff || {};
    const elo = typeof d.elo === 'number' ? d.elo : 1200;
    const isApex = elo >= 3000 || d.isBrilliantBot || d.isCarlsen || d.isMittens;
    const personality = d.personality || '';

    // Contempt tuned to bot personality
    let contempt = 12;
    if(personality === 'tal' || d.isBrilliantBot) contempt = 34;
    else if(personality === 'karpov') contempt = -10;
    else if(personality === 'alpha' || personality === 'dragon' || d.isMittens) contempt = 30;
    else if(elo >= 2400) contempt = 22;
    else if(elo >= 1800) contempt = 16;

    if(isApex){
      const movetime = elo >= 3500 ? 1850 : elo >= 3300 ? 1650 : 1450;
      return { elo, isApex: true, multiPV: 1, movetime, bestProb: 1.0, maxCpLoss: 0, blunderChance: 0, mateIn1Prob: 1.0, bookPly: 16, contempt };
    }
    if(elo >= 2600){
      return { elo, isApex: false, multiPV: 1, movetime: Math.round(1150 + (elo - 2600) * 0.8), bestProb: 1.0, maxCpLoss: 0, blunderChance: 0, mateIn1Prob: 1.0, bookPly: 16, contempt };
    }
    if(elo >= 2200){
      return { elo, isApex: false, multiPV: 1, movetime: Math.round(850 + (elo - 2200) * 0.9), bestProb: 1.0, maxCpLoss: 0, blunderChance: 0, mateIn1Prob: 1.0, bookPly: 16, contempt };
    }
    if(elo >= 2000){
      return { elo, isApex: false, multiPV: 1, movetime: 680, bestProb: 1.0, maxCpLoss: 0, blunderChance: 0, mateIn1Prob: 1.0, bookPly: 14, contempt };
    }
    if(elo >= 1800){
      return { elo, isApex: false, multiPV: 2, movetime: 740, bestProb: 0.94, maxCpLoss: 12, blunderChance: 0, mateIn1Prob: 1.0, bookPly: 12, contempt };
    }
    if(elo >= 1600){
      return { elo, isApex: false, multiPV: 2, movetime: 620, bestProb: 0.90, maxCpLoss: 20, blunderChance: 0, mateIn1Prob: 1.0, bookPly: 12, contempt };
    }
    if(elo >= 1400){
      return { elo, isApex: false, multiPV: 2, movetime: 520, bestProb: 0.85, maxCpLoss: 32, blunderChance: 0, mateIn1Prob: 1.0, bookPly: 10, contempt };
    }
    if(elo >= 1200){
      return { elo, isApex: false, multiPV: 3, movetime: 440, bestProb: 0.78, maxCpLoss: 50, blunderChance: 0, mateIn1Prob: 1.0, bookPly: 8, contempt };
    }
    if(elo >= 1000){
      return { elo, isApex: false, multiPV: 3, movetime: 360, bestProb: 0.72, maxCpLoss: 75, blunderChance: 0, mateIn1Prob: 1.0, bookPly: 4, contempt: 10 };
    }
    if(elo >= 800){
      return { elo, isApex: false, multiPV: 4, movetime: 290, bestProb: 0.62, maxCpLoss: 115, blunderChance: 0.03, mateIn1Prob: 1.0, bookPly: 2, contempt: 4 };
    }
    if(elo >= 600){
      return { elo, isApex: false, multiPV: 4, movetime: 240, bestProb: 0.52, maxCpLoss: 165, blunderChance: 0.08, mateIn1Prob: 0.92, bookPly: 0, contempt: 0 };
    }
    if(elo >= 300){
      return { elo, isApex: false, multiPV: 5, movetime: 180, bestProb: 0.30, maxCpLoss: 380, blunderChance: 0.28, mateIn1Prob: 0.65, bookPly: 0, contempt: 0 };
    }
    // 100-299 ELO (Baby Bot): genuinely toddler-level beginner play
    return { elo, isApex: false, multiPV: 6, movetime: 150, bestProb: 0.14, maxCpLoss: 750, blunderChance: 0.55, mateIn1Prob: 0.25, bookPly: 0, contempt: 0 };
  }

  function uciToLegalMove(uci, legalMoves){
    if(!uci || uci.length < 4 || uci === '(none)') return null;
    const fromSq = uci.slice(0, 2);
    const toSq = uci.slice(2, 4);
    const promo = uci.length >= 5 ? uci[4] : undefined;
    return legalMoves.find(m => m.from === fromSq && m.to === toSq && (!promo || m.promotion === promo)) || null;
  }

  function pickCalibratedMoveFromPV(sfResult, legalMoves, profile){
    const lines = (sfResult && Array.isArray(sfResult.lines)) ? sfResult.lines : [];
    if(lines.length === 0){
      return uciToLegalMove(sfResult && sfResult.bestmove, legalMoves);
    }

    const bestLine = lines[0];
    const bestMove = uciToLegalMove(bestLine.uci, legalMoves) || uciToLegalMove(sfResult.bestmove, legalMoves);
    if(!bestMove) return null;

    // 1) 2400+ ELO or forced mate for 1200+ ELO -> ALWAYS play #1 Stockfish move
    if(profile.maxCpLoss <= 0 || profile.bestProb >= 1.0){
      return bestMove;
    }
    if(bestLine.mate !== null && bestLine.mate > 0 && profile.elo >= 1200){
      return bestMove;
    }

    // 2) Authentic low-ELO blunder roll (only for < 1200 ELO)
    if(profile.blunderChance > 0 && Math.random() < profile.blunderChance){
      // Pick one of the weaker PV lines or a plausible non-top legal move
      if(lines.length >= 3){
        const weakLines = lines.slice(Math.max(1, Math.floor(lines.length / 2)));
        const pick = weakLines[Math.floor(Math.random() * weakLines.length)];
        const mv = uciToLegalMove(pick.uci, legalMoves);
        if(mv) return mv;
      }
      if(profile.elo < 450 && legalMoves.length > 2){
        const nonBest = legalMoves.filter(m => !(m.from === bestMove.from && m.to === bestMove.to));
        return nonBest[Math.floor(Math.random() * nonBest.length)];
      }
    }

    // 3) Roll whether bot plays #1 best move on this turn
    if(Math.random() < profile.bestProb || lines.length === 1){
      return bestMove;
    }

    // 4) Filter secondary PV lines within the bot's ELO centipawn tolerance window
    const validAlts = [];
    for(let i = 1; i < lines.length; i++){
      const ln = lines[i];
      const mv = uciToLegalMove(ln.uci, legalMoves);
      if(!mv) continue;
      // Never walk into a forced mate if >= 900 ELO (unless best move is already getting mated)
      if(profile.elo >= 900 && ln.mate !== null && ln.mate < 0 && !(bestLine.mate !== null && bestLine.mate < 0)){
        continue;
      }
      const cpLoss = Math.max(0, bestLine.cp - ln.cp);
      if(cpLoss <= profile.maxCpLoss){
        validAlts.push({ mv, cpLoss });
      }
    }

    if(validAlts.length === 0){
      // Forced position (e.g. only recapture keeps the piece) -> play #1 best move!
      return bestMove;
    }

    // Weighted preference toward smaller cpLoss for higher ELOs, flatter for lower ELOs
    const temp = Math.max(18, profile.maxCpLoss * 0.45);
    let totalW = 0;
    const weights = validAlts.map(item => {
      const w = Math.exp(-item.cpLoss / temp);
      totalW += w;
      return w;
    });
    let r = Math.random() * totalW;
    for(let i = 0; i < validAlts.length; i++){
      r -= weights[i];
      if(r <= 0) return validAlts[i].mv;
    }
    return validAlts[0].mv;
  }

  window.getBotEloProfile = getBotEloProfile;

  // Upgrade findScaledBotMove so ALL standard & custom bots use ELO-calibrated Stockfish MultiPV
  if(typeof window.findScaledBotMove === 'function'){
    const origFindBot = window.findScaledBotMove;
    window.findScaledBotMove = async function(chess, diff){
      const d = diff || { elo: 1200, skill: 10 };
      const profile = getBotEloProfile(d);
      const blocked = (typeof customModeState !== 'undefined' && customModeState && Array.isArray(customModeState.chaosCraters))
        ? customModeState.chaosCraters : [];
      const frozenSq = (typeof customModeState !== 'undefined' && customModeState) ? customModeState.frozenSquare : null;

      const legalMoves = chess.moves({ verbose: true }).filter(m => !blocked.includes(m.to) && m.from !== frozenSq);
      if(!legalMoves || legalMoves.length === 0) return origFindBot(chess, diff);
      if(legalMoves.length === 1) return { move: legalMoves[0], eval: 0 };

      // 1) Instant Mate-in-1 check (scaled by ELO mate vision)
      if(profile.mateIn1Prob > 0){
        for(const m of legalMoves){
          chess.move({ from: m.from, to: m.to, promotion: m.promotion || 'q' });
          const isMate = chess.in_checkmate();
          chess.undo();
          if(isMate && Math.random() <= profile.mateIn1Prob){
            return { move: m, eval: chess.turn() === 'w' ? 100000 : -100000, isApexBrilliant: profile.isApex };
          }
        }
      }

      // 2) Opening book reply (scaled by ELO book depth, only in standard positions)
      const hasBoardObstructions = blocked.length > 0 || !!frozenSq;
      if(!hasBoardObstructions && profile.bookPly > 0 && typeof CARLSEN_BOOK_LINES !== 'undefined' && typeof moveHistory !== 'undefined' && moveHistory.length < profile.bookPly){
        const played = moveHistory.map(m => m.san);
        const bookCands = [];
        for(const line of CARLSEN_BOOK_LINES){
          if(line.length > played.length && played.every((s, i) => line[i] === s)){
            bookCands.push(line[played.length]);
          }
        }
        if(bookCands.length > 0){
          const pickSan = bookCands[Math.floor(Math.random() * bookCands.length)];
          const bm = legalMoves.find(m => m.san === pickSan);
          if(bm) return { move: bm, eval: 0, fromBook: true };
        }
      }

      // 3) Wait up to 2.5s for Stockfish Worker to be ready if still booting
      if(!hasBoardObstructions && typeof window.waitForStockfishReady === 'function' && typeof window.queryStockfishMultiPV === 'function'){
        const ready = await window.waitForStockfishReady(2500);
        if(ready){
          try {
            const sfRes = await window.queryStockfishMultiPV(chess.fen(), {
              movetime: profile.movetime,
              multiPV: profile.multiPV,
              skill: 20,
              contempt: profile.contempt
            });
            const chosen = pickCalibratedMoveFromPV(sfRes, legalMoves, profile);
            if(chosen){
              return {
                move: chosen,
                eval: (sfRes && sfRes.lines && sfRes.lines[0]) ? sfRes.lines[0].cp : 0,
                fromHiddenEngine: true,
                isApexBrilliant: profile.isApex
              };
            }
          } catch(e){}
        }
      }

      // 4) Fallback to fixed PeSTO + Quiescence engine (only if offline or board has craters/frozen square)
      return origFindBot(chess, diff);
    };
  }

  /* ==========================================================================
     OFFICIAL CHESS.COM-ACCURATE WASM STOCKFISH MOVE CLASSIFIER
     - Dedicated WebAssembly Review Worker (never collides with bot engine)
     - Expected Points (Win Probability) sigmoid formula + MultiPV 2 uniqueness
     - Authentic Brilliant (!!), Great (!), Best (★), Excellent (👍), Good (✓),
       Book (📖), Inaccuracy (?!), Mistake (?), Miss (✖), Blunder (??)
     ========================================================================== */
  let reviewWorker = null;
  let reviewReady = false;
  let reviewReadyPromise = null;
  let reviewReadyResolver = null;
  let reviewLineHandler = null;
  const reviewQueue = [];
  let reviewBusy = false;

  function bootReviewWorker(){
    if(reviewWorker) return reviewReadyPromise;
    reviewReadyPromise = new Promise(resolve => { reviewReadyResolver = resolve; });

    function wire(w, onFail){
      w.onmessage = e => {
        const line = typeof e.data === 'string' ? e.data : '';
        if(line.includes('uciok')){
          reviewReady = true;
          try {
            w.postMessage('setoption name Hash value 32');
            w.postMessage('setoption name Skill Level value 20');
            w.postMessage('isready');
          } catch(err){}
          if(reviewReadyResolver){ reviewReadyResolver(true); reviewReadyResolver = null; }
        }
        if(reviewLineHandler) reviewLineHandler(line);
      };
      w.onerror = () => {
        if(!reviewReady){
          try { w.terminate(); } catch(err){}
          reviewWorker = null;
          if(onFail) onFail();
        }
      };
      reviewWorker = w;
      w.postMessage('uci');
    }

    function fallbackCdn(){
      fetch('https://cdnjs.cloudflare.com/ajax/libs/stockfish.js/10.0.2/stockfish.js')
        .then(r => r.ok ? r.text() : Promise.reject('err'))
        .then(code => {
          const url = URL.createObjectURL(new Blob([code], { type: 'application/javascript' }));
          wire(new Worker(url), () => {
            if(reviewReadyResolver){ reviewReadyResolver(false); reviewReadyResolver = null; }
          });
        })
        .catch(() => {
          if(reviewReadyResolver){ reviewReadyResolver(false); reviewReadyResolver = null; }
        });
    }

    if(typeof WebAssembly === 'object'){
      try {
        wire(new Worker('vendor/stockfish/stockfish.wasm.js'), fallbackCdn);
        return reviewReadyPromise;
      } catch(e){}
    }
    fallbackCdn();
    return reviewReadyPromise;
  }

  function queryReviewEngine(fen, movetime, multiPV){
    return new Promise(resolve => {
      if(!reviewWorker || !reviewReady){ resolve(null); return; }
      let settled = false;
      let waitingReady = true;
      const linesByPv = {};

      function done(res){
        if(settled) return;
        settled = true;
        clearTimeout(timer);
        if(reviewLineHandler === onLine) reviewLineHandler = null;
        resolve(res);
      }

      const timer = setTimeout(() => {
        try { reviewWorker.postMessage('stop'); } catch(e){}
        const sorted = Object.values(linesByPv).sort((a, b) => a.pvIdx - b.pvIdx);
        done(sorted.length > 0 ? { bestmove: sorted[0].uci, lines: sorted } : null);
      }, movetime + 900);

      function onLine(line){
        if(settled || !line) return;
        if(waitingReady){
          if(line.includes('readyok')){
            waitingReady = false;
            try {
              reviewWorker.postMessage('position fen ' + fen);
              reviewWorker.postMessage('go movetime ' + movetime);
            } catch(e){ done(null); }
          }
          return;
        }
        if(line.startsWith('info ') && line.includes(' pv ')){
          const pvM = line.match(/\bpv\s+([a-h][1-8][a-h][1-8][qrbn]?)/);
          if(!pvM) return;
          const mpvM = line.match(/\bmultipv\s+(\d+)/);
          const depthM = line.match(/\bdepth\s+(\d+)/);
          const cpM = line.match(/\bscore\s+cp\s+(-?\d+)/);
          const mateM = line.match(/\bscore\s+mate\s+(-?\d+)/);
          const pvIdx = mpvM ? parseInt(mpvM[1], 10) : 1;
          const depth = depthM ? parseInt(depthM[1], 10) : 0;
          let cp = 0, mate = null;
          if(mateM){
            mate = parseInt(mateM[1], 10);
            cp = mate > 0 ? (100000 - mate * 100) : (-100000 - mate * 100);
          } else if(cpM){
            cp = parseInt(cpM[1], 10);
          }
          const prev = linesByPv[pvIdx];
          if(!prev || depth >= prev.depth){
            linesByPv[pvIdx] = { pvIdx, uci: pvM[1], cp, mate, depth };
          }
        } else if(line.startsWith('bestmove ')){
          const bestmove = line.split(/\s+/)[1] || null;
          const sorted = Object.values(linesByPv).sort((a, b) => a.pvIdx - b.pvIdx);
          done({ bestmove, lines: sorted });
        }
      }

      reviewLineHandler = onLine;
      try {
        reviewWorker.postMessage('stop');
        reviewWorker.postMessage('setoption name MultiPV value ' + multiPV);
        reviewWorker.postMessage('isready');
      } catch(e){ done(null); }
    });
  }

  // Chess.com / Lichess Expected Points (Win Probability) from mover's perspective [0..1]
  function cpToExpectedPoints(cp, mate){
    if(mate !== null && mate !== undefined) return mate > 0 ? 1.0 : 0.0;
    const c = Math.max(-1500, Math.min(1500, cp || 0));
    return 1 / (1 + Math.exp(-0.00368208 * c));
  }

  // Strict Chess.com piece-sacrifice check: did this move leave a minor/major piece
  // genuinely sacrificed (en prise or captured for lower value) while staying winning/good?
  function isChessComPieceSacrifice(fenBefore, fenAfter, rec){
    try {
      if(typeof Chess === 'undefined') return false;
      const VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };
      const before = new Chess(fenBefore);
      const after = new Chess(fenAfter);
      if(after.in_checkmate()) return false; // Immediate checkmate is Best/Great, not a sacrifice

      const movedPiece = before.get(rec.from);
      if(!movedPiece) return false;
      const capturedBefore = before.get(rec.to);
      const capVal = capturedBefore ? (VAL[capturedBefore.type] || 0) : 0;

      // Helper: count net material of mover
      const materialOf = (chessInst, color) => {
        let m = 0;
        for(const row of chessInst.board()){
          for(const sq of row){
            if(sq && sq.type !== 'k') m += (sq.color === color ? 1 : -1) * (VAL[sq.type] || 0);
          }
        }
        return m;
      };

      const oppMoves = after.moves({ verbose: true });
      let maxOppNetGain = 0;
      for(const om of oppMoves){
        if(!om.captured || om.captured === 'p') continue; // Pawn sacs are not Brilliant on Chess.com
        const targetVal = VAL[om.captured] || 0;
        const attackerVal = VAL[om.piece] || 100;
        // Simulate opponent taking our piece, then check if we can immediately recapture on om.to
        after.move({ from: om.from, to: om.to, promotion: om.promotion || 'q' });
        const recaps = after.moves({ verbose: true }).filter(rm => rm.to === om.to && rm.captured);
        after.undo();

        let netLossIfTaken = targetVal;
        if(recaps.length > 0){
          // Opponent loses their capturing piece if we recapture
          netLossIfTaken = targetVal - attackerVal;
        }
        // Subtract what we already captured on this move (simple equal trades are NOT sacrifices!)
        const netSac = netLossIfTaken - capVal;
        if(netSac > maxOppNetGain) maxOppNetGain = netSac;
      }

      // Must sacrifice at least ~200 cp of real piece material (e.g. Exchange sacrifice 170-200+, Knight/Bishop/Rook/Queen sac)
      if(maxOppNetGain >= 170){
        // Verify we weren't already up a huge amount of material (e.g. up a Queen already)
        const matDiff = materialOf(before, rec.color);
        if(matDiff <= 500) return true;
      }
      return false;
    } catch(e){
      return false;
    }
  }

  function classifyMoveChessCom(params){
    const {
      isBook, legalCount, playedUci, bestUci,
      bestCp, bestMate, secondCp, secondMate,
      playedCp, playedMate, isSacrifice
    } = params;

    const epBest = cpToExpectedPoints(bestCp, bestMate);
    const epSecond = (secondCp !== null && secondCp !== undefined) ? cpToExpectedPoints(secondCp, secondMate) : Math.max(0, epBest - 0.04);
    const epPlayed = cpToExpectedPoints(playedCp, playedMate);
    const epLoss = Math.max(0, epBest - epPlayed);
    const uniquenessGap = Math.max(0, epBest - epSecond);

    const missedForcedMate = (bestMate !== null && bestMate > 0) && !(playedMate !== null && playedMate > 0);
    const walkedIntoMate = (playedMate !== null && playedMate < 0) && !(bestMate !== null && bestMate < 0);

    let sym;
    if(isBook && epLoss <= 0.045){
      sym = '📖';
    } else if(
      isSacrifice &&
      legalCount > 1 &&
      epLoss <= 0.025 &&
      epSecond < 0.92 &&     // Sacrifice actually matters (not already +7 even without sacrificing!)
      epPlayed >= 0.42       // Sacrifice is actually sound (keeps equal or winning!)
    ){
      sym = '!!';
    } else if(
      legalCount > 1 &&
      epLoss <= 0.015 &&
      uniquenessGap >= 0.14 && // True Chess.com Great Move: ONLY good move in a critical position!
      epSecond < 0.92
    ){
      sym = '!';
    } else if(playedUci === bestUci || epLoss <= 0.008){
      sym = '★';
    } else if(epLoss <= 0.025){
      sym = '👍';
    } else if(epLoss <= 0.055){
      sym = '✓';
    } else if(walkedIntoMate){
      sym = '??';
    } else if(missedForcedMate || (epLoss > 0.10 && epBest >= 0.72 && epPlayed >= 0.38)){
      sym = '✖'; // Chess.com Miss: missed a forced mate or winning tactic while not necessarily losing
    } else if(epLoss <= 0.10){
      sym = '?!';
    } else if(epLoss <= 0.20){
      sym = '?';
    } else {
      sym = '??';
    }

    // Official Chess.com-style Expected Points Accuracy %
    let acc;
    if(sym === '📖' || sym === '!!' || sym === '!' || sym === '★'){
      acc = 100;
    } else {
      acc = Math.round(103.1668 * Math.exp(-4.354 * epLoss) - 3.1669);
      if(sym === '👍') acc = Math.max(85, Math.min(98, acc));
      else if(sym === '✓') acc = Math.max(70, Math.min(89, acc));
      else if(sym === '?!') acc = Math.max(48, Math.min(72, acc));
      else if(sym === '✖') acc = Math.max(20, Math.min(50, acc));
      else if(sym === '?') acc = Math.max(18, Math.min(48, acc));
      else if(sym === '??') acc = Math.max(0, Math.min(20, acc));
    }
    acc = Math.max(0, Math.min(100, acc));

    return { sym, acc, epLoss, epBest, epPlayed, uniquenessGap };
  }

  window.classifyMoveChessCom = classifyMoveChessCom;

  async function processReviewQueue(){
    if(reviewBusy) return;
    reviewBusy = true;
    try {
      while(reviewQueue.length > 0){
        const job = reviewQueue.shift();
        const { idx, rec } = job;
        if(typeof moveHistory === 'undefined' || moveHistory[idx] !== rec) continue;
        if(!rec || !rec.fenBefore || !rec.fen) continue;

        await bootReviewWorker();
        if(!reviewReady) break;

        const beforeBoard = new Chess(rec.fenBefore);
        const legalMoves = beforeBoard.moves({ verbose: true });
        if(!legalMoves || legalMoves.length === 0) continue;

        const playedUci = rec.from + rec.to + (rec.promotion || '');
        const isWhiteMover = rec.color === 'w';

        // 1) Evaluate position BEFORE the move with MultiPV 2 (260ms WASM -> depth 10-12!)
        const preRes = await queryReviewEngine(rec.fenBefore, 260, Math.min(2, legalMoves.length));
        if(!preRes || !preRes.lines || preRes.lines.length === 0) continue;

        const bestLine = preRes.lines[0];
        const secondLine = preRes.lines[1] || null;
        const bestUci = bestLine.uci;

        // 2) Evaluate played move's exact score
        let playedCp = bestLine.cp;
        let playedMate = bestLine.mate;
        if(playedUci === bestUci){
          playedCp = bestLine.cp;
          playedMate = bestLine.mate;
        } else if(secondLine && playedUci === secondLine.uci){
          playedCp = secondLine.cp;
          playedMate = secondLine.mate;
        } else {
          const afterBoard = new Chess(rec.fen);
          if(afterBoard.in_checkmate()){
            playedCp = 100000;
            playedMate = 1;
          } else if(afterBoard.in_draw() || afterBoard.in_stalemate()){
            playedCp = 0;
            playedMate = null;
          } else {
            const postRes = await queryReviewEngine(rec.fen, 200, 1);
            if(postRes && postRes.lines && postRes.lines[0]){
              // Post-move score is from opponent's perspective -> negate!
              const oppLine = postRes.lines[0];
              playedCp = -oppLine.cp;
              playedMate = oppLine.mate !== null ? -oppLine.mate : null;
            }
          }
        }

        // 3) Check opening book
        let isBook = false;
        if(idx < 12 && typeof CARLSEN_BOOK_LINES !== 'undefined'){
          const prefix = moveHistory.slice(0, idx + 1).map(m => m.san);
          isBook = CARLSEN_BOOK_LINES.some(line => prefix.length <= line.length && prefix.every((s, k) => line[k] === s));
        }

        // 4) Check real piece sacrifice
        const isSac = !isBook && isChessComPieceSacrifice(rec.fenBefore, rec.fen, rec);

        // 5) Classify with exact Chess.com rules
        const graded = classifyMoveChessCom({
          isBook,
          legalCount: legalMoves.length,
          playedUci,
          bestUci,
          bestCp: bestLine.cp,
          bestMate: bestLine.mate,
          secondCp: secondLine ? secondLine.cp : null,
          secondMate: secondLine ? secondLine.mate : null,
          playedCp,
          playedMate,
          isSacrifice: isSac
        });

        // Convert bestUci to SAN for display
        let bestSan = rec.bestSan || rec.san;
        const bestMoveObj = legalMoves.find(m => (m.from + m.to + (m.promotion || '')) === bestUci);
        if(bestMoveObj) bestSan = bestMoveObj.san;

        // Apply Stockfish-verified grade cleanly
        const prevSym = rec.symbol;
        rec.symbol = graded.sym;
        rec.accuracy = graded.acc;
        rec.bestSan = bestSan;
        rec.eval = isWhiteMover ? playedCp : -playedCp;
        rec.loss = Math.round(graded.epLoss * 1000); // Scaled Expected Points loss for reference

        const clsInfo = (typeof MOVE_CLASSES !== 'undefined' && MOVE_CLASSES[graded.sym])
          ? MOVE_CLASSES[graded.sym]
          : { name: 'Move', text: '' };

        let comment = clsInfo.text;
        if(graded.sym !== '★' && graded.sym !== '!!' && graded.sym !== '!' && graded.sym !== '📖' && bestSan && bestSan !== rec.san){
          comment += ` (Best move: ${bestSan})`;
        }
        rec.comment = comment;

        // Unlock brilliant achievements if player genuinely earned !!
        if(graded.sym === '!!' && prevSym !== '!!' && rec.color === playerColor && typeof unlockAchievement === 'function'){
          unlockAchievement('brilliant_strike');
          if(typeof matchTrackingState !== 'undefined'){
            matchTrackingState.brilliantCount = (matchTrackingState.brilliantCount || 0) + 1;
            if(matchTrackingState.brilliantCount >= 2) unlockAchievement('double_brilliant');
            if(matchTrackingState.brilliantCount >= 3) unlockAchievement('triple_brilliant');
          }
        }

        // Update playerAccuracies in-place without duplicating
        if(rec.color === playerColor && typeof playerAccuracies !== 'undefined'){
          if(typeof rec._accIdx === 'number' && rec._accIdx >= 0 && rec._accIdx < playerAccuracies.length){
            playerAccuracies[rec._accIdx] = rec.accuracy;
          } else {
            rec._accIdx = playerAccuracies.length;
            playerAccuracies.push(rec.accuracy);
          }
          if(typeof updateAccuracyDisplay === 'function') updateAccuracyDisplay();
        }

        if(typeof renderMovesList === 'function') renderMovesList();
        if(idx === moveHistory.length - 1 && typeof updateLastMove === 'function'){
          updateLastMove(rec);
          if(graded.sym === '!!' && prevSym !== '!!' && typeof window.triggerCinematicCallout === 'function'){
            window.triggerCinematicCallout('!! BRILLIANT', 'brilliant');
          }
        }
      }
    } catch(e){}
    finally {
      reviewBusy = false;
      if(reviewQueue.length > 0) processReviewQueue();
    }
  }

  // Hook analyzeMove: instant fallback + real Chess.com WASM Stockfish refinement
  if(typeof window.analyzeMove === 'function'){
    const origAnalyze = window.analyzeMove;
    window.analyzeMove = function(idx){
      origAnalyze(idx);
      try {
        if(typeof moveHistory === 'undefined' || !moveHistory[idx]) return;
        const hasObstructions = typeof customModeState !== 'undefined' && customModeState &&
          (customModeState.frozenSquare || (customModeState.chaosCraters && customModeState.chaosCraters.length > 0));
        if(hasObstructions) return;
        // Skip Antichess (Stockfish standard rules don't apply to Antichess)
        if(typeof window.getActiveVariantKey === 'function' && window.getActiveVariantKey() === 'antichess') return;

        reviewQueue.push({ idx, rec: moveHistory[idx] });
        processReviewQueue();
      } catch(e){}
    };
  }
})();
