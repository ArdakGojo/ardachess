/* ============================================================================
   MasterChess — Enhanced 22-Bot Roster, Bot Personalities, Coach Hints,
   6 New Chess Variants (BabyChess, Chess960, King of the Hill, Three-Check,
   Horde, Atomic), Material Tray & FEN Position Importer
   ============================================================================ */
(function initBotsAndVariants(){
  // --------------------------------------------------------------------------
  // 1. ENHANCE CHESS BOTS (16 -> 22 BOTS WITH PERSONALITIES & SPEECH BUBBLES)
  // --------------------------------------------------------------------------
  const EXTRA_BOTS = [
    { level:0,  id:'bot_baby',      name:'Baby Bot',       elo:100,  depth:1, qDepth:0, skill:0,  blunderRate:0.45, avatar:'👶', isBabyBot:true, desc:'100 ELO • Super friendly toddler bot — perfect for BabyChess & beginners!' },
    { level:17, id:'bot_tal',       name:'Mikhail Tal',    elo:2750, depth:4, qDepth:5, skill:20, useHiddenSF:true, sfTime:720, avatar:'🔥', personality:'tal', desc:'2750 ELO • Magician from Riga — fearless sacrifices & relentless attacks' },
    { level:18, id:'bot_karpov',    name:'Anatoly Karpov', elo:2850, depth:4, qDepth:6, skill:20, useHiddenSF:true, sfTime:780, avatar:'🧊', personality:'karpov', desc:'2850 ELO • Boa Constrictor — suffocating positional squeeze' },
    { level:19, id:'bot_mittens',   name:'Mittens (1?)',   elo:3500, depth:4, qDepth:6, skill:20, isCarlsen:true, isMittens:true, sfTime:1150, avatar:'🐱', desc:'1 ELO?! • Secret 3500 ELO menace cat who purrs while checkmating you' },
    { level:20, id:'bot_alphazero', name:'AlphaZero',      elo:3550, depth:4, qDepth:6, skill:20, isCarlsen:true, isBrilliantBot:true, sfTime:1250, avatar:'🧠', personality:'alpha', desc:'3550 ELO • Neural self-play prodigy with alien positional sacrifices' },
    { level:21, id:'bot_dragon',    name:'Dragon Apex',    elo:3600, depth:4, qDepth:6, skill:20, isCarlsen:true, isBrilliantBot:true, sfTime:1350, avatar:'🐉', personality:'dragon', desc:'3600 ELO • Final Boss Grandmaster Engine — zero mercy' }
  ];

  if(typeof BOT_DIFFICULTIES !== 'undefined' && Array.isArray(BOT_DIFFICULTIES)){
    // Insert Baby Bot at the start and new boss bots at the end
    if(!BOT_DIFFICULTIES.some(b => b.id === 'bot_baby')){
      BOT_DIFFICULTIES.unshift(EXTRA_BOTS[0]);
    }
    EXTRA_BOTS.slice(1).forEach(bot => {
      if(!BOT_DIFFICULTIES.some(b => b.id === bot.id)){
        BOT_DIFFICULTIES.push(bot);
      }
    });
  }

  const BOT_QUOTES = {
    bot_baby: [
      '👶 "Goo-goo! Look at my horsie!"',
      '👶 "Whoa, nice move! You are so smart!"',
      '👶 "Hehe I like moving pawns!"'
    ],
    bot_muzeyyen: [
      '🛡️ Müzeyyen: "Solid development wins games. Let’s see your plan."',
      '🛡️ Müzeyyen: "My pawn structure is rock solid — try breaking through!"',
      '🛡️ Müzeyyen: "Careful on the dark squares..."'
    ],
    bot_murky: [
      '🌫️ Murky: "Let’s make this position wonderfully complicated."',
      '🌫️ Murky: "In murky waters, tactics decide everything."',
      '🌫️ Murky: "Are you sure that piece is actually defended?"'
    ],
    bot_tal: [
      '🔥 Tal: "You must take your opponent into a deep dark forest..."',
      '🔥 Tal: "Sacrifice first, calculate later!"',
      '🔥 Tal: "Your King looks a little lonely over there."'
    ],
    bot_karpov: [
      '🧊 Karpov: "Slowly... every square is now mine."',
      '🧊 Karpov: "No rush. Your position is already suffocating."'
    ],
    bot_alpha: [
      '🧠 AlphaZero: "Evaluating 80,000 neural branches... advantage confirmed."',
      '🧠 AlphaZero: "Material is temporary; piece activity is eternal."'
    ],
    bot_dragon: [
      '🐉 Dragon Apex: "Prepare for tactical annihilation."',
      '🐉 Dragon Apex: "Mate is closer than you think."'
    ],
    default: [
      '🤖 "Interesting line — calculating concrete replies."',
      '🤖 "Good tension in the center. Watch the tactical motifs."',
      '🤖 "Precision in the endgame will decide this one."'
    ]
  };

  function showBotBubble(text){
    let el = document.getElementById('botSpeechBubble');
    if(!el){
      const statusEl = document.getElementById('gameStatus');
      if(statusEl && statusEl.parentNode){
        el = document.createElement('div');
        el.id = 'botSpeechBubble';
        el.className = 'bot-speech-bubble';
        statusEl.parentNode.appendChild(el);
      }
    }
    if(el){
      el.textContent = text;
      el.style.display = 'block';
    }
  }

  // Side selector for Bot games ('w', 'b', 'random')
  window.selectedBotPlaySide = 'w';
  window.setBotPlaySide = function(side){
    window.selectedBotPlaySide = side;
    document.querySelectorAll('.bot-side-btn').forEach(b => {
      b.classList.toggle('primary', b.dataset.side === side);
    });
  };

  // Inject side selector into #difficultyScreen
  function injectBotSideSelector(){
    const grid = document.getElementById('difficultyGrid');
    if(!grid || document.getElementById('botSideSelectorBar')) return;
    const bar = document.createElement('div');
    bar.id = 'botSideSelectorBar';
    bar.style.cssText = 'display:flex;gap:8px;justify-content:center;align-items:center;margin-bottom:16px;flex-wrap:wrap';
    bar.innerHTML = `
      <span style="font-size:12px;color:var(--muted);font-weight:700">Play As:</span>
      <button type="button" class="bot-side-btn primary" data-side="w" onclick="setBotPlaySide('w')" style="padding:6px 14px;font-size:12px">⬜ White</button>
      <button type="button" class="bot-side-btn" data-side="random" onclick="setBotPlaySide('random')" style="padding:6px 14px;font-size:12px">🎲 Random</button>
      <button type="button" class="bot-side-btn" data-side="b" onclick="setBotPlaySide('b')" style="padding:6px 14px;font-size:12px">⬛ Black</button>
    `;
    grid.parentNode.insertBefore(bar, grid);
  }

  // Hook startBotGame to support Black/Random side + Baby Bot intro
  if(typeof window.startBotGame === 'function'){
    const origStartBot = window.startBotGame;
    window.startBotGame = function(diff){
      origStartBot(diff);
      const sideChoice = window.selectedBotPlaySide || 'w';
      const chosenColor = sideChoice === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : sideChoice;
      if(chosenColor === 'b'){
        playerColor = 'b';
        boardFlipped = true;
        isPlayerTurn = false;
        if(typeof renderCurrentBoard === 'function') renderCurrentBoard();
        if(typeof makeBotMove === 'function') setTimeout(makeBotMove, 450);
      }
      const quotes = BOT_QUOTES[diff?.id] || BOT_QUOTES.default;
      showBotBubble(quotes[0]);
      updateMaterialTray();
    };
  }

  // --------------------------------------------------------------------------
  // 2. LIVE MATERIAL BALANCE & CAPTURED PIECES TRAY
  // --------------------------------------------------------------------------
  const PIECE_VALS = { p: 1, n: 3, b: 3, r: 5, q: 9 };
  const PIECE_GLYPHS = {
    w: { p: '♙', n: '♘', b: '♗', r: '♖', q: '♕' },
    b: { p: '♟', n: '♞', b: '♝', r: '♜', q: '♛' }
  };

  function updateMaterialTray(){
    const tray = document.getElementById('materialBalanceTray');
    if(!tray || typeof game === 'undefined' || !game) return;
    const startCounts = { p:8, n:2, b:2, r:2, q:1 };
    const curW = { p:0, n:0, b:0, r:0, q:0 };
    const curB = { p:0, n:0, b:0, r:0, q:0 };
    let scoreW = 0, scoreB = 0;

    game.board().forEach(row => row.forEach(sq => {
      if(!sq || sq.type === 'k') return;
      if(sq.color === 'w'){ curW[sq.type]++; scoreW += PIECE_VALS[sq.type] || 0; }
      else { curB[sq.type]++; scoreB += PIECE_VALS[sq.type] || 0; }
    }));

    const capByWhite = [];
    const capByBlack = [];
    ['q','r','b','n','p'].forEach(t => {
      for(let i = 0; i < Math.max(0, startCounts[t] - curB[t]); i++) capByWhite.push(PIECE_GLYPHS.b[t]);
      for(let i = 0; i < Math.max(0, startCounts[t] - curW[t]); i++) capByBlack.push(PIECE_GLYPHS.w[t]);
    });

    const diff = scoreW - scoreB;
    const advStr = diff > 0 ? `⬜ +${diff}` : diff < 0 ? `⬛ +${Math.abs(diff)}` : '⚖️ Equal';
    tray.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;gap:8px;flex-wrap:wrap">
        <span style="color:#e2e8f0" title="Captured by White">${capByWhite.join('') || '—'}</span>
        <b style="font-family:var(--f-mono);color:var(--gold)">${advStr}</b>
        <span style="color:#94a3b8" title="Captured by Black">${capByBlack.join('') || '—'}</span>
      </div>
    `;
  }

  // --------------------------------------------------------------------------
  // 3. LIVE COACH HINT (BEST MOVE HIGHLIGHT FOR CASUAL BOT & BABYCHESS)
  // --------------------------------------------------------------------------
  window.showCoachMoveHint = async function(){
    if(typeof game === 'undefined' || !gameStarted){ showToast('Start a game first!'); return; }
    if(typeof isRankedMode === 'function' && isRankedMode()){
      showToast('⚠️ Coach Hints are disabled in Ranked Mode!');
      return;
    }
    if(typeof isOnlineMode === 'function' && isOnlineMode()){
      showToast('⚠️ Coach Hints are disabled in Online Matches!');
      return;
    }
    if(!isPlayerTurn){ showToast('Wait for your turn!'); return; }

    showToast('💡 Coach is analyzing best move...', 1500);
    let best = null;
    try {
      if(typeof findScaledBotMove === 'function'){
        const res = await findScaledBotMove(game, { elo: 2600, depth: 4, qDepth: 5, skill: 20, blunderRate: 0 });
        if(res && res.move) best = res.move;
      }
    } catch(e){}
    if(!best){
      const moves = game.moves({ verbose: true });
      if(moves.length) best = moves[0];
    }
    if(!best) return;

    document.querySelectorAll('#board .square.coach-hint-sq').forEach(el => el.classList.remove('coach-hint-sq'));
    const fromEl = document.querySelector(`#board .square[data-square="${best.from}"]`);
    const toEl = document.querySelector(`#board .square[data-square="${best.to}"]`);
    if(fromEl) fromEl.classList.add('coach-hint-sq');
    if(toEl) toEl.classList.add('coach-hint-sq');
    showToast(`💡 Coach Hint: Move ${best.from.toUpperCase()} ➔ ${best.to.toUpperCase()}`, 3200);
    setTimeout(() => {
      document.querySelectorAll('#board .square.coach-hint-sq').forEach(el => el.classList.remove('coach-hint-sq'));
    }, 3400);
  };

  // --------------------------------------------------------------------------
  // 4. 6 NEW PLAYABLE CHESS VARIANTS (BABYCHESS, CHESS960, KOTH, 3-CHECK, HORDE, ATOMIC)
  // --------------------------------------------------------------------------
  let threeCheckCounts = { w: 0, b: 0 };
  const KOTH_HILL = ['d4', 'e4', 'd5', 'e5'];

  function generateChess960BackRank(){
    const pieces = Array(8).fill(null);
    // Light & dark bishops
    const lightSq = [1, 3, 5, 7][Math.floor(Math.random() * 4)];
    const darkSq = [0, 2, 4, 6][Math.floor(Math.random() * 4)];
    pieces[lightSq] = 'b';
    pieces[darkSq] = 'b';
    const empty = () => pieces.map((v, i) => v === null ? i : -1).filter(i => i >= 0);
    // Queen
    let emp = empty();
    pieces[emp[Math.floor(Math.random() * emp.length)]] = 'q';
    // 2 Knights
    for(let k = 0; k < 2; k++){
      emp = empty();
      pieces[emp[Math.floor(Math.random() * emp.length)]] = 'n';
    }
    // Remaining 3 squares MUST be Rook - King - Rook in order!
    emp = empty();
    pieces[emp[0]] = 'r';
    pieces[emp[1]] = 'k';
    pieces[emp[2]] = 'r';
    const blackRow = pieces.join('');
    const whiteRow = blackRow.toUpperCase();
    return `${blackRow}/pppppppp/8/8/8/8/PPPPPPPP/${whiteRow} w - - 0 1`;
  }

  const VARIANT_CONFIGS = {
    babychess: {
      name: 'Team B Rival (2v2 Bughouse)',
      badge: '🤝 BABY CHESS — 4P 2v2 TEAM BUGHOUSE',
      avatar: '🤝',
      color: '#38bdf8',
      fen: null,
      botIdx: 3,
      intro: '🤝 4-Player 2v2 Team BabyChess (Bughouse)! Your teammate captures pieces on Board 2 and sends them to your Pocket — click any pocket piece to DROP it on the board!'
    },
    crazyhouse: {
      name: 'Crazyhouse Tactician',
      badge: '🌀 CRAZYHOUSE (PIECE DROPS)',
      avatar: '🌀',
      color: '#ec4899',
      fen: null,
      botIdx: 4,
      intro: '🌀 Crazyhouse! Every enemy piece you capture joins your Reserve Pocket — drop it onto any empty square on your turn!'
    },
    fogofwar: {
      name: 'Shadow Phantom',
      badge: '🌫️ FOG OF WAR (CHESS.COM)',
      avatar: '🌫️',
      color: '#94a3b8',
      fen: null,
      botIdx: 4,
      intro: '🌫️ Fog of War! You can only see squares your pieces occupy or can legally reach!'
    },
    antichess: {
      name: 'Giveaway Master',
      badge: '🔄 ANTICHESS (CAPTURES MANDATORY)',
      avatar: '🔄',
      color: '#22c55e',
      fen: null,
      botIdx: 3,
      intro: '🔄 Antichess! Capturing is MANDATORY whenever possible. First player to lose all pieces (or get stalemated) WINS!'
    },
    chess960: {
      name: 'Fischer960 Engine',
      badge: '🎲 CHESS960 (FISCHER RANDOM)',
      avatar: '🎲',
      color: '#f59e0b',
      fenFn: generateChess960BackRank,
      botIdx: 4,
      intro: '🎲 Chess960 started! Randomized grandmaster starting position!'
    },
    koth: {
      name: 'Hill Guardian',
      badge: '🏔️ KING OF THE HILL',
      avatar: '🏔️',
      color: '#eab308',
      fen: null,
      botIdx: 4,
      intro: '🏔️ King of the Hill! First King to stand on d4, e4, d5, or e5 WINS immediately!'
    },
    threecheck: {
      name: 'Check Hunter',
      badge: '⚡ THREE-CHECK CHESS',
      avatar: '⚡',
      color: '#a855f7',
      fen: null,
      botIdx: 4,
      intro: '⚡ Three-Check Chess! Deliver 3 checks to win immediately!'
    },
    horde: {
      name: 'Royal Defense',
      badge: '🛡️ HORDE CHESS (35 PAWNS)',
      avatar: '🛡️',
      color: '#10b981',
      fen: 'rnbqkbnr/pppppppp/8/1PP2PP1/PPPPPPPP/PPPPPPPP/PPPPPPPP/PPPPKPPP w kq - 0 1',
      botIdx: 5,
      intro: '🛡️ Horde Chess! Command a massive wave of 35 Pawns against the Black army — Black wins if all your pawns are wiped out!'
    },
    atomic: {
      name: 'Atomic Tactician',
      badge: '💣 ATOMIC EXPLOSION CHESS',
      avatar: '💣',
      color: '#ef4444',
      fen: null,
      botIdx: 4,
      intro: '💣 Atomic Chess! Captures explode all adjacent non-pawns in a 3×3 blast. Kings cannot capture and you cannot blast your own King!'
    }
  };

  // ==========================================================================
  // STRICT CUSTOM VARIANT RULES ENGINE (Antichess, Atomic, Horde, Fog, KOTH, 3-Check, Crazyhouse)
  // ==========================================================================
  const FILES_STR = 'abcdefgh';
  let botReservePocket = [];

  window.activeOnlineVariant = 'standard';

  function getActiveVariantKey(){
    if(typeof gameMode === 'string' && gameMode.startsWith('custom-')){
      return gameMode.slice(7);
    }
    if(typeof isOnlineMode === 'function' && isOnlineMode() && window.activeOnlineVariant && window.activeOnlineVariant !== 'standard'){
      return window.activeOnlineVariant;
    }
    return null;
  }
  window.getActiveVariantKey = getActiveVariantKey;
  window.generateVariantInitialFen = function(variant){
    const cfg = VARIANT_CONFIGS[variant];
    if(!cfg) return null;
    if(typeof cfg.fenFn === 'function') return cfg.fenFn();
    return cfg.fen || null;
  };
  window.VARIANT_CONFIGS_PUBLIC = VARIANT_CONFIGS;

  function findKingSquare(chessInst, color){
    const b = chessInst.board();
    for(let r = 0; r < 8; r++){
      for(let f = 0; f < 8; f++){
        const p = b[r][f];
        if(p && p.type === 'k' && p.color === color){
          return FILES_STR[f] + (8 - r);
        }
      }
    }
    return null;
  }

  function squaresAdjacent(sq1, sq2){
    if(!sq1 || !sq2) return false;
    const df = Math.abs(FILES_STR.indexOf(sq1[0]) - FILES_STR.indexOf(sq2[0]));
    const dr = Math.abs(parseInt(sq1[1], 10) - parseInt(sq2[1], 10));
    return df <= 1 && dr <= 1;
  }

  function isAtomicMoveLegal(chessInst, move){
    if(!move.captured) return true;
    // Official Atomic Rule 1: Kings can NEVER capture
    if(move.piece === 'k') return false;
    // Official Atomic Rule 2: Cannot detonate your own King
    const ownKing = findKingSquare(chessInst, move.color);
    if(ownKing && squaresAdjacent(move.to, ownKing)) return false;
    return true;
  }

  function generateAntichessMoves(chessInst){
    if(!chessInst) return [];
    const b = chessInst.board();
    const turn = chessInst.turn();
    const fenParts = chessInst.fen().split(' ');
    const epSq = (fenParts[3] && fenParts[3] !== '-') ? fenParts[3] : null;
    const inB = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
    const sqOf = (r, c) => FILES_STR[c] + (8 - r);
    const pseudo = [];

    const addMove = (from, to, piece, captured, promotion, isEp) => {
      const pSym = piece === 'p' ? (captured ? from[0] : '') : piece.toUpperCase();
      const san = `${pSym}${captured ? 'x' : ''}${to}${promotion ? '=' + promotion.toUpperCase() : ''}`;
      pseudo.push({ from, to, color: turn, piece, captured: captured || null, promotion: promotion || null, isEp: !!isEp, san });
    };

    for(let r = 0; r < 8; r++){
      for(let c = 0; c < 8; c++){
        const p = b[r][c];
        if(!p || p.color !== turn) continue;
        const from = sqOf(r, c);

        if(p.type === 'p'){
          const dir = turn === 'w' ? -1 : 1;
          const startRow = turn === 'w' ? 6 : 1;
          const promoRow = turn === 'w' ? 0 : 7;
          // 1 forward
          if(inB(r + dir, c) && !b[r + dir][c]){
            const to = sqOf(r + dir, c);
            if(r + dir === promoRow){
              ['q','r','b','n'].forEach(pr => addMove(from, to, 'p', null, pr));
            } else {
              addMove(from, to, 'p', null, null);
              // 2 forward from starting rank
              if(r === startRow && inB(r + dir * 2, c) && !b[r + dir * 2][c]){
                addMove(from, sqOf(r + dir * 2, c), 'p', null, null);
              }
            }
          }
          // Diagonal captures (INCLUDING capturing enemy King!) + En Passant
          for(const dc of [-1, 1]){
            const nr = r + dir, nc = c + dc;
            if(!inB(nr, nc)) continue;
            const to = sqOf(nr, nc);
            const target = b[nr][nc];
            if(target && target.color !== turn){
              if(nr === promoRow){
                ['q','r','b','n'].forEach(pr => addMove(from, to, 'p', target.type, pr));
              } else {
                addMove(from, to, 'p', target.type, null);
              }
            } else if(epSq && to === epSq){
              addMove(from, to, 'p', 'p', null, true);
            }
          }
        } else if(p.type === 'n'){
          const jumps = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
          for(const [dr, dc] of jumps){
            const nr = r + dr, nc = c + dc;
            if(!inB(nr, nc)) continue;
            const target = b[nr][nc];
            if(!target || target.color !== turn){
              addMove(from, sqOf(nr, nc), 'n', target ? target.type : null, null);
            }
          }
        } else if(p.type === 'k'){
          // Official Antichess: King moves 1 square in any direction, NO castling, CAN move into check & CAN eat enemy King!
          for(let dr = -1; dr <= 1; dr++){
            for(let dc = -1; dc <= 1; dc++){
              if(dr === 0 && dc === 0) continue;
              const nr = r + dr, nc = c + dc;
              if(!inB(nr, nc)) continue;
              const target = b[nr][nc];
              if(!target || target.color !== turn){
                addMove(from, sqOf(nr, nc), 'k', target ? target.type : null, null);
              }
            }
          }
        } else {
          const dirs = [];
          if(p.type === 'b' || p.type === 'q') dirs.push([-1,-1],[-1,1],[1,-1],[1,1]);
          if(p.type === 'r' || p.type === 'q') dirs.push([-1,0],[1,0],[0,-1],[0,1]);
          for(const [dr, dc] of dirs){
            let nr = r + dr, nc = c + dc;
            while(inB(nr, nc)){
              const target = b[nr][nc];
              if(!target){
                addMove(from, sqOf(nr, nc), p.type, null, null);
              } else {
                if(target.color !== turn){
                  addMove(from, sqOf(nr, nc), p.type, target.type, null);
                }
                break;
              }
              nr += dr; nc += dc;
            }
          }
        }
      }
    }

    // Official Antichess Rule: If ANY capture exists (including eating the King!), ONLY captures are legal!
    const captures = pseudo.filter(m => !!m.captured);
    return captures.length > 0 ? captures : pseudo;
  }

  window.executeAntichessMove = function(chessInst, from, to, promotion){
    if(!chessInst) return null;
    const legal = generateAntichessMoves(chessInst);
    const move = legal.find(m => m.from === from && m.to === to && (!promotion || !m.promotion || m.promotion === promotion));
    if(!move) return null;

    const movingPiece = chessInst.get(from);
    if(!movingPiece) return null;

    // Remove en passant victim if applicable
    if(move.isEp){
      const victimRank = movingPiece.color === 'w' ? (parseInt(to[1], 10) - 1) : (parseInt(to[1], 10) + 1);
      chessInst.remove(to[0] + victimRank);
    }

    chessInst.remove(from);
    chessInst.remove(to);
    chessInst.put({ type: move.promotion || movingPiece.type, color: movingPiece.color }, to);

    // Update FEN turn & en-passant square cleanly (no castling in Antichess)
    const parts = chessInst.fen().split(' ');
    parts[1] = movingPiece.color === 'w' ? 'b' : 'w';
    parts[2] = '-';
    if(movingPiece.type === 'p' && Math.abs(parseInt(to[1], 10) - parseInt(from[1], 10)) === 2){
      const midRank = (parseInt(from[1], 10) + parseInt(to[1], 10)) / 2;
      parts[3] = from[0] + midRank;
    } else {
      parts[3] = '-';
    }
    chessInst.load(parts.join(' '));
    return move;
  };

  window.getVariantLegalMoves = function(chessInst, square){
    if(!chessInst) return [];
    const vKey = getActiveVariantKey();

    // Antichess: Full King-capturable, no-check, no-castling, mandatory-capture generator!
    if(vKey === 'antichess'){
      const antiMoves = generateAntichessMoves(chessInst);
      return square ? antiMoves.filter(m => m.from === square) : antiMoves;
    }

    let allMoves = chessInst.moves({ verbose: true });

    // Filter Chaos Craters & Blizzard Frozen pieces
    if(typeof customModeState !== 'undefined'){
      if(customModeState.chaosCraters && customModeState.chaosCraters.length){
        allMoves = allMoves.filter(m => !customModeState.chaosCraters.includes(m.to));
      }
      if(customModeState.frozenSquare){
        allMoves = allMoves.filter(m => m.from !== customModeState.frozenSquare);
      }
    }

    // Atomic: No King captures & no self-detonation
    if(vKey === 'atomic'){
      allMoves = allMoves.filter(m => isAtomicMoveLegal(chessInst, m));
    }

    if(square){
      return allMoves.filter(m => m.from === square);
    }
    return allMoves;
  };

  window.validateVariantMove = function(from, to){
    if(typeof game === 'undefined' || !game) return { ok: true };
    const vKey = getActiveVariantKey();

    if(vKey === 'antichess'){
      const legal = generateAntichessMoves(game);
      if(!legal.some(m => m.from === from && m.to === to)){
        const hasCaps = legal.some(m => !!m.captured);
        return {
          ok: false,
          reason: hasCaps
            ? '🔄 Antichess Rule: Capturing is MANDATORY! You must eat an enemy piece (Kings are eatable too)!'
            : '🔄 Antichess Rule: Illegal move (Castling is forbidden in Antichess)!'
        };
      }
    }

    if(vKey === 'atomic'){
      const matching = game.moves({ square: from, verbose: true }).find(m => m.to === to);
      if(matching && !isAtomicMoveLegal(game, matching)){
        return { ok: false, reason: '💣 Atomic Rule: Kings cannot capture and you cannot blast your own King!' };
      }
    }

    return { ok: true };
  };

  window.pickVariantBotMove = function(chessInst){
    if(!chessInst || typeof gameMode === 'undefined') return null;
    const vMoves = window.getVariantLegalMoves(chessInst);
    if(vMoves.length === 0) return null;

    // 1) Antichess Bot: STRICTLY OBLIGATED to eat a piece (including King!) whenever possible!
    if(gameMode === 'custom-antichess'){
      const pieceVals = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 4 };
      const captures = vMoves.filter(m => !!m.captured);
      if(captures.length > 0){
        // Prefer capturing with a high-value piece so opponent is forced to recapture it!
        captures.sort((a, b) => (pieceVals[b.piece] || 1) - (pieceVals[a.piece] || 1));
        return captures[0];
      }
      // No captures available: prefer moves that force the player to capture our piece next turn!
      let bestOffer = null, bestOfferScore = -999;
      for(const m of vMoves){
        const sim = new Chess(chessInst.fen());
        window.executeAntichessMove(sim, m.from, m.to, m.promotion);
        const oppMoves = generateAntichessMoves(sim);
        const oppCaps = oppMoves.filter(om => !!om.captured);
        let score = 0;
        if(oppCaps.length > 0){
          score = 60 + Math.max(...oppCaps.map(om => pieceVals[om.captured] || 1)) * 10;
        } else {
          score = (pieceVals[m.piece] || 1) * 2 + Math.random() * 3;
        }
        if(score > bestOfferScore){ bestOfferScore = score; bestOffer = m; }
      }
      return bestOffer || vMoves[0];
    }

    // 2) Atomic Bot: Immediately take any legal capture that blasts opponent's King!
    if(gameMode === 'custom-atomic'){
      const oppColor = chessInst.turn() === 'w' ? 'b' : 'w';
      const oppKing = findKingSquare(chessInst, oppColor);
      if(oppKing){
        const killShot = vMoves.find(m => m.captured && squaresAdjacent(m.to, oppKing));
        if(killShot) return killShot;
      }
      return null; // Let engine choose, then app.js enforces Atomic legality
    }

    // 3) King of the Hill Bot: Step King onto d4/e4/d5/e5 immediately if legal!
    if(gameMode === 'custom-koth'){
      const hillWin = vMoves.find(m => m.piece === 'k' && KOTH_HILL.includes(m.to));
      if(hillWin) return hillWin;
      return null;
    }

    // 4) Three-Check Bot: Deliver check immediately if bot has 2 checks (or 40% chance earlier)
    if(gameMode === 'custom-threecheck'){
      const botCol = chessInst.turn();
      const checks = vMoves.filter(m => m.san && (m.san.includes('+') || m.san.includes('#')));
      if(checks.length > 0 && ((threeCheckCounts[botCol] || 0) >= 2 || Math.random() < 0.45)){
        return checks[0];
      }
      return null;
    }

    // 5) Crazyhouse Bot: Smart, reliable reserve piece dropping (block check, give check, or attack center!)
    if(gameMode === 'custom-crazyhouse' && botReservePocket.length > 0){
      const botCol = chessInst.turn();
      const pieceRank = { q: 5, r: 4, b: 3, n: 2, p: 1 };
      // Sort reserve indices by highest value first
      const rankedIndices = botReservePocket
        .map((t, i) => ({ t, i, v: pieceRank[t] || 1 }))
        .sort((a, b) => b.v - a.v);

      const emptySqs = [];
      for(let r = 0; r < 8; r++){
        for(let f = 0; f < 8; f++){
          const sq = FILES_STR[f] + (8 - r);
          if(!chessInst.get(sq)) emptySqs.push(sq);
        }
      }
      // Prefer central & opponent-side squares
      const oppRank = botCol === 'b' ? 2 : 7;
      emptySqs.sort((a, b) => {
        const da = Math.abs(FILES_STR.indexOf(a[0]) - 3.5) + Math.abs(parseInt(a[1], 10) - oppRank) * 0.7;
        const db = Math.abs(FILES_STR.indexOf(b[0]) - 3.5) + Math.abs(parseInt(b[1], 10) - oppRank) * 0.7;
        return da - db;
      });

      const inCheckNow = chessInst.in_check();
      let chosenDrop = null;

      // Priority A: Find a drop that blocks check (if in check) OR delivers check to opponent!
      for(const item of rankedIndices){
        for(const sq of emptySqs){
          if(item.t === 'p' && (sq[1] === '1' || sq[1] === '8')) continue;
          const test = new Chess(chessInst.fen());
          test.put({ type: item.t, color: botCol }, sq);
          if(test.in_check()) continue; // Still leaves bot in check -> illegal
          if(inCheckNow){
            chosenDrop = { idx: item.i, type: item.t, sq };
            break;
          }
          // Check if dropping here delivers check to opponent!
          const parts = test.fen().split(' ');
          parts[1] = botCol === 'w' ? 'b' : 'w';
          parts[3] = '-';
          const afterTest = new Chess();
          if(afterTest.load(parts.join(' ')) && afterTest.in_check()){
            chosenDrop = { idx: item.i, type: item.t, sq };
            break;
          }
        }
        if(chosenDrop) break;
      }

      // Priority B: Otherwise 65% chance to drop strongest piece onto a strong empty square!
      if(!chosenDrop && !inCheckNow && Math.random() < 0.65){
        const bestItem = rankedIndices[0];
        for(const sq of emptySqs.slice(0, 18)){
          if(bestItem.t === 'p' && (sq[1] === '1' || sq[1] === '8')) continue;
          const test = new Chess(chessInst.fen());
          test.put({ type: bestItem.t, color: botCol }, sq);
          if(!test.in_check()){
            chosenDrop = { idx: bestItem.i, type: bestItem.t, sq };
            break;
          }
        }
      }

      if(chosenDrop){
        const fenBefore = chessInst.fen();
        chessInst.put({ type: chosenDrop.type, color: botCol }, chosenDrop.sq);
        const parts = chessInst.fen().split(' ');
        parts[1] = botCol === 'w' ? 'b' : 'w';
        parts[3] = '-';
        chessInst.load(parts.join(' '));
        botReservePocket.splice(chosenDrop.idx, 1);
        lastMove = { from: chosenDrop.sq, to: chosenDrop.sq };
        moveHistory.push({
          from: chosenDrop.sq, to: chosenDrop.sq,
          san: `${chosenDrop.type.toUpperCase()}@${chosenDrop.sq}`,
          fen: chessInst.fen(), fenBefore, color: botCol
        });
        if(typeof playMoveSound === 'function') playMoveSound(false);
        renderCurrentBoard();
        renderMovesList();
        renderPocketHud();
        updateStatus();
        showToast(`🌀 Bot dropped ${chosenDrop.type.toUpperCase()} onto ${chosenDrop.sq.toUpperCase()}!`);
        if(chessInst.game_over() && typeof handleGameOver === 'function') handleGameOver();
        return '__BOT_DROPPED__';
      }
    }

    return null;
  };

  function computeFogVisibleSquares(chessInst, color){
    const visible = new Set();
    const b = chessInst.board();
    const inBounds = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
    const toSq = (r, c) => FILES_STR[c] + (8 - r);

    for(let r = 0; r < 8; r++){
      for(let c = 0; c < 8; c++){
        const p = b[r][c];
        if(!p || p.color !== color) continue;
        visible.add(toSq(r, c));

        if(p.type === 'p'){
          const dir = color === 'w' ? -1 : 1;
          const startRow = color === 'w' ? 6 : 1;
          if(inBounds(r + dir, c)){
            if(!b[r + dir][c]){
              visible.add(toSq(r + dir, c));
              if(r === startRow && inBounds(r + dir * 2, c) && !b[r + dir * 2][c]){
                visible.add(toSq(r + dir * 2, c));
              }
            }
          }
          // Official Fog of War: Pawns only see diagonal squares if an enemy piece is capturable there!
          if(inBounds(r + dir, c - 1) && b[r + dir][c - 1] && b[r + dir][c - 1].color !== color){
            visible.add(toSq(r + dir, c - 1));
          }
          if(inBounds(r + dir, c + 1) && b[r + dir][c + 1] && b[r + dir][c + 1].color !== color){
            visible.add(toSq(r + dir, c + 1));
          }
        } else if(p.type === 'n'){
          const jumps = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
          jumps.forEach(([dr, dc]) => { if(inBounds(r + dr, c + dc)) visible.add(toSq(r + dr, c + dc)); });
        } else if(p.type === 'k'){
          for(let dr = -1; dr <= 1; dr++){
            for(let dc = -1; dc <= 1; dc++){
              if(inBounds(r + dr, c + dc)) visible.add(toSq(r + dr, c + dc));
            }
          }
        } else {
          const dirs = [];
          if(p.type === 'b' || p.type === 'q') dirs.push([-1,-1],[-1,1],[1,-1],[1,1]);
          if(p.type === 'r' || p.type === 'q') dirs.push([-1,0],[1,0],[0,-1],[0,1]);
          for(const [dr, dc] of dirs){
            let nr = r + dr, nc = c + dc;
            while(inBounds(nr, nc)){
              visible.add(toSq(nr, nc));
              if(b[nr][nc]) break; // Stop ray at first piece
              nr += dr; nc += dc;
            }
          }
        }
      }
    }
    return visible;
  }

  // 4-Player 2v2 Bughouse (Team BabyChess) & Crazyhouse Reserve Pocket Engine
  let reservePocket = []; // ['n', 'p', 'b', 'r', 'q']
  let selectedDropIdx = -1;
  let bughouseTicker = null;
  let teamB2Score = { teamA: 0, teamB: 0 };

  function stopBughouseTicker(){
    if(bughouseTicker){ clearInterval(bughouseTicker); bughouseTicker = null; }
  }

  // 4-Player 2v2 Bughouse (Team BabyChess) Live Board 2 Engine + Reserve Pocket
  let board2Game = null;
  let board2LastMove = '';
  let teammateB2Pocket = [];

  function getTeammateB2Color(){
    return (typeof playerColor !== 'undefined' && playerColor === 'b') ? 'w' : 'b';
  }

  function renderMiniBoard2Html(sizePx){
    if(!board2Game) return '';
    const b = board2Game.board();
    const uMap = { wp:'♙', wn:'♘', wb:'♗', wr:'♖', wq:'♕', wk:'♔', bp:'♟', bn:'♞', bb:'♝', br:'♜', bq:'♛', bk:'♚' };
    const sqPx = Math.floor(sizePx / 8);
    const imgPx = Math.max(12, Math.floor(sqPx * 0.88));
    // Orient Table 2 from Teammate's perspective (opposite of playerColor!)
    const flipB2 = getTeammateB2Color() === 'b';
    let html = `<div style="display:grid;grid-template-columns:repeat(8,${sqPx}px);width:${sqPx * 8}px;height:${sqPx * 8}px;margin:0 auto;border-radius:8px;overflow:hidden;border:1.5px solid rgba(56,189,248,0.45)">`;
    for(let vr = 0; vr < 8; vr++){
      for(let vf = 0; vf < 8; vf++){
        const r = flipB2 ? 7 - vr : vr;
        const f = flipB2 ? 7 - vf : vf;
        const isLight = (r + f) % 2 === 0;
        const p = b[r][f];
        const bg = isLight ? 'var(--light-sq, #eeeed2)' : 'var(--dark-sq, #769656)';
        let inner = '';
        if(p){
          const src = (typeof PIECE_URL !== 'undefined' && PIECE_URL[p.color] && PIECE_URL[p.color][p.type]) ? PIECE_URL[p.color][p.type] : null;
          inner = src
            ? `<img src="${src}" alt="${p.color + p.type}" draggable="false" style="width:${imgPx}px;height:${imgPx}px;object-fit:contain;pointer-events:none;user-select:none">`
            : `<span style="font-size:${Math.floor(sqPx * 0.72)}px;line-height:1">${uMap[p.color + p.type] || ''}</span>`;
        }
        html += `<div style="width:${sqPx}px;height:${sqPx}px;background:${bg};display:flex;align-items:center;justify-content:center">${inner}</div>`;
      }
    }
    html += `</div>`;
    return html;
  }

  window.openBabyChessBoard2Modal = function(){
    if(typeof openModal !== 'function') return;
    if(!board2Game) board2Game = new Chess();
    const tmCol = getTeammateB2Color();
    const tmLabel = tmCol === 'w' ? 'White ⬜' : 'Black ⬛';
    const rvLabel = tmCol === 'w' ? 'Black ⬛' : 'White ⬜';
    openModal(`
      <h2>🤝 Table 2 Live View (Teammate vs Rival #2)</h2>
      <p style="font-size:12px;color:var(--muted);margin-bottom:8px">
        <b>Team A Teammate (${tmLabel})</b> vs <b>Team B Rival #2 (${rvLabel})</b> • Last Move: <b id="b2ModalLastMove" style="color:var(--gold)">${board2LastMove || 'Starting...'}</b>
      </p>
      <div id="b2ModalBoardWrap" style="margin:8px 0">${renderMiniBoard2Html(288)}</div>
      <div style="font-size:11.5px;color:#7dd3fc;margin:8px 0">
        Teammate Captures Sent to You: <b>${teamB2Score.teamA}</b> • Rival #2 Captures: <b>${teamB2Score.teamB}</b>
      </div>
      <div class="modal-buttons">
        <button class="primary" onclick="closeModal()">← Return to Your Table (Board 1)</button>
      </div>
    `);
  };

  function stepBabyChessBoard2(){
    if(!gameStarted || getActiveVariantKey() !== 'babychess' || !board2Game){
      stopBughouseTicker();
      return;
    }
    // If Board 1 already ended (player won or lost), stop Board 2 immediately!
    if(typeof game !== 'undefined' && game && game.game_over()){
      stopBughouseTicker();
      return;
    }
    const tmCol = getTeammateB2Color();
    // If it's Teammate's turn on Table 2 and you sent them pieces, let them DROP a piece onto Table 2!
    if(board2Game.turn() === tmCol && teammateB2Pocket.length > 0 && !board2Game.in_check() && Math.random() < 0.55){
      const dropType = teammateB2Pocket.pop();
      const emptyB2 = [];
      for(let r = 0; r < 8; r++){
        for(let f = 0; f < 8; f++){
          const sq = FILES_STR[f] + (8 - r);
          if(dropType === 'p' && (sq[1] === '1' || sq[1] === '8')) continue;
          if(!board2Game.get(sq)) emptyB2.push(sq);
        }
      }
      if(emptyB2.length > 0){
        const sq = emptyB2[Math.floor(Math.random() * Math.min(12, emptyB2.length))];
        const testB2 = new Chess(board2Game.fen());
        testB2.put({ type: dropType, color: tmCol }, sq);
        if(!testB2.in_check()){
          board2Game.put({ type: dropType, color: tmCol }, sq);
          const parts = board2Game.fen().split(' ');
          parts[1] = tmCol === 'w' ? 'b' : 'w';
          parts[3] = '-';
          board2Game.load(parts.join(' '));
          board2LastMove = `${dropType.toUpperCase()}@${sq}`;
          const modalWrap = document.getElementById('b2ModalBoardWrap');
          if(modalWrap) modalWrap.innerHTML = renderMiniBoard2Html(288);
          const modalLm = document.getElementById('b2ModalLastMove');
          if(modalLm) modalLm.textContent = board2LastMove;
          renderPocketHud();
          return;
        }
      }
    }

    const moves = board2Game.moves({ verbose: true });
    if(moves.length === 0){
      stopBughouseTicker();
      return;
    }
    // Prefer captures/checks on Board 2 so pieces actively flow between tables!
    const caps = moves.filter(m => m.captured);
    const checks = moves.filter(m => m.san && m.san.includes('+'));
    const pool = (caps.length && Math.random() < 0.72) ? caps : (checks.length && Math.random() < 0.5) ? checks : moves;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    const res = board2Game.move(pick);
    if(!res) return;
    board2LastMove = res.san;

    // Teammate is ALWAYS the opposite color of playerColor on Board 2!
    if(res.captured && res.captured !== 'k'){
      if(res.color === tmCol){
        teamB2Score.teamA++;
        if(reservePocket.length < 8){
          reservePocket.push(res.captured);
          showToast(`🤝 Table 2: Teammate (${tmCol === 'w' ? 'White' : 'Black'}) captured ${res.captured.toUpperCase()} (${res.san}) → Sent to your Pocket!`, 2400);
        }
      } else {
        teamB2Score.teamB++;
      }
    }

    // Live-update Table 2 modal if user is currently watching it!
    const modalWrap = document.getElementById('b2ModalBoardWrap');
    if(modalWrap) modalWrap.innerHTML = renderMiniBoard2Html(288);
    const modalLm = document.getElementById('b2ModalLastMove');
    if(modalLm) modalLm.textContent = board2LastMove;

    renderPocketHud();

    // Official Bughouse Rule: If checkmate happens on Board 2, the ENTIRE 4-player match ends immediately!
    if(board2Game.in_checkmate()){
      stopBughouseTicker();
      const teammateWon = res.color === tmCol;
      if(typeof finalizeMatchOutcome === 'function'){
        finalizeMatchOutcome(
          teammateWon ? 1 : 0,
          teammateWon ? '🤝 Team A BabyChess Victory!' : '🤝 Team B Won BabyChess',
          teammateWon
            ? `Your Teammate (${tmCol === 'w' ? 'White' : 'Black'}) delivered checkmate (${res.san}) on Table 2! Team A wins!`
            : `Rival #2 checkmated your Teammate (${res.san}) on Table 2!`
        );
      }
    }
  }

  function renderPocketHud(){
    const vKey = getActiveVariantKey();
    const isDropMode = vKey === 'babychess' || vKey === 'crazyhouse';
    if(!isDropMode) return;
    const panel = document.getElementById('cardsHudPanel');
    const list = document.getElementById('cardsHudList');
    if(!panel || !list) return;
    panel.style.display = 'block';
    const titleEl = panel.querySelector('.panel-title');
    if(titleEl){
      titleEl.textContent = vKey === 'babychess'
        ? '🤝 Team A Reserve Pocket & Table 2'
        : '🌀 Crazyhouse Reserve Pocket (Click to Drop)';
    }

    const glyphs = { p: '♙ Pawn', n: '♘ Knight', b: '♗ Bishop', r: '♖ Rook', q: '♕ Queen' };
    const botGlyphs = { p: '♟', n: '♞', b: '♝', r: '♜', q: '♛' };
    const teamBanner = vKey === 'babychess'
      ? `<div style="font-size:11px;color:#7dd3fc;margin-bottom:7px;padding:7px 8px;border-radius:8px;background:rgba(56,189,248,0.12);border:1px solid rgba(56,189,248,0.3)">
           <div style="margin-bottom:5px"><b>Team A (You + Allied Bot)</b> vs <b>Team B (2 Rivals)</b><br>
           Table 2 Captures: <b>${teamB2Score.teamA}</b> • Rival: <b>${teamB2Score.teamB}</b> ${board2LastMove ? `• Last: <b>${board2LastMove}</b>` : ''}</div>
           ${board2Game ? `<div style="margin:6px 0">${renderMiniBoard2Html(144)}</div>` : ''}
           <button type="button" class="primary" style="width:100%;padding:5px 8px;font-size:11px" onclick="openBabyChessBoard2Modal()">👀 Look at Table 2 (Live View)</button>
         </div>`
      : '';

    const chips = reservePocket.length === 0
      ? `<div style="font-size:11.5px;color:var(--muted);padding:4px 0">${vKey === 'babychess' ? 'Waiting for your teammate on Board 2 to capture a piece for you...' : 'Capture enemy pieces to add them to your drop pocket!'}</div>`
      : `<div style="display:flex;flex-wrap:wrap;gap:6px">${reservePocket.map((t, i) => `
          <button type="button" class="pocket-piece-btn ${selectedDropIdx === i ? 'active' : ''}" onclick="selectReserveDrop(${i})">
            ${glyphs[t] || t}
          </button>`).join('')}</div>`;

    const botPocketHtml = (vKey === 'crazyhouse' && typeof isBotMode === 'function' && isBotMode())
      ? `<div style="margin-top:8px;padding-top:7px;border-top:1px solid rgba(255,255,255,0.1);font-size:11px;color:#fca5a5">
           <b>🤖 Bot Reserve (${botReservePocket.length}):</b>
           ${botReservePocket.length ? botReservePocket.map(t => `<span style="display:inline-block;padding:1px 6px;margin:2px;border-radius:6px;background:rgba(239,68,68,0.18);border:1px solid rgba(239,68,68,0.35)">${botGlyphs[t] || t}</span>`).join('') : '<span style="color:var(--muted)">Empty</span>'}
         </div>`
      : '';

    list.innerHTML = teamBanner + chips + (selectedDropIdx >= 0 ? `<div style="font-size:11px;color:#fde047;margin-top:6px">✨ Click any empty square on the board to DROP your piece!</div>` : '') + botPocketHtml;
  }

  window.selectReserveDrop = function(idx){
    if(!isPlayerTurn || thinking){ showToast('Wait for your turn to drop a piece!'); return; }
    selectedDropIdx = selectedDropIdx === idx ? -1 : idx;
    renderPocketHud();
  };

  // Click empty square on board to drop selected pocket piece (Works vs Bot AND Online!)
  document.addEventListener('click', e => {
    if(selectedDropIdx < 0) return;
    const vKey = getActiveVariantKey();
    if(vKey !== 'babychess' && vKey !== 'crazyhouse') return;
    const sqEl = e.target && e.target.closest ? e.target.closest('#board .square') : null;
    if(!sqEl) return;
    const sq = sqEl.dataset.square;
    if(!sq || game.get(sq)) { showToast('Drop onto an EMPTY square!'); return; }
    const pType = reservePocket[selectedDropIdx];
    if(!pType) return;
    if(pType === 'p' && (sq[1] === '1' || sq[1] === '8')){ showToast('Pawns cannot be dropped on rank 1 or 8!'); return; }

    // Verify drop does NOT leave player's own King in check!
    const testDrop = new Chess(game.fen());
    testDrop.put({ type: pType, color: playerColor }, sq);
    if(testDrop.in_check()){
      showToast('⚠️ You are in CHECK! Dropped piece must block the check!');
      return;
    }

    e.stopImmediatePropagation();
    const fenBefore = game.fen();
    game.put({ type: pType, color: playerColor }, sq);
    // Flip turn via FEN so opponent moves next
    const parts = game.fen().split(' ');
    parts[1] = playerColor === 'w' ? 'b' : 'w';
    parts[3] = '-';
    game.load(parts.join(' '));

    reservePocket.splice(selectedDropIdx, 1);
    selectedDropIdx = -1;
    isPlayerTurn = false;
    lastMove = { from: sq, to: sq };
    const sanStr = `${pType.toUpperCase()}@${sq}`;
    moveHistory.push({ from: sq, to: sq, san: sanStr, fen: game.fen(), fenBefore, color: playerColor });
    if(typeof playMoveSound === 'function') playMoveSound(false);
    renderCurrentBoard();
    renderMovesList();
    renderPocketHud();
    updateStatus();
    showToast(`✨ Dropped ${pType.toUpperCase()} onto ${sq.toUpperCase()}!`);

    if(typeof isOnlineMode === 'function' && isOnlineMode() && typeof sendOnlinePacket === 'function'){
      sendOnlinePacket({ type: 'drop', piece: pType, to: sq, fen: game.fen(), san: sanStr, whiteTime, blackTime });
      if(game.game_over()){
        stopBughouseTicker();
        if(typeof handleGameOver === 'function') handleGameOver();
      }
    } else if(game.game_over()){
      stopBughouseTicker();
      if(typeof handleGameOver === 'function') handleGameOver();
    } else if(typeof makeBotMove === 'function'){
      setTimeout(makeBotMove, 260);
    }
  }, true);

  function decorateVariantSquares(){
    const vKey = getActiveVariantKey();
    const boardEl = document.getElementById('board');
    if(boardEl){
      boardEl.classList.remove('babychess-5x5');
      boardEl.querySelectorAll('.square').forEach(sqEl => {
        sqEl.style.display = '';
        sqEl.classList.remove('fog-square', 'forced-capture-sq');
      });

      // Fog of War: accurate board-based vision for playerColor on BOTH turns (zero flashing!)
      if(vKey === 'fogofwar' && typeof game !== 'undefined' && game){
        const visible = computeFogVisibleSquares(game, playerColor);
        boardEl.querySelectorAll('.square').forEach(sqEl => {
          if(!visible.has(sqEl.dataset.square)) sqEl.classList.add('fog-square');
        });
      }

      // Antichess: glow all pieces that have a MANDATORY capture (including eating the King!)
      if(vKey === 'antichess' && typeof game !== 'undefined' && game && game.turn() === playerColor){
        const forcedCaps = generateAntichessMoves(game).filter(m => !!m.captured);
        if(forcedCaps.length > 0){
          const forcedFroms = new Set(forcedCaps.map(m => m.from));
          forcedFroms.forEach(sq => {
            const el = boardEl.querySelector(`.square[data-square="${sq}"]`);
            if(el) el.classList.add('forced-capture-sq');
          });
        }
      }
    }
    if(vKey === 'koth'){
      KOTH_HILL.forEach(sq => {
        const el = document.querySelector(`#board .square[data-square="${sq}"]`);
        if(el) el.classList.add('koth-hill-sq');
      });
    }
    renderPocketHud();
    updateMaterialTray();
  }

  // Hook executeMove for Crazyhouse & Bughouse transfers (including En Passant!) + Antichess win check
  if(typeof window.executeMove === 'function'){
    const origExecVar = window.executeMove;
    window.executeMove = function(from, to, promotion){
      const prevLen = (typeof moveHistory !== 'undefined') ? moveHistory.length : 0;
      const capturedBefore = (typeof game !== 'undefined' && game) ? game.get(to) : null;
      origExecVar(from, to, promotion);
      const lastRec = (typeof moveHistory !== 'undefined' && moveHistory.length > prevLen) ? moveHistory[moveHistory.length - 1] : null;
      const wasEnPassant = !capturedBefore && lastRec && lastRec.san && lastRec.san.includes('x');
      const capType = capturedBefore ? capturedBefore.type : (wasEnPassant ? 'p' : null);
      if(capType && capType !== 'k'){
        const vKey = getActiveVariantKey();
        if(vKey === 'crazyhouse'){
          reservePocket.push(capType);
          renderPocketHud();
          showToast(`🌀 Captured ${capType.toUpperCase()} added to your Drop Pocket!`);
        } else if(vKey === 'babychess'){
          teammateB2Pocket.push(capType);
          teamB2Score.teamA++;
          renderPocketHud();
          showToast(`🤝 Sent captured ${capType.toUpperCase()} to your Teammate on Table 2!`);
        }
      }
      if(gameMode === 'custom-antichess' && typeof game !== 'undefined' && game){
        let myPieces = 0, oppPieces = 0;
        game.board().forEach(row => row.forEach(p => {
          if(!p) return;
          if(p.color === playerColor) myPieces++; else oppPieces++;
        }));
        if(myPieces <= 1 && typeof finalizeMatchOutcome === 'function'){
          finalizeMatchOutcome(1, '🔄 Antichess Victory!', 'You cleared your army first!');
        } else if(oppPieces <= 1 && typeof finalizeMatchOutcome === 'function'){
          finalizeMatchOutcome(0, '🔄 Opponent Won Antichess', 'Opponent cleared their pieces first!');
        }
      }
    };
  }

  // Start Teammate Board 2 transfer ticker whenever 4-Player Team BabyChess starts
  if(typeof window.startFreshGame === 'function'){
    const origFreshBug = window.startFreshGame;
    window.startFreshGame = function(){
      stopBughouseTicker();
      threeCheckCounts = { w: 0, b: 0 };
      reservePocket = [];
      botReservePocket = [];
      teammateB2Pocket = [];
      selectedDropIdx = -1;
      teamB2Score = { teamA: 0, teamB: 0 };
      origFreshBug();
      setTimeout(() => {
        if(typeof gameMode !== 'undefined' && gameMode === 'custom-babychess'){
          board2Game = new Chess();
          board2LastMove = 'Start';
          teammateB2Pocket = [];
          reservePocket = ['p', 'n']; // Starting teammate handoff
          renderPocketHud();
          bughouseTicker = setInterval(stepBabyChessBoard2, 3200);
        } else if(typeof gameMode !== 'undefined' && gameMode === 'custom-crazyhouse'){
          renderPocketHud();
        }
      }, 80);
    };
  }

  function checkVariantRulesAfterMove(lastMoverColor, lastToSq, wasCapture, capturedPieceType){
    if(typeof game === 'undefined' || !gameStarted) return;
    const vKey = getActiveVariantKey();
    if(!vKey) return;

    // 0) Antichess Win Check (runs after BOTH player and bot/online moves — Kings are eatable, 0 pieces OR 0 moves wins!)
    if(vKey === 'antichess'){
      let myPieces = 0, oppPieces = 0;
      game.board().forEach(row => row.forEach(p => {
        if(!p) return;
        if(p.color === playerColor) myPieces++; else oppPieces++;
      }));
      if(myPieces === 0 && typeof finalizeMatchOutcome === 'function'){
        finalizeMatchOutcome(1, '🔄 Antichess Victory!', 'You lost all your pieces (including your King) first!');
        return;
      } else if(oppPieces === 0 && typeof finalizeMatchOutcome === 'function'){
        finalizeMatchOutcome(0, '🔄 Opponent Won Antichess', 'Opponent lost all their pieces first!');
        return;
      }
      // Stalemate check: if the side to move has 0 Antichess legal moves, that side WINS!
      const nextMoves = generateAntichessMoves(game);
      if(nextMoves.length === 0 && typeof finalizeMatchOutcome === 'function'){
        const iWon = game.turn() === playerColor;
        finalizeMatchOutcome(
          iWon ? 1 : 0,
          iWon ? '🔄 Antichess Stalemate Victory!' : '🔄 Opponent Won Antichess',
          iWon ? 'You have no legal moves left — you win by Antichess rules!' : 'Opponent has no legal moves left and wins!'
        );
        return;
      }
    }

    // 0b) Horde Chess Win Check (Black wins if White's entire pawn/piece horde is wiped out!)
    if(vKey === 'horde'){
      let whiteNonKing = 0;
      game.board().forEach(row => row.forEach(p => {
        if(p && p.color === 'w' && p.type !== 'k') whiteNonKing++;
      }));
      if(whiteNonKing === 0 && typeof finalizeMatchOutcome === 'function'){
        const iWon = playerColor === 'b';
        finalizeMatchOutcome(
          iWon ? 1 : 0,
          iWon ? '🛡️ Horde Defeated!' : '🛡️ Your Horde Was Wiped Out!',
          'All White Horde pieces were eliminated!'
        );
        return;
      }
    }

    // 0c) Crazyhouse Bot Reserve tracking — tracks the EXACT piece type captured by the bot!
    if(vKey === 'crazyhouse' && wasCapture && lastMoverColor !== playerColor && typeof isBotMode === 'function' && isBotMode()){
      const pType = (capturedPieceType && capturedPieceType !== 'k') ? capturedPieceType : 'p';
      botReservePocket.push(pType);
      renderPocketHud();
    }

    // 0d) BabyChess (Bughouse): If player wins on Board 1, stop Board 2 and end the match immediately!
    if(vKey === 'babychess' && game.in_checkmate()){
      stopBughouseTicker();
    }

    // 1) King of the Hill win check
    if(vKey === 'koth'){
      for(const hillSq of KOTH_HILL){
        const p = game.get(hillSq);
        if(p && p.type === 'k'){
          const iWon = p.color === playerColor;
          if(typeof finalizeMatchOutcome === 'function'){
            finalizeMatchOutcome(
              iWon ? 1 : 0,
              iWon ? '🏔️ King of the Hill Victory!' : '🏔️ Opponent Reached the Hill!',
              `${p.color === 'w' ? 'White' : 'Black'} King conquered center square ${hillSq.toUpperCase()}!`
            );
          }
          return;
        }
      }
    }

    // 2) Three-Check counter & win check
    if(vKey === 'threecheck' && game.in_check()){
      threeCheckCounts[lastMoverColor] = (threeCheckCounts[lastMoverColor] || 0) + 1;
      const badge = document.getElementById('gameModeBadge');
      if(badge){
        badge.textContent = `⚡ 3-CHECK • ⬜ ${threeCheckCounts.w}/3 | ⬛ ${threeCheckCounts.b}/3`;
      }
      if(threeCheckCounts[lastMoverColor] >= 3){
        const iWon = lastMoverColor === playerColor;
        if(typeof finalizeMatchOutcome === 'function'){
          finalizeMatchOutcome(
            iWon ? 1 : 0,
            iWon ? '⚡ Three-Check Victory!' : '⚡ Opponent Scored 3 Checks!',
            `${lastMoverColor === 'w' ? 'White' : 'Black'} delivered 3 checks!`
          );
        }
        return;
      }
    }

    // 3) Atomic Chess 3x3 blast on capture
    if(vKey === 'atomic' && wasCapture && lastToSq){
      const files = 'abcdefgh';
      const cf = files.indexOf(lastToSq[0]);
      const cr = parseInt(lastToSq[1], 10);
      let kingBlasted = null;

      // Remove capturing piece on lastToSq too
      game.remove(lastToSq);
      for(let df = -1; df <= 1; df++){
        for(let dr = -1; dr <= 1; dr++){
          if(df === 0 && dr === 0) continue;
          const nf = cf + df, nr = cr + dr;
          if(nf < 0 || nf > 7 || nr < 1 || nr > 8) continue;
          const adjSq = files[nf] + nr;
          const p = game.get(adjSq);
          if(p && p.type !== 'p'){
            if(p.type === 'k') kingBlasted = p.color;
            game.remove(adjSq);
          }
        }
      }
      const sqEl = document.querySelector(`#board .square[data-square="${lastToSq}"]`);
      if(sqEl){
        sqEl.classList.add('atomic-blast-flash');
        setTimeout(() => sqEl.classList.remove('atomic-blast-flash'), 450);
      }
      if(typeof renderCurrentBoard === 'function') renderCurrentBoard();
      if(kingBlasted && typeof finalizeMatchOutcome === 'function'){
        const iWon = kingBlasted !== playerColor;
        finalizeMatchOutcome(
          iWon ? 1 : 0,
          iWon ? '💣 Atomic Blast Victory!' : '💥 Your King Was Vaporized!',
          `Atomic detonation on ${lastToSq.toUpperCase()}!`
        );
      }
    }
  }

  // --------------------------------------------------------------------------
  // PER-MODE FUN MODE ELO ENGINE & BOT DIFFICULTY SELECTOR
  // --------------------------------------------------------------------------
  const FUN_BOT_PRESETS = [
    { key: 'beginner',    label: '🌱 Beginner',    elo: 600,  depth: 1, qDepth: 0, skill: 2,  blunderRate: 0.30 },
    { key: 'club',        label: '⚔️ Club',        elo: 1200, depth: 2, qDepth: 1, skill: 8,  blunderRate: 0.12 },
    { key: 'master',      label: '🔥 Master',      elo: 1800, depth: 3, qDepth: 2, skill: 15, blunderRate: 0.03 },
    { key: 'grandmaster', label: '👑 GM',          elo: 2300, depth: 4, qDepth: 3, skill: 19, blunderRate: 0.00 },
    { key: 'apex',        label: '💎 Apex',        elo: 2800, depth: 4, qDepth: 5, skill: 20, useHiddenSF: true, sfTime: 650 }
  ];
  window.selectedFunBotKey = localStorage.getItem('mcFunBotDiff') || 'club';

  function getFunModeElosMap(){
    try { return JSON.parse(localStorage.getItem('mcFunModeElos_v1') || '{}') || {}; } catch(e){ return {}; }
  }
  function saveFunModeElosMap(map){
    try { localStorage.setItem('mcFunModeElos_v1', JSON.stringify(map)); } catch(e){}
    if(typeof playerProfile !== 'undefined' && playerProfile){
      playerProfile.funModeElos = map;
      if(typeof saveProfile === 'function') saveProfile();
    }
  }

  window.getFunModeElo = function(modeKey){
    const map = getFunModeElosMap();
    return Number(map[modeKey]) || 1200;
  };

  window.updateFunModeElo = function(modeKey, result, oppElo){
    const key = String(modeKey || 'fun').toLowerCase();
    const map = getFunModeElosMap();
    const oldElo = Number(map[key]) || 1200;
    const expected = 1 / (1 + Math.pow(10, ((oppElo || 1200) - oldElo) / 400));
    const delta = Math.round(32 * (result - expected));
    const newElo = Math.max(100, oldElo + delta);
    map[key] = newElo;
    saveFunModeElosMap(map);
    if(typeof window.refreshFunModeCardsUI === 'function') window.refreshFunModeCardsUI();
    const label = key.charAt(0).toUpperCase() + key.slice(1);
    return { modeKey: key, modeLabel: label, oldElo, newElo, delta };
  };

  window.setFunBotDifficulty = function(key){
    window.selectedFunBotKey = key;
    try { localStorage.setItem('mcFunBotDiff', key); } catch(e){}
    document.querySelectorAll('.fun-bot-diff-btn').forEach(btn => {
      btn.classList.toggle('primary', btn.dataset.fdiff === key);
    });
    const preset = FUN_BOT_PRESETS.find(p => p.key === key) || FUN_BOT_PRESETS[1];
    if(typeof showToast === 'function') showToast(`🤖 Fun Mode Bot Difficulty: ${preset.label} (${preset.elo} ELO)`, 2000);
  };

  window.refreshFunModeCardsUI = function(){
    const screen = document.getElementById('customModesScreen');
    if(!screen) return;
    const wrap = screen.querySelector('.page-wrap');
    if(wrap && !document.getElementById('funModeBotDiffBar')){
      const bar = document.createElement('div');
      bar.id = 'funModeBotDiffBar';
      bar.style.cssText = 'display:flex;gap:6px;align-items:center;flex-wrap:wrap;padding:10px 12px;border-radius:12px;background:rgba(15,23,42,0.6);border:1px solid rgba(255,255,255,0.12);margin-top:12px';
      bar.innerHTML = `<span style="font-size:12px;font-weight:800;color:#cbd5e1;margin-right:4px">🤖 Bot Difficulty:</span>` +
        FUN_BOT_PRESETS.map(p => `<button type="button" class="fun-bot-diff-btn${p.key===window.selectedFunBotKey?' primary':''}" data-fdiff="${p.key}" onclick="setFunBotDifficulty('${p.key}')" style="padding:5px 10px;font-size:11.5px;border-radius:999px">${p.label} (${p.elo})</button>`).join('');
      const sub = wrap.querySelector('.page-sub');
      if(sub && sub.nextSibling) wrap.insertBefore(bar, sub.nextSibling);
      else wrap.appendChild(bar);
    }

    screen.querySelectorAll('.card-select[onclick*="startCustomMode"]').forEach(card => {
      const m = (card.getAttribute('onclick') || '').match(/startCustomMode\(['"]([^'"]+)['"]\)/);
      if(!m) return;
      const modeKey = m[1];
      const elo = window.getFunModeElo(modeKey);
      let badge = card.querySelector('.fun-mode-elo-badge');
      if(!badge){
        badge = document.createElement('div');
        badge.className = 'fun-mode-elo-badge';
        badge.style.cssText = 'display:inline-flex;align-items:center;gap:4px;padding:3px 9px;border-radius:999px;font-size:11px;font-weight:800;background:rgba(251,191,36,0.16);color:#fde047;border:1px solid rgba(251,191,36,0.42);margin-bottom:8px';
        card.insertBefore(badge, card.firstChild);
      }
      badge.textContent = `🏆 ELO ${elo}`;
    });
  };

  function getSelectedFunBotPreset(){
    return FUN_BOT_PRESETS.find(p => p.key === window.selectedFunBotKey) || FUN_BOT_PRESETS[1];
  }

  // Hook openCustomModesScreen so ELO badges & Bot Difficulty selector always stay fresh
  if(typeof window.openCustomModesScreen === 'function'){
    const origOpenFun = window.openCustomModesScreen;
    window.openCustomModesScreen = function(){
      origOpenFun.apply(this, arguments);
      window.refreshFunModeCardsUI();
    };
  }
  window.addEventListener('load', () => setTimeout(window.refreshFunModeCardsUI, 300));

  // Hook startCustomMode to handle all 6 new variants + apply selected Fun Mode Bot Difficulty!
  if(typeof window.startCustomMode === 'function'){
    const origStartCustom2 = window.startCustomMode;
    window.startCustomMode = function(mode){
      const preset = getSelectedFunBotPreset();
      if(!VARIANT_CONFIGS[mode]){
        origStartCustom2(mode);
        botDifficulty = Object.assign({}, botDifficulty || {}, preset, { name: `${currentGameInfo?.opponentName || 'Fun Bot'} (${preset.label})` });
        if(currentGameInfo) currentGameInfo.opponentElo = preset.elo;
        const topEloEl = document.getElementById('topElo');
        if(topEloEl) topEloEl.textContent = `ELO ${preset.elo} • ${preset.label}`;
        return;
      }
      const cfg = VARIANT_CONFIGS[mode];
      customModeState.activeMode = mode;
      customModeState.moveCounter = 0;
      customModeState.chaosCraters = [];
      customModeState.frozenSquare = null;
      threeCheckCounts = { w: 0, b: 0 };

      gameMode = `custom-${mode}`;
      playerColor = 'w';
      isPlayerTurn = true;
      gameStarted = true;
      boardFlipped = false;

      whiteTime = 600;
      blackTime = 600;
      whiteIncrement = 0;
      blackIncrement = 0;

      botDifficulty = Object.assign({ level: 5, id: `fun_${mode}_${preset.key}`, name: `${cfg.name} (${preset.label})` }, preset);

      currentGameInfo = { opponentElo: preset.elo, opponentName: `${cfg.name} (${preset.label})` };
      startFreshGame();

      const customFen = cfg.fenFn ? cfg.fenFn() : cfg.fen;
      if(customFen){
        try { game.load(customFen); } catch(e){}
      }

      setupGameUI(cfg.name, cfg.badge, cfg.avatar);
      const badge = document.getElementById('gameModeBadge');
      if(badge){
        badge.style.display = 'inline-block';
        badge.className = 'game-mode-badge';
        badge.style.background = `${cfg.color}28`;
        badge.style.color = cfg.color;
        badge.style.borderColor = cfg.color;
        badge.textContent = cfg.badge;
      }
      const hudPanel = document.getElementById('cardsHudPanel');
      if(hudPanel) hudPanel.style.display = 'none';

      showScreen('gameScreen');
      renderCurrentBoard();
      decorateVariantSquares();
      updateStatus();
      updateClockDisplay();
      startClock();
      showBotBubble(cfg.intro);
      showToast(cfg.intro, 3400);
    };
  }

  // Hook executeMove, makeBotMove & renderCurrentBoard for variant rules + bot chatter + material tray
  if(typeof window.executeMove === 'function'){
    const origExec = window.executeMove;
    window.executeMove = function(from, to, promotion){
      const prevLen = (typeof moveHistory !== 'undefined') ? moveHistory.length : 0;
      const targetBefore = (typeof game !== 'undefined' && game) ? game.get(to) : null;
      origExec(from, to, promotion);
      if(typeof moveHistory !== 'undefined' && moveHistory.length > prevLen){
        const lastRec = moveHistory[moveHistory.length - 1];
        const wasCap = !!targetBefore || (lastRec && lastRec.san && lastRec.san.includes('x'));
        checkVariantRulesAfterMove(playerColor, to, wasCap);
        decorateVariantSquares();
      }
    };
  }

  window.checkVariantRulesAfterMove = checkVariantRulesAfterMove;
  window.applyOnlineVariantSetup = function(variant, customFen){
    window.activeOnlineVariant = variant || 'standard';
    threeCheckCounts = { w: 0, b: 0 };
    reservePocket = [];
    botReservePocket = [];
    selectedDropIdx = -1;
    if(variant && variant !== 'standard'){
      const cfg = VARIANT_CONFIGS[variant];
      const fenToLoad = customFen || (cfg && cfg.fen) || null;
      if(fenToLoad && typeof game !== 'undefined' && game){
        try { game.load(fenToLoad); } catch(e){}
      }
      const badge = document.getElementById('gameModeBadge');
      if(badge && cfg){
        badge.style.display = 'inline-block';
        badge.className = 'game-mode-badge';
        badge.style.background = `${cfg.color}28`;
        badge.style.color = cfg.color;
        badge.style.borderColor = cfg.color;
        badge.textContent = `🌐 ONLINE ${cfg.badge}`;
      }
      if(variant === 'babychess'){
        reservePocket = ['p', 'n'];
      }
      if(typeof renderCurrentBoard === 'function') renderCurrentBoard();
      decorateVariantSquares();
      if(cfg && typeof showToast === 'function') showToast(`🌐 Online Variant: ${cfg.intro}`, 3600);
    }
  };

  if(typeof window.makeBotMove === 'function'){
    const origBotMove = window.makeBotMove;
    window.makeBotMove = async function(){
      const prevLen = (typeof moveHistory !== 'undefined') ? moveHistory.length : 0;
      const boardBefore = (typeof game !== 'undefined' && game) ? game.fen() : null;
      await origBotMove();
      if(typeof moveHistory !== 'undefined' && moveHistory.length > prevLen){
        const last = moveHistory[moveHistory.length - 1];
        const wasCap = last && last.san && last.san.includes('x');
        let capType = null;
        if(wasCap && boardBefore && last && last.to){
          try {
            const prevG = new Chess(boardBefore);
            const victim = prevG.get(last.to);
            capType = victim ? victim.type : 'p';
          } catch(e){ capType = 'p'; }
        }
        checkVariantRulesAfterMove(last.color, last.to, wasCap, capType);
        decorateVariantSquares();
        if(botDifficulty && Math.random() < 0.28){
          const pool = BOT_QUOTES[botDifficulty.id] || BOT_QUOTES.default;
          showBotBubble(pool[Math.floor(Math.random() * pool.length)]);
        }
      }
    };
  }

  if(typeof window.renderCurrentBoard === 'function'){
    const origRender2 = window.renderCurrentBoard;
    window.renderCurrentBoard = function(){
      origRender2();
      decorateVariantSquares();
    };
  }

  // --------------------------------------------------------------------------
  // 5. FEN POSITION IMPORTER & KEYBOARD SHORTCUTS GUIDE
  // --------------------------------------------------------------------------
  window.openFenImporter = function(){
    if(typeof openModal !== 'function') return;
    openModal(`
      <h2>🧩 Custom FEN Board Setup</h2>
      <p style="font-size:12px;color:var(--muted);margin-bottom:10px">
        Paste any FEN string below to play vs Bot from that exact chess position (great for endgame drills & custom setups):
      </p>
      <input type="text" id="customFenInput" placeholder="rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1" style="font-family:var(--f-mono);font-size:12px">
      <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">
        <button style="flex:1;font-size:11px" onclick="document.getElementById('customFenInput').value='6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1'">Back Rank</button>
        <button style="flex:1;font-size:11px" onclick="document.getElementById('customFenInput').value='4k3/8/8/8/8/8/4P3/4K3 w - - 0 1'">K+P Endgame</button>
        <button style="flex:1;font-size:11px" onclick="document.getElementById('customFenInput').value='r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4'">Italian</button>
      </div>
      <div class="modal-buttons">
        <button onclick="closeModal()">Cancel</button>
        <button class="primary" onclick="launchCustomFenGame()">Play Position ▶</button>
      </div>
    `);
  };

  window.launchCustomFenGame = function(){
    const inp = document.getElementById('customFenInput');
    const fen = inp ? inp.value.trim() : '';
    if(!fen){ showToast('Please enter a FEN string!'); return; }
    const tester = new Chess();
    if(!tester.load(fen)){
      showToast('❌ Invalid FEN string!');
      return;
    }
    closeModal();
    startBotGame(botDifficulty || BOT_DIFFICULTIES[4]);
    setTimeout(() => {
      game.load(fen);
      playerColor = game.turn();
      boardFlipped = playerColor === 'b';
      isPlayerTurn = true;
      renderCurrentBoard();
      updateStatus();
      updateMaterialTray();
      showToast('🧩 Custom FEN loaded! Your move.');
    }, 80);
  };

  window.openShortcutsModal = function(){
    if(typeof openModal !== 'function') return;
    openModal(`
      <h2>⌨️ MasterChess Keyboard Shortcuts</h2>
      <div style="text-align:left;font-size:13px;line-height:1.9;background:rgba(12,16,32,0.55);padding:12px 16px;border-radius:12px;margin:10px 0">
        <div><code>F</code> — Flip Chess Board</div>
        <div><code>H</code> — Coach Best-Move Hint (Bot / BabyChess)</div>
        <div><code>Z</code> — Toggle Zen Focus Mode</div>
        <div><code>G</code> — Open Liquid Glass Studio</div>
        <div><code>← / →</code> — Step through Match Review moves</div>
        <div><code>Esc</code> — Close active modal / cancel drag</div>
        <div><code>* *</code> — Server-Side Admin Portal</div>
      </div>
      <div class="modal-buttons"><button class="primary" onclick="closeModal()">Got it</button></div>
    `);
  };

  // Global keyboard shortcuts
  document.addEventListener('keydown', e => {
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
    if(tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if(e.key === 'f' || e.key === 'F'){
      if(document.getElementById('gameScreen')?.classList.contains('active')) flipBoard();
    } else if(e.key === 'h' || e.key === 'H'){
      if(document.getElementById('gameScreen')?.classList.contains('active')) showCoachMoveHint();
    } else if(e.key === 'z' || e.key === 'Z'){
      if(document.getElementById('gameScreen')?.classList.contains('active')) toggleZenMode();
    } else if(e.key === 'g' || e.key === 'G'){
      if(!document.getElementById('loginScreen')?.classList.contains('active')) openLiquidGlassStudio();
    } else if(e.key === '?'){
      openShortcutsModal();
    }
  });

  window.addEventListener('load', () => {
    setTimeout(injectBotSideSelector, 250);
  });
})();
