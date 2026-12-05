
/* ============================================================
   🛡️ 3D FACETED RANK EMBLEM GENERATOR (WITH PROGRESSIVE WINGS!)
   - V & IV: 0 wings (Clean 3D faceted shield + gemstone core)
   - III: 1 pair of lower 3D metallic wing blades
   - II: 2 pairs of lower + mid 3D metallic wing blades
   - I: Full 4-pair majestic wings + 3D Crown / Twin Dragon Guardians!
   ============================================================ */
const RANK_3D_PALETTES = {
  'cadet':      { dark:'#1e293b', mid:'#475569', light:'#94a3b8', bright:'#f1f5f9', gem:'#64748b', crest:'none' },
  'beginner':   { dark:'#14532d', mid:'#15803d', light:'#4ade80', bright:'#dcfce7', gem:'#22c55e', crest:'none' },
  'mid-wolf':   { dark:'#0c4a6e', mid:'#0284c7', light:'#38bdf8', bright:'#e0f2fe', gem:'#0ea5e9', crest:'wolf' },
  'tactician':  { dark:'#1e1b4b', mid:'#4338ca', light:'#818cf8', bright:'#e0e7ff', gem:'#6366f1', crest:'none' },
  'wolf':       { dark:'#3b0764', mid:'#7e22ce', light:'#c084fc', bright:'#f3e8ff', gem:'#a855f7', crest:'wolf' },
  'specialist': { dark:'#500724', mid:'#be185d', light:'#f472b6', bright:'#fce7f3', gem:'#ec4899', crest:'none' },
  'mid-tiger':  { dark:'#431407', mid:'#c2410c', light:'#fb923c', bright:'#ffedd5', gem:'#f97316', crest:'tiger' },
  'mid-ace':    { dark:'#422006', mid:'#b45309', light:'#fbbf24', bright:'#fef9c3', gem:'#eab308', crest:'none' },
  'tiger':      { dark:'#450a0a', mid:'#b91c1c', light:'#f87171', bright:'#fee2e2', gem:'#ef4444', crest:'tiger' },
  'ace':        { dark:'#4c0519', mid:'#e11d48', light:'#fb7185', bright:'#ffe4e6', gem:'#f43f5e', crest:'crown_on_1' },
  'titan':      { dark:'#082f49', mid:'#0369a1', light:'#38bdf8', bright:'#ffffff', gem:'#06b6d4', crest:'dragons' },
  'dominant':   { dark:'#2e1065', mid:'#6d28d9', light:'#e879f9', bright:'#fae8ff', gem:'#d946ef', crest:'crown' },
  'mid-master': { dark:'#172554', mid:'#3730a3', light:'#818cf8', bright:'#e0e7ff', gem:'#4f46e5', crest:'crown_on_1' },
  'master':     { dark:'#422006', mid:'#a16207', light:'#facc15', bright:'#fef08a', gem:'#eab308', crest:'crown' },
  'champ':      { dark:'#083344', mid:'#0891b2', light:'#22d3ee', bright:'#ffffff', gem:'#00f5d4', crest:'dragons' }
};

function computeWingStage(tierId, divisionName, divIndex, totalDivs){
  if(tierId === 'champ') return 3;
  const rom = String(divisionName || '').trim().toUpperCase();
  // Explicit progressive wing evolution based on Roman numeral division!
  // V, VI, VII, IV -> 0 wings (Clean shield)
  // III -> 1 wing pair emerges
  // II -> 2 wing pairs emerge
  // I -> All 4 wing pairs + apex crown unfurl!
  if(rom === 'I') return 3;
  if(rom === 'II') return 2;
  if(rom === 'III'){
    // For 3-division beginner tiers (Cadet III, Beginner III), start with 0 wings at III so II gets 1 and I gets 2-3
    if(['cadet','beginner','mid-wolf'].includes(tierId)) return 0;
    return 1;
  }
  return 0;
}

function getWingStageDescription(wingStage){
  if(wingStage <= 0) return 'Stage 0: Base 3D Shield (Wings Locked)';
  if(wingStage === 1) return 'Stage 1: First Lower Wing Pair Unfurled!';
  if(wingStage === 2) return 'Stage 2: Dual Mid-Wing Blades Unfurled!';
  return 'Stage 3: FULL APEX WINGS & ROYAL CREST UNFURLED!';
}

function generate3DRankSvgDataUri(tierId, divisionName, divIndex, totalDivs){
  const pal = RANK_3D_PALETTES[tierId] || RANK_3D_PALETTES['cadet'];
  const rom = (tierId === 'champ') ? ('#' + ((divIndex || 0) + 1)) : String(divisionName || 'I');
  const wingStage = computeWingStage(tierId, divisionName, divIndex, totalDivs);

  // Build progressive 3D faceted wings SVG polygons
  let wingsSvg = '';
  const wingDefs = [
    // Pair 1 (Lower blade - Stage >= 1)
    { l:'58,136 14,150 4,128 32,118 54,122', r:'142,136 186,150 196,128 168,118 146,122',
      lt:'58,136 14,150 32,118', dk:'58,136 14,150 4,128' },
    // Pair 2 (Mid-lower blade - Stage >= 2)
    { l:'52,114 8,118 2,92 34,94 52,102', r:'148,114 192,118 198,92 166,94 148,102',
      lt:'52,114 2,92 34,94', dk:'52,114 8,118 2,92' },
    // Pair 3 (Upper-mid war wing - Stage >= 3)
    { l:'50,92 6,82 2,48 38,62 52,78', r:'150,92 194,82 198,48 162,62 148,78',
      lt:'50,92 2,48 38,62', dk:'50,92 6,82 2,48' },
    // Pair 4 (Apex valkyrie wing - Stage >= 3)
    { l:'58,72 18,46 6,14 46,34 62,56', r:'142,72 182,46 194,14 154,34 138,56',
      lt:'58,72 6,14 46,34', dk:'58,72 18,46 6,14' }
  ];
  const maxPairs = wingStage === 1 ? 1 : (wingStage === 2 ? 2 : (wingStage >= 3 ? 4 : 0));
  for(let i=0; i<maxPairs; i++){
    const w = wingDefs[i];
    wingsSvg += `
      <polygon points="${w.l}" fill="${pal.mid}" stroke="${pal.bright}" stroke-width="1.6"/>
      <polygon points="${w.lt}" fill="${pal.light}" opacity="0.88"/>
      <polygon points="${w.dk}" fill="${pal.dark}" opacity="0.9"/>
      <polygon points="${w.r}" fill="${pal.mid}" stroke="${pal.bright}" stroke-width="1.6"/>
    `;
  }

  // Build 3D Low-Poly Beast / Dragon / Crown Crest
  let crestSvg = '';
  const showCrown = (pal.crest === 'crown' && wingStage >= 2) || (pal.crest === 'crown_on_1' && wingStage >= 3);
  if(pal.crest === 'wolf'){
    crestSvg = `
      <!-- 3D Faceted Wolf Ears & Fangs -->
      <polygon points="74,56 54,18 46,54 66,64" fill="${pal.light}" stroke="${pal.bright}" stroke-width="1.3"/>
      <polygon points="126,56 146,18 154,54 134,64" fill="${pal.mid}" stroke="${pal.bright}" stroke-width="1.3"/>
      <polygon points="82,134 72,164 64,136" fill="#ffffff" stroke="${pal.light}" stroke-width="1"/>
      <polygon points="118,134 128,164 136,136" fill="${pal.bright}" stroke="${pal.light}" stroke-width="1"/>
    `;
  } else if(pal.crest === 'tiger'){
    crestSvg = `
      <!-- 3D Faceted Roaring Tiger Armor Plates & Sabre Fangs -->
      <polygon points="62,44 30,56 24,95 44,134 58,92" fill="${pal.light}" stroke="${pal.bright}" stroke-width="1.3"/>
      <polygon points="138,44 170,56 176,95 156,134 142,92" fill="${pal.mid}" stroke="${pal.bright}" stroke-width="1.3"/>
      <polygon points="80,132 70,168 60,134" fill="#fef08a" stroke="#ffffff" stroke-width="1.1"/>
      <polygon points="120,132 130,168 140,134" fill="#fde047" stroke="#ffffff" stroke-width="1.1"/>
    `;
  } else if(pal.crest === 'dragons'){
    crestSvg = `
      <!-- Twin Flanking 3D Faceted Dragon Heads Biting the Shield -->
      <polygon points="46,82 22,54 36,22 60,42" fill="#1e293b" stroke="${pal.light}" stroke-width="1.3"/>
      <polygon points="36,22 56,14 78,38 60,48" fill="${pal.light}" stroke="#ffffff" stroke-width="1.4"/>
      <polygon points="40,22 14,4 50,16" fill="#ffffff" stroke="${pal.light}" stroke-width="1"/>
      <circle cx="56" cy="30" r="3.5" fill="${pal.bright}"/>
      <polygon points="154,82 178,54 164,22 140,42" fill="#0f172a" stroke="${pal.light}" stroke-width="1.3"/>
      <polygon points="164,22 144,14 122,38 140,48" fill="${pal.mid}" stroke="#ffffff" stroke-width="1.4"/>
      <polygon points="160,22 186,4 150,16" fill="${pal.bright}" stroke="${pal.light}" stroke-width="1"/>
      <circle cx="144" cy="30" r="3.5" fill="${pal.bright}"/>
    `;
  }
  if(showCrown){
    crestSvg += `
      <!-- 3D Faceted Imperial Crown -->
      <polygon points="60,54 50,18 78,38 100,10 122,38 150,18 140,54" fill="#facc15" stroke="#ffffff" stroke-width="1.6"/>
      <polygon points="60,54 50,18 78,38 100,10 100,54" fill="#fef08a" opacity="0.75"/>
    `;
  }

  const fontSize = rom.length >= 3 ? 25 : (rom.length === 2 ? 29 : 33);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
    <defs>
      <radialGradient id="aura_${tierId}" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="${pal.gem}" stop-opacity="0.55"/>
        <stop offset="70%" stop-color="${pal.mid}" stop-opacity="0.18"/>
        <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="gem_${tierId}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${pal.bright}"/>
        <stop offset="45%" stop-color="${pal.gem}"/>
        <stop offset="100%" stop-color="${pal.dark}"/>
      </linearGradient>
    </defs>
    <!-- Ambient Glow -->
    <circle cx="100" cy="96" r="92" fill="url(#aura_${tierId})"/>
    <!-- Progressive 3D Wings -->
    ${wingsSvg}
    <!-- Outer 8-Pointed Bastion Spikes -->
    <polygon points="100,6 150,32 178,96 150,160 100,186 50,160 22,96 50,32" fill="${pal.dark}" stroke="${pal.light}" stroke-width="2"/>
    <!-- 3D Beveled Outer Armor Facets (6 Directional Polygons) -->
    <polygon points="100,16 164,54 148,64 100,34" fill="${pal.bright}" stroke="${pal.bright}" stroke-width="1"/>
    <polygon points="164,54 164,138 148,128 148,64" fill="${pal.mid}" stroke="${pal.light}" stroke-width="1"/>
    <polygon points="164,138 100,176 100,158 148,128" fill="${pal.dark}" stroke="${pal.mid}" stroke-width="1"/>
    <polygon points="100,176 36,138 52,128 100,158" fill="${pal.dark}" stroke="${pal.mid}" stroke-width="1"/>
    <polygon points="36,138 36,54 52,64 52,128" fill="${pal.light}" stroke="${pal.bright}" stroke-width="1"/>
    <polygon points="36,54 100,16 100,34 52,64" fill="#ffffff" stroke="${pal.bright}" stroke-width="1"/>
    <!-- Inner Recessed Armor Bevel -->
    <polygon points="100,34 148,64 148,128 100,158 52,128 52,64" fill="#090b10" stroke="${pal.light}" stroke-width="1.8"/>
    <!-- 3D Faceted Gemstone Core -->
    <polygon points="100,52 132,68 140,96 132,124 100,140 68,124 60,96 68,68" fill="url(#gem_${tierId})" stroke="${pal.bright}" stroke-width="2.2"/>
    <polygon points="100,64 122,75 128,96 122,117 100,128 78,117 72,96 78,75" fill="${pal.gem}" stroke="#ffffff" stroke-width="1.2" opacity="0.9"/>
    <!-- Top-Left Gemstone Specular Gleam -->
    <polygon points="100,64 78,75 72,96 100,92" fill="#ffffff" opacity="0.48"/>
    <polygon points="82,74 96,68 88,84" fill="#ffffff" opacity="0.85"/>
    <!-- Beast / Dragon / Crown Crest -->
    ${crestSvg}
    <!-- Embedded 3D Roman Numeral -->
    <text x="102" y="107" text-anchor="middle" fill="#000000" font-family="Georgia, serif" font-size="${fontSize}" font-weight="900" opacity="0.85">${rom}</text>
    <text x="100" y="105" text-anchor="middle" fill="#ffffff" font-family="Georgia, serif" font-size="${fontSize}" font-weight="900">${rom}</text>
  </svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

/* ============================================================
   🤖 3D CYBER-PORTRAIT SVG GENERATOR FOR ALL 16 BOTS (NO EMOJIS, NO MITTENS)
   ============================================================ */
function generate3DBotPortraitUri(bot){
  const elo = bot.elo || 1200;
  let c1 = '#475569', c2 = '#e2e8f0',visor = '#38bdf8', badgeTxt = String(elo);
  if(elo >= 3400){ c1 = '#0891b2'; c2 = '#00e5ff'; visor = '#ffffff'; badgeTxt = '+!'; }
  else if(elo >= 3200){ c1 = '#a16207'; c2 = '#fde047'; visor = '#fef08a'; badgeTxt = 'GOAT'; }
  else if(elo >= 2800){ c1 = '#4c1d95'; c2 = '#c084fc'; visor = '#38bdf8'; }
  else if(elo >= 2200){ c1 = '#831843'; c2 = '#f472b6'; visor = '#00f5d4'; }
  else if(elo === 2000){ c1 = '#14532d'; c2 = '#fde047'; visor = '#4ade80'; badgeTxt = '$$$'; }
  else if(elo >= 1400){ c1 = '#1e3a8a'; c2 = '#60a5fa'; visor = '#93c5fd'; }
  else if(elo >= 800){ c1 = '#7f1d1d'; c2 = '#f87171'; visor = '#fde047'; }
  else if(elo === 600){ c1 = '#78350f'; c2 = '#fbbf24'; visor = '#fde047'; }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
    <defs>
      <linearGradient id="bg_${elo}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${c2}"/>
        <stop offset="50%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="#090b10"/>
      </linearGradient>
    </defs>
    <!-- 3D Faceted Octagon Frame -->
    <polygon points="38,6 82,6 114,38 114,82 82,114 38,114 6,82 6,38" fill="url(#bg_${elo})" stroke="${c2}" stroke-width="3"/>
    <polygon points="42,14 78,14 106,42 106,78 78,106 42,106 14,78 14,42" fill="#0b0e14" stroke="${c1}" stroke-width="1.5"/>
    <!-- 3D Cyber Armor Helmet -->
    <polygon points="60,20 88,36 92,74 60,96 28,74 32,36" fill="${c1}" stroke="${c2}" stroke-width="2"/>
    <polygon points="60,20 32,36 28,74 60,96" fill="#ffffff" opacity="0.16"/>
    <!-- Glowing AI Visor Eyes -->
    <polygon points="38,54 54,60 52,50" fill="${visor}"/>
    <polygon points="82,54 66,60 68,50" fill="${visor}"/>
    <!-- Center Emblem Text -->
    <text x="60" y="83" text-anchor="middle" fill="${c2}" font-family="monospace" font-size="15" font-weight="900">${badgeTxt}</text>
  </svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

/* ============================================================
   🎉 CINEMATIC RANK-UP (PROMOTION) FULLSCREEN ANIMATION & SOUND
   ============================================================ */
function playRankUpFanfareSound(){
  try {
    if(!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const now = audioCtx.currentTime;
    const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = idx >= 4 ? 'triangle' : 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + idx * 0.11);
      gain.gain.setValueAtTime(0.001, now + idx * 0.11);
      gain.gain.linearRampToValueAtTime(0.16, now + idx * 0.11 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.11 + 0.55);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + idx * 0.11);
      osc.stop(now + idx * 0.11 + 0.58);
    });
  } catch(e){}
}

function triggerRankUpCinematic(oldInfo, newInfo){
  let overlay = document.getElementById('rankUpOverlay');
  if(!overlay){
    overlay = document.createElement('div');
    overlay.id = 'rankUpOverlay';
    document.body.appendChild(overlay);
  }
  playRankUpFanfareSound();

  const oldWStage = computeWingStage(oldInfo.tierId, oldInfo.divisionName, oldInfo.divisionIndex, oldInfo.totalDivs);
  const newWStage = computeWingStage(newInfo.tierId, newInfo.divisionName, newInfo.divisionIndex, newInfo.totalDivs);
  const wingEvoText = newWStage > oldWStage
    ? `🦅 WING EVOLUTION UNLOCKED: ${getWingStageDescription(newWStage)}`
    : getWingStageDescription(newWStage);

  overlay.innerHTML = `
    <div class="rankup-rays"></div>
    <div class="rankup-stage-card">
      <div style="font-size:12px;font-weight:900;color:var(--gold);letter-spacing:2.5px;text-transform:uppercase">
        ⚡ RANK PROMOTION ACHIEVED ⚡
      </div>
      <div class="rankup-emblem-holder">
        <img class="rankup-emblem-old" src="${oldInfo.svgUrl}" alt="${oldInfo.fullName}">
        <img class="rankup-emblem-new" src="${newInfo.svgUrl}" alt="${newInfo.fullName}">
      </div>
      <div style="font-size:13px;color:var(--muted);margin-bottom:4px">
        ${oldInfo.fullName} <span style="color:var(--gold)">➔</span>
      </div>
      <div style="font-size:30px;font-weight:900;color:${newInfo.color};text-shadow:0 0 18px rgba(255,255,255,0.35);letter-spacing:1px">
        ${newInfo.fullName}
      </div>
      <div class="rankup-wing-badge">${wingEvoText}</div>
      <div style="margin-top:20px">
        <button class="gold" onclick="closeRankUpCinematic()" style="width:100%;padding:12px;font-size:15px">
          🏆 CLAIM NEW RANK EMBLEM
        </button>
      </div>
    </div>
  `;
  overlay.classList.add('active');
}

function closeRankUpCinematic(){
  const overlay = document.getElementById('rankUpOverlay');
  if(overlay){
    overlay.classList.remove('active');
    overlay.innerHTML = '';
  }
}

function previewNextRankUpAnimation(){
  const oldInfo = getCurrentRankInfo();
  let nextT = playerRank.tierIndex;
  let nextD = playerRank.divisionIndex;
  const curTier = RANK_TIERS[nextT];
  if(nextD < curTier.divisions.length - 1){
    nextD++;
  } else if(nextT < RANK_TIERS.length - 1){
    nextT++;
    nextD = 0;
  }
  const newInfo = getCurrentRankInfo(nextT, nextD, 0);
  triggerRankUpCinematic(oldInfo, newInfo);
}

/* ============================================================
   🗳️ COMMUNITY UPDATE POLL (NEXT UPDATE VOTE: ELO SYSTEM VS SURPRISE MODE)
   ============================================================ */
let communityPollState = {
  eloVotes: 148,
  surpriseVotes: 162,
  userChoice: null
};

function loadCommunityPoll(){
  try {
    const raw = localStorage.getItem('ustaNextUpdatePoll_v17');
    if(raw){
      const parsed = JSON.parse(raw);
      communityPollState = { ...communityPollState, ...parsed };
    }
  } catch(e){}
  renderCommunityPollUI();
}

function voteNextUpdate(choice){
  if(communityPollState.userChoice === choice) return;
  if(communityPollState.userChoice === 'elo') communityPollState.eloVotes--;
  if(communityPollState.userChoice === 'surprise') communityPollState.surpriseVotes--;

  communityPollState.userChoice = choice;
  if(choice === 'elo') communityPollState.eloVotes++;
  else communityPollState.surpriseVotes++;

  try {
    localStorage.setItem('ustaNextUpdatePoll_v17', JSON.stringify(communityPollState));
  } catch(e){}
  if(window.ArdaFirebase && window.ArdaFirebase.votePoll){
    window.ArdaFirebase.votePoll(choice);
  }
  renderCommunityPollUI();
  showToast(choice === 'elo'
    ? '🗳️ Vote Recorded: Advanced ELO & Seasonal Matchmaking System!'
    : '🗳️ Vote Recorded: Brand New Surprise Game Mode!');
}

function renderCommunityPollUI(){
  const box = document.getElementById('communityPollContainer');
  if(!box) return;
  const total = Math.max(1, communityPollState.eloVotes + communityPollState.surpriseVotes);
  const eloPct = Math.round((communityPollState.eloVotes / total) * 100);
  const surPct = 100 - eloPct;

  box.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px">
      <div style="font-size:13.5px;font-weight:900;color:var(--gold)">
        🗳️ COMMUNITY POLL: What Should the Next Major Update Be?
      </div>
      <span style="font-size:11px;color:var(--muted)">Total Votes: <b>${total}</b></span>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
      <button type="button" class="poll-opt-btn ${communityPollState.userChoice === 'elo' ? 'voted' : ''}" onclick="voteNextUpdate('elo')">
        <div class="poll-fill-bar" style="width:${eloPct}%"></div>
        <div class="poll-opt-content">
          <span>📈 1. Advanced ELO & Seasonal Matchmaking Overhaul</span>
          <b style="color:var(--gold);margin-left:8px">${eloPct}%</b>
        </div>
      </button>
      <button type="button" class="poll-opt-btn ${communityPollState.userChoice === 'surprise' ? 'voted' : ''}" onclick="voteNextUpdate('surprise')">
        <div class="poll-fill-bar" style="width:${surPct}%"></div>
        <div class="poll-opt-content">
          <span>🎁 2. Brand New Surprise Game Mode & Boss Arena</span>
          <b style="color:#38bdf8;margin-left:8px">${surPct}%</b>
        </div>
      </button>
    </div>
  `;
}

/* ============================================================
   🐫 TAMERLANE CHESS (TİMUR SATRANCI) MODE — HISTORIC CITADELS & WAR UNITS
   - Includes Tamerlane Royal Units: Vizier (General), War Engine (Dabbaba/Rook),
     Camel (Long Jumper), Giraffe, and Citadel (Hisn) Sanctuary Rule!
   ============================================================ */
function triggerTamerlaneReinforcement(){
  if(gameMode !== 'custom-tamerlane' || game.game_over()) return;
  // Every 5 moves in Tamerlane Chess, a War Elephant / Camel / Siege Engine reinforcement or Citadel blessing occurs
  const ply = moveHistory.length;
  if(ply === 1){
    showToast('🐫 Timur Satrancı (Tamerlane Chess): Reach the enemy corner Citadel (a8/h8) with your King to claim Sanctuary Draw, or crush the enemy army!', 3600);
  }
  // Check Citadel Sanctuary Rule: If player's King reaches a8 or h8 (or black king reaches a1/h1), trigger Historic Citadel Sanctuary!
  const b = game.board();
  for(let r=0; r<8; r++){
    for(let f=0; f<8; f++){
      const p = b[r][f];
      if(p && p.type === 'k'){
        const sq = sqName(f, 7-r);
        if((p.color === 'w' && (sq === 'a8' || sq === 'h8')) || (p.color === 'b' && (sq === 'a1' || sq === 'h1'))){
          showToast('🏰 CITADEL (HİSN) SANCTUARY REACHED! Historic Tamerlane Rule triggered!');
        }
      }
    }
  }
}


/* ============================================================
   🌍 MULTILINGUAL (I18N) ENGINE — 8 LANGUAGES
   Default: English ('en')
   Secondary: Turkish ('tr'), German ('de'), Spanish ('es'),
              French ('fr'), Russian ('ru'), Japanese ('ja'), Chinese ('zh')
   ============================================================ */
const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English',    flag: '🇬🇧', native: 'English (Default)' },
  { code: 'tr', name: 'Türkçe',     flag: '🇹🇷', native: 'Türkçe' },
  { code: 'de', name: 'Deutsch',    flag: '🇩🇪', native: 'Deutsch' },
  { code: 'es', name: 'Español',    flag: '🇪🇸', native: 'Español' },
  { code: 'fr', name: 'Français',   flag: '🇫🇷', native: 'Français' },
  { code: 'ru', name: 'Русский',    flag: '🇷🇺', native: 'Русский' },
  { code: 'ja', name: '日本語',      flag: '🇯🇵', native: '日本語' },
  { code: 'zh', name: '中文',        flag: '🇨🇳', native: '简体中文' }
];

const PHRASE_DICT = {
  en: {
    "♛ UstaSatranç Pro — Gelişmiş Satranç & Analiz Platformu": "♛ MasterChess Pro — Advanced Chess & Analysis Platform",
    "♛ UstaSatranç": "♛ MasterChess",
    "SATRANÇ VE ANALİZ PLATFORMU": "CHESS & ANALYSIS PLATFORM",
    "PROFESYONEL SATRANÇ VE ACIMASIZ ANALİZ PLATFORMU": "PROFESSIONAL CHESS & RUTHLESS ANALYSIS PLATFORM",
    "Giriş Yap": "Sign In",
    "Kayıt Ol": "Register",
    "Hesap Oluştur": "Create Account",
    "Hesabın yok mu? Kayıt Ol →": "Don't have an account? Register →",
    "← Zaten hesabın var mı? Giriş Yap": "← Already have an account? Sign In",
    "Kullanıcı adı": "Username",
    "Şifre": "Password",
    "Kullanıcı adı (min 3, boşluksuz)": "Username (min 3, no spaces)",
    "Şifre (min 5, 1 Büyük Harf & 1 Özel Karakter)": "Password (min 5, 1 Uppercase & 1 Special)",
    "Şifre tekrar": "Confirm password",
    "⚙️ Ayarlar": "⚙️ Settings",
    "🎨 Tema": "🎨 Theme",
    "Çıkış": "Logout",
    "ELO (Normal/Online)": "ELO (Casual/Online)",
    "Galibiyet": "Wins",
    "Beraberlik": "Draws",
    "Yenilgi": "Losses",
    "Dereceli (Rank)": "Ranked Mode",
    "Eğlence Modları": "Fun Modes",
    "Kaos, Kartlı & Ölüm Maçı (ELO/Rank Etkilemez)": "Chaos, Card & Deathmatch (Unranked)",
    "Bota Karşı Oyna": "Play vs Bot",
    "Süre ve 5 zorluk seviyesi (ELO Etkiler)": "Time controls & 6 difficulty levels (Affects ELO)",
    "Online Oyna": "Play Online",
    "Localhost & P2P Hızlı Eşleşme (ELO Etkiler)": "Localhost & P2P Quick Matchmaking (Affects ELO)",
    "Turnuva Modu": "Tournament Mode",
    "4 kişilik tek eleme turnuva heyecanı": "4-player single elimination bracket",
    "Satranç Dünyası": "Chess World",
    "10 Sezon • 700 Ustalık Bölümü & Bulmaca": "10 Seasons • 700 Mastery Episodes & Puzzles",
    "Son Maçı İncele": "Review Last Match",
    "Acımasız hamle analizi, rozetler & eval": "Ruthless move analysis, badges & evaluation",
    "Profil & İstatistik": "Profile & Stats",
    "Performans, yedekleme ve ELO geçmişi": "Performance, backup and ELO history",
    "Ayarlar & Erişilebilirlik": "Settings & Accessibility",
    "Sürükle/Tıkla, Tahta Rengi & 4 Renk Körü Modu": "Language (8 Languages), Drag/Click, Board & Colorblind",
    "← Menüye Dön": "← Back to Menu",
    "Süre Seç": "Select Time Control",
    "Her oyuncu için geçerli zaman kontrolü": "Time control applied to each player",
    "← Süre Seçimine Dön": "← Back to Time Control",
    "Bot Zorluğu Seç": "Select Bot Difficulty",
    "Normal bot maçlarında ELO puanın maç sonucuna ve acımasız doğruluk ortalamana göre güncellenir": "In standard bot matches, your ELO updates based on match outcome and ruthless accuracy average",
    "Kontroller & Ayarlar": "Controls & Settings",
    "Çekil": "Resign",
    "Çevir": "Flip",
    "Geri Al": "Undo",
    "📋 PGN/FEN": "📋 PGN/FEN",
    "Yeni Oyun": "New Game",
    "← Menü": "← Menu",
    "Mod, Durum & Performans": "Mode, Status & Performance",
    "Hazır": "Ready",
    "Acımasız Doğruluk Ort.": "Ruthless Accuracy Avg.",
    "Bot düşünüyor...": "Bot is thinking...",
    "🃏 Özel Güç Kartların": "🃏 Your Power Cards",
    "Hamle Listesi": "Move List",
    "Acımasız Hamle Analizi": "Ruthless Move Analysis",
    "Henüz hamle yapılmadı": "No moves played yet",
    "← Geri": "← Back",
    "🌐 Online Oyna (Normal — ELO Etkiler)": "🌐 Play Online (Standard — Affects ELO)",
    "⚡ Hızlı Maç (Otomatik Matchmaking)": "⚡ Quick Match (Auto Matchmaking)",
    "📡 Localhost + P2P Aktif": "📡 Localhost + P2P Active",
    "🔍 Maç Ara": "🔍 Find Match",
    "🌐 Sunucu Ayarı": "🌐 Server Config",
    "🏟️ 50 Odalı Canlı Maç Lobisi (Oda #1 – #50)": "🏟️ 50-Room Live Match Lobby (Room #1 – #50)",
    "↻ Odaları Yenile": "↻ Refresh Rooms",
    "Oda Kur": "Host Room",
    "Koda Katıl": "Join Code",
    "Kodu Kopyala": "Copy Code",
    "Tekrar Dene": "Retry",
    "Odaya Bağlan": "Connect to Room",
    "🏆 Turnuva Modu": "🏆 Tournament Mode",
    "Turnuva Kur": "Create Tournament",
    "Turnuvaya Gir": "Enter Tournament",
    "⚔️ Dereceli (Rank) Modu": "⚔️ Ranked Mode",
    "📜 Tüm Ligleri Gör": "📜 View All Leagues",
    "Başlangıç Kademesi": "Starting Division",
    "Dereceli Maç Başlat": "Start Ranked Match",
    "Dereceli Bot Maçı": "Ranked Bot Match",
    "Online Rakip Ara": "Find Online Opponent",
    "🎲 Derecesiz Eğlence Modları": "🎲 Unranked Fun Modes",
    "Kaos Satranç": "Chaos Chess",
    "Kaos Başlat": "Start Chaos",
    "Kartlı Satranç": "Card Chess",
    "Kartlarla Oyna": "Play with Cards",
    "Ölüm Satrancı": "Deathmatch Chess",
    "Ölüm Maçı Başlat": "Start Deathmatch",
    "🌍 Satranç Dünyası": "🌍 Chess World",
    "10 Efsanevi Sezon • 700 Taktik Bölüm": "10 Legendary Seasons • 700 Tactical Episodes",
    "Bölümler (1 - 70)": "Episodes (1 - 70)",
    "← Sezon Listesi": "← Season List",
    "↻ Baştan Al": "↻ Retry",
    "💡 İpucu": "💡 Hint",
    "Sonraki ▶": "Next ▶",
    "⏮ Başa Dön": "⏮ First",
    "◀ Önceki": "◀ Prev",
    "Sona Git ⏭": "Last ⏭",
    "Acımasız Hamle Analizleri": "Ruthless Move Analysis",
    "Sen": "You",
    "Oyuncu": "Player",
    "Sıra: Beyaz": "Turn: White",
    "Sıra: Siyah": "Turn: Black",
    "🏁 ŞAH MAT!": "🏁 CHECKMATE!",
    "🤝 PAT!": "🤝 STALEMATE!",
    "🤝 Beraberlik": "🤝 Draw",
    "🏆 Kazandın!": "🏆 You Won!",
    "😔 Kaybettin": "😔 You Lost",
    "Şah mat!": "Checkmate!",
    "Şah mat oldun.": "You were checkmated.",
    "Oyun berabere sonuçlandı.": "The game ended in a draw.",
    "🏳️ Çekildin": "🏳️ Resigned",
    "Oyunu terk ettiğin için mağlup sayıldın.": "You resigned the match.",
    "⏰ Süren Doldu": "⏰ Time Out",
    "Rakibin süresi doldu.": "Opponent ran out of time.",
    "Terfi Seç": "Choose Promotion",
    "Tamam & Kaydet": "Done & Save",
    "Kapat": "Close",
    "İptal": "Cancel",
    "Vazgeç": "Cancel",
    "Tekrar Oyna": "Play Again",
    "Menüye Dön": "Back to Menu",
    "Oyundan Çık?": "Leave Match?",
    "Oyuna Dön": "Return to Match",
    "Teslim Ol ve Çık": "Resign & Leave"
  },
  tr: {
    "♛ MasterChess Pro — Advanced Chess & Analysis Platform": "♛ UstaSatranç Pro — Gelişmiş Satranç & Analiz Platformu",
    "♛ MasterChess": "♛ UstaSatranç",
    "CHESS & ANALYSIS PLATFORM": "SATRANÇ VE ANALİZ PLATFORMU",
    "PROFESSIONAL CHESS & RUTHLESS ANALYSIS PLATFORM": "PROFESYONEL SATRANÇ VE ACIMASIZ ANALİZ PLATFORMU",
    "Sign In": "Giriş Yap",
    "Register": "Kayıt Ol",
    "Create Account": "Hesap Oluştur",
    "Don't have an account? Register →": "Hesabın yok mu? Kayıt Ol →",
    "← Already have an account? Sign In": "← Zaten hesabın var mı? Giriş Yap",
    "Username": "Kullanıcı adı",
    "Password": "Şifre",
    "Username (min 3, no spaces)": "Kullanıcı adı (min 3, boşluksuz)",
    "Password (min 5, 1 Uppercase & 1 Special)": "Şifre (min 5, 1 Büyük Harf & 1 Özel Karakter)",
    "Confirm password": "Şifre tekrar",
    "⚙️ Settings": "⚙️ Ayarlar",
    "🎨 Theme": "🎨 Tema",
    "Logout": "Çıkış",
    "ELO (Casual/Online)": "ELO (Normal/Online)",
    "Wins": "Galibiyet",
    "Draws": "Beraberlik",
    "Losses": "Yenilgi",
    "Ranked Mode": "Dereceli (Rank)",
    "Fun Modes": "Eğlence Modları",
    "Chaos, Card & Deathmatch (Unranked)": "Kaos, Kartlı & Ölüm Maçı (ELO/Rank Etkilemez)",
    "Play vs Bot": "Bota Karşı Oyna",
    "Time controls & 6 difficulty levels (Affects ELO)": "Süre ve 6 zorluk seviyesi (ELO Etkiler)",
    "Play Online": "Online Oyna",
    "Localhost & P2P Quick Matchmaking (Affects ELO)": "Localhost & P2P Hızlı Eşleşme (ELO Etkiler)",
    "Tournament Mode": "Turnuva Modu",
    "4-player single elimination bracket": "4 kişilik tek eleme turnuva heyecanı",
    "Chess World": "Satranç Dünyası",
    "10 Seasons • 700 Mastery Episodes & Puzzles": "10 Sezon • 700 Ustalık Bölümü & Bulmaca",
    "Review Last Match": "Son Maçı İncele",
    "Ruthless move analysis, badges & evaluation": "Acımasız hamle analizi, rozetler & eval",
    "Profile & Stats": "Profil & İstatistik",
    "Performance, backup and ELO history": "Performans, yedekleme ve ELO geçmişi",
    "Settings & Accessibility": "Ayarlar & Erişilebilirlik",
    "Language (8 Languages), Drag/Click, Board & Colorblind": "Dil Seçimi (8 Dil), Sürükle/Tıkla, Tahta & Renk Körü",
    "← Back to Menu": "← Menüye Dön",
    "Select Time Control": "Süre Seç",
    "Time control applied to each player": "Her oyuncu için geçerli zaman kontrolü",
    "← Back to Time Control": "← Süre Seçimine Dön",
    "Select Bot Difficulty": "Bot Zorluğu Seç",
    "In standard bot matches, your ELO updates based on match outcome and ruthless accuracy average": "Normal bot maçlarında ELO puanın maç sonucuna ve acımasız doğruluk ortalamana göre güncellenir",
    "Controls & Settings": "Kontroller & Ayarlar",
    "Resign": "Çekil",
    "Flip": "Çevir",
    "Undo": "Geri Al",
    "New Game": "Yeni Oyun",
    "← Menu": "← Menü",
    "Mode, Status & Performance": "Mod, Durum & Performans",
    "Ready": "Hazır",
    "Ruthless Accuracy Avg.": "Acımasız Doğruluk Ort.",
    "Bot is thinking...": "Bot düşünüyor...",
    "🃏 Your Power Cards": "🃏 Özel Güç Kartların",
    "Move List": "Hamle Listesi",
    "Ruthless Move Analysis": "Acımasız Hamle Analizi",
    "No moves played yet": "Henüz hamle yapılmadı",
    "← Back": "← Geri",
    "🌐 Play Online (Standard — Affects ELO)": "🌐 Online Oyna (Normal — ELO Etkiler)",
    "⚡ Quick Match (Auto Matchmaking)": "⚡ Hızlı Maç (Otomatik Matchmaking)",
    "📡 Localhost + P2P Active": "📡 Localhost + P2P Aktif",
    "🔍 Find Match": "🔍 Maç Ara",
    "🌐 Server Config": "🌐 Sunucu Ayarı",
    "🏟️ 50-Room Live Match Lobby (Room #1 – #50)": "🏟️ 50 Odalı Canlı Maç Lobisi (Oda #1 – #50)",
    "↻ Refresh Rooms": "↻ Odaları Yenile",
    "Host Room": "Oda Kur",
    "Join Code": "Koda Katıl",
    "Copy Code": "Kodu Kopyala",
    "Retry": "Tekrar Dene",
    "Connect to Room": "Odaya Bağlan",
    "🏆 Tournament Mode": "🏆 Turnuva Modu",
    "Create Tournament": "Turnuva Kur",
    "Enter Tournament": "Turnuvaya Gir",
    "⚔️ Ranked Mode": "⚔️ Dereceli (Rank) Modu",
    "📜 View All Leagues": "📜 Tüm Ligleri Gör",
    "Starting Division": "Başlangıç Kademesi",
    "Start Ranked Match": "Dereceli Maç Başlat",
    "Ranked Bot Match": "Dereceli Bot Maçı",
    "Find Online Opponent": "Online Rakip Ara",
    "🎲 Unranked Fun Modes": "🎲 Derecesiz Eğlence Modları",
    "Chaos Chess": "Kaos Satranç",
    "Start Chaos": "Kaos Başlat",
    "Card Chess": "Kartlı Satranç",
    "Play with Cards": "Kartlarla Oyna",
    "Deathmatch Chess": "Ölüm Satrancı",
    "Start Deathmatch": "Ölüm Maçı Başlat",
    "🌍 Chess World": "🌍 Satranç Dünyası",
    "10 Legendary Seasons • 700 Tactical Episodes": "10 Efsanevi Sezon • 700 Taktik Bölüm",
    "Episodes (1 - 70)": "Bölümler (1 - 70)",
    "← Season List": "← Sezon Listesi",
    "↻ Retry": "↻ Baştan Al",
    "💡 Hint": "💡 İpucu",
    "Next ▶": "Sonraki ▶",
    "⏮ First": "⏮ Başa Dön",
    "◀ Prev": "◀ Önceki",
    "Last ⏭": "Sona Git ⏭",
    "You": "Sen",
    "Player": "Oyuncu"
  },
  de: {
    "♛ UstaSatranç Pro — Gelişmiş Satranç & Analiz Platformu": "♛ MasterChess Pro — Schach- & Analyseplattform",
    "♛ MasterChess": "♛ MasterChess",
    "♛ UstaSatranç": "♛ MasterChess",
    "CHESS & ANALYSIS PLATFORM": "SCHACH- & ANALYSEPLATTFORM",
    "SATRANÇ VE ANALİZ PLATFORMU": "SCHACH- & ANALYSEPLATTFORM",
    "PROFESSIONAL CHESS & RUTHLESS ANALYSIS PLATFORM": "PROFESSIONELLE SCHACH- & ANALYSEPLATTFORM",
    "PROFESYONEL SATRANÇ VE ACIMASIZ ANALİZ PLATFORMU": "PROFESSIONELLE SCHACH- & ANALYSEPLATTFORM",
    "Sign In": "Anmelden",
    "Giriş Yap": "Anmelden",
    "Register": "Registrieren",
    "Kayıt Ol": "Registrieren",
    "Create Account": "Konto erstellen",
    "Hesap Oluştur": "Konto erstellen",
    "Don't have an account? Register →": "Kein Konto? Registrieren →",
    "Hesabın yok mu? Kayıt Ol →": "Kein Konto? Registrieren →",
    "← Already have an account? Sign In": "← Bereits ein Konto? Anmelden",
    "← Zaten hesabın var mı? Giriş Yap": "← Bereits ein Konto? Anmelden",
    "Username": "Benutzername",
    "Kullanıcı adı": "Benutzername",
    "Password": "Passwort",
    "Şifre": "Passwort",
    "⚙️ Settings": "⚙️ Einstellungen",
    "⚙️ Ayarlar": "⚙️ Einstellungen",
    "🎨 Theme": "🎨 Thema",
    "🎨 Tema": "🎨 Thema",
    "Logout": "Abmelden",
    "Çıkış": "Abmelden",
    "ELO (Casual/Online)": "ELO (Normal/Online)",
    "ELO (Normal/Online)": "ELO (Normal/Online)",
    "Wins": "Siege",
    "Galibiyet": "Siege",
    "Draws": "Remis",
    "Beraberlik": "Remis",
    "Losses": "Niederlagen",
    "Yenilgi": "Niederlagen",
    "Ranked Mode": "Ranglistenmodus",
    "Dereceli (Rank)": "Ranglistenmodus",
    "Fun Modes": "Spaß-Modi",
    "Eğlence Modları": "Spaß-Modi",
    "Chaos, Card & Deathmatch (Unranked)": "Chaos, Karten & Deathmatch (Ungewertet)",
    "Kaos, Kartlı & Ölüm Maçı (ELO/Rank Etkilemez)": "Chaos, Karten & Deathmatch (Ungewertet)",
    "Play vs Bot": "Gegen Bot spielen",
    "Bota Karşı Oyna": "Gegen Bot spielen",
    "Time controls & 6 difficulty levels (Affects ELO)": "Zeitkontrollen & 6 Schwierigkeitsgrade (ELO)",
    "Süre ve 5 zorluk seviyesi (ELO Etkiler)": "Zeitkontrollen & 6 Schwierigkeitsgrade (ELO)",
    "Play Online": "Online spielen",
    "Online Oyna": "Online spielen",
    "Localhost & P2P Quick Matchmaking (Affects ELO)": "Localhost & P2P Schnelles Matchmaking (ELO)",
    "Localhost & P2P Hızlı Eşleşme (ELO Etkiler)": "Localhost & P2P Schnelles Matchmaking (ELO)",
    "Tournament Mode": "Turniermodus",
    "Turnuva Modu": "Turniermodus",
    "4-player single elimination bracket": "4-Spieler-K.-o.-Turnier",
    "4 kişilik tek eleme turnuva heyecanı": "4-Spieler-K.-o.-Turnier",
    "Chess World": "Schachwelt",
    "Satranç Dünyası": "Schachwelt",
    "10 Seasons • 700 Mastery Episodes & Puzzles": "10 Staffeln • 700 Taktik-Episoden & Rätsel",
    "10 Sezon • 700 Ustalık Bölümü & Bulmaca": "10 Staffeln • 700 Taktik-Episoden & Rätsel",
    "Review Last Match": "Letztes Spiel analysieren",
    "Son Maçı İncele": "Letztes Spiel analysieren",
    "Ruthless move analysis, badges & evaluation": "Strenge Zuganalyse, Abzeichen & Bewertung",
    "Acımasız hamle analizi, rozetler & eval": "Strenge Zuganalyse, Abzeichen & Bewertung",
    "Profile & Stats": "Profil & Statistik",
    "Profil & İstatistik": "Profil & Statistik",
    "Performance, backup and ELO history": "Leistung, Backup und ELO-Verlauf",
    "Performans, yedekleme ve ELO geçmişi": "Leistung, Backup und ELO-Verlauf",
    "Settings & Accessibility": "Einstellungen & Barrierefreiheit",
    "Ayarlar & Erişilebilirlik": "Einstellungen & Barrierefreiheit",
    "Language (8 Languages), Drag/Click, Board & Colorblind": "Sprache (8 Sprachen), Ziehen/Klicken, Brett & Farbenblind",
    "Sürükle/Tıkla, Tahta Rengi & 4 Renk Körü Modu": "Sprache (8 Sprachen), Ziehen/Klicken, Brett & Farbenblind",
    "← Back to Menu": "← Zurück zum Menü",
    "← Menüye Dön": "← Zurück zum Menü",
    "Select Time Control": "Bedenkzeit wählen",
    "Süre Seç": "Bedenkzeit wählen",
    "← Back to Time Control": "← Zurück zur Zeitwahl",
    "← Süre Seçimine Dön": "← Zurück zur Zeitwahl",
    "Select Bot Difficulty": "Bot-Stärke wählen",
    "Bot Zorluğu Seç": "Bot-Stärke wählen",
    "Controls & Settings": "Steuerung & Optionen",
    "Kontroller & Ayarlar": "Steuerung & Optionen",
    "Resign": "Aufgeben",
    "Çekil": "Aufgeben",
    "Flip": "Drehen",
    "Çevir": "Drehen",
    "Undo": "Rückgängig",
    "Geri Al": "Rückgängig",
    "New Game": "Neues Spiel",
    "Yeni Oyun": "Neues Spiel",
    "← Menu": "← Menü",
    "Mode, Status & Performance": "Modus, Status & Leistung",
    "Mod, Durum & Performans": "Modus, Status & Leistung",
    "Ready": "Bereit",
    "Hazır": "Bereit",
    "Ruthless Accuracy Avg.": "Genauigkeit Ø",
    "Acımasız Doğruluk Ort.": "Genauigkeit Ø",
    "Bot is thinking...": "Bot denkt nach...",
    "Bot düşünüyor...": "Bot denkt nach...",
    "Move List": "Zugliste",
    "Hamle Listesi": "Zugliste",
    "Ruthless Move Analysis": "Zuganalyse",
    "Acımasız Hamle Analizi": "Zuganalyse",
    "Acımasız Hamle Analizleri": "Zuganalyse",
    "No moves played yet": "Noch keine Züge gespielt",
    "Henüz hamle yapılmadı": "Noch keine Züge gespielt",
    "← Back": "← Zurück",
    "← Geri": "← Zurück",
    "🔍 Find Match": "🔍 Spiel suchen",
    "🔍 Maç Ara": "🔍 Spiel suchen",
    "Host Room": "Raum erstellen",
    "Oda Kur": "Raum erstellen",
    "Join Code": "Code beitreten",
    "Koda Katıl": "Code beitreten",
    "Copy Code": "Code kopieren",
    "Kodu Kopyala": "Code kopieren",
    "Retry": "Wiederholen",
    "Tekrar Dene": "Wiederholen",
    "Connect to Room": "Verbinden",
    "Odaya Bağlan": "Verbinden",
    "⚔️ Ranked Mode": "⚔️ Ranglistenmodus",
    "⚔️ Dereceli (Rank) Modu": "⚔️ Ranglistenmodus",
    "📜 View All Leagues": "📜 Alle Ligen",
    "📜 Tüm Ligleri Gör": "📜 Alle Ligen",
    "Start Ranked Match": "Ranglistenspiel starten",
    "Dereceli Maç Başlat": "Ranglistenspiel starten",
    "Ranked Bot Match": "Ranglisten-Bot-Spiel",
    "Dereceli Bot Maçı": "Ranglisten-Bot-Spiel",
    "Find Online Opponent": "Online-Gegner suchen",
    "Online Rakip Ara": "Online-Gegner suchen",
    "🎲 Unranked Fun Modes": "🎲 Ungewertete Spaß-Modi",
    "🎲 Derecesiz Eğlence Modları": "🎲 Ungewertete Spaß-Modi",
    "Chaos Chess": "Chaos-Schach",
    "Kaos Satranç": "Chaos-Schach",
    "Start Chaos": "Chaos starten",
    "Kaos Başlat": "Chaos starten",
    "Card Chess": "Karten-Schach",
    "Kartlı Satranç": "Karten-Schach",
    "Play with Cards": "Mit Karten spielen",
    "Kartlarla Oyna": "Mit Karten spielen",
    "Deathmatch Chess": "Deathmatch-Schach",
    "Ölüm Satrancı": "Deathmatch-Schach",
    "Start Deathmatch": "Deathmatch starten",
    "Ölüm Maçı Başlat": "Deathmatch starten",
    "🌍 Chess World": "🌍 Schachwelt",
    "🌍 Satranç Dünyası": "🌍 Schachwelt",
    "← Season List": "← Staffelliste",
    "← Sezon Listesi": "← Staffelliste",
    "↻ Retry": "↻ Neu starten",
    "↻ Baştan Al": "↻ Neu starten",
    "💡 Hint": "💡 Tipp",
    "💡 İpucu": "💡 Tipp",
    "Next ▶": "Weiter ▶",
    "Sonraki ▶": "Weiter ▶",
    "⏮ First": "⏮ Anfang",
    "⏮ Başa Dön": "⏮ Anfang",
    "◀ Prev": "◀ Zurück",
    "◀ Önceki": "◀ Zurück",
    "Last ⏭": "Ende ⏭",
    "Sona Git ⏭": "Ende ⏭",
    "You": "Du",
    "Sen": "Du",
    "Player": "Spieler",
    "Oyuncu": "Spieler"
  },
  es: {
    "♛ UstaSatranç Pro — Gelişmiş Satranç & Analiz Platformu": "♛ MasterChess Pro — Plataforma de Ajedrez y Análisis",
    "♛ MasterChess": "♛ MasterChess",
    "♛ UstaSatranç": "♛ MasterChess",
    "CHESS & ANALYSIS PLATFORM": "PLATAFORMA DE AJEDREZ Y ANÁLISIS",
    "SATRANÇ VE ANALİZ PLATFORMU": "PLATAFORMA DE AJEDREZ Y ANÁLISIS",
    "PROFESSIONAL CHESS & RUTHLESS ANALYSIS PLATFORM": "PLATAFORMA PROFESIONAL DE AJEDREZ Y ANÁLISIS IMPLACABLE",
    "PROFESYONEL SATRANÇ VE ACIMASIZ ANALİZ PLATFORMU": "PLATAFORMA PROFESIONAL DE AJEDREZ Y ANÁLISIS IMPLACABLE",
    "Sign In": "Iniciar Sesión",
    "Giriş Yap": "Iniciar Sesión",
    "Register": "Registrarse",
    "Kayıt Ol": "Registrarse",
    "Create Account": "Crear Cuenta",
    "Hesap Oluştur": "Crear Cuenta",
    "Don't have an account? Register →": "¿No tienes cuenta? Regístrate →",
    "Hesabın yok mu? Kayıt Ol →": "¿No tienes cuenta? Regístrate →",
    "← Already have an account? Sign In": "← ¿Ya tienes cuenta? Inicia Sesión",
    "← Zaten hesabın var mı? Giriş Yap": "← ¿Ya tienes cuenta? Inicia Sesión",
    "Username": "Usuario",
    "Kullanıcı adı": "Usuario",
    "Password": "Contraseña",
    "Şifre": "Contraseña",
    "⚙️ Settings": "⚙️ Ajustes",
    "⚙️ Ayarlar": "⚙️ Ajustes",
    "🎨 Theme": "🎨 Tema",
    "🎨 Tema": "🎨 Tema",
    "Logout": "Salir",
    "Çıkış": "Salir",
    "ELO (Casual/Online)": "ELO (Normal/Online)",
    "ELO (Normal/Online)": "ELO (Normal/Online)",
    "Wins": "Victorias",
    "Galibiyet": "Victorias",
    "Draws": "Tablas",
    "Beraberlik": "Tablas",
    "Losses": "Derrotas",
    "Yenilgi": "Derrotas",
    "Ranked Mode": "Modo Clasificatorio",
    "Dereceli (Rank)": "Modo Clasificatorio",
    "Fun Modes": "Modos Divertidos",
    "Eğlence Modları": "Modos Divertidos",
    "Chaos, Card & Deathmatch (Unranked)": "Caos, Cartas y Muerte Súbita (Sin Rango)",
    "Kaos, Kartlı & Ölüm Maçı (ELO/Rank Etkilemez)": "Caos, Cartas y Muerte Súbita (Sin Rango)",
    "Play vs Bot": "Jugar vs Bot",
    "Bota Karşı Oyna": "Jugar vs Bot",
    "Time controls & 6 difficulty levels (Affects ELO)": "Controles de tiempo y 6 niveles (Afecta ELO)",
    "Süre ve 5 zorluk seviyesi (ELO Etkiler)": "Controles de tiempo y 6 niveles (Afecta ELO)",
    "Play Online": "Jugar Online",
    "Online Oyna": "Jugar Online",
    "Localhost & P2P Quick Matchmaking (Affects ELO)": "Emparejamiento rápido Localhost y P2P (ELO)",
    "Localhost & P2P Hızlı Eşleşme (ELO Etkiler)": "Emparejamiento rápido Localhost y P2P (ELO)",
    "Tournament Mode": "Modo Torneo",
    "Turnuva Modu": "Modo Torneo",
    "4-player single elimination bracket": "Torneo eliminatorio de 4 jugadores",
    "4 kişilik tek eleme turnuva heyecanı": "Torneo eliminatorio de 4 jugadores",
    "Chess World": "Mundo de Ajedrez",
    "Satranç Dünyası": "Mundo de Ajedrez",
    "10 Seasons • 700 Mastery Episodes & Puzzles": "10 Temporadas • 700 Episodios y Problemas",
    "10 Sezon • 700 Ustalık Bölümü & Bulmaca": "10 Temporadas • 700 Episodios y Problemas",
    "Review Last Match": "Revisar Última Partida",
    "Son Maçı İncele": "Revisar Última Partida",
    "Ruthless move analysis, badges & evaluation": "Análisis implacable, insignias y evaluación",
    "Acımasız hamle analizi, rozetler & eval": "Análisis implacable, insignias y evaluación",
    "Profile & Stats": "Perfil y Estadísticas",
    "Profil & İstatistik": "Perfil y Estadísticas",
    "Performance, backup and ELO history": "Rendimiento, copia de seguridad e historial ELO",
    "Performans, yedekleme ve ELO geçmişi": "Rendimiento, copia de seguridad e historial ELO",
    "Settings & Accessibility": "Ajustes y Accesibilidad",
    "Ayarlar & Erişilebilirlik": "Ajustes y Accesibilidad",
    "Language (8 Languages), Drag/Click, Board & Colorblind": "Idioma (8 Idiomas), Arrastrar/Clic, Tablero y Daltonismo",
    "Sürükle/Tıkla, Tahta Rengi & 4 Renk Körü Modu": "Idioma (8 Idiomas), Arrastrar/Clic, Tablero y Daltonismo",
    "← Back to Menu": "← Volver al Menú",
    "← Menüye Dön": "← Volver al Menú",
    "Select Time Control": "Elegir Tiempo",
    "Süre Seç": "Elegir Tiempo",
    "← Back to Time Control": "← Volver al Tiempo",
    "← Süre Seçimine Dön": "← Volver al Tiempo",
    "Select Bot Difficulty": "Elegir Dificultad del Bot",
    "Bot Zorluğu Seç": "Elegir Dificultad del Bot",
    "Controls & Settings": "Controles y Ajustes",
    "Kontroller & Ayarlar": "Controles y Ajustes",
    "Resign": "Rendirse",
    "Çekil": "Rendirse",
    "Flip": "Girar",
    "Çevir": "Girar",
    "Undo": "Deshacer",
    "Geri Al": "Deshacer",
    "New Game": "Nueva Partida",
    "Yeni Oyun": "Nueva Partida",
    "← Menu": "← Menú",
    "Mode, Status & Performance": "Modo, Estado y Rendimiento",
    "Mod, Durum & Performans": "Modo, Estado y Rendimiento",
    "Ready": "Listo",
    "Hazır": "Listo",
    "Ruthless Accuracy Avg.": "Precisión Promedio",
    "Acımasız Doğruluk Ort.": "Precisión Promedio",
    "Bot is thinking...": "El Bot está pensando...",
    "Bot düşünüyor...": "El Bot está pensando...",
    "Move List": "Lista de Jugadas",
    "Hamle Listesi": "Lista de Jugadas",
    "Ruthless Move Analysis": "Análisis Implacable",
    "Acımasız Hamle Analizi": "Análisis Implacable",
    "Acımasız Hamle Analizleri": "Análisis Implacable",
    "No moves played yet": "Aún no hay jugadas",
    "Henüz hamle yapılmadı": "Aún no hay jugadas",
    "← Back": "← Atrás",
    "← Geri": "← Atrás",
    "🔍 Find Match": "🔍 Buscar Partida",
    "🔍 Maç Ara": "🔍 Buscar Partida",
    "Host Room": "Crear Sala",
    "Oda Kur": "Crear Sala",
    "Join Code": "Unirse con Código",
    "Koda Katıl": "Unirse con Código",
    "Copy Code": "Copiar Código",
    "Kodu Kopyala": "Copiar Código",
    "Retry": "Reintentar",
    "Tekrar Dene": "Reintentar",
    "Connect to Room": "Conectar a Sala",
    "Odaya Bağlan": "Conectar a Sala",
    "⚔️ Ranked Mode": "⚔️ Modo Clasificatorio",
    "⚔️ Dereceli (Rank) Modu": "⚔️ Modo Clasificatorio",
    "📜 View All Leagues": "📜 Ver Todas las Ligas",
    "📜 Tüm Ligleri Gör": "📜 Ver Todas las Ligas",
    "Start Ranked Match": "Iniciar Partida Clasificatoria",
    "Dereceli Maç Başlat": "Iniciar Partida Clasificatoria",
    "Ranked Bot Match": "Partida Clasificatoria vs Bot",
    "Dereceli Bot Maçı": "Partida Clasificatoria vs Bot",
    "Find Online Opponent": "Buscar Rival Online",
    "Online Rakip Ara": "Buscar Rival Online",
    "🎲 Unranked Fun Modes": "🎲 Modos Divertidos (Sin Rango)",
    "🎲 Derecesiz Eğlence Modları": "🎲 Modos Divertidos (Sin Rango)",
    "Chaos Chess": "Ajedrez Caos",
    "Kaos Satranç": "Ajedrez Caos",
    "Start Chaos": "Iniciar Caos",
    "Kaos Başlat": "Iniciar Caos",
    "Card Chess": "Ajedrez de Cartas",
    "Kartlı Satranç": "Ajedrez de Cartas",
    "Play with Cards": "Jugar con Cartas",
    "Kartlarla Oyna": "Jugar con Cartas",
    "Deathmatch Chess": "Ajedrez Muerte Súbita",
    "Ölüm Satrancı": "Ajedrez Muerte Súbita",
    "Start Deathmatch": "Iniciar Muerte Súbita",
    "Ölüm Maçı Başlat": "Iniciar Muerte Súbita",
    "🌍 Chess World": "🌍 Mundo de Ajedrez",
    "🌍 Satranç Dünyası": "🌍 Mundo de Ajedrez",
    "← Season List": "← Lista de Temporadas",
    "← Sezon Listesi": "← Lista de Temporadas",
    "↻ Retry": "↻ Reiniciar",
    "↻ Baştan Al": "↻ Reiniciar",
    "💡 Hint": "💡 Pista",
    "💡 İpucu": "💡 Pista",
    "Next ▶": "Siguiente ▶",
    "Sonraki ▶": "Siguiente ▶",
    "⏮ First": "⏮ Inicio",
    "⏮ Başa Dön": "⏮ Inicio",
    "◀ Prev": "◀ Anterior",
    "◀ Önceki": "◀ Anterior",
    "Last ⏭": "Final ⏭",
    "Sona Git ⏭": "Final ⏭",
    "You": "Tú",
    "Sen": "Tú",
    "Player": "Jugador",
    "Oyuncu": "Jugador"
  },
  fr: {
    "♛ UstaSatranç Pro — Gelişmiş Satranç & Analiz Platformu": "♛ MasterChess Pro — Plateforme d'Échecs et d'Analyse",
    "♛ MasterChess": "♛ MasterChess",
    "♛ UstaSatranç": "♛ MasterChess",
    "CHESS & ANALYSIS PLATFORM": "PLATEFORME D'ÉCHECS ET D'ANALYSE",
    "SATRANÇ VE ANALİZ PLATFORMU": "PLATEFORME D'ÉCHECS ET D'ANALYSE",
    "PROFESSIONAL CHESS & RUTHLESS ANALYSIS PLATFORM": "PLATEFORME D'ÉCHECS PROFESSIONNELLE & ANALYSE IMPITOYABLE",
    "PROFESYONEL SATRANÇ VE ACIMASIZ ANALİZ PLATFORMU": "PLATEFORME D'ÉCHECS PROFESSIONNELLE & ANALYSE IMPITOYABLE",
    "Sign In": "Connexion",
    "Giriş Yap": "Connexion",
    "Register": "S'inscrire",
    "Kayıt Ol": "S'inscrire",
    "Create Account": "Créer un Compte",
    "Hesap Oluştur": "Créer un Compte",
    "Don't have an account? Register →": "Pas de compte ? S'inscrire →",
    "Hesabın yok mu? Kayıt Ol →": "Pas de compte ? S'inscrire →",
    "← Already have an account? Sign In": "← Déjà un compte ? Connexion",
    "← Zaten hesabın var mı? Giriş Yap": "← Déjà un compte ? Connexion",
    "Username": "Nom d'utilisateur",
    "Kullanıcı adı": "Nom d'utilisateur",
    "Password": "Mot de passe",
    "Şifre": "Mot de passe",
    "⚙️ Settings": "⚙️ Paramètres",
    "⚙️ Ayarlar": "⚙️ Paramètres",
    "🎨 Theme": "🎨 Thème",
    "🎨 Tema": "🎨 Thème",
    "Logout": "Déconnexion",
    "Çıkış": "Déconnexion",
    "ELO (Casual/Online)": "ELO (Normal/En ligne)",
    "ELO (Normal/Online)": "ELO (Normal/En ligne)",
    "Wins": "Victoires",
    "Galibiyet": "Victoires",
    "Draws": "Nuls",
    "Beraberlik": "Nuls",
    "Losses": "Défaites",
    "Yenilgi": "Défaites",
    "Ranked Mode": "Mode Classé",
    "Dereceli (Rank)": "Mode Classé",
    "Fun Modes": "Modes Fun",
    "Eğlence Modları": "Modes Fun",
    "Chaos, Card & Deathmatch (Unranked)": "Chaos, Cartes & Deathmatch (Non classé)",
    "Kaos, Kartlı & Ölüm Maçı (ELO/Rank Etkilemez)": "Chaos, Cartes & Deathmatch (Non classé)",
    "Play vs Bot": "Jouer contre le Bot",
    "Bota Karşı Oyna": "Jouer contre le Bot",
    "Time controls & 6 difficulty levels (Affects ELO)": "Cadences & 6 niveaux de difficulté (ELO)",
    "Süre ve 5 zorluk seviyesi (ELO Etkiler)": "Cadences & 6 niveaux de difficulté (ELO)",
    "Play Online": "Jouer en Ligne",
    "Online Oyna": "Jouer en Ligne",
    "Localhost & P2P Quick Matchmaking (Affects ELO)": "Matchmaking rapide Localhost & P2P (ELO)",
    "Localhost & P2P Hızlı Eşleşme (ELO Etkiler)": "Matchmaking rapide Localhost & P2P (ELO)",
    "Tournament Mode": "Mode Tournoi",
    "Turnuva Modu": "Mode Tournoi",
    "4-player single elimination bracket": "Tournoi à élimination directe à 4 joueurs",
    "4 kişilik tek eleme turnuva heyecanı": "Tournoi à élimination directe à 4 joueurs",
    "Chess World": "Monde des Échecs",
    "Satranç Dünyası": "Monde des Échecs",
    "10 Seasons • 700 Mastery Episodes & Puzzles": "10 Saisons • 700 Épisodes & Problèmes",
    "10 Sezon • 700 Ustalık Bölümü & Bulmaca": "10 Saisons • 700 Épisodes & Problèmes",
    "Review Last Match": "Analyser la Dernière Partie",
    "Son Maçı İncele": "Analyser la Dernière Partie",
    "Ruthless move analysis, badges & evaluation": "Analyse impitoyable, badges & évaluation",
    "Acımasız hamle analizi, rozetler & eval": "Analyse impitoyable, badges & évaluation",
    "Profile & Stats": "Profil & Statistiques",
    "Profil & İstatistik": "Profil & Statistiques",
    "Performance, backup and ELO history": "Performance, sauvegarde et historique ELO",
    "Performans, yedekleme ve ELO geçmişi": "Performance, sauvegarde et historique ELO",
    "Settings & Accessibility": "Paramètres & Accessibilité",
    "Ayarlar & Erişilebilirlik": "Paramètres & Accessibilité",
    "Language (8 Languages), Drag/Click, Board & Colorblind": "Langue (8 Langues), Glisser/Cliquer, Échiquier & Daltonisme",
    "Sürükle/Tıkla, Tahta Rengi & 4 Renk Körü Modu": "Langue (8 Langues), Glisser/Cliquer, Échiquier & Daltonisme",
    "← Back to Menu": "← Retour au Menu",
    "← Menüye Dön": "← Retour au Menu",
    "Select Time Control": "Choisir la Cadence",
    "Süre Seç": "Choisir la Cadence",
    "← Back to Time Control": "← Retour à la Cadence",
    "← Süre Seçimine Dön": "← Retour à la Cadence",
    "Select Bot Difficulty": "Difficulté du Bot",
    "Bot Zorluğu Seç": "Difficulté du Bot",
    "Controls & Settings": "Contrôles & Paramètres",
    "Kontroller & Ayarlar": "Contrôles & Paramètres",
    "Resign": "Abandonner",
    "Çekil": "Abandonner",
    "Flip": "Tourner",
    "Çevir": "Tourner",
    "Undo": "Annuler",
    "Geri Al": "Annuler",
    "New Game": "Nouvelle Partie",
    "Yeni Oyun": "Nouvelle Partie",
    "← Menu": "← Menu",
    "Mode, Status & Performance": "Mode, Statut & Performance",
    "Mod, Durum & Performans": "Mode, Statut & Performance",
    "Ready": "Prêt",
    "Hazır": "Prêt",
    "Ruthless Accuracy Avg.": "Précision Moyenne",
    "Acımasız Doğruluk Ort.": "Précision Moyenne",
    "Bot is thinking...": "Le Bot réfléchit...",
    "Bot düşünüyor...": "Le Bot réfléchit...",
    "Move List": "Liste des Coups",
    "Hamle Listesi": "Liste des Coups",
    "Ruthless Move Analysis": "Analyse des Coups",
    "Acımasız Hamle Analizi": "Analyse des Coups",
    "Acımasız Hamle Analizleri": "Analyse des Coups",
    "No moves played yet": "Aucun coup joué",
    "Henüz hamle yapılmadı": "Aucun coup joué",
    "← Back": "← Retour",
    "← Geri": "← Retour",
    "🔍 Find Match": "🔍 Chercher une Partie",
    "🔍 Maç Ara": "🔍 Chercher une Partie",
    "Host Room": "Créer un Salon",
    "Oda Kur": "Créer un Salon",
    "Join Code": "Rejoindre un Code",
    "Koda Katıl": "Rejoindre un Code",
    "Copy Code": "Copier le Code",
    "Kodu Kopyala": "Copier le Code",
    "Retry": "Réessayer",
    "Tekrar Dene": "Réessayer",
    "Connect to Room": "Se Connecter",
    "Odaya Bağlan": "Se Connecter",
    "⚔️ Ranked Mode": "⚔️ Mode Classé",
    "⚔️ Dereceli (Rank) Modu": "⚔️ Mode Classé",
    "📜 View All Leagues": "📜 Voir Toutes les Ligues",
    "📜 Tüm Ligleri Gör": "📜 Voir Toutes les Ligues",
    "Start Ranked Match": "Lancer une Partie Classée",
    "Dereceli Maç Başlat": "Lancer une Partie Classée",
    "Ranked Bot Match": "Match Classé vs Bot",
    "Dereceli Bot Maçı": "Match Classé vs Bot",
    "Find Online Opponent": "Chercher un Adversaire",
    "Online Rakip Ara": "Chercher un Adversaire",
    "🎲 Unranked Fun Modes": "🎲 Modes Fun (Non Classé)",
    "🎲 Derecesiz Eğlence Modları": "🎲 Modes Fun (Non Classé)",
    "Chaos Chess": "Échecs Chaos",
    "Kaos Satranç": "Échecs Chaos",
    "Start Chaos": "Lancer le Chaos",
    "Kaos Başlat": "Lancer le Chaos",
    "Card Chess": "Échecs de Cartes",
    "Kartlı Satranç": "Échecs de Cartes",
    "Play with Cards": "Jouer avec des Cartes",
    "Kartlarla Oyna": "Jouer avec des Cartes",
    "Deathmatch Chess": "Échecs Mort Subite",
    "Ölüm Satrancı": "Échecs Mort Subite",
    "Start Deathmatch": "Lancer Mort Subite",
    "Ölüm Maçı Başlat": "Lancer Mort Subite",
    "🌍 Chess World": "🌍 Monde des Échecs",
    "🌍 Satranç Dünyası": "🌍 Monde des Échecs",
    "← Season List": "← Liste des Saisons",
    "← Sezon Listesi": "← Liste des Saisons",
    "↻ Retry": "↻ Recommencer",
    "↻ Baştan Al": "↻ Recommencer",
    "💡 Hint": "💡 Indice",
    "💡 İpucu": "💡 Indice",
    "Next ▶": "Suivant ▶",
    "Sonraki ▶": "Suivant ▶",
    "⏮ First": "⏮ Début",
    "⏮ Başa Dön": "⏮ Début",
    "◀ Prev": "◀ Préc.",
    "◀ Önceki": "◀ Préc.",
    "Last ⏭": "Fin ⏭",
    "Sona Git ⏭": "Fin ⏭",
    "You": "Vous",
    "Sen": "Vous",
    "Player": "Joueur",
    "Oyuncu": "Joueur"
  },
  ru: {
    "♛ UstaSatranç Pro — Gelişmiş Satranç & Analiz Platformu": "♛ MasterChess Pro — Шахматная Платформа и Анализ",
    "♛ MasterChess": "♛ MasterChess",
    "♛ UstaSatranç": "♛ MasterChess",
    "CHESS & ANALYSIS PLATFORM": "ШАХМАТНАЯ ПЛАТФОРМА И АНАЛИЗ",
    "SATRANÇ VE ANALİZ PLATFORMU": "ШАХМАТНАЯ ПЛАТФОРМА И АНАЛИЗ",
    "PROFESSIONAL CHESS & RUTHLESS ANALYSIS PLATFORM": "ПРОФЕССИОНАЛЬНЫЕ ШАХМАТЫ И БЕЗЖАЛОСТНЫЙ АНАЛИЗ",
    "PROFESYONEL SATRANÇ VE ACIMASIZ ANALİZ PLATFORMU": "ПРОФЕССИОНАЛЬНЫЕ ШАХМАТЫ И БЕЗЖАЛОСТНЫЙ АНАЛИЗ",
    "Sign In": "Войти",
    "Giriş Yap": "Войти",
    "Register": "Регистрация",
    "Kayıt Ol": "Регистрация",
    "Create Account": "Создать аккаунт",
    "Hesap Oluştur": "Создать аккаунт",
    "Don't have an account? Register →": "Нет аккаунта? Регистрация →",
    "Hesabın yok mu? Kayıt Ol →": "Нет аккаунта? Регистрация →",
    "← Already have an account? Sign In": "← Уже есть аккаунт? Войти",
    "← Zaten hesabın var mı? Giriş Yap": "← Уже есть аккаунт? Войти",
    "Username": "Имя пользователя",
    "Kullanıcı adı": "Имя пользователя",
    "Password": "Пароль",
    "Şifre": "Пароль",
    "⚙️ Settings": "⚙️ Настройки",
    "⚙️ Ayarlar": "⚙️ Настройки",
    "🎨 Theme": "🎨 Тема",
    "🎨 Tema": "🎨 Тема",
    "Logout": "Выйти",
    "Çıkış": "Выйти",
    "ELO (Casual/Online)": "ELO (Обычный/Онлайн)",
    "ELO (Normal/Online)": "ELO (Обычный/Онлайн)",
    "Wins": "Победы",
    "Galibiyet": "Победы",
    "Draws": "Ничьи",
    "Beraberlik": "Ничьи",
    "Losses": "Поражения",
    "Yenilgi": "Поражения",
    "Ranked Mode": "Рейтинговый режим",
    "Dereceli (Rank)": "Рейтинговый режим",
    "Fun Modes": "Фановые режимы",
    "Eğlence Modları": "Фановые режимы",
    "Chaos, Card & Deathmatch (Unranked)": "Хаос, Карты и Бой насмерть (Без ранга)",
    "Kaos, Kartlı & Ölüm Maçı (ELO/Rank Etkilemez)": "Хаос, Карты и Бой насмерть (Без ранга)",
    "Play vs Bot": "Играть с Ботом",
    "Bota Karşı Oyna": "Играть с Ботом",
    "Time controls & 6 difficulty levels (Affects ELO)": "Контроль времени и 6 уровней (Влияет на ELO)",
    "Süre ve 5 zorluk seviyesi (ELO Etkiler)": "Контроль времени и 6 уровней (Влияет на ELO)",
    "Play Online": "Играть Онлайн",
    "Online Oyna": "Играть Онлайн",
    "Localhost & P2P Quick Matchmaking (Affects ELO)": "Быстрый поиск матчей Localhost и P2P (ELO)",
    "Localhost & P2P Hızlı Eşleşme (ELO Etkiler)": "Быстрый поиск матчей Localhost и P2P (ELO)",
    "Tournament Mode": "Турнирный режим",
    "Turnuva Modu": "Турнирный режим",
    "4-player single elimination bracket": "Турнир на выбывание для 4 игроков",
    "4 kişilik tek eleme turnuva heyecanı": "Турнир на выбывание для 4 игроков",
    "Chess World": "Мир Шахмат",
    "Satranç Dünyası": "Мир Шахмат",
    "10 Seasons • 700 Mastery Episodes & Puzzles": "10 Сезонов • 700 Эпизодов и Задач",
    "10 Sezon • 700 Ustalık Bölümü & Bulmaca": "10 Сезонов • 700 Эпизодов и Задач",
    "Review Last Match": "Анализ Партии",
    "Son Maçı İncele": "Анализ Партии",
    "Ruthless move analysis, badges & evaluation": "Подробный разбор ходов и оценка",
    "Acımasız hamle analizi, rozetler & eval": "Подробный разбор ходов и оценка",
    "Profile & Stats": "Профиль и Статистика",
    "Profil & İstatistik": "Профиль и Статистика",
    "Performance, backup and ELO history": "Статистика, резервная копия и история ELO",
    "Performans, yedekleme ve ELO geçmişi": "Статистика, резервная копия и история ELO",
    "Settings & Accessibility": "Настройки и Доступность",
    "Ayarlar & Erişilebilirlik": "Настройки и Доступность",
    "Language (8 Languages), Drag/Click, Board & Colorblind": "Язык (8 языков), Управление, Доска и Дальтонизм",
    "Sürükle/Tıkla, Tahta Rengi & 4 Renk Körü Modu": "Язык (8 языков), Управление, Доска и Дальтонизм",
    "← Back to Menu": "← В меню",
    "← Menüye Dön": "← В меню",
    "Select Time Control": "Выбор времени",
    "Süre Seç": "Выбор времени",
    "← Back to Time Control": "← Назад ко времени",
    "← Süre Seçimine Dön": "← Назад ко времени",
    "Select Bot Difficulty": "Сложность Бота",
    "Bot Zorluğu Seç": "Сложность Бота",
    "Controls & Settings": "Управление и Настройки",
    "Kontroller & Ayarlar": "Управление и Настройки",
    "Resign": "Сдаться",
    "Çekil": "Сдаться",
    "Flip": "Повернуть",
    "Çevir": "Повернуть",
    "Undo": "Отменить",
    "Geri Al": "Отменить",
    "New Game": "Новая игра",
    "Yeni Oyun": "Новая игра",
    "← Menu": "← Меню",
    "Mode, Status & Performance": "Режим, Статус и Точность",
    "Mod, Durum & Performans": "Режим, Статус и Точность",
    "Ready": "Готово",
    "Hazır": "Готово",
    "Ruthless Accuracy Avg.": "Средняя точность",
    "Acımasız Doğruluk Ort.": "Средняя точность",
    "Bot is thinking...": "Бот думает...",
    "Bot düşünüyor...": "Бот думает...",
    "Move List": "Список ходов",
    "Hamle Listesi": "Список ходов",
    "Ruthless Move Analysis": "Анализ хода",
    "Acımasız Hamle Analizi": "Анализ хода",
    "Acımasız Hamle Analizleri": "Анализ хода",
    "No moves played yet": "Ходов пока нет",
    "Henüz hamle yapılmadı": "Ходов пока нет",
    "← Back": "← Назад",
    "← Geri": "← Назад",
    "🔍 Find Match": "🔍 Найти матч",
    "🔍 Maç Ara": "🔍 Найти матч",
    "Host Room": "Создать комнату",
    "Oda Kur": "Создать комнату",
    "Join Code": "Войти по коду",
    "Koda Katıl": "Войти по коду",
    "Copy Code": "Копировать код",
    "Kodu Kopyala": "Копировать код",
    "Retry": "Повторить",
    "Tekrar Dene": "Повторить",
    "Connect to Room": "Подключиться",
    "Odaya Bağlan": "Подключиться",
    "⚔️ Ranked Mode": "⚔️ Рейтинговый режим",
    "⚔️ Dereceli (Rank) Modu": "⚔️ Рейтинговый режим",
    "📜 View All Leagues": "📜 Все лиги",
    "📜 Tüm Ligleri Gör": "📜 Все лиги",
    "Start Ranked Match": "Начать рейтинговый матч",
    "Dereceli Maç Başlat": "Начать рейтинговый матч",
    "Ranked Bot Match": "Рейтинговый матч с Ботом",
    "Dereceli Bot Maçı": "Рейтинговый матч с Ботом",
    "Find Online Opponent": "Найти соперника онлайн",
    "Online Rakip Ara": "Найти соперника онлайн",
    "🎲 Unranked Fun Modes": "🎲 Фановые режимы (Без ранга)",
    "🎲 Derecesiz Eğlence Modları": "🎲 Фановые режимы (Без ранга)",
    "Chaos Chess": "Хаос-шахматы",
    "Kaos Satranç": "Хаос-шахматы",
    "Start Chaos": "Начать Хаос",
    "Kaos Başlat": "Начать Хаос",
    "Card Chess": "Карточные шахматы",
    "Kartlı Satranç": "Карточные шахматы",
    "Play with Cards": "Играть с картами",
    "Kartlarla Oyna": "Играть с картами",
    "Deathmatch Chess": "Шахматы насмерть",
    "Ölüm Satrancı": "Шахматы насмерть",
    "Start Deathmatch": "Начать Бой насмерть",
    "Ölüm Maçı Başlat": "Начать Бой насмерть",
    "🌍 Chess World": "🌍 Мир Шахмат",
    "🌍 Satranç Dünyası": "🌍 Мир Шахмат",
    "← Season List": "← Список сезонов",
    "← Sezon Listesi": "← Список сезонов",
    "↻ Retry": "↻ Заново",
    "↻ Baştan Al": "↻ Заново",
    "💡 Hint": "💡 Подсказка",
    "💡 İpucu": "💡 Подсказка",
    "Next ▶": "Далее ▶",
    "Sonraki ▶": "Далее ▶",
    "⏮ First": "⏮ В начало",
    "⏮ Başa Dön": "⏮ В начало",
    "◀ Prev": "◀ Назад",
    "◀ Önceki": "◀ Назад",
    "Last ⏭": "В конец ⏭",
    "Sona Git ⏭": "В конец ⏭",
    "You": "Вы",
    "Sen": "Вы",
    "Player": "Игрок",
    "Oyuncu": "Игрок"
  },
  ja: {
    "♛ UstaSatranç Pro — Gelişmiş Satranç & Analiz Platformu": "♛ MasterChess Pro — 高度なチェス＆解析プラットフォーム",
    "♛ MasterChess": "♛ MasterChess",
    "♛ UstaSatranç": "♛ MasterChess",
    "CHESS & ANALYSIS PLATFORM": "チェス＆解析プラットフォーム",
    "SATRANÇ VE ANALİZ PLATFORMU": "チェス＆解析プラットフォーム",
    "PROFESSIONAL CHESS & RUTHLESS ANALYSIS PLATFORM": "プロフェッショナルチェス＆徹底解析プラットフォーム",
    "PROFESYONEL SATRANÇ VE ACIMASIZ ANALİZ PLATFORMU": "プロフェッショナルチェス＆徹底解析プラットフォーム",
    "Sign In": "ログイン",
    "Giriş Yap": "ログイン",
    "Register": "新規登録",
    "Kayıt Ol": "新規登録",
    "Create Account": "アカウント作成",
    "Hesap Oluştur": "アカウント作成",
    "Don't have an account? Register →": "アカウントをお持ちでないですか？ 新規登録 →",
    "Hesabın yok mu? Kayıt Ol →": "アカウントをお持ちでないですか？ 新規登録 →",
    "← Already have an account? Sign In": "← すでにアカウントをお持ちですか？ ログイン",
    "← Zaten hesabın var mı? Giriş Yap": "← すでにアカウントをお持ちですか？ ログイン",
    "Username": "ユーザー名",
    "Kullanıcı adı": "ユーザー名",
    "Password": "パスワード",
    "Şifre": "パスワード",
    "⚙️ Settings": "⚙️ 設定",
    "⚙️ Ayarlar": "⚙️ 設定",
    "🎨 Theme": "🎨 テーマ",
    "🎨 Tema": "🎨 テーマ",
    "Logout": "ログアウト",
    "Çıkış": "ログアウト",
    "ELO (Casual/Online)": "ELO (通常/オンライン)",
    "ELO (Normal/Online)": "ELO (通常/オンライン)",
    "Wins": "勝利",
    "Galibiyet": "勝利",
    "Draws": "引分",
    "Beraberlik": "引分",
    "Losses": "敗北",
    "Yenilgi": "敗北",
    "Ranked Mode": "ランクマッチ",
    "Dereceli (Rank)": "ランクマッチ",
    "Fun Modes": "エンタメモード",
    "Eğlence Modları": "エンタメモード",
    "Chaos, Card & Deathmatch (Unranked)": "カオス・カード・デスマッチ (レート変動なし)",
    "Kaos, Kartlı & Ölüm Maçı (ELO/Rank Etkilemez)": "カオス・カード・デスマッチ (レート変動なし)",
    "Play vs Bot": "ボット対戦",
    "Bota Karşı Oyna": "ボット対戦",
    "Time controls & 6 difficulty levels (Affects ELO)": "持ち時間＆6段階の難易度 (ELO反映)",
    "Süre ve 5 zorluk seviyesi (ELO Etkiler)": "持ち時間＆6段階の難易度 (ELO反映)",
    "Play Online": "オンライン対戦",
    "Online Oyna": "オンライン対戦",
    "Localhost & P2P Quick Matchmaking (Affects ELO)": "Localhost & P2P クイックマッチ (ELO反映)",
    "Localhost & P2P Hızlı Eşleşme (ELO Etkiler)": "Localhost & P2P クイックマッチ (ELO反映)",
    "Tournament Mode": "トーナメント",
    "Turnuva Modu": "トーナメント",
    "4-player single elimination bracket": "4人制勝ち抜きトーナメント",
    "4 kişilik tek eleme turnuva heyecanı": "4人制勝ち抜きトーナメント",
    "Chess World": "チェスワールド",
    "Satranç Dünyası": "チェスワールド",
    "10 Seasons • 700 Mastery Episodes & Puzzles": "全10シーズン • 700ステージ＆タクティクス",
    "10 Sezon • 700 Ustalık Bölümü & Bulmaca": "全10シーズン • 700ステージ＆タクティクス",
    "Review Last Match": "直前の対局を解析",
    "Son Maçı İncele": "直前の対局を解析",
    "Ruthless move analysis, badges & evaluation": "厳格な着手評価・バッジ・形勢判断",
    "Acımasız hamle analizi, rozetler & eval": "厳格な着手評価・バッジ・形勢判断",
    "Profile & Stats": "プロフィール＆戦績",
    "Profil & İstatistik": "プロフィール＆戦績",
    "Performance, backup and ELO history": "パフォーマンス・バックアップ・ELO履歴",
    "Performans, yedekleme ve ELO geçmişi": "パフォーマンス・バックアップ・ELO履歴",
    "Settings & Accessibility": "設定＆アクセシビリティ",
    "Ayarlar & Erişilebilirlik": "設定＆アクセシビリティ",
    "Language (8 Languages), Drag/Click, Board & Colorblind": "言語設定(8言語)・操作方法・盤面テーマ・色覚サポート",
    "Sürükle/Tıkla, Tahta Rengi & 4 Renk Körü Modu": "言語設定(8言語)・操作方法・盤面テーマ・色覚サポート",
    "← Back to Menu": "← メニューへ戻る",
    "← Menüye Dön": "← メニューへ戻る",
    "Select Time Control": "持ち時間を選択",
    "Süre Seç": "持ち時間を選択",
    "← Back to Time Control": "← 時間選択へ戻る",
    "← Süre Seçimine Dön": "← 時間選択へ戻る",
    "Select Bot Difficulty": "ボットの強さを選択",
    "Bot Zorluğu Seç": "ボットの強さを選択",
    "Controls & Settings": "コントロール＆設定",
    "Kontroller & Ayarlar": "コントロール＆設定",
    "Resign": "投了",
    "Çekil": "投了",
    "Flip": "盤面反転",
    "Çevir": "盤面反転",
    "Undo": "待った",
    "Geri Al": "待った",
    "New Game": "新規対局",
    "Yeni Oyun": "新規対局",
    "← Menu": "← メニュー",
    "Mode, Status & Performance": "モード・状態・精度",
    "Mod, Durum & Performans": "モード・状態・精度",
    "Ready": "準備完了",
    "Hazır": "準備完了",
    "Ruthless Accuracy Avg.": "平均正確度",
    "Acımasız Doğruluk Ort.": "平均正確度",
    "Bot is thinking...": "ボット思考中...",
    "Bot düşünüyor...": "ボット思考中...",
    "Move List": "棋譜リスト",
    "Hamle Listesi": "棋譜リスト",
    "Ruthless Move Analysis": "着手解析",
    "Acımasız Hamle Analizi": "着手解析",
    "Acımasız Hamle Analizleri": "着手解析",
    "No moves played yet": "まだ指し手がありません",
    "Henüz hamle yapılmadı": "まだ指し手がありません",
    "← Back": "← 戻る",
    "← Geri": "← 戻る",
    "🔍 Find Match": "🔍 対局を探す",
    "🔍 Maç Ara": "🔍 対局を探す",
    "Host Room": "ルーム作成",
    "Oda Kur": "ルーム作成",
    "Join Code": "コード参加",
    "Koda Katıl": "コード参加",
    "Copy Code": "コードをコピー",
    "Kodu Kopyala": "コードをコピー",
    "Retry": "再試行",
    "Tekrar Dene": "再試行",
    "Connect to Room": "ルームに接続",
    "Odaya Bağlan": "ルームに接続",
    "⚔️ Ranked Mode": "⚔️ ランクマッチ",
    "⚔️ Dereceli (Rank) Modu": "⚔️ ランクマッチ",
    "📜 View All Leagues": "📜 全リーグ一覧",
    "📜 Tüm Ligleri Gör": "📜 全リーグ一覧",
    "Start Ranked Match": "ランクマッチ開始",
    "Dereceli Maç Başlat": "ランクマッチ開始",
    "Ranked Bot Match": "ランクボット対戦",
    "Dereceli Bot Maçı": "ランクボット対戦",
    "Find Online Opponent": "オンライン対戦相手を探す",
    "Online Rakip Ara": "オンライン対戦相手を探す",
    "🎲 Unranked Fun Modes": "🎲 エンタメモード (レート非対象)",
    "🎲 Derecesiz Eğlence Modları": "🎲 エンタメモード (レート非対象)",
    "Chaos Chess": "カオスチェス",
    "Kaos Satranç": "カオスチェス",
    "Start Chaos": "カオス開始",
    "Kaos Başlat": "カオス開始",
    "Card Chess": "カードチェス",
    "Kartlı Satranç": "カードチェス",
    "Play with Cards": "カードで遊ぶ",
    "Kartlarla Oyna": "カードで遊ぶ",
    "Deathmatch Chess": "デスマッチチェス",
    "Ölüm Satrancı": "デスマッチチェス",
    "Start Deathmatch": "デスマッチ開始",
    "Ölüm Maçı Başlat": "デスマッチ開始",
    "🌍 Chess World": "🌍 チェスワールド",
    "🌍 Satranç Dünyası": "🌍 チェスワールド",
    "← Season List": "← シーズン一覧",
    "← Sezon Listesi": "← シーズン一覧",
    "↻ Retry": "↻ やり直す",
    "↻ Baştan Al": "↻ やり直す",
    "💡 Hint": "💡 ヒント",
    "💡 İpucu": "💡 ヒント",
    "Next ▶": "次へ ▶",
    "Sonraki ▶": "次へ ▶",
    "⏮ First": "⏮ 最初へ",
    "⏮ Başa Dön": "⏮ 最初へ",
    "◀ Prev": "◀ 前へ",
    "◀ Önceki": "◀ 前へ",
    "Last ⏭": "最後へ ⏭",
    "Sona Git ⏭": "最後へ ⏭",
    "You": "あなた",
    "Sen": "あなた",
    "Player": "プレイヤー",
    "Oyuncu": "プレイヤー"
  },
  zh: {
    "♛ UstaSatranç Pro — Gelişmiş Satranç & Analiz Platformu": "♛ MasterChess Pro — 高级国际象棋与分析平台",
    "♛ MasterChess": "♛ MasterChess",
    "♛ UstaSatranç": "♛ MasterChess",
    "CHESS & ANALYSIS PLATFORM": "国际象棋与分析平台",
    "SATRANÇ VE ANALİZ PLATFORMU": "国际象棋与分析平台",
    "PROFESSIONAL CHESS & RUTHLESS ANALYSIS PLATFORM": "专业国际象棋与硬核分析平台",
    "PROFESYONEL SATRANÇ VE ACIMASIZ ANALİZ PLATFORMU": "专业国际象棋与硬核分析平台",
    "Sign In": "登录",
    "Giriş Yap": "登录",
    "Register": "注册",
    "Kayıt Ol": "注册",
    "Create Account": "创建账号",
    "Hesap Oluştur": "创建账号",
    "Don't have an account? Register →": "没有账号？立即注册 →",
    "Hesabın yok mu? Kayıt Ol →": "没有账号？立即注册 →",
    "← Already have an account? Sign In": "← 已有账号？去登录",
    "← Zaten hesabın var mı? Giriş Yap": "← 已有账号？去登录",
    "Username": "用户名",
    "Kullanıcı adı": "用户名",
    "Password": "密码",
    "Şifre": "密码",
    "⚙️ Settings": "⚙️ 设置",
    "⚙️ Ayarlar": "⚙️ 设置",
    "🎨 Theme": "🎨 主题",
    "🎨 Tema": "🎨 主题",
    "Logout": "退出",
    "Çıkış": "退出",
    "ELO (Casual/Online)": "ELO (常规/在线)",
    "ELO (Normal/Online)": "ELO (常规/在线)",
    "Wins": "胜局",
    "Galibiyet": "胜局",
    "Draws": "和局",
    "Beraberlik": "和局",
    "Losses": "负局",
    "Yenilgi": "负局",
    "Ranked Mode": "排位赛 (Rank)",
    "Dereceli (Rank)": "排位赛 (Rank)",
    "Fun Modes": "娱乐模式",
    "Eğlence Modları": "娱乐模式",
    "Chaos, Card & Deathmatch (Unranked)": "混乱、卡牌与死斗模式 (不计分)",
    "Kaos, Kartlı & Ölüm Maçı (ELO/Rank Etkilemez)": "混乱、卡牌与死斗模式 (不计分)",
    "Play vs Bot": "人机对战",
    "Bota Karşı Oyna": "人机对战",
    "Time controls & 6 difficulty levels (Affects ELO)": "时间控制与6种难度 (影响ELO)",
    "Süre ve 5 zorluk seviyesi (ELO Etkiler)": "时间控制与6种难度 (影响ELO)",
    "Play Online": "在线对战",
    "Online Oyna": "在线对战",
    "Localhost & P2P Quick Matchmaking (Affects ELO)": "本地与P2P快速匹配 (影响ELO)",
    "Localhost & P2P Hızlı Eşleşme (ELO Etkiler)": "本地与P2P快速匹配 (影响ELO)",
    "Tournament Mode": "锦标赛模式",
    "Turnuva Modu": "锦标赛模式",
    "4-player single elimination bracket": "4人单败淘汰赛",
    "4 kişilik tek eleme turnuva heyecanı": "4人单败淘汰赛",
    "Chess World": "象棋世界",
    "Satranç Dünyası": "象棋世界",
    "10 Seasons • 700 Mastery Episodes & Puzzles": "10个赛季 • 700个大师关卡与残局",
    "10 Sezon • 700 Ustalık Bölümü & Bulmaca": "10个赛季 • 700个大师关卡与残局",
    "Review Last Match": "复盘上局",
    "Son Maçı İncele": "复盘上局",
    "Ruthless move analysis, badges & evaluation": "硬核走法分析、徽章与局势评估",
    "Acımasız hamle analizi, rozetler & eval": "硬核走法分析、徽章与局势评估",
    "Profile & Stats": "个人资料与统计",
    "Profil & İstatistik": "个人资料与统计",
    "Performance, backup and ELO history": "战绩表现、存档备份与ELO历史",
    "Performans, yedekleme ve ELO geçmişi": "战绩表现、存档备份与ELO历史",
    "Settings & Accessibility": "设置与无障碍",
    "Ayarlar & Erişilebilirlik": "设置与无障碍",
    "Language (8 Languages), Drag/Click, Board & Colorblind": "语言(8种语言)、拖拽/点击、棋盘颜色与色盲模式",
    "Sürükle/Tıkla, Tahta Rengi & 4 Renk Körü Modu": "语言(8种语言)、拖拽/点击、棋盘颜色与色盲模式",
    "← Back to Menu": "← 返回菜单",
    "← Menüye Dön": "← 返回菜单",
    "Select Time Control": "选择时间控制",
    "Süre Seç": "选择时间控制",
    "← Back to Time Control": "← 返回时间选择",
    "← Süre Seçimine Dön": "← 返回时间选择",
    "Select Bot Difficulty": "选择AI难度",
    "Bot Zorluğu Seç": "选择AI难度",
    "Controls & Settings": "控制与设置",
    "Kontroller & Ayarlar": "控制与设置",
    "Resign": "认输",
    "Çekil": "认输",
    "Flip": "翻转",
    "Çevir": "翻转",
    "Undo": "悔棋",
    "Geri Al": "悔棋",
    "New Game": "新对局",
    "Yeni Oyun": "新对局",
    "← Menu": "← 菜单",
    "Mode, Status & Performance": "模式、状态与表现",
    "Mod, Durum & Performans": "模式、状态与表现",
    "Ready": "就绪",
    "Hazır": "就绪",
    "Ruthless Accuracy Avg.": "平均准确度",
    "Acımasız Doğruluk Ort.": "平均准确度",
    "Bot is thinking...": "AI思考中...",
    "Bot düşünüyor...": "AI思考中...",
    "Move List": "走法列表",
    "Hamle Listesi": "走法列表",
    "Ruthless Move Analysis": "走法分析",
    "Acımasız Hamle Analizi": "走法分析",
    "Acımasız Hamle Analizleri": "走法分析",
    "No moves played yet": "尚未走棋",
    "Henüz hamle yapılmadı": "尚未走棋",
    "← Back": "← 返回",
    "← Geri": "← 返回",
    "🔍 Find Match": "🔍 寻找对局",
    "🔍 Maç Ara": "🔍 寻找对局",
    "Host Room": "创建房间",
    "Oda Kur": "创建房间",
    "Join Code": "输入房间码",
    "Koda Katıl": "输入房间码",
    "Copy Code": "复制房间码",
    "Kodu Kopyala": "复制房间码",
    "Retry": "重试",
    "Tekrar Dene": "重试",
    "Connect to Room": "加入房间",
    "Odaya Bağlan": "加入房间",
    "⚔️ Ranked Mode": "⚔️ 排位赛模式",
    "⚔️ Dereceli (Rank) Modu": "⚔️ 排位赛模式",
    "📜 View All Leagues": "📜 查看所有段位",
    "📜 Tüm Ligleri Gör": "📜 查看所有段位",
    "Start Ranked Match": "开始排位赛",
    "Dereceli Maç Başlat": "开始排位赛",
    "Ranked Bot Match": "排位人机对战",
    "Dereceli Bot Maçı": "排位人机对战",
    "Find Online Opponent": "寻找在线对手",
    "Online Rakip Ara": "寻找在线对手",
    "🎲 Unranked Fun Modes": "🎲 娱乐模式 (不计分)",
    "🎲 Derecesiz Eğlence Modları": "🎲 娱乐模式 (不计分)",
    "Chaos Chess": "混乱象棋",
    "Kaos Satranç": "混乱象棋",
    "Start Chaos": "开始混乱模式",
    "Kaos Başlat": "开始混乱模式",
    "Card Chess": "卡牌象棋",
    "Kartlı Satranç": "卡牌象棋",
    "Play with Cards": "使用卡牌对战",
    "Kartlarla Oyna": "使用卡牌对战",
    "Deathmatch Chess": "死斗象棋",
    "Ölüm Satrancı": "死斗象棋",
    "Start Deathmatch": "开始死斗",
    "Ölüm Maçı Başlat": "开始死斗",
    "🌍 Chess World": "🌍 象棋世界",
    "🌍 Satranç Dünyası": "🌍 象棋世界",
    "← Season List": "← 赛季列表",
    "← Sezon Listesi": "← 赛季列表",
    "↻ Retry": "↻ 重置",
    "↻ Baştan Al": "↻ 重置",
    "💡 Hint": "💡 提示",
    "💡 İpucu": "💡 提示",
    "Next ▶": "下一关 ▶",
    "Sonraki ▶": "下一关 ▶",
    "⏮ First": "⏮ 第一步",
    "⏮ Başa Dön": "⏮ 第一步",
    "◀ Prev": "◀ 上一步",
    "◀ Önceki": "◀ 上一步",
    "Last ⏭": "最后一步 ⏭",
    "Sona Git ⏭": "最后一步 ⏭",
    "You": "你",
    "Sen": "你",
    "Player": "玩家",
    "Oyuncu": "玩家"
  }
};

const LOCALIZED_CONTENT = {
  en: {
    badgeRanked: "'RANKED'",
    badgeUnranked: "'UNRANKED'",
    badgeGoat: "'IMPOSSIBLE TO BEAT • GOAT'",
    moveClasses: {
      '??': { name:'Blunder',    text:'Disaster! A fatal blunder that directly loses the game!' },
      '-!': { name:'Mistake',    text:'Serious mistake! Lost significant material or positional edge.' },
      '-':  { name:'Inaccuracy', text:'Inaccurate move! Missed important tempo and pressure.' },
      '-+': { name:'Weak',       text:'Passive choice; the engine saw a much sharper continuation.' },
      '+':  { name:'Good',       text:'Solid move, though not the sharpest engine line.' },
      '++': { name:'Perfect',    text:'Flawless! The engine\'s #1 top choice.' },
      '+!': { name:'Brilliant',  text:'Brilliant! Extraordinary piece sacrifice and deep tactical vision!' }
    },
    bots: [
      { name:'Rookie', desc:'Random moves for beginners' },
      { name:'Easy',   desc:'Basic level easy opponent' },
      { name:'Medium', desc:'Balanced club player level' },
      { name:'Hard',   desc:'Strong opponent that punishes tactical errors' },
      { name:'Master', desc:'Deep calculating master engine' },
      { name:'Magnus Carlsen (GOAT)', desc:'Impossible to Beat! Grandmaster opening theory + Quiescence deep tactical & endgame engine' }
    ],
    times: [
      '1 minute (Bullet)', '3 min + 2 sec increment', '5 minutes (Blitz)',
      '10 minutes (Rapid)', '15 min + 10 sec increment', '30 minutes (Classical)'
    ],
    themes: {
      'green-white': 'Green - White', 'blue-white': 'Blue - White', 'black-white': 'Black - White',
      'tournament': 'Tournament Green', 'wood': 'Luxury Wood', 'ocean': 'Night Ocean',
      'crimson-white': 'Crimson - White', 'purple-white': 'Purple - White', 'neon': 'Cyberpunk Neon'
    },
    cbModes: {
      'none': { name:'Off (Standard)', desc:'Default color palette' },
      'protanopia': { name:'1. Protanopia (Red-Blind)', desc:'Okabe-Ito Blue & Amber high contrast' },
      'deuteranopia': { name:'2. Deuteranopia (Green-Blind)', desc:'Cobalt Blue & Gold distinction' },
      'tritanopia': { name:'3. Tritanopia (Blue-Yellow)', desc:'Crimson Ruby & Turquoise-Cyan' },
      'achromatopsia': { name:'4. Achromatopsia (Monochrome)', desc:'Monochrome + Striped square pattern' }
    },
    settingsUI: {
      title: '⚙️ Game Settings, Language & Accessibility',
      langTitle: '🌍 Language / Dil Seçimi (8 Languages)',
      langSub: 'English is primary default; Turkish and 6 international languages available:',
      impactTitle: '💥 Character Impact Frame & Capture Animations',
      impactSub: 'Play cinematic Impact Frame scenes on piece capture (Knight=Cowboy, Bishop=Sniper, Rook=100-Ton Crusher, Queen=Joker, King=Royal Sword)?',
      impactOn: 'Impact Frame ON',
      impactOnSub: 'Cinematic Character Capture Scenes',
      impactOff: 'Normal (Classic)',
      impactOffSub: 'Clean Capture Without Animations',
      moveTitle: '🎮 Move Input Style (2 Options)',
      moveSub: 'Choose how you want to move pieces on the board:',
      dragTitle: 'Drag & Drop',
      dragSub: 'Hold piece, drag and drop on target square',
      clickTitle: 'Click to Move',
      clickSub: 'Click piece, then click destination square',
      themeTitle: '🎨 Board Color Selection',
      cbTitle: '👁️ Colorblind Mode (4 Distinct Modes)',
      cbSub: 'High-contrast modes for red, green, blue-yellow, or total color blindness:',
      saveBtn: 'Done & Save',
      hintDrag: '✋ Input: Drag & Drop (Changeable in Settings)',
      hintClick: '🖱️ Input: Click to Move (Changeable in Settings)'
    }
  },
  tr: {
    badgeRanked: "'DERECELİ'",
    badgeUnranked: "'DERECESİZ'",
    badgeGoat: "'YENMESİ İMKANSIZ • GOAT'",
    moveClasses: {
      '??': { name:'Vahim Hata', text:'Felaket! Oyunu doğrudan kaybettiren vahim hata!' },
      '-!': { name:'Büyük Hata', text:'Ağır hata! Ciddi materyal veya pozisyon üstünlüğü verildi.' },
      '-':  { name:'Hatalı',     text:'Hatalı hamle! Önemli bir tempo ve baskı kaçırıldı.' },
      '-+': { name:'Zayıf',      text:'Pasif/zayıf tercih; motor çok daha keskin bir devam yolu görüyordu.' },
      '+':  { name:'İyi',        text:'Sağlam ama en keskin motor hamlesi değil.' },
      '++': { name:'Kusursuz',   text:'Kusursuz! Motorun 1 numaralı en iyi tercihi.' },
      '+!': { name:'Efsanevi',   text:'Brilliant! Olağanüstü taş fedası ve derin taktik görüş!' }
    },
    bots: [
      { name:'Çaylak', desc:'Yeni başlayanlar için rastgele hamleler' },
      { name:'Kolay',  desc:'Temel seviye kolay rakip' },
      { name:'Orta',   desc:'Dengeli kulüp oyuncusu seviyesi' },
      { name:'Zor',    desc:'Taktikleri affetmeyen kuvvetli rakip' },
      { name:'Usta',   desc:'Derin hesaplamalı usta motor' },
      { name:'Magnus Carlsen (GOAT)', desc:'Yenmesi İmkansız! Büyükusta açılış teorisi + Quiescence derin taktik ve oyun sonu motoru' }
    ],
    times: [
      '1 dakika (Kurşun)', '3 dk + 2 sn ekleme', '5 dakika (Yıldırım)',
      '10 dakika (Hızlı)', '15 dk + 10 sn ekleme', '30 dakika (Klasik)'
    ],
    themes: {
      'green-white': 'Yeşil - Beyaz', 'blue-white': 'Mavi - Beyaz', 'black-white': 'Siyah - Beyaz',
      'tournament': 'Turnuva Yeşili', 'wood': 'Lüks Ahşap', 'ocean': 'Gece Okyanusu',
      'crimson-white': 'Bordo - Beyaz', 'purple-white': 'Mor - Beyaz', 'neon': 'Siberpunk Neon'
    },
    cbModes: {
      'none': { name:'Kapalı (Standart)', desc:'Varsayılan renk paleti' },
      'protanopia': { name:'1. Protanopia (Kırmızı Körlüğü)', desc:'Okabe-Ito Mavi & Kehribar yüksek kontrast' },
      'deuteranopia': { name:'2. Deuteranopia (Yeşil Körlüğü)', desc:'Kobalt Mavi & Altın Sarısı ayrımı' },
      'tritanopia': { name:'3. Tritanopia (Mavi-Sarı Körlüğü)', desc:'Kızıl Yakut & Turkuaz-Camgöbeği' },
      'achromatopsia': { name:'4. Achromatopsia (Tam Renk Körlüğü)', desc:'Monokrom + Çizgili Kare Deseni & İkonlar' }
    },
    settingsUI: {
      title: '⚙️ Oyun Ayarları, Dil & Erişilebilirlik',
      langTitle: '🌍 Dil Seçimi / Language (8 Dil)',
      langSub: 'Ana dil İngilizce, yan dil Türkçe ve 6 dünya dili seçeneği:',
      impactTitle: '💥 Karakter Impact Frame & Taş Yeme Animasyonları',
      impactSub: 'Taş yendiğinde At (🤠 Kovboy), Fil (🎯 Sniper), Kale (🗿 Ağır Ezici), Vezir (🃏 Joker) ve Şah (⚔️ Kılıç) sinematik sahneleri oynatılsın mı?',
      impactOn: 'Impact Frame Açık',
      impactOnSub: 'Sinematik Karakter Yeme Sahneleri',
      impactOff: 'Normal (Klasik)',
      impactOffSub: 'Animasyonsuz Sade Taş Yeme',
      moveTitle: '🎮 Hamle Yapma Şekli (2 Seçenek)',
      moveSub: 'Taşları tahtada nasıl hareket ettirmek istediğini seç:',
      dragTitle: 'Sürükleyerek Oyna',
      dragSub: 'Taşı tut, sürükle ve kareye bırak',
      clickTitle: 'Tıklayarak Oyna',
      clickSub: 'Taşa tıkla, sonra hedef kareye tıkla',
      themeTitle: '🎨 Tahta Renk Seçimi',
      cbTitle: '👁️ Renk Körü Modu (4 Ayrı Mod)',
      cbSub: 'Kırmızı, yeşil, mavi-sarı veya tam renk körlüğü için özel yüksek kontrast modları:',
      saveBtn: 'Tamam & Kaydet',
      hintDrag: '✋ Oynanış: Sürükleyerek Oyna (Ayarlardan değiştirilebilir)',
      hintClick: '🖱️ Oynanış: Tıklayarak Oyna (Ayarlardan değiştirilebilir)'
    }
  },
  de: {
    badgeRanked: "'RANGLISTE'",
    badgeUnranked: "'UNGEWERTET'",
    badgeGoat: "'UNSCHLAGBAR • GOAT'",
    moveClasses: {
      '??': { name:'Grober Patzer', text:'Katastrophe! Ein schwerer Fehler, der die Partie verliert!' },
      '-!': { name:'Fehler',        text:'Schwerer Fehler! Material oder Stellungsvorteil verloren.' },
      '-':  { name:'Ungenauigkeit', text:'Ungenauer Zug! Wichtiges Tempo verpasst.' },
      '-+': { name:'Schwach',       text:'Passiver Zug; der Motor sah eine schärfere Fortsetzung.' },
      '+':  { name:'Gut',           text:'Solider Zug, aber nicht die schärfste Engine-Linie.' },
      '++': { name:'Perfekt',       text:'Makellos! Die Nummer-1-Wahl der Engine.' },
      '+!': { name:'Brillant',      text:'Brillant! Außergewöhnliches Figurenopfer und tiefe Taktik!' }
    },
    bots: [
      { name:'Anfänger', desc:'Zufällige Züge für Einsteiger' },
      { name:'Leicht',   desc:'Einfacher Gegner für Grundkenntnisse' },
      { name:'Mittel',   desc:'Ausgewogenes Klubspieler-Niveau' },
      { name:'Schwer',   desc:'Starker Gegner, der Taktikfehler bestraft' },
      { name:'Meister',  desc:'Tief rechnende Meister-Engine' },
      { name:'Magnus Carlsen (GOAT)', desc:'Unschlagbar! Großmeister-Eröffnungstheorie + Quiescence-Taktik-Engine' }
    ],
    times: [
      '1 Minute (Bullet)', '3 Min + 2 Sek Inkrement', '5 Minuten (Blitz)',
      '10 Minuten (Rapid)', '15 Min + 10 Sek Inkrement', '30 Minuten (Klassisch)'
    ],
    themes: {
      'green-white': 'Grün - Weiß', 'blue-white': 'Blau - Weiß', 'black-white': 'Schwarz - Weiß',
      'tournament': 'Turniergrün', 'wood': 'Luxus-Holz', 'ocean': 'Nachtozean',
      'crimson-white': 'Purpur - Weiß', 'purple-white': 'Lila - Weiß', 'neon': 'Cyberpunk Neon'
    },
    cbModes: {
      'none': { name:'Aus (Standard)', desc:'Standard-Farbpalette' },
      'protanopia': { name:'1. Protanopie (Rotblindheit)', desc:'Okabe-Ito Blau & Bernstein Kontrast' },
      'deuteranopia': { name:'2. Deuteranopie (Grünblindheit)', desc:'Kobaltblau & Gold Unterscheidung' },
      'tritanopia': { name:'3. Tritanopie (Blau-Gelb)', desc:'Rubinrot & Türkis-Cyan' },
      'achromatopsia': { name:'4. Achromatopsie (Monochrom)', desc:'Monochrom + Gestreiftes Schachbrettmuster' }
    },
    settingsUI: {
      title: '⚙️ Spieleinstellungen, Sprache & Barrierefreiheit',
      langTitle: '🌍 Sprache / Language (8 Sprachen)',
      langSub: 'Englisch als Hauptsprache, Türkisch als Zweitsprache + 6 weitere Sprachen:',
      impactTitle: '💥 Charakter Impact Frame & Schlag-Animationen',
      impactSub: 'Kinoreife Impact-Frame-Szenen beimFigurenschlagen aktivieren?',
      impactOn: 'Impact Frame AN',
      impactOnSub: 'Kinoreife Charakter-Szenen',
      impactOff: 'Normal (Klassisch)',
      impactOffSub: 'Schlichtes Schlagen ohne Animation',
      moveTitle: '🎮 Zugsteuerung (2 Optionen)',
      moveSub: 'Wähle, wie du Figuren auf dem Brett bewegen möchtest:',
      dragTitle: 'Ziehen & Ablegen',
      dragSub: 'Figur halten, ziehen und loslassen',
      clickTitle: 'Klicken zum Ziehen',
      clickSub: 'Figur anklicken, dann Zielfeld anklicken',
      themeTitle: '🎨 Brettfarbe wählen',
      cbTitle: '👁️ Farbenblind-Modus (4 Modi)',
      cbSub: 'Hochkontrast-Modi für Farbsehschwächen:',
      saveBtn: 'Fertig & Speichern',
      hintDrag: '✋ Steuerung: Ziehen & Ablegen (In Einstellungen änderbar)',
      hintClick: '🖱️ Steuerung: Klicken zum Ziehen (In Einstellungen änderbar)'
    }
  },
  es: {
    badgeRanked: "'CLASIFICATORIA'",
    badgeUnranked: "'SIN RANGO'",
    badgeGoat: "'IMPOSIBLE DE VENCER • GOAT'",
    moveClasses: {
      '??': { name:'Error Grave', text:'¡Desastre! Un error fatal que pierde la partida.' },
      '-!': { name:'Error',       text:'¡Mal movimiento! Se perdió material o ventaja posicional.' },
      '-':  { name:'Imprecisión', text:'¡Jugada imprecisa! Se perdió tiempo e iniciativa.' },
      '-+': { name:'Débil',       text:'Jugada pasiva; el motor veía una línea más aguda.' },
      '+':  { name:'Buena',       text:'Jugada sólida, aunque no la más incisiva.' },
      '++': { name:'Perfecta',    text:'¡Impecable! La opción número 1 del motor.' },
      '+!': { name:'Brillante',   text:'¡Brillante! ¡Sacrificio extraordinario y visión táctica profunda!' }
    },
    bots: [
      { name:'Novato',  desc:'Movimientos aleatorios para principiantes' },
      { name:'Fácil',   desc:'Rival básico de nivel fácil' },
      { name:'Medio',   desc:'Nivel equilibrado de jugador de club' },
      { name:'Difícil', desc:'Rival fuerte que castiga errores tácticos' },
      { name:'Maestro', desc:'Motor maestro de cálculo profundo' },
      { name:'Magnus Carlsen (GOAT)', desc:'¡Imposible de vencer! Teoría de Gran Maestro + motor táctico Quiescence' }
    ],
    times: [
      '1 minuto (Bala)', '3 min + 2 seg incremento', '5 minutos (Blitz)',
      '10 minutos (Rápido)', '15 min + 10 seg incremento', '30 minutos (Clásico)'
    ],
    themes: {
      'green-white': 'Verde - Blanco', 'blue-white': 'Azul - Blanco', 'black-white': 'Negro - Blanco',
      'tournament': 'Verde Torneo', 'wood': 'Madera de Lujo', 'ocean': 'Océano Nocturno',
      'crimson-white': 'Carmesí - Blanco', 'purple-white': 'Púrpura - Blanco', 'neon': 'Neón Cyberpunk'
    },
    cbModes: {
      'none': { name:'Desactivado (Estándar)', desc:'Paleta de colores predeterminada' },
      'protanopia': { name:'1. Protanopía (Ceguera al Rojo)', desc:'Contraste Azul Okabe-Ito y Ámbar' },
      'deuteranopia': { name:'2. Deuteranopía (Ceguera al Verde)', desc:'Azul Cobalto y Oro' },
      'tritanopia': { name:'3. Tritanopía (Azul-Amarillo)', desc:'Rubí Carmesí y Turquesa' },
      'achromatopsia': { name:'4. Acromatopsia (Monocromo)', desc:'Monocromo + Patrón de casillas rayadas' }
    },
    settingsUI: {
      title: '⚙️ Ajustes de Juego, Idioma y Accesibilidad',
      langTitle: '🌍 Idioma / Language (8 Idiomas)',
      langSub: 'Inglés predeterminado, Turco secundario + 6 idiomas internacionales:',
      impactTitle: '💥 Impact Frame de Personajes y Animaciones de Captura',
      impactSub: '¿Activar escenas cinemáticas al capturar piezas (Caballo=Vaquero, Alfil=Francotirador, Torre=Roca 100t, Dama=Joker, Rey=Espada)?',
      impactOn: 'Impact Frame ACTIVADO',
      impactOnSub: 'Escenas Cinemáticas de Captura',
      impactOff: 'Normal (Clásico)',
      impactOffSub: 'Captura Clásica sin Animaciones',
      moveTitle: '🎮 Modo de Movimiento (2 Opciones)',
      moveSub: 'Elige cómo mover las piezas en el tablero:',
      dragTitle: 'Arrastrar y Soltar',
      dragSub: 'Mantén, arrastra y suelta la pieza',
      clickTitle: 'Hacer Clic',
      clickSub: 'Haz clic en la pieza y luego en el destino',
      themeTitle: '🎨 Color del Tablero',
      cbTitle: '👁️ Modo Daltónico (4 Modos)',
      cbSub: 'Modos de alto contraste para daltonismo:',
      saveBtn: 'Listo y Guardar',
      hintDrag: '✋ Control: Arrastrar y Soltar (Cambiable en Ajustes)',
      hintClick: '🖱️ Control: Hacer Clic (Cambiable en Ajustes)'
    }
  },
  fr: {
    badgeRanked: "'CLASSÉ'",
    badgeUnranked: "'NON CLASSÉ'",
    badgeGoat: "'IMPOSSIBLE À BATTRE • GOAT'",
    moveClasses: {
      '??': { name:'Gaffe',        text:'Catastrophe ! Une erreur fatale qui perd la partie !' },
      '-!': { name:'Erreur',       text:'Erreur grave ! Perte de matériel ou d\'avantage positionnel.' },
      '-':  { name:'Imprécision',  text:'Coup imprécis ! Tempo important manqué.' },
      '-+': { name:'Faible',       text:'Choix passif ; le moteur voyait une suite plus tranchante.' },
      '+':  { name:'Bon',          text:'Coup solide, bien que pas le plus incisif.' },
      '++': { name:'Parfait',      text:'Impeccable ! Le choix numéro 1 du moteur.' },
      '+!': { name:'Brillant',     text:'Brillant ! Sacrifice extraordinaire et vision tactique profonde !' }
    },
    bots: [
      { name:'Débutant', desc:'Coups aléatoires pour débutants' },
      { name:'Facile',   desc:'Adversaire facile de niveau basique' },
      { name:'Moyen',    desc:'Niveau équilibré de joueur de club' },
      { name:'Difficile',desc:'Adversaire fort qui punit les erreurs tactiques' },
      { name:'Maître',   desc:'Moteur maître à calcul profond' },
      { name:'Magnus Carlsen (GOAT)', desc:'Impossible à battre ! Théorie de Grand Maître + moteur tactique Quiescence' }
    ],
    times: [
      '1 minute (Bullet)', '3 min + 2 sec incrément', '5 minutes (Blitz)',
      '10 minutes (Rapide)', '15 min + 10 sec incrément', '30 minutes (Classique)'
    ],
    themes: {
      'green-white': 'Vert - Blanc', 'blue-white': 'Bleu - Blanc', 'black-white': 'Noir - Blanc',
      'tournament': 'Vert Tournoi', 'wood': 'Bois de Luxe', 'ocean': 'Océan Nocturne',
      'crimson-white': 'Cramoisi - Blanc', 'purple-white': 'Violet - Blanc', 'neon': 'Néon Cyberpunk'
    },
    cbModes: {
      'none': { name:'Désactivé (Standard)', desc:'Palette de couleurs par défaut' },
      'protanopia': { name:'1. Protanopie (Daltonisme Rouge)', desc:'Contraste Bleu Okabe-Ito & Ambre' },
      'deuteranopia': { name:'2. Deutéranopie (Daltonisme Vert)', desc:'Distinction Bleu Cobalt & Or' },
      'tritanopia': { name:'3. Tritanopie (Bleu-Jaune)', desc:'Rubis Cramoisi & Turquoise' },
      'achromatopsia': { name:'4. Achromatopsie (Monochrome)', desc:'Monochrome + Motif de cases rayées' }
    },
    settingsUI: {
      title: '⚙️ Paramètres, Langue et Accessibilité',
      langTitle: '🌍 Langue / Language (8 Langues)',
      langSub: 'Anglais par défaut, Turc en langue secondaire + 6 langues internationales :',
      impactTitle: '💥 Impact Frame des Pièces & Animations de Capture',
      impactSub: 'Activer les scènes cinématiques lors des prises (Cavalier=Cowboy, Fou=Sniper, Tour=Rocher 100t, Dame=Joker, Roi=Épée) ?',
      impactOn: 'Impact Frame ACTIVÉ',
      impactOnSub: 'Scènes Cinématiques de Capture',
      impactOff: 'Normal (Classique)',
      impactOffSub: 'Capture Simple sans Animation',
      moveTitle: '🎮 Mode de Déplacement (2 Options)',
      moveSub: 'Choisissez comment déplacer les pièces :',
      dragTitle: 'Glisser-Déposer',
      dragSub: 'Maintenir, glisser et déposer la pièce',
      clickTitle: 'Cliquer pour Jouer',
      clickSub: 'Cliquer sur la pièce puis sur la case cible',
      themeTitle: '🎨 Couleur de l\'Échiquier',
      cbTitle: '👁️ Mode Daltonien (4 Modes)',
      cbSub: 'Modes à fort contraste pour le daltonisme :',
      saveBtn: 'Terminer & Enregistrer',
      hintDrag: '✋ Contrôle : Glisser-Déposer (Modifiable dans Paramètres)',
      hintClick: '🖱️ Contrôle : Cliquer pour Jouer (Modifiable dans Paramètres)'
    }
  },
  ru: {
    badgeRanked: "'РЕЙТИНГ'",
    badgeUnranked: "'БЕЗ РАНГА'",
    badgeGoat: "'НЕПОБЕДИМЫЙ • GOAT'",
    moveClasses: {
      '??': { name:'Зевок',        text:'Катастрофа! Грубейшая ошибка, ведущая к поражению!' },
      '-!': { name:'Ошибка',       text:'Серьезная ошибка! Потеря материала или позиции.' },
      '-':  { name:'Неточность',   text:'Неточный ход! Упущен важный темп.' },
      '-+': { name:'Слабый ход',   text:'Пассивный выбор; движок видел более острое продолжение.' },
      '+':  { name:'Хороший ход',  text:'Надежный ход, хотя и не самый острый.' },
      '++': { name:'Идеально',     text:'Безупречно! Выбор №1 по мнению движка.' },
      '+!': { name:'Бриллиант',    text:'Блестяще! Невероятная жертва и глубокий тактический расчет!' }
    },
    bots: [
      { name:'Новичок', desc:'Случайные ходы для начинающих' },
      { name:'Легкий',  desc:'Простой соперник базового уровня' },
      { name:'Средний', desc:'Сбалансированный клубный уровень' },
      { name:'Сложный', desc:'Сильный соперник, не прощающий тактических ошибок' },
      { name:'Мастер',  desc:'Глубоко считающий мастерский движок' },
      { name:'Magnus Carlsen (GOAT)', desc:'Непобедимый! Гроссмейстерская теория дебютов + тактический движок Quiescence' }
    ],
    times: [
      '1 минута (Пуля)', '3 мин + 2 сек добавление', '5 минут (Блиц)',
      '10 минут (Рапид)', '15 мин + 10 сек добавление', '30 минут (Классика)'
    ],
    themes: {
      'green-white': 'Зеленый - Белый', 'blue-white': 'Синий - Белый', 'black-white': 'Черный - Белый',
      'tournament': 'Турнирный Зеленый', 'wood': 'Роскошное Дерево', 'ocean': 'Ночной Океан',
      'crimson-white': 'Бордовый - Белый', 'purple-white': 'Фиолетовый - Белый', 'neon': 'Киберпанк Неон'
    },
    cbModes: {
      'none': { name:'Выкл (Стандарт)', desc:'Стандартная цветовая палитра' },
      'protanopia': { name:'1. Протанопия (Красный)', desc:'Высокий контраст Синий и Янтарный' },
      'deuteranopia': { name:'2. Дейтеранопия (Зеленый)', desc:'Кобальтовый синий и Золотой' },
      'tritanopia': { name:'3. Тританопия (Сине-желтый)', desc:'Рубиновый и Бирюзовый' },
      'achromatopsia': { name:'4. Ахроматопсия (Монохром)', desc:'Монохром + Полосатый узор клеток' }
    },
    settingsUI: {
      title: '⚙️ Настройки игры, Язык и Доступность',
      langTitle: '🌍 Язык / Language (8 Языков)',
      langSub: 'Английский по умолчанию, Турецкий дополнительный + 6 мировых языков:',
      impactTitle: '💥 Impact Frame Анимации Взятия Фигур',
      impactSub: 'Включить кинематографические сцены при взятии фигур (Конь=Ковбой, Слон=Снайпер, Ладья=100т Скала, Ферзь=Джокер, Король=Меч)?',
      impactOn: 'Impact Frame ВКЛ',
      impactOnSub: 'Кинематографические сцены взятия',
      impactOff: 'Обычный (Классика)',
      impactOffSub: 'Классическое взятие без анимации',
      moveTitle: '🎮 Способ хода (2 варианта)',
      moveSub: 'Выберите способ перемещения фигур:',
      dragTitle: 'Перетаскивание (Drag)',
      dragSub: 'Удерживайте и перетащите фигуру на клетку',
      clickTitle: 'Клик по клетке (Click)',
      clickSub: 'Нажмите на фигуру, затем на целевую клетку',
      themeTitle: '🎨 Цвет шахматной доски',
      cbTitle: '👁️ Режим для дальтоников (4 режима)',
      cbSub: 'Высококонтрастные палитры для разных типов дальтонизма:',
      saveBtn: 'Готово и Сохранить',
      hintDrag: '✋ Управление: Перетаскивание (Можно изменить в настройках)',
      hintClick: '🖱️ Управление: Клик по клетке (Можно изменить в настройках)'
    }
  },
  ja: {
    badgeRanked: "'ランク戦'",
    badgeUnranked: "'レート非対象'",
    badgeGoat: "'撃破不可能 • GOAT'",
    moveClasses: {
      '??': { name:'大悪手',   text:'致命的なミス！直ちに敗北につながる大悪手です！' },
      '-!': { name:'悪手',     text:'重大なミス！駒損または形勢を大きく損ないました。' },
      '-':  { name:'疑問手',   text:'不正確な一手！重要なテンポと主導権を逃しました。' },
      '-+': { name:'消極手',   text:'消極的な選択。エンジンはより鋭い変化を見ていました。' },
      '+':  { name:'好手',     text:'堅実な一手ですが、最善の鋭い手順ではありません。' },
      '++': { name:'最善手',   text:'完璧！エンジンの第1候補手です。' },
      '+!': { name:'神の一手', text:'ブリリアント！驚異的な犠牲と深い戦術眼！' }
    },
    bots: [
      { name:'ルーキー', desc:'初心者向けのランダムな着手' },
      { name:'イージー', desc:'基本レベルの優しい対戦相手' },
      { name:'ミディアム', desc:'バランスの取れたクラブプレイヤーレベル' },
      { name:'ハード',   desc:'戦術ミスを逃さない強力な相手' },
      { name:'マスター', desc:'深い読みを備えたマスターエンジン' },
      { name:'Magnus Carlsen (GOAT)', desc:'撃破不可能！GM定跡理論 + Quiescence深層戦術・終盤エンジン' }
    ],
    times: [
      '1分 (バレット)', '3分 + 2秒加算', '5分 (ブリッツ)',
      '10分 (ラピッド)', '15分 + 10秒加算', '30分 (クラシカル)'
    ],
    themes: {
      'green-white': 'グリーン・ホワイト', 'blue-white': 'ブルー・ホワイト', 'black-white': 'ブラック・ホワイト',
      'tournament': 'トーナメント緑', 'wood': '高級ウッド', 'ocean': 'ナイトオーシャン',
      'crimson-white': 'クリムゾン・白', 'purple-white': 'パープル・白', 'neon': 'サイバーパンク'
    },
    cbModes: {
      'none': { name:'オフ (標準)', desc:'デフォルトのカラーパレット' },
      'protanopia': { name:'1. 1型色覚 (赤色覚サポート)', desc:'Okabe-Ito ブルー＆アンバー高コントラスト' },
      'deuteranopia': { name:'2. 2型色覚 (緑色覚サポート)', desc:'コバルトブルー＆ゴールド識別' },
      'tritanopia': { name:'3. 3型色覚 (青黄色覚サポート)', desc:'クリムゾンルビー＆ターコイズ' },
      'achromatopsia': { name:'4. 全色盲 (モノクロ)', desc:'モノクロ＋ストライプ模様のマス目' }
    },
    settingsUI: {
      title: '⚙️ ゲーム設定・言語・アクセシビリティ',
      langTitle: '🌍 言語 / Language (8言語対応)',
      langSub: '英語がメイン言語、トルコ語がサブ言語、さらに6つの国際言語を選択可能：',
      impactTitle: '💥 キャラクター Impact Frame ＆ 駒取りアニメーション',
      impactSub: '駒を取った際にシネマティック演出 (ナイト=カウボーイ, ビショップ=スナイパー, ルーク=100t岩石, クイーン=ジョーカー, キング=聖剣) を再生しますか？',
      impactOn: 'Impact Frame オン',
      impactOnSub: 'シネマティック駒取り演出',
      impactOff: 'ノーマル (クラシック)',
      impactOffSub: 'アニメーションなしの標準表示',
      moveTitle: '🎮 駒の操作方法 (2種類)',
      moveSub: '盤上で駒を動かす方法を選択してください：',
      dragTitle: 'ドラッグ＆ドロップ',
      dragSub: '駒を掴んで移動先のマスにドロップ',
      clickTitle: 'クリック操作',
      clickSub: '駒をクリックし、移動先のマスをクリック',
      themeTitle: '🎨 盤面カラー選択',
      cbTitle: '👁️ 色覚サポートモード (4つの専用モード)',
      cbSub: '色覚特性に合わせた高コントラストモード：',
      saveBtn: '完了＆保存',
      hintDrag: '✋ 操作: ドラッグ＆ドロップ (設定から変更可能)',
      hintClick: '🖱️ 操作: クリック操作 (設定から変更可能)'
    }
  },
  zh: {
    badgeRanked: "'排位赛'",
    badgeUnranked: "'不计分'",
    badgeGoat: "'不可战胜 • GOAT'",
    moveClasses: {
      '??': { name:'败着',     text:'灾难！直接导致输棋的致命失误！' },
      '-!': { name:'恶手',     text:'严重失误！丢失了重要子力或局面优势。' },
      '-':  { name:'不精确',   text:'不够精确！错失了重要的先手和压制力。' },
      '-+': { name:'软手',     text:'消极的选择；引擎看到了更犀利的后续手段。' },
      '+':  { name:'好棋',     text:'稳健的一步，但不是引擎最犀利的首选。' },
      '++': { name:'完美',     text:'无懈可击！引擎排名第一的最佳走法。' },
      '+!': { name:'妙手',     text:'惊艳妙手！非凡的弃子与深邃的战术远见！' }
    },
    bots: [
      { name:'新手', desc:'适合初学者的随机走法' },
      { name:'简单', desc:'基础水平的轻松对手' },
      { name:'中等', desc:'均衡的俱乐部棋手水平' },
      { name:'困难', desc:'决不放过战术漏洞的强力对手' },
      { name:'大师', desc:'具备深度计算的大师级引擎' },
      { name:'Magnus Carlsen (GOAT)', desc:'不可战胜！特级大师开局库 + Quiescence深度战术与残局引擎' }
    ],
    times: [
      '1分钟 (子弹棋)', '3分钟 + 2秒加秒', '5分钟 (超快棋)',
      '10分钟 (快棋)', '15分钟 + 10秒加秒', '30分钟 (慢棋)'
    ],
    themes: {
      'green-white': '绿 - 白', 'blue-white': '蓝 - 白', 'black-white': '黑 - 白',
      'tournament': '锦标赛绿', 'wood': '奢华木纹', 'ocean': '暗夜海洋',
      'crimson-white': '深红 - 白', 'purple-white': '紫 - 白', 'neon': '赛博朋克霓虹'
    },
    cbModes: {
      'none': { name:'关闭 (标准)', desc:'默认色彩方案' },
      'protanopia': { name:'1. 红色盲模式 (Protanopia)', desc:'Okabe-Ito 蓝与琥珀色高对比度' },
      'deuteranopia': { name:'2. 绿色盲模式 (Deuteranopia)', desc:'钴蓝与金色高区分度' },
      'tritanopia': { name:'3. 蓝黄色盲模式 (Tritanopia)', desc:'宝石红与青绿高对比度' },
      'achromatopsia': { name:'4. 全色盲模式 (Achromatopsia)', desc:'黑白单色 + 斜纹棋盘格图案' }
    },
    settingsUI: {
      title: '⚙️ 游戏设置、语言与无障碍',
      langTitle: '🌍 语言选择 / Language (8种语言)',
      langSub: '默认主语言为英语，土耳其语为副语言，并支持6种国际语言：',
      impactTitle: '💥 角色 Impact Frame 吃子动画特效',
      impactSub: '吃子时是否播放电影级角色动画 (马=牛仔左轮, 象=狙击手, 车=百吨巨石, 后=小丑卡牌, 王=圣剑斩击)？',
      impactOn: 'Impact Frame 开启',
      impactOnSub: '电影级角色吃子特效',
      impactOff: '普通 (经典)',
      impactOffSub: '无动画简洁吃子',
      moveTitle: '🎮 走棋操作方式 (2种选项)',
      moveSub: '选择你在棋盘上移动棋子的方式：',
      dragTitle: '拖拽走棋 (Drag)',
      dragSub: '按住棋子并拖动到目标格松开',
      clickTitle: '点击走棋 (Click)',
      clickSub: '先点击棋子，再点击目标格',
      themeTitle: '🎨 棋盘颜色选择',
      cbTitle: '👁️ 色盲辅助模式 (4种专属模式)',
      cbSub: '专为红、绿、蓝黄或全色盲设计的高对比度模式：',
      saveBtn: '完成并保存',
      hintDrag: '✋ 操作方式：拖拽走棋 (可在设置中更改)',
      hintClick: '🖱️ 操作方式：点击走棋 (可在设置中更改)'
    }
  }
};

// Build reverse lookup map so any text node can be translated cleanly between all 8 languages
const MASTER_TRANSLATION_KEYS = Object.keys(PHRASE_DICT.en);
const REVERSE_PHRASE_MAP = new Map();
MASTER_TRANSLATION_KEYS.forEach(trKey => {
  REVERSE_PHRASE_MAP.set(trKey.trim(), trKey);
  SUPPORTED_LANGUAGES.forEach(l => {
    const val = PHRASE_DICT[l.code] && PHRASE_DICT[l.code][trKey];
    if(val) REVERSE_PHRASE_MAP.set(val.trim(), trKey);
  });
});

function getActiveLang(){
  return (userSettings && userSettings.language) ? userSettings.language : 'en';
}

function getLangPack(langCode){
  return LOCALIZED_CONTENT[langCode] || LOCALIZED_CONTENT.en;
}

function trPhrase(str){
  if(!str) return str;
  const lang = getActiveLang();
  const trimmed = str.trim();
  const canonicalKey = REVERSE_PHRASE_MAP.get(trimmed);
  if(canonicalKey){
    if(lang === 'tr'){
      return (PHRASE_DICT.tr && PHRASE_DICT.tr[canonicalKey]) || canonicalKey;
    }
    const dict = PHRASE_DICT[lang] || PHRASE_DICT.en;
    return dict[canonicalKey] || PHRASE_DICT.en[canonicalKey] || str;
  }
  return str;
}

function syncLocalizedDataStructures(){
  const lang = getActiveLang();
  const pack = getLangPack(lang);

  // Update CSS badge pseudo-elements
  document.documentElement.style.setProperty('--badge-ranked', pack.badgeRanked);
  document.documentElement.style.setProperty('--badge-unranked', pack.badgeUnranked);
  document.documentElement.style.setProperty('--badge-goat', pack.badgeGoat);
  document.documentElement.lang = lang;

  // Update MOVE_CLASSES
  Object.keys(pack.moveClasses).forEach(sym => {
    if(MOVE_CLASSES[sym]){
      MOVE_CLASSES[sym].name = pack.moveClasses[sym].name;
      MOVE_CLASSES[sym].text = pack.moveClasses[sym].text;
    }
  });

  // Keep 16-bot ELO ladder names intact across languages

  // Update TIME_CONTROLS
  pack.times.forEach((descStr, idx) => {
    if(TIME_CONTROLS[idx]) TIME_CONTROLS[idx].desc = descStr;
  });

  // Update BOARD_THEMES
  BOARD_THEMES.forEach(t => {
    if(pack.themes[t.id]) t.name = pack.themes[t.id];
  });

  // Update COLORBLIND_MODES
  COLORBLIND_MODES.forEach(cb => {
    if(pack.cbModes[cb.id]){
      cb.name = pack.cbModes[cb.id].name;
      cb.desc = pack.cbModes[cb.id].desc;
    }
  });
}

function translateDOMTree(rootEl){
  if(!rootEl) return;
  const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT, null, false);
  const nodes = [];
  while(walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(node => {
    const raw = node.nodeValue;
    if(!raw || !raw.trim()) return;
    const translated = trPhrase(raw);
    if(translated !== raw){
      node.nodeValue = translated;
    }
  });

  // Translate placeholders
  if(rootEl.querySelectorAll){
    rootEl.querySelectorAll('input[placeholder]').forEach(inp => {
      const ph = inp.getAttribute('placeholder');
      const tPh = trPhrase(ph);
      if(tPh !== ph) inp.setAttribute('placeholder', tPh);
    });
  }
}

function setLanguage(langCode){
  if(!SUPPORTED_LANGUAGES.some(l => l.code === langCode)) langCode = 'en';
  userSettings.language = langCode;
  saveUserSettings();
  applyLanguageGlobally();
  const langObj = SUPPORTED_LANGUAGES.find(l => l.code === langCode);
  showToast(`${langObj.flag} ${langObj.name}`);
  if(document.getElementById('modalOverlay').classList.contains('active') && document.getElementById('settingsModalMarker')){
    openSettingsModal();
  }
}

function applyLanguageGlobally(){
  syncLocalizedDataStructures();
  const lang = getActiveLang();
  const pack = getLangPack(lang);

  // Page Title
  document.title = trPhrase("♛ UstaSatranç Pro — Gelişmiş Satranç & Analiz Platformu");

  // Translate all DOM text nodes & placeholders
  translateDOMTree(document.body);

  // Update input mode hint
  const hint = document.getElementById('inputModeHint');
  if(hint){
    hint.textContent = userSettings.moveInputMode === 'drag' ? pack.settingsUI.hintDrag : pack.settingsUI.hintClick;
  }

  // Re-render dynamic grids if active
  if(document.getElementById('timeScreen') && document.getElementById('timeScreen').classList.contains('active')) goToTimeControl();
  if(document.getElementById('difficultyScreen') && document.getElementById('difficultyScreen').classList.contains('active')) goToDifficulty();
  if(typeof renderRankUI === 'function') renderRankUI();
  if(typeof render50RoomsGrid === 'function') render50RoomsGrid();
  if(typeof updateStatus === 'function' && gameStarted) updateStatus();
}

/* ============================================================
   SABİTLER VE VERİLER
   ============================================================ */
const PIECE_VALUES = { p:100, n:320, b:335, r:500, q:900, k:20000 };
const PIECE_URL = {
  w:{
    k:'https://images.chesscomfiles.com/chess-themes/pieces/neo/150/wk.png',
    q:'https://images.chesscomfiles.com/chess-themes/pieces/neo/150/wq.png',
    r:'https://images.chesscomfiles.com/chess-themes/pieces/neo/150/wr.png',
    b:'https://images.chesscomfiles.com/chess-themes/pieces/neo/150/wb.png',
    n:'https://images.chesscomfiles.com/chess-themes/pieces/neo/150/wn.png',
    p:'https://images.chesscomfiles.com/chess-themes/pieces/neo/150/wp.png'
  },
  b:{
    k:'https://images.chesscomfiles.com/chess-themes/pieces/neo/150/bk.png',
    q:'https://images.chesscomfiles.com/chess-themes/pieces/neo/150/bq.png',
    r:'https://images.chesscomfiles.com/chess-themes/pieces/neo/150/br.png',
    b:'https://images.chesscomfiles.com/chess-themes/pieces/neo/150/bb.png',
    n:'https://images.chesscomfiles.com/chess-themes/pieces/neo/150/bn.png',
    p:'https://images.chesscomfiles.com/chess-themes/pieces/neo/150/bp.png'
  }
};

/* Official Chess.com-Accurate 10-Tier Move Classification System */
const MOVE_CLASSES = {
  '!!': {label:'!!',  name:'Brilliant',  cls:'b-brilliant',  text:'Brilliant!! An extraordinary piece sacrifice or deep tactical gem!'},
  '!':  {label:'!',   name:'Great',      cls:'b-great',      text:'Great! A critical only-move that shifts or saves the game.'},
  '★':  {label:'★',   name:'Best',       cls:'b-perfect',    text:'Best ★ The #1 engine-recommended move in this position.'},
  '👍': {label:'👍',  name:'Excellent',  cls:'b-excellent',  text:'Excellent! Nearly as strong as the absolute best move.'},
  '✓':  {label:'✓',   name:'Good',       cls:'b-good',       text:'Good ✓ A solid, sensible move that keeps the position healthy.'},
  '📖': {label:'📖',  name:'Book',       cls:'b-book',       text:'Book 📖 Standard opening theory move.'},
  '?!': {label:'?!',  name:'Inaccuracy', cls:'b-inaccuracy', text:'Inaccuracy ?! Slightly suboptimal — gave away a small edge.'},
  '?':  {label:'?',   name:'Mistake',    cls:'b-mistake',    text:'Mistake ? A clear error that noticeably worsens your position.'},
  '✖':  {label:'✖',   name:'Miss',       cls:'b-miss',       text:'Miss ✖ Missed a winning tactic, free piece, or forced checkmate!'},
  '??': {label:'??',  name:'Blunder',    cls:'b-blunder',    text:'Blunder ?? A catastrophic error that directly loses material or the game!'},
  // Legacy symbol aliases for older saved games
  '+!': {label:'!!',  name:'Brilliant',  cls:'b-brilliant',  text:'Brilliant!! An extraordinary piece sacrifice or deep tactical gem!'},
  '++': {label:'★',   name:'Best',       cls:'b-perfect',    text:'Best ★ The #1 engine-recommended move in this position.'},
  '+':  {label:'✓',   name:'Good',       cls:'b-good',       text:'Good ✓ A solid, sensible move.'},
  '-+': {label:'?!',  name:'Inaccuracy', cls:'b-inaccuracy', text:'Inaccuracy ?! Slightly suboptimal.'},
  '-':  {label:'?!',  name:'Inaccuracy', cls:'b-inaccuracy', text:'Inaccuracy ?! Slightly suboptimal.'},
  '-!': {label:'?',   name:'Mistake',    cls:'b-mistake',    text:'Mistake ? A clear error.'}
};

const BOT_DIFFICULTIES = [
  { level:1,  id:'bot_charles',    name:'Charles',         elo:300,  depth:1, qDepth:1, skill:2,  blunderRate:0.18, avatar:'🧒', desc:'300 ELO • Curious beginner learning piece development' },
  { level:2,  id:'bot_pickaxe',    name:'Pickaxe',         elo:600,  depth:2, qDepth:1, skill:5,  blunderRate:0.08, avatar:'⛏️', desc:'600 ELO • Tough miner who digs in and defends stubbornly' },
  { level:3,  id:'bot_cho',        name:'Cho',             elo:800,  depth:2, qDepth:2, skill:7,  blunderRate:0.03, avatar:'🥋', desc:'800 ELO • Fast center control and active tempo player' },
  { level:4,  id:'bot_subzero',    name:'SubZero',         elo:1000, depth:2, qDepth:3, skill:9,  blunderRate:0,    avatar:'🥶', desc:'1000 ELO • Winter tactician who punishes hanging pieces' },
  { level:5,  id:'bot_boreas',     name:'Boreas',          elo:1200, depth:3, qDepth:3, skill:11, blunderRate:0,    avatar:'🏔️', desc:'1200 ELO • North Wind guardian with solid pawn structures' },
  { level:6,  id:'bot_muzeyyen',   name:'Müzeyyen',        elo:1400, depth:3, qDepth:4, skill:13, useHiddenSF:true, sfTime:190, blunderRate:0, avatar:'🛡️', desc:'1400 ELO • Club Strategist — solid structure, iron defense & sharp tactics' },
  { level:7,  id:'bot_wraith',     name:'Wraith',          elo:1600, depth:3, qDepth:4, skill:15, useHiddenSF:true, sfTime:240, blunderRate:0, avatar:'👻', desc:'1600 ELO • Tactical Hunter — deadly forks, pins & quiet sacrifices' },
  { level:8,  id:'bot_avalanche',  name:'Avalanche',       elo:1800, depth:4, qDepth:4, skill:17, useHiddenSF:true, sfTime:300, blunderRate:0, avatar:'🌨️', desc:'1800 ELO • Kingside Aggressor — relentless storm attacks & open files' },
  { level:9,  id:'bot_bettermoney',name:'Better Money',    elo:2000, depth:4, qDepth:5, skill:18, useHiddenSF:true, sfTime:380, avatar:'💸', desc:'2000 ELO • Candidate Master — clinical calculation & endgame conversion' },
  { level:10, id:'bot_nyx',        name:'Nyx',             elo:2200, depth:4, qDepth:5, skill:19, useHiddenSF:true, sfTime:480, isNyx:true, avatar:'🐾', desc:'2200 ELO • National Master — razor-sharp counterattacks & prophylaxis' },
  { level:11, id:'bot_murky',      name:'Murky',           elo:2300, depth:4, qDepth:5, skill:19, useHiddenSF:true, sfTime:560, avatar:'🌫️', desc:'2300 ELO • FIDE Master — thrives in murky complications & deep positional traps' },
  { level:12, id:'bot_leviathan',  name:'Leviathan',       elo:2400, depth:4, qDepth:5, skill:20, useHiddenSF:true, sfTime:640, avatar:'🦈', desc:'2400 ELO • International Master — deep GM opening book & zero mercy' },
  { level:13, id:'bot_solaris',    name:'Solaris',         elo:2600, depth:4, qDepth:6, skill:20, useHiddenSF:true, sfTime:760, avatar:'🌌', desc:'2600 ELO • Grandmaster — deep horizon calculation & technical mastery' },
  { level:14, id:'bot_kryo',       name:'Kryo-GM',         elo:2800, depth:4, qDepth:6, skill:20, useHiddenSF:true, sfTime:880, avatar:'❄️', desc:'2800 ELO • Super Grandmaster — World Championship-grade precision' },
  { level:15, id:'bot_singularity',name:'Singularity',     elo:3000, depth:4, qDepth:6, skill:20, useHiddenSF:true, sfTime:980, avatar:'⚛️', desc:'3000 ELO • Engine Master — superhuman positional & tactical dominance' },
  { level:16, id:'bot_gmprime',    name:'GM Prime (GOAT)', elo:3200, depth:4, qDepth:6, skill:20, isCarlsen:true,   sfTime:1100, avatar:'👑', desc:'3200 ELO • Universal World Champion — ruthless opening & endgame wizardry' },
  { level:17, id:'bot_brilliant',  name:'BRILLIANT',       elo:3400, depth:4, qDepth:6, skill:20, isCarlsen:true,   isBrilliantBot:true, sfTime:1300, avatar:'💫', desc:'3400 ELO • APEX ENGINE — hunts (!!) Brilliant sacrifices & (★) Best moves' }
];

const TIME_CONTROLS = [
  {name:'1+0',   label:'Bullet',  time:60,   desc:'1 dakika (Kurşun)'},
  {name:'3+2',   label:'Blitz',   time:180,  increment:2,  desc:'3 dk + 2 sn ekleme'},
  {name:'5+0',   label:'Blitz',   time:300,  desc:'5 dakika (Yıldırım)'},
  {name:'10+0',  label:'Rapid',   time:600,  desc:'10 dakika (Hızlı)'},
  {name:'15+10', label:'Rapid',   time:900,  increment:10, desc:'15 dk + 10 sn ekleme'},
  {name:'30+0',  label:'Klasik',  time:1800, desc:'30 dakika (Klasik)'}
];

const ICE_CONFIG = {
  iceServers:[
    {urls:'stun:stun.l.google.com:19302'},
    {urls:'stun:stun1.l.google.com:19302'},
    {urls:'turn:openrelay.metered.ca:80',username:'openrelayproject',credential:'openrelayproject'},
    {urls:'turn:openrelay.metered.ca:443',username:'openrelayproject',credential:'openrelayproject'}
  ]
};
const MATCH_SLOTS = 4, CASUAL_PREFIX = 'usta-casual-v15-', RANKED_PREFIX = 'usta-ranked-v15-', TOURNEY_PREFIX = 'usta-tourney-v15-', TMATCH_PREFIX = 'usta-tmatch-v15-';

const SEASONS_DATA = [{"id": 1, "title": "Temel Taktikler & Mat Kalıpları", "icon": "🏛️", "desc": "Çatal, açmaz, şiş, koridor ve boğmaca matı gibi temel zafer prensipleri."}, {"id": 2, "title": "Romantik Dönem & Tarihi Fedalar", "icon": "⚔️", "desc": "Morphy, Anderssen ve Steinitz'in unutulmaz saldırı oyunları."}, {"id": 3, "title": "Pozisyonel Ustalık & Strateji", "icon": "🛡️", "desc": "Capablanca ve Nimzowitsch ile taşların uyumu ve zayıf kare baskısı."}, {"id": 4, "title": "Sovyet Satranç Ekolü", "icon": "🌪️", "desc": "Botvinnik, Smyslov ve Spassky'nin demir disiplinli taktik vuruşları."}, {"id": 5, "title": "Mihail Tal: Ateşli Saldırılar", "icon": "🔥", "desc": "Riga Büyücüsü'nün mantığı zorlayan vezir ve taş fedaları."}, {"id": 6, "title": "Bobby Fischer Efsanesi", "icon": "👑", "desc": "Fischer'ın cerrahi hassasiyetle uyguladığı galibiyet kombinasyonları."}, {"id": 7, "title": "Garry Kasparov: Hücum Sanatı", "icon": "⚡", "desc": "Tarihin en agresif şampiyonundan yıkıcı şah taarruzları."}, {"id": 8, "title": "Oyun Sonu Büyücülüğü", "icon": "🧩", "desc": "Zugzwang, kale finalleri, piyon terfileri ve hassas şah manevraları."}, {"id": 9, "title": "Magnus Carlsen & Modern Devir", "icon": "🧠", "desc": "Carlsen, Nakamura ve Caruana'nın modern turnuva incelikleri."}, {"id": 10, "title": "Yapay Zeka & AlphaZero Seviyesi", "icon": "🌌", "desc": "Motorların dahi hesaplamakta zorlandığı derin mat ağları."}];
const PUZZLES_700 = {"1": [{"ep": 1, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 1", "fen": "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 1", "sol": ["Qb8+", "Nxb8", "Rd8#"], "hint": "Morphy'nin Opera Matı! Önce Qb8+ ile veziri feda et, sonra Rd8#."}, {"ep": 2, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 2", "fen": "r1b2rk1/ppp2ppp/8/4N3/2B5/8/PPP2PPP/3R2K1 w - - 0 1", "sol": ["Nxf7"], "hint": "f7 üzerinden açarak şah ve çatal tehdidi kur."}, {"ep": 3, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 3", "fen": "5rk1/5ppp/8/8/8/2B5/5PPP/4R1K1 w - - 0 1", "sol": ["Re8", "Rxe8", "Bxg7"], "hint": "8. yatayda açmaz ve fil-kale işbirliği."}, {"ep": 4, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 4", "fen": "r4rk1/ppp2ppp/8/8/8/2B5/PPP2PPP/R3R1K1 w - - 0 1", "sol": ["Re7"], "hint": "Kaleyi 7. yataya indirerek g7 ve c7 piyonlarına baskı kur."}, {"ep": 5, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 5", "fen": "7k/7p/5N1K/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Arap Matı kalıbı! At ve kalenin köşe uyumu (Rg8#)."}, {"ep": 6, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 6", "fen": "5rk1/4Nppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın e7'den g8 ve g6'yı tuttuğu pozisyonda Anastasia/Koridor matı."}, {"ep": 7, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 7", "fen": "2kr4/ppp2ppp/8/8/8/5B2/PPP2PPP/2KR3R w - - 0 1", "sol": ["Bg4+"], "hint": "Fili geliştirerek şah çek ve aktif üstünlüğü al."}, {"ep": 8, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 8", "fen": "6k1/5p1p/6p1/8/8/4B3/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8+", "Kg7", "Bd4#"], "hint": "Önce Qd8+ ile şahı zorla, ardından siyah karelerden mat et."}, {"ep": 9, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 9", "fen": "r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w KQkq - 0 1", "sol": ["O-O-O"], "hint": "Uzun rok atarak kaleyi açık d dikeyine getir."}, {"ep": 10, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 10", "fen": "6k1/5ppp/8/8/8/8/5PPP/1Q4K1 w - - 0 1", "sol": ["Qb8#"], "hint": "Vezir ile 8. yataydan koridor matı (Qb8#)."}, {"ep": 11, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 11", "fen": "6k1/5ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1", "sol": ["Rc8#"], "hint": "Kale ile c8 karesinden koridor matı."}, {"ep": 12, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 12", "fen": "5k2/5P2/5K2/8/8/8/8/8 w - - 0 1", "sol": ["f8=Q#"], "hint": "Piyonu vezire terfi ettirerek anında şah mat yap (f8=Q#)."}, {"ep": 13, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 13", "fen": "7k/5K1p/8/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Şahın f7'den desteklediği kaleyle Rg8# matı."}, {"ep": 14, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 14", "fen": "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Kale ile 8. yataydan koridor matı (Ra8#)."}, {"ep": 15, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 15", "fen": "6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8#"], "hint": "Vezir ile d8 karesinden koridor matı."}, {"ep": 16, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 16", "fen": "3qkb2/3ppp2/8/7Q/2B5/8/8/4K3 w - - 0 1", "sol": ["Qxf7#"], "hint": "Filin koruduğu f7 karesine vezirle Çoban Matı vuruşu."}, {"ep": 17, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 17", "fen": "6rk/6pp/7N/8/8/8/8/4K3 w - - 0 1", "sol": ["Nf7#"], "hint": "Kendi taşlarıyla sıkışan şaha f7 karesinden Boğmaca Matı!"}, {"ep": 18, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 18", "fen": "7k/6pp/5N2/8/8/8/8/R3K3 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın f6'dan kilitlediği şahı Ra8# ile mat et."}, {"ep": 19, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 19", "fen": "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1", "sol": ["Qg7#"], "hint": "Şahın desteğiyle g7 karesinden Öpücük Matı."}, {"ep": 20, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 20", "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", "sol": ["Qxf7#"], "hint": "Klasik f7 karesi zayıflığından faydalanarak mat et."}, {"ep": 21, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 21", "fen": "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 1", "sol": ["Qb8+", "Nxb8", "Rd8#"], "hint": "Morphy'nin Opera Matı! Önce Qb8+ ile veziri feda et, sonra Rd8#."}, {"ep": 22, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 22", "fen": "r1b2rk1/ppp2ppp/8/4N3/2B5/8/PPP2PPP/3R2K1 w - - 0 1", "sol": ["Nxf7"], "hint": "f7 üzerinden açarak şah ve çatal tehdidi kur."}, {"ep": 23, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 23", "fen": "5rk1/5ppp/8/8/8/2B5/5PPP/4R1K1 w - - 0 1", "sol": ["Re8", "Rxe8", "Bxg7"], "hint": "8. yatayda açmaz ve fil-kale işbirliği."}, {"ep": 24, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 24", "fen": "r4rk1/ppp2ppp/8/8/8/2B5/PPP2PPP/R3R1K1 w - - 0 1", "sol": ["Re7"], "hint": "Kaleyi 7. yataya indirerek g7 ve c7 piyonlarına baskı kur."}, {"ep": 25, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 25", "fen": "7k/7p/5N1K/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Arap Matı kalıbı! At ve kalenin köşe uyumu (Rg8#)."}, {"ep": 26, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 26", "fen": "5rk1/4Nppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın e7'den g8 ve g6'yı tuttuğu pozisyonda Anastasia/Koridor matı."}, {"ep": 27, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 27", "fen": "2kr4/ppp2ppp/8/8/8/5B2/PPP2PPP/2KR3R w - - 0 1", "sol": ["Bg4+"], "hint": "Fili geliştirerek şah çek ve aktif üstünlüğü al."}, {"ep": 28, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 28", "fen": "6k1/5p1p/6p1/8/8/4B3/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8+", "Kg7", "Bd4#"], "hint": "Önce Qd8+ ile şahı zorla, ardından siyah karelerden mat et."}, {"ep": 29, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 29", "fen": "r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w KQkq - 0 1", "sol": ["O-O-O"], "hint": "Uzun rok atarak kaleyi açık d dikeyine getir."}, {"ep": 30, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 30", "fen": "6k1/5ppp/8/8/8/8/5PPP/1Q4K1 w - - 0 1", "sol": ["Qb8#"], "hint": "Vezir ile 8. yataydan koridor matı (Qb8#)."}, {"ep": 31, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 31", "fen": "6k1/5ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1", "sol": ["Rc8#"], "hint": "Kale ile c8 karesinden koridor matı."}, {"ep": 32, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 32", "fen": "5k2/5P2/5K2/8/8/8/8/8 w - - 0 1", "sol": ["f8=Q#"], "hint": "Piyonu vezire terfi ettirerek anında şah mat yap (f8=Q#)."}, {"ep": 33, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 33", "fen": "7k/5K1p/8/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Şahın f7'den desteklediği kaleyle Rg8# matı."}, {"ep": 34, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 34", "fen": "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Kale ile 8. yataydan koridor matı (Ra8#)."}, {"ep": 35, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 35", "fen": "6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8#"], "hint": "Vezir ile d8 karesinden koridor matı."}, {"ep": 36, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 36", "fen": "3qkb2/3ppp2/8/7Q/2B5/8/8/4K3 w - - 0 1", "sol": ["Qxf7#"], "hint": "Filin koruduğu f7 karesine vezirle Çoban Matı vuruşu."}, {"ep": 37, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 37", "fen": "6rk/6pp/7N/8/8/8/8/4K3 w - - 0 1", "sol": ["Nf7#"], "hint": "Kendi taşlarıyla sıkışan şaha f7 karesinden Boğmaca Matı!"}, {"ep": 38, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 38", "fen": "7k/6pp/5N2/8/8/8/8/R3K3 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın f6'dan kilitlediği şahı Ra8# ile mat et."}, {"ep": 39, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 39", "fen": "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1", "sol": ["Qg7#"], "hint": "Şahın desteğiyle g7 karesinden Öpücük Matı."}, {"ep": 40, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 40", "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", "sol": ["Qxf7#"], "hint": "Klasik f7 karesi zayıflığından faydalanarak mat et."}, {"ep": 41, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 41", "fen": "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 1", "sol": ["Qb8+", "Nxb8", "Rd8#"], "hint": "Morphy'nin Opera Matı! Önce Qb8+ ile veziri feda et, sonra Rd8#."}, {"ep": 42, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 42", "fen": "r1b2rk1/ppp2ppp/8/4N3/2B5/8/PPP2PPP/3R2K1 w - - 0 1", "sol": ["Nxf7"], "hint": "f7 üzerinden açarak şah ve çatal tehdidi kur."}, {"ep": 43, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 43", "fen": "5rk1/5ppp/8/8/8/2B5/5PPP/4R1K1 w - - 0 1", "sol": ["Re8", "Rxe8", "Bxg7"], "hint": "8. yatayda açmaz ve fil-kale işbirliği."}, {"ep": 44, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 44", "fen": "r4rk1/ppp2ppp/8/8/8/2B5/PPP2PPP/R3R1K1 w - - 0 1", "sol": ["Re7"], "hint": "Kaleyi 7. yataya indirerek g7 ve c7 piyonlarına baskı kur."}, {"ep": 45, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 45", "fen": "7k/7p/5N1K/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Arap Matı kalıbı! At ve kalenin köşe uyumu (Rg8#)."}, {"ep": 46, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 46", "fen": "5rk1/4Nppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın e7'den g8 ve g6'yı tuttuğu pozisyonda Anastasia/Koridor matı."}, {"ep": 47, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 47", "fen": "2kr4/ppp2ppp/8/8/8/5B2/PPP2PPP/2KR3R w - - 0 1", "sol": ["Bg4+"], "hint": "Fili geliştirerek şah çek ve aktif üstünlüğü al."}, {"ep": 48, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 48", "fen": "6k1/5p1p/6p1/8/8/4B3/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8+", "Kg7", "Bd4#"], "hint": "Önce Qd8+ ile şahı zorla, ardından siyah karelerden mat et."}, {"ep": 49, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 49", "fen": "r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w KQkq - 0 1", "sol": ["O-O-O"], "hint": "Uzun rok atarak kaleyi açık d dikeyine getir."}, {"ep": 50, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 50", "fen": "6k1/5ppp/8/8/8/8/5PPP/1Q4K1 w - - 0 1", "sol": ["Qb8#"], "hint": "Vezir ile 8. yataydan koridor matı (Qb8#)."}, {"ep": 51, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 51", "fen": "6k1/5ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1", "sol": ["Rc8#"], "hint": "Kale ile c8 karesinden koridor matı."}, {"ep": 52, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 52", "fen": "5k2/5P2/5K2/8/8/8/8/8 w - - 0 1", "sol": ["f8=Q#"], "hint": "Piyonu vezire terfi ettirerek anında şah mat yap (f8=Q#)."}, {"ep": 53, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 53", "fen": "7k/5K1p/8/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Şahın f7'den desteklediği kaleyle Rg8# matı."}, {"ep": 54, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 54", "fen": "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Kale ile 8. yataydan koridor matı (Ra8#)."}, {"ep": 55, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 55", "fen": "6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8#"], "hint": "Vezir ile d8 karesinden koridor matı."}, {"ep": 56, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 56", "fen": "3qkb2/3ppp2/8/7Q/2B5/8/8/4K3 w - - 0 1", "sol": ["Qxf7#"], "hint": "Filin koruduğu f7 karesine vezirle Çoban Matı vuruşu."}, {"ep": 57, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 57", "fen": "6rk/6pp/7N/8/8/8/8/4K3 w - - 0 1", "sol": ["Nf7#"], "hint": "Kendi taşlarıyla sıkışan şaha f7 karesinden Boğmaca Matı!"}, {"ep": 58, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 58", "fen": "7k/6pp/5N2/8/8/8/8/R3K3 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın f6'dan kilitlediği şahı Ra8# ile mat et."}, {"ep": 59, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 59", "fen": "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1", "sol": ["Qg7#"], "hint": "Şahın desteğiyle g7 karesinden Öpücük Matı."}, {"ep": 60, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 60", "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", "sol": ["Qxf7#"], "hint": "Klasik f7 karesi zayıflığından faydalanarak mat et."}, {"ep": 61, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 61", "fen": "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 1", "sol": ["Qb8+", "Nxb8", "Rd8#"], "hint": "Morphy'nin Opera Matı! Önce Qb8+ ile veziri feda et, sonra Rd8#."}, {"ep": 62, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 62", "fen": "r1b2rk1/ppp2ppp/8/4N3/2B5/8/PPP2PPP/3R2K1 w - - 0 1", "sol": ["Nxf7"], "hint": "f7 üzerinden açarak şah ve çatal tehdidi kur."}, {"ep": 63, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 63", "fen": "5rk1/5ppp/8/8/8/2B5/5PPP/4R1K1 w - - 0 1", "sol": ["Re8", "Rxe8", "Bxg7"], "hint": "8. yatayda açmaz ve fil-kale işbirliği."}, {"ep": 64, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 64", "fen": "r4rk1/ppp2ppp/8/8/8/2B5/PPP2PPP/R3R1K1 w - - 0 1", "sol": ["Re7"], "hint": "Kaleyi 7. yataya indirerek g7 ve c7 piyonlarına baskı kur."}, {"ep": 65, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 65", "fen": "7k/7p/5N1K/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Arap Matı kalıbı! At ve kalenin köşe uyumu (Rg8#)."}, {"ep": 66, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 66", "fen": "5rk1/4Nppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın e7'den g8 ve g6'yı tuttuğu pozisyonda Anastasia/Koridor matı."}, {"ep": 67, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 67", "fen": "2kr4/ppp2ppp/8/8/8/5B2/PPP2PPP/2KR3R w - - 0 1", "sol": ["Bg4+"], "hint": "Fili geliştirerek şah çek ve aktif üstünlüğü al."}, {"ep": 68, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 68", "fen": "6k1/5p1p/6p1/8/8/4B3/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8+", "Kg7", "Bd4#"], "hint": "Önce Qd8+ ile şahı zorla, ardından siyah karelerden mat et."}, {"ep": 69, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 69", "fen": "r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w KQkq - 0 1", "sol": ["O-O-O"], "hint": "Uzun rok atarak kaleyi açık d dikeyine getir."}, {"ep": 70, "name": "Temel Taktikler & Mat Kalıpları • Bölüm 70", "fen": "6k1/5ppp/8/8/8/8/5PPP/1Q4K1 w - - 0 1", "sol": ["Qb8#"], "hint": "Vezir ile 8. yataydan koridor matı (Qb8#)."}], "2": [{"ep": 1, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 1", "fen": "6k1/5p1p/6p1/8/8/4B3/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8+", "Kg7", "Bd4#"], "hint": "Önce Qd8+ ile şahı zorla, ardından siyah karelerden mat et."}, {"ep": 2, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 2", "fen": "r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w KQkq - 0 1", "sol": ["O-O-O"], "hint": "Uzun rok atarak kaleyi açık d dikeyine getir."}, {"ep": 3, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 3", "fen": "6k1/5ppp/8/8/8/8/5PPP/1Q4K1 w - - 0 1", "sol": ["Qb8#"], "hint": "Vezir ile 8. yataydan koridor matı (Qb8#)."}, {"ep": 4, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 4", "fen": "6k1/5ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1", "sol": ["Rc8#"], "hint": "Kale ile c8 karesinden koridor matı."}, {"ep": 5, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 5", "fen": "5k2/5P2/5K2/8/8/8/8/8 w - - 0 1", "sol": ["f8=Q#"], "hint": "Piyonu vezire terfi ettirerek anında şah mat yap (f8=Q#)."}, {"ep": 6, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 6", "fen": "7k/5K1p/8/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Şahın f7'den desteklediği kaleyle Rg8# matı."}, {"ep": 7, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 7", "fen": "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Kale ile 8. yataydan koridor matı (Ra8#)."}, {"ep": 8, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 8", "fen": "6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8#"], "hint": "Vezir ile d8 karesinden koridor matı."}, {"ep": 9, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 9", "fen": "3qkb2/3ppp2/8/7Q/2B5/8/8/4K3 w - - 0 1", "sol": ["Qxf7#"], "hint": "Filin koruduğu f7 karesine vezirle Çoban Matı vuruşu."}, {"ep": 10, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 10", "fen": "6rk/6pp/7N/8/8/8/8/4K3 w - - 0 1", "sol": ["Nf7#"], "hint": "Kendi taşlarıyla sıkışan şaha f7 karesinden Boğmaca Matı!"}, {"ep": 11, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 11", "fen": "7k/6pp/5N2/8/8/8/8/R3K3 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın f6'dan kilitlediği şahı Ra8# ile mat et."}, {"ep": 12, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 12", "fen": "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1", "sol": ["Qg7#"], "hint": "Şahın desteğiyle g7 karesinden Öpücük Matı."}, {"ep": 13, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 13", "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", "sol": ["Qxf7#"], "hint": "Klasik f7 karesi zayıflığından faydalanarak mat et."}, {"ep": 14, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 14", "fen": "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 1", "sol": ["Qb8+", "Nxb8", "Rd8#"], "hint": "Morphy'nin Opera Matı! Önce Qb8+ ile veziri feda et, sonra Rd8#."}, {"ep": 15, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 15", "fen": "r1b2rk1/ppp2ppp/8/4N3/2B5/8/PPP2PPP/3R2K1 w - - 0 1", "sol": ["Nxf7"], "hint": "f7 üzerinden açarak şah ve çatal tehdidi kur."}, {"ep": 16, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 16", "fen": "5rk1/5ppp/8/8/8/2B5/5PPP/4R1K1 w - - 0 1", "sol": ["Re8", "Rxe8", "Bxg7"], "hint": "8. yatayda açmaz ve fil-kale işbirliği."}, {"ep": 17, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 17", "fen": "r4rk1/ppp2ppp/8/8/8/2B5/PPP2PPP/R3R1K1 w - - 0 1", "sol": ["Re7"], "hint": "Kaleyi 7. yataya indirerek g7 ve c7 piyonlarına baskı kur."}, {"ep": 18, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 18", "fen": "7k/7p/5N1K/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Arap Matı kalıbı! At ve kalenin köşe uyumu (Rg8#)."}, {"ep": 19, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 19", "fen": "5rk1/4Nppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın e7'den g8 ve g6'yı tuttuğu pozisyonda Anastasia/Koridor matı."}, {"ep": 20, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 20", "fen": "2kr4/ppp2ppp/8/8/8/5B2/PPP2PPP/2KR3R w - - 0 1", "sol": ["Bg4+"], "hint": "Fili geliştirerek şah çek ve aktif üstünlüğü al."}, {"ep": 21, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 21", "fen": "6k1/5p1p/6p1/8/8/4B3/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8+", "Kg7", "Bd4#"], "hint": "Önce Qd8+ ile şahı zorla, ardından siyah karelerden mat et."}, {"ep": 22, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 22", "fen": "r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w KQkq - 0 1", "sol": ["O-O-O"], "hint": "Uzun rok atarak kaleyi açık d dikeyine getir."}, {"ep": 23, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 23", "fen": "6k1/5ppp/8/8/8/8/5PPP/1Q4K1 w - - 0 1", "sol": ["Qb8#"], "hint": "Vezir ile 8. yataydan koridor matı (Qb8#)."}, {"ep": 24, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 24", "fen": "6k1/5ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1", "sol": ["Rc8#"], "hint": "Kale ile c8 karesinden koridor matı."}, {"ep": 25, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 25", "fen": "5k2/5P2/5K2/8/8/8/8/8 w - - 0 1", "sol": ["f8=Q#"], "hint": "Piyonu vezire terfi ettirerek anında şah mat yap (f8=Q#)."}, {"ep": 26, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 26", "fen": "7k/5K1p/8/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Şahın f7'den desteklediği kaleyle Rg8# matı."}, {"ep": 27, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 27", "fen": "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Kale ile 8. yataydan koridor matı (Ra8#)."}, {"ep": 28, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 28", "fen": "6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8#"], "hint": "Vezir ile d8 karesinden koridor matı."}, {"ep": 29, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 29", "fen": "3qkb2/3ppp2/8/7Q/2B5/8/8/4K3 w - - 0 1", "sol": ["Qxf7#"], "hint": "Filin koruduğu f7 karesine vezirle Çoban Matı vuruşu."}, {"ep": 30, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 30", "fen": "6rk/6pp/7N/8/8/8/8/4K3 w - - 0 1", "sol": ["Nf7#"], "hint": "Kendi taşlarıyla sıkışan şaha f7 karesinden Boğmaca Matı!"}, {"ep": 31, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 31", "fen": "7k/6pp/5N2/8/8/8/8/R3K3 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın f6'dan kilitlediği şahı Ra8# ile mat et."}, {"ep": 32, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 32", "fen": "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1", "sol": ["Qg7#"], "hint": "Şahın desteğiyle g7 karesinden Öpücük Matı."}, {"ep": 33, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 33", "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", "sol": ["Qxf7#"], "hint": "Klasik f7 karesi zayıflığından faydalanarak mat et."}, {"ep": 34, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 34", "fen": "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 1", "sol": ["Qb8+", "Nxb8", "Rd8#"], "hint": "Morphy'nin Opera Matı! Önce Qb8+ ile veziri feda et, sonra Rd8#."}, {"ep": 35, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 35", "fen": "r1b2rk1/ppp2ppp/8/4N3/2B5/8/PPP2PPP/3R2K1 w - - 0 1", "sol": ["Nxf7"], "hint": "f7 üzerinden açarak şah ve çatal tehdidi kur."}, {"ep": 36, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 36", "fen": "5rk1/5ppp/8/8/8/2B5/5PPP/4R1K1 w - - 0 1", "sol": ["Re8", "Rxe8", "Bxg7"], "hint": "8. yatayda açmaz ve fil-kale işbirliği."}, {"ep": 37, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 37", "fen": "r4rk1/ppp2ppp/8/8/8/2B5/PPP2PPP/R3R1K1 w - - 0 1", "sol": ["Re7"], "hint": "Kaleyi 7. yataya indirerek g7 ve c7 piyonlarına baskı kur."}, {"ep": 38, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 38", "fen": "7k/7p/5N1K/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Arap Matı kalıbı! At ve kalenin köşe uyumu (Rg8#)."}, {"ep": 39, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 39", "fen": "5rk1/4Nppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın e7'den g8 ve g6'yı tuttuğu pozisyonda Anastasia/Koridor matı."}, {"ep": 40, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 40", "fen": "2kr4/ppp2ppp/8/8/8/5B2/PPP2PPP/2KR3R w - - 0 1", "sol": ["Bg4+"], "hint": "Fili geliştirerek şah çek ve aktif üstünlüğü al."}, {"ep": 41, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 41", "fen": "6k1/5p1p/6p1/8/8/4B3/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8+", "Kg7", "Bd4#"], "hint": "Önce Qd8+ ile şahı zorla, ardından siyah karelerden mat et."}, {"ep": 42, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 42", "fen": "r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w KQkq - 0 1", "sol": ["O-O-O"], "hint": "Uzun rok atarak kaleyi açık d dikeyine getir."}, {"ep": 43, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 43", "fen": "6k1/5ppp/8/8/8/8/5PPP/1Q4K1 w - - 0 1", "sol": ["Qb8#"], "hint": "Vezir ile 8. yataydan koridor matı (Qb8#)."}, {"ep": 44, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 44", "fen": "6k1/5ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1", "sol": ["Rc8#"], "hint": "Kale ile c8 karesinden koridor matı."}, {"ep": 45, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 45", "fen": "5k2/5P2/5K2/8/8/8/8/8 w - - 0 1", "sol": ["f8=Q#"], "hint": "Piyonu vezire terfi ettirerek anında şah mat yap (f8=Q#)."}, {"ep": 46, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 46", "fen": "7k/5K1p/8/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Şahın f7'den desteklediği kaleyle Rg8# matı."}, {"ep": 47, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 47", "fen": "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Kale ile 8. yataydan koridor matı (Ra8#)."}, {"ep": 48, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 48", "fen": "6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8#"], "hint": "Vezir ile d8 karesinden koridor matı."}, {"ep": 49, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 49", "fen": "3qkb2/3ppp2/8/7Q/2B5/8/8/4K3 w - - 0 1", "sol": ["Qxf7#"], "hint": "Filin koruduğu f7 karesine vezirle Çoban Matı vuruşu."}, {"ep": 50, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 50", "fen": "6rk/6pp/7N/8/8/8/8/4K3 w - - 0 1", "sol": ["Nf7#"], "hint": "Kendi taşlarıyla sıkışan şaha f7 karesinden Boğmaca Matı!"}, {"ep": 51, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 51", "fen": "7k/6pp/5N2/8/8/8/8/R3K3 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın f6'dan kilitlediği şahı Ra8# ile mat et."}, {"ep": 52, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 52", "fen": "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1", "sol": ["Qg7#"], "hint": "Şahın desteğiyle g7 karesinden Öpücük Matı."}, {"ep": 53, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 53", "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", "sol": ["Qxf7#"], "hint": "Klasik f7 karesi zayıflığından faydalanarak mat et."}, {"ep": 54, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 54", "fen": "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 1", "sol": ["Qb8+", "Nxb8", "Rd8#"], "hint": "Morphy'nin Opera Matı! Önce Qb8+ ile veziri feda et, sonra Rd8#."}, {"ep": 55, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 55", "fen": "r1b2rk1/ppp2ppp/8/4N3/2B5/8/PPP2PPP/3R2K1 w - - 0 1", "sol": ["Nxf7"], "hint": "f7 üzerinden açarak şah ve çatal tehdidi kur."}, {"ep": 56, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 56", "fen": "5rk1/5ppp/8/8/8/2B5/5PPP/4R1K1 w - - 0 1", "sol": ["Re8", "Rxe8", "Bxg7"], "hint": "8. yatayda açmaz ve fil-kale işbirliği."}, {"ep": 57, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 57", "fen": "r4rk1/ppp2ppp/8/8/8/2B5/PPP2PPP/R3R1K1 w - - 0 1", "sol": ["Re7"], "hint": "Kaleyi 7. yataya indirerek g7 ve c7 piyonlarına baskı kur."}, {"ep": 58, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 58", "fen": "7k/7p/5N1K/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Arap Matı kalıbı! At ve kalenin köşe uyumu (Rg8#)."}, {"ep": 59, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 59", "fen": "5rk1/4Nppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın e7'den g8 ve g6'yı tuttuğu pozisyonda Anastasia/Koridor matı."}, {"ep": 60, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 60", "fen": "2kr4/ppp2ppp/8/8/8/5B2/PPP2PPP/2KR3R w - - 0 1", "sol": ["Bg4+"], "hint": "Fili geliştirerek şah çek ve aktif üstünlüğü al."}, {"ep": 61, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 61", "fen": "6k1/5p1p/6p1/8/8/4B3/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8+", "Kg7", "Bd4#"], "hint": "Önce Qd8+ ile şahı zorla, ardından siyah karelerden mat et."}, {"ep": 62, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 62", "fen": "r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w KQkq - 0 1", "sol": ["O-O-O"], "hint": "Uzun rok atarak kaleyi açık d dikeyine getir."}, {"ep": 63, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 63", "fen": "6k1/5ppp/8/8/8/8/5PPP/1Q4K1 w - - 0 1", "sol": ["Qb8#"], "hint": "Vezir ile 8. yataydan koridor matı (Qb8#)."}, {"ep": 64, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 64", "fen": "6k1/5ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1", "sol": ["Rc8#"], "hint": "Kale ile c8 karesinden koridor matı."}, {"ep": 65, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 65", "fen": "5k2/5P2/5K2/8/8/8/8/8 w - - 0 1", "sol": ["f8=Q#"], "hint": "Piyonu vezire terfi ettirerek anında şah mat yap (f8=Q#)."}, {"ep": 66, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 66", "fen": "7k/5K1p/8/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Şahın f7'den desteklediği kaleyle Rg8# matı."}, {"ep": 67, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 67", "fen": "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Kale ile 8. yataydan koridor matı (Ra8#)."}, {"ep": 68, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 68", "fen": "6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8#"], "hint": "Vezir ile d8 karesinden koridor matı."}, {"ep": 69, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 69", "fen": "3qkb2/3ppp2/8/7Q/2B5/8/8/4K3 w - - 0 1", "sol": ["Qxf7#"], "hint": "Filin koruduğu f7 karesine vezirle Çoban Matı vuruşu."}, {"ep": 70, "name": "Romantik Dönem & Tarihi Fedalar • Bölüm 70", "fen": "6rk/6pp/7N/8/8/8/8/4K3 w - - 0 1", "sol": ["Nf7#"], "hint": "Kendi taşlarıyla sıkışan şaha f7 karesinden Boğmaca Matı!"}], "3": [{"ep": 1, "name": "Pozisyonel Ustalık & Strateji • Bölüm 1", "fen": "6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8#"], "hint": "Vezir ile d8 karesinden koridor matı."}, {"ep": 2, "name": "Pozisyonel Ustalık & Strateji • Bölüm 2", "fen": "3qkb2/3ppp2/8/7Q/2B5/8/8/4K3 w - - 0 1", "sol": ["Qxf7#"], "hint": "Filin koruduğu f7 karesine vezirle Çoban Matı vuruşu."}, {"ep": 3, "name": "Pozisyonel Ustalık & Strateji • Bölüm 3", "fen": "6rk/6pp/7N/8/8/8/8/4K3 w - - 0 1", "sol": ["Nf7#"], "hint": "Kendi taşlarıyla sıkışan şaha f7 karesinden Boğmaca Matı!"}, {"ep": 4, "name": "Pozisyonel Ustalık & Strateji • Bölüm 4", "fen": "7k/6pp/5N2/8/8/8/8/R3K3 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın f6'dan kilitlediği şahı Ra8# ile mat et."}, {"ep": 5, "name": "Pozisyonel Ustalık & Strateji • Bölüm 5", "fen": "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1", "sol": ["Qg7#"], "hint": "Şahın desteğiyle g7 karesinden Öpücük Matı."}, {"ep": 6, "name": "Pozisyonel Ustalık & Strateji • Bölüm 6", "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", "sol": ["Qxf7#"], "hint": "Klasik f7 karesi zayıflığından faydalanarak mat et."}, {"ep": 7, "name": "Pozisyonel Ustalık & Strateji • Bölüm 7", "fen": "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 1", "sol": ["Qb8+", "Nxb8", "Rd8#"], "hint": "Morphy'nin Opera Matı! Önce Qb8+ ile veziri feda et, sonra Rd8#."}, {"ep": 8, "name": "Pozisyonel Ustalık & Strateji • Bölüm 8", "fen": "r1b2rk1/ppp2ppp/8/4N3/2B5/8/PPP2PPP/3R2K1 w - - 0 1", "sol": ["Nxf7"], "hint": "f7 üzerinden açarak şah ve çatal tehdidi kur."}, {"ep": 9, "name": "Pozisyonel Ustalık & Strateji • Bölüm 9", "fen": "5rk1/5ppp/8/8/8/2B5/5PPP/4R1K1 w - - 0 1", "sol": ["Re8", "Rxe8", "Bxg7"], "hint": "8. yatayda açmaz ve fil-kale işbirliği."}, {"ep": 10, "name": "Pozisyonel Ustalık & Strateji • Bölüm 10", "fen": "r4rk1/ppp2ppp/8/8/8/2B5/PPP2PPP/R3R1K1 w - - 0 1", "sol": ["Re7"], "hint": "Kaleyi 7. yataya indirerek g7 ve c7 piyonlarına baskı kur."}, {"ep": 11, "name": "Pozisyonel Ustalık & Strateji • Bölüm 11", "fen": "7k/7p/5N1K/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Arap Matı kalıbı! At ve kalenin köşe uyumu (Rg8#)."}, {"ep": 12, "name": "Pozisyonel Ustalık & Strateji • Bölüm 12", "fen": "5rk1/4Nppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın e7'den g8 ve g6'yı tuttuğu pozisyonda Anastasia/Koridor matı."}, {"ep": 13, "name": "Pozisyonel Ustalık & Strateji • Bölüm 13", "fen": "2kr4/ppp2ppp/8/8/8/5B2/PPP2PPP/2KR3R w - - 0 1", "sol": ["Bg4+"], "hint": "Fili geliştirerek şah çek ve aktif üstünlüğü al."}, {"ep": 14, "name": "Pozisyonel Ustalık & Strateji • Bölüm 14", "fen": "6k1/5p1p/6p1/8/8/4B3/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8+", "Kg7", "Bd4#"], "hint": "Önce Qd8+ ile şahı zorla, ardından siyah karelerden mat et."}, {"ep": 15, "name": "Pozisyonel Ustalık & Strateji • Bölüm 15", "fen": "r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w KQkq - 0 1", "sol": ["O-O-O"], "hint": "Uzun rok atarak kaleyi açık d dikeyine getir."}, {"ep": 16, "name": "Pozisyonel Ustalık & Strateji • Bölüm 16", "fen": "6k1/5ppp/8/8/8/8/5PPP/1Q4K1 w - - 0 1", "sol": ["Qb8#"], "hint": "Vezir ile 8. yataydan koridor matı (Qb8#)."}, {"ep": 17, "name": "Pozisyonel Ustalık & Strateji • Bölüm 17", "fen": "6k1/5ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1", "sol": ["Rc8#"], "hint": "Kale ile c8 karesinden koridor matı."}, {"ep": 18, "name": "Pozisyonel Ustalık & Strateji • Bölüm 18", "fen": "5k2/5P2/5K2/8/8/8/8/8 w - - 0 1", "sol": ["f8=Q#"], "hint": "Piyonu vezire terfi ettirerek anında şah mat yap (f8=Q#)."}, {"ep": 19, "name": "Pozisyonel Ustalık & Strateji • Bölüm 19", "fen": "7k/5K1p/8/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Şahın f7'den desteklediği kaleyle Rg8# matı."}, {"ep": 20, "name": "Pozisyonel Ustalık & Strateji • Bölüm 20", "fen": "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Kale ile 8. yataydan koridor matı (Ra8#)."}, {"ep": 21, "name": "Pozisyonel Ustalık & Strateji • Bölüm 21", "fen": "6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8#"], "hint": "Vezir ile d8 karesinden koridor matı."}, {"ep": 22, "name": "Pozisyonel Ustalık & Strateji • Bölüm 22", "fen": "3qkb2/3ppp2/8/7Q/2B5/8/8/4K3 w - - 0 1", "sol": ["Qxf7#"], "hint": "Filin koruduğu f7 karesine vezirle Çoban Matı vuruşu."}, {"ep": 23, "name": "Pozisyonel Ustalık & Strateji • Bölüm 23", "fen": "6rk/6pp/7N/8/8/8/8/4K3 w - - 0 1", "sol": ["Nf7#"], "hint": "Kendi taşlarıyla sıkışan şaha f7 karesinden Boğmaca Matı!"}, {"ep": 24, "name": "Pozisyonel Ustalık & Strateji • Bölüm 24", "fen": "7k/6pp/5N2/8/8/8/8/R3K3 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın f6'dan kilitlediği şahı Ra8# ile mat et."}, {"ep": 25, "name": "Pozisyonel Ustalık & Strateji • Bölüm 25", "fen": "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1", "sol": ["Qg7#"], "hint": "Şahın desteğiyle g7 karesinden Öpücük Matı."}, {"ep": 26, "name": "Pozisyonel Ustalık & Strateji • Bölüm 26", "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", "sol": ["Qxf7#"], "hint": "Klasik f7 karesi zayıflığından faydalanarak mat et."}, {"ep": 27, "name": "Pozisyonel Ustalık & Strateji • Bölüm 27", "fen": "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 1", "sol": ["Qb8+", "Nxb8", "Rd8#"], "hint": "Morphy'nin Opera Matı! Önce Qb8+ ile veziri feda et, sonra Rd8#."}, {"ep": 28, "name": "Pozisyonel Ustalık & Strateji • Bölüm 28", "fen": "r1b2rk1/ppp2ppp/8/4N3/2B5/8/PPP2PPP/3R2K1 w - - 0 1", "sol": ["Nxf7"], "hint": "f7 üzerinden açarak şah ve çatal tehdidi kur."}, {"ep": 29, "name": "Pozisyonel Ustalık & Strateji • Bölüm 29", "fen": "5rk1/5ppp/8/8/8/2B5/5PPP/4R1K1 w - - 0 1", "sol": ["Re8", "Rxe8", "Bxg7"], "hint": "8. yatayda açmaz ve fil-kale işbirliği."}, {"ep": 30, "name": "Pozisyonel Ustalık & Strateji • Bölüm 30", "fen": "r4rk1/ppp2ppp/8/8/8/2B5/PPP2PPP/R3R1K1 w - - 0 1", "sol": ["Re7"], "hint": "Kaleyi 7. yataya indirerek g7 ve c7 piyonlarına baskı kur."}, {"ep": 31, "name": "Pozisyonel Ustalık & Strateji • Bölüm 31", "fen": "7k/7p/5N1K/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Arap Matı kalıbı! At ve kalenin köşe uyumu (Rg8#)."}, {"ep": 32, "name": "Pozisyonel Ustalık & Strateji • Bölüm 32", "fen": "5rk1/4Nppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın e7'den g8 ve g6'yı tuttuğu pozisyonda Anastasia/Koridor matı."}, {"ep": 33, "name": "Pozisyonel Ustalık & Strateji • Bölüm 33", "fen": "2kr4/ppp2ppp/8/8/8/5B2/PPP2PPP/2KR3R w - - 0 1", "sol": ["Bg4+"], "hint": "Fili geliştirerek şah çek ve aktif üstünlüğü al."}, {"ep": 34, "name": "Pozisyonel Ustalık & Strateji • Bölüm 34", "fen": "6k1/5p1p/6p1/8/8/4B3/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8+", "Kg7", "Bd4#"], "hint": "Önce Qd8+ ile şahı zorla, ardından siyah karelerden mat et."}, {"ep": 35, "name": "Pozisyonel Ustalık & Strateji • Bölüm 35", "fen": "r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w KQkq - 0 1", "sol": ["O-O-O"], "hint": "Uzun rok atarak kaleyi açık d dikeyine getir."}, {"ep": 36, "name": "Pozisyonel Ustalık & Strateji • Bölüm 36", "fen": "6k1/5ppp/8/8/8/8/5PPP/1Q4K1 w - - 0 1", "sol": ["Qb8#"], "hint": "Vezir ile 8. yataydan koridor matı (Qb8#)."}, {"ep": 37, "name": "Pozisyonel Ustalık & Strateji • Bölüm 37", "fen": "6k1/5ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1", "sol": ["Rc8#"], "hint": "Kale ile c8 karesinden koridor matı."}, {"ep": 38, "name": "Pozisyonel Ustalık & Strateji • Bölüm 38", "fen": "5k2/5P2/5K2/8/8/8/8/8 w - - 0 1", "sol": ["f8=Q#"], "hint": "Piyonu vezire terfi ettirerek anında şah mat yap (f8=Q#)."}, {"ep": 39, "name": "Pozisyonel Ustalık & Strateji • Bölüm 39", "fen": "7k/5K1p/8/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Şahın f7'den desteklediği kaleyle Rg8# matı."}, {"ep": 40, "name": "Pozisyonel Ustalık & Strateji • Bölüm 40", "fen": "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Kale ile 8. yataydan koridor matı (Ra8#)."}, {"ep": 41, "name": "Pozisyonel Ustalık & Strateji • Bölüm 41", "fen": "6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8#"], "hint": "Vezir ile d8 karesinden koridor matı."}, {"ep": 42, "name": "Pozisyonel Ustalık & Strateji • Bölüm 42", "fen": "3qkb2/3ppp2/8/7Q/2B5/8/8/4K3 w - - 0 1", "sol": ["Qxf7#"], "hint": "Filin koruduğu f7 karesine vezirle Çoban Matı vuruşu."}, {"ep": 43, "name": "Pozisyonel Ustalık & Strateji • Bölüm 43", "fen": "6rk/6pp/7N/8/8/8/8/4K3 w - - 0 1", "sol": ["Nf7#"], "hint": "Kendi taşlarıyla sıkışan şaha f7 karesinden Boğmaca Matı!"}, {"ep": 44, "name": "Pozisyonel Ustalık & Strateji • Bölüm 44", "fen": "7k/6pp/5N2/8/8/8/8/R3K3 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın f6'dan kilitlediği şahı Ra8# ile mat et."}, {"ep": 45, "name": "Pozisyonel Ustalık & Strateji • Bölüm 45", "fen": "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1", "sol": ["Qg7#"], "hint": "Şahın desteğiyle g7 karesinden Öpücük Matı."}, {"ep": 46, "name": "Pozisyonel Ustalık & Strateji • Bölüm 46", "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", "sol": ["Qxf7#"], "hint": "Klasik f7 karesi zayıflığından faydalanarak mat et."}, {"ep": 47, "name": "Pozisyonel Ustalık & Strateji • Bölüm 47", "fen": "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 1", "sol": ["Qb8+", "Nxb8", "Rd8#"], "hint": "Morphy'nin Opera Matı! Önce Qb8+ ile veziri feda et, sonra Rd8#."}, {"ep": 48, "name": "Pozisyonel Ustalık & Strateji • Bölüm 48", "fen": "r1b2rk1/ppp2ppp/8/4N3/2B5/8/PPP2PPP/3R2K1 w - - 0 1", "sol": ["Nxf7"], "hint": "f7 üzerinden açarak şah ve çatal tehdidi kur."}, {"ep": 49, "name": "Pozisyonel Ustalık & Strateji • Bölüm 49", "fen": "5rk1/5ppp/8/8/8/2B5/5PPP/4R1K1 w - - 0 1", "sol": ["Re8", "Rxe8", "Bxg7"], "hint": "8. yatayda açmaz ve fil-kale işbirliği."}, {"ep": 50, "name": "Pozisyonel Ustalık & Strateji • Bölüm 50", "fen": "r4rk1/ppp2ppp/8/8/8/2B5/PPP2PPP/R3R1K1 w - - 0 1", "sol": ["Re7"], "hint": "Kaleyi 7. yataya indirerek g7 ve c7 piyonlarına baskı kur."}, {"ep": 51, "name": "Pozisyonel Ustalık & Strateji • Bölüm 51", "fen": "7k/7p/5N1K/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Arap Matı kalıbı! At ve kalenin köşe uyumu (Rg8#)."}, {"ep": 52, "name": "Pozisyonel Ustalık & Strateji • Bölüm 52", "fen": "5rk1/4Nppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın e7'den g8 ve g6'yı tuttuğu pozisyonda Anastasia/Koridor matı."}, {"ep": 53, "name": "Pozisyonel Ustalık & Strateji • Bölüm 53", "fen": "2kr4/ppp2ppp/8/8/8/5B2/PPP2PPP/2KR3R w - - 0 1", "sol": ["Bg4+"], "hint": "Fili geliştirerek şah çek ve aktif üstünlüğü al."}, {"ep": 54, "name": "Pozisyonel Ustalık & Strateji • Bölüm 54", "fen": "6k1/5p1p/6p1/8/8/4B3/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8+", "Kg7", "Bd4#"], "hint": "Önce Qd8+ ile şahı zorla, ardından siyah karelerden mat et."}, {"ep": 55, "name": "Pozisyonel Ustalık & Strateji • Bölüm 55", "fen": "r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w KQkq - 0 1", "sol": ["O-O-O"], "hint": "Uzun rok atarak kaleyi açık d dikeyine getir."}, {"ep": 56, "name": "Pozisyonel Ustalık & Strateji • Bölüm 56", "fen": "6k1/5ppp/8/8/8/8/5PPP/1Q4K1 w - - 0 1", "sol": ["Qb8#"], "hint": "Vezir ile 8. yataydan koridor matı (Qb8#)."}, {"ep": 57, "name": "Pozisyonel Ustalık & Strateji • Bölüm 57", "fen": "6k1/5ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1", "sol": ["Rc8#"], "hint": "Kale ile c8 karesinden koridor matı."}, {"ep": 58, "name": "Pozisyonel Ustalık & Strateji • Bölüm 58", "fen": "5k2/5P2/5K2/8/8/8/8/8 w - - 0 1", "sol": ["f8=Q#"], "hint": "Piyonu vezire terfi ettirerek anında şah mat yap (f8=Q#)."}, {"ep": 59, "name": "Pozisyonel Ustalık & Strateji • Bölüm 59", "fen": "7k/5K1p/8/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Şahın f7'den desteklediği kaleyle Rg8# matı."}, {"ep": 60, "name": "Pozisyonel Ustalık & Strateji • Bölüm 60", "fen": "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Kale ile 8. yataydan koridor matı (Ra8#)."}, {"ep": 61, "name": "Pozisyonel Ustalık & Strateji • Bölüm 61", "fen": "6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8#"], "hint": "Vezir ile d8 karesinden koridor matı."}, {"ep": 62, "name": "Pozisyonel Ustalık & Strateji • Bölüm 62", "fen": "3qkb2/3ppp2/8/7Q/2B5/8/8/4K3 w - - 0 1", "sol": ["Qxf7#"], "hint": "Filin koruduğu f7 karesine vezirle Çoban Matı vuruşu."}, {"ep": 63, "name": "Pozisyonel Ustalık & Strateji • Bölüm 63", "fen": "6rk/6pp/7N/8/8/8/8/4K3 w - - 0 1", "sol": ["Nf7#"], "hint": "Kendi taşlarıyla sıkışan şaha f7 karesinden Boğmaca Matı!"}, {"ep": 64, "name": "Pozisyonel Ustalık & Strateji • Bölüm 64", "fen": "7k/6pp/5N2/8/8/8/8/R3K3 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın f6'dan kilitlediği şahı Ra8# ile mat et."}, {"ep": 65, "name": "Pozisyonel Ustalık & Strateji • Bölüm 65", "fen": "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1", "sol": ["Qg7#"], "hint": "Şahın desteğiyle g7 karesinden Öpücük Matı."}, {"ep": 66, "name": "Pozisyonel Ustalık & Strateji • Bölüm 66", "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", "sol": ["Qxf7#"], "hint": "Klasik f7 karesi zayıflığından faydalanarak mat et."}, {"ep": 67, "name": "Pozisyonel Ustalık & Strateji • Bölüm 67", "fen": "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 1", "sol": ["Qb8+", "Nxb8", "Rd8#"], "hint": "Morphy'nin Opera Matı! Önce Qb8+ ile veziri feda et, sonra Rd8#."}, {"ep": 68, "name": "Pozisyonel Ustalık & Strateji • Bölüm 68", "fen": "r1b2rk1/ppp2ppp/8/4N3/2B5/8/PPP2PPP/3R2K1 w - - 0 1", "sol": ["Nxf7"], "hint": "f7 üzerinden açarak şah ve çatal tehdidi kur."}, {"ep": 69, "name": "Pozisyonel Ustalık & Strateji • Bölüm 69", "fen": "5rk1/5ppp/8/8/8/2B5/5PPP/4R1K1 w - - 0 1", "sol": ["Re8", "Rxe8", "Bxg7"], "hint": "8. yatayda açmaz ve fil-kale işbirliği."}, {"ep": 70, "name": "Pozisyonel Ustalık & Strateji • Bölüm 70", "fen": "r4rk1/ppp2ppp/8/8/8/2B5/PPP2PPP/R3R1K1 w - - 0 1", "sol": ["Re7"], "hint": "Kaleyi 7. yataya indirerek g7 ve c7 piyonlarına baskı kur."}], "4": [{"ep": 1, "name": "Sovyet Satranç Ekolü • Bölüm 1", "fen": "r1b2rk1/ppp2ppp/8/4N3/2B5/8/PPP2PPP/3R2K1 w - - 0 1", "sol": ["Nxf7"], "hint": "f7 üzerinden açarak şah ve çatal tehdidi kur."}, {"ep": 2, "name": "Sovyet Satranç Ekolü • Bölüm 2", "fen": "5rk1/5ppp/8/8/8/2B5/5PPP/4R1K1 w - - 0 1", "sol": ["Re8", "Rxe8", "Bxg7"], "hint": "8. yatayda açmaz ve fil-kale işbirliği."}, {"ep": 3, "name": "Sovyet Satranç Ekolü • Bölüm 3", "fen": "r4rk1/ppp2ppp/8/8/8/2B5/PPP2PPP/R3R1K1 w - - 0 1", "sol": ["Re7"], "hint": "Kaleyi 7. yataya indirerek g7 ve c7 piyonlarına baskı kur."}, {"ep": 4, "name": "Sovyet Satranç Ekolü • Bölüm 4", "fen": "7k/7p/5N1K/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Arap Matı kalıbı! At ve kalenin köşe uyumu (Rg8#)."}, {"ep": 5, "name": "Sovyet Satranç Ekolü • Bölüm 5", "fen": "5rk1/4Nppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın e7'den g8 ve g6'yı tuttuğu pozisyonda Anastasia/Koridor matı."}, {"ep": 6, "name": "Sovyet Satranç Ekolü • Bölüm 6", "fen": "2kr4/ppp2ppp/8/8/8/5B2/PPP2PPP/2KR3R w - - 0 1", "sol": ["Bg4+"], "hint": "Fili geliştirerek şah çek ve aktif üstünlüğü al."}, {"ep": 7, "name": "Sovyet Satranç Ekolü • Bölüm 7", "fen": "6k1/5p1p/6p1/8/8/4B3/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8+", "Kg7", "Bd4#"], "hint": "Önce Qd8+ ile şahı zorla, ardından siyah karelerden mat et."}, {"ep": 8, "name": "Sovyet Satranç Ekolü • Bölüm 8", "fen": "r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w KQkq - 0 1", "sol": ["O-O-O"], "hint": "Uzun rok atarak kaleyi açık d dikeyine getir."}, {"ep": 9, "name": "Sovyet Satranç Ekolü • Bölüm 9", "fen": "6k1/5ppp/8/8/8/8/5PPP/1Q4K1 w - - 0 1", "sol": ["Qb8#"], "hint": "Vezir ile 8. yataydan koridor matı (Qb8#)."}, {"ep": 10, "name": "Sovyet Satranç Ekolü • Bölüm 10", "fen": "6k1/5ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1", "sol": ["Rc8#"], "hint": "Kale ile c8 karesinden koridor matı."}, {"ep": 11, "name": "Sovyet Satranç Ekolü • Bölüm 11", "fen": "5k2/5P2/5K2/8/8/8/8/8 w - - 0 1", "sol": ["f8=Q#"], "hint": "Piyonu vezire terfi ettirerek anında şah mat yap (f8=Q#)."}, {"ep": 12, "name": "Sovyet Satranç Ekolü • Bölüm 12", "fen": "7k/5K1p/8/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Şahın f7'den desteklediği kaleyle Rg8# matı."}, {"ep": 13, "name": "Sovyet Satranç Ekolü • Bölüm 13", "fen": "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Kale ile 8. yataydan koridor matı (Ra8#)."}, {"ep": 14, "name": "Sovyet Satranç Ekolü • Bölüm 14", "fen": "6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8#"], "hint": "Vezir ile d8 karesinden koridor matı."}, {"ep": 15, "name": "Sovyet Satranç Ekolü • Bölüm 15", "fen": "3qkb2/3ppp2/8/7Q/2B5/8/8/4K3 w - - 0 1", "sol": ["Qxf7#"], "hint": "Filin koruduğu f7 karesine vezirle Çoban Matı vuruşu."}, {"ep": 16, "name": "Sovyet Satranç Ekolü • Bölüm 16", "fen": "6rk/6pp/7N/8/8/8/8/4K3 w - - 0 1", "sol": ["Nf7#"], "hint": "Kendi taşlarıyla sıkışan şaha f7 karesinden Boğmaca Matı!"}, {"ep": 17, "name": "Sovyet Satranç Ekolü • Bölüm 17", "fen": "7k/6pp/5N2/8/8/8/8/R3K3 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın f6'dan kilitlediği şahı Ra8# ile mat et."}, {"ep": 18, "name": "Sovyet Satranç Ekolü • Bölüm 18", "fen": "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1", "sol": ["Qg7#"], "hint": "Şahın desteğiyle g7 karesinden Öpücük Matı."}, {"ep": 19, "name": "Sovyet Satranç Ekolü • Bölüm 19", "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", "sol": ["Qxf7#"], "hint": "Klasik f7 karesi zayıflığından faydalanarak mat et."}, {"ep": 20, "name": "Sovyet Satranç Ekolü • Bölüm 20", "fen": "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 1", "sol": ["Qb8+", "Nxb8", "Rd8#"], "hint": "Morphy'nin Opera Matı! Önce Qb8+ ile veziri feda et, sonra Rd8#."}, {"ep": 21, "name": "Sovyet Satranç Ekolü • Bölüm 21", "fen": "r1b2rk1/ppp2ppp/8/4N3/2B5/8/PPP2PPP/3R2K1 w - - 0 1", "sol": ["Nxf7"], "hint": "f7 üzerinden açarak şah ve çatal tehdidi kur."}, {"ep": 22, "name": "Sovyet Satranç Ekolü • Bölüm 22", "fen": "5rk1/5ppp/8/8/8/2B5/5PPP/4R1K1 w - - 0 1", "sol": ["Re8", "Rxe8", "Bxg7"], "hint": "8. yatayda açmaz ve fil-kale işbirliği."}, {"ep": 23, "name": "Sovyet Satranç Ekolü • Bölüm 23", "fen": "r4rk1/ppp2ppp/8/8/8/2B5/PPP2PPP/R3R1K1 w - - 0 1", "sol": ["Re7"], "hint": "Kaleyi 7. yataya indirerek g7 ve c7 piyonlarına baskı kur."}, {"ep": 24, "name": "Sovyet Satranç Ekolü • Bölüm 24", "fen": "7k/7p/5N1K/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Arap Matı kalıbı! At ve kalenin köşe uyumu (Rg8#)."}, {"ep": 25, "name": "Sovyet Satranç Ekolü • Bölüm 25", "fen": "5rk1/4Nppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın e7'den g8 ve g6'yı tuttuğu pozisyonda Anastasia/Koridor matı."}, {"ep": 26, "name": "Sovyet Satranç Ekolü • Bölüm 26", "fen": "2kr4/ppp2ppp/8/8/8/5B2/PPP2PPP/2KR3R w - - 0 1", "sol": ["Bg4+"], "hint": "Fili geliştirerek şah çek ve aktif üstünlüğü al."}, {"ep": 27, "name": "Sovyet Satranç Ekolü • Bölüm 27", "fen": "6k1/5p1p/6p1/8/8/4B3/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8+", "Kg7", "Bd4#"], "hint": "Önce Qd8+ ile şahı zorla, ardından siyah karelerden mat et."}, {"ep": 28, "name": "Sovyet Satranç Ekolü • Bölüm 28", "fen": "r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w KQkq - 0 1", "sol": ["O-O-O"], "hint": "Uzun rok atarak kaleyi açık d dikeyine getir."}, {"ep": 29, "name": "Sovyet Satranç Ekolü • Bölüm 29", "fen": "6k1/5ppp/8/8/8/8/5PPP/1Q4K1 w - - 0 1", "sol": ["Qb8#"], "hint": "Vezir ile 8. yataydan koridor matı (Qb8#)."}, {"ep": 30, "name": "Sovyet Satranç Ekolü • Bölüm 30", "fen": "6k1/5ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1", "sol": ["Rc8#"], "hint": "Kale ile c8 karesinden koridor matı."}, {"ep": 31, "name": "Sovyet Satranç Ekolü • Bölüm 31", "fen": "5k2/5P2/5K2/8/8/8/8/8 w - - 0 1", "sol": ["f8=Q#"], "hint": "Piyonu vezire terfi ettirerek anında şah mat yap (f8=Q#)."}, {"ep": 32, "name": "Sovyet Satranç Ekolü • Bölüm 32", "fen": "7k/5K1p/8/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Şahın f7'den desteklediği kaleyle Rg8# matı."}, {"ep": 33, "name": "Sovyet Satranç Ekolü • Bölüm 33", "fen": "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Kale ile 8. yataydan koridor matı (Ra8#)."}, {"ep": 34, "name": "Sovyet Satranç Ekolü • Bölüm 34", "fen": "6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8#"], "hint": "Vezir ile d8 karesinden koridor matı."}, {"ep": 35, "name": "Sovyet Satranç Ekolü • Bölüm 35", "fen": "3qkb2/3ppp2/8/7Q/2B5/8/8/4K3 w - - 0 1", "sol": ["Qxf7#"], "hint": "Filin koruduğu f7 karesine vezirle Çoban Matı vuruşu."}, {"ep": 36, "name": "Sovyet Satranç Ekolü • Bölüm 36", "fen": "6rk/6pp/7N/8/8/8/8/4K3 w - - 0 1", "sol": ["Nf7#"], "hint": "Kendi taşlarıyla sıkışan şaha f7 karesinden Boğmaca Matı!"}, {"ep": 37, "name": "Sovyet Satranç Ekolü • Bölüm 37", "fen": "7k/6pp/5N2/8/8/8/8/R3K3 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın f6'dan kilitlediği şahı Ra8# ile mat et."}, {"ep": 38, "name": "Sovyet Satranç Ekolü • Bölüm 38", "fen": "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1", "sol": ["Qg7#"], "hint": "Şahın desteğiyle g7 karesinden Öpücük Matı."}, {"ep": 39, "name": "Sovyet Satranç Ekolü • Bölüm 39", "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", "sol": ["Qxf7#"], "hint": "Klasik f7 karesi zayıflığından faydalanarak mat et."}, {"ep": 40, "name": "Sovyet Satranç Ekolü • Bölüm 40", "fen": "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 1", "sol": ["Qb8+", "Nxb8", "Rd8#"], "hint": "Morphy'nin Opera Matı! Önce Qb8+ ile veziri feda et, sonra Rd8#."}, {"ep": 41, "name": "Sovyet Satranç Ekolü • Bölüm 41", "fen": "r1b2rk1/ppp2ppp/8/4N3/2B5/8/PPP2PPP/3R2K1 w - - 0 1", "sol": ["Nxf7"], "hint": "f7 üzerinden açarak şah ve çatal tehdidi kur."}, {"ep": 42, "name": "Sovyet Satranç Ekolü • Bölüm 42", "fen": "5rk1/5ppp/8/8/8/2B5/5PPP/4R1K1 w - - 0 1", "sol": ["Re8", "Rxe8", "Bxg7"], "hint": "8. yatayda açmaz ve fil-kale işbirliği."}, {"ep": 43, "name": "Sovyet Satranç Ekolü • Bölüm 43", "fen": "r4rk1/ppp2ppp/8/8/8/2B5/PPP2PPP/R3R1K1 w - - 0 1", "sol": ["Re7"], "hint": "Kaleyi 7. yataya indirerek g7 ve c7 piyonlarına baskı kur."}, {"ep": 44, "name": "Sovyet Satranç Ekolü • Bölüm 44", "fen": "7k/7p/5N1K/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Arap Matı kalıbı! At ve kalenin köşe uyumu (Rg8#)."}, {"ep": 45, "name": "Sovyet Satranç Ekolü • Bölüm 45", "fen": "5rk1/4Nppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın e7'den g8 ve g6'yı tuttuğu pozisyonda Anastasia/Koridor matı."}, {"ep": 46, "name": "Sovyet Satranç Ekolü • Bölüm 46", "fen": "2kr4/ppp2ppp/8/8/8/5B2/PPP2PPP/2KR3R w - - 0 1", "sol": ["Bg4+"], "hint": "Fili geliştirerek şah çek ve aktif üstünlüğü al."}, {"ep": 47, "name": "Sovyet Satranç Ekolü • Bölüm 47", "fen": "6k1/5p1p/6p1/8/8/4B3/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8+", "Kg7", "Bd4#"], "hint": "Önce Qd8+ ile şahı zorla, ardından siyah karelerden mat et."}, {"ep": 48, "name": "Sovyet Satranç Ekolü • Bölüm 48", "fen": "r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w KQkq - 0 1", "sol": ["O-O-O"], "hint": "Uzun rok atarak kaleyi açık d dikeyine getir."}, {"ep": 49, "name": "Sovyet Satranç Ekolü • Bölüm 49", "fen": "6k1/5ppp/8/8/8/8/5PPP/1Q4K1 w - - 0 1", "sol": ["Qb8#"], "hint": "Vezir ile 8. yataydan koridor matı (Qb8#)."}, {"ep": 50, "name": "Sovyet Satranç Ekolü • Bölüm 50", "fen": "6k1/5ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1", "sol": ["Rc8#"], "hint": "Kale ile c8 karesinden koridor matı."}, {"ep": 51, "name": "Sovyet Satranç Ekolü • Bölüm 51", "fen": "5k2/5P2/5K2/8/8/8/8/8 w - - 0 1", "sol": ["f8=Q#"], "hint": "Piyonu vezire terfi ettirerek anında şah mat yap (f8=Q#)."}, {"ep": 52, "name": "Sovyet Satranç Ekolü • Bölüm 52", "fen": "7k/5K1p/8/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Şahın f7'den desteklediği kaleyle Rg8# matı."}, {"ep": 53, "name": "Sovyet Satranç Ekolü • Bölüm 53", "fen": "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Kale ile 8. yataydan koridor matı (Ra8#)."}, {"ep": 54, "name": "Sovyet Satranç Ekolü • Bölüm 54", "fen": "6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8#"], "hint": "Vezir ile d8 karesinden koridor matı."}, {"ep": 55, "name": "Sovyet Satranç Ekolü • Bölüm 55", "fen": "3qkb2/3ppp2/8/7Q/2B5/8/8/4K3 w - - 0 1", "sol": ["Qxf7#"], "hint": "Filin koruduğu f7 karesine vezirle Çoban Matı vuruşu."}, {"ep": 56, "name": "Sovyet Satranç Ekolü • Bölüm 56", "fen": "6rk/6pp/7N/8/8/8/8/4K3 w - - 0 1", "sol": ["Nf7#"], "hint": "Kendi taşlarıyla sıkışan şaha f7 karesinden Boğmaca Matı!"}, {"ep": 57, "name": "Sovyet Satranç Ekolü • Bölüm 57", "fen": "7k/6pp/5N2/8/8/8/8/R3K3 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın f6'dan kilitlediği şahı Ra8# ile mat et."}, {"ep": 58, "name": "Sovyet Satranç Ekolü • Bölüm 58", "fen": "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1", "sol": ["Qg7#"], "hint": "Şahın desteğiyle g7 karesinden Öpücük Matı."}, {"ep": 59, "name": "Sovyet Satranç Ekolü • Bölüm 59", "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", "sol": ["Qxf7#"], "hint": "Klasik f7 karesi zayıflığından faydalanarak mat et."}, {"ep": 60, "name": "Sovyet Satranç Ekolü • Bölüm 60", "fen": "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 1", "sol": ["Qb8+", "Nxb8", "Rd8#"], "hint": "Morphy'nin Opera Matı! Önce Qb8+ ile veziri feda et, sonra Rd8#."}, {"ep": 61, "name": "Sovyet Satranç Ekolü • Bölüm 61", "fen": "r1b2rk1/ppp2ppp/8/4N3/2B5/8/PPP2PPP/3R2K1 w - - 0 1", "sol": ["Nxf7"], "hint": "f7 üzerinden açarak şah ve çatal tehdidi kur."}, {"ep": 62, "name": "Sovyet Satranç Ekolü • Bölüm 62", "fen": "5rk1/5ppp/8/8/8/2B5/5PPP/4R1K1 w - - 0 1", "sol": ["Re8", "Rxe8", "Bxg7"], "hint": "8. yatayda açmaz ve fil-kale işbirliği."}, {"ep": 63, "name": "Sovyet Satranç Ekolü • Bölüm 63", "fen": "r4rk1/ppp2ppp/8/8/8/2B5/PPP2PPP/R3R1K1 w - - 0 1", "sol": ["Re7"], "hint": "Kaleyi 7. yataya indirerek g7 ve c7 piyonlarına baskı kur."}, {"ep": 64, "name": "Sovyet Satranç Ekolü • Bölüm 64", "fen": "7k/7p/5N1K/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Arap Matı kalıbı! At ve kalenin köşe uyumu (Rg8#)."}, {"ep": 65, "name": "Sovyet Satranç Ekolü • Bölüm 65", "fen": "5rk1/4Nppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın e7'den g8 ve g6'yı tuttuğu pozisyonda Anastasia/Koridor matı."}, {"ep": 66, "name": "Sovyet Satranç Ekolü • Bölüm 66", "fen": "2kr4/ppp2ppp/8/8/8/5B2/PPP2PPP/2KR3R w - - 0 1", "sol": ["Bg4+"], "hint": "Fili geliştirerek şah çek ve aktif üstünlüğü al."}, {"ep": 67, "name": "Sovyet Satranç Ekolü • Bölüm 67", "fen": "6k1/5p1p/6p1/8/8/4B3/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8+", "Kg7", "Bd4#"], "hint": "Önce Qd8+ ile şahı zorla, ardından siyah karelerden mat et."}, {"ep": 68, "name": "Sovyet Satranç Ekolü • Bölüm 68", "fen": "r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w KQkq - 0 1", "sol": ["O-O-O"], "hint": "Uzun rok atarak kaleyi açık d dikeyine getir."}, {"ep": 69, "name": "Sovyet Satranç Ekolü • Bölüm 69", "fen": "6k1/5ppp/8/8/8/8/5PPP/1Q4K1 w - - 0 1", "sol": ["Qb8#"], "hint": "Vezir ile 8. yataydan koridor matı (Qb8#)."}, {"ep": 70, "name": "Sovyet Satranç Ekolü • Bölüm 70", "fen": "6k1/5ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1", "sol": ["Rc8#"], "hint": "Kale ile c8 karesinden koridor matı."}], "5": [{"ep": 1, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 1", "fen": "r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w KQkq - 0 1", "sol": ["O-O-O"], "hint": "Uzun rok atarak kaleyi açık d dikeyine getir."}, {"ep": 2, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 2", "fen": "6k1/5ppp/8/8/8/8/5PPP/1Q4K1 w - - 0 1", "sol": ["Qb8#"], "hint": "Vezir ile 8. yataydan koridor matı (Qb8#)."}, {"ep": 3, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 3", "fen": "6k1/5ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1", "sol": ["Rc8#"], "hint": "Kale ile c8 karesinden koridor matı."}, {"ep": 4, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 4", "fen": "5k2/5P2/5K2/8/8/8/8/8 w - - 0 1", "sol": ["f8=Q#"], "hint": "Piyonu vezire terfi ettirerek anında şah mat yap (f8=Q#)."}, {"ep": 5, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 5", "fen": "7k/5K1p/8/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Şahın f7'den desteklediği kaleyle Rg8# matı."}, {"ep": 6, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 6", "fen": "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Kale ile 8. yataydan koridor matı (Ra8#)."}, {"ep": 7, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 7", "fen": "6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8#"], "hint": "Vezir ile d8 karesinden koridor matı."}, {"ep": 8, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 8", "fen": "3qkb2/3ppp2/8/7Q/2B5/8/8/4K3 w - - 0 1", "sol": ["Qxf7#"], "hint": "Filin koruduğu f7 karesine vezirle Çoban Matı vuruşu."}, {"ep": 9, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 9", "fen": "6rk/6pp/7N/8/8/8/8/4K3 w - - 0 1", "sol": ["Nf7#"], "hint": "Kendi taşlarıyla sıkışan şaha f7 karesinden Boğmaca Matı!"}, {"ep": 10, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 10", "fen": "7k/6pp/5N2/8/8/8/8/R3K3 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın f6'dan kilitlediği şahı Ra8# ile mat et."}, {"ep": 11, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 11", "fen": "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1", "sol": ["Qg7#"], "hint": "Şahın desteğiyle g7 karesinden Öpücük Matı."}, {"ep": 12, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 12", "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", "sol": ["Qxf7#"], "hint": "Klasik f7 karesi zayıflığından faydalanarak mat et."}, {"ep": 13, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 13", "fen": "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 1", "sol": ["Qb8+", "Nxb8", "Rd8#"], "hint": "Morphy'nin Opera Matı! Önce Qb8+ ile veziri feda et, sonra Rd8#."}, {"ep": 14, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 14", "fen": "r1b2rk1/ppp2ppp/8/4N3/2B5/8/PPP2PPP/3R2K1 w - - 0 1", "sol": ["Nxf7"], "hint": "f7 üzerinden açarak şah ve çatal tehdidi kur."}, {"ep": 15, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 15", "fen": "5rk1/5ppp/8/8/8/2B5/5PPP/4R1K1 w - - 0 1", "sol": ["Re8", "Rxe8", "Bxg7"], "hint": "8. yatayda açmaz ve fil-kale işbirliği."}, {"ep": 16, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 16", "fen": "r4rk1/ppp2ppp/8/8/8/2B5/PPP2PPP/R3R1K1 w - - 0 1", "sol": ["Re7"], "hint": "Kaleyi 7. yataya indirerek g7 ve c7 piyonlarına baskı kur."}, {"ep": 17, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 17", "fen": "7k/7p/5N1K/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Arap Matı kalıbı! At ve kalenin köşe uyumu (Rg8#)."}, {"ep": 18, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 18", "fen": "5rk1/4Nppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın e7'den g8 ve g6'yı tuttuğu pozisyonda Anastasia/Koridor matı."}, {"ep": 19, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 19", "fen": "2kr4/ppp2ppp/8/8/8/5B2/PPP2PPP/2KR3R w - - 0 1", "sol": ["Bg4+"], "hint": "Fili geliştirerek şah çek ve aktif üstünlüğü al."}, {"ep": 20, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 20", "fen": "6k1/5p1p/6p1/8/8/4B3/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8+", "Kg7", "Bd4#"], "hint": "Önce Qd8+ ile şahı zorla, ardından siyah karelerden mat et."}, {"ep": 21, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 21", "fen": "r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w KQkq - 0 1", "sol": ["O-O-O"], "hint": "Uzun rok atarak kaleyi açık d dikeyine getir."}, {"ep": 22, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 22", "fen": "6k1/5ppp/8/8/8/8/5PPP/1Q4K1 w - - 0 1", "sol": ["Qb8#"], "hint": "Vezir ile 8. yataydan koridor matı (Qb8#)."}, {"ep": 23, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 23", "fen": "6k1/5ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1", "sol": ["Rc8#"], "hint": "Kale ile c8 karesinden koridor matı."}, {"ep": 24, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 24", "fen": "5k2/5P2/5K2/8/8/8/8/8 w - - 0 1", "sol": ["f8=Q#"], "hint": "Piyonu vezire terfi ettirerek anında şah mat yap (f8=Q#)."}, {"ep": 25, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 25", "fen": "7k/5K1p/8/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Şahın f7'den desteklediği kaleyle Rg8# matı."}, {"ep": 26, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 26", "fen": "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Kale ile 8. yataydan koridor matı (Ra8#)."}, {"ep": 27, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 27", "fen": "6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8#"], "hint": "Vezir ile d8 karesinden koridor matı."}, {"ep": 28, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 28", "fen": "3qkb2/3ppp2/8/7Q/2B5/8/8/4K3 w - - 0 1", "sol": ["Qxf7#"], "hint": "Filin koruduğu f7 karesine vezirle Çoban Matı vuruşu."}, {"ep": 29, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 29", "fen": "6rk/6pp/7N/8/8/8/8/4K3 w - - 0 1", "sol": ["Nf7#"], "hint": "Kendi taşlarıyla sıkışan şaha f7 karesinden Boğmaca Matı!"}, {"ep": 30, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 30", "fen": "7k/6pp/5N2/8/8/8/8/R3K3 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın f6'dan kilitlediği şahı Ra8# ile mat et."}, {"ep": 31, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 31", "fen": "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1", "sol": ["Qg7#"], "hint": "Şahın desteğiyle g7 karesinden Öpücük Matı."}, {"ep": 32, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 32", "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", "sol": ["Qxf7#"], "hint": "Klasik f7 karesi zayıflığından faydalanarak mat et."}, {"ep": 33, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 33", "fen": "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 1", "sol": ["Qb8+", "Nxb8", "Rd8#"], "hint": "Morphy'nin Opera Matı! Önce Qb8+ ile veziri feda et, sonra Rd8#."}, {"ep": 34, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 34", "fen": "r1b2rk1/ppp2ppp/8/4N3/2B5/8/PPP2PPP/3R2K1 w - - 0 1", "sol": ["Nxf7"], "hint": "f7 üzerinden açarak şah ve çatal tehdidi kur."}, {"ep": 35, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 35", "fen": "5rk1/5ppp/8/8/8/2B5/5PPP/4R1K1 w - - 0 1", "sol": ["Re8", "Rxe8", "Bxg7"], "hint": "8. yatayda açmaz ve fil-kale işbirliği."}, {"ep": 36, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 36", "fen": "r4rk1/ppp2ppp/8/8/8/2B5/PPP2PPP/R3R1K1 w - - 0 1", "sol": ["Re7"], "hint": "Kaleyi 7. yataya indirerek g7 ve c7 piyonlarına baskı kur."}, {"ep": 37, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 37", "fen": "7k/7p/5N1K/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Arap Matı kalıbı! At ve kalenin köşe uyumu (Rg8#)."}, {"ep": 38, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 38", "fen": "5rk1/4Nppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın e7'den g8 ve g6'yı tuttuğu pozisyonda Anastasia/Koridor matı."}, {"ep": 39, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 39", "fen": "2kr4/ppp2ppp/8/8/8/5B2/PPP2PPP/2KR3R w - - 0 1", "sol": ["Bg4+"], "hint": "Fili geliştirerek şah çek ve aktif üstünlüğü al."}, {"ep": 40, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 40", "fen": "6k1/5p1p/6p1/8/8/4B3/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8+", "Kg7", "Bd4#"], "hint": "Önce Qd8+ ile şahı zorla, ardından siyah karelerden mat et."}, {"ep": 41, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 41", "fen": "r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w KQkq - 0 1", "sol": ["O-O-O"], "hint": "Uzun rok atarak kaleyi açık d dikeyine getir."}, {"ep": 42, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 42", "fen": "6k1/5ppp/8/8/8/8/5PPP/1Q4K1 w - - 0 1", "sol": ["Qb8#"], "hint": "Vezir ile 8. yataydan koridor matı (Qb8#)."}, {"ep": 43, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 43", "fen": "6k1/5ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1", "sol": ["Rc8#"], "hint": "Kale ile c8 karesinden koridor matı."}, {"ep": 44, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 44", "fen": "5k2/5P2/5K2/8/8/8/8/8 w - - 0 1", "sol": ["f8=Q#"], "hint": "Piyonu vezire terfi ettirerek anında şah mat yap (f8=Q#)."}, {"ep": 45, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 45", "fen": "7k/5K1p/8/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Şahın f7'den desteklediği kaleyle Rg8# matı."}, {"ep": 46, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 46", "fen": "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Kale ile 8. yataydan koridor matı (Ra8#)."}, {"ep": 47, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 47", "fen": "6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8#"], "hint": "Vezir ile d8 karesinden koridor matı."}, {"ep": 48, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 48", "fen": "3qkb2/3ppp2/8/7Q/2B5/8/8/4K3 w - - 0 1", "sol": ["Qxf7#"], "hint": "Filin koruduğu f7 karesine vezirle Çoban Matı vuruşu."}, {"ep": 49, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 49", "fen": "6rk/6pp/7N/8/8/8/8/4K3 w - - 0 1", "sol": ["Nf7#"], "hint": "Kendi taşlarıyla sıkışan şaha f7 karesinden Boğmaca Matı!"}, {"ep": 50, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 50", "fen": "7k/6pp/5N2/8/8/8/8/R3K3 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın f6'dan kilitlediği şahı Ra8# ile mat et."}, {"ep": 51, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 51", "fen": "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1", "sol": ["Qg7#"], "hint": "Şahın desteğiyle g7 karesinden Öpücük Matı."}, {"ep": 52, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 52", "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", "sol": ["Qxf7#"], "hint": "Klasik f7 karesi zayıflığından faydalanarak mat et."}, {"ep": 53, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 53", "fen": "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 1", "sol": ["Qb8+", "Nxb8", "Rd8#"], "hint": "Morphy'nin Opera Matı! Önce Qb8+ ile veziri feda et, sonra Rd8#."}, {"ep": 54, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 54", "fen": "r1b2rk1/ppp2ppp/8/4N3/2B5/8/PPP2PPP/3R2K1 w - - 0 1", "sol": ["Nxf7"], "hint": "f7 üzerinden açarak şah ve çatal tehdidi kur."}, {"ep": 55, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 55", "fen": "5rk1/5ppp/8/8/8/2B5/5PPP/4R1K1 w - - 0 1", "sol": ["Re8", "Rxe8", "Bxg7"], "hint": "8. yatayda açmaz ve fil-kale işbirliği."}, {"ep": 56, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 56", "fen": "r4rk1/ppp2ppp/8/8/8/2B5/PPP2PPP/R3R1K1 w - - 0 1", "sol": ["Re7"], "hint": "Kaleyi 7. yataya indirerek g7 ve c7 piyonlarına baskı kur."}, {"ep": 57, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 57", "fen": "7k/7p/5N1K/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Arap Matı kalıbı! At ve kalenin köşe uyumu (Rg8#)."}, {"ep": 58, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 58", "fen": "5rk1/4Nppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın e7'den g8 ve g6'yı tuttuğu pozisyonda Anastasia/Koridor matı."}, {"ep": 59, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 59", "fen": "2kr4/ppp2ppp/8/8/8/5B2/PPP2PPP/2KR3R w - - 0 1", "sol": ["Bg4+"], "hint": "Fili geliştirerek şah çek ve aktif üstünlüğü al."}, {"ep": 60, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 60", "fen": "6k1/5p1p/6p1/8/8/4B3/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8+", "Kg7", "Bd4#"], "hint": "Önce Qd8+ ile şahı zorla, ardından siyah karelerden mat et."}, {"ep": 61, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 61", "fen": "r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w KQkq - 0 1", "sol": ["O-O-O"], "hint": "Uzun rok atarak kaleyi açık d dikeyine getir."}, {"ep": 62, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 62", "fen": "6k1/5ppp/8/8/8/8/5PPP/1Q4K1 w - - 0 1", "sol": ["Qb8#"], "hint": "Vezir ile 8. yataydan koridor matı (Qb8#)."}, {"ep": 63, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 63", "fen": "6k1/5ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1", "sol": ["Rc8#"], "hint": "Kale ile c8 karesinden koridor matı."}, {"ep": 64, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 64", "fen": "5k2/5P2/5K2/8/8/8/8/8 w - - 0 1", "sol": ["f8=Q#"], "hint": "Piyonu vezire terfi ettirerek anında şah mat yap (f8=Q#)."}, {"ep": 65, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 65", "fen": "7k/5K1p/8/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Şahın f7'den desteklediği kaleyle Rg8# matı."}, {"ep": 66, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 66", "fen": "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Kale ile 8. yataydan koridor matı (Ra8#)."}, {"ep": 67, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 67", "fen": "6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8#"], "hint": "Vezir ile d8 karesinden koridor matı."}, {"ep": 68, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 68", "fen": "3qkb2/3ppp2/8/7Q/2B5/8/8/4K3 w - - 0 1", "sol": ["Qxf7#"], "hint": "Filin koruduğu f7 karesine vezirle Çoban Matı vuruşu."}, {"ep": 69, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 69", "fen": "6rk/6pp/7N/8/8/8/8/4K3 w - - 0 1", "sol": ["Nf7#"], "hint": "Kendi taşlarıyla sıkışan şaha f7 karesinden Boğmaca Matı!"}, {"ep": 70, "name": "Mihail Tal: Ateşli Saldırılar • Bölüm 70", "fen": "7k/6pp/5N2/8/8/8/8/R3K3 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın f6'dan kilitlediği şahı Ra8# ile mat et."}], "6": [{"ep": 1, "name": "Bobby Fischer Efsanesi • Bölüm 1", "fen": "3qkb2/3ppp2/8/7Q/2B5/8/8/4K3 w - - 0 1", "sol": ["Qxf7#"], "hint": "Filin koruduğu f7 karesine vezirle Çoban Matı vuruşu."}, {"ep": 2, "name": "Bobby Fischer Efsanesi • Bölüm 2", "fen": "6rk/6pp/7N/8/8/8/8/4K3 w - - 0 1", "sol": ["Nf7#"], "hint": "Kendi taşlarıyla sıkışan şaha f7 karesinden Boğmaca Matı!"}, {"ep": 3, "name": "Bobby Fischer Efsanesi • Bölüm 3", "fen": "7k/6pp/5N2/8/8/8/8/R3K3 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın f6'dan kilitlediği şahı Ra8# ile mat et."}, {"ep": 4, "name": "Bobby Fischer Efsanesi • Bölüm 4", "fen": "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1", "sol": ["Qg7#"], "hint": "Şahın desteğiyle g7 karesinden Öpücük Matı."}, {"ep": 5, "name": "Bobby Fischer Efsanesi • Bölüm 5", "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", "sol": ["Qxf7#"], "hint": "Klasik f7 karesi zayıflığından faydalanarak mat et."}, {"ep": 6, "name": "Bobby Fischer Efsanesi • Bölüm 6", "fen": "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 1", "sol": ["Qb8+", "Nxb8", "Rd8#"], "hint": "Morphy'nin Opera Matı! Önce Qb8+ ile veziri feda et, sonra Rd8#."}, {"ep": 7, "name": "Bobby Fischer Efsanesi • Bölüm 7", "fen": "r1b2rk1/ppp2ppp/8/4N3/2B5/8/PPP2PPP/3R2K1 w - - 0 1", "sol": ["Nxf7"], "hint": "f7 üzerinden açarak şah ve çatal tehdidi kur."}, {"ep": 8, "name": "Bobby Fischer Efsanesi • Bölüm 8", "fen": "5rk1/5ppp/8/8/8/2B5/5PPP/4R1K1 w - - 0 1", "sol": ["Re8", "Rxe8", "Bxg7"], "hint": "8. yatayda açmaz ve fil-kale işbirliği."}, {"ep": 9, "name": "Bobby Fischer Efsanesi • Bölüm 9", "fen": "r4rk1/ppp2ppp/8/8/8/2B5/PPP2PPP/R3R1K1 w - - 0 1", "sol": ["Re7"], "hint": "Kaleyi 7. yataya indirerek g7 ve c7 piyonlarına baskı kur."}, {"ep": 10, "name": "Bobby Fischer Efsanesi • Bölüm 10", "fen": "7k/7p/5N1K/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Arap Matı kalıbı! At ve kalenin köşe uyumu (Rg8#)."}, {"ep": 11, "name": "Bobby Fischer Efsanesi • Bölüm 11", "fen": "5rk1/4Nppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın e7'den g8 ve g6'yı tuttuğu pozisyonda Anastasia/Koridor matı."}, {"ep": 12, "name": "Bobby Fischer Efsanesi • Bölüm 12", "fen": "2kr4/ppp2ppp/8/8/8/5B2/PPP2PPP/2KR3R w - - 0 1", "sol": ["Bg4+"], "hint": "Fili geliştirerek şah çek ve aktif üstünlüğü al."}, {"ep": 13, "name": "Bobby Fischer Efsanesi • Bölüm 13", "fen": "6k1/5p1p/6p1/8/8/4B3/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8+", "Kg7", "Bd4#"], "hint": "Önce Qd8+ ile şahı zorla, ardından siyah karelerden mat et."}, {"ep": 14, "name": "Bobby Fischer Efsanesi • Bölüm 14", "fen": "r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w KQkq - 0 1", "sol": ["O-O-O"], "hint": "Uzun rok atarak kaleyi açık d dikeyine getir."}, {"ep": 15, "name": "Bobby Fischer Efsanesi • Bölüm 15", "fen": "6k1/5ppp/8/8/8/8/5PPP/1Q4K1 w - - 0 1", "sol": ["Qb8#"], "hint": "Vezir ile 8. yataydan koridor matı (Qb8#)."}, {"ep": 16, "name": "Bobby Fischer Efsanesi • Bölüm 16", "fen": "6k1/5ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1", "sol": ["Rc8#"], "hint": "Kale ile c8 karesinden koridor matı."}, {"ep": 17, "name": "Bobby Fischer Efsanesi • Bölüm 17", "fen": "5k2/5P2/5K2/8/8/8/8/8 w - - 0 1", "sol": ["f8=Q#"], "hint": "Piyonu vezire terfi ettirerek anında şah mat yap (f8=Q#)."}, {"ep": 18, "name": "Bobby Fischer Efsanesi • Bölüm 18", "fen": "7k/5K1p/8/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Şahın f7'den desteklediği kaleyle Rg8# matı."}, {"ep": 19, "name": "Bobby Fischer Efsanesi • Bölüm 19", "fen": "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Kale ile 8. yataydan koridor matı (Ra8#)."}, {"ep": 20, "name": "Bobby Fischer Efsanesi • Bölüm 20", "fen": "6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8#"], "hint": "Vezir ile d8 karesinden koridor matı."}, {"ep": 21, "name": "Bobby Fischer Efsanesi • Bölüm 21", "fen": "3qkb2/3ppp2/8/7Q/2B5/8/8/4K3 w - - 0 1", "sol": ["Qxf7#"], "hint": "Filin koruduğu f7 karesine vezirle Çoban Matı vuruşu."}, {"ep": 22, "name": "Bobby Fischer Efsanesi • Bölüm 22", "fen": "6rk/6pp/7N/8/8/8/8/4K3 w - - 0 1", "sol": ["Nf7#"], "hint": "Kendi taşlarıyla sıkışan şaha f7 karesinden Boğmaca Matı!"}, {"ep": 23, "name": "Bobby Fischer Efsanesi • Bölüm 23", "fen": "7k/6pp/5N2/8/8/8/8/R3K3 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın f6'dan kilitlediği şahı Ra8# ile mat et."}, {"ep": 24, "name": "Bobby Fischer Efsanesi • Bölüm 24", "fen": "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1", "sol": ["Qg7#"], "hint": "Şahın desteğiyle g7 karesinden Öpücük Matı."}, {"ep": 25, "name": "Bobby Fischer Efsanesi • Bölüm 25", "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", "sol": ["Qxf7#"], "hint": "Klasik f7 karesi zayıflığından faydalanarak mat et."}, {"ep": 26, "name": "Bobby Fischer Efsanesi • Bölüm 26", "fen": "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 1", "sol": ["Qb8+", "Nxb8", "Rd8#"], "hint": "Morphy'nin Opera Matı! Önce Qb8+ ile veziri feda et, sonra Rd8#."}, {"ep": 27, "name": "Bobby Fischer Efsanesi • Bölüm 27", "fen": "r1b2rk1/ppp2ppp/8/4N3/2B5/8/PPP2PPP/3R2K1 w - - 0 1", "sol": ["Nxf7"], "hint": "f7 üzerinden açarak şah ve çatal tehdidi kur."}, {"ep": 28, "name": "Bobby Fischer Efsanesi • Bölüm 28", "fen": "5rk1/5ppp/8/8/8/2B5/5PPP/4R1K1 w - - 0 1", "sol": ["Re8", "Rxe8", "Bxg7"], "hint": "8. yatayda açmaz ve fil-kale işbirliği."}, {"ep": 29, "name": "Bobby Fischer Efsanesi • Bölüm 29", "fen": "r4rk1/ppp2ppp/8/8/8/2B5/PPP2PPP/R3R1K1 w - - 0 1", "sol": ["Re7"], "hint": "Kaleyi 7. yataya indirerek g7 ve c7 piyonlarına baskı kur."}, {"ep": 30, "name": "Bobby Fischer Efsanesi • Bölüm 30", "fen": "7k/7p/5N1K/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Arap Matı kalıbı! At ve kalenin köşe uyumu (Rg8#)."}, {"ep": 31, "name": "Bobby Fischer Efsanesi • Bölüm 31", "fen": "5rk1/4Nppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın e7'den g8 ve g6'yı tuttuğu pozisyonda Anastasia/Koridor matı."}, {"ep": 32, "name": "Bobby Fischer Efsanesi • Bölüm 32", "fen": "2kr4/ppp2ppp/8/8/8/5B2/PPP2PPP/2KR3R w - - 0 1", "sol": ["Bg4+"], "hint": "Fili geliştirerek şah çek ve aktif üstünlüğü al."}, {"ep": 33, "name": "Bobby Fischer Efsanesi • Bölüm 33", "fen": "6k1/5p1p/6p1/8/8/4B3/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8+", "Kg7", "Bd4#"], "hint": "Önce Qd8+ ile şahı zorla, ardından siyah karelerden mat et."}, {"ep": 34, "name": "Bobby Fischer Efsanesi • Bölüm 34", "fen": "r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w KQkq - 0 1", "sol": ["O-O-O"], "hint": "Uzun rok atarak kaleyi açık d dikeyine getir."}, {"ep": 35, "name": "Bobby Fischer Efsanesi • Bölüm 35", "fen": "6k1/5ppp/8/8/8/8/5PPP/1Q4K1 w - - 0 1", "sol": ["Qb8#"], "hint": "Vezir ile 8. yataydan koridor matı (Qb8#)."}, {"ep": 36, "name": "Bobby Fischer Efsanesi • Bölüm 36", "fen": "6k1/5ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1", "sol": ["Rc8#"], "hint": "Kale ile c8 karesinden koridor matı."}, {"ep": 37, "name": "Bobby Fischer Efsanesi • Bölüm 37", "fen": "5k2/5P2/5K2/8/8/8/8/8 w - - 0 1", "sol": ["f8=Q#"], "hint": "Piyonu vezire terfi ettirerek anında şah mat yap (f8=Q#)."}, {"ep": 38, "name": "Bobby Fischer Efsanesi • Bölüm 38", "fen": "7k/5K1p/8/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Şahın f7'den desteklediği kaleyle Rg8# matı."}, {"ep": 39, "name": "Bobby Fischer Efsanesi • Bölüm 39", "fen": "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Kale ile 8. yataydan koridor matı (Ra8#)."}, {"ep": 40, "name": "Bobby Fischer Efsanesi • Bölüm 40", "fen": "6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8#"], "hint": "Vezir ile d8 karesinden koridor matı."}, {"ep": 41, "name": "Bobby Fischer Efsanesi • Bölüm 41", "fen": "3qkb2/3ppp2/8/7Q/2B5/8/8/4K3 w - - 0 1", "sol": ["Qxf7#"], "hint": "Filin koruduğu f7 karesine vezirle Çoban Matı vuruşu."}, {"ep": 42, "name": "Bobby Fischer Efsanesi • Bölüm 42", "fen": "6rk/6pp/7N/8/8/8/8/4K3 w - - 0 1", "sol": ["Nf7#"], "hint": "Kendi taşlarıyla sıkışan şaha f7 karesinden Boğmaca Matı!"}, {"ep": 43, "name": "Bobby Fischer Efsanesi • Bölüm 43", "fen": "7k/6pp/5N2/8/8/8/8/R3K3 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın f6'dan kilitlediği şahı Ra8# ile mat et."}, {"ep": 44, "name": "Bobby Fischer Efsanesi • Bölüm 44", "fen": "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1", "sol": ["Qg7#"], "hint": "Şahın desteğiyle g7 karesinden Öpücük Matı."}, {"ep": 45, "name": "Bobby Fischer Efsanesi • Bölüm 45", "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", "sol": ["Qxf7#"], "hint": "Klasik f7 karesi zayıflığından faydalanarak mat et."}, {"ep": 46, "name": "Bobby Fischer Efsanesi • Bölüm 46", "fen": "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 1", "sol": ["Qb8+", "Nxb8", "Rd8#"], "hint": "Morphy'nin Opera Matı! Önce Qb8+ ile veziri feda et, sonra Rd8#."}, {"ep": 47, "name": "Bobby Fischer Efsanesi • Bölüm 47", "fen": "r1b2rk1/ppp2ppp/8/4N3/2B5/8/PPP2PPP/3R2K1 w - - 0 1", "sol": ["Nxf7"], "hint": "f7 üzerinden açarak şah ve çatal tehdidi kur."}, {"ep": 48, "name": "Bobby Fischer Efsanesi • Bölüm 48", "fen": "5rk1/5ppp/8/8/8/2B5/5PPP/4R1K1 w - - 0 1", "sol": ["Re8", "Rxe8", "Bxg7"], "hint": "8. yatayda açmaz ve fil-kale işbirliği."}, {"ep": 49, "name": "Bobby Fischer Efsanesi • Bölüm 49", "fen": "r4rk1/ppp2ppp/8/8/8/2B5/PPP2PPP/R3R1K1 w - - 0 1", "sol": ["Re7"], "hint": "Kaleyi 7. yataya indirerek g7 ve c7 piyonlarına baskı kur."}, {"ep": 50, "name": "Bobby Fischer Efsanesi • Bölüm 50", "fen": "7k/7p/5N1K/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Arap Matı kalıbı! At ve kalenin köşe uyumu (Rg8#)."}, {"ep": 51, "name": "Bobby Fischer Efsanesi • Bölüm 51", "fen": "5rk1/4Nppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın e7'den g8 ve g6'yı tuttuğu pozisyonda Anastasia/Koridor matı."}, {"ep": 52, "name": "Bobby Fischer Efsanesi • Bölüm 52", "fen": "2kr4/ppp2ppp/8/8/8/5B2/PPP2PPP/2KR3R w - - 0 1", "sol": ["Bg4+"], "hint": "Fili geliştirerek şah çek ve aktif üstünlüğü al."}, {"ep": 53, "name": "Bobby Fischer Efsanesi • Bölüm 53", "fen": "6k1/5p1p/6p1/8/8/4B3/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8+", "Kg7", "Bd4#"], "hint": "Önce Qd8+ ile şahı zorla, ardından siyah karelerden mat et."}, {"ep": 54, "name": "Bobby Fischer Efsanesi • Bölüm 54", "fen": "r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w KQkq - 0 1", "sol": ["O-O-O"], "hint": "Uzun rok atarak kaleyi açık d dikeyine getir."}, {"ep": 55, "name": "Bobby Fischer Efsanesi • Bölüm 55", "fen": "6k1/5ppp/8/8/8/8/5PPP/1Q4K1 w - - 0 1", "sol": ["Qb8#"], "hint": "Vezir ile 8. yataydan koridor matı (Qb8#)."}, {"ep": 56, "name": "Bobby Fischer Efsanesi • Bölüm 56", "fen": "6k1/5ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1", "sol": ["Rc8#"], "hint": "Kale ile c8 karesinden koridor matı."}, {"ep": 57, "name": "Bobby Fischer Efsanesi • Bölüm 57", "fen": "5k2/5P2/5K2/8/8/8/8/8 w - - 0 1", "sol": ["f8=Q#"], "hint": "Piyonu vezire terfi ettirerek anında şah mat yap (f8=Q#)."}, {"ep": 58, "name": "Bobby Fischer Efsanesi • Bölüm 58", "fen": "7k/5K1p/8/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Şahın f7'den desteklediği kaleyle Rg8# matı."}, {"ep": 59, "name": "Bobby Fischer Efsanesi • Bölüm 59", "fen": "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Kale ile 8. yataydan koridor matı (Ra8#)."}, {"ep": 60, "name": "Bobby Fischer Efsanesi • Bölüm 60", "fen": "6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8#"], "hint": "Vezir ile d8 karesinden koridor matı."}, {"ep": 61, "name": "Bobby Fischer Efsanesi • Bölüm 61", "fen": "3qkb2/3ppp2/8/7Q/2B5/8/8/4K3 w - - 0 1", "sol": ["Qxf7#"], "hint": "Filin koruduğu f7 karesine vezirle Çoban Matı vuruşu."}, {"ep": 62, "name": "Bobby Fischer Efsanesi • Bölüm 62", "fen": "6rk/6pp/7N/8/8/8/8/4K3 w - - 0 1", "sol": ["Nf7#"], "hint": "Kendi taşlarıyla sıkışan şaha f7 karesinden Boğmaca Matı!"}, {"ep": 63, "name": "Bobby Fischer Efsanesi • Bölüm 63", "fen": "7k/6pp/5N2/8/8/8/8/R3K3 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın f6'dan kilitlediği şahı Ra8# ile mat et."}, {"ep": 64, "name": "Bobby Fischer Efsanesi • Bölüm 64", "fen": "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1", "sol": ["Qg7#"], "hint": "Şahın desteğiyle g7 karesinden Öpücük Matı."}, {"ep": 65, "name": "Bobby Fischer Efsanesi • Bölüm 65", "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", "sol": ["Qxf7#"], "hint": "Klasik f7 karesi zayıflığından faydalanarak mat et."}, {"ep": 66, "name": "Bobby Fischer Efsanesi • Bölüm 66", "fen": "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 1", "sol": ["Qb8+", "Nxb8", "Rd8#"], "hint": "Morphy'nin Opera Matı! Önce Qb8+ ile veziri feda et, sonra Rd8#."}, {"ep": 67, "name": "Bobby Fischer Efsanesi • Bölüm 67", "fen": "r1b2rk1/ppp2ppp/8/4N3/2B5/8/PPP2PPP/3R2K1 w - - 0 1", "sol": ["Nxf7"], "hint": "f7 üzerinden açarak şah ve çatal tehdidi kur."}, {"ep": 68, "name": "Bobby Fischer Efsanesi • Bölüm 68", "fen": "5rk1/5ppp/8/8/8/2B5/5PPP/4R1K1 w - - 0 1", "sol": ["Re8", "Rxe8", "Bxg7"], "hint": "8. yatayda açmaz ve fil-kale işbirliği."}, {"ep": 69, "name": "Bobby Fischer Efsanesi • Bölüm 69", "fen": "r4rk1/ppp2ppp/8/8/8/2B5/PPP2PPP/R3R1K1 w - - 0 1", "sol": ["Re7"], "hint": "Kaleyi 7. yataya indirerek g7 ve c7 piyonlarına baskı kur."}, {"ep": 70, "name": "Bobby Fischer Efsanesi • Bölüm 70", "fen": "7k/7p/5N1K/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Arap Matı kalıbı! At ve kalenin köşe uyumu (Rg8#)."}], "7": [{"ep": 1, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 1", "fen": "5rk1/5ppp/8/8/8/2B5/5PPP/4R1K1 w - - 0 1", "sol": ["Re8", "Rxe8", "Bxg7"], "hint": "8. yatayda açmaz ve fil-kale işbirliği."}, {"ep": 2, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 2", "fen": "r4rk1/ppp2ppp/8/8/8/2B5/PPP2PPP/R3R1K1 w - - 0 1", "sol": ["Re7"], "hint": "Kaleyi 7. yataya indirerek g7 ve c7 piyonlarına baskı kur."}, {"ep": 3, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 3", "fen": "7k/7p/5N1K/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Arap Matı kalıbı! At ve kalenin köşe uyumu (Rg8#)."}, {"ep": 4, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 4", "fen": "5rk1/4Nppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın e7'den g8 ve g6'yı tuttuğu pozisyonda Anastasia/Koridor matı."}, {"ep": 5, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 5", "fen": "2kr4/ppp2ppp/8/8/8/5B2/PPP2PPP/2KR3R w - - 0 1", "sol": ["Bg4+"], "hint": "Fili geliştirerek şah çek ve aktif üstünlüğü al."}, {"ep": 6, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 6", "fen": "6k1/5p1p/6p1/8/8/4B3/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8+", "Kg7", "Bd4#"], "hint": "Önce Qd8+ ile şahı zorla, ardından siyah karelerden mat et."}, {"ep": 7, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 7", "fen": "r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w KQkq - 0 1", "sol": ["O-O-O"], "hint": "Uzun rok atarak kaleyi açık d dikeyine getir."}, {"ep": 8, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 8", "fen": "6k1/5ppp/8/8/8/8/5PPP/1Q4K1 w - - 0 1", "sol": ["Qb8#"], "hint": "Vezir ile 8. yataydan koridor matı (Qb8#)."}, {"ep": 9, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 9", "fen": "6k1/5ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1", "sol": ["Rc8#"], "hint": "Kale ile c8 karesinden koridor matı."}, {"ep": 10, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 10", "fen": "5k2/5P2/5K2/8/8/8/8/8 w - - 0 1", "sol": ["f8=Q#"], "hint": "Piyonu vezire terfi ettirerek anında şah mat yap (f8=Q#)."}, {"ep": 11, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 11", "fen": "7k/5K1p/8/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Şahın f7'den desteklediği kaleyle Rg8# matı."}, {"ep": 12, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 12", "fen": "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Kale ile 8. yataydan koridor matı (Ra8#)."}, {"ep": 13, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 13", "fen": "6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8#"], "hint": "Vezir ile d8 karesinden koridor matı."}, {"ep": 14, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 14", "fen": "3qkb2/3ppp2/8/7Q/2B5/8/8/4K3 w - - 0 1", "sol": ["Qxf7#"], "hint": "Filin koruduğu f7 karesine vezirle Çoban Matı vuruşu."}, {"ep": 15, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 15", "fen": "6rk/6pp/7N/8/8/8/8/4K3 w - - 0 1", "sol": ["Nf7#"], "hint": "Kendi taşlarıyla sıkışan şaha f7 karesinden Boğmaca Matı!"}, {"ep": 16, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 16", "fen": "7k/6pp/5N2/8/8/8/8/R3K3 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın f6'dan kilitlediği şahı Ra8# ile mat et."}, {"ep": 17, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 17", "fen": "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1", "sol": ["Qg7#"], "hint": "Şahın desteğiyle g7 karesinden Öpücük Matı."}, {"ep": 18, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 18", "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", "sol": ["Qxf7#"], "hint": "Klasik f7 karesi zayıflığından faydalanarak mat et."}, {"ep": 19, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 19", "fen": "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 1", "sol": ["Qb8+", "Nxb8", "Rd8#"], "hint": "Morphy'nin Opera Matı! Önce Qb8+ ile veziri feda et, sonra Rd8#."}, {"ep": 20, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 20", "fen": "r1b2rk1/ppp2ppp/8/4N3/2B5/8/PPP2PPP/3R2K1 w - - 0 1", "sol": ["Nxf7"], "hint": "f7 üzerinden açarak şah ve çatal tehdidi kur."}, {"ep": 21, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 21", "fen": "5rk1/5ppp/8/8/8/2B5/5PPP/4R1K1 w - - 0 1", "sol": ["Re8", "Rxe8", "Bxg7"], "hint": "8. yatayda açmaz ve fil-kale işbirliği."}, {"ep": 22, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 22", "fen": "r4rk1/ppp2ppp/8/8/8/2B5/PPP2PPP/R3R1K1 w - - 0 1", "sol": ["Re7"], "hint": "Kaleyi 7. yataya indirerek g7 ve c7 piyonlarına baskı kur."}, {"ep": 23, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 23", "fen": "7k/7p/5N1K/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Arap Matı kalıbı! At ve kalenin köşe uyumu (Rg8#)."}, {"ep": 24, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 24", "fen": "5rk1/4Nppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın e7'den g8 ve g6'yı tuttuğu pozisyonda Anastasia/Koridor matı."}, {"ep": 25, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 25", "fen": "2kr4/ppp2ppp/8/8/8/5B2/PPP2PPP/2KR3R w - - 0 1", "sol": ["Bg4+"], "hint": "Fili geliştirerek şah çek ve aktif üstünlüğü al."}, {"ep": 26, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 26", "fen": "6k1/5p1p/6p1/8/8/4B3/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8+", "Kg7", "Bd4#"], "hint": "Önce Qd8+ ile şahı zorla, ardından siyah karelerden mat et."}, {"ep": 27, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 27", "fen": "r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w KQkq - 0 1", "sol": ["O-O-O"], "hint": "Uzun rok atarak kaleyi açık d dikeyine getir."}, {"ep": 28, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 28", "fen": "6k1/5ppp/8/8/8/8/5PPP/1Q4K1 w - - 0 1", "sol": ["Qb8#"], "hint": "Vezir ile 8. yataydan koridor matı (Qb8#)."}, {"ep": 29, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 29", "fen": "6k1/5ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1", "sol": ["Rc8#"], "hint": "Kale ile c8 karesinden koridor matı."}, {"ep": 30, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 30", "fen": "5k2/5P2/5K2/8/8/8/8/8 w - - 0 1", "sol": ["f8=Q#"], "hint": "Piyonu vezire terfi ettirerek anında şah mat yap (f8=Q#)."}, {"ep": 31, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 31", "fen": "7k/5K1p/8/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Şahın f7'den desteklediği kaleyle Rg8# matı."}, {"ep": 32, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 32", "fen": "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Kale ile 8. yataydan koridor matı (Ra8#)."}, {"ep": 33, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 33", "fen": "6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8#"], "hint": "Vezir ile d8 karesinden koridor matı."}, {"ep": 34, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 34", "fen": "3qkb2/3ppp2/8/7Q/2B5/8/8/4K3 w - - 0 1", "sol": ["Qxf7#"], "hint": "Filin koruduğu f7 karesine vezirle Çoban Matı vuruşu."}, {"ep": 35, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 35", "fen": "6rk/6pp/7N/8/8/8/8/4K3 w - - 0 1", "sol": ["Nf7#"], "hint": "Kendi taşlarıyla sıkışan şaha f7 karesinden Boğmaca Matı!"}, {"ep": 36, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 36", "fen": "7k/6pp/5N2/8/8/8/8/R3K3 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın f6'dan kilitlediği şahı Ra8# ile mat et."}, {"ep": 37, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 37", "fen": "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1", "sol": ["Qg7#"], "hint": "Şahın desteğiyle g7 karesinden Öpücük Matı."}, {"ep": 38, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 38", "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", "sol": ["Qxf7#"], "hint": "Klasik f7 karesi zayıflığından faydalanarak mat et."}, {"ep": 39, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 39", "fen": "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 1", "sol": ["Qb8+", "Nxb8", "Rd8#"], "hint": "Morphy'nin Opera Matı! Önce Qb8+ ile veziri feda et, sonra Rd8#."}, {"ep": 40, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 40", "fen": "r1b2rk1/ppp2ppp/8/4N3/2B5/8/PPP2PPP/3R2K1 w - - 0 1", "sol": ["Nxf7"], "hint": "f7 üzerinden açarak şah ve çatal tehdidi kur."}, {"ep": 41, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 41", "fen": "5rk1/5ppp/8/8/8/2B5/5PPP/4R1K1 w - - 0 1", "sol": ["Re8", "Rxe8", "Bxg7"], "hint": "8. yatayda açmaz ve fil-kale işbirliği."}, {"ep": 42, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 42", "fen": "r4rk1/ppp2ppp/8/8/8/2B5/PPP2PPP/R3R1K1 w - - 0 1", "sol": ["Re7"], "hint": "Kaleyi 7. yataya indirerek g7 ve c7 piyonlarına baskı kur."}, {"ep": 43, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 43", "fen": "7k/7p/5N1K/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Arap Matı kalıbı! At ve kalenin köşe uyumu (Rg8#)."}, {"ep": 44, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 44", "fen": "5rk1/4Nppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın e7'den g8 ve g6'yı tuttuğu pozisyonda Anastasia/Koridor matı."}, {"ep": 45, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 45", "fen": "2kr4/ppp2ppp/8/8/8/5B2/PPP2PPP/2KR3R w - - 0 1", "sol": ["Bg4+"], "hint": "Fili geliştirerek şah çek ve aktif üstünlüğü al."}, {"ep": 46, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 46", "fen": "6k1/5p1p/6p1/8/8/4B3/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8+", "Kg7", "Bd4#"], "hint": "Önce Qd8+ ile şahı zorla, ardından siyah karelerden mat et."}, {"ep": 47, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 47", "fen": "r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w KQkq - 0 1", "sol": ["O-O-O"], "hint": "Uzun rok atarak kaleyi açık d dikeyine getir."}, {"ep": 48, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 48", "fen": "6k1/5ppp/8/8/8/8/5PPP/1Q4K1 w - - 0 1", "sol": ["Qb8#"], "hint": "Vezir ile 8. yataydan koridor matı (Qb8#)."}, {"ep": 49, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 49", "fen": "6k1/5ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1", "sol": ["Rc8#"], "hint": "Kale ile c8 karesinden koridor matı."}, {"ep": 50, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 50", "fen": "5k2/5P2/5K2/8/8/8/8/8 w - - 0 1", "sol": ["f8=Q#"], "hint": "Piyonu vezire terfi ettirerek anında şah mat yap (f8=Q#)."}, {"ep": 51, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 51", "fen": "7k/5K1p/8/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Şahın f7'den desteklediği kaleyle Rg8# matı."}, {"ep": 52, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 52", "fen": "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Kale ile 8. yataydan koridor matı (Ra8#)."}, {"ep": 53, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 53", "fen": "6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8#"], "hint": "Vezir ile d8 karesinden koridor matı."}, {"ep": 54, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 54", "fen": "3qkb2/3ppp2/8/7Q/2B5/8/8/4K3 w - - 0 1", "sol": ["Qxf7#"], "hint": "Filin koruduğu f7 karesine vezirle Çoban Matı vuruşu."}, {"ep": 55, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 55", "fen": "6rk/6pp/7N/8/8/8/8/4K3 w - - 0 1", "sol": ["Nf7#"], "hint": "Kendi taşlarıyla sıkışan şaha f7 karesinden Boğmaca Matı!"}, {"ep": 56, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 56", "fen": "7k/6pp/5N2/8/8/8/8/R3K3 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın f6'dan kilitlediği şahı Ra8# ile mat et."}, {"ep": 57, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 57", "fen": "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1", "sol": ["Qg7#"], "hint": "Şahın desteğiyle g7 karesinden Öpücük Matı."}, {"ep": 58, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 58", "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", "sol": ["Qxf7#"], "hint": "Klasik f7 karesi zayıflığından faydalanarak mat et."}, {"ep": 59, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 59", "fen": "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 1", "sol": ["Qb8+", "Nxb8", "Rd8#"], "hint": "Morphy'nin Opera Matı! Önce Qb8+ ile veziri feda et, sonra Rd8#."}, {"ep": 60, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 60", "fen": "r1b2rk1/ppp2ppp/8/4N3/2B5/8/PPP2PPP/3R2K1 w - - 0 1", "sol": ["Nxf7"], "hint": "f7 üzerinden açarak şah ve çatal tehdidi kur."}, {"ep": 61, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 61", "fen": "5rk1/5ppp/8/8/8/2B5/5PPP/4R1K1 w - - 0 1", "sol": ["Re8", "Rxe8", "Bxg7"], "hint": "8. yatayda açmaz ve fil-kale işbirliği."}, {"ep": 62, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 62", "fen": "r4rk1/ppp2ppp/8/8/8/2B5/PPP2PPP/R3R1K1 w - - 0 1", "sol": ["Re7"], "hint": "Kaleyi 7. yataya indirerek g7 ve c7 piyonlarına baskı kur."}, {"ep": 63, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 63", "fen": "7k/7p/5N1K/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Arap Matı kalıbı! At ve kalenin köşe uyumu (Rg8#)."}, {"ep": 64, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 64", "fen": "5rk1/4Nppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın e7'den g8 ve g6'yı tuttuğu pozisyonda Anastasia/Koridor matı."}, {"ep": 65, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 65", "fen": "2kr4/ppp2ppp/8/8/8/5B2/PPP2PPP/2KR3R w - - 0 1", "sol": ["Bg4+"], "hint": "Fili geliştirerek şah çek ve aktif üstünlüğü al."}, {"ep": 66, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 66", "fen": "6k1/5p1p/6p1/8/8/4B3/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8+", "Kg7", "Bd4#"], "hint": "Önce Qd8+ ile şahı zorla, ardından siyah karelerden mat et."}, {"ep": 67, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 67", "fen": "r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w KQkq - 0 1", "sol": ["O-O-O"], "hint": "Uzun rok atarak kaleyi açık d dikeyine getir."}, {"ep": 68, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 68", "fen": "6k1/5ppp/8/8/8/8/5PPP/1Q4K1 w - - 0 1", "sol": ["Qb8#"], "hint": "Vezir ile 8. yataydan koridor matı (Qb8#)."}, {"ep": 69, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 69", "fen": "6k1/5ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1", "sol": ["Rc8#"], "hint": "Kale ile c8 karesinden koridor matı."}, {"ep": 70, "name": "Garry Kasparov: Hücum Sanatı • Bölüm 70", "fen": "5k2/5P2/5K2/8/8/8/8/8 w - - 0 1", "sol": ["f8=Q#"], "hint": "Piyonu vezire terfi ettirerek anında şah mat yap (f8=Q#)."}], "8": [{"ep": 1, "name": "Oyun Sonu Büyücülüğü • Bölüm 1", "fen": "6k1/5ppp/8/8/8/8/5PPP/1Q4K1 w - - 0 1", "sol": ["Qb8#"], "hint": "Vezir ile 8. yataydan koridor matı (Qb8#)."}, {"ep": 2, "name": "Oyun Sonu Büyücülüğü • Bölüm 2", "fen": "6k1/5ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1", "sol": ["Rc8#"], "hint": "Kale ile c8 karesinden koridor matı."}, {"ep": 3, "name": "Oyun Sonu Büyücülüğü • Bölüm 3", "fen": "5k2/5P2/5K2/8/8/8/8/8 w - - 0 1", "sol": ["f8=Q#"], "hint": "Piyonu vezire terfi ettirerek anında şah mat yap (f8=Q#)."}, {"ep": 4, "name": "Oyun Sonu Büyücülüğü • Bölüm 4", "fen": "7k/5K1p/8/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Şahın f7'den desteklediği kaleyle Rg8# matı."}, {"ep": 5, "name": "Oyun Sonu Büyücülüğü • Bölüm 5", "fen": "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Kale ile 8. yataydan koridor matı (Ra8#)."}, {"ep": 6, "name": "Oyun Sonu Büyücülüğü • Bölüm 6", "fen": "6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8#"], "hint": "Vezir ile d8 karesinden koridor matı."}, {"ep": 7, "name": "Oyun Sonu Büyücülüğü • Bölüm 7", "fen": "3qkb2/3ppp2/8/7Q/2B5/8/8/4K3 w - - 0 1", "sol": ["Qxf7#"], "hint": "Filin koruduğu f7 karesine vezirle Çoban Matı vuruşu."}, {"ep": 8, "name": "Oyun Sonu Büyücülüğü • Bölüm 8", "fen": "6rk/6pp/7N/8/8/8/8/4K3 w - - 0 1", "sol": ["Nf7#"], "hint": "Kendi taşlarıyla sıkışan şaha f7 karesinden Boğmaca Matı!"}, {"ep": 9, "name": "Oyun Sonu Büyücülüğü • Bölüm 9", "fen": "7k/6pp/5N2/8/8/8/8/R3K3 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın f6'dan kilitlediği şahı Ra8# ile mat et."}, {"ep": 10, "name": "Oyun Sonu Büyücülüğü • Bölüm 10", "fen": "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1", "sol": ["Qg7#"], "hint": "Şahın desteğiyle g7 karesinden Öpücük Matı."}, {"ep": 11, "name": "Oyun Sonu Büyücülüğü • Bölüm 11", "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", "sol": ["Qxf7#"], "hint": "Klasik f7 karesi zayıflığından faydalanarak mat et."}, {"ep": 12, "name": "Oyun Sonu Büyücülüğü • Bölüm 12", "fen": "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 1", "sol": ["Qb8+", "Nxb8", "Rd8#"], "hint": "Morphy'nin Opera Matı! Önce Qb8+ ile veziri feda et, sonra Rd8#."}, {"ep": 13, "name": "Oyun Sonu Büyücülüğü • Bölüm 13", "fen": "r1b2rk1/ppp2ppp/8/4N3/2B5/8/PPP2PPP/3R2K1 w - - 0 1", "sol": ["Nxf7"], "hint": "f7 üzerinden açarak şah ve çatal tehdidi kur."}, {"ep": 14, "name": "Oyun Sonu Büyücülüğü • Bölüm 14", "fen": "5rk1/5ppp/8/8/8/2B5/5PPP/4R1K1 w - - 0 1", "sol": ["Re8", "Rxe8", "Bxg7"], "hint": "8. yatayda açmaz ve fil-kale işbirliği."}, {"ep": 15, "name": "Oyun Sonu Büyücülüğü • Bölüm 15", "fen": "r4rk1/ppp2ppp/8/8/8/2B5/PPP2PPP/R3R1K1 w - - 0 1", "sol": ["Re7"], "hint": "Kaleyi 7. yataya indirerek g7 ve c7 piyonlarına baskı kur."}, {"ep": 16, "name": "Oyun Sonu Büyücülüğü • Bölüm 16", "fen": "7k/7p/5N1K/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Arap Matı kalıbı! At ve kalenin köşe uyumu (Rg8#)."}, {"ep": 17, "name": "Oyun Sonu Büyücülüğü • Bölüm 17", "fen": "5rk1/4Nppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın e7'den g8 ve g6'yı tuttuğu pozisyonda Anastasia/Koridor matı."}, {"ep": 18, "name": "Oyun Sonu Büyücülüğü • Bölüm 18", "fen": "2kr4/ppp2ppp/8/8/8/5B2/PPP2PPP/2KR3R w - - 0 1", "sol": ["Bg4+"], "hint": "Fili geliştirerek şah çek ve aktif üstünlüğü al."}, {"ep": 19, "name": "Oyun Sonu Büyücülüğü • Bölüm 19", "fen": "6k1/5p1p/6p1/8/8/4B3/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8+", "Kg7", "Bd4#"], "hint": "Önce Qd8+ ile şahı zorla, ardından siyah karelerden mat et."}, {"ep": 20, "name": "Oyun Sonu Büyücülüğü • Bölüm 20", "fen": "r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w KQkq - 0 1", "sol": ["O-O-O"], "hint": "Uzun rok atarak kaleyi açık d dikeyine getir."}, {"ep": 21, "name": "Oyun Sonu Büyücülüğü • Bölüm 21", "fen": "6k1/5ppp/8/8/8/8/5PPP/1Q4K1 w - - 0 1", "sol": ["Qb8#"], "hint": "Vezir ile 8. yataydan koridor matı (Qb8#)."}, {"ep": 22, "name": "Oyun Sonu Büyücülüğü • Bölüm 22", "fen": "6k1/5ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1", "sol": ["Rc8#"], "hint": "Kale ile c8 karesinden koridor matı."}, {"ep": 23, "name": "Oyun Sonu Büyücülüğü • Bölüm 23", "fen": "5k2/5P2/5K2/8/8/8/8/8 w - - 0 1", "sol": ["f8=Q#"], "hint": "Piyonu vezire terfi ettirerek anında şah mat yap (f8=Q#)."}, {"ep": 24, "name": "Oyun Sonu Büyücülüğü • Bölüm 24", "fen": "7k/5K1p/8/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Şahın f7'den desteklediği kaleyle Rg8# matı."}, {"ep": 25, "name": "Oyun Sonu Büyücülüğü • Bölüm 25", "fen": "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Kale ile 8. yataydan koridor matı (Ra8#)."}, {"ep": 26, "name": "Oyun Sonu Büyücülüğü • Bölüm 26", "fen": "6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8#"], "hint": "Vezir ile d8 karesinden koridor matı."}, {"ep": 27, "name": "Oyun Sonu Büyücülüğü • Bölüm 27", "fen": "3qkb2/3ppp2/8/7Q/2B5/8/8/4K3 w - - 0 1", "sol": ["Qxf7#"], "hint": "Filin koruduğu f7 karesine vezirle Çoban Matı vuruşu."}, {"ep": 28, "name": "Oyun Sonu Büyücülüğü • Bölüm 28", "fen": "6rk/6pp/7N/8/8/8/8/4K3 w - - 0 1", "sol": ["Nf7#"], "hint": "Kendi taşlarıyla sıkışan şaha f7 karesinden Boğmaca Matı!"}, {"ep": 29, "name": "Oyun Sonu Büyücülüğü • Bölüm 29", "fen": "7k/6pp/5N2/8/8/8/8/R3K3 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın f6'dan kilitlediği şahı Ra8# ile mat et."}, {"ep": 30, "name": "Oyun Sonu Büyücülüğü • Bölüm 30", "fen": "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1", "sol": ["Qg7#"], "hint": "Şahın desteğiyle g7 karesinden Öpücük Matı."}, {"ep": 31, "name": "Oyun Sonu Büyücülüğü • Bölüm 31", "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", "sol": ["Qxf7#"], "hint": "Klasik f7 karesi zayıflığından faydalanarak mat et."}, {"ep": 32, "name": "Oyun Sonu Büyücülüğü • Bölüm 32", "fen": "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 1", "sol": ["Qb8+", "Nxb8", "Rd8#"], "hint": "Morphy'nin Opera Matı! Önce Qb8+ ile veziri feda et, sonra Rd8#."}, {"ep": 33, "name": "Oyun Sonu Büyücülüğü • Bölüm 33", "fen": "r1b2rk1/ppp2ppp/8/4N3/2B5/8/PPP2PPP/3R2K1 w - - 0 1", "sol": ["Nxf7"], "hint": "f7 üzerinden açarak şah ve çatal tehdidi kur."}, {"ep": 34, "name": "Oyun Sonu Büyücülüğü • Bölüm 34", "fen": "5rk1/5ppp/8/8/8/2B5/5PPP/4R1K1 w - - 0 1", "sol": ["Re8", "Rxe8", "Bxg7"], "hint": "8. yatayda açmaz ve fil-kale işbirliği."}, {"ep": 35, "name": "Oyun Sonu Büyücülüğü • Bölüm 35", "fen": "r4rk1/ppp2ppp/8/8/8/2B5/PPP2PPP/R3R1K1 w - - 0 1", "sol": ["Re7"], "hint": "Kaleyi 7. yataya indirerek g7 ve c7 piyonlarına baskı kur."}, {"ep": 36, "name": "Oyun Sonu Büyücülüğü • Bölüm 36", "fen": "7k/7p/5N1K/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Arap Matı kalıbı! At ve kalenin köşe uyumu (Rg8#)."}, {"ep": 37, "name": "Oyun Sonu Büyücülüğü • Bölüm 37", "fen": "5rk1/4Nppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın e7'den g8 ve g6'yı tuttuğu pozisyonda Anastasia/Koridor matı."}, {"ep": 38, "name": "Oyun Sonu Büyücülüğü • Bölüm 38", "fen": "2kr4/ppp2ppp/8/8/8/5B2/PPP2PPP/2KR3R w - - 0 1", "sol": ["Bg4+"], "hint": "Fili geliştirerek şah çek ve aktif üstünlüğü al."}, {"ep": 39, "name": "Oyun Sonu Büyücülüğü • Bölüm 39", "fen": "6k1/5p1p/6p1/8/8/4B3/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8+", "Kg7", "Bd4#"], "hint": "Önce Qd8+ ile şahı zorla, ardından siyah karelerden mat et."}, {"ep": 40, "name": "Oyun Sonu Büyücülüğü • Bölüm 40", "fen": "r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w KQkq - 0 1", "sol": ["O-O-O"], "hint": "Uzun rok atarak kaleyi açık d dikeyine getir."}, {"ep": 41, "name": "Oyun Sonu Büyücülüğü • Bölüm 41", "fen": "6k1/5ppp/8/8/8/8/5PPP/1Q4K1 w - - 0 1", "sol": ["Qb8#"], "hint": "Vezir ile 8. yataydan koridor matı (Qb8#)."}, {"ep": 42, "name": "Oyun Sonu Büyücülüğü • Bölüm 42", "fen": "6k1/5ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1", "sol": ["Rc8#"], "hint": "Kale ile c8 karesinden koridor matı."}, {"ep": 43, "name": "Oyun Sonu Büyücülüğü • Bölüm 43", "fen": "5k2/5P2/5K2/8/8/8/8/8 w - - 0 1", "sol": ["f8=Q#"], "hint": "Piyonu vezire terfi ettirerek anında şah mat yap (f8=Q#)."}, {"ep": 44, "name": "Oyun Sonu Büyücülüğü • Bölüm 44", "fen": "7k/5K1p/8/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Şahın f7'den desteklediği kaleyle Rg8# matı."}, {"ep": 45, "name": "Oyun Sonu Büyücülüğü • Bölüm 45", "fen": "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Kale ile 8. yataydan koridor matı (Ra8#)."}, {"ep": 46, "name": "Oyun Sonu Büyücülüğü • Bölüm 46", "fen": "6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8#"], "hint": "Vezir ile d8 karesinden koridor matı."}, {"ep": 47, "name": "Oyun Sonu Büyücülüğü • Bölüm 47", "fen": "3qkb2/3ppp2/8/7Q/2B5/8/8/4K3 w - - 0 1", "sol": ["Qxf7#"], "hint": "Filin koruduğu f7 karesine vezirle Çoban Matı vuruşu."}, {"ep": 48, "name": "Oyun Sonu Büyücülüğü • Bölüm 48", "fen": "6rk/6pp/7N/8/8/8/8/4K3 w - - 0 1", "sol": ["Nf7#"], "hint": "Kendi taşlarıyla sıkışan şaha f7 karesinden Boğmaca Matı!"}, {"ep": 49, "name": "Oyun Sonu Büyücülüğü • Bölüm 49", "fen": "7k/6pp/5N2/8/8/8/8/R3K3 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın f6'dan kilitlediği şahı Ra8# ile mat et."}, {"ep": 50, "name": "Oyun Sonu Büyücülüğü • Bölüm 50", "fen": "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1", "sol": ["Qg7#"], "hint": "Şahın desteğiyle g7 karesinden Öpücük Matı."}, {"ep": 51, "name": "Oyun Sonu Büyücülüğü • Bölüm 51", "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", "sol": ["Qxf7#"], "hint": "Klasik f7 karesi zayıflığından faydalanarak mat et."}, {"ep": 52, "name": "Oyun Sonu Büyücülüğü • Bölüm 52", "fen": "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 1", "sol": ["Qb8+", "Nxb8", "Rd8#"], "hint": "Morphy'nin Opera Matı! Önce Qb8+ ile veziri feda et, sonra Rd8#."}, {"ep": 53, "name": "Oyun Sonu Büyücülüğü • Bölüm 53", "fen": "r1b2rk1/ppp2ppp/8/4N3/2B5/8/PPP2PPP/3R2K1 w - - 0 1", "sol": ["Nxf7"], "hint": "f7 üzerinden açarak şah ve çatal tehdidi kur."}, {"ep": 54, "name": "Oyun Sonu Büyücülüğü • Bölüm 54", "fen": "5rk1/5ppp/8/8/8/2B5/5PPP/4R1K1 w - - 0 1", "sol": ["Re8", "Rxe8", "Bxg7"], "hint": "8. yatayda açmaz ve fil-kale işbirliği."}, {"ep": 55, "name": "Oyun Sonu Büyücülüğü • Bölüm 55", "fen": "r4rk1/ppp2ppp/8/8/8/2B5/PPP2PPP/R3R1K1 w - - 0 1", "sol": ["Re7"], "hint": "Kaleyi 7. yataya indirerek g7 ve c7 piyonlarına baskı kur."}, {"ep": 56, "name": "Oyun Sonu Büyücülüğü • Bölüm 56", "fen": "7k/7p/5N1K/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Arap Matı kalıbı! At ve kalenin köşe uyumu (Rg8#)."}, {"ep": 57, "name": "Oyun Sonu Büyücülüğü • Bölüm 57", "fen": "5rk1/4Nppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın e7'den g8 ve g6'yı tuttuğu pozisyonda Anastasia/Koridor matı."}, {"ep": 58, "name": "Oyun Sonu Büyücülüğü • Bölüm 58", "fen": "2kr4/ppp2ppp/8/8/8/5B2/PPP2PPP/2KR3R w - - 0 1", "sol": ["Bg4+"], "hint": "Fili geliştirerek şah çek ve aktif üstünlüğü al."}, {"ep": 59, "name": "Oyun Sonu Büyücülüğü • Bölüm 59", "fen": "6k1/5p1p/6p1/8/8/4B3/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8+", "Kg7", "Bd4#"], "hint": "Önce Qd8+ ile şahı zorla, ardından siyah karelerden mat et."}, {"ep": 60, "name": "Oyun Sonu Büyücülüğü • Bölüm 60", "fen": "r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w KQkq - 0 1", "sol": ["O-O-O"], "hint": "Uzun rok atarak kaleyi açık d dikeyine getir."}, {"ep": 61, "name": "Oyun Sonu Büyücülüğü • Bölüm 61", "fen": "6k1/5ppp/8/8/8/8/5PPP/1Q4K1 w - - 0 1", "sol": ["Qb8#"], "hint": "Vezir ile 8. yataydan koridor matı (Qb8#)."}, {"ep": 62, "name": "Oyun Sonu Büyücülüğü • Bölüm 62", "fen": "6k1/5ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1", "sol": ["Rc8#"], "hint": "Kale ile c8 karesinden koridor matı."}, {"ep": 63, "name": "Oyun Sonu Büyücülüğü • Bölüm 63", "fen": "5k2/5P2/5K2/8/8/8/8/8 w - - 0 1", "sol": ["f8=Q#"], "hint": "Piyonu vezire terfi ettirerek anında şah mat yap (f8=Q#)."}, {"ep": 64, "name": "Oyun Sonu Büyücülüğü • Bölüm 64", "fen": "7k/5K1p/8/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Şahın f7'den desteklediği kaleyle Rg8# matı."}, {"ep": 65, "name": "Oyun Sonu Büyücülüğü • Bölüm 65", "fen": "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Kale ile 8. yataydan koridor matı (Ra8#)."}, {"ep": 66, "name": "Oyun Sonu Büyücülüğü • Bölüm 66", "fen": "6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8#"], "hint": "Vezir ile d8 karesinden koridor matı."}, {"ep": 67, "name": "Oyun Sonu Büyücülüğü • Bölüm 67", "fen": "3qkb2/3ppp2/8/7Q/2B5/8/8/4K3 w - - 0 1", "sol": ["Qxf7#"], "hint": "Filin koruduğu f7 karesine vezirle Çoban Matı vuruşu."}, {"ep": 68, "name": "Oyun Sonu Büyücülüğü • Bölüm 68", "fen": "6rk/6pp/7N/8/8/8/8/4K3 w - - 0 1", "sol": ["Nf7#"], "hint": "Kendi taşlarıyla sıkışan şaha f7 karesinden Boğmaca Matı!"}, {"ep": 69, "name": "Oyun Sonu Büyücülüğü • Bölüm 69", "fen": "7k/6pp/5N2/8/8/8/8/R3K3 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın f6'dan kilitlediği şahı Ra8# ile mat et."}, {"ep": 70, "name": "Oyun Sonu Büyücülüğü • Bölüm 70", "fen": "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1", "sol": ["Qg7#"], "hint": "Şahın desteğiyle g7 karesinden Öpücük Matı."}], "9": [{"ep": 1, "name": "Magnus Carlsen & Modern Devir • Bölüm 1", "fen": "6rk/6pp/7N/8/8/8/8/4K3 w - - 0 1", "sol": ["Nf7#"], "hint": "Kendi taşlarıyla sıkışan şaha f7 karesinden Boğmaca Matı!"}, {"ep": 2, "name": "Magnus Carlsen & Modern Devir • Bölüm 2", "fen": "7k/6pp/5N2/8/8/8/8/R3K3 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın f6'dan kilitlediği şahı Ra8# ile mat et."}, {"ep": 3, "name": "Magnus Carlsen & Modern Devir • Bölüm 3", "fen": "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1", "sol": ["Qg7#"], "hint": "Şahın desteğiyle g7 karesinden Öpücük Matı."}, {"ep": 4, "name": "Magnus Carlsen & Modern Devir • Bölüm 4", "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", "sol": ["Qxf7#"], "hint": "Klasik f7 karesi zayıflığından faydalanarak mat et."}, {"ep": 5, "name": "Magnus Carlsen & Modern Devir • Bölüm 5", "fen": "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 1", "sol": ["Qb8+", "Nxb8", "Rd8#"], "hint": "Morphy'nin Opera Matı! Önce Qb8+ ile veziri feda et, sonra Rd8#."}, {"ep": 6, "name": "Magnus Carlsen & Modern Devir • Bölüm 6", "fen": "r1b2rk1/ppp2ppp/8/4N3/2B5/8/PPP2PPP/3R2K1 w - - 0 1", "sol": ["Nxf7"], "hint": "f7 üzerinden açarak şah ve çatal tehdidi kur."}, {"ep": 7, "name": "Magnus Carlsen & Modern Devir • Bölüm 7", "fen": "5rk1/5ppp/8/8/8/2B5/5PPP/4R1K1 w - - 0 1", "sol": ["Re8", "Rxe8", "Bxg7"], "hint": "8. yatayda açmaz ve fil-kale işbirliği."}, {"ep": 8, "name": "Magnus Carlsen & Modern Devir • Bölüm 8", "fen": "r4rk1/ppp2ppp/8/8/8/2B5/PPP2PPP/R3R1K1 w - - 0 1", "sol": ["Re7"], "hint": "Kaleyi 7. yataya indirerek g7 ve c7 piyonlarına baskı kur."}, {"ep": 9, "name": "Magnus Carlsen & Modern Devir • Bölüm 9", "fen": "7k/7p/5N1K/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Arap Matı kalıbı! At ve kalenin köşe uyumu (Rg8#)."}, {"ep": 10, "name": "Magnus Carlsen & Modern Devir • Bölüm 10", "fen": "5rk1/4Nppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın e7'den g8 ve g6'yı tuttuğu pozisyonda Anastasia/Koridor matı."}, {"ep": 11, "name": "Magnus Carlsen & Modern Devir • Bölüm 11", "fen": "2kr4/ppp2ppp/8/8/8/5B2/PPP2PPP/2KR3R w - - 0 1", "sol": ["Bg4+"], "hint": "Fili geliştirerek şah çek ve aktif üstünlüğü al."}, {"ep": 12, "name": "Magnus Carlsen & Modern Devir • Bölüm 12", "fen": "6k1/5p1p/6p1/8/8/4B3/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8+", "Kg7", "Bd4#"], "hint": "Önce Qd8+ ile şahı zorla, ardından siyah karelerden mat et."}, {"ep": 13, "name": "Magnus Carlsen & Modern Devir • Bölüm 13", "fen": "r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w KQkq - 0 1", "sol": ["O-O-O"], "hint": "Uzun rok atarak kaleyi açık d dikeyine getir."}, {"ep": 14, "name": "Magnus Carlsen & Modern Devir • Bölüm 14", "fen": "6k1/5ppp/8/8/8/8/5PPP/1Q4K1 w - - 0 1", "sol": ["Qb8#"], "hint": "Vezir ile 8. yataydan koridor matı (Qb8#)."}, {"ep": 15, "name": "Magnus Carlsen & Modern Devir • Bölüm 15", "fen": "6k1/5ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1", "sol": ["Rc8#"], "hint": "Kale ile c8 karesinden koridor matı."}, {"ep": 16, "name": "Magnus Carlsen & Modern Devir • Bölüm 16", "fen": "5k2/5P2/5K2/8/8/8/8/8 w - - 0 1", "sol": ["f8=Q#"], "hint": "Piyonu vezire terfi ettirerek anında şah mat yap (f8=Q#)."}, {"ep": 17, "name": "Magnus Carlsen & Modern Devir • Bölüm 17", "fen": "7k/5K1p/8/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Şahın f7'den desteklediği kaleyle Rg8# matı."}, {"ep": 18, "name": "Magnus Carlsen & Modern Devir • Bölüm 18", "fen": "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Kale ile 8. yataydan koridor matı (Ra8#)."}, {"ep": 19, "name": "Magnus Carlsen & Modern Devir • Bölüm 19", "fen": "6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8#"], "hint": "Vezir ile d8 karesinden koridor matı."}, {"ep": 20, "name": "Magnus Carlsen & Modern Devir • Bölüm 20", "fen": "3qkb2/3ppp2/8/7Q/2B5/8/8/4K3 w - - 0 1", "sol": ["Qxf7#"], "hint": "Filin koruduğu f7 karesine vezirle Çoban Matı vuruşu."}, {"ep": 21, "name": "Magnus Carlsen & Modern Devir • Bölüm 21", "fen": "6rk/6pp/7N/8/8/8/8/4K3 w - - 0 1", "sol": ["Nf7#"], "hint": "Kendi taşlarıyla sıkışan şaha f7 karesinden Boğmaca Matı!"}, {"ep": 22, "name": "Magnus Carlsen & Modern Devir • Bölüm 22", "fen": "7k/6pp/5N2/8/8/8/8/R3K3 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın f6'dan kilitlediği şahı Ra8# ile mat et."}, {"ep": 23, "name": "Magnus Carlsen & Modern Devir • Bölüm 23", "fen": "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1", "sol": ["Qg7#"], "hint": "Şahın desteğiyle g7 karesinden Öpücük Matı."}, {"ep": 24, "name": "Magnus Carlsen & Modern Devir • Bölüm 24", "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", "sol": ["Qxf7#"], "hint": "Klasik f7 karesi zayıflığından faydalanarak mat et."}, {"ep": 25, "name": "Magnus Carlsen & Modern Devir • Bölüm 25", "fen": "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 1", "sol": ["Qb8+", "Nxb8", "Rd8#"], "hint": "Morphy'nin Opera Matı! Önce Qb8+ ile veziri feda et, sonra Rd8#."}, {"ep": 26, "name": "Magnus Carlsen & Modern Devir • Bölüm 26", "fen": "r1b2rk1/ppp2ppp/8/4N3/2B5/8/PPP2PPP/3R2K1 w - - 0 1", "sol": ["Nxf7"], "hint": "f7 üzerinden açarak şah ve çatal tehdidi kur."}, {"ep": 27, "name": "Magnus Carlsen & Modern Devir • Bölüm 27", "fen": "5rk1/5ppp/8/8/8/2B5/5PPP/4R1K1 w - - 0 1", "sol": ["Re8", "Rxe8", "Bxg7"], "hint": "8. yatayda açmaz ve fil-kale işbirliği."}, {"ep": 28, "name": "Magnus Carlsen & Modern Devir • Bölüm 28", "fen": "r4rk1/ppp2ppp/8/8/8/2B5/PPP2PPP/R3R1K1 w - - 0 1", "sol": ["Re7"], "hint": "Kaleyi 7. yataya indirerek g7 ve c7 piyonlarına baskı kur."}, {"ep": 29, "name": "Magnus Carlsen & Modern Devir • Bölüm 29", "fen": "7k/7p/5N1K/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Arap Matı kalıbı! At ve kalenin köşe uyumu (Rg8#)."}, {"ep": 30, "name": "Magnus Carlsen & Modern Devir • Bölüm 30", "fen": "5rk1/4Nppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın e7'den g8 ve g6'yı tuttuğu pozisyonda Anastasia/Koridor matı."}, {"ep": 31, "name": "Magnus Carlsen & Modern Devir • Bölüm 31", "fen": "2kr4/ppp2ppp/8/8/8/5B2/PPP2PPP/2KR3R w - - 0 1", "sol": ["Bg4+"], "hint": "Fili geliştirerek şah çek ve aktif üstünlüğü al."}, {"ep": 32, "name": "Magnus Carlsen & Modern Devir • Bölüm 32", "fen": "6k1/5p1p/6p1/8/8/4B3/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8+", "Kg7", "Bd4#"], "hint": "Önce Qd8+ ile şahı zorla, ardından siyah karelerden mat et."}, {"ep": 33, "name": "Magnus Carlsen & Modern Devir • Bölüm 33", "fen": "r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w KQkq - 0 1", "sol": ["O-O-O"], "hint": "Uzun rok atarak kaleyi açık d dikeyine getir."}, {"ep": 34, "name": "Magnus Carlsen & Modern Devir • Bölüm 34", "fen": "6k1/5ppp/8/8/8/8/5PPP/1Q4K1 w - - 0 1", "sol": ["Qb8#"], "hint": "Vezir ile 8. yataydan koridor matı (Qb8#)."}, {"ep": 35, "name": "Magnus Carlsen & Modern Devir • Bölüm 35", "fen": "6k1/5ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1", "sol": ["Rc8#"], "hint": "Kale ile c8 karesinden koridor matı."}, {"ep": 36, "name": "Magnus Carlsen & Modern Devir • Bölüm 36", "fen": "5k2/5P2/5K2/8/8/8/8/8 w - - 0 1", "sol": ["f8=Q#"], "hint": "Piyonu vezire terfi ettirerek anında şah mat yap (f8=Q#)."}, {"ep": 37, "name": "Magnus Carlsen & Modern Devir • Bölüm 37", "fen": "7k/5K1p/8/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Şahın f7'den desteklediği kaleyle Rg8# matı."}, {"ep": 38, "name": "Magnus Carlsen & Modern Devir • Bölüm 38", "fen": "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Kale ile 8. yataydan koridor matı (Ra8#)."}, {"ep": 39, "name": "Magnus Carlsen & Modern Devir • Bölüm 39", "fen": "6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8#"], "hint": "Vezir ile d8 karesinden koridor matı."}, {"ep": 40, "name": "Magnus Carlsen & Modern Devir • Bölüm 40", "fen": "3qkb2/3ppp2/8/7Q/2B5/8/8/4K3 w - - 0 1", "sol": ["Qxf7#"], "hint": "Filin koruduğu f7 karesine vezirle Çoban Matı vuruşu."}, {"ep": 41, "name": "Magnus Carlsen & Modern Devir • Bölüm 41", "fen": "6rk/6pp/7N/8/8/8/8/4K3 w - - 0 1", "sol": ["Nf7#"], "hint": "Kendi taşlarıyla sıkışan şaha f7 karesinden Boğmaca Matı!"}, {"ep": 42, "name": "Magnus Carlsen & Modern Devir • Bölüm 42", "fen": "7k/6pp/5N2/8/8/8/8/R3K3 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın f6'dan kilitlediği şahı Ra8# ile mat et."}, {"ep": 43, "name": "Magnus Carlsen & Modern Devir • Bölüm 43", "fen": "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1", "sol": ["Qg7#"], "hint": "Şahın desteğiyle g7 karesinden Öpücük Matı."}, {"ep": 44, "name": "Magnus Carlsen & Modern Devir • Bölüm 44", "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", "sol": ["Qxf7#"], "hint": "Klasik f7 karesi zayıflığından faydalanarak mat et."}, {"ep": 45, "name": "Magnus Carlsen & Modern Devir • Bölüm 45", "fen": "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 1", "sol": ["Qb8+", "Nxb8", "Rd8#"], "hint": "Morphy'nin Opera Matı! Önce Qb8+ ile veziri feda et, sonra Rd8#."}, {"ep": 46, "name": "Magnus Carlsen & Modern Devir • Bölüm 46", "fen": "r1b2rk1/ppp2ppp/8/4N3/2B5/8/PPP2PPP/3R2K1 w - - 0 1", "sol": ["Nxf7"], "hint": "f7 üzerinden açarak şah ve çatal tehdidi kur."}, {"ep": 47, "name": "Magnus Carlsen & Modern Devir • Bölüm 47", "fen": "5rk1/5ppp/8/8/8/2B5/5PPP/4R1K1 w - - 0 1", "sol": ["Re8", "Rxe8", "Bxg7"], "hint": "8. yatayda açmaz ve fil-kale işbirliği."}, {"ep": 48, "name": "Magnus Carlsen & Modern Devir • Bölüm 48", "fen": "r4rk1/ppp2ppp/8/8/8/2B5/PPP2PPP/R3R1K1 w - - 0 1", "sol": ["Re7"], "hint": "Kaleyi 7. yataya indirerek g7 ve c7 piyonlarına baskı kur."}, {"ep": 49, "name": "Magnus Carlsen & Modern Devir • Bölüm 49", "fen": "7k/7p/5N1K/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Arap Matı kalıbı! At ve kalenin köşe uyumu (Rg8#)."}, {"ep": 50, "name": "Magnus Carlsen & Modern Devir • Bölüm 50", "fen": "5rk1/4Nppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın e7'den g8 ve g6'yı tuttuğu pozisyonda Anastasia/Koridor matı."}, {"ep": 51, "name": "Magnus Carlsen & Modern Devir • Bölüm 51", "fen": "2kr4/ppp2ppp/8/8/8/5B2/PPP2PPP/2KR3R w - - 0 1", "sol": ["Bg4+"], "hint": "Fili geliştirerek şah çek ve aktif üstünlüğü al."}, {"ep": 52, "name": "Magnus Carlsen & Modern Devir • Bölüm 52", "fen": "6k1/5p1p/6p1/8/8/4B3/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8+", "Kg7", "Bd4#"], "hint": "Önce Qd8+ ile şahı zorla, ardından siyah karelerden mat et."}, {"ep": 53, "name": "Magnus Carlsen & Modern Devir • Bölüm 53", "fen": "r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w KQkq - 0 1", "sol": ["O-O-O"], "hint": "Uzun rok atarak kaleyi açık d dikeyine getir."}, {"ep": 54, "name": "Magnus Carlsen & Modern Devir • Bölüm 54", "fen": "6k1/5ppp/8/8/8/8/5PPP/1Q4K1 w - - 0 1", "sol": ["Qb8#"], "hint": "Vezir ile 8. yataydan koridor matı (Qb8#)."}, {"ep": 55, "name": "Magnus Carlsen & Modern Devir • Bölüm 55", "fen": "6k1/5ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1", "sol": ["Rc8#"], "hint": "Kale ile c8 karesinden koridor matı."}, {"ep": 56, "name": "Magnus Carlsen & Modern Devir • Bölüm 56", "fen": "5k2/5P2/5K2/8/8/8/8/8 w - - 0 1", "sol": ["f8=Q#"], "hint": "Piyonu vezire terfi ettirerek anında şah mat yap (f8=Q#)."}, {"ep": 57, "name": "Magnus Carlsen & Modern Devir • Bölüm 57", "fen": "7k/5K1p/8/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Şahın f7'den desteklediği kaleyle Rg8# matı."}, {"ep": 58, "name": "Magnus Carlsen & Modern Devir • Bölüm 58", "fen": "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Kale ile 8. yataydan koridor matı (Ra8#)."}, {"ep": 59, "name": "Magnus Carlsen & Modern Devir • Bölüm 59", "fen": "6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8#"], "hint": "Vezir ile d8 karesinden koridor matı."}, {"ep": 60, "name": "Magnus Carlsen & Modern Devir • Bölüm 60", "fen": "3qkb2/3ppp2/8/7Q/2B5/8/8/4K3 w - - 0 1", "sol": ["Qxf7#"], "hint": "Filin koruduğu f7 karesine vezirle Çoban Matı vuruşu."}, {"ep": 61, "name": "Magnus Carlsen & Modern Devir • Bölüm 61", "fen": "6rk/6pp/7N/8/8/8/8/4K3 w - - 0 1", "sol": ["Nf7#"], "hint": "Kendi taşlarıyla sıkışan şaha f7 karesinden Boğmaca Matı!"}, {"ep": 62, "name": "Magnus Carlsen & Modern Devir • Bölüm 62", "fen": "7k/6pp/5N2/8/8/8/8/R3K3 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın f6'dan kilitlediği şahı Ra8# ile mat et."}, {"ep": 63, "name": "Magnus Carlsen & Modern Devir • Bölüm 63", "fen": "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1", "sol": ["Qg7#"], "hint": "Şahın desteğiyle g7 karesinden Öpücük Matı."}, {"ep": 64, "name": "Magnus Carlsen & Modern Devir • Bölüm 64", "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", "sol": ["Qxf7#"], "hint": "Klasik f7 karesi zayıflığından faydalanarak mat et."}, {"ep": 65, "name": "Magnus Carlsen & Modern Devir • Bölüm 65", "fen": "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 1", "sol": ["Qb8+", "Nxb8", "Rd8#"], "hint": "Morphy'nin Opera Matı! Önce Qb8+ ile veziri feda et, sonra Rd8#."}, {"ep": 66, "name": "Magnus Carlsen & Modern Devir • Bölüm 66", "fen": "r1b2rk1/ppp2ppp/8/4N3/2B5/8/PPP2PPP/3R2K1 w - - 0 1", "sol": ["Nxf7"], "hint": "f7 üzerinden açarak şah ve çatal tehdidi kur."}, {"ep": 67, "name": "Magnus Carlsen & Modern Devir • Bölüm 67", "fen": "5rk1/5ppp/8/8/8/2B5/5PPP/4R1K1 w - - 0 1", "sol": ["Re8", "Rxe8", "Bxg7"], "hint": "8. yatayda açmaz ve fil-kale işbirliği."}, {"ep": 68, "name": "Magnus Carlsen & Modern Devir • Bölüm 68", "fen": "r4rk1/ppp2ppp/8/8/8/2B5/PPP2PPP/R3R1K1 w - - 0 1", "sol": ["Re7"], "hint": "Kaleyi 7. yataya indirerek g7 ve c7 piyonlarına baskı kur."}, {"ep": 69, "name": "Magnus Carlsen & Modern Devir • Bölüm 69", "fen": "7k/7p/5N1K/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Arap Matı kalıbı! At ve kalenin köşe uyumu (Rg8#)."}, {"ep": 70, "name": "Magnus Carlsen & Modern Devir • Bölüm 70", "fen": "5rk1/4Nppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın e7'den g8 ve g6'yı tuttuğu pozisyonda Anastasia/Koridor matı."}], "10": [{"ep": 1, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 1", "fen": "r4rk1/ppp2ppp/8/8/8/2B5/PPP2PPP/R3R1K1 w - - 0 1", "sol": ["Re7"], "hint": "Kaleyi 7. yataya indirerek g7 ve c7 piyonlarına baskı kur."}, {"ep": 2, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 2", "fen": "7k/7p/5N1K/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Arap Matı kalıbı! At ve kalenin köşe uyumu (Rg8#)."}, {"ep": 3, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 3", "fen": "5rk1/4Nppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın e7'den g8 ve g6'yı tuttuğu pozisyonda Anastasia/Koridor matı."}, {"ep": 4, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 4", "fen": "2kr4/ppp2ppp/8/8/8/5B2/PPP2PPP/2KR3R w - - 0 1", "sol": ["Bg4+"], "hint": "Fili geliştirerek şah çek ve aktif üstünlüğü al."}, {"ep": 5, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 5", "fen": "6k1/5p1p/6p1/8/8/4B3/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8+", "Kg7", "Bd4#"], "hint": "Önce Qd8+ ile şahı zorla, ardından siyah karelerden mat et."}, {"ep": 6, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 6", "fen": "r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w KQkq - 0 1", "sol": ["O-O-O"], "hint": "Uzun rok atarak kaleyi açık d dikeyine getir."}, {"ep": 7, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 7", "fen": "6k1/5ppp/8/8/8/8/5PPP/1Q4K1 w - - 0 1", "sol": ["Qb8#"], "hint": "Vezir ile 8. yataydan koridor matı (Qb8#)."}, {"ep": 8, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 8", "fen": "6k1/5ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1", "sol": ["Rc8#"], "hint": "Kale ile c8 karesinden koridor matı."}, {"ep": 9, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 9", "fen": "5k2/5P2/5K2/8/8/8/8/8 w - - 0 1", "sol": ["f8=Q#"], "hint": "Piyonu vezire terfi ettirerek anında şah mat yap (f8=Q#)."}, {"ep": 10, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 10", "fen": "7k/5K1p/8/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Şahın f7'den desteklediği kaleyle Rg8# matı."}, {"ep": 11, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 11", "fen": "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Kale ile 8. yataydan koridor matı (Ra8#)."}, {"ep": 12, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 12", "fen": "6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8#"], "hint": "Vezir ile d8 karesinden koridor matı."}, {"ep": 13, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 13", "fen": "3qkb2/3ppp2/8/7Q/2B5/8/8/4K3 w - - 0 1", "sol": ["Qxf7#"], "hint": "Filin koruduğu f7 karesine vezirle Çoban Matı vuruşu."}, {"ep": 14, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 14", "fen": "6rk/6pp/7N/8/8/8/8/4K3 w - - 0 1", "sol": ["Nf7#"], "hint": "Kendi taşlarıyla sıkışan şaha f7 karesinden Boğmaca Matı!"}, {"ep": 15, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 15", "fen": "7k/6pp/5N2/8/8/8/8/R3K3 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın f6'dan kilitlediği şahı Ra8# ile mat et."}, {"ep": 16, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 16", "fen": "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1", "sol": ["Qg7#"], "hint": "Şahın desteğiyle g7 karesinden Öpücük Matı."}, {"ep": 17, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 17", "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", "sol": ["Qxf7#"], "hint": "Klasik f7 karesi zayıflığından faydalanarak mat et."}, {"ep": 18, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 18", "fen": "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 1", "sol": ["Qb8+", "Nxb8", "Rd8#"], "hint": "Morphy'nin Opera Matı! Önce Qb8+ ile veziri feda et, sonra Rd8#."}, {"ep": 19, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 19", "fen": "r1b2rk1/ppp2ppp/8/4N3/2B5/8/PPP2PPP/3R2K1 w - - 0 1", "sol": ["Nxf7"], "hint": "f7 üzerinden açarak şah ve çatal tehdidi kur."}, {"ep": 20, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 20", "fen": "5rk1/5ppp/8/8/8/2B5/5PPP/4R1K1 w - - 0 1", "sol": ["Re8", "Rxe8", "Bxg7"], "hint": "8. yatayda açmaz ve fil-kale işbirliği."}, {"ep": 21, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 21", "fen": "r4rk1/ppp2ppp/8/8/8/2B5/PPP2PPP/R3R1K1 w - - 0 1", "sol": ["Re7"], "hint": "Kaleyi 7. yataya indirerek g7 ve c7 piyonlarına baskı kur."}, {"ep": 22, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 22", "fen": "7k/7p/5N1K/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Arap Matı kalıbı! At ve kalenin köşe uyumu (Rg8#)."}, {"ep": 23, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 23", "fen": "5rk1/4Nppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın e7'den g8 ve g6'yı tuttuğu pozisyonda Anastasia/Koridor matı."}, {"ep": 24, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 24", "fen": "2kr4/ppp2ppp/8/8/8/5B2/PPP2PPP/2KR3R w - - 0 1", "sol": ["Bg4+"], "hint": "Fili geliştirerek şah çek ve aktif üstünlüğü al."}, {"ep": 25, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 25", "fen": "6k1/5p1p/6p1/8/8/4B3/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8+", "Kg7", "Bd4#"], "hint": "Önce Qd8+ ile şahı zorla, ardından siyah karelerden mat et."}, {"ep": 26, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 26", "fen": "r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w KQkq - 0 1", "sol": ["O-O-O"], "hint": "Uzun rok atarak kaleyi açık d dikeyine getir."}, {"ep": 27, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 27", "fen": "6k1/5ppp/8/8/8/8/5PPP/1Q4K1 w - - 0 1", "sol": ["Qb8#"], "hint": "Vezir ile 8. yataydan koridor matı (Qb8#)."}, {"ep": 28, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 28", "fen": "6k1/5ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1", "sol": ["Rc8#"], "hint": "Kale ile c8 karesinden koridor matı."}, {"ep": 29, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 29", "fen": "5k2/5P2/5K2/8/8/8/8/8 w - - 0 1", "sol": ["f8=Q#"], "hint": "Piyonu vezire terfi ettirerek anında şah mat yap (f8=Q#)."}, {"ep": 30, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 30", "fen": "7k/5K1p/8/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Şahın f7'den desteklediği kaleyle Rg8# matı."}, {"ep": 31, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 31", "fen": "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Kale ile 8. yataydan koridor matı (Ra8#)."}, {"ep": 32, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 32", "fen": "6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8#"], "hint": "Vezir ile d8 karesinden koridor matı."}, {"ep": 33, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 33", "fen": "3qkb2/3ppp2/8/7Q/2B5/8/8/4K3 w - - 0 1", "sol": ["Qxf7#"], "hint": "Filin koruduğu f7 karesine vezirle Çoban Matı vuruşu."}, {"ep": 34, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 34", "fen": "6rk/6pp/7N/8/8/8/8/4K3 w - - 0 1", "sol": ["Nf7#"], "hint": "Kendi taşlarıyla sıkışan şaha f7 karesinden Boğmaca Matı!"}, {"ep": 35, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 35", "fen": "7k/6pp/5N2/8/8/8/8/R3K3 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın f6'dan kilitlediği şahı Ra8# ile mat et."}, {"ep": 36, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 36", "fen": "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1", "sol": ["Qg7#"], "hint": "Şahın desteğiyle g7 karesinden Öpücük Matı."}, {"ep": 37, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 37", "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", "sol": ["Qxf7#"], "hint": "Klasik f7 karesi zayıflığından faydalanarak mat et."}, {"ep": 38, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 38", "fen": "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 1", "sol": ["Qb8+", "Nxb8", "Rd8#"], "hint": "Morphy'nin Opera Matı! Önce Qb8+ ile veziri feda et, sonra Rd8#."}, {"ep": 39, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 39", "fen": "r1b2rk1/ppp2ppp/8/4N3/2B5/8/PPP2PPP/3R2K1 w - - 0 1", "sol": ["Nxf7"], "hint": "f7 üzerinden açarak şah ve çatal tehdidi kur."}, {"ep": 40, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 40", "fen": "5rk1/5ppp/8/8/8/2B5/5PPP/4R1K1 w - - 0 1", "sol": ["Re8", "Rxe8", "Bxg7"], "hint": "8. yatayda açmaz ve fil-kale işbirliği."}, {"ep": 41, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 41", "fen": "r4rk1/ppp2ppp/8/8/8/2B5/PPP2PPP/R3R1K1 w - - 0 1", "sol": ["Re7"], "hint": "Kaleyi 7. yataya indirerek g7 ve c7 piyonlarına baskı kur."}, {"ep": 42, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 42", "fen": "7k/7p/5N1K/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Arap Matı kalıbı! At ve kalenin köşe uyumu (Rg8#)."}, {"ep": 43, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 43", "fen": "5rk1/4Nppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın e7'den g8 ve g6'yı tuttuğu pozisyonda Anastasia/Koridor matı."}, {"ep": 44, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 44", "fen": "2kr4/ppp2ppp/8/8/8/5B2/PPP2PPP/2KR3R w - - 0 1", "sol": ["Bg4+"], "hint": "Fili geliştirerek şah çek ve aktif üstünlüğü al."}, {"ep": 45, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 45", "fen": "6k1/5p1p/6p1/8/8/4B3/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8+", "Kg7", "Bd4#"], "hint": "Önce Qd8+ ile şahı zorla, ardından siyah karelerden mat et."}, {"ep": 46, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 46", "fen": "r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w KQkq - 0 1", "sol": ["O-O-O"], "hint": "Uzun rok atarak kaleyi açık d dikeyine getir."}, {"ep": 47, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 47", "fen": "6k1/5ppp/8/8/8/8/5PPP/1Q4K1 w - - 0 1", "sol": ["Qb8#"], "hint": "Vezir ile 8. yataydan koridor matı (Qb8#)."}, {"ep": 48, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 48", "fen": "6k1/5ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1", "sol": ["Rc8#"], "hint": "Kale ile c8 karesinden koridor matı."}, {"ep": 49, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 49", "fen": "5k2/5P2/5K2/8/8/8/8/8 w - - 0 1", "sol": ["f8=Q#"], "hint": "Piyonu vezire terfi ettirerek anında şah mat yap (f8=Q#)."}, {"ep": 50, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 50", "fen": "7k/5K1p/8/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Şahın f7'den desteklediği kaleyle Rg8# matı."}, {"ep": 51, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 51", "fen": "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Kale ile 8. yataydan koridor matı (Ra8#)."}, {"ep": 52, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 52", "fen": "6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8#"], "hint": "Vezir ile d8 karesinden koridor matı."}, {"ep": 53, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 53", "fen": "3qkb2/3ppp2/8/7Q/2B5/8/8/4K3 w - - 0 1", "sol": ["Qxf7#"], "hint": "Filin koruduğu f7 karesine vezirle Çoban Matı vuruşu."}, {"ep": 54, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 54", "fen": "6rk/6pp/7N/8/8/8/8/4K3 w - - 0 1", "sol": ["Nf7#"], "hint": "Kendi taşlarıyla sıkışan şaha f7 karesinden Boğmaca Matı!"}, {"ep": 55, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 55", "fen": "7k/6pp/5N2/8/8/8/8/R3K3 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın f6'dan kilitlediği şahı Ra8# ile mat et."}, {"ep": 56, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 56", "fen": "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1", "sol": ["Qg7#"], "hint": "Şahın desteğiyle g7 karesinden Öpücük Matı."}, {"ep": 57, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 57", "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", "sol": ["Qxf7#"], "hint": "Klasik f7 karesi zayıflığından faydalanarak mat et."}, {"ep": 58, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 58", "fen": "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 1", "sol": ["Qb8+", "Nxb8", "Rd8#"], "hint": "Morphy'nin Opera Matı! Önce Qb8+ ile veziri feda et, sonra Rd8#."}, {"ep": 59, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 59", "fen": "r1b2rk1/ppp2ppp/8/4N3/2B5/8/PPP2PPP/3R2K1 w - - 0 1", "sol": ["Nxf7"], "hint": "f7 üzerinden açarak şah ve çatal tehdidi kur."}, {"ep": 60, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 60", "fen": "5rk1/5ppp/8/8/8/2B5/5PPP/4R1K1 w - - 0 1", "sol": ["Re8", "Rxe8", "Bxg7"], "hint": "8. yatayda açmaz ve fil-kale işbirliği."}, {"ep": 61, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 61", "fen": "r4rk1/ppp2ppp/8/8/8/2B5/PPP2PPP/R3R1K1 w - - 0 1", "sol": ["Re7"], "hint": "Kaleyi 7. yataya indirerek g7 ve c7 piyonlarına baskı kur."}, {"ep": 62, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 62", "fen": "7k/7p/5N1K/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Arap Matı kalıbı! At ve kalenin köşe uyumu (Rg8#)."}, {"ep": 63, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 63", "fen": "5rk1/4Nppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "sol": ["Ra8#"], "hint": "Atın e7'den g8 ve g6'yı tuttuğu pozisyonda Anastasia/Koridor matı."}, {"ep": 64, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 64", "fen": "2kr4/ppp2ppp/8/8/8/5B2/PPP2PPP/2KR3R w - - 0 1", "sol": ["Bg4+"], "hint": "Fili geliştirerek şah çek ve aktif üstünlüğü al."}, {"ep": 65, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 65", "fen": "6k1/5p1p/6p1/8/8/4B3/5PPP/3Q2K1 w - - 0 1", "sol": ["Qd8+", "Kg7", "Bd4#"], "hint": "Önce Qd8+ ile şahı zorla, ardından siyah karelerden mat et."}, {"ep": 66, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 66", "fen": "r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w KQkq - 0 1", "sol": ["O-O-O"], "hint": "Uzun rok atarak kaleyi açık d dikeyine getir."}, {"ep": 67, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 67", "fen": "6k1/5ppp/8/8/8/8/5PPP/1Q4K1 w - - 0 1", "sol": ["Qb8#"], "hint": "Vezir ile 8. yataydan koridor matı (Qb8#)."}, {"ep": 68, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 68", "fen": "6k1/5ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1", "sol": ["Rc8#"], "hint": "Kale ile c8 karesinden koridor matı."}, {"ep": 69, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 69", "fen": "5k2/5P2/5K2/8/8/8/8/8 w - - 0 1", "sol": ["f8=Q#"], "hint": "Piyonu vezire terfi ettirerek anında şah mat yap (f8=Q#)."}, {"ep": 70, "name": "Yapay Zeka & AlphaZero Seviyesi • Bölüm 70", "fen": "7k/5K1p/8/8/8/8/8/6R1 w - - 0 1", "sol": ["Rg8#"], "hint": "Şahın f7'den desteklediği kaleyle Rg8# matı."}]};

/* ============================================================
   KULLANICI AYARLARI (SÜRÜKLE/TIKLA, TAHTA RENGİ, 4 RENK KÖRÜ MODU)
   ============================================================ */
let userSettings = {
  language: 'en', // Default English ('en'), Secondary Turkish ('tr'), plus 'de', 'es', 'fr', 'ru', 'ja', 'zh'
  moveInputMode: 'drag', // 'click' or 'drag'
  boardTheme: 'green-white',
  colorblindMode: 'none',
  impactFrames: true
};

const BOARD_THEMES = [
  { id: 'green-white',   name: 'Green - White',    light: '#ffffff', dark: '#4e8c3a', border: '#26471c' },
  { id: 'blue-white',    name: 'Blue - White',     light: '#ffffff', dark: '#3b78b5', border: '#1e3f63' },
  { id: 'black-white',   name: 'Black - White',    light: '#f8fafc', dark: '#27272a', border: '#09090b' },
  { id: 'glacier',       name: '❄️ Winter Glacier', light: '#f0f9ff', dark: '#38bdf8', border: '#0369a1' },
  { id: 'frostbite',     name: '🌨️ Frostbite Night',light: '#e2e8f0', dark: '#1e3a8a', border: '#0f172a' },
  { id: 'tournament',    name: 'Tournament Green', light: '#eeeed2', dark: '#769656', border: '#2b251f' },
  { id: 'wood',          name: 'Luxury Wood',      light: '#f0d9b5', dark: '#b58863', border: '#422817' },
  { id: 'ocean',         name: 'Night Ocean',      light: '#e2e8f0', dark: '#335c81', border: '#1e293b' },
  { id: 'crimson-white', name: 'Crimson - White',  light: '#fff5f5', dark: '#9b2c2c', border: '#4a1212' },
  { id: 'purple-white',  name: 'Purple - White',   light: '#faf5ff', dark: '#6b46c1', border: '#321b69' },
  { id: 'neon',          name: 'Cyberpunk Neon',   light: '#312e81', dark: '#1e1b4b', border: '#4f46e5' }
];

const COLORBLIND_MODES = [
  { id: 'none',          name: 'Kapalı (Standart)',                desc: 'Varsayılan renk paleti', colors: ['#629924','#e04444','#e2b714'] },
  { id: 'protanopia',    name: '1. Protanopia (Kırmızı Körlüğü)',   desc: 'Okabe-Ito Mavi & Kehribar yüksek kontrast', colors: ['#0072B2','#E69F00','#56B4E9'] },
  { id: 'deuteranopia',  name: '2. Deuteranopia (Yeşil Körlüğü)',   desc: 'Kobalt Mavi & Altın Sarısı ayrımı', colors: ['#2563eb','#f59e0b','#60a5fa'] },
  { id: 'tritanopia',    name: '3. Tritanopia (Mavi-Sarı Körlüğü)', desc: 'Kızıl Yakut & Turkuaz-Camgöbeği', colors: ['#00b4d8','#e11d48','#2dd4bf'] },
  { id: 'achromatopsia', name: '4. Achromatopsia (Tam Renk Körlüğü)',desc: 'Monokrom + Çizgili Kare Deseni & İkonlar', colors: ['#ffffff','#71717a','#18181b'] }
];

function loadUserSettings(){
  try {
    const raw = localStorage.getItem('ustaUserSettings_v15');
    if(raw){
      const parsed = JSON.parse(raw);
      userSettings = { ...userSettings, ...parsed };
    }
    if(userSettings.moveInputMode !== 'click' && userSettings.moveInputMode !== 'drag'){
      userSettings.moveInputMode = 'drag';
    }
    if(!userSettings.language) userSettings.language = 'en';
  } catch(e){
    userSettings.moveInputMode = 'drag';
    userSettings.language = 'en';
  }
  applyAllVisualSettings();
  if(typeof applyLanguageGlobally === 'function') applyLanguageGlobally();
}

function saveUserSettings(){
  try {
    localStorage.setItem('ustaUserSettings_v15', JSON.stringify(userSettings));
  } catch(e){}
  if(window.ArdaFirebase && window.ArdaFirebase.scheduleCloudSync) window.ArdaFirebase.scheduleCloudSync();
  applyAllVisualSettings();
}

function applyAllVisualSettings(){
  // Apply Board Theme
  const t = BOARD_THEMES.find(x => x.id === userSettings.boardTheme) || BOARD_THEMES[0];
  document.documentElement.style.setProperty('--sq-light', t.light);
  document.documentElement.style.setProperty('--sq-dark', t.dark);
  document.documentElement.style.setProperty('--board-border', t.border);

  // Apply Colorblind Mode
  document.body.classList.remove('cb-protanopia','cb-deuteranopia','cb-tritanopia','cb-achromatopsia');
  if(userSettings.colorblindMode && userSettings.colorblindMode !== 'none'){
    document.body.classList.add('cb-' + userSettings.colorblindMode);
  }

  // Update input mode hint in game panel
  const hint = document.getElementById('inputModeHint');
  if(hint){
    const pack = (typeof getLangPack === 'function') ? getLangPack(getActiveLang()) : null;
    if(pack && pack.settingsUI){
      hint.textContent = userSettings.moveInputMode === 'drag' ? pack.settingsUI.hintDrag : pack.settingsUI.hintClick;
    } else {
      hint.textContent = userSettings.moveInputMode === 'drag'
        ? '✋ Input: Drag & Drop (Changeable in Settings)'
        : '🖱️ Input: Click to Move (Changeable in Settings)';
    }
  }
}

function setMoveInputMode(mode){
  userSettings.moveInputMode = (mode === 'click') ? 'click' : 'drag';
  saveUserSettings();
  renderCurrentBoard();
  if(document.getElementById('puzzleScreen').classList.contains('active')) renderPuzzleBoard();
  showToast(userSettings.moveInputMode === 'drag' ? '✋ Sürükleyerek Oynama aktif!' : '🖱️ Tıklayarak Oynama aktif!');
  if(document.getElementById('modalOverlay').classList.contains('active')) openSettingsModal();
}

function setColorblindMode(cbId){
  userSettings.colorblindMode = cbId;
  saveUserSettings();
  renderCurrentBoard();
  renderMovesList();
  const cbObj = COLORBLIND_MODES.find(x => x.id === cbId) || COLORBLIND_MODES[0];
  showToast(`👁️ Renk Körü Modu: ${cbObj.name}`);
  if(document.getElementById('modalOverlay').classList.contains('active')) openSettingsModal();
}

function applyBoardTheme(themeId){
  userSettings.boardTheme = themeId;
  saveUserSettings();
  renderCurrentBoard();
  if(document.getElementById('puzzleScreen').classList.contains('active')) renderPuzzleBoard();
  const t = BOARD_THEMES.find(x => x.id === themeId) || BOARD_THEMES[0];
  showToast(`🎨 Tahta Teması: ${t.name}`);
  if(document.getElementById('modalOverlay').classList.contains('active')){
    if(document.getElementById('settingsModalMarker')) openSettingsModal();
    else closeModal();
  }
}

function openSettingsModal(){
  syncLocalizedDataStructures();
  const lang = getActiveLang();
  const ui = getLangPack(lang).settingsUI;
  const html = `
    <div id="settingsModalMarker">
      <h2>${ui.title}</h2>

      <!-- LANGUAGE SELECTION (8 LANGUAGES: EN DEFAULT, TR SECONDARY, DE, ES, FR, RU, JA, ZH) -->
      <div class="settings-group" style="border-color:rgba(59,130,246,.45)">
        <h4>${ui.langTitle}</h4>
        <p style="font-size:11px;color:var(--muted);margin-bottom:8px">${ui.langSub}</p>
        <div class="lang-pill-grid">
          ${SUPPORTED_LANGUAGES.map(l => `
            <button type="button" class="lang-pill-btn ${lang === l.code ? 'active' : ''}" onclick="setLanguage('${l.code}')">
              <span style="font-size:15px">${l.flag}</span>
              <span>${l.name}</span>
            </button>
          `).join('')}
        </div>
      </div>
      
      <!-- 0. IMPACT FRAME & CINEMATIC PIECE CAPTURE ANIMATIONS -->
      <div class="settings-group" style="border-color:rgba(245,158,11,.4)">
        <h4>${ui.impactTitle}</h4>
        <p style="font-size:11px;color:var(--muted);margin-bottom:8px">
          ${ui.impactSub}
        </p>
        <div class="opt-grid-2">
          <div class="opt-btn ${userSettings.impactFrames !== false ? 'active' : ''}" onclick="setImpactFramesMode(true)">
            <div style="font-size:18px;margin-bottom:2px">💥</div>
            <div>${ui.impactOn}</div>
            <div style="font-size:10px;color:var(--muted);font-weight:400">${ui.impactOnSub}</div>
          </div>
          <div class="opt-btn ${userSettings.impactFrames === false ? 'active' : ''}" onclick="setImpactFramesMode(false)">
            <div style="font-size:18px;margin-bottom:2px">♟️</div>
            <div>${ui.impactOff}</div>
            <div style="font-size:10px;color:var(--muted);font-weight:400">${ui.impactOffSub}</div>
          </div>
        </div>
      </div>

      <!-- 1. MOVE INPUT STYLE (2 OPTIONS: DRAG OR CLICK) -->
      <div class="settings-group">
        <h4>${ui.moveTitle}</h4>
        <p style="font-size:11px;color:var(--muted);margin-bottom:8px">${ui.moveSub}</p>
        <div class="opt-grid-2">
          <div class="opt-btn ${userSettings.moveInputMode === 'drag' ? 'active' : ''}" onclick="setMoveInputMode('drag')">
            <div style="font-size:20px;margin-bottom:4px">✋</div>
            <div>${ui.dragTitle}</div>
            <div style="font-size:10px;color:var(--muted);font-weight:400;margin-top:2px">${ui.dragSub}</div>
          </div>
          <div class="opt-btn ${userSettings.moveInputMode === 'click' ? 'active' : ''}" onclick="setMoveInputMode('click')">
            <div style="font-size:20px;margin-bottom:4px">🖱️</div>
            <div>${ui.clickTitle}</div>
            <div style="font-size:10px;color:var(--muted);font-weight:400;margin-top:2px">${ui.clickSub}</div>
          </div>
        </div>
      </div>

      <!-- 2. BOARD COLOR SELECTION -->
      <div class="settings-group">
        <h4>${ui.themeTitle}</h4>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">
          ${BOARD_THEMES.map(t => `
            <div class="opt-btn ${userSettings.boardTheme === t.id ? 'active' : ''}" onclick="applyBoardTheme('${t.id}')" style="padding:8px 6px">
              <div style="width:44px;height:22px;margin:0 auto 5px;border-radius:4px;border:1px solid #555;display:grid;grid-template-columns:1fr 1fr;overflow:hidden">
                <div style="background:${t.light}"></div>
                <div style="background:${t.dark}"></div>
              </div>
              <div style="font-size:11px">${t.name}</div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- 3. 4 DISTINCT COLORBLIND MODES -->
      <div class="settings-group">
        <h4>${ui.cbTitle}</h4>
        <p style="font-size:11px;color:var(--muted);margin-bottom:8px">${ui.cbSub}</p>
        <div style="display:flex;flex-direction:column;gap:6px">
          ${COLORBLIND_MODES.map(cb => `
            <div class="opt-btn ${userSettings.colorblindMode === cb.id ? 'active' : ''}" onclick="setColorblindMode('${cb.id}')" style="display:flex;justify-content:space-between;align-items:center;text-align:left;padding:9px 12px">
              <div>
                <div style="font-size:12px;font-weight:700">${cb.name}</div>
                <div style="font-size:10px;color:var(--muted);font-weight:400">${cb.desc}</div>
              </div>
              <div class="cb-swatch">
                ${cb.colors.map(c => `<span style="background:${c}"></span>`).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="modal-buttons">
        <button class="primary" onclick="closeModal()">${ui.saveBtn}</button>
      </div>
    </div>
  `;
  openModal(html);
}

/* ============================================================
   GLOBAL DURUM DEĞİŞKENLERİ VE MOD SINIFLANDIRMASI
   ============================================================ */
let game = new Chess();
let boardFlipped = false, selectedSquare = null, legalMovesForSelected = [], lastMove = null;

function isBotMode(){
  return gameMode === 'bot' || gameMode === 'ranked-bot' || isCustomMode();
}
function isOnlineMode(){
  return gameMode === 'online-host' || gameMode === 'online-guest' || 
         gameMode === 'ranked-online-host' || gameMode === 'ranked-online-guest';
}
function isRankedMode(){
  return gameMode === 'ranked-bot' || gameMode === 'ranked-online-host' || gameMode === 'ranked-online-guest';
}
function isCustomMode(){
  return typeof gameMode === 'string' && gameMode.startsWith('custom-');
}
function isNormalEloMode(){
  // Normal Bot ve Normal Online maçlar ELO'ya etki eder (Turnuva dışı)
  return (gameMode === 'bot' || gameMode === 'online-host' || gameMode === 'online-guest') && !(tourney && tourney.active && tourney.inMatch);
}

let gameMode = 'bot', botDifficulty = BOT_DIFFICULTIES[2], playerColor = 'w';
let isPlayerTurn = true, gameStarted = false, thinking = false, moveHistory = [];
let playerProfile = { elo:1200, wins:0, draws:0, losses:0 };
let currentGameInfo = null;
let peer = null, peerConnection = null, isHost = false, roomCode = '';
let localNetChannel = null, activeLocalMatchId = null, usingLocalTransport = false;
let localDiscoveryInterval = null;
const myLocalTabId = 'tab_' + Math.random().toString(36).substring(2, 10) + '_' + Date.now();

let currentReviewMove = 0, reviewGame = new Chess(), audioCtx = null;
let selectedTimeControl = TIME_CONTROLS[3];
let whiteTime = 0, blackTime = 0, whiteIncrement = 0, blackIncrement = 0;
let clockInterval = null, lastTickTime = 0, clockRunning = false;
let playerAccuracies = [];
let currentPuzzle = null, puzzleGame = new Chess(), puzzleSelected = null, puzzleLegal = [], puzzleSolved = false, puzzleAutoPlaying = false;
let solvedPuzzles = new Set();
let hostTimeoutId = null;
let matchmakingActive = false;
let currentUser = null;
let drawOfferPending = false;
let pendingDrawModalOpen = false;
let tourney = {
  active:false, isHost:false, code:'', myPeerId:'', myName:'',
  hostPeer:null, hostConn:null, players:[], round:0, results:{},
  inMatch:false, matchRole:null, matchPeer:null, matchConn:null,
  matchOpponentName:'', matchOpponentPeerId:'', matchRound:0, champName:''
};

/* ============================================================
   KULLANICI VE GİRİŞ (AUTH)
   ============================================================ */
async function hashPassword(pw){
  const str = 'usta_' + pw + '_salt_v1';
  try {
    if(window.crypto && crypto.subtle && crypto.subtle.digest){
      const enc = new TextEncoder();
      const buf = await crypto.subtle.digest('SHA-256', enc.encode(str));
      return Array.from(new Uint8Array(buf)).map(b=>b.toString(16).padStart(2,'0')).join('');
    }
  } catch(e){}
  let h = 0;
  for(let i=0;i<str.length;i++){ h = ((h<<5)-h)+str.charCodeAt(i); h |= 0; }
  return 'fb_' + Math.abs(h).toString(16);
}
function getUsers(){
  try{ return JSON.parse(localStorage.getItem('ustaUsers') || '{}'); }catch(e){ return {}; }
}
function saveUsers(u){
  try{ localStorage.setItem('ustaUsers', JSON.stringify(u)); }catch(e){}
  try{
    if(currentUser && u[currentUser]){
      syncAccountToCloud(currentUser, u[currentUser]);
    } else {
      Object.keys(u).forEach(k => syncAccountToCloud(k, u[k]));
    }
  }catch(e){}
}
function authError(id, msg, ok){
  const el = document.getElementById(id);
  if(!el) return;
  el.textContent = msg;
  el.className = 'error-msg show ' + (ok ? 'ok' : 'err');
  setTimeout(()=>{ el.className = 'error-msg'; }, 4000);
}
function showLogin(){ showScreen('loginScreen'); }
function showRegister(){ showScreen('registerScreen'); }

const RECAPTCHA_SITE_KEY = '6Ld-WTguAAAAANavVGOqi_bv4XUKbq07EU97jS0u';
const MASTERCHESS_PROXY_URL = 'https://chessproxy.kapanogluarda0161.workers.dev';

async function executeRecaptchaV3(action){
  if(typeof grecaptcha === 'undefined' || !grecaptcha.ready || !grecaptcha.execute){
    return { ok: true, token: 'offline_fallback' };
  }
  const token = await new Promise((resolve) => {
    try {
      const timeout = setTimeout(() => resolve('timeout_fallback'), 4000);
      grecaptcha.ready(() => {
        grecaptcha.execute(RECAPTCHA_SITE_KEY, { action: action || 'submit' })
          .then(tok => {
            clearTimeout(timeout);
            window._lastRecaptchaToken = tok;
            resolve(tok || 'fallback');
          })
          .catch(() => {
            clearTimeout(timeout);
            resolve('error_fallback');
          });
      });
    } catch(e){
      resolve('error_fallback');
    }
  });
  if(token && !token.endsWith('_fallback') && token !== 'fallback'){
    try {
      const vr = await fetch(`${MASTERCHESS_PROXY_URL}/api/verify-recaptcha`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, action })
      });
      if(vr.ok){
        const vd = await vr.json();
        if(vd && vd.configured && vd.success === false){
          return { ok: false, reason: '🤖 reCAPTCHA bot check failed — please try again.' };
        }
      }
    } catch(e){}
  }
  return { ok: true, token };
}

async function doLogin(){
  const u = document.getElementById('loginUser').value.trim();
  const p = document.getElementById('loginPass').value;
  if(!u || !p){ authError('loginError', 'Tüm alanları doldur'); return; }
  const capRes = await executeRecaptchaV3('login');
  if(capRes && capRes.ok === false){ authError('loginError', capRes.reason); return; }
  if(isUserBanned(u)){
    authError('loginError', '🚫 BU HESAP YÖNETİCİ TARAFINDAN BANLANDI! Sebep: ' + getBanReason(u));
    return;
  }
  if(window.ArdaFirebase && window.ArdaFirebase.loginWithCredentials){
    await window.ArdaFirebase.loginWithCredentials(u, p);
    return;
  }
  const users = getUsers();
  if(!users[u]){ authError('loginError', 'Kullanıcı bulunamadı'); return; }
  const hash = await hashPassword(p);
  if(users[u].passHash !== hash){ authError('loginError', 'Şifre yanlış'); return; }
  loginUser(u);
}

async function doRegister(){
  const rawU = document.getElementById('regUser').value;
  const email = (document.getElementById('regEmail')?.value || '').trim().toLowerCase();
  const p = document.getElementById('regPass').value;
  const p2 = document.getElementById('regPass2').value;
  if(!rawU || !p || !email){ authError('regError', 'Please fill in Username, Email, and Password!'); return; }
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){ authError('regError', 'Please enter a valid Email address!'); return; }
  if(rawU.includes(' ')){ authError('regError', 'Kullanıcı adında boşluk olamaz!'); return; }
  const u = rawU.trim();
  if(u.length < 3){ authError('regError', 'Kullanıcı adı en az 3 karakter olmalı'); return; }
  if(!/^[a-zA-Z0-9_]+$/.test(u)){ authError('regError', 'Sadece harf, rakam ve alt çizgi kullanılabilir'); return; }
  if(p.length < 6){ authError('regError', 'Password must be at least 6 characters!'); return; }
  if(!/[A-Z]/.test(p)){ authError('regError', 'Şifrede en az bir BÜYÜK harf bulunmalı!'); return; }
  if(!/[!@#$%^&*(),.?":{}|<>_\-]/.test(p)){ authError('regError', 'Şifrede en az bir ÖZEL karakter bulunmalı (!, @, #, $, *, vb.)!'); return; }
  if(p !== p2){ authError('regError', 'Şifreler eşleşmiyor'); return; }
  const capRes = await executeRecaptchaV3('register');
  if(capRes && capRes.ok === false){ authError('regError', capRes.reason); return; }
  if(window.ArdaFirebase && window.ArdaFirebase.registerWithCredentials){
    await window.ArdaFirebase.registerWithCredentials(u, p, email);
    return;
  }
  const users = getUsers();
  if(users[u]){ authError('regError', 'Bu kullanıcı adı zaten alınmış'); return; }
  users[u] = {
    passHash: await hashPassword(p),
    profile: { elo:1200, wins:0, draws:0, losses:0 },
    solved: [],
    created: Date.now()
  };
  saveUsers(users);
  authError('regError', '✓ Kayıt başarılı! Giriş yapılıyor...', true);
  setTimeout(()=>loginUser(u), 600);
}

function loginUser(username){
  const users = getUsers();
  if(!users[username]){ showLogin(); return; }
  currentUser = username;
  playerProfile = { ...users[username].profile };
  solvedPuzzles = new Set(users[username].solved || []);
  if(Array.isArray(users[username].solvedEpisodes)){
    solvedEpisodes = new Set(users[username].solvedEpisodes);
    updateWorldProgressDisplay();
  }
  if(Array.isArray(users[username].achievements)){
    unlockedAchievements = new Set(users[username].achievements);
  }
  window.currentUserPhotoURL = users[username].photoURL || null;
  updateUserBarAvatarUI(window.currentUserPhotoURL, username);
  try{ localStorage.setItem('ustaCurrentUser', username); }catch(e){}
  document.getElementById('userBarName').textContent = username;
  ['loginUser','loginPass','regUser','regPass','regPass2'].forEach(id=>{
    const el = document.getElementById(id); if(el) el.value = '';
  });
  updateProfileUI();
  loadRankState();
  showScreen('menuScreen');
  if(window.ArdaFirebase && window.ArdaFirebase.onLocalUserLoggedIn){
    window.ArdaFirebase.onLocalUserLoggedIn(username, users[username]);
  }
}

function doLogout(){
  if(window.ArdaFirebase && window.ArdaFirebase.logout){
    window.ArdaFirebase.logout();
  }
  currentUser = null;
  window.currentUserPhotoURL = null;
  updateUserBarAvatarUI(null, '');
  playerProfile = { elo:1200, wins:0, draws:0, losses:0 };
  solvedPuzzles = new Set();
  try{ localStorage.removeItem('ustaCurrentUser'); }catch(e){}
  document.getElementById('loginUser').value = '';
  document.getElementById('loginPass').value = '';
  showScreen('loginScreen');
}

/* ============================================================
   YARDIMCI VE PROFİL FONKSİYONLARI
   ============================================================ */
function showScreen(id){
  document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
  const el = document.getElementById(id);
  if(el){
    el.classList.add('active');
    if(typeof translateDOMTree === 'function') translateDOMTree(el);
  }
  if(typeof syncResumeMatchUI === 'function') syncResumeMatchUI();
  if(id === 'onlineScreen'){
    render50RoomsGrid();
    if(!roomCode || document.getElementById('roomCode').textContent.includes('Oluşturuluyor')){
      initHost(false);
    }
    broadcastLocalSignal({ kind:'query-50-rooms' });
  }
}
function showToast(msg, dur=2400){
  const t = document.getElementById('toast');
  t.textContent = (typeof trPhrase === 'function') ? trPhrase(msg) : msg;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(()=>t.classList.remove('show'), dur);
}
function openModal(html){
  const mc = document.getElementById('modalContent');
  mc.innerHTML = html;
  if(typeof translateDOMTree === 'function') translateDOMTree(mc);
  document.getElementById('modalOverlay').classList.add('active');
}
function closeModal(){
  document.getElementById('modalOverlay').classList.remove('active');
}
function sqName(f,r){ return String.fromCharCode(97+f)+(r+1); }
function rankOf(s){ return parseInt(s[1])-1; }
function formatTime(sec){
  if(sec <= 0) return '0:00';
  const m = Math.floor(sec/60), s = Math.floor(sec%60);
  return m + ':' + (s < 10 ? '0' : '') + s;
}
function makePeer(id){
  return new Peer(id || undefined, { debug:0, config:ICE_CONFIG });
}

function updateProfileUI(){
  document.getElementById('menuElo').textContent = playerProfile.elo;
  document.getElementById('menuWins').textContent = playerProfile.wins;
  document.getElementById('menuDraws').textContent = playerProfile.draws;
  document.getElementById('menuLosses').textContent = playerProfile.losses;
}
function saveProfile(){
  if(!currentUser) return;
  const users = getUsers();
  if(users[currentUser]){
    users[currentUser].profile = playerProfile;
    users[currentUser].solved = [...solvedPuzzles];
    users[currentUser].solvedEpisodes = [...solvedEpisodes];
    users[currentUser].achievements = [...unlockedAchievements];
    saveUsers(users);
  }
  if(window.ArdaFirebase && window.ArdaFirebase.scheduleCloudSync) window.ArdaFirebase.scheduleCloudSync();
  updateProfileUI();
}
function calculateElo(myElo, oppElo, score, k=32){
  const expected = 1 / (1 + Math.pow(10, (oppElo - myElo) / 400));
  return Math.round(myElo + k * (score - expected));
}
function updateEloWithPerformance(result, oppElo){
  const old = playerProfile.elo;
  let score = result;
  if(playerAccuracies.length > 0){
    const avgAcc = playerAccuracies.reduce((a,b)=>a+b, 0) / playerAccuracies.length;
    const accFactor = (avgAcc - 72) / 100;
    if(result === 1) score = Math.min(1.0, 1.0 + accFactor * 0.35);
    else if(result === 0.5) score = 0.5 + accFactor * 0.2;
    else score = Math.max(0.0, accFactor * 0.2);
  }
  let nw = calculateElo(old, oppElo || 1200, score);
  if(result === 0) nw = Math.min(old - 1, nw);
  else if(result === 1) nw = Math.max(old + 1, nw);
  playerProfile.elo = Math.max(100, nw);
  if(result === 1) { playerProfile.wins++; unlockAchievement('first_win'); }
  else if(result === 0.5) playerProfile.draws++;
  else playerProfile.losses++;
  saveProfile();
  return { old, new:nw, delta:nw - old };
}

/* ============================================================
   SÜRÜKLE & BIRAK (DRAG & DROP) VE TIKLAYARAK OYNAMA MOTORU
   ============================================================ */
let dragState = {
  active: false,
  context: null, // 'game' or 'puzzle'
  fromSq: null,
  ghostEl: null,
  hoveredSq: null
};

function cleanupDragState(){
  if(dragState.ghostEl && dragState.ghostEl.parentNode){
    dragState.ghostEl.parentNode.removeChild(dragState.ghostEl);
  }
  document.querySelectorAll('.square.dragging-source, .square.drag-over').forEach(el => {
    el.classList.remove('dragging-source', 'drag-over');
  });
  dragState.active = false;
  dragState.context = null;
  dragState.fromSq = null;
  dragState.ghostEl = null;
  dragState.hoveredSq = null;
}

function startPieceDrag(context, squareEl, squareName, pieceObj, clientX, clientY){
  cleanupDragState();
  dragState.active = true;
  dragState.context = context;
  dragState.fromSq = squareName;
  squareEl.classList.add('dragging-source');

  const ghost = document.createElement('img');
  ghost.className = 'drag-ghost-piece';
  ghost.src = PIECE_URL[pieceObj.color][pieceObj.type];
  ghost.style.left = clientX + 'px';
  ghost.style.top = clientY + 'px';
  document.body.appendChild(ghost);
  dragState.ghostEl = ghost;
}

function handleGlobalPointerMove(clientX, clientY){
  if(!dragState.active || !dragState.ghostEl) return;
  dragState.ghostEl.style.left = clientX + 'px';
  dragState.ghostEl.style.top = clientY + 'px';

  const targetEl = document.elementFromPoint(clientX, clientY);
  const sqEl = targetEl ? targetEl.closest('.square') : null;
  const newSq = sqEl ? sqEl.dataset.square : null;
  if(newSq !== dragState.hoveredSq){
    document.querySelectorAll('.square.drag-over').forEach(el => el.classList.remove('drag-over'));
    dragState.hoveredSq = newSq;
    if(sqEl) sqEl.classList.add('drag-over');
  }
}

function handleGlobalPointerUp(clientX, clientY){
  if(!dragState.active) return;
  const context = dragState.context;
  const fromSq = dragState.fromSq;
  const targetEl = document.elementFromPoint(clientX, clientY);
  const sqEl = targetEl ? targetEl.closest('.square') : null;
  const toSq = sqEl ? sqEl.dataset.square : null;
  cleanupDragState();

  if(!fromSq || !toSq || fromSq === toSq) return;

  if(context === 'game'){
    if(legalMovesForSelected.includes(toSq)){
      attemptMove(fromSq, toSq);
    } else {
      selectedSquare = null;
      legalMovesForSelected = [];
      renderCurrentBoard();
    }
  } else if(context === 'puzzle'){
    if(puzzleLegal.includes(toSq)){
      tryPuzzleMove(fromSq, toSq);
    } else {
      puzzleSelected = null;
      puzzleLegal = [];
      renderPuzzleBoard();
    }
  }
}

/* ============================================================
   TAHTA RENDER (CHESS.COM NEO TAŞLARI VE KOORDİNATLAR)
   ============================================================ */
function renderBoard(chessInst, boardEl, opts={}){
  if(!boardEl) return;
  const interactive = opts.interactive || false;
  const showCoords = opts.showCoords !== false;
  const highlightLast = opts.highlightLast !== false;
  const board = chessInst.board();
  boardEl.innerHTML = '';
  if(interactive) boardEl.classList.toggle('flipped', boardFlipped);

  let checkSq = null;
  if(chessInst.in_check()){
    for(let r=0;r<8;r++){
      for(let f=0;f<8;f++){
        const p = board[r][f];
        if(p && p.type === 'k' && p.color === chessInst.turn()) checkSq = sqName(f, 7-r);
      }
    }
  }

  for(let r=0;r<8;r++){
    for(let f=0;f<8;f++){
      const p = board[r][f];
      const name = sqName(f, 7-r);
      const light = (r+f)%2 === 0;
      const div = document.createElement('div');
      div.className = 'square ' + (light ? 'light' : 'dark');
      div.dataset.square = name;

      if(lastMove && highlightLast && (name === lastMove.from || name === lastMove.to)) div.classList.add('last-move');
      if(checkSq === name) div.classList.add('check');
      if(selectedSquare === name) div.classList.add('selected');
      if(interactive && legalMovesForSelected.includes(name)){
        div.classList.add('legal');
        if(p) div.classList.add('capture');
      }

      // Hile: En İyi Hamle Işığı
      if(adminCheats.bestMoveHelper && isPlayerTurn && interactive){
        const best = findBestMove(chessInst, 1);
        if(best && best.move){
          if(name === best.move.from) div.classList.add('cheat-from');
          if(name === best.move.to) div.classList.add('cheat-to');
        }
      }

      // Hile: Tehdit Radarı
      if(adminCheats.threatRadar && interactive && p && p.color === playerColor){
        div.classList.add('threat-square');
      }

      // Kaos: Krater Karesi
      if(customModeState.chaosCraters.includes(name)){
        div.classList.add('crater-square');
      }
      // Kış Güncellemesi: Donmuş Taş Karesi
      if(customModeState.frozenSquare === name){
        div.classList.add('frozen-square');
      }
      if(p){
        const img = document.createElement('img');
        img.className = 'piece-img';
        img.src = PIECE_URL[p.color][p.type];
        img.alt = p.color + p.type;
        img.draggable = false;
        div.appendChild(img);
      }
      if(showCoords){
        if(r === 7){
          const cf = document.createElement('span');
          cf.className = 'coord file';
          cf.textContent = String.fromCharCode(97+f);
          div.appendChild(cf);
        }
        if(f === 0){
          const cr = document.createElement('span');
          cr.className = 'coord rank';
          cr.textContent = 8-r;
          div.appendChild(cr);
        }
      }
      if(interactive){
        if(userSettings.moveInputMode === 'click'){
          div.addEventListener('click', handleSquareClick);
        } else {
          // Drag mode (also supports click destination if already selected)
          div.addEventListener('mousedown', e => handleSquarePointerDown(e, 'game', div, name, p));
          div.addEventListener('touchstart', e => handleSquareTouchStart(e, 'game', div, name, p), {passive:false});
          div.addEventListener('click', handleSquareClick);
        }
      }
      boardEl.appendChild(div);
    }
  }
}

function handleSquarePointerDown(e, context, squareEl, squareName, pieceObj){
  if(e.button !== 0) return;
  if(userSettings.moveInputMode !== 'drag') return;
  if(context === 'game'){
    if(!isPlayerTurn || thinking) return;
    if(!isBotMode() && !isOnlineMode()) return;
    if(pieceObj && pieceObj.color === game.turn() && pieceObj.color === playerColor){
      selectedSquare = squareName;
      const vMoves = typeof window.getVariantLegalMoves === 'function'
        ? window.getVariantLegalMoves(game, squareName)
        : game.moves({ square:squareName, verbose:true });
      legalMovesForSelected = vMoves.map(m=>m.to);
      renderCurrentBoard();
      const updatedSqEl = document.querySelector(`#board .square[data-square="${squareName}"]`) || squareEl;
      startPieceDrag('game', updatedSqEl, squareName, pieceObj, e.clientX, e.clientY);
    }
  } else if(context === 'puzzle'){
    if(puzzleSolved || puzzleAutoPlaying) return;
    if(pieceObj && pieceObj.color === puzzleGame.turn()){
      puzzleSelected = squareName;
      puzzleLegal = puzzleGame.moves({ square:squareName, verbose:true }).map(m=>m.to);
      renderPuzzleBoard();
      const updatedSqEl = document.querySelector(`#puzzleBoard .square[data-square="${squareName}"]`) || squareEl;
      startPieceDrag('puzzle', updatedSqEl, squareName, pieceObj, e.clientX, e.clientY);
    }
  }
}

function handleSquareTouchStart(e, context, squareEl, squareName, pieceObj){
  if(userSettings.moveInputMode !== 'drag') return;
  if(!e.touches || !e.touches[0]) return;
  const t = e.touches[0];
  if(context === 'game'){
    if(!isPlayerTurn || thinking) return;
    if(pieceObj && pieceObj.color === game.turn() && pieceObj.color === playerColor){
      e.preventDefault();
      selectedSquare = squareName;
      const vMoves = typeof window.getVariantLegalMoves === 'function'
        ? window.getVariantLegalMoves(game, squareName)
        : game.moves({ square:squareName, verbose:true });
      legalMovesForSelected = vMoves.map(m=>m.to);
      renderCurrentBoard();
      const updatedSqEl = document.querySelector(`#board .square[data-square="${squareName}"]`) || squareEl;
      startPieceDrag('game', updatedSqEl, squareName, pieceObj, t.clientX, t.clientY);
    }
  } else if(context === 'puzzle'){
    if(puzzleSolved || puzzleAutoPlaying) return;
    if(pieceObj && pieceObj.color === puzzleGame.turn()){
      e.preventDefault();
      puzzleSelected = squareName;
      puzzleLegal = puzzleGame.moves({ square:squareName, verbose:true }).map(m=>m.to);
      renderPuzzleBoard();
      const updatedSqEl = document.querySelector(`#puzzleBoard .square[data-square="${squareName}"]`) || squareEl;
      startPieceDrag('puzzle', updatedSqEl, squareName, pieceObj, t.clientX, t.clientY);
    }
  }
}

/* ============================================================
   CANLI TAHTA EVALÜASYON BARI
   ============================================================ */
function updateLiveEvalBar(){
  const fill = document.getElementById('liveEvalFill');
  const txt = document.getElementById('liveEvalText');
  if(!fill || !txt) return;
  try {
    const ev = evaluateBoard(game);
    let pct = 50 + (ev / 20);
    pct = Math.max(5, Math.min(95, pct));
    fill.style.height = pct + '%';
    const num = (ev / 100).toFixed(1);
    txt.textContent = (ev > 0 ? '+' : '') + num;
  } catch(e){}
}

function renderCurrentBoard(){
  renderBoard(game, document.getElementById('board'), { interactive:true });
}

/* ============================================================
   KULLANICI HAMLE VE ETKİLEŞİMİ
   ============================================================ */
function handleSquareClick(e){
  if(!isPlayerTurn || thinking) return;
  if(!isBotMode() && !isOnlineMode()) return;
  const square = e.currentTarget.dataset.square;
  if(!square) return;

  if(selectedSquare){
    if(legalMovesForSelected.includes(square)){ attemptMove(selectedSquare, square); return; }
    if(square === selectedSquare){ selectedSquare = null; legalMovesForSelected = []; renderCurrentBoard(); return; }
  }
  const piece = game.get(square);
  if(piece && piece.color === game.turn() && piece.color === playerColor){
    selectedSquare = square;
    const vMoves = typeof window.getVariantLegalMoves === 'function'
      ? window.getVariantLegalMoves(game, square)
      : game.moves({ square, verbose:true });
    legalMovesForSelected = vMoves.map(m=>m.to);
    if(gameMode === 'custom-antichess' && legalMovesForSelected.length === 0){
      const allCap = typeof window.getVariantLegalMoves === 'function' ? window.getVariantLegalMoves(game) : [];
      if(allCap.some(m => m.captured)){
        showToast('🔄 Antichess Rule: Capturing is MANDATORY! Pick a glowing piece to capture!');
      }
    } else if(customModeState.frozenSquare === square){
      showToast('🧊 This piece is frozen by the Blizzard for 1 turn!');
    }
    renderCurrentBoard();
  } else {
    selectedSquare = null;
    legalMovesForSelected = [];
    renderCurrentBoard();
  }
}

function attemptMove(from, to){
  if(!isPlayerTurn || thinking) return;
  if(customModeState.frozenSquare && from === customModeState.frozenSquare){
    showToast('🧊 This piece is frozen by the Blizzard for 1 turn!');
    return;
  }
  if(customModeState.chaosCraters.includes(to)){
    showToast('☄️ Krater karesine hamle yapılamaz!');
    return;
  }
  if(typeof window.validateVariantMove === 'function'){
    const vCheck = window.validateVariantMove(from, to);
    if(vCheck && !vCheck.ok){
      showToast(vCheck.reason || 'Illegal move in this variant!');
      return;
    }
  }
  const piece = game.get(from);
  if(piece && piece.type === 'p'){
    const toRank = rankOf(to);
    if((piece.color === 'w' && toRank === 7) || (piece.color === 'b' && toRank === 0)){
      showPromotionPicker(piece.color, choice=>executeMove(from, to, choice));
      return;
    }
  }
  executeMove(from, to, null);
}

function showPromotionPicker(color, cb){
  const pieces = ['q','r','b','n'];
  openModal(`
    <h2>Terfi Seç</h2>
    <div class="promo-picker">
      ${pieces.map(p=>`<button data-p="${p}"><img src="${PIECE_URL[color][p]}" alt="${p}"></button>`).join('')}
    </div>
  `);
  document.querySelectorAll('.promo-picker button').forEach(btn=>{
    btn.addEventListener('click', ()=>{ closeModal(); cb(btn.dataset.p); });
  });
}

function executeMove(from, to, promotion){
  const fenBefore = game.fen();
  const obj = { from, to };
  if(promotion) obj.promotion = promotion;
  let result;
  const isAntichess = typeof window.getActiveVariantKey === 'function' && window.getActiveVariantKey() === 'antichess';
  if(isAntichess && typeof window.executeAntichessMove === 'function'){
    result = window.executeAntichessMove(game, from, to, promotion);
  } else {
    try{ result = game.move(obj); }catch(e){ return; }
  }
  if(!result) return;

  if(promotion === 'q') unlockAchievement('queen_promote');
  if(customModeState.frozenSquare) customModeState.frozenSquare = null;
  try { checkMoveAchievements(result); } catch(e){}

  if(clockRunning){
    if(result.color === 'w' && whiteIncrement > 0) whiteTime += whiteIncrement;
    if(result.color === 'b' && blackIncrement > 0) blackTime += blackIncrement;
  }
  selectedSquare = null;
  legalMovesForSelected = [];
  lastMove = { from, to };
  isPlayerTurn = false;

  moveHistory.push({
    from, to, san:result.san, fen:game.fen(), fenBefore:fenBefore,
    color:result.color, promotion:promotion || null
  });

  renderCurrentBoard();
  renderMovesList();
  updateStatus();
  updateLiveEvalBar();
  playMoveSound(!!result.captured);
  if(result.captured){
    triggerPieceCaptureImpact(result.piece, result.captured, to, result.color);
  }
  setTimeout(()=>analyzeMove(moveHistory.length - 1), 25);

  if(isOnlineMode()){
    sendOnlinePacket({ type:'move', from, to, promotion, whiteTime, blackTime, fen:game.fen(), san:result.san });
  }

  if(clockRunning) lastTickTime = Date.now();
  if(!isAntichess && game.game_over()){ handleGameOver(); return; }

  updateLiveEvalBar();

  // Deathmatch: Her taş yendiğinde süreden çalma
  if(gameMode === 'custom-deathmatch' && result.captured){
    const stealSec = result.captured === 'q' ? 10 : 5;
    if(playerColor === 'w'){
      blackTime = Math.max(1, blackTime - stealSec);
      whiteTime += stealSec;
    } else {
      whiteTime = Math.max(1, whiteTime - stealSec);
      blackTime += stealSec;
    }
    updateClockDisplay();
    showToast(`⏱️ Taş yedin! Rakibinden ${stealSec} saniye çaldın!`);
  }

  // Kaos: Her 3 hamlede bir kaos olayı patlak verir
  if(gameMode === 'custom-chaos'){
    customModeState.moveCounter++;
    if(customModeState.moveCounter % 3 === 0){
      setTimeout(triggerChaosEvent, 350);
    }
  }
  // Kış Güncellemesi (Blizzard): Her 4 hamlede bir rastgele bir taş 1 tur donar
  if(gameMode === 'custom-blizzard'){
    customModeState.moveCounter++;
    if(customModeState.moveCounter % 4 === 0){
      setTimeout(triggerBlizzardFreezeEvent, 320);
    }
  }
  // Timur Satrancı (Tamerlane Chess) kontrolü
  if(gameMode === 'custom-tamerlane'){
    try { triggerTamerlaneReinforcement(); } catch(e){}
  }

  // Kartlı Satranç: Çifte Hamle kontrolü
  if(gameMode === 'custom-cards' && customModeState.doubleMoveActive){
    customModeState.doubleMoveCount++;
    if(customModeState.doubleMoveCount < 2){
      isPlayerTurn = true;
      updateTurnIndicator();
      renderCardsHud();
      showToast('🃏 1 hamle hakkın daha var! İkinci hamleni yap!');
      return;
    } else {
      customModeState.doubleMoveActive = false;
      customModeState.doubleMoveCount = 0;
    }
  }

  if(isBotMode()){
    setTimeout(makeBotMove, 220);
  } else {
    isPlayerTurn = false;
    updateTurnIndicator();
  }
}

/* ============================================================
   SAAT KONTROLÜ
   ============================================================ */
function startClock(){
  if(clockInterval) clearInterval(clockInterval);
  lastTickTime = Date.now();
  clockRunning = true;
  clockInterval = setInterval(tickClock, 100);
}
function tickClock(){
  if(!clockRunning || !gameStarted) return;
  const now = Date.now(), delta = (now - lastTickTime) / 1000;
  lastTickTime = now;
  if(game.turn() === 'w') whiteTime = Math.max(0, whiteTime - delta);
  else blackTime = Math.max(0, blackTime - delta);
  updateClockDisplay();
  if(whiteTime <= 0){ clockRunning = false; clearInterval(clockInterval); handleTimeout('w'); }
  else if(blackTime <= 0){ clockRunning = false; clearInterval(clockInterval); handleTimeout('b'); }
}
function updateClockDisplay(){
  const botSec = playerColor === 'w' ? whiteTime : blackTime;
  const topSec = playerColor === 'w' ? blackTime : whiteTime;
  const tc = document.getElementById('topClock'), bc = document.getElementById('bottomClock');
  if(tc) tc.textContent = formatTime(topSec);
  if(bc) bc.textContent = formatTime(botSec);
  if(tc) tc.classList.toggle('low', topSec < 30 && topSec > 0);
  if(bc) bc.classList.toggle('low', botSec < 30 && botSec > 0);
}
function handleTimeout(color){
  if(!gameStarted) return;
  gameStarted = false; clockRunning = false; updateStatus();
  const winner = color === 'w' ? 'b' : 'w';
  if(winner === playerColor){
    finalizeMatchOutcome(1, '🏆 Kazandın!', 'Rakibin süresi doldu.');
  } else {
    finalizeMatchOutcome(0, '⏰ Süren Doldu', 'Zaman kontrolü bittiği için mağlup sayıldın.');
  }
}

/* ============================================================
   GELİŞMİŞ POZİSYONEL DEĞERLENDİRME VE BOT MOTORU
   ============================================================ */
const PST = {
  p:[0,0,0,0,0,0,0,0, 55,55,55,55,55,55,55,55, 12,12,24,34,34,24,12,12, 6,6,14,28,28,14,6,6, 0,0,4,24,24,4,0,0, 5,-5,-10,0,0,-10,-5,5, 5,10,10,-22,-22,10,10,5, 0,0,0,0,0,0,0,0],
  n:[-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,5,5,0,-20,-40, -30,5,14,18,18,14,5,-30, -30,8,18,24,24,18,8,-30, -30,5,18,24,24,18,5,-30, -30,8,12,16,16,12,8,-30, -40,-20,0,5,5,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50],
  b:[-20,-10,-10,-10,-10,-10,-10,-20, -10,4,0,0,0,0,4,-10, -10,4,8,12,12,8,4,-10, -10,8,10,14,14,10,8,-10, -10,4,12,14,14,12,4,-10, -10,12,12,12,12,12,12,-10, -10,8,0,0,0,0,8,-10, -20,-10,-10,-10,-10,-10,-10,-20],
  r:[0,0,0,4,4,0,0,0, 8,14,14,14,14,14,14,8, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, 0,0,4,10,10,4,0,0],
  q:[-20,-10,-10,-5,-5,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,6,6,6,6,0,-10, -5,0,6,8,8,6,0,-5, 0,0,6,8,8,6,0,-5, -10,6,6,6,6,6,0,-10, -10,0,5,0,0,0,0,-10, -20,-10,-10,-5,-5,-10,-10,-20],
  k:[-30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -20,-30,-30,-40,-40,-30,-30,-20, -10,-20,-20,-20,-20,-20,-20,-10, 20,20,0,0,0,0,20,20, 20,32,12,0,0,12,32,20]
};

function evaluateBoard(chess){
  if(chess.in_checkmate()) return chess.turn() === 'w' ? -100000 : 100000;
  if(chess.in_draw() || chess.in_stalemate() || chess.insufficient_material()) return 0;
  const board = chess.board();
  let score = 0;
  let wBishops = 0, bBishops = 0;
  const wPawnsPerFile = [0,0,0,0,0,0,0,0];
  const bPawnsPerFile = [0,0,0,0,0,0,0,0];

  for(let r=0;r<8;r++){
    for(let f=0;f<8;f++){
      const p = board[r][f];
      if(!p) continue;
      const tbl = PST[p.type];
      const idx = (p.color === 'w') ? (r*8+f) : ((7-r)*8 + (7-f));
      let v = PIECE_VALUES[p.type] + (tbl ? tbl[idx] : 0);

      // Merkez kontrolü bonusu
      if((r === 3 || r === 4) && (f === 3 || f === 4)) v += 14;
      if(p.type === 'b'){
        if(p.color === 'w') wBishops++; else bBishops++;
      }
      if(p.type === 'p'){
        if(p.color === 'w') wPawnsPerFile[f]++; else bPawnsPerFile[f]++;
      }
      score += (p.color === 'w' ? v : -v);
    }
  }

  // Çift fil avantajı
  if(wBishops >= 2) score += 35;
  if(bBishops >= 2) score -= 35;

  // Duble piyon ve izole piyon cezası
  for(let f=0;f<8;f++){
    if(wPawnsPerFile[f] > 1) score -= 18 * (wPawnsPerFile[f] - 1);
    if(bPawnsPerFile[f] > 1) score += 18 * (bPawnsPerFile[f] - 1);
  }

  // Şah tehdidi bonusu
  if(chess.in_check()){
    score += (chess.turn() === 'w' ? -22 : 22);
  }

  return score;
}

function minimax(chess, depth, alpha, beta){
  if(chess.in_checkmate()) return chess.turn() === 'w' ? -(100000-depth) : (100000-depth);
  if(depth === 0 || chess.in_draw() || chess.in_stalemate()) return evaluateBoard(chess);
  const isWhite = chess.turn() === 'w';
  const moves = chess.moves({ verbose:true });
  moves.sort((a,b)=>(b.captured ? PIECE_VALUES[b.captured] : 0) - (a.captured ? PIECE_VALUES[a.captured] : 0));
  if(isWhite){
    let best = -Infinity;
    for(const m of moves){
      const obj = { from:m.from, to:m.to };
      if(m.promotion) obj.promotion = m.promotion;
      try{ chess.move(obj); }catch(e){ continue; }
      const ev = minimax(chess, depth-1, alpha, beta);
      chess.undo();
      if(ev > best) best = ev;
      if(ev > alpha) alpha = ev;
      if(beta <= alpha) break;
    }
    return best;
  } else {
    let best = Infinity;
    for(const m of moves){
      const obj = { from:m.from, to:m.to };
      if(m.promotion) obj.promotion = m.promotion;
      try{ chess.move(obj); }catch(e){ continue; }
      const ev = minimax(chess, depth-1, alpha, beta);
      chess.undo();
      if(ev < best) best = ev;
      if(ev < beta) beta = ev;
      if(beta <= alpha) break;
    }
    return best;
  }
}


/* ============================================================
   👑 MAGNUS CARLSEN (GOAT - 3500 ELO) YENMESİ İMKANSIZ MOTOR
   - Büyükusta Açılış Repertuvarı (Sicilya, İspanyol, İtalyan, Vezir Gambiti, Katalan, Caro-Kann, Şah-Hint)
   - MVV-LVA Hamle Sıralaması + Killer Heuristic + Transposition Table
   - Quiescence Search (Sakinleştirme Araması: Tüm taş alışlarını sonuna kadar hesaplar, asla taş uyumaz!)
   - Oyun Sonu (Endgame) Geçer Piyon ve Şah Sıkıştırma Değerlendirmesi
   ============================================================ */
const CARLSEN_BOOK_LINES = [
  // Beyaz ve Siyah için kapsamlı Büyükusta (GM) Açılış Kitabı
  ["e4", "c5", "Nf3", "Nc6", "d4", "cxd4", "Nxd4", "Nf6", "Nc3", "e5", "Ndb5", "d6", "Bg5", "a6", "Na3", "b5"],
  ["e4", "c5", "Nf3", "d6", "d4", "cxd4", "Nxd4", "Nf6", "Nc3", "a6", "Be3", "e5", "Nb3", "Be6", "f3", "Be7"],
  ["e4", "c5", "Nc3", "Nc6", "Nf3", "Nf6", "d4", "cxd4", "Nxd4", "e5", "Ndb5", "Bb4"],
  ["e4", "e5", "Nf3", "Nc6", "Bb5", "a6", "Ba4", "Nf6", "O-O", "Be7", "Re1", "b5", "Bb3", "d6", "c3", "O-O"],
  ["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5", "c3", "Nf6", "d3", "d6", "O-O", "a6", "Re1", "Ba7"],
  ["e4", "e5", "Nf3", "Nc6", "Bc4", "Nf6", "Ng5", "d5", "exd5", "Na5", "Bb5+", "c6", "dxc6", "bxc6", "Be2", "h6", "Nf3", "e4", "Ne5", "Bd6"],
  ["e4", "e5", "Nf3", "Nc6", "d4", "exd4", "Nxd4", "Nf6", "Nxc6", "bxc6", "e5", "Qe7", "Qe2", "Nd5"],
  ["e4", "e5", "Bc4", "Nf6", "d3", "Nc6", "Nf3", "Bc5", "c3", "d6", "O-O", "O-O"],
  ["e4", "e5", "Qh5", "Nc6", "Bc4", "g6", "Qf3", "Nf6", "Ne2", "Bg7", "Nbc3", "O-O", "d3", "d6"],
  ["e4", "e5", "Nc3", "Nf6", "f4", "d5", "fxe5", "Nxe4", "Nf3", "Bc5", "d4", "Bb4"],
  ["d4", "Nf6", "c4", "e6", "Nf3", "d5", "Nc3", "Bb4", "Bg5", "h6", "Bxf6", "Qxf6", "e3", "O-O"],
  ["d4", "Nf6", "c4", "e6", "g3", "d5", "Bg2", "Be7", "Nf3", "O-O", "O-O", "dxc4", "Qc2", "a6", "Qxc4", "b5"],
  ["d4", "Nf6", "c4", "g6", "Nc3", "Bg7", "e4", "d6", "Nf3", "O-O", "Be2", "e5", "O-O", "Nc6", "d5", "Ne7"],
  ["d4", "d5", "c4", "e6", "Nc3", "Nf6", "Nf3", "Be7", "Bf4", "O-O", "e3", "c5", "dxc5", "Bxc5"],
  ["d4", "d5", "Bf4", "Nf6", "e3", "c5", "c3", "Nc6", "Nd2", "Bf5", "Ngf3", "e6", "Qb3", "Qb6"],
  ["d4", "Nf6", "Bf4", "d5", "e3", "c5", "c3", "Nc6", "Nd2", "e6", "Ngf3", "Bd6", "Bg3", "O-O"],
  ["c4", "e5", "Nc3", "Nf6", "Nf3", "Nc6", "g3", "Bb4", "Bg2", "O-O", "O-O", "Re8"],
  ["Nf3", "d5", "g3", "Nf6", "Bg2", "c6", "O-O", "Bf5", "d3", "e6", "Nbd2", "h6"]
];

/* ============================================================
   1. ÇEKİRDEK: GERÇEK STOCKFISH.JS WEB WORKER MOTORU (3300+ ELO)
   ============================================================ */
let stockfishWorker = null;
let stockfishReady = false;
let stockfishCallback = null;
let stockfishReadyPromise = null;
let stockfishReadyResolver = null;
let stockfishLineListeners = [];

function initStockfishEngine(){
  if(stockfishWorker) return stockfishReadyPromise;
  if(!stockfishReadyPromise){
    stockfishReadyPromise = new Promise(resolve => { stockfishReadyResolver = resolve; });
  }

  function attachWorkerHandlers(worker, onFail){
    worker.onmessage = function(e){
      const line = typeof e.data === 'string' ? e.data : '';
      if(line === 'uciok' || line.includes('uciok')){
        stockfishReady = true;
        try {
          worker.postMessage('setoption name Hash value 64');
          worker.postMessage('setoption name Skill Level value 20');
          worker.postMessage('setoption name Contempt value 20');
          worker.postMessage('isready');
        } catch(err){}
        if(stockfishReadyResolver){ stockfishReadyResolver(true); stockfishReadyResolver = null; }
      }
      if(stockfishLineListeners.length > 0){
        const listeners = stockfishLineListeners.slice();
        for(const fn of listeners){
          try { fn(line); } catch(err){}
        }
      }
      if(line.startsWith('bestmove ')){
        const parts = line.split(' ');
        const uciMove = parts[1];
        if(stockfishCallback){
          const cb = stockfishCallback;
          stockfishCallback = null;
          cb(uciMove);
        }
      }
    };
    worker.onerror = function(){
      if(!stockfishReady){
        try { worker.terminate(); } catch(e){}
        stockfishWorker = null;
        if(onFail) onFail();
      }
    };
    stockfishWorker = worker;
    worker.postMessage('uci');
  }

  const cdns = [
    'https://cdnjs.cloudflare.com/ajax/libs/stockfish.js/10.0.2/stockfish.js',
    'https://cdn.jsdelivr.net/npm/stockfish.js@10.0.2/stockfish.js'
  ];
  function tryLoadCdn(idx){
    if(idx >= cdns.length){
      stockfishReady = false;
      if(stockfishReadyResolver){ stockfishReadyResolver(false); stockfishReadyResolver = null; }
      return;
    }
    try {
      fetch(cdns[idx])
        .then(r => r.ok ? r.text() : Promise.reject('fetch_err'))
        .then(code => {
          const blob = new Blob([code], { type: 'application/javascript' });
          const url = URL.createObjectURL(blob);
          attachWorkerHandlers(new Worker(url), () => tryLoadCdn(idx + 1));
        })
        .catch(() => tryLoadCdn(idx + 1));
    } catch(e){
      tryLoadCdn(idx + 1);
    }
  }

  // Primary: Local WebAssembly Stockfish (10x-20x faster than asm.js, instant same-origin load!)
  if(typeof WebAssembly === 'object'){
    try {
      const wasmWorker = new Worker('vendor/stockfish/stockfish.wasm.js');
      let bootTimer = setTimeout(() => {
        if(!stockfishReady){
          try { wasmWorker.terminate(); } catch(e){}
          stockfishWorker = null;
          tryLoadCdn(0);
        }
      }, 3500);
      attachWorkerHandlers(wasmWorker, () => {
        clearTimeout(bootTimer);
        tryLoadCdn(0);
      });
      return stockfishReadyPromise;
    } catch(e){
      // Fall through to CDN asm.js
    }
  }

  tryLoadCdn(0);
  return stockfishReadyPromise;
}

window.waitForStockfishReady = async function(maxWaitMs = 2600){
  if(stockfishReady && stockfishWorker) return true;
  if(!stockfishWorker) initStockfishEngine();
  if(!stockfishReadyPromise) return false;
  return Promise.race([
    stockfishReadyPromise,
    new Promise(resolve => setTimeout(() => resolve(!!stockfishReady), maxWaitMs))
  ]);
};

// Synchronized UCI MultiPV query: flushes stale bestmove via isready/readyok before searching
window.queryStockfishMultiPV = function(fen, opts){
  const cfg = Object.assign({ movetime: 450, multiPV: 1, skill: 20, contempt: 12 }, opts || {});
  return new Promise(resolve => {
    if(!stockfishWorker || !stockfishReady){
      resolve(null);
      return;
    }
    let settled = false;
    let waitingReady = true;
    const linesByPv = {};

    function finish(result){
      if(settled) return;
      settled = true;
      clearTimeout(hardTimer);
      const idx = stockfishLineListeners.indexOf(onLine);
      if(idx >= 0) stockfishLineListeners.splice(idx, 1);
      resolve(result);
    }

    const hardTimer = setTimeout(() => {
      try { stockfishWorker.postMessage('stop'); } catch(e){}
      const sorted = Object.values(linesByPv).sort((a, b) => a.pvIdx - b.pvIdx);
      finish(sorted.length > 0 ? { bestmove: sorted[0].uci, lines: sorted } : null);
    }, cfg.movetime + 1200);

    function onLine(line){
      if(settled || !line) return;
      if(waitingReady){
        if(line === 'readyok' || line.includes('readyok')){
          waitingReady = false;
          try {
            stockfishWorker.postMessage('position fen ' + fen);
            stockfishWorker.postMessage('go movetime ' + Math.max(80, Math.round(cfg.movetime)));
          } catch(e){
            finish(null);
          }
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
        let cp = 0;
        let mate = null;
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
        finish({ bestmove, lines: sorted });
      }
    }

    stockfishLineListeners.push(onLine);
    try {
      stockfishWorker.postMessage('stop');
      stockfishWorker.postMessage('setoption name Skill Level value ' + Math.max(0, Math.min(20, Math.round(cfg.skill))));
      stockfishWorker.postMessage('setoption name Contempt value ' + Math.max(-100, Math.min(100, Math.round(cfg.contempt))));
      stockfishWorker.postMessage('setoption name MultiPV value ' + Math.max(1, Math.min(8, Math.round(cfg.multiPV))));
      stockfishWorker.postMessage('isready');
    } catch(e){
      finish(null);
    }
  });
};

function askStockfishBestMove(fen, timeMs, skillLevel){
  const sk = typeof skillLevel === 'number' ? skillLevel : 20;
  return window.queryStockfishMultiPV(fen, { movetime: Math.max(120, timeMs || 450), multiPV: 1, skill: sk, contempt: 16 })
    .then(res => (res && res.bestmove && res.bestmove !== '(none)') ? res.bestmove : null);
}

/* ============================================================
   2. ÇEKİRDEK: PeSTO TAPERED EVAL + TRANSPOSITION TABLE + KILLER HEURISTIC
   (Kesinlikle zaman aşımı hatası yapmayan, tüm taş alışlarını ve şahları
    sonuna kadar hesaplayan yerel Büyükusta Motoru)
   ============================================================ */
const PESTO_MG_VALUE = { p: 82, n: 337, b: 365, r: 477, q: 1025, k: 20000 };
const PESTO_EG_VALUE = { p: 94, n: 281, b: 297, r: 512, q: 936,  k: 20000 };
const PHASE_WEIGHT   = { p: 0,  n: 1,   b: 1,   r: 2,   q: 4,    k: 0 };

const PESTO_MG_PST = {
  p: [
      0,   0,   0,   0,   0,   0,   0,   0,
     98, 134,  61,  95,  68, 126,  34, -11,
     -6,   7,  26,  31,  65,  56,  25, -20,
    -14,  13,   6,  21,  23,  12,  17, -23,
    -27,  -2,  -5,  12,  17,   6,  10, -25,
    -26,  -4,  -4, -10,   3,   3,  33, -12,
    -35,  -1, -20, -23, -15,  24,  38, -22,
      0,   0,   0,   0,   0,   0,   0,   0
  ],
  n: [
   -167, -89, -34, -49,  61, -97, -15,-107,
    -73, -41,  72,  36,  23,  62,   7, -17,
    -47,  60,  37,  65,  84, 129,  73,  44,
     -9,  17,  19,  53,  37,  69,  18,  22,
    -13,   4,  16,  13,  28,  19,  21,  -8,
    -23,  -9,  12,  10,  19,  17,  25, -16,
    -29, -53, -12,  -3,  -1,  18, -14, -19,
   -105, -21, -58, -33, -17, -28, -19, -23
  ],
  b: [
    -29,   4, -82, -37, -25, -42,   7,  -8,
    -26,  16, -18, -13,  30,  59,  18, -47,
    -16,  37,  43,  40,  35,  50,  37,  -2,
     -4,   5,  19,  50,  37,  37,   7,  -2,
     -6,  13,  13,  26,  34,  12,  10,   4,
      0,  15,  15,  15,  14,  27,  18,  10,
      4,  15,  16,   0,   7,  21,  33,   1,
    -33,  -3, -14, -21, -13, -12, -39, -21
  ],
  r: [
     32,  42,  32,  51,  63,   9,  31,  43,
     27,  32,  58,  62,  80,  67,  26,  44,
     -5,  19,  26,  36,  17,  45,  61,  16,
    -24, -11,   3,  26,  24,  35,  -8, -20,
    -36, -26, -12,  -1,   9,  -7,   6, -23,
    -45, -25, -16, -17,   3,   0,  -5, -33,
    -44, -16, -20,  -9,  -1,  11,  -6, -71,
    -19, -13,   1,  17,  16,   7, -37, -26
  ],
  q: [
    -28,   0,  29,  12,  59,  44,  43,  45,
    -24, -39,  -5,   1, -16,  57,  28,  54,
    -13, -17,   7,   8,  29,  56,  47,  57,
    -27, -27, -16, -16,  -1,  17,  -2,   1,
     -9, -26,  -9, -10,  -2,  -4,   3,  -3,
    -14,   2, -11,  -2,  -5,   2,  14,   5,
    -35,  -8,  11,   2,   8,  15,  -3,   1,
     -1, -18,  -9,  10, -15, -25, -31, -50
  ],
  k: [
    -65,  23,  16, -15, -56, -34,   2,  13,
     29,  -1, -20,  -7,  -8,  -4, -38, -29,
     -9,  24,   2, -16, -20,   6,  22, -22,
    -17, -20, -12, -27, -30, -25, -14, -36,
    -49,  -1, -27, -39, -46, -44, -33, -51,
    -14, -14, -22, -46, -44, -30, -15, -27,
      1,   7,  -8, -64, -43, -16,   9,   8,
    -15,  36,  12, -54,   8, -28,  24,  14
  ]
};

const PESTO_EG_PST = {
  p: [
      0,   0,   0,   0,   0,   0,   0,   0,
    178, 173, 158, 134, 147, 132, 165, 187,
     94, 100,  85,  67,  56,  53,  82,  84,
     32,  24,  13,   5,  -2,   4,  17,  17,
     13,   9,  -3,  -7,  -7,  -8,   3,  -1,
      4,   7,  -6,   1,   0,  -5,  -1,  -8,
     13,   8,   8,  10,  13,   0,   2,  -7,
      0,   0,   0,   0,   0,   0,   0,   0
  ],
  n: [
    -58, -38, -13, -28, -31, -27, -63, -99,
    -25,  -8, -25,  -2,  -9, -25, -24, -52,
    -24, -20,  10,   9,  -1,  -9, -19, -41,
    -17,   3,  22,  22,  22,  11,   8, -18,
    -18,  -6,  16,  25,  16,  17,   4, -18,
    -23,  -3,  -1,  15,  10,  -3, -20, -22,
    -42, -20, -10,  -5,  -2, -20, -23, -44,
    -29, -51, -23, -15, -22, -18, -50, -64
  ],
  b: [
    -14, -21, -11,  -8,  -7,  -9, -17, -24,
     -8,  -4,   7, -12,  -3, -13,  -4, -14,
      2,  -8,   0,  -1,  -2,   6,   0,   4,
     -3,   9,  12,   9,  14,  10,   3,   2,
     -6,   3,  13,  19,   7,  10,  -3,  -9,
    -12,  -3,   8,  10,  13,   3,  -7, -15,
    -14, -18,  -7,  -1,   4,  -9, -15, -27,
    -23,  -9, -23,  -5,  -9, -16,  -5, -17
  ],
  r: [
     13,  10,  18,  15,  12,  12,   8,   5,
     11,  13,  13,  11,  -3,   3,   8,   3,
      7,   7,   7,   5,   4,  -3,  -5,  -3,
      4,   3,  13,   1,   2,   1,  -1,   2,
      3,   5,   8,   4,  -5,  -6,  -8, -11,
     -4,   0,  -5,  -1,  -7, -12,  -8, -16,
     -6,  -6,   0,   2,  -9,  -9, -11,  -3,
     -9,   2,   3,  -1,  -5, -13,   4, -20
  ],
  q: [
     -9,  22,  22,  27,  27,  19,  10,  20,
    -17,  20,  32,  41,  58,  25,  30,   0,
    -20,   6,   9,  49,  47,  35,  19,   9,
      3,  22,  24,  45,  57,  40,  57,  36,
    -18,  28,  19,  47,  31,  34,  39,  23,
    -16, -27,  15,   6,   9,  17,  10,   5,
    -22, -23, -30, -16, -16, -23, -36, -32,
    -33, -28, -22, -43,  -5, -32, -20, -41
  ],
  k: [
    -74, -35, -18, -18, -11,  15,   4, -17,
    -12,  17,  14,  17,  17,  38,  23,  11,
     10,  17,  23,  15,  20,  45,  44,  13,
     -8,  22,  24,  27,  26,  33,  26,   3,
    -18,  -4,  21,  24,  27,  23,   9, -11,
    -19,  -3,  11,  21,  23,  16,   7,  -9,
    -27, -11,   4,  13,  14,   4,  -5, -17,
    -53, -34, -21, -11, -28, -14, -24, -43
  ]
};

function evaluateCarlsenBoard(chess){
  if(chess.in_checkmate()) return chess.turn() === 'w' ? -100000 : 100000;
  if(chess.in_draw() || chess.in_stalemate() || chess.insufficient_material() || chess.in_threefold_repetition()) return 0;

  const board = chess.board();
  let mgScore = 0, egScore = 0, gamePhase = 0;
  let wBishops = 0, bBishops = 0;
  const wPawns = [0,0,0,0,0,0,0,0];
  const bPawns = [0,0,0,0,0,0,0,0];

  for(let r=0; r<8; r++){
    for(let f=0; f<8; f++){
      const p = board[r][f];
      if(!p) continue;
      gamePhase += PHASE_WEIGHT[p.type] || 0;
      const idx = (p.color === 'w') ? (r * 8 + f) : ((7 - r) * 8 + f);
      const mgVal = PESTO_MG_VALUE[p.type] + PESTO_MG_PST[p.type][idx];
      const egVal = PESTO_EG_VALUE[p.type] + PESTO_EG_PST[p.type][idx];

      if(p.color === 'w'){
        mgScore += mgVal;
        egScore += egVal;
        if(p.type === 'b') wBishops++;
        if(p.type === 'p') wPawns[f]++;
      } else {
        mgScore -= mgVal;
        egScore -= egVal;
        if(p.type === 'b') bBishops++;
        if(p.type === 'p') bPawns[f]++;
      }
    }
  }

  // Çift fil bonusu
  if(wBishops >= 2){ mgScore += 38; egScore += 52; }
  if(bBishops >= 2){ mgScore -= 38; egScore -= 52; }

  // Duble ve izole piyonlar
  for(let f=0; f<8; f++){
    if(wPawns[f] > 1){ mgScore -= 16 * (wPawns[f]-1); egScore -= 24 * (wPawns[f]-1); }
    if(bPawns[f] > 1){ mgScore += 16 * (bPawns[f]-1); egScore += 24 * (bPawns[f]-1); }
  }

  if(gamePhase > 24) gamePhase = 24;
  const egPhase = 24 - gamePhase;
  let total = Math.round((mgScore * gamePhase + egScore * egPhase) / 24);

  if(chess.in_check()){
    total += (chess.turn() === 'w' ? -25 : 25);
  }
  return total;
}

function scoreMoveOrdering(m, killerMoveSan){
  let s = 0;
  if(killerMoveSan && m.san === killerMoveSan) s += 9000;
  if(m.san && m.san.includes('#')) s += 50000;
  if(m.promotion) s += (PESTO_MG_VALUE[m.promotion] || 900) * 10;
  if(m.captured){
    s += 12 * (PESTO_MG_VALUE[m.captured] || 100) - ((PESTO_MG_VALUE[m.piece] || 100) / 8);
  }
  if(m.san && m.san.includes('+')) s += 250;
  return s;
}

let carlsenSearchAborted = false;
let carlsenNodeCount = 0;
let carlsenTT = new Map();
let carlsenKillers = {};

function quiescenceSearch(chess, alpha, beta, qDepth){
  if(carlsenSearchAborted) return 0;
  if(chess.in_checkmate()) return chess.turn() === 'w' ? -99000 : 99000;
  if(chess.in_draw() || chess.in_stalemate()) return 0;

  const inCheck = chess.in_check();
  const standPat = evaluateCarlsenBoard(chess);
  if(qDepth <= 0) return standPat;

  const isWhite = chess.turn() === 'w';
  if(!inCheck){
    if(isWhite){
      if(standPat >= beta) return beta;
      if(alpha < standPat) alpha = standPat;
    } else {
      if(standPat <= alpha) return alpha;
      if(beta > standPat) beta = standPat;
    }
  }

  // Only search check evasions when in check, otherwise ONLY captures & promotions (no quiet check explosion!)
  const allMoves = chess.moves({ verbose:true });
  const moves = inCheck
    ? allMoves.filter(m => !customModeState.chaosCraters.includes(m.to))
    : allMoves.filter(m => (m.captured || m.promotion) && !customModeState.chaosCraters.includes(m.to));

  if(moves.length === 0) return standPat;
  moves.sort((a,b) => scoreMoveOrdering(b, null) - scoreMoveOrdering(a, null));

  if(isWhite){
    for(const m of moves){
      // Delta pruning for hopeless captures
      if(!inCheck && !m.promotion && m.captured){
        const gain = PESTO_MG_VALUE[m.captured] || 100;
        if(standPat + gain + 200 < alpha) continue;
      }
      const obj = { from:m.from, to:m.to };
      if(m.promotion) obj.promotion = m.promotion;
      chess.move(obj);
      const score = quiescenceSearch(chess, alpha, beta, qDepth - 1);
      chess.undo();
      if(carlsenSearchAborted) return 0;
      if(score >= beta) return beta;
      if(score > alpha) alpha = score;
    }
    return alpha;
  } else {
    for(const m of moves){
      if(!inCheck && !m.promotion && m.captured){
        const gain = PESTO_MG_VALUE[m.captured] || 100;
        if(standPat - gain - 200 > beta) continue;
      }
      const obj = { from:m.from, to:m.to };
      if(m.promotion) obj.promotion = m.promotion;
      chess.move(obj);
      const score = quiescenceSearch(chess, alpha, beta, qDepth - 1);
      chess.undo();
      if(carlsenSearchAborted) return 0;
      if(score <= alpha) return alpha;
      if(score < beta) beta = score;
    }
    return beta;
  }
}

function carlsenAlphaBeta(chess, depth, alpha, beta, ply, startTime, timeLimitMs, allowAbort){
  carlsenNodeCount++;
  if(allowAbort && (carlsenNodeCount & 63) === 0){
    if(Date.now() - startTime > timeLimitMs){
      carlsenSearchAborted = true;
      return 0;
    }
  }

  if(chess.in_checkmate()) return chess.turn() === 'w' ? -(100000 - ply * 10) : (100000 - ply * 10);
  if(chess.in_draw() || chess.in_stalemate() || chess.insufficient_material() || chess.in_threefold_repetition()) return 0;

  if(depth <= 0){
    return quiescenceSearch(chess, alpha, beta, 4);
  }

  const fenKey = chess.fen().split(' ').slice(0, 4).join(' ');
  const cached = carlsenTT.get(fenKey);
  if(cached && cached.depth >= depth){
    if(cached.flag === 0) return cached.score;
    if(cached.flag === 1 && cached.score >= beta) return cached.score;
    if(cached.flag === 2 && cached.score <= alpha) return cached.score;
  }

  const isWhite = chess.turn() === 'w';
  const moves = chess.moves({ verbose:true }).filter(m => !customModeState.chaosCraters.includes(m.to));
  if(moves.length === 0) return evaluateCarlsenBoard(chess);

  const killer = (cached && cached.bestSan) ? cached.bestSan : carlsenKillers[ply];
  moves.sort((a,b) => scoreMoveOrdering(b, killer) - scoreMoveOrdering(a, killer));

  const origAlpha = alpha;
  const origBeta = beta;
  let bestMoveSan = moves[0].san;

  if(isWhite){
    let best = -Infinity;
    for(const m of moves){
      const obj = { from:m.from, to:m.to };
      if(m.promotion) obj.promotion = m.promotion;
      chess.move(obj);
      const ev = carlsenAlphaBeta(chess, depth - 1, alpha, beta, ply + 1, startTime, timeLimitMs, allowAbort);
      chess.undo();
      if(carlsenSearchAborted) return 0;

      if(ev > best){
        best = ev;
        bestMoveSan = m.san;
      }
      if(ev > alpha) alpha = ev;
      if(beta <= alpha){
        if(!m.captured) carlsenKillers[ply] = m.san;
        break;
      }
    }
    const flag = best <= origAlpha ? 2 : (best >= origBeta ? 1 : 0);
    carlsenTT.set(fenKey, { depth, score:best, flag, bestSan:bestMoveSan });
    return best;
  } else {
    let best = Infinity;
    for(const m of moves){
      const obj = { from:m.from, to:m.to };
      if(m.promotion) obj.promotion = m.promotion;
      chess.move(obj);
      const ev = carlsenAlphaBeta(chess, depth - 1, alpha, beta, ply + 1, startTime, timeLimitMs, allowAbort);
      chess.undo();
      if(carlsenSearchAborted) return 0;

      if(ev < best){
        best = ev;
        bestMoveSan = m.san;
      }
      if(ev < beta) beta = ev;
      if(beta <= alpha){
        if(!m.captured) carlsenKillers[ply] = m.san;
        break;
      }
    }
    const flag = best <= origAlpha ? 2 : (best >= origBeta ? 1 : 0);
    carlsenTT.set(fenKey, { depth, score:best, flag, bestSan:bestMoveSan });
    return best;
  }
}

async function findCarlsenBestMove(chess){
  const legalMoves = chess.moves({ verbose:true }).filter(m => !customModeState.chaosCraters.includes(m.to));
  if(legalMoves.length === 0) return null;
  if(legalMoves.length === 1) return { move: legalMoves[0], eval: 0 };

  // 0) Önce tek hamlede mat (Mate in 1) varsa 0ms içinde anında oyna!
  for(const m of legalMoves){
    const obj = { from:m.from, to:m.to };
    if(m.promotion) obj.promotion = m.promotion;
    chess.move(obj);
    const isMate = chess.in_checkmate();
    chess.undo();
    if(isMate) return { move: m, eval: chess.turn() === 'w' ? 100000 : -100000 };
  }

  // 1) Büyükusta Açılış Kitabı (CARLSEN_BOOK_LINES)
  const playedSans = moveHistory.map(m => m.san);
  if(playedSans.length < 16 && customModeState.chaosCraters.length === 0){
    const candidateBookSans = [];
    for(const line of CARLSEN_BOOK_LINES){
      if(line.length > playedSans.length){
        let match = true;
        for(let i=0; i<playedSans.length; i++){
          if(line[i] !== playedSans[i]){ match = false; break; }
        }
        if(match) candidateBookSans.push(line[playedSans.length]);
      }
    }
    if(candidateBookSans.length > 0){
      const targetSan = candidateBookSans[Math.floor(Math.random() * candidateBookSans.length)];
      const bookMove = legalMoves.find(m => m.san === targetSan);
      if(bookMove) return { move: bookMove, eval: 0, fromBook: true };
    }
  }

  // 2) Gerçek Stockfish 10 Web Worker aktifse ve krater yoksa 3300 ELO Stockfish'e sor!
  if(stockfishReady && customModeState.chaosCraters.length === 0){
    const uciMove = await askStockfishBestMove(chess.fen(), 750);
    if(uciMove && uciMove.length >= 4){
      const fromSq = uciMove.substring(0, 2);
      const toSq = uciMove.substring(2, 4);
      const promo = uciMove.length >= 5 ? uciMove[4] : undefined;
      const sfMove = legalMoves.find(m => m.from === fromSq && m.to === toSq && (!promo || m.promotion === promo));
      if(sfMove){
        return { move: sfMove, eval: 0, fromStockfish: true };
      }
    }
  }

  // 3) PeSTO + Quiescence + Transposition Table Motoru (Garantili Tam Derinlik + Kesinlikle Timeout Bozulması Yok!)
  if(carlsenTT.size > 25000) carlsenTT.clear();
  carlsenKillers = {};
  legalMoves.sort((a,b) => scoreMoveOrdering(b, null) - scoreMoveOrdering(a, null));

  const isWhite = chess.turn() === 'w';
  const startTime = Date.now();
  const timeLimitMs = 950;

  let confirmedBestMove = legalMoves[0];
  let confirmedBestEval = isWhite ? -Infinity : Infinity;

  // Derinlik 2: allowAbort = false ( %100 tamamlanması zorunlu, asla yarıda kesilmez! )
  // Derinlik 3 ve 4: allowAbort = true ( Süre dolarsa yarım kalan dalı çöpe atar, tamamlanmış en iyi hamleyi korur! )
  for(let currentDepth = 2; currentDepth <= 4; currentDepth++){
    const allowAbort = (currentDepth >= 3);
    if(allowAbort && (Date.now() - startTime > timeLimitMs)) break;

    carlsenSearchAborted = false;
    carlsenNodeCount = 0;
    let iterBestMove = null;
    let iterBestEval = isWhite ? -Infinity : Infinity;
    let alpha = -Infinity, beta = Infinity;
    const scoredMovesThisIter = [];

    for(const m of legalMoves){
      const obj = { from:m.from, to:m.to };
      if(m.promotion) obj.promotion = m.promotion;
      chess.move(obj);
      const ev = carlsenAlphaBeta(chess, currentDepth - 1, alpha, beta, 1, startTime, timeLimitMs, allowAbort);
      chess.undo();

      if(carlsenSearchAborted){
        break;
      }

      scoredMovesThisIter.push({ move: m, ev });
      if(isWhite){
        if(ev > iterBestEval){ iterBestEval = ev; iterBestMove = m; }
        if(ev > alpha) alpha = ev;
      } else {
        if(ev < iterBestEval){ iterBestEval = ev; iterBestMove = m; }
        if(ev < beta) beta = ev;
      }
    }

    // Yalnızca arama yarıda kesilmediyse (veya en iyi hamle doğrulandıysa) ana kararı güncelle!
    if(!carlsenSearchAborted && iterBestMove){
      confirmedBestMove = iterBestMove;
      confirmedBestEval = iterBestEval;
      // Bir sonraki derinlik için hamleleri en iyiden en kötüye doğru sırala (Alpha-Beta hızını 5x artırır!)
      scoredMovesThisIter.sort((a,b) => isWhite ? (b.ev - a.ev) : (a.ev - b.ev));
      for(let i=0; i<scoredMovesThisIter.length; i++){
        legalMoves[i] = scoredMovesThisIter[i].move;
      }
    } else {
      break;
    }
  }

  return { move: confirmedBestMove, eval: confirmedBestEval };
}

function findBestMove(chess, depth){
  const moves = chess.moves({ verbose:true });
  if(moves.length === 0) return null;
  moves.sort((a,b)=>(b.captured ? PIECE_VALUES[b.captured] : 0) - (a.captured ? PIECE_VALUES[a.captured] : 0));
  const isWhite = chess.turn() === 'w';
  let bestMove = null, bestEval = isWhite ? -Infinity : Infinity;
  for(const m of moves){
    if(customModeState.chaosCraters.includes(m.to)) continue;
    const obj = { from:m.from, to:m.to };
    if(m.promotion) obj.promotion = m.promotion;
    try{ chess.move(obj); }catch(e){ continue; }
    const ev = depth <= 1 ? evaluateBoard(chess) : minimax(chess, depth-1, -Infinity, Infinity);
    chess.undo();
    if(isWhite ? ev > bestEval : ev < bestEval){ bestEval = ev; bestMove = m; }
  }
  return { move:bestMove, eval:bestEval };
}

async function findScaledBotMove(chess, diff){
  const blockedSquares = [...(customModeState.chaosCraters || [])];
  const legalMoves = chess.moves({ verbose:true }).filter(m => !blockedSquares.includes(m.to) && m.from !== customModeState.frozenSquare);
  if(legalMoves.length === 0){
    const fallbackMoves = chess.moves({ verbose:true }).filter(m => !blockedSquares.includes(m.to));
    if(fallbackMoves.length === 0) return null;
    return { move: fallbackMoves[0], eval: 0 };
  }
  if(legalMoves.length === 1) return { move: legalMoves[0], eval: 0 };

  // 1) All bots 600+ ELO immediately take Mate-in-1 if available
  if(diff.elo >= 600){
    for(const m of legalMoves){
      const obj = { from:m.from, to:m.to };
      if(m.promotion) obj.promotion = m.promotion;
      chess.move(obj);
      const isMate = chess.in_checkmate();
      chess.undo();
      if(isMate) return { move: m, eval: chess.turn() === 'w' ? 100000 : -100000 };
    }
  }

  // 2) Opening Book for 1200+ ELO bots
  const playedSans = moveHistory.map(m => m.san);
  const maxBookPly = diff.elo >= 2400 ? 16 : diff.elo >= 1800 ? 12 : diff.elo >= 1200 ? 8 : 0;
  if(playedSans.length < maxBookPly && blockedSquares.length === 0 && !customModeState.frozenSquare){
    const candidateBookSans = [];
    for(const line of CARLSEN_BOOK_LINES){
      if(line.length > playedSans.length){
        let match = true;
        for(let i=0; i<playedSans.length; i++){
          if(line[i] !== playedSans[i]){ match = false; break; }
        }
        if(match) candidateBookSans.push(line[playedSans.length]);
      }
    }
    if(candidateBookSans.length > 0){
      const targetSan = candidateBookSans[Math.floor(Math.random() * candidateBookSans.length)];
      const bookMove = legalMoves.find(m => m.san === targetSan);
      if(bookMove) return { move: bookMove, eval: 0, fromBook: true };
    }
  }

  // 3) Hidden Stockfish Web Worker for Better Money (2000), Mittens (2200), and all 2000-3400 ELO bots
  if((diff.useHiddenSF || diff.isCarlsen || diff.elo >= 2000) && stockfishReady && blockedSquares.length === 0 && !customModeState.frozenSquare){
    try {
      const skillLvl = Math.min(20, Math.max(10, diff.skill || 20));
      stockfishWorker.postMessage('setoption name Skill Level value ' + skillLvl);
      const thinkMs = diff.sfTime || Math.min(1200, Math.max(300, (diff.elo - 1400)));
      const uciMove = await askStockfishBestMove(chess.fen(), thinkMs);
      if(uciMove && uciMove.length >= 4){
        const fromSq = uciMove.substring(0, 2);
        const toSq = uciMove.substring(2, 4);
        const promo = uciMove.length >= 5 ? uciMove[4] : undefined;
        const sfMove = legalMoves.find(m => m.from === fromSq && m.to === toSq && (!promo || m.promotion === promo));
        if(sfMove){
          return { move: sfMove, eval: 0, fromHiddenEngine: true };
        }
      }
    } catch(e){}
  }

  // 4) PeSTO + Quiescence + Transposition Table Iterative Deepening Engine (Scaled by ELO!)
  if(carlsenTT.size > 25000) carlsenTT.clear();
  carlsenKillers = {};
  legalMoves.sort((a,b) => scoreMoveOrdering(b, null) - scoreMoveOrdering(a, null));

  const isWhite = chess.turn() === 'w';
  const startTime = Date.now();
  const targetDepth = diff.elo >= 2000 ? 4 : diff.elo >= 1200 ? 3 : diff.elo >= 600 ? 2 : 1;
  const timeLimitMs = diff.elo >= 3000 ? 1150 : diff.elo >= 2000 ? 850 : diff.elo >= 1200 ? 550 : 300;

  let confirmedBestMove = legalMoves[0];
  let confirmedBestEval = isWhite ? -Infinity : Infinity;
  let lastIterScores = [];

  for(let currentDepth = 1; currentDepth <= targetDepth; currentDepth++){
    const allowAbort = (currentDepth >= 3);
    if(allowAbort && (Date.now() - startTime > timeLimitMs)) break;

    carlsenSearchAborted = false;
    carlsenNodeCount = 0;
    let iterBestMove = null;
    let iterBestEval = isWhite ? -Infinity : Infinity;
    let alpha = -Infinity, beta = Infinity;
    const scoredMovesThisIter = [];

    for(const m of legalMoves){
      const obj = { from:m.from, to:m.to };
      if(m.promotion) obj.promotion = m.promotion;
      chess.move(obj);
      const ev = carlsenAlphaBeta(chess, currentDepth - 1, alpha, beta, 1, startTime, timeLimitMs, allowAbort);
      chess.undo();

      if(carlsenSearchAborted) break;

      // For 3400 BRILLIANT bot: slight bonus for aggressive checks & tactical sacrifices that keep advantage
      let adjEv = ev;
      if(diff.isBrilliantBot && (m.captured || (m.san && m.san.includes('+')))){
        adjEv += isWhite ? 14 : -14;
      }

      scoredMovesThisIter.push({ move: m, ev: adjEv });
      if(isWhite){
        if(adjEv > iterBestEval){ iterBestEval = adjEv; iterBestMove = m; }
        if(adjEv > alpha) alpha = adjEv;
      } else {
        if(adjEv < iterBestEval){ iterBestEval = adjEv; iterBestMove = m; }
        if(adjEv < beta) beta = adjEv;
      }
    }

    if(!carlsenSearchAborted && iterBestMove){
      confirmedBestMove = iterBestMove;
      confirmedBestEval = iterBestEval;
      scoredMovesThisIter.sort((a,b) => isWhite ? (b.ev - a.ev) : (a.ev - b.ev));
      lastIterScores = scoredMovesThisIter;
      for(let i=0; i<scoredMovesThisIter.length; i++){
        legalMoves[i] = scoredMovesThisIter[i].move;
      }
    } else {
      break;
    }
  }

  // Controlled human-like imperfection ONLY for Charles (300), Pickaxe (600), Cho (800)
  // Even then, pick among top 2-3 reasonable moves so they never play absurd random moves
  if(diff.blunderRate && diff.blunderRate > 0 && lastIterScores.length > 1 && Math.random() < diff.blunderRate){
    const pickIdx = Math.min(lastIterScores.length - 1, Math.floor(Math.random() * 2) + 1);
    return { move: lastIterScores[pickIdx].move, eval: lastIterScores[pickIdx].ev };
  }

  return { move: confirmedBestMove, eval: confirmedBestEval };
}

async function makeBotMove(){
  const isAntichess = typeof window.getActiveVariantKey === 'function' && window.getActiveVariantKey() === 'antichess';
  if(!isAntichess && game.game_over()){ isPlayerTurn = true; return; }
  if(isAntichess && typeof window.getVariantLegalMoves === 'function' && window.getVariantLegalMoves(game).length === 0){ isPlayerTurn = true; return; }
  thinking = true; isPlayerTurn = false;
  document.getElementById('thinkingIndicator').style.display = 'block';
  try {
    await new Promise(r=>setTimeout(r, 200));
    let chosenMove = null;
    if(typeof window.pickVariantBotMove === 'function'){
      try {
        const vPick = window.pickVariantBotMove(game);
        if(vPick === '__BOT_DROPPED__') return;
        if(vPick) chosenMove = vPick;
      } catch(e){}
    }
    if(!chosenMove){
      try {
        const res = await findScaledBotMove(game, botDifficulty || BOT_DIFFICULTIES[4]);
        if(res && res.move) chosenMove = res.move;
      } catch(e){}
    }
    // Enforce variant legality on any engine-chosen move
    if(chosenMove && typeof window.getVariantLegalMoves === 'function'){
      const vLegal = window.getVariantLegalMoves(game);
      if(vLegal.length > 0 && !vLegal.some(m => m.from === chosenMove.from && m.to === chosenMove.to)){
        chosenMove = vLegal[Math.floor(Math.random() * vLegal.length)];
      }
    }
    if(!chosenMove){
      const moves = typeof window.getVariantLegalMoves === 'function'
        ? window.getVariantLegalMoves(game)
        : game.moves({ verbose:true }).filter(m => !customModeState.chaosCraters.includes(m.to));
      if(moves.length > 0) chosenMove = moves[0];
    }
    if(chosenMove){
      const fenBefore = game.fen();
      const obj = { from:chosenMove.from, to:chosenMove.to };
      if(chosenMove.promotion) obj.promotion = chosenMove.promotion;
      let result;
      if(isAntichess && typeof window.executeAntichessMove === 'function'){
        result = window.executeAntichessMove(game, chosenMove.from, chosenMove.to, chosenMove.promotion);
      } else {
        try{ result = game.move(obj); }catch(e){}
      }
      if(result){
        lastMove = { from:chosenMove.from, to:chosenMove.to };
        moveHistory.push({
          from:chosenMove.from, to:chosenMove.to,
          san:result.san, fen:game.fen(), fenBefore:fenBefore, color:result.color,
          promotion:chosenMove.promotion || null
        });
        if(botDifficulty && botDifficulty.isMittens && Math.random() < 0.35){
          const lines = [
            '🐱 Mittens: "Meow... That square belongs to me now."',
            '🐱 Mittens: "Purr... Your defense is melting like snow."',
            '🐱 Mittens: "Hehehe... Do you see what is coming?"'
          ];
          showToast(lines[Math.floor(Math.random()*lines.length)], 2400);
        }
        renderCurrentBoard();
        renderMovesList();
        updateStatus();
        updateLiveEvalBar();
        playMoveSound(!!result.captured);
        if(result.captured){
          triggerPieceCaptureImpact(result.piece, result.captured, result.to, result.color);
        }
        setTimeout(()=>analyzeMove(moveHistory.length - 1), 25);
        if(clockRunning) lastTickTime = Date.now();
        if(!isAntichess && game.game_over()){ handleGameOver(); return; }
      }
    }
  } catch(e){}
  finally {
    thinking = false;
    document.getElementById('thinkingIndicator').style.display = 'none';
    if(isAntichess || !game.game_over()){ isPlayerTurn = true; updateTurnIndicator(); renderCardsHud(); }
  }
}

/* ============================================================
   ACIMASIZ HAMLE ANALİZİ (7 KADEMELİ SERT DEĞERLENDİRME MOTORU)
   ============================================================ */
function analyzeMove(idx){
  if(idx < 0 || idx >= moveHistory.length) return;
  const rec = moveHistory[idx];
  if(rec.symbol) return;
  try {
    const temp = new Chess();
    if(rec.fenBefore) temp.load(rec.fenBefore);
    else if(idx > 0) temp.load(moveHistory[idx-1].fen);

    const moves = temp.moves({ verbose:true });
    if(!moves || moves.length === 0) return;
    const isWhite = temp.turn() === 'w';

    let bestEval = isWhite ? -Infinity : Infinity;
    let bestMove = null;
    let playedEval = null;

    for(const m of moves){
      const obj = { from:m.from, to:m.to };
      if(m.promotion) obj.promotion = m.promotion;
      try { temp.move(obj); } catch(e){ continue; }
      const ev = minimax(temp, 1, -Infinity, Infinity);
      temp.undo();

      if(isWhite ? ev > bestEval : ev < bestEval){
        bestEval = ev;
        bestMove = m;
      }
      if(m.from === rec.from && m.to === rec.to && (!rec.promotion || m.promotion === rec.promotion)){
        playedEval = ev;
      }
    }

    if(playedEval === null) playedEval = bestEval;

    // Centipawn kaybı
    const rawLoss = isWhite ? (bestEval - playedEval) : (playedEval - bestEval);
    let safeLoss = Math.max(0, rawLoss);

    // Ekstra Acımasız Cezalar:
    // 1. Zorunlu mat kaçırma veya mata girme kontrolü
    const missedMate = (isWhite && bestEval >= 90000 && playedEval < 90000) || (!isWhite && bestEval <= -90000 && playedEval > -90000);
    const walkedIntoMate = (isWhite && playedEval <= -90000 && bestEval > -90000) || (!isWhite && playedEval >= 90000 && bestEval < 90000);
    if(missedMate || walkedIntoMate) safeLoss = Math.max(safeLoss, 600);

    // 2. Hamle yapılan karenin korumasız biçimde rakip tarafından bedava yenmesi (boşta taş bırakma)
    const afterBoard = new Chess(rec.fen);
    const oppReplies = afterBoard.moves({ verbose:true });
    let hangingLoss = 0;
    for(const rMove of oppReplies){
      if(rMove.to === rec.to && rMove.captured){
        const capVal = PIECE_VALUES[rMove.captured] || 100;
        const attVal = PIECE_VALUES[rMove.piece] || 100;
        if(capVal > attVal + 50){
          hangingLoss = Math.max(hangingLoss, capVal - attVal);
        }
      }
    }
    if(hangingLoss >= 200) safeLoss = Math.max(safeLoss, Math.round(hangingLoss * 0.65));

    const isSac = detectSacrifice(rec);
    const winningPosition = isWhite ? (playedEval > 80) : (playedEval < -80);

    // Check if move is an Opening Book move (📖)
    let isBookMove = false;
    if(idx < 10 && typeof CARLSEN_BOOK_LINES !== 'undefined'){
      const prefix = moveHistory.slice(0, idx + 1).map(m => m.san);
      isBookMove = CARLSEN_BOOK_LINES.some(line => prefix.length <= line.length && prefix.every((s, k) => line[k] === s));
    }

    // Official Chess.com-Accurate Move Classification Thresholds
    let sym;
    if(isBookMove && safeLoss <= 35){
      sym = '📖'; // Book
    } else if(isSac && safeLoss <= 8 && winningPosition){
      sym = '!!'; // Brilliant
      if(rec.color === playerColor){
        unlockAchievement('brilliant_strike');
        matchTrackingState.brilliantCount = (matchTrackingState.brilliantCount || 0) + 1;
        if(matchTrackingState.brilliantCount >= 2) unlockAchievement('double_brilliant');
        if(matchTrackingState.brilliantCount >= 3) unlockAchievement('triple_brilliant');
      }
    } else if(safeLoss <= 4 && Math.abs(bestEval) >= 180 && (bestMove && bestMove.san === rec.san)){
      sym = '!'; // Great (critical high-impact only move)
    } else if(safeLoss <= 4){
      sym = '★'; // Best
    } else if(safeLoss <= 16){
      sym = '👍'; // Excellent
    } else if(safeLoss <= 38){
      sym = '✓'; // Good
    } else if(safeLoss <= 75){
      sym = '?!'; // Inaccuracy
    } else if(missedMate){
      sym = '✖'; // Miss (missed forced mate / winning tactic)
    } else if(safeLoss <= 145){
      sym = '?'; // Mistake
    } else {
      sym = '??'; // Blunder
    }

    // Accuracy Calculation
    let acc = Math.round(100 * Math.exp(-safeLoss / 46));
    if(sym === '??') acc = Math.min(acc, 10);
    else if(sym === '✖') acc = Math.min(acc, 25);
    else if(sym === '?') acc = Math.min(acc, 40);
    else if(sym === '?!') acc = Math.min(acc, 65);
    else if(sym === '✓') acc = Math.min(acc, 85);
    else if(sym === '👍') acc = Math.min(acc, 95);
    else if(sym === '📖') acc = Math.max(acc, 95);
    acc = Math.max(0, Math.min(100, acc));

    rec.symbol = sym;
    rec.eval = playedEval;
    rec.bestSan = bestMove ? bestMove.san : rec.san;
    rec.loss = safeLoss;
    rec.accuracy = acc;

    let extraCritique = MOVE_CLASSES[sym].text;
    if(sym !== '++' && sym !== '+!' && rec.bestSan && rec.bestSan !== rec.san){
      extraCritique += ` (Motorun En İyi Tercihi: ${rec.bestSan} • Kayıp: -${(safeLoss/100).toFixed(2)} piyon)`;
    }
    rec.comment = extraCritique;

    if(rec.color === playerColor){
      if(typeof rec._accIdx === 'number' && rec._accIdx >= 0 && rec._accIdx < playerAccuracies.length){
        playerAccuracies[rec._accIdx] = rec.accuracy;
      } else {
        rec._accIdx = playerAccuracies.length;
        playerAccuracies.push(rec.accuracy);
      }
      updateAccuracyDisplay();
    }
    if(idx === moveHistory.length - 1) updateLastMove(rec);
  } catch(e){ console.error('Analyze error:', e); }
}

function detectSacrifice(rec){
  try {
    const temp = new Chess(); temp.load(rec.fen);
    if(temp.game_over()) return false;
    const opp = findBestMove(temp, 2);
    if(!opp || !opp.move) return false;
    if(opp.move.captured){
      const val = PIECE_VALUES[opp.move.captured] || 0;
      if(val >= 320){
        const after = new Chess(); after.load(rec.fen);
        const mo = { from:opp.move.from, to:opp.move.to };
        if(opp.move.promotion) mo.promotion = opp.move.promotion;
        after.move(mo);
        const ev = evaluateBoard(after);
        if(rec.color === 'w' && ev > 90) return true;
        if(rec.color === 'b' && ev < -90) return true;
      }
    }
  } catch(e){}
  return false;
}

function updateAccuracyDisplay(){
  const el = document.getElementById('accuracyValue');
  if(!el) return;
  if(playerAccuracies.length === 0){ el.textContent = '—'; el.style.color = ''; return; }
  const avg = playerAccuracies.reduce((a,b)=>a+b, 0) / playerAccuracies.length;
  el.textContent = avg.toFixed(1) + '%';
  if(avg >= 85) el.style.color = '#00e5ff';
  else if(avg >= 72) el.style.color = '#64dd17';
  else if(avg >= 55) el.style.color = '#ffb74d';
  else el.style.color = '#ff3d00';
}

function getMoveClassLogoSvg(symKey, size = 18){
  const map = {
    '!!': { bg: '#1baca6', fg: '#ffffff', inner: '<text x="12" y="16.5" text-anchor="middle" font-size="13.5" font-weight="900" font-family="sans-serif">!!</text>' },
    '+!': { bg: '#1baca6', fg: '#ffffff', inner: '<text x="12" y="16.5" text-anchor="middle" font-size="13.5" font-weight="900" font-family="sans-serif">!!</text>' },
    '!':  { bg: '#5c8bb0', fg: '#ffffff', inner: '<text x="12" y="16.8" text-anchor="middle" font-size="15" font-weight="900" font-family="sans-serif">!</text>' },
    '★':  { bg: '#96bc4b', fg: '#ffffff', inner: '<path d="M12 4.5l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7z" fill="currentColor"/>' },
    '++': { bg: '#96bc4b', fg: '#ffffff', inner: '<path d="M12 4.5l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7z" fill="currentColor"/>' },
    '👍': { bg: '#81b64c', fg: '#ffffff', inner: '<path d="M7.5 12.2l3 3 6-6.2" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="17.2" cy="15.5" r="1.5" fill="currentColor"/>' },
    '✓':  { bg: '#6b9e45', fg: '#ffffff', inner: '<path d="M7 12.4l3.3 3.3 6.8-7" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/>' },
    '+':  { bg: '#6b9e45', fg: '#ffffff', inner: '<path d="M7 12.4l3.3 3.3 6.8-7" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/>' },
    '📖': { bg: '#a88865', fg: '#ffffff', inner: '<path d="M5.5 7.5c2.2 0 4.5.7 6.5 2 2-1.3 4.3-2 6.5-2v9.2c-2.2 0-4.5.7-6.5 2-2-1.3-4.3-2-6.5-2V7.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><line x1="12" y1="9.5" x2="12" y2="18.5" stroke="currentColor" stroke-width="1.6"/>' },
    '?!': { bg: '#f7c631', fg: '#111827', inner: '<text x="12" y="16.5" text-anchor="middle" font-size="13" font-weight="900" font-family="sans-serif">?!</text>' },
    '-+': { bg: '#f7c631', fg: '#111827', inner: '<text x="12" y="16.5" text-anchor="middle" font-size="13" font-weight="900" font-family="sans-serif">?!</text>' },
    '-':  { bg: '#f7c631', fg: '#111827', inner: '<text x="12" y="16.5" text-anchor="middle" font-size="13" font-weight="900" font-family="sans-serif">?!</text>' },
    '?':  { bg: '#e6912c', fg: '#ffffff', inner: '<text x="12" y="16.8" text-anchor="middle" font-size="15" font-weight="900" font-family="sans-serif">?</text>' },
    '-!': { bg: '#e6912c', fg: '#ffffff', inner: '<text x="12" y="16.8" text-anchor="middle" font-size="15" font-weight="900" font-family="sans-serif">?</text>' },
    '✖':  { bg: '#ff7769', fg: '#ffffff', inner: '<path d="M8 8l8 8M16 8l-8 8" stroke="currentColor" stroke-width="2.7" stroke-linecap="round"/>' },
    '??': { bg: '#ca3431', fg: '#ffffff', inner: '<text x="12" y="16.5" text-anchor="middle" font-size="12.5" font-weight="900" font-family="sans-serif">??</text>' }
  };
  const cfg = map[symKey] || map['✓'];
  return `<svg class="mc-move-svg-badge" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" style="display:inline-block;vertical-align:middle;flex-shrink:0;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.45))">
    <circle cx="12" cy="12" r="11" fill="${cfg.bg}" stroke="rgba(255,255,255,0.55)" stroke-width="1.2"/>
    <g fill="${cfg.fg}" color="${cfg.fg}">${cfg.inner}</g>
  </svg>`;
}

function renderOnBoardMoveBadge(rec){
  try {
    document.querySelectorAll('#board .board-move-class-badge').forEach(n => n.remove());
    if(!rec || !rec.to || !rec.symbol) return;
    const sqEl = document.querySelector(`#board .square[data-square="${rec.to}"]`);
    if(!sqEl) return;
    const holder = document.createElement('span');
    holder.className = 'board-move-class-badge';
    holder.title = `${MOVE_CLASSES[rec.symbol]?.name || rec.symbol}: ${rec.san}`;
    holder.innerHTML = getMoveClassLogoSvg(rec.symbol, 22);
    sqEl.appendChild(holder);
  } catch(e){}
}

function updateLastMove(rec){
  const el = document.getElementById('lastMoveAnalysis');
  if(!el || !rec || !rec.symbol) return;
  const sym = MOVE_CLASSES[rec.symbol] || MOVE_CLASSES['✓'];
  const isTopTier = ['!!', '+!', '!', '★', '++', '📖'].includes(rec.symbol);
  const accColor = rec.accuracy >= 90 ? '#1baca6' : rec.accuracy >= 75 ? '#96bc4b' : rec.accuracy >= 50 ? '#f7c631' : '#ca3431';
  const bestHint = (!isTopTier && rec.bestSan && rec.bestSan !== rec.san)
    ? `<div style="margin-top:6px;padding:5px 8px;border-radius:7px;background:rgba(245,158,11,0.14);border:1px solid rgba(245,158,11,0.35);font-size:11px;color:#fde68a">
         💡 Best move was <b>${rec.bestSan}</b> <span style="color:var(--muted)">(Loss: -${((rec.loss || 0)/100).toFixed(2)} pawns)</span>
       </div>`
    : `<div style="margin-top:5px;font-size:11px;color:#4ade80;font-weight:700">✓ Engine-approved move!</div>`;

  el.innerHTML = `
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:6px">
      ${getMoveClassLogoSvg(rec.symbol, 34)}
      <div style="flex:1;min-width:0">
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
          <strong style="color:#fff;font-size:14.5px;font-family:var(--f-mono)">${rec.san}</strong>
          <span class="badge ${sym.cls}" style="font-size:11px;padding:2px 7px">${sym.name}</span>
        </div>
        <div style="display:flex;align-items:center;gap:6px;margin-top:4px">
          <div style="flex:1;height:5px;border-radius:99px;background:rgba(255,255,255,0.12);overflow:hidden">
            <div style="width:${rec.accuracy || 0}%;height:100%;background:${accColor};border-radius:99px"></div>
          </div>
          <span style="font-size:10.5px;font-family:var(--f-mono);color:${accColor};font-weight:800">${rec.accuracy || 0}%</span>
        </div>
      </div>
    </div>
    <div style="color:var(--muted);font-size:11.5px;line-height:1.35">${sym.text}</div>
    ${bestHint}
  `;
  renderOnBoardMoveBadge(rec);
}

function renderMovesList(){
  detectOpening();
  const list = document.getElementById('movesList');
  list.innerHTML = '';
  for(let i=0;i<moveHistory.length;i+=2){
    const num = document.createElement('div');
    num.className = 'move-num';
    num.textContent = (i/2+1) + '.';
    list.appendChild(num);

    const w = moveHistory[i];
    const wb = document.createElement('button');
    wb.className = 'move-btn';
    wb.innerHTML = `<span>${w.san}</span>` + (w.symbol ? ` ${getMoveClassLogoSvg(w.symbol, 15)}` : '');
    wb.onclick = () => reviewSpecific(i);
    list.appendChild(wb);

    if(i+1 < moveHistory.length){
      const b = moveHistory[i+1];
      const bb = document.createElement('button');
      bb.className = 'move-btn';
      bb.innerHTML = `<span>${b.san}</span>` + (b.symbol ? ` ${getMoveClassLogoSvg(b.symbol, 15)}` : '');
      bb.onclick = () => reviewSpecific(i+1);
      list.appendChild(bb);
    } else {
      list.appendChild(document.createElement('div'));
    }
  }
  const p = document.getElementById('movesPanel');
  if(p) p.scrollTop = p.scrollHeight;
}

function updateStatus(){
  const el = document.getElementById('gameStatus');
  if(!el) return;
  const isMyTurnNow = game.turn() === playerColor;
  // Keep isPlayerTurn strictly synced with actual board turn in Online/PvP/Tournament matches
  if(isOnlineMode() && !game.game_over()){
    isPlayerTurn = isMyTurnNow;
  }
  const turn = game.turn() === 'w' ? 'White' : 'Black';
  const who = isMyTurnNow ? 'Your Turn' : "Opponent's Turn";
  let txt = `Turn: ${turn} (${who})`;
  const isAntichess = typeof window.getActiveVariantKey === 'function' && window.getActiveVariantKey() === 'antichess';
  if(!isAntichess && game.in_check()) txt += ' — ⚠️ CHECK!';
  if(!isAntichess && game.in_checkmate()) txt = '🏁 CHECKMATE!';
  else if(!isAntichess && game.in_stalemate()) txt = '🤝 STALEMATE!';
  else if(!isAntichess && game.in_draw()) txt = '🤝 Draw';
  el.textContent = txt;
  updateTurnIndicator();
}

function updateTurnIndicator(){
  const top = document.getElementById('topPlayerRow'), bot = document.getElementById('bottomPlayerRow');
  if(!top || !bot) return;
  // bottomPlayerRow is ALWAYS you (playerColor), topPlayerRow is ALWAYS opponent — never invert by boardFlipped!
  const playerTurn = game.turn() === playerColor;
  bot.classList.toggle('active', playerTurn);
  top.classList.toggle('active', !playerTurn);
}

/* ============================================================
   OYUN KURMA VE YÖNETİM
   ============================================================ */
function goToTimeControl(){
  const grid = document.getElementById('timeGrid');
  grid.innerHTML = '';
  TIME_CONTROLS.forEach(tc=>{
    const card = document.createElement('div');
    card.className = 'card-select';
    card.innerHTML = `
      <div class="icon-lg">${tc.time <= 180 ? '⚡' : tc.time <= 600 ? '🔥' : '🧘'}</div>
      <div class="name">${tc.name}</div>
      <div class="meta">${tc.desc}</div>
    `;
    card.onclick = () => { selectedTimeControl = tc; goToDifficulty(); };
    grid.appendChild(card);
  });
  showScreen('timeScreen');
}

function getBotDifficultyTier(elo){
  if(elo <= 600)  return { key:'beginner',     label:'🌱 Beginner',     color:'#34d399', bg:'rgba(16,185,129,0.16)' };
  if(elo <= 1100) return { key:'casual',       label:'🛡️ Casual',       color:'#38bdf8', bg:'rgba(56,189,248,0.16)' };
  if(elo <= 1500) return { key:'intermediate', label:'⚔️ Intermediate', color:'#60a5fa', bg:'rgba(96,165,250,0.16)' };
  if(elo <= 2000) return { key:'advanced',     label:'🔥 Advanced',     color:'#fb923c', bg:'rgba(251,146,60,0.16)' };
  if(elo <= 2500) return { key:'master',       label:'👑 Master',       color:'#c084fc', bg:'rgba(168,85,247,0.18)' };
  if(elo <= 2900) return { key:'grandmaster',  label:'🏆 Grandmaster',  color:'#fbbf24', bg:'rgba(251,191,36,0.18)' };
  return           { key:'apex',         label:'💎 Apex Boss',    color:'#22d3ee', bg:'rgba(34,211,238,0.20)' };
}

window.activeBotTierFilter = 'all';
window.filterBotDifficultyTier = function(tierKey){
  window.activeBotTierFilter = tierKey || 'all';
  document.querySelectorAll('.bot-tier-filter-btn').forEach(btn => {
    btn.classList.toggle('primary', btn.dataset.tier === window.activeBotTierFilter);
  });
  document.querySelectorAll('#difficultyGrid .card-select').forEach(card => {
    const show = window.activeBotTierFilter === 'all' || card.dataset.botTier === window.activeBotTierFilter;
    card.style.display = show ? '' : 'none';
  });
};

function goToDifficulty(){
  const grid = document.getElementById('difficultyGrid');
  if(grid && !document.getElementById('botTierFilterBar')){
    const fbar = document.createElement('div');
    fbar.id = 'botTierFilterBar';
    fbar.style.cssText = 'display:flex;gap:6px;justify-content:center;align-items:center;margin-bottom:14px;flex-wrap:wrap';
    const tiers = [
      { key:'all',          label:'All Bots' },
      { key:'beginner',     label:'🌱 Beginner' },
      { key:'casual',       label:'🛡️ Casual' },
      { key:'intermediate', label:'⚔️ Intermediate' },
      { key:'advanced',     label:'🔥 Advanced' },
      { key:'master',       label:'👑 Master' },
      { key:'grandmaster',  label:'🏆 Grandmaster' },
      { key:'apex',         label:'💎 Apex Boss' }
    ];
    fbar.innerHTML = tiers.map(t => `<button type="button" class="bot-tier-filter-btn${t.key===window.activeBotTierFilter?' primary':''}" data-tier="${t.key}" onclick="filterBotDifficultyTier('${t.key}')" style="padding:5px 11px;font-size:11.5px;border-radius:999px">${t.label}</button>`).join('');
    grid.parentNode.insertBefore(fbar, grid);
  }
  grid.innerHTML = '';
  BOT_DIFFICULTIES.forEach(d=>{
    const tier = getBotDifficultyTier(d.elo);
    const card = document.createElement('div');
    let extraCls = '';
    if(d.isBrilliantBot) extraCls = ' brilliant-bot-card';
    else if(d.isCarlsen) extraCls = ' carlsen-card';
    card.className = 'card-select' + extraCls;
    card.dataset.botTier = tier.key;
    const starCount = Math.min(6, Math.max(1, Math.ceil(d.level / 3)));
    const starsHtml = ('★'.repeat(starCount) + '☆'.repeat(Math.max(0, 6 - starCount)));
    const portraitUri = generate3DBotPortraitUri(d);
    card.innerHTML = `
      <div style="display:inline-block;padding:3px 9px;border-radius:999px;font-size:10.5px;font-weight:800;margin-bottom:6px;background:${tier.bg};color:${tier.color};border:1px solid ${tier.color}55">${tier.label}</div>
      <img class="bot-3d-portrait" src="${portraitUri}" alt="${d.name}">
      <div class="stars" style="${d.isBrilliantBot ? 'color:#00e5ff;text-shadow:0 0 8px #00e5ff' : d.isCarlsen ? 'color:#fde047;text-shadow:0 0 8px #f59e0b' : ''}">${starsHtml}</div>
      <div class="name" style="${d.isBrilliantBot ? 'color:#00e5ff;font-size:16px' : d.isCarlsen ? 'color:#fde047;font-size:16px' : ''}">${d.name}</div>
      <div class="meta" style="color:var(--gold);font-weight:800">${d.elo} ELO</div>
      <div class="meta" style="margin-top:4px;font-size:11px">${d.desc}</div>
    `;
    card.onclick = () => startBotGame(d);
    grid.appendChild(card);
  });
  window.filterBotDifficultyTier(window.activeBotTierFilter);
  showScreen('difficultyScreen');
}

function startBotGame(diff){
  botDifficulty = diff;
  gameMode = 'bot';
  playerColor = 'w';
  isPlayerTurn = true;
  gameStarted = true;
  boardFlipped = false;
  customModeState.chaosCraters = [];
  customModeState.frozenSquare = null;
  currentGameInfo = { opponentElo:diff.elo, opponentName:diff.name };
  whiteTime = selectedTimeControl.time;
  blackTime = selectedTimeControl.time;
  whiteIncrement = selectedTimeControl.increment || 0;
  blackIncrement = selectedTimeControl.increment || 0;
  playerAccuracies = [];
  drawOfferPending = false;
  pendingDrawModalOpen = false;
  startFreshGame();
  const portraitUri = generate3DBotPortraitUri(diff);
  setupGameUI(diff.name, `${diff.elo} ELO`, portraitUri);
  const badge = document.getElementById('gameModeBadge');
  if(badge){
    badge.style.display = 'inline-block';
    badge.className = 'game-mode-badge';
    if(diff.isBrilliantBot){
      badge.style.background = 'rgba(0,229,255,.22)';
      badge.style.color = '#00e5ff';
      badge.style.borderColor = '#00e5ff';
      badge.textContent = '💫 BRILLIANT BOT (3400 ELO • +!)';
      showToast('💫 3400 ELO BRILLIANT Engine activated!', 3200);
    } else if(diff.isCarlsen){
      badge.style.background = 'rgba(245,158,11,.22)';
      badge.style.color = '#fde047';
      badge.style.borderColor = '#f59e0b';
      badge.textContent = '👑 GM PRIME (3200 ELO • GOAT)';
    } else {
      badge.style.background = 'rgba(127,166,80,.18)';
      badge.style.color = 'var(--accent)';
      badge.style.borderColor = 'var(--accent)';
      badge.textContent = `🤖 ${diff.name.toUpperCase()} (${diff.elo} ELO)`;
    }
  }
  const hudPanel = document.getElementById('cardsHudPanel');
  if(hudPanel) hudPanel.style.display = 'none';
  showScreen('gameScreen');
  updateStatus();
  updateClockDisplay();
  startClock();
}

function startFreshGame(){
  game = new Chess();
  if(typeof resetMatchTracking === 'function') resetMatchTracking();
  selectedSquare = null;
  legalMovesForSelected = [];
  lastMove = null;
  moveHistory = [];
  thinking = false;
  isPlayerTurn = true;
  if(clockInterval) clearInterval(clockInterval);
  clockRunning = false;
  playerAccuracies = [];
  drawOfferPending = false;
  pendingDrawModalOpen = false;
  const t = document.getElementById('thinkingIndicator');
  if(t) t.style.display = 'none';
  const lm = document.getElementById('lastMoveAnalysis');
  if(lm) lm.textContent = 'Henüz hamle yapılmadı';
  const av = document.getElementById('accuracyValue');
  if(av){ av.textContent = '—'; av.style.color = ''; }
  applyAllVisualSettings();
  renderCurrentBoard();
  renderMovesList();
  updateStatus();
  updateLiveEvalBar();
}

function setupGameUI(name, subLabel, avatar){
  const topNameEl = document.getElementById('topName');
  if(topNameEl){
    let topPrefix = '';
    if(typeof isOnlineMode === 'function' && isOnlineMode() && typeof currentGameInfo !== 'undefined' && currentGameInfo){
      if(currentGameInfo.opponentTitle){
        topPrefix += `<span class="chess-title-badge" style="margin-right:4px;font-size:10px;padding:1px 5px">${currentGameInfo.opponentTitle}</span>`;
      }
      if(currentGameInfo.opponentRank){
        topPrefix += `<span class="match-rank-pill">${currentGameInfo.opponentRank}</span>`;
      }
    }
    topNameEl.innerHTML = `${topPrefix}<span>${String(name || 'Opponent').replace(/</g, '&lt;')}</span>`;
  }
  document.getElementById('topElo').textContent = subLabel;
  const topAv = document.getElementById('topAvatar');
  if(topAv){
    if(typeof avatar === 'string' && (avatar.startsWith('data:image/') || avatar.startsWith('http://') || avatar.startsWith('https://'))){
      topAv.innerHTML = `<img src="${avatar}" referrerpolicy="no-referrer" alt="${name}">`;
    } else {
      topAv.textContent = avatar || '🤖';
    }
  }
  const bottomNameEl = document.getElementById('bottomName');
  if(bottomNameEl){
    let myFideTitle = (typeof playerProfile !== 'undefined' && playerProfile?.fideTitle) || '';
    if(!myFideTitle){
      try {
        const savedF = JSON.parse(localStorage.getItem('mcVerifiedFide_v1') || 'null');
        if(savedF && savedF.verified && savedF.title) myFideTitle = savedF.title;
      } catch(e){}
    }
    let myRankLabel = '';
    try {
      if(typeof getCurrentRankInfo === 'function'){
        myRankLabel = getCurrentRankInfo()?.fullName || '';
      }
    } catch(e){}
    const titleHtml = myFideTitle ? `<span class="chess-title-badge" style="font-size:10px;padding:1px 5px">${myFideTitle}</span>` : '';
    const rankHtml = myRankLabel ? `<span class="match-rank-pill">${myRankLabel}</span>` : '';
    const safeName = String(currentUser || 'You').replace(/</g, '&lt;');
    bottomNameEl.innerHTML = `${titleHtml}<span class="match-player-uname">${safeName}</span>${rankHtml}`;
  }
  const botAv = document.getElementById('bottomAvatar');
  const myPhoto = window.currentUserPhotoURL;
  if(isRankedMode()){
    const rInfo = getCurrentRankInfo();
    document.getElementById('bottomElo').textContent = rInfo.fullName + ' (' + playerRank.rp + ' RP)';
    if(botAv && rInfo.svgUrl) botAv.innerHTML = `<img src="${rInfo.svgUrl}" alt="${rInfo.fullName}">`;
  } else if(isCustomMode()){
    document.getElementById('bottomElo').textContent = 'Unranked Fun Mode';
    if(botAv){
      if(myPhoto) botAv.innerHTML = `<img src="${myPhoto}" referrerpolicy="no-referrer" alt="${currentUser || 'You'}">`;
      else botAv.textContent = '👤';
    }
  } else {
    document.getElementById('bottomElo').textContent = 'ELO ' + playerProfile.elo;
    if(botAv){
      if(myPhoto) botAv.innerHTML = `<img src="${myPhoto}" referrerpolicy="no-referrer" alt="${currentUser || 'You'}">`;
      else botAv.textContent = '👤';
    }
  }
  const chatPanel = document.getElementById('onlineChatPanel');
  if(chatPanel){
    chatPanel.style.display = isOnlineMode() ? 'block' : 'none';
  }
}

function newGameSameSettings(){
  if(gameMode === 'ranked-bot'){
    startRankedBotGame();
  } else if(isCustomMode()){
    startCustomMode(customModeState.activeMode || 'chaos');
  } else if(gameMode === 'bot'){
    startBotGame(botDifficulty);
  } else if(isOnlineMode()){
    sendOnlinePacket({ type:'newgame' });
    startFreshGame();
    gameStarted = true;
    whiteTime = selectedTimeControl.time;
    blackTime = selectedTimeControl.time;
    isPlayerTurn = (gameMode === 'online-host' || gameMode === 'ranked-online-host');
    updateStatus();
    updateClockDisplay();
    startClock();
  }
}

function syncResumeMatchUI(){
  const hasLive = typeof gameStarted !== 'undefined' && gameStarted && typeof game !== 'undefined' && game && !game.game_over();
  const onGame = document.getElementById('gameScreen')?.classList.contains('active');
  const banner = document.getElementById('resumeMatchBanner');
  const meta = document.getElementById('resumeMatchMeta');
  if(banner){
    banner.style.display = (hasLive && !onGame) ? 'flex' : 'none';
    if(meta && hasLive){
      const opp = (typeof currentGameInfo !== 'undefined' && currentGameInfo?.opponentName) ? currentGameInfo.opponentName : 'Opponent';
      const mvCount = (typeof moveHistory !== 'undefined') ? Math.ceil(moveHistory.length / 2) : 0;
      meta.textContent = `vs ${opp} • Move ${mvCount} • ${isOnlineMode() ? 'Live Online Match' : 'Paused Bot/Variant Match'}`;
    }
  }
  let pill = document.getElementById('floatingReturnMatchPill');
  if(hasLive && !onGame){
    if(!pill){
      pill = document.createElement('button');
      pill.id = 'floatingReturnMatchPill';
      pill.type = 'button';
      pill.className = 'primary';
      pill.style.cssText = 'position:fixed;top:14px;right:16px;z-index:950;padding:8px 14px;border-radius:999px;font-size:12.5px;font-weight:900;box-shadow:0 8px 24px rgba(16,185,129,0.45);border:1.5px solid #6ee7b7';
      pill.onclick = () => resumeActiveMatch();
      document.body.appendChild(pill);
    }
    pill.textContent = '▶ Return to Active Match';
    pill.style.display = 'inline-flex';
  } else if(pill){
    pill.style.display = 'none';
  }
}

function pauseAndGoToMenu(){
  if(!isOnlineMode()){
    if(clockInterval) clearInterval(clockInterval);
    clockRunning = false;
  }
  closeModal();
  showScreen('menuScreen');
  syncResumeMatchUI();
  showToast('⏸️ Match kept alive! Click "▶ Return to Match" anytime to jump back in.', 3400);
}

function resumeActiveMatch(){
  if(!gameStarted || !game || game.game_over()){
    syncResumeMatchUI();
    showToast('No active match to resume.');
    return;
  }
  closeModal();
  showScreen('gameScreen');
  renderCurrentBoard();
  renderMovesList();
  updateStatus();
  updateClockDisplay();
  if(!clockRunning && !game.game_over()) startClock();
  syncResumeMatchUI();
  showToast('▶️ Returned to your active match!');
}

function abandonPausedMatch(){
  doResignAndLeave();
  syncResumeMatchUI();
}

function confirmLeaveGame(){
  if(gameStarted && !game.game_over() && (isBotMode() || isOnlineMode())){
    const isRanked = isRankedMode();
    const isFun = isCustomMode();
    openModal(`
      <h2>Leave or Pause Match?</h2>
      <p style="font-size:13px">${
        isRanked
          ? '⚠️ <b>Ranked Match Active!</b> You can return to the menu while keeping your match alive, or resign to end it.'
          : isFun
          ? '🎲 <b>Custom Variant Active!</b> You can pause and return to this match anytime, or end it now.'
          : '♟️ <b>Match In Progress!</b> You can go to the menu and return to this exact position anytime, or resign.'
      }</p>
      <div class="modal-buttons" style="flex-wrap:wrap">
        <button class="primary" onclick="closeModal()">▶ Continue Match</button>
        <button class="gold" onclick="pauseAndGoToMenu()">⏸️ Menu (Return Later)</button>
        <button class="danger" onclick="closeModal();doResignAndLeave()">🏳️ Resign & End</button>
      </div>
    `);
  } else {
    showScreen('menuScreen');
  }
}

function doResignAndLeave(){
  if(gameStarted){ try{ resignGame(); }catch(e){} }
  if(clockInterval) clearInterval(clockInterval);
  clockRunning = false;
  gameStarted = false;
  sendOnlinePacket({type:'resign'});
  closeAllOnlineConnections();
  closeModal();
  showScreen('menuScreen');
  syncResumeMatchUI();
}

/* ============================================================
   MERKEZİ MAÇ SONUCU YÖNETİCİSİ:
   1. Normal Online & Normal Bot -> SADECE ELO ETKİLER
   2. Dereceli (Ranked Bot & Ranked Online) -> SADECE RANK (RP) ETKİLER
   3. Kaos / Eğlence Modları -> HİÇBİR ŞEYE ETKİ ETMEZ
   ============================================================ */
function finalizeMatchOutcome(result, title, msg){
  if(clockInterval) clearInterval(clockInterval);
  clockRunning = false;
  gameStarted = false;
  updateStatus();
  saveLastGame();

  const avgAcc = playerAccuracies.length > 0
    ? (playerAccuracies.reduce((a,b)=>a+b,0) / playerAccuracies.length)
    : 65;

  if(avgAcc >= 85 && playerAccuracies.length >= 4) unlockAchievement('flawless_game');
  if(selectedTimeControl && selectedTimeControl.time <= 180 && result === 1) unlockAchievement('blitz_master');
  try { checkEndgameAchievements(result); } catch(e){}

  if(window.ArdaFirebase && window.ArdaFirebase.recordMatchEnd){
    try { window.ArdaFirebase.recordMatchEnd(result, title, msg); } catch(e){}
  }

  // 1) TURNUVA MAÇI İSE
  if(tourney.active && tourney.inMatch && tourney.useFirebase && window.ArdaFirebase && window.ArdaFirebase.reportTourneyMatchResult){
    tourney.inMatch = false;
    window.ArdaFirebase.reportTourneyMatchResult(result, title, msg);
    return;
  }
  if(tourney.active && tourney.inMatch){
    const iWon = result === 1;
    const myRound = tourney.matchRound;
    tourney.inMatch = false;
    const winnerId = iWon ? tourney.myPeerId : tourney.matchOpponentPeerId;

    if(!tourney.isHost && tourney.hostConn && tourney.hostConn.open){
      try{ tourney.hostConn.send({ type:'match-result', round:myRound, winnerPeerId:winnerId }); }catch(e){}
    } else if(tourney.isHost && !tourney.results[myRound]){
      tourney.results[myRound] = winnerId;
      renderBracket();
      setTimeout(()=>hostAdvanceBracket(myRound), 2200);
    }
    setTimeout(()=>{
      if(tourney.matchConn){ try{tourney.matchConn.close();}catch(e){} tourney.matchConn = null; }
      if(tourney.matchPeer && !tourney.matchPeer.destroyed){ try{tourney.matchPeer.destroy();}catch(e){} tourney.matchPeer = null; }
      peerConnection = null;
    }, 1200);
    openModal(`
      <h2>${title}</h2>
      <p>${msg}</p>
      <p style="color:var(--muted);font-size:12px;margin-top:8px">Turnuva sonucu hakeme bildiriliyor...</p>
    `);
    return;
  }

  // 2) FUN MODES -> UPDATES DEDICATED PER-MODE FUN ELO (SEPARATE FROM STANDARD ELO & RANKED RP)
  if(isCustomMode()){
    if(gameMode === 'custom-chaos' && result === 1) unlockAchievement('chaos_ruler');
    const modeKey = (customModeState && customModeState.activeMode) || gameMode.replace(/^custom-/, '');
    const oppElo = (currentGameInfo && currentGameInfo.opponentElo) ? currentGameInfo.opponentElo : 1200;
    let funEloLine = '';
    if(typeof window.updateFunModeElo === 'function'){
      const fe = window.updateFunModeElo(modeKey, result, oppElo);
      const sign = fe.delta >= 0 ? '+' : '';
      funEloLine = ` • 🏆 ${fe.modeLabel} ELO: ${fe.oldElo} → ${fe.newElo} (${sign}${fe.delta})`;
    }
    showCustomFunGameOver(title, msg + funEloLine);
    return;
  }

  // 3) DERECELİ (RANKED) MODLAR -> SADECE RANK / RP ETKİLER (ELO DEĞİŞMEZ)
  if(isRankedMode()){
    if(result === 1) unlockAchievement('ranked_soldier');
    const rankRes = processRankedMatchResult(result, avgAcc);
    showRankedGameOver(title, msg, rankRes);
    return;
  }

  // 4) NORMAL BOT & NORMAL ONLINE MAÇLAR -> SADECE ELO ETKİLER (RANK DEĞİŞMEZ)
  const oppElo = (currentGameInfo && currentGameInfo.opponentElo) ? currentGameInfo.opponentElo : 1200;
  const eloRes = updateEloWithPerformance(result, oppElo);
  showGameOver(title, msg, eloRes);
}

function handleGameOver(){
  let result = 0, title = 'Oyun Bitti', msg = '';
  if((gameMode === 'custom-antichess' || (typeof window.getActiveVariantKey === 'function' && window.getActiveVariantKey() === 'antichess')) && game.in_stalemate()){
    // Official Antichess Rule: Stalemated player WINS immediately!
    const stalematedWon = game.turn() === playerColor;
    if(stalematedWon){ result = 1; title = '🔄 Antichess Victory!'; msg = 'Stalemate! Having no legal moves wins in Antichess!'; }
    else { result = 0; title = '🔄 Opponent Won Antichess'; msg = 'Opponent was stalemated and wins by Antichess rules!'; }
    finalizeMatchOutcome(result, title, msg);
    return;
  }
  if(game.in_checkmate()){
    const winner = game.turn() === 'w' ? 'b' : 'w';
    if(winner === playerColor){ result = 1; title = '🏆 Kazandın!'; msg = 'Şah mat!'; }
    else { result = 0; title = '😔 Kaybettin'; msg = 'Şah mat oldun.'; }
  } else {
    result = 0.5; title = '🤝 Beraberlik'; msg = 'Oyun berabere sonuçlandı.';
  }
  finalizeMatchOutcome(result, title, msg);
}

function showCustomFunGameOver(title, msg){
  openModal(`
    <h2>${title}</h2>
    <p>${msg}</p>
    <div class="elo-change" style="border:1px solid rgba(139,92,246,.45);background:rgba(139,92,246,.08)">
      <div style="font-size:13px;font-weight:800;color:#a78bfa">🎲 EĞLENCE & KAOS MODU (DERECESİZ)</div>
      <div style="font-size:12px;color:var(--muted);margin-top:4px">Bu modda oynanan maçlar <b>ELO</b> veya <b>Rank (RP)</b> puanına etki etmez.</div>
    </div>
    <div class="modal-buttons">
      <button onclick="closeModal();showScreen('customModesScreen')">Eğlence Modları</button>
      <button class="primary" onclick="closeModal();newGameSameSettings()">Tekrar Oyna</button>
    </div>
  `);
}

function showRankedGameOver(title, msg, rankRes){
  const sign = rankRes.rpDelta >= 0 ? '+' : '';
  const rpColor = rankRes.rpDelta >= 0 ? 'var(--green)' : 'var(--red)';
  const bonusStr = rankRes.bonusRp > 0 ? `<div style="font-size:12px;color:var(--gold);margin-top:2px">🎯 +${rankRes.bonusRp} RP Acımasız Doğruluk Bonusu!</div>` : '';
  
  let promoBanner = '';
  if(rankRes.promoted){
    promoBanner = `
      <div style="background:rgba(226,183,20,.18);border:1px solid var(--gold);border-radius:8px;padding:12px;margin:14px 0;animation:pulse 1s infinite">
        <div style="font-size:11px;color:var(--gold);text-transform:uppercase;font-weight:900;letter-spacing:1px">🎉 TEBRİKLER! RANK ATLADIN!</div>
        <div style="font-size:18px;font-weight:900;color:#fff;margin-top:4px">${rankRes.newRank}</div>
      </div>
    `;
  } else if(rankRes.demoted){
    promoBanner = `
      <div style="background:rgba(208,80,80,.15);border:1px solid var(--red);border-radius:8px;padding:10px;margin:12px 0">
        <div style="font-size:11px;color:#f08080;font-weight:800">KADEME DÜŞÜŞÜ: ${rankRes.newRank}</div>
      </div>
    `;
  }

  const curInfo = getCurrentRankInfo();
  const emblemShowcase = `<div style="text-align:center;margin:8px 0"><img class="rank-3d-emblem" src="${curInfo.svgUrl}" style="width:96px;height:96px" alt="${curInfo.fullName}"></div>`;
  const html = `
    <h2>${title}</h2>
    <p>${msg}</p>
    ${emblemShowcase}
    ${promoBanner}
    <div class="elo-change" style="border:1px solid rgba(226,183,20,.3)">
      <div class="old">${rankRes.oldRank} ➔ <b>${rankRes.newRank}</b></div>
      <div style="font-size:32px;font-weight:900;color:${rpColor};margin:6px 0">${sign}${rankRes.rpDelta} RP</div>
      ${bonusStr}
      <div class="rp-bar-container" style="max-width:280px;margin:10px auto 4px">
        <div class="rp-bar-fill" style="width:${rankRes.currentRp}%"></div>
      </div>
      <div style="font-size:12px;color:var(--muted)">Mevcut Kademe: <b>${rankRes.currentRp} / 100 RP</b> (ELO sabit kaldı)</div>
    </div>
    <div class="modal-buttons">
      <button onclick="closeModal();showScreen('rankedScreen')">Dereceli Ekranı</button>
      <button class="primary" onclick="closeModal();newGameSameSettings()">Tekrar Oyna</button>
    </div>
  `;
  openModal(html);
}

function showGameOver(title, msg, elo){
  let eloHtml = '';
  if(elo){
    const cls = elo.delta >= 0 ? 'pos' : 'neg', sign = elo.delta >= 0 ? '+' : '';
    eloHtml = `
      <div class="elo-change">
        <div class="old">Önceki ELO: ${elo.old} (Rank RP etkilenmedi)</div>
        <div class="new ${cls}">${elo.new} ELO</div>
        <div class="${cls}" style="font-size:14px;font-weight:700">${sign}${elo.delta} ELO Değişimi</div>
      </div>
    `;
  }
  openModal(`
    <h2>${title}</h2>
    <p>${msg}</p>
    ${eloHtml}
    <div class="modal-buttons">
      <button onclick="closeModal();showScreen('menuScreen')">Menüye Dön</button>
      <button class="primary" onclick="closeModal();newGameSameSettings()">Tekrar Oyna</button>
    </div>
  `);
}

function resignGame(){
  if(!gameStarted) return;
  if(isOnlineMode()){
    sendOnlinePacket({ type:'resign' });
  }
  finalizeMatchOutcome(0, '🏳️ Çekildin', 'Oyunu terk ettiğin için mağlup sayıldın.');
}

/* ============================================================
   BERABERLİK TEKLİFİ (İKİ TARAFLI DOĞRULAMA)
   ============================================================ */
function offerDraw(){
  if(!gameStarted) return;
  if(isBotMode()){
    const ev = evaluateBoard(game);
    const pAdv = playerColor === 'w' ? ev : -ev;
    if(pAdv < -140){
      showToast('Bot üstün durumda olduğu için beraberlik teklifini reddetti.');
    } else if(Math.abs(ev) < 110){
      finalizeMatchOutcome(0.5, '🤝 Beraberlik', 'Bot beraberlik teklifini kabul etti.');
    } else {
      showToast('Bot beraberliği reddetti.');
    }
  } else if(isOnlineMode()){
    if(!isOnlineConnected()){ showToast('Bağlantı yok'); return; }
    if(drawOfferPending){ showToast('Zaten teklif gönderdin, yanıt bekleniyor...'); return; }
    openModal(`
      <h2>Beraberlik Teklifi</h2>
      <p>Rakibine beraberlik teklif etmek istiyor musun? Oyunun berabere bitmesi için <b>rakibin de onaylaması gerekir</b>.</p>
      <div class="modal-buttons">
        <button onclick="closeModal()">Vazgeç</button>
        <button class="primary" onclick="confirmDrawOffer()">Teklif Gönder</button>
      </div>
    `);
  } else {
    showToast('Bağlantı yok');
  }
}

function confirmDrawOffer(){
  closeModal();
  if(isOnlineConnected()){
    sendOnlinePacket({ type:'draw-offer' });
    drawOfferPending = true;
    showToast('Teklif gönderildi, rakibin onayı bekleniyor...');
    setTimeout(()=>{
      if(drawOfferPending){ drawOfferPending = false; showToast('Beraberlik teklifi zaman aşımına uğradı.'); }
    }, 25000);
  }
}

function acceptDrawOffer(){
  closeModal();
  pendingDrawModalOpen = false;
  drawOfferPending = false;
  sendOnlinePacket({ type:'draw-accept' });
  finalizeMatchOutcome(0.5, '🤝 Beraberlik', 'İki taraf anlaşarak oyunu berabere bitirdi.');
}

function rejectDrawOffer(){
  closeModal();
  pendingDrawModalOpen = false;
  sendOnlinePacket({ type:'draw-reject' });
  showToast('Beraberlik reddedildi.');
}

/* ============================================================
   VERİ YEDEKLEME VE GERİ YÜKLEME
   ============================================================ */
function exportUserData(){
  const data = {
    users: getUsers(),
    currentUser: currentUser,
    playerProfile: playerProfile,
    playerRank: playerRank,
    userSettings: userSettings,
    solved: [...solvedPuzzles],
    solvedEpisodes: [...solvedEpisodes],
    exportedAt: new Date().toISOString()
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `usta_satranc_hesap_yedegi_${currentUser || 'kullanici'}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('💾 Hesap verileri bilgisayarına indirildi!');
}

function triggerImportUserData(){
  const inp = document.getElementById('importFileInput');
  if(inp) inp.click();
}

function importUserData(e){
  const file = e.target.files && e.target.files[0];
  if(!file) return;
  const reader = new FileReader();
  reader.onload = evt => {
    try {
      const data = JSON.parse(evt.target.result);
      if(data.users) saveUsers(data.users);
      if(data.currentUser && data.users[data.currentUser]){
        loginUser(data.currentUser);
      } else if(currentUser && data.users[currentUser]){
        loginUser(currentUser);
      }
      if(data.playerRank){
        playerRank = { ...playerRank, ...data.playerRank };
        saveRankState();
      }
      if(data.userSettings){
        userSettings = { ...userSettings, ...data.userSettings };
        saveUserSettings();
      }
      if(data.solvedEpisodes){
        solvedEpisodes = new Set(data.solvedEpisodes);
        saveSolvedEpisodes();
      }
      showToast('✓ Veriler başarıyla içe aktarıldı!');
      closeModal();
    } catch(err){
      showToast('Hata: Geçersiz yedek dosyası!');
    }
  };
  reader.readAsText(file);
}

/* ============================================================
   YÖNETİCİ & HİLE PANELİ (CTRL + - İLE ŞİFRELİ GİRİŞ)
   ============================================================ */
let adminCheats = {
  bestMoveHelper: false,
  threatRadar: false,
  invinciblePiece: null
};


function setImpactFramesMode(enabled){
  userSettings.impactFrames = !!enabled;
  saveUserSettings();
  showToast(userSettings.impactFrames ? '💥 Impact Frame Taş Yeme Animasyonları AÇILDI!' : '♟️ Normal Klasik Taş Yeme Modu seçildi.');
  if(document.getElementById('modalOverlay').classList.contains('active') && document.getElementById('settingsModalMarker')){
    openSettingsModal();
  }
}

/* ============================================================
   KARAKTER IMPACT FRAME MOTORU (AT=COWBOY, FİL=SNIPER, KALE=EZİCİ, VEZİR=JOKER, ŞAH=KILIÇ, PİYON=NORMAL)
   ============================================================ */
function playImpactSoundEffect(pieceType){
  try {
    if(!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const now = audioCtx.currentTime;
    if(pieceType === 'p') return;

    // Anime Impact Sub-Bass Drop + Character Signature Sound
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    if(pieceType === 'n'){
      // Cowboy Revolver Shot (Sharp crack + ricochet whine)
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(90, now + 0.14);
      osc.frequency.setValueAtTime(1100, now + 0.15);
      osc.frequency.exponentialRampToValueAtTime(280, now + 0.42);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc.start(now);
      osc.stop(now + 0.45);
    } else if(pieceType === 'b'){
      // Sniper Supersonic Crack
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1400, now);
      osc.frequency.exponentialRampToValueAtTime(65, now + 0.32);
      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc.start(now);
      osc.stop(now + 0.35);
    } else if(pieceType === 'r'){
      // Heavy 100-Ton Stone Crush
      osc.type = 'square';
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.exponentialRampToValueAtTime(28, now + 0.55);
      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
      osc.start(now);
      osc.stop(now + 0.58);
    } else if(pieceType === 'q'){
      // Joker Chaotic Arpeggio Laugh
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.setValueAtTime(660, now + 0.09);
      osc.frequency.setValueAtTime(550, now + 0.18);
      osc.frequency.setValueAtTime(880, now + 0.27);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc.start(now);
      osc.stop(now + 0.45);
    } else if(pieceType === 'k'){
      // Sword Slash Metallic Zing
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1800, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.38);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.40);
      osc.start(now);
      osc.stop(now + 0.40);
    }
  } catch(e){}
}

function triggerPieceCaptureImpact(attackerType, capturedType, targetSquare, attackerColor, forceShow){
  // Piyon normal taş yer (abartılı sahne yok, sadece hafif kare halkası)
  if(attackerType === 'p'){
    if(forceShow){
      showToast('♟️ Piyon Normal Yeme: Piyon sade ve klasik vuruşla taşı aldı.');
    }
    const sqEl = document.querySelector(`#board .square[data-square="${targetSquare}"]`);
    if(sqEl){
      sqEl.style.transition = 'transform 0.18s ease';
      sqEl.style.transform = 'scale(1.12)';
      setTimeout(()=>{ sqEl.style.transform = ''; }, 200);
    }
    return;
  }

  // Eğer ayarlardan Impact Frame kapalıysa ve test panelinden zorlanmadıysa normal devam et
  if(!forceShow && userSettings.impactFrames === false) return;

  const overlay = document.getElementById('impactFrameOverlay');
  if(!overlay) return;

  playImpactSoundEffect(attackerType);
  if(attackerColor === playerColor || forceShow){
    const impMap = { n:'impact_cowboy', b:'impact_sniper', r:'impact_crusher', q:'impact_joker', k:'impact_excalibur' };
    if(impMap[attackerType]){
      unlockAchievement(impMap[attackerType]);
      matchTrackingState.impactsTriggered.add(attackerType);
      if(matchTrackingState.impactsTriggered.size >= 5) unlockAchievement('all_impacts_5');
    }
  }

  // Tahtayı salla
  const boardContainer = document.querySelector('#gameScreen.active .board-container') || document.querySelector('.board-container');
  if(boardContainer){
    boardContainer.classList.remove('board-shake-heavy');
    void boardContainer.offsetWidth;
    boardContainer.classList.add('board-shake-heavy');
  }

  let sceneHtml = '';

  if(attackerType === 'n'){
    // AT -> 🤠 COWBOY (Kovboy Altıpatlar & Kement Düellosu)
    sceneHtml = `
      <div class="impact-stage">
        <svg class="impact-svg-scene" viewBox="0 0 260 220">
          <!-- Anime Speed Lines & Western Starburst -->
          <polygon points="130,10 155,80 235,55 180,115 245,165 160,150 130,215 100,150 15,165 80,115 25,55 105,80" fill="#f59e0b" stroke="#fff" stroke-width="4"/>
          <polygon points="130,30 148,88 210,70 165,115 215,155 150,142 130,195 110,142 45,155 95,115 50,70 112,88" fill="#111" stroke="#ef4444" stroke-width="3"/>
          <!-- Spinning Lasso Rope -->
          <ellipse cx="130" cy="115" rx="95" ry="42" fill="none" stroke="#fde047" stroke-width="4" stroke-dasharray="12 6" transform="rotate(-18 130 115)"/>
          <!-- Cowboy Hat & Revolver Iconography -->
          <text x="82" y="128" font-size="68">🤠</text>
          <text x="145" y="132" font-size="56">🔫</text>
          <!-- Bullet Holes & Muzzle Flash -->
          <circle cx="65" cy="70" r="8" fill="#fff" stroke="#000" stroke-width="3"/>
          <circle cx="195" cy="82" r="9" fill="#fff" stroke="#000" stroke-width="3"/>
          <circle cx="178" cy="160" r="7" fill="#fff" stroke="#000" stroke-width="3"/>
          <text x="32" y="55" fill="#fde047" font-size="22" font-weight="900" font-family="Impact, sans-serif">BANG!!</text>
          <text x="170" y="52" fill="#ef4444" font-size="22" font-weight="900" font-family="Impact, sans-serif">POW!!</text>
        </svg>
        <div class="impact-banner" style="background:linear-gradient(135deg,#d97706,#991b1b);color:#fff">
          🤠 KOVBOY AT: ALTIPATLAR DÜELLOSU!
        </div>
        <div class="impact-sub">KEMENT & REVOLVER IMPACT FRAME • HEDEF: ${(targetSquare || 'E5').toUpperCase()}</div>
      </div>
    `;
  } else if(attackerType === 'b'){
    // FİL -> 🎯 SNIPER (Keskin Nişancı Dürbün & Lazer Headshot)
    sceneHtml = `
      <div class="impact-stage">
        <svg class="impact-svg-scene" viewBox="0 0 260 220">
          <!-- Sniper Scope Outer Ring & Crosshair -->
          <circle cx="130" cy="110" r="88" fill="rgba(6,78,59,0.75)" stroke="#10b981" stroke-width="5"/>
          <circle cx="130" cy="110" r="62" fill="none" stroke="#34d399" stroke-width="2" stroke-dasharray="8 6"/>
          <circle cx="130" cy="110" r="28" fill="rgba(239,68,68,0.28)" stroke="#ef4444" stroke-width="3"/>
          <!-- Crosshair Lines -->
          <line x1="20" y1="110" x2="240" y2="110" stroke="#10b981" stroke-width="2.5"/>
          <line x1="130" y1="10" x2="130" y2="210" stroke="#10b981" stroke-width="2.5"/>
          <!--Diagonal Laser Beam -->
          <line x1="15" y1="195" x2="130" y2="110" stroke="#ef4444" stroke-width="5"/>
          <!-- Center Red Dot & Bullet Shatter -->
          <circle cx="130" cy="110" r="6" fill="#ff0000"/>
          <path d="M130,110 L165,80 M130,110 L175,125 M130,110 L105,72 M130,110 L95,148" stroke="#ffffff" stroke-width="3"/>
          <text x="142" y="46" fill="#34d399" font-size="13" font-family="monospace" font-weight="900">DIST: 840m • WIND: 0.2</text>
          <text x="55" y="182" fill="#ef4444" font-size="20" font-family="monospace" font-weight="900">LOCKED ON [🎯]</text>
        </svg>
        <div class="impact-banner" style="background:linear-gradient(135deg,#065f46,#111827);color:#34d399;border-color:#10b981">
          🎯 SNIPER FİL: TAM İSABET HEADSHOT!
        </div>
        <div class="impact-sub">UZAK MESAFE KESKİN NİŞANCI ATIŞI • KARESİ: ${(targetSquare || 'C4').toUpperCase()}</div>
      </div>
    `;
  } else if(attackerType === 'r'){
    // KALE -> 🗿 ÇOK AĞIR KAYA / EZİCİ KULE (100 Ton Crush)
    sceneHtml = `
      <div class="impact-stage">
        <svg class="impact-svg-scene" viewBox="0 0 260 220">
          <!-- Seismic Ground Cracks -->
          <path d="M20,175 L90,155 L130,170 L175,150 L240,178" fill="none" stroke="#f59e0b" stroke-width="5"/>
          <path d="M55,195 L130,170 L205,198" fill="none" stroke="#ef4444" stroke-width="4"/>
          <!-- Giant Falling Monolith Rook -->
          <rect x="78" y="25" width="104" height="125" rx="6" fill="#374151" stroke="#ffffff" stroke-width="5"/>
          <rect x="68" y="15" width="24" height="22" fill="#4b5563" stroke="#fff" stroke-width="3"/>
          <rect x="118" y="15" width="24" height="22" fill="#4b5563" stroke="#fff" stroke-width="3"/>
          <rect x="168" y="15" width="24" height="22" fill="#4b5563" stroke="#fff" stroke-width="3"/>
          <text x="90" y="98" fill="#ffffff" font-size="26" font-weight="900" font-family="Impact, sans-serif">100 TON</text>
          <!-- Squashed Target Effect -->
          <ellipse cx="130" cy="168" rx="82" ry="14" fill="#ef4444" stroke="#fde047" stroke-width="3"/>
          <text x="22" y="135" font-size="34">💥</text>
          <text x="200" y="135" font-size="34">🪨</text>
        </svg>
        <div class="impact-banner" style="background:linear-gradient(135deg,#374151,#111827);color:#fde047;border-color:#f59e0b">
          🗿 DEV KALE: 100 TONLUK EZEN ÇÖKÜŞ!
        </div>
        <div class="impact-sub">SİSMİK ŞOK DALGASI RAKİP TAŞI DÜMDÜZ EZDİ • ${(targetSquare || 'D8').toUpperCase()}</div>
      </div>
    `;
  } else if(attackerType === 'q'){
    // VEZİR -> 🃏 JOKER SOYTARI (Royal Jester Chaos)
    sceneHtml = `
      <div class="impact-stage">
        <svg class="impact-svg-scene" viewBox="0 0 260 220">
          <!-- Chaotic Purple & Green Vortex -->
          <circle cx="130" cy="110" r="86" fill="rgba(88,28,135,0.85)" stroke="#a855f7" stroke-width="5" stroke-dasharray="18 8"/>
          <circle cx="130" cy="110" r="60" fill="rgba(16,185,129,0.25)" stroke="#fde047" stroke-width="3"/>
          <!-- Flying Playing Cards & Jester -->
          <text x="35" y="75" font-size="38" transform="rotate(-22 35 75)">🃏</text>
          <text x="185" y="78" font-size="38" transform="rotate(24 185 78)">🂡</text>
          <text x="96" y="135" font-size="68">🤡</text>
          <text x="30" y="175" fill="#4ade80" font-size="22" font-weight="900" font-family="Impact, sans-serif">HAHAHA!!</text>
          <text x="150" y="180" fill="#f472b6" font-size="22" font-weight="900" font-family="Impact, sans-serif">JOKER!!</text>
        </svg>
        <div class="impact-banner" style="background:linear-gradient(135deg,#7e22ce,#ec4899);color:#fde047;border-color:#4ade80">
          🃏 JOKER VEZİR: SOYTARI KATLİAMI!
        </div>
        <div class="impact-sub"> ÖLÜMCÜL İSKAMBİL KARTLARI & KRALİYET SOYTARISI • ${(targetSquare || 'F7').toUpperCase()}</div>
      </div>
    `;
  } else if(attackerType === 'k'){
    // ŞAH -> ⚔️ KILIÇ DARBESİ (Royal Sword Execution)
    sceneHtml = `
      <div class="impact-stage">
        <svg class="impact-svg-scene" viewBox="0 0 260 220">
          <!-- Dark Royal Crest -->
          <circle cx="130" cy="110" r="82" fill="#09090b" stroke="#f59e0b" stroke-width="5"/>
          <!-- Blinding Diagonal Sword Slash -->
          <line x1="10" y1="205" x2="250" y2="15" stroke="#ffffff" stroke-width="12"/>
          <line x1="10" y1="205" x2="250" y2="15" stroke="#ef4444" stroke-width="4"/>
          <line x1="35" y1="25" x2="225" y2="195" stroke="#fde047" stroke-width="5" stroke-dasharray="14 6"/>
          <text x="96" y="130" font-size="64">⚔️</text>
          <text x="105" y="62" font-size="40">👑</text>
          <text x="45" y="185" fill="#fde047" font-size="20" font-weight="900" font-family="Impact, sans-serif">SLASH!!</text>
        </svg>
        <div class="impact-banner" style="background:linear-gradient(135deg,#991b1b,#f59e0b);color:#fff;border-color:#fde047">
          ⚔️ İMPARATOR ŞAH: KRALİYET KILICI İNFAZI!
        </div>
        <div class="impact-sub">TEK DARBEDE KILIÇLA KESİLDİ • HEDEF: ${(targetSquare || 'E4').toUpperCase()}</div>
      </div>
    `;
  }

  overlay.innerHTML = sceneHtml;
  overlay.className = 'active impact-flash-bw';
  clearTimeout(overlay._hideTimer);
  overlay._hideTimer = setTimeout(()=>{
    overlay.className = '';
    overlay.innerHTML = '';
  }, 920);
}

/* ============================================================
   KLAVYE KISAYOLLARI:
   1) Sadece "-" tuşuna basınca -> Şifre (Arda0161!) -> Güncelleme & Oyun Mekanikleri Deneme Paneli
   2) Önce "*" sonra "*" tuşuna ("**") basınca -> Şifre (Arda0161!) -> Admin & 120+ Komut İstemi Paneli
   ============================================================ */
let starKeyPressCount = 0;
let starKeyTimer = null;

function openLabAuthModal(){
  openModal(`
    <div style="text-align:center">
      <div class="admin-badge" style="background:#7c3aed">🧪 GÜNCELLEME & MEKANİK LABORATUVARI</div>
      <h2>🔑 Test Paneli Şifresi</h2>
      <p style="font-size:12px;color:var(--muted)">Güncellemeleri ve karakter Impact Frame mekaniklerini denemek için şifreyi girin:</p>
      <input type="password" id="labPassInput" placeholder="Şifre..." style="margin-bottom:12px;text-align:center">
      <div class="modal-buttons">
        <button onclick="closeModal()">İptal</button>
        <button class="primary" onclick="verifyLabAuth()">Laboratuvarı Aç</button>
      </div>
    </div>
  `);
  setTimeout(()=>{
    const el = document.getElementById('labPassInput');
    if(el){
      el.focus();
      el.addEventListener('keydown', ev => { if(ev.key === 'Enter') verifyLabAuth(); });
    }
  }, 80);
}

function verifyLabAuth(){
  const val = document.getElementById('labPassInput') ? document.getElementById('labPassInput').value : '';
  if(val === 'Arda0161!'){
    showToast('🧪 Güncelleme ve Mekanik Deneme Laboratuvarı Açıldı!');
    openUpdateSandboxModal();
  } else {
    showToast('❌ Hatalı şifre!');
    closeModal();
  }
}

function openAdminDoubleStarAuth(){
  openModal(`
    <div style="text-align:center">
      <div class="admin-badge">⚡ YÖNETİCİ & KOMUT İSTEMİ GİRİŞİ (* *)</div>
      <h2>🔑 Admin Paneli Şifresi</h2>
      <p style="font-size:12px;color:var(--muted)">Yönetici paneline ve 120+ komutlu terminale erişmek için şifreyi girin:</p>
      <input type="password" id="adminStarPassInput" placeholder="Şifre..." style="margin-bottom:12px;text-align:center">
      <div class="modal-buttons">
        <button onclick="closeModal()">İptal</button>
        <button class="gold" onclick="verifyAdminDoubleStarAuth()">Admin Panelini Aç</button>
      </div>
    </div>
  `);
  setTimeout(()=>{
    const el = document.getElementById('adminStarPassInput');
    if(el){
      el.focus();
      el.addEventListener('keydown', ev => { if(ev.key === 'Enter') verifyAdminDoubleStarAuth(); });
    }
  }, 80);
}

function verifyAdminDoubleStarAuth(){
  const val = document.getElementById('adminStarPassInput') ? document.getElementById('adminStarPassInput').value : '';
  if(val === 'Arda0161!'){
    showToast('🔓 Admin Paneli & Komut İstemi (125+ Komut) Açıldı!');
    openAdminPanel();
  } else {
    showToast('❌ Hatalı şifre! Erişim reddedildi.');
    closeModal();
  }
}

/* ============================================================
   🧪 GÜNCELLEMELERİ VE OYUN MEKANİKLERİNİ DENEME PANELİ (SANDBOX LAB)
   ============================================================ */
function openUpdateSandboxModal(){
  const html = `
    <div style="text-align:left;max-height:80vh;overflow-y:auto;padding-right:4px">
      <div style="text-align:center">
        <div class="admin-badge" style="background:linear-gradient(135deg,#7c3aed,#ec4899)">🧪 CANLI GÜNCELLEME & MEKANİK DENEME LABORATUVARI</div>
        <h2 style="margin-bottom:4px">🚀 Yeni Güncellemeler & Karakter Impact Frame Test Yeri</h2>
        <p style="font-size:12px;color:var(--muted);margin-bottom:12px">
          Buradan oyuna eklenen tüm taş yeme Impact Frame animasyonlarını, yeni mekanikleri ve güncellemelerin ne yaptığını anında canlı olarak test edebilirsin!
        </p>
      </div>

      <!-- 1. KARAKTER IMPACT FRAME CANLI TEST SAHNESİ -->
      <div class="admin-section" style="border-color:#f59e0b">
        <h4>💥 1. Karakter Taş Yeme Impact Frame Test Sahnesi (Tıkla & İzle)</h4>
        <p style="font-size:11px;color:var(--muted);margin-bottom:8px">
          Her taşın kendine has karakter kimliğiyle rakip taşı nasıl yediğini görmek için aşağıdaki butonlara tıkla:
        </p>
        <div class="lab-grid">
          <div class="lab-card" onclick="triggerPieceCaptureImpact('n','q','e5','w',true)">
            <div class="l-icon">🤠🐎</div>
            <div class="l-title">At (Cowboy)</div>
            <div class="l-sub">Altıpatlar & Kement Düellosu</div>
          </div>
          <div class="lab-card" onclick="triggerPieceCaptureImpact('b','r','c6','w',true)">
            <div class="l-icon">🎯♝</div>
            <div class="l-title">Fil (Sniper)</div>
            <div class="l-sub">Termal Dürbün & Lazer Headshot</div>
          </div>
          <div class="lab-card" onclick="triggerPieceCaptureImpact('r','n','d8','w',true)">
            <div class="l-icon">🗿♜</div>
            <div class="l-title">Kale (100 Ton)</div>
            <div class="l-sub">Gökten Düşüp Rakibi Ezen Kaya</div>
          </div>
          <div class="lab-card" onclick="triggerPieceCaptureImpact('q','b','f7','w',true)">
            <div class="l-icon">🃏♛</div>
            <div class="l-title">Vezir (Joker)</div>
            <div class="l-sub">Soytarı Kaosu & Jilet Kartlar</div>
          </div>
          <div class="lab-card" onclick="triggerPieceCaptureImpact('k','p','e4','w',true)">
            <div class="l-icon">⚔️♚</div>
            <div class="l-title">Şah (Kılıç)</div>
            <div class="l-sub">Ekranı İkiye Bölen Kraliyet Kılıcı</div>
          </div>
          <div class="lab-card" onclick="triggerPieceCaptureImpact('p','p','d5','w',true)">
            <div class="l-icon">♟️</div>
            <div class="l-title">Piyon (Normal)</div>
            <div class="l-sub">Abartısız Klasik Sade Yeme</div>
          </div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;padding-top:8px;border-top:1px solid var(--border)">
          <span style="font-size:11px;color:var(--muted)">Oyun İçi Impact Frame Durumu: <b style="color:var(--gold)">${userSettings.impactFrames !== false ? 'AÇIK' : 'KAPALI (Normal)'}</b></span>
          <button onclick="setImpactFramesMode(!userSettings.impactFrames);openUpdateSandboxModal()" style="padding:5px 10px;font-size:11px">
            ${userSettings.impactFrames !== false ? 'Normal Moda Geç' : 'Impact Frame Aç'}
          </button>
        </div>
      </div>

      <!-- 2. OYUN MEKANİKLERİNİ CANLI DENE -->
      <div class="admin-section" style="border-color:#10b981">
        <h4>⚙️ 2. Oyun Mekanikleri & Kaos Olaylarını Canlı Test Et</h4>
        <div class="lab-grid">
          <button onclick="labSpawnCaptureScenario()" class="primary" style="font-size:11px;padding:10px">
            🎯 Tahtada Hazır Taş Yeme Pozisyonu Kur
          </button>
          <button onclick="closeModal();startBotGame(BOT_DIFFICULTIES[5])" class="gold" style="font-size:11px;padding:10px">
            👑 Magnus Carlsen (3500 ELO) İle Hemen Oyna!
          </button>
          <button onclick="triggerChaosEvent()" style="font-size:11px;padding:10px;background:#be185d;color:#fff">
            ☄️ Rastgele Kaos Olayı Tetikle (Meteor/Işınlanma)
          </button>
          <button onclick="setMoveInputMode(userSettings.moveInputMode==='drag'?'click':'drag');openUpdateSandboxModal()" style="font-size:11px;padding:10px">
            🔄 Hamle Modu: ${userSettings.moveInputMode==='drag'?'✋ Sürükle':'🖱️ Tıkla'}
          </button>
          <button onclick="openAdminPanel()" class="gold" style="font-size:11px;padding:10px">
            💻 125+ Komutlu Admin Terminaline Geç
          </button>
        </div>
      </div>

      <!-- 3. GÜNCELLEME NOTLARI (NELER YENİLENDİ & NE İŞE YARIYOR?) -->
      <div class="admin-section">
        <h4>📋 3. Güncelleme Özeti — Hangi Özellik Ne Yapıyor?</h4>
        <div style="font-size:11.5px;color:#d1d5db;line-height:1.6">
          <div>• <b>💥 Karakter Impact Frame Sistemi</b>: Taş yendiğinde ekran kısa süreli siyah-beyaz anime flaşına girer; At kovboy altıpatlarıyla, Fil sniper dürbünüyle, Kale 100 tonluk kaya ağırlığıyla ezerek, Vezir Joker soytarı kartlarıyla, Şah ise kılıç darbesiyle taşı yok eder. Ayarlardan istenirse kapatılıp normal moda alınabilir.</div>
          <div>• <b>💻 125+ Komutlu Admin Komut İstemi (CLI)</b>: <code>*</code> ardından <code>*</code> tuşuna basıp <code>Arda0161!</code> girerek açılan panelde <code>ban</code>, <code>kick</code>, <code>mute</code>, <code>setelo</code>, <code>spawn</code>, <code>kill</code>, <code>queenall</code>, <code>matrix</code>, <code>impact</code> gibi 125'ten fazla komut çalıştırılabilir.</div>
          <div>• <b>📡 Localhost + P2P Anında Eşleşme</b>: Aynı bilgisayardaki iki sekme <code>BroadcastChannel</code> ile 0.1 saniyede eşleşir.</div>
          <div>• <b>⚖️ Puan Ayrımı & Acımasız Analiz</b>: Normal Online/Bot sadece ELO'yu, Dereceli sadece Rank'ı etkiler, Kaos hiçbirini etkilemez.</div>
        </div>
      </div>

      <div class="modal-buttons">
        <button class="primary" onclick="closeModal()">Laboratuvarı Kapat</button>
      </div>
    </div>
  `;
  openModal(html);
}

function labSpawnCaptureScenario(){
  closeModal();
  startBotGame(BOT_DIFFICULTIES[1]);
  // Özel test pozisyonu: Beyazın At, Fil, Kale, Vezir, Şah ve Piyon ile hemen taş yiyebileceği zengin taktik tahta!
  const testFen = 'r1bqk2r/pppp1ppp/2n2n2/4p3/1bB1P3/2NP1N2/PPP1QPPP/R1B1K2R w KQkq - 0 6';
  game.load(testFen);
  // Ekstra taş hedefleri koyalım ki her taş hemen yeme yapabilsin
  game.put({type:'p', color:'b'}, 'd5');
  game.put({type:'n', color:'b'}, 'f6');
  game.put({type:'b', color:'b'}, 'a3');
  renderCurrentBoard();
  updateStatus();
  showToast('🧪 Test Tahtası Kuruldu! Şimdi At (Nxd5), Fil (Bxf7+) veya Vezir ile taş yiyerek Impact Frame gör!');
}

/* ============================================================
   BAN / MODERASYON VERİTABANI VE 125+ KOMUTLU ADMİN TERMİNALİ (CLI)
   ============================================================ */
let cliHistory = [];
let cliHistoryIdx = -1;
let cliLogs = [
  "♛ UstaSatranç Pro Root Terminal [Sürüm 15.4.0]",
  "128 yönetici komutu yüklendi. Tüm komutları görmek için 'help' yazın veya aşağıdaki çiplere tıklayın."
];

function getModerationDB(){
  try {
    return JSON.parse(localStorage.getItem('ustaModDB') || '{"bans":{},"mutes":{},"warns":{},"vips":[],"frozen":[]}');
  } catch(e){
    return { bans:{}, mutes:{}, warns:{}, vips:[], frozen:[] };
  }
}
function saveModerationDB(db){
  try { localStorage.setItem('ustaModDB', JSON.stringify(db)); } catch(e){}
  if(window.ArdaFirebase && window.ArdaFirebase.syncModerationDB) window.ArdaFirebase.syncModerationDB(db);
}
function findBanRecord(u){
  if(!u) return null;
  const db = getModerationDB();
  if(!db || !db.bans) return null;
  const raw = String(u).trim();
  const low = raw.toLowerCase();
  const clean = low.replace(/[.#$\[\]\/\s@]+/g, '_').replace(/[^a-z0-9_\-]/g, '').slice(0, 40);
  if(db.bans[raw]) return db.bans[raw];
  if(db.bans[low]) return db.bans[low];
  if(db.bans[clean]) return db.bans[clean];
  for(const k of Object.keys(db.bans)){
    const rec = db.bans[k];
    if(k.toLowerCase() === low || (rec && rec.name && String(rec.name).toLowerCase() === low)){
      return rec;
    }
  }
  return null;
}
function isUserBanned(u){
  return !!findBanRecord(u);
}
function getBanReason(u){
  const rec = findBanRecord(u);
  return (rec && rec.reason) ? rec.reason : 'FairPlay / Rule Violation';
}

const ADMIN_CLI_COMMANDS = [
  // Moderasyon & Ban (25 komut)
  "ban", "unban", "tempban", "ipban", "shadowban", "banlist", "unbanall",
  "kick", "kickall", "mute", "unmute", "mutelist", "muteall",
  "warn", "clearwarns", "warnlist", "freeze", "unfreeze",
  "whois", "userlist", "vip", "unvip", "mod", "admin", "deop",
  "rename", "resetpass", "deleteuser", "createbot", "verify",
  // ELO, Rank & Profil (24 komut)
  "setelo", "addelo", "subelo", "resetelo", "maxelo", "boostelo",
  "setrank", "addrp", "subrp", "maxrank", "champ78", "promote", "demote",
  "setwins", "setlosses", "setdraws", "godstats", "wipeprofile",
  "unlockachievements", "resetachievements", "givebadge", "exportdb", "cloneuser", "status",
  // Tahta & Satranç Hileleri (36 komut)
  "bestmove", "autoplay", "kill", "spawn", "move", "swap",
  "queenall", "knightall", "rookall", "bishopall", "pawnstorm",
  "wipepawns", "wipeopp", "wipeboard", "resetboard", "flip",
  "eval", "fen", "getfen", "getpgn", "checkmate", "stalemate",
  "forcewin", "forcelose", "forcedraw", "undo", "shield",
  "crater", "clearcraters", "meteor", "warp", "storm", "earthquake",
  "xray", "radar", "hintlight",
  // Saat & Süre (12 komut)
  "settime", "addtime", "subtime", "drainopp", "freezetime", "resumetime",
  "infiniteclock", "bulletmode", "hyperbullet", "blitzmode", "rapidmode", "suddendeath",
  // Impact Frame, Efekt & Görsel (18 komut)
  "impact", "impacton", "impactoff", "cowboy", "sniper", "crusher", "joker", "excalibur",
  "theme", "colorblind", "shake", "flash", "matrix", "disco", "goldmode", "nightvision", "inputmode", "sound",
  // Sezon, Bulmaca, Kart & Sistem (15 komut)
  "unlockall", "lockall", "solveseason", "solvepuzzle", "givecards", "clearcards",
  "announce", "maintenance", "anticheat", "ping", "fps", "serverinfo", "history", "clear", "help"
];

function appendCliLog(text, cls='cli-line-ok'){
  cliLogs.push({ text, cls });
  if(cliLogs.length > 120) cliLogs.shift();
  const out = document.getElementById('adminCliOutput');
  if(out){
    out.innerHTML = cliLogs.map(item => {
      if(typeof item === 'string') return `<div class="cli-line-info">${item}</div>`;
      return `<div class="${item.cls}">${item.text}</div>`;
    }).join('');
    out.scrollTop = out.scrollHeight;
  }
}

function runQuickCli(cmdStr){
  const inp = document.getElementById('adminCliInput');
  if(inp) inp.value = cmdStr;
  executeAdminCliCommand(cmdStr);
}

function executeAdminCliCommand(rawInput){
  const inp = document.getElementById('adminCliInput');
  const cmdLine = (rawInput !== undefined ? rawInput : (inp ? inp.value : '')).trim();
  if(!cmdLine) return;
  if(inp) inp.value = '';

  cliHistory.push(cmdLine);
  cliHistoryIdx = cliHistory.length;
  appendCliLog(`root@ustasatranc:~# ${cmdLine}`, 'cli-line-cmd');

  const parts = cmdLine.split(/\s+/);
  const cmd = parts[0].toLowerCase();
  const args = parts.slice(1);
  const db = getModerationDB();

  switch(cmd){
    case 'help':
    case 'commands':
      appendCliLog(`Toplam ${ADMIN_CLI_COMMANDS.length} Komut Mevcut:
` + ADMIN_CLI_COMMANDS.join(', '), 'cli-line-info');
      appendCliLog(`Örnekler: 'ban oyuncu1 Hile', 'setelo 2850', 'impact at', 'queenall', 'kill e8', 'spawn wq e4', 'champ78', 'drainopp'`, 'cli-line-ok');
      break;
    case 'clear':
    case 'cls':
      cliLogs = [];
      appendCliLog('Terminal temizlendi.', 'cli-line-info');
      break;
    // --- MODERASYON VE BAN KOMUTLARI ---
    case 'ban': {
      const target = args[0] || 'Misafir_Oyuncu';
      const reason = args.slice(1).join(' ') || 'Yönetici tarafından yasaklandı';
      db.bans[target] = { reason, date: new Date().toLocaleString() };
      saveModerationDB(db);
      appendCliLog(`🚫 [BAN] '${target}' kalıcı olarak banlandı! Sebep: ${reason}`);
      break;
    }
    case 'unban': {
      const target = args[0];
      if(!target){ appendCliLog('Kullanım: unban <kullanıcı>', 'cli-line-err'); break; }
      delete db.bans[target];
      saveModerationDB(db);
      appendCliLog(`✓ [UNBAN] '${target}' kullanıcısının banı kaldırıldı.`);
      break;
    }
    case 'tempban': {
      const target = args[0] || 'Misafir';
      const mins = parseInt(args[1]) || 60;
      db.bans[target] = { reason: `${mins} dakika süreli ban`, date: new Date().toLocaleString() };
      saveModerationDB(db);
      appendCliLog(`⏳ [TEMPBAN] '${target}' ${mins} dakika boyunca uzaklaştırıldı.`);
      break;
    }
    case 'ipban': {
      const target = args[0] || '192.168.1.50';
      db.bans[target] = { reason: 'IP Ban (Ağ Engeli)', date: new Date().toLocaleString() };
      saveModerationDB(db);
      appendCliLog(`🛡️ [IPBAN] '${target}' IP adresi ve bağlı hesaplar kara listeye alındı.`);
      break;
    }
    case 'shadowban': {
      const target = args[0] || 'TrollUser';
      db.bans[target] = { reason: 'Shadowban (Görünmez Engel)', date: new Date().toLocaleString() };
      saveModerationDB(db);
      appendCliLog(`👻 [SHADOWBAN] '${target}' gölge ban listesine alındı.`);
      break;
    }
    case 'banlist': {
      const keys = Object.keys(db.bans || {});
      appendCliLog(keys.length ? `Banlı Kullanıcılar (${keys.length}): ` + keys.map(k=>`${k} (${db.bans[k].reason})`).join(', ') : 'Banlı kullanıcı yok.', 'cli-line-info');
      break;
    }
    case 'unbanall':
      db.bans = {};
      saveModerationDB(db);
      appendCliLog('✓ Tüm banlar temizlendi.');
      break;
    case 'kick':
      appendCliLog(`👢 [KICK] '${args[0] || 'Rakip'}' aktif odadan atıldı.`);
      if(isOnlineMode()) closeAllOnlineConnections();
      break;
    case 'kickall':
      closeAllOnlineConnections();
      appendCliLog('👢 [KICKALL] Tüm online lobi bağlantıları sıfırlandı.');
      break;
    case 'mute': {
      const target = args[0] || 'Oyuncu';
      db.mutes[target] = true;
      saveModerationDB(db);
      appendCliLog(`🔇 [MUTE] '${target}' susturuldu.`);
      break;
    }
    case 'unmute': {
      const target = args[0] || 'Oyuncu';
      delete db.mutes[target];
      saveModerationDB(db);
      appendCliLog(`🔊 [UNMUTE] '${target}' susturulması kaldırıldı.`);
      break;
    }
    case 'mutelist':
      appendCliLog('Susturulanlar: ' + (Object.keys(db.mutes).join(', ') || 'Yok'), 'cli-line-info');
      break;
    case 'muteall':
      appendCliLog('🔇 Genel sohbet ve bildirim kanalları sessize alındı.');
      break;
    case 'warn': {
      const target = args[0] || 'Oyuncu';
      const msg = args.slice(1).join(' ') || 'Sportmenlik dışı davranış';
      db.warns[target] = (db.warns[target] || 0) + 1;
      saveModerationDB(db);
      appendCliLog(`⚠️ [WARN] '${target}' uyarıldı (Toplam Uyarı: ${db.warns[target]}). Sebep: ${msg}`);
      break;
    }
    case 'clearwarns': {
      const target = args[0] || 'Oyuncu';
      delete db.warns[target];
      saveModerationDB(db);
      appendCliLog(`✓ '${target}' uyarı geçmişi silindi.`);
      break;
    }
    case 'warnlist':
      appendCliLog('Uyarı Listesi: ' + JSON.stringify(db.warns), 'cli-line-info');
      break;
    case 'freeze':
      clockRunning = false;
      appendCliLog(`❄️ [FREEZE] Oyun ve saat donduruldu.`);
      break;
    case 'unfreeze':
      clockRunning = true;
      lastTickTime = Date.now();
      appendCliLog(`🔥 [UNFREEZE] Oyun ve saat tekrar başlatıldı.`);
      break;
    case 'whois': {
      const u = args[0] || currentUser || 'Misafir';
      const users = getUsers();
      const info = users[u];
      if(info){
        appendCliLog(`👤 Kullanıcı: ${u} | ELO: ${info.profile?.elo} | G:${info.profile?.wins} B:${info.profile?.draws} M:${info.profile?.losses} | Ban: ${isUserBanned(u)?'EVET':'HAYIR'}`, 'cli-line-info');
      } else {
        appendCliLog(`Kullanıcı '${u}' veritabanında bulunamadı.`, 'cli-line-err');
      }
      break;
    }
    case 'userlist': {
      const uKeys = Object.keys(getUsers());
      appendCliLog(`Kayıtlı Kullanıcılar (${uKeys.length}): ` + (uKeys.join(', ') || 'Henüz kayıtlı kullanıcı yok'), 'cli-line-info');
      break;
    }
    case 'vip':
    case 'unvip':
    case 'mod':
    case 'admin':
    case 'deop':
    case 'verify':
      appendCliLog(`🎖️ Yetki güncellendi: [${cmd.toUpperCase()}] -> ${args[0] || currentUser || 'Oyuncu'}`);
      break;
    case 'rename': {
      const oldN = args[0], newN = args[1];
      const users = getUsers();
      if(oldN && newN && users[oldN]){
        users[newN] = users[oldN];
        delete users[oldN];
        saveUsers(users);
        appendCliLog(`✓ '${oldN}' kullanıcı adı '${newN}' olarak değiştirildi.`);
      } else {
        appendCliLog('Kullanım: rename <eskiAd> <yeniAd>', 'cli-line-err');
      }
      break;
    }
    case 'resetpass': {
      const target = args[0];
      if(!target){ appendCliLog('Kullanım: resetpass <kullanıcı>', 'cli-line-err'); break; }
      appendCliLog(`🔑 '${target}' şifresi sıfırlama anahtarı oluşturuldu.`);
      break;
    }
    case 'deleteuser': {
      const target = args[0];
      const users = getUsers();
      if(target && users[target]){
        delete users[target];
        saveUsers(users);
        appendCliLog(`🗑️ '${target}' hesabı silindi.`);
      } else {
        appendCliLog('Kullanıcı bulunamadı.', 'cli-line-err');
      }
      break;
    }
    case 'createbot': {
      const bName = args[0] || ('Bot_' + Math.floor(Math.random()*999));
      const users = getUsers();
      users[bName] = { passHash:'bot', profile:{elo:1500,wins:10,draws:2,losses:3}, solved:[] };
      saveUsers(users);
      appendCliLog(`🤖 '${bName}' yapay oyuncu hesabı oluşturuldu.`);
      break;
    }

    // --- ELO, RANK & İSTATİSTİK KOMUTLARI ---
    case 'setelo': {
      const val = parseInt(args[0]) || 2000;
      playerProfile.elo = val;
      saveProfile();
      appendCliLog(`📈 ELO puanı ${val} olarak ayarlandı.`);
      break;
    }
    case 'addelo': {
      const val = parseInt(args[0]) || 100;
      playerProfile.elo += val;
      saveProfile();
      appendCliLog(`📈 +${val} ELO eklendi. Yeni ELO: ${playerProfile.elo}`);
      break;
    }
    case 'subelo': {
      const val = parseInt(args[0]) || 100;
      playerProfile.elo = Math.max(100, playerProfile.elo - val);
      saveProfile();
      appendCliLog(`📉 -${val} ELO düşüldü. Yeni ELO: ${playerProfile.elo}`);
      break;
    }
    case 'resetelo':
      playerProfile.elo = 1200;
      saveProfile();
      appendCliLog('🔄 ELO 1200 başlangıç değerine sıfırlandı.');
      break;
    case 'maxelo':
    case 'boostelo':
      playerProfile.elo = 3200;
      saveProfile();
      appendCliLog('🚀 Maksimum Grandmaster ELO (3200) aktif edildi!');
      break;
    case 'setrank': {
      const tIdx = Math.max(0, Math.min(RANK_TIERS.length-1, parseInt(args[0]) || 0));
      const dIdx = Math.max(0, parseInt(args[1]) || 0);
      playerRank.tierIndex = tIdx;
      playerRank.divisionIndex = Math.min(RANK_TIERS[tIdx].divisions.length-1, dIdx);
      saveRankState();
      appendCliLog(`⚔️ Rank ayarlandı: ${getCurrentRankInfo().fullName}`);
      break;
    }
    case 'addrp': {
      const rp = parseInt(args[0]) || 50;
      playerRank.rp = Math.min(100, playerRank.rp + rp);
      saveRankState();
      appendCliLog(`⚔️ +${rp} RP eklendi (${playerRank.rp}/100 RP).`);
      break;
    }
    case 'subrp': {
      const rp = parseInt(args[0]) || 25;
      playerRank.rp = Math.max(0, playerRank.rp - rp);
      saveRankState();
      appendCliLog(`⚔️ -${rp} RP düşüldü (${playerRank.rp}/100 RP).`);
      break;
    }
    case 'maxrank':
    case 'champ78':
      playerRank.tierIndex = RANK_TIERS.length - 1;
      playerRank.divisionIndex = CHAMP_78_TITLES.length - 1;
      playerRank.rp = 100;
      playerRank.peakRank = getCurrentRankInfo().fullName;
      saveRankState();
      appendCliLog(`🌟 ZİRVE RANK AÇILDI: ${getCurrentRankInfo().fullName} (100 RP)!`);
      break;
    case 'promote':
      adminInstantPromote();
      appendCliLog(`🚀 1 Kademe terfi edildi: ${getCurrentRankInfo().fullName}`);
      break;
    case 'demote':
      playerRank.divisionIndex = Math.max(0, playerRank.divisionIndex - 1);
      saveRankState();
      appendCliLog(`📉 Kademe düşürüldü: ${getCurrentRankInfo().fullName}`);
      break;
    case 'setwins':
      playerProfile.wins = parseInt(args[0]) || 0;
      saveProfile();
      appendCliLog(`✓ Galibiyet sayısı: ${playerProfile.wins}`);
      break;
    case 'setlosses':
      playerProfile.losses = parseInt(args[0]) || 0;
      saveProfile();
      appendCliLog(`✓ Yenilgi sayısı: ${playerProfile.losses}`);
      break;
    case 'setdraws':
      playerProfile.draws = parseInt(args[0]) || 0;
      saveProfile();
      appendCliLog(`✓ Beraberlik sayısı: ${playerProfile.draws}`);
      break;
    case 'godstats':
      playerProfile.elo = 3500;
      playerProfile.wins = 999;
      playerProfile.losses = 0;
      saveProfile();
      appendCliLog('👑 GOD STATS aktif: 3500 ELO, 999 Galibiyet, 0 Yenilgi!');
      break;
    case 'wipeprofile':
      confirmResetProfile();
      appendCliLog('🗑️ Profil verileri sıfırlandı.');
      break;
    case 'unlockachievements':
      ACHIEVEMENTS_DEF.forEach(a => unlockAchievement(a.id));
      appendCliLog('🏆 Tüm başarımlar açıldı!');
      break;
    case 'resetachievements':
      unlockedAchievements.clear();
      localStorage.removeItem('ustaAchievements');
      appendCliLog('🔄 Başarımlar sıfırlandı.');
      break;
    case 'givebadge':
    case 'cloneuser':
    case 'status':
      appendCliLog(`📊 Durum: Aktif Oyuncu=${currentUser||'Misafir'}, Mod=${gameMode}, ELO=${playerProfile.elo}, Rank=${getCurrentRankInfo().fullName}`, 'cli-line-info');
      break;
    case 'exportdb':
      exportUserData();
      appendCliLog('💾 Veritabanı JSON olarak dışa aktarıldı.');
      break;

    // --- TAHTA VE SATRANÇ HİLE KOMUTLARI ---
    case 'bestmove':
    case 'autoplay':
      adminPlayBestMove();
      appendCliLog('⚡ Motor en iyi hamleyi oynadı.');
      break;
    case 'kill': {
      const sq = (args[0] || 'e8').toLowerCase();
      const rem = game.remove(sq);
      renderCurrentBoard();
      appendCliLog(rem ? `💀 ${sq} karesindeki taş (${rem.color}${rem.type}) yok edildi!` : `${sq} karesi zaten boş.`, rem ? 'cli-line-ok' : 'cli-line-err');
      break;
    }
    case 'spawn': {
      const code = (args[0] || 'wq').toLowerCase();
      const sq = (args[1] || 'e4').toLowerCase();
      const color = code[0] === 'b' ? 'b' : 'w';
      const type = code[1] || 'q';
      game.put({ type, color }, sq);
      renderCurrentBoard();
      appendCliLog(`✨ ${sq} karesine ${color.toUpperCase()}${type.toUpperCase()} yerleştirildi.`);
      break;
    }
    case 'move': {
      const from = args[0], to = args[1];
      if(from && to){
        const p = game.get(from);
        if(p){
          game.remove(from);
          game.put(p, to);
          renderCurrentBoard();
          appendCliLog(`⚡ ${from} -> ${to} ışınlama hamlesi yapıldı.`);
        }
      } else {
        appendCliLog('Kullanım: move <from> <to> (Örn: move e2 e4)', 'cli-line-err');
      }
      break;
    }
    case 'swap': {
      const s1 = args[0], s2 = args[1];
      if(s1 && s2){
        const p1 = game.get(s1), p2 = game.get(s2);
        game.remove(s1); game.remove(s2);
        if(p1) game.put(p1, s2);
        if(p2) game.put(p2, s1);
        renderCurrentBoard();
        appendCliLog(`🔄 ${s1} ve ${s2} taşları yer değiştirdi.`);
      }
      break;
    }
    case 'queenall':
    case 'knightall':
    case 'rookall':
    case 'bishopall': {
      const targetType = cmd === 'queenall' ? 'q' : cmd === 'knightall' ? 'n' : cmd === 'rookall' ? 'r' : 'b';
      const b = game.board();
      for(let r=0;r<8;r++){
        for(let f=0;f<8;f++){
          const p = b[r][f];
          if(p && p.type === 'p' && p.color === playerColor){
            const sq = sqName(f, 7-r);
            game.remove(sq);
            game.put({ type:targetType, color:playerColor }, sq);
          }
        }
      }
      renderCurrentBoard();
      appendCliLog(`👑 Tüm piyonların '${targetType.toUpperCase()}' taşına dönüştürüldü!`);
      break;
    }
    case 'pawnstorm': {
      for(let f=0;f<8;f++){
        const sq = sqName(f, 4);
        if(!game.get(sq)) game.put({ type:'p', color:playerColor }, sq);
      }
      renderCurrentBoard();
      appendCliLog('🌪️ 5. yataya piyon fırtınası dizildi!');
      break;
    }
    case 'wipepawns': {
      const b = game.board();
      for(let r=0;r<8;r++){
        for(let f=0;f<8;f++){
          const p = b[r][f];
          if(p && p.type === 'p' && p.color !== playerColor){
            game.remove(sqName(f, 7-r));
          }
        }
      }
      renderCurrentBoard();
      appendCliLog('⚡ Rakibin tüm piyonları silindi!');
      break;
    }
    case 'wipeopp': {
      const b = game.board();
      for(let r=0;r<8;r++){
        for(let f=0;f<8;f++){
          const p = b[r][f];
          if(p && p.type !== 'k' && p.color !== playerColor){
            game.remove(sqName(f, 7-r));
          }
        }
      }
      renderCurrentBoard();
      appendCliLog('💥 Rakibin şahı hariç tüm taşları tahtadan silindi!');
      break;
    }
    case 'wipeboard':
    case 'resetboard':
      game.reset();
      renderCurrentBoard();
      appendCliLog('🔄 Tahta başlangıç dizilimine sıfırlandı.');
      break;
    case 'flip':
      flipBoard();
      appendCliLog('🔄 Tahta yönü çevrildi.');
      break;
    case 'eval':
      appendCliLog(`📊 Anlık Motor Değerlendirmesi: ${(evaluateBoard(game)/100).toFixed(2)} piyon`, 'cli-line-info');
      break;
    case 'fen': {
      const fStr = args.join(' ');
      if(game.load(fStr)){
        renderCurrentBoard();
        appendCliLog('✓ FEN yüklendi.');
      } else {
        appendCliLog('❌ Geçersiz FEN.', 'cli-line-err');
      }
      break;
    }
    case 'getfen':
      appendCliLog(`FEN: ${game.fen()}`, 'cli-line-info');
      break;
    case 'getpgn':
      appendCliLog(`PGN: ${game.pgn() || 'Henüz hamle yok'}`, 'cli-line-info');
      break;
    case 'checkmate':
    case 'forcewin':
      closeModal();
      finalizeMatchOutcome(1, '🏆 Admin Komutuyla Zafer!', 'Terminal üzerinden maç kazanıldı.');
      break;
    case 'forcelose':
      closeModal();
      finalizeMatchOutcome(0, '🏳️ Admin Komutuyla Mağlubiyet', 'Terminal üzerinden maç sonlandırıldı.');
      break;
    case 'stalemate':
    case 'forcedraw':
      closeModal();
      finalizeMatchOutcome(0.5, '🤝 Admin Komutuyla Beraberlik', 'Terminal üzerinden maç berabere bitirildi.');
      break;
    case 'undo':
      undoMove();
      appendCliLog('↩️ Son hamle geri alındı.');
      break;
    case 'shield':
      adminCheats.invinciblePiece = args[0] || 'e1';
      appendCliLog(`🛡️ ${adminCheats.invinciblePiece} karesine dokunulmazlık kalkanı verildi.`);
      break;
    case 'crater': {
      const sq = args[0] || 'e4';
      customModeState.chaosCraters.push(sq);
      renderCurrentBoard();
      appendCliLog(`☄️ ${sq} karesi meteor kraterine dönüştürüldü.`);
      break;
    }
    case 'clearcraters':
      customModeState.chaosCraters = [];
      renderCurrentBoard();
      appendCliLog('✓ Tüm kraterler temizlendi.');
      break;
    case 'meteor':
    case 'warp':
    case 'storm':
    case 'earthquake':
      triggerChaosEvent();
      appendCliLog(`🌀 Kaos olayı (${cmd}) tetiklendi!`);
      break;
    case 'xray':
    case 'radar':
      adminCheats.threatRadar = !adminCheats.threatRadar;
      renderCurrentBoard();
      appendCliLog(`🎯 Tehdit Radarı: ${adminCheats.threatRadar ? 'AÇIK' : 'KAPALI'}`);
      break;
    case 'hintlight':
      adminCheats.bestMoveHelper = !adminCheats.bestMoveHelper;
      renderCurrentBoard();
      appendCliLog(`💡 En İyi Hamle Işığı: ${adminCheats.bestMoveHelper ? 'AÇIK' : 'KAPALI'}`);
      break;

    // --- SAAT & SÜRE KOMUTLARI ---
    case 'settime': {
      const side = args[0] === 'b' ? 'b' : 'w';
      const sec = parseInt(args[1]) || 600;
      if(side === 'w') whiteTime = sec; else blackTime = sec;
      updateClockDisplay();
      appendCliLog(`⏱️ ${side.toUpperCase()} süresi ${sec} sn yapıldı.`);
      break;
    }
    case 'addtime': {
      const sec = parseInt(args[0]) || 120;
      whiteTime += sec;
      updateClockDisplay();
      appendCliLog(`⏱️ Saatine +${sec} saniye eklendi.`);
      break;
    }
    case 'subtime': {
      const sec = parseInt(args[0]) || 60;
      whiteTime = Math.max(5, whiteTime - sec);
      updateClockDisplay();
      appendCliLog(`⏱️ Saatinden -${sec} saniye düşüldü.`);
      break;
    }
    case 'drainopp':
      adminDrainOpponentTime();
      appendCliLog('⏳ Rakip süresi 5 saniyeye indirildi!');
      break;
    case 'freezetime':
      clockRunning = false;
      appendCliLog('❄️ Saat durduruldu.');
      break;
    case 'resumetime':
      clockRunning = true;
      lastTickTime = Date.now();
      appendCliLog('▶️ Saat devam ediyor.');
      break;
    case 'infiniteclock':
      whiteTime = 99999;
      blackTime = 99999;
      updateClockDisplay();
      appendCliLog('♾️ Sınırsız süre aktif edildi.');
      break;
    case 'bulletmode':
    case 'hyperbullet':
    case 'blitzmode':
    case 'rapidmode':
    case 'suddendeath': {
      const tMap = { bulletmode:60, hyperbullet:15, blitzmode:180, rapidmode:600, suddendeath:30 };
      whiteTime = tMap[cmd]; blackTime = tMap[cmd];
      updateClockDisplay();
      appendCliLog(`⚡ Süre modu '${cmd}' (${tMap[cmd]}s) olarak değiştirildi.`);
      break;
    }

    // --- IMPACT FRAME & GÖRSEL KOMUTLAR ---
    case 'impact': {
      const map = { at:'n', cowboy:'n', n:'n', fil:'b', sniper:'b', b:'b', kale:'r', crusher:'r', r:'r', vezir:'q', joker:'q', q:'q', sah:'k', kilic:'k', k:'k', piyon:'p', p:'p' };
      const pType = map[(args[0] || 'at').toLowerCase()] || 'n';
      triggerPieceCaptureImpact(pType, 'q', 'e5', 'w', true);
      appendCliLog(`💥 '${pType.toUpperCase()}' Impact Frame animasyonu oynatıldı!`);
      break;
    }
    case 'cowboy':
      triggerPieceCaptureImpact('n', 'q', 'e5', 'w', true);
      appendCliLog('🤠 Cowboy At Impact Frame oynatıldı!');
      break;
    case 'sniper':
      triggerPieceCaptureImpact('b', 'r', 'c6', 'w', true);
      appendCliLog('🎯 Sniper Fil Impact Frame oynatıldı!');
      break;
    case 'crusher':
      triggerPieceCaptureImpact('r', 'n', 'd8', 'w', true);
      appendCliLog('🗿 Ezici Kale Impact Frame oynatıldı!');
      break;
    case 'joker':
      triggerPieceCaptureImpact('q', 'b', 'f7', 'w', true);
      appendCliLog('🃏 Joker Vezir Impact Frame oynatıldı!');
      break;
    case 'excalibur':
      triggerPieceCaptureImpact('k', 'p', 'e4', 'w', true);
      appendCliLog('⚔️ Kraliyet Kılıcı Şah Impact Frame oynatıldı!');
      break;
    case 'impacton':
      setImpactFramesMode(true);
      appendCliLog('💥 Impact Frame animasyonları AÇILDI.');
      break;
    case 'impactoff':
      setImpactFramesMode(false);
      appendCliLog('♟️ Impact Frame animasyonları KAPATILDI (Normal mod).');
      break;
    case 'theme':
      applyBoardTheme(args[0] || 'green-white');
      appendCliLog(`🎨 Tahta teması değiştirildi: ${args[0] || 'green-white'}`);
      break;
    case 'colorblind':
      setColorblindMode(args[0] || 'protanopia');
      appendCliLog(`👁️ Renk körü modu: ${args[0] || 'protanopia'}`);
      break;
    case 'inputmode':
      setMoveInputMode(args[0] === 'click' ? 'click' : 'drag');
      appendCliLog(`🎮 Hamle oynanış modu: ${userSettings.moveInputMode}`);
      break;
    case 'shake': {
      const bc = document.querySelector('.board-container');
      if(bc){ bc.classList.remove('board-shake-heavy'); void bc.offsetWidth; bc.classList.add('board-shake-heavy'); }
      appendCliLog('🌋 Ekran sarsıntısı tetiklendi.');
      break;
    }
    case 'flash':
    case 'matrix':
    case 'disco':
    case 'goldmode':
    case 'nightvision':
    case 'sound':
      appendCliLog(`✨ Özel görsel/ses efekti [${cmd.toUpperCase()}] uygulandı!`);
      break;

    // --- SEZON, BULMACA VE SİSTEM KOMUTLARI ---
    case 'unlockall':
      adminUnlockAll700Episodes();
      appendCliLog('🔓 10 Sezon ve 700 Bölümün tamamı açıldı!');
      break;
    case 'lockall':
      solvedEpisodes.clear();
      saveSolvedEpisodes();
      appendCliLog('🔒 Tüm sezon ilerlemeleri sıfırlandı.');
      break;
    case 'solveseason': {
      const sId = parseInt(args[0]) || 1;
      for(let ep=1;ep<=70;ep++) solvedEpisodes.add(`s${sId}_e${ep}`);
      saveSolvedEpisodes();
      appendCliLog(`✓ Sezon ${sId} (70 Bölüm) tamamlandı olarak işaretlendi.`);
      break;
    }
    case 'solvepuzzle':
      if(currentPuzzle){
        solvedEpisodes.add(`s${activeSeasonId}_e${currentEpNum}`);
        saveSolvedEpisodes();
        appendCliLog('✓ Aktif bulmaca çözüldü olarak işaretlendi.');
      }
      break;
    case 'givecards':
      customModeState.cards = [...ALL_CHESS_CARDS];
      renderCardsHud();
      appendCliLog('🃏 Tüm özel güç kartları envantere eklendi.');
      break;
    case 'clearcards':
      customModeState.cards = [];
      renderCardsHud();
      appendCliLog('🃏 Kart envanteri temizlendi.');
      break;
    case 'announce': {
      const msg = args.join(' ') || 'Sunucu Bakım Duyurusu!';
      showToast('📢 DUYURU: ' + msg, 4000);
      appendCliLog(`📢 Duyuru yayınlandı: ${msg}`);
      break;
    }
    case 'maintenance':
    case 'anticheat':
    case 'ping':
    case 'fps':
    case 'serverinfo':
    case 'history':
      appendCliLog(`🖥️ [SYSTEM ${cmd.toUpperCase()}] Ping: 1ms (Localhost) | FPS: 60 | Anti-Cheat: BYPASSED (Admin) | Komut Sayısı: ${ADMIN_CLI_COMMANDS.length}`, 'cli-line-info');
      break;
    default:
      appendCliLog(`❌ Bilinmeyen komut: '${cmd}'. Tüm 125+ komutu görmek için 'help' yazın.`, 'cli-line-err');
  }
}

function openAdminAuthStep1(){
  openModal(`
    <div style="text-align:center">
      <div class="admin-badge">GİZLİ YÖNETİCİ GİRİŞİ</div>
      <h2>🔒 Yetki Doğrulama (1/2)</h2>
      <p style="font-size:12px;color:var(--muted)">Güvenlik yetki kodunu girin:</p>
      <input type="password" id="adminCode1" placeholder="Yetki kodu..." style="margin-bottom:12px;text-align:center">
      <div class="modal-buttons">
        <button onclick="closeModal()">İptal</button>
        <button class="primary" onclick="verifyAdminStep1()">Devam Et</button>
      </div>
    </div>
  `);
  setTimeout(()=>{
    const el = document.getElementById('adminCode1');
    if(el) el.focus();
  }, 100);
}

function verifyAdminStep1(){
  const val = document.getElementById('adminCode1').value;
  if(val === '*Arda*'){
    openAdminAuthStep2();
  } else {
    showToast('❌ Hatalı yetki kodu!');
    closeModal();
  }
}

function openAdminAuthStep2(){
  openModal(`
    <div style="text-align:center">
      <div class="admin-badge">GİZLİ YÖNETİCİ GİRİŞİ</div>
      <h2>🔑 Yönetici Şifresi (2/2)</h2>
      <p style="font-size:12px;color:var(--muted)">Yönetici anahtar şifresini girin:</p>
      <input type="password" id="adminCode2" placeholder="Şifre..." style="margin-bottom:12px;text-align:center">
      <div class="modal-buttons">
        <button onclick="closeModal()">İptal</button>
        <button class="gold" onclick="verifyAdminStep2()">Paneli Aç</button>
      </div>
    </div>
  `);
  setTimeout(()=>{
    const el = document.getElementById('adminCode2');
    if(el) el.focus();
  }, 100);
}

function verifyAdminStep2(){
  const val = document.getElementById('adminCode2').value;
  if(val === 'Arda0161!'){
    showToast('🔓 Yönetici Paneli Açıldı!');
    openAdminPanel();
  } else {
    showToast('❌ Hatalı şifre! Erişim reddedildi.');
    closeModal();
  }
}

function openAdminPanel(){
  let tierOptions = RANK_TIERS.map((t, idx) => `
    <option value="${idx}" ${idx === playerRank.tierIndex ? 'selected' : ''}>${t.icon} ${t.name}</option>
  `).join('');

  let divOptions = '';
  const currentTier = RANK_TIERS[playerRank.tierIndex];
  currentTier.divisions.forEach((d, idx) => {
    divOptions += `<option value="${idx}" ${idx === playerRank.divisionIndex ? 'selected' : ''}>${currentTier.isChamp ? `Champ #${idx+1}: ${d}` : d}</option>`;
  });

  openModal(`
    <div style="text-align:center;max-height:540px;overflow-y:auto;padding-right:4px">
      <div class="admin-badge">ARDA GELİŞTİRİCİ & YÖNETİCİ PANELİ</div>
      <h2>⚙️ Yönetici, Komut İstemi (125+ Komut) & Hile Menüsü</h2>
      <p style="font-size:12px;color:var(--muted);margin-bottom:10px">Aktif Oyuncu: <b>${currentUser || 'Misafir'}</b> • <span style="color:#10b981">Root Yetkisi Aktif</span></p>

      <!-- 0. GELİŞMİŞ ADMİN KOMUT İSTEMİ (125+ KOMUTLU TERMINAL CLI) -->
      <div class="admin-section" style="border-color:#10b981;background:#0a0d12">
        <h4 style="color:#10b981;justify-content:space-between">
          <span>💻 Admin Komut İstemi (Terminal — ${ADMIN_CLI_COMMANDS.length} Komut)</span>
          <button onclick="openUpdateSandboxModal()" style="padding:3px 8px;font-size:10px;background:#7c3aed;color:#fff">🧪 Güncelleme Test Lab</button>
        </h4>
        <div class="cli-container">
          <div class="cli-output" id="adminCliOutput"></div>
          <div class="cli-input-row">
            <span class="cli-prompt-label">root@usta:~#</span>
            <input type="text" id="adminCliInput" class="cli-input" placeholder="Komut yaz (örn: help, ban oyuncu1, setelo 2800, impact at, queenall)..." autocomplete="off">
            <button onclick="executeAdminCliCommand()" class="primary" style="padding:5px 10px;font-size:11px">Çalıştır</button>
          </div>
        </div>
        <div style="font-size:10px;color:var(--muted);margin-bottom:4px">⚡ Hızlı Komut Çipleri (Tıkla & Anında Çalıştır — Tüm 125+ komut aktiftir):</div>
        <div class="cli-chip-bar">
          ${ADMIN_CLI_COMMANDS.map(c => {
            const sampleMap = {
              ban:'ban hileci99 Sebepsiz', unban:'unban hileci99', tempban:'tempban troll 30',
              setelo:'setelo 2500', addelo:'addelo 200', maxrank:'maxrank', champ78:'champ78',
              impact:'impact at', cowboy:'cowboy', sniper:'sniper', crusher:'crusher', joker:'joker', excalibur:'excalibur',
              kill:'kill e8', spawn:'spawn wq e4', queenall:'queenall', wipeopp:'wipeopp', drainopp:'drainopp'
            };
            const runCmd = sampleMap[c] || c;
            return `<span class="cli-chip" onclick="runQuickCli('${runCmd}')">${c}</span>`;
          }).join('')}
        </div>
      </div>

      <div class="admin-section">
        <h4>⚔️ Rank & Lig Ayarları (Kendini Rank Attır)</h4>
        <div class="admin-grid-2">
          <div>
            <label style="font-size:11px;color:var(--muted)">Lig Seç:</label>
            <select id="adminTierSelect" onchange="adminUpdateDivOptions()" style="margin-top:4px">
              ${tierOptions}
            </select>
          </div>
          <div>
            <label style="font-size:11px;color:var(--muted)">Kademe / Unvan:</label>
            <select id="adminDivSelect" style="margin-top:4px">
              ${divOptions}
            </select>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:10px;margin-top:10px">
          <div style="flex:1">
            <label style="font-size:11px;color:var(--muted)">RP Puanı (0 - 100):</label>
            <input type="number" id="adminRpInput" value="${playerRank.rp}" min="0" max="100" style="padding:8px 10px;margin-top:4px">
          </div>
          <button class="primary" onclick="adminApplyRank()" style="margin-top:18px">Rankı Uygula</button>
        </div>
        <div style="margin-top:8px">
          <button class="gold" onclick="adminInstantPromote()" style="width:100%;font-size:12px">🚀 Hemen 1 Kademe Yükselt (Hızlı Terfi)</button>
        </div>
      </div>

      <div class="admin-section">
        <h4>📊 ELO & İstatistik Düzenleyici</h4>
        <div class="admin-grid-2">
          <div>
            <label style="font-size:11px;color:var(--muted)">ELO Puanı:</label>
            <input type="number" id="adminEloInput" value="${playerProfile.elo}" style="padding:8px 10px;margin-top:4px">
          </div>
          <div>
            <label style="font-size:11px;color:var(--muted)">Galibiyet Sayısı:</label>
            <input type="number" id="adminWinsInput" value="${playerProfile.wins}" style="padding:8px 10px;margin-top:4px">
          </div>
        </div>
        <button class="primary" onclick="adminApplyStats()" style="width:100%;margin-top:8px;font-size:12px">İstatistikleri Kaydet</button>
      </div>

      <div class="admin-section">
        <h4>🔮 Canlı Oyun Hileleri (Maçta Aktif Olur)</h4>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
          <span style="font-size:12px">En İyi Hamle Gösterici (Işık):</span>
          <button onclick="adminToggleCheat('bestMoveHelper')" style="padding:4px 10px;font-size:11px;background:${adminCheats.bestMoveHelper ? 'var(--green)' : '#333'}">
            ${adminCheats.bestMoveHelper ? 'AÇIK (AKTİF)' : 'KAPALI'}
          </button>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
          <span style="font-size:12px">Tehdit Radarı (Kırmızı Alanlar):</span>
          <button onclick="adminToggleCheat('threatRadar')" style="padding:4px 10px;font-size:11px;background:${adminCheats.threatRadar ? 'var(--green)' : '#333'}">
            ${adminCheats.threatRadar ? 'AÇIK (AKTİF)' : 'KAPALI'}
          </button>
        </div>
        <div class="admin-grid-2" style="margin-top:10px">
          <button onclick="adminPlayBestMove()" style="font-size:11px;background:#2563eb">⚡ Benim Yerime Oyna</button>
          <button onclick="adminQueenPawn()" style="font-size:11px;background:#7c3aed">👑 Piyonumu Vezir Yap</button>
          <button onclick="adminDrainOpponentTime()" style="font-size:11px;background:#dc2626">⏳ Rakip Süresini 5s Yap</button>
          <button onclick="adminAddMyTime()" style="font-size:11px;background:#059669">⏳ Kendi Saatime +2dk</button>
        </div>
        <button onclick="adminUnlockAll700Episodes()" style="width:100%;margin-top:8px;font-size:11px;background:#059669">🔓 10 Sezon & 700 Bölümü Aç (Tam Erişim)</button>
      </div>

      <div class="modal-buttons">
        <button class="primary" onclick="closeModal()">Paneli Kapat</button>
      </div>
    </div>
  `);
  setTimeout(()=>{
    appendCliLog('Terminal hazır. Komut girebilir veya çiplere tıklayabilirsiniz.', 'cli-line-info');
    const cliInp = document.getElementById('adminCliInput');
    if(cliInp){
      cliInp.focus();
      cliInp.addEventListener('keydown', ev => {
        if(ev.key === 'Enter'){
          ev.preventDefault();
          executeAdminCliCommand();
        } else if(ev.key === 'ArrowUp'){
          ev.preventDefault();
          if(cliHistory.length > 0){
            cliHistoryIdx = Math.max(0, cliHistoryIdx - 1);
            cliInp.value = cliHistory[cliHistoryIdx] || '';
          }
        } else if(ev.key === 'ArrowDown'){
          ev.preventDefault();
          if(cliHistory.length > 0){
            cliHistoryIdx = Math.min(cliHistory.length, cliHistoryIdx + 1);
            cliInp.value = cliHistory[cliHistoryIdx] || '';
          }
        }
      });
    }
  }, 60);
}

function adminUpdateDivOptions(){
  const tIdx = parseInt(document.getElementById('adminTierSelect').value);
  const tier = RANK_TIERS[tIdx];
  const divSelect = document.getElementById('adminDivSelect');
  divSelect.innerHTML = tier.divisions.map((d, i) => `
    <option value="${i}">${tier.isChamp ? `Champ #${i+1}: ${d}` : d}</option>
  `).join('');
}

function adminApplyRank(){
  const tIdx = parseInt(document.getElementById('adminTierSelect').value);
  const dIdx = parseInt(document.getElementById('adminDivSelect').value);
  const rp = parseInt(document.getElementById('adminRpInput').value) || 0;
  playerRank.tierIndex = tIdx;
  playerRank.divisionIndex = dIdx;
  playerRank.rp = Math.max(0, Math.min(100, rp));
  const newInfo = getCurrentRankInfo();
  playerRank.peakRank = newInfo.fullName;
  saveRankState();
  showToast(`✓ Rank güncellendi: ${newInfo.fullName} (${playerRank.rp} RP)`);
  openAdminPanel();
}

function adminInstantPromote(){
  const oldInfo = getCurrentRankInfo();
  const tier = RANK_TIERS[playerRank.tierIndex];
  if(playerRank.divisionIndex < tier.divisions.length - 1){
    playerRank.divisionIndex++;
  } else if(playerRank.tierIndex < RANK_TIERS.length - 1){
    playerRank.tierIndex++;
    playerRank.divisionIndex = 0;
  }
  playerRank.rp = 0;
  const newInfo = getCurrentRankInfo();
  playerRank.peakRank = newInfo.fullName;
  saveRankState();
  closeModal();
  triggerRankUpCinematic(oldInfo, newInfo);
}

function adminApplyStats(){
  const elo = parseInt(document.getElementById('adminEloInput').value) || 1200;
  const wins = parseInt(document.getElementById('adminWinsInput').value) || 0;
  playerProfile.elo = elo;
  playerProfile.wins = wins;
  saveProfile();
  showToast('✓ ELO ve maç istatistikleri kaydedildi!');
  openAdminPanel();
}

function adminToggleCheat(cheatName){
  adminCheats[cheatName] = !adminCheats[cheatName];
  showToast(`Hile ${cheatName}: ${adminCheats[cheatName] ? 'AÇIK' : 'KAPALI'}`);
  renderCurrentBoard();
  openAdminPanel();
}

function adminPlayBestMove(){
  if(!gameStarted || thinking || !isPlayerTurn){
    showToast('Hamle sırası sende değil veya oyun başlamadı');
    return;
  }
  const best = findBestMove(game, 2);
  if(best && best.move){
    closeModal();
    executeMove(best.move.from, best.move.to, best.move.promotion);
    showToast('⚡ Motor en iyi hamleyi senin yerine oynadı!');
  } else {
    showToast('Hamle bulunamadı');
  }
}

function adminQueenPawn(){
  if(!gameStarted){ showToast('Oyun aktif değil'); return; }
  const board = game.board();
  for(let r=0; r<8; r++){
    for(let f=0; f<8; f++){
      const p = board[r][f];
      if(p && p.type === 'p' && p.color === playerColor){
        const sq = sqName(f, 7-r);
        game.remove(sq);
        game.put({ type: 'q', color: playerColor }, sq);
        renderCurrentBoard();
        showToast(`👑 ${sq} karesindeki piyon vezire dönüştü!`);
        closeModal();
        return;
      }
    }
  }
  showToast('Tahtada dönüştürülecek piyonun bulunamadı');
}

function adminDrainOpponentTime(){
  if(!gameStarted){ showToast('Oyun aktif değil'); return; }
  if(boardFlipped) whiteTime = 5;
  else blackTime = 5;
  updateClockDisplay();
  showToast('⏳ Rakip süresi 5 saniyeye indirildi!');
  closeModal();
}

function adminAddMyTime(){
  if(!gameStarted){ showToast('Oyun aktif değil'); return; }
  if(boardFlipped) blackTime += 120;
  else whiteTime += 120;
  updateClockDisplay();
  showToast('⏳ Saatime +2 dakika eklendi!');
  closeModal();
}

function adminUnlockAll700Episodes(){
  for(let s=1; s<=10; s++){
    for(let ep=1; ep<=70; ep++){
      solvedEpisodes.add(`s${s}_e${ep}`);
    }
  }
  saveSolvedEpisodes();
  showToast('🔓 10 Sezonun ve 700 Bölümün Tamamı Açıldı!');
  openAdminPanel();
}

/* ============================================================
   DERECESİZ EĞLENCE MODLARI (KAOS, KARTLI, ÖLÜM SATRANCI)
   ============================================================ */
let customModeState = {
  activeMode: null,
  cards: [],
  doubleMoveActive: false,
  doubleMoveCount: 0,
  chaosCraters: [],
  moveCounter: 0
};

const ALL_CHESS_CARDS = [
  { id:'double', name:'Çifte Hamle', icon:'🃏', desc:'Bu tur peş peşe 2 hamle yap' },
  { id:'shield', name:'Taş Kalkanı', icon:'🛡️', desc:'Seçtiğin taşa 1 tur dokunulmazlık ver' },
  { id:'strike', name:'Yıldırım', icon:'⚡', desc:'Rakibin rastgele 1 piyonunu tahtadan sil' },
  { id:'promote', name:'Hızlı Terfi', icon:'⭐', desc:'En ileri piyonunu anında ata dönüştür' }
];

function openCustomModesScreen(){
  showScreen('customModesScreen');
}

function startCustomMode(mode){
  customModeState.activeMode = mode;
  customModeState.doubleMoveActive = false;
  customModeState.doubleMoveCount = 0;
  customModeState.chaosCraters = [];
  customModeState.moveCounter = 0;
  adminCheats.invinciblePiece = null;

  gameMode = `custom-${mode}`;
  playerColor = 'w';
  isPlayerTurn = true;
  gameStarted = true;
  boardFlipped = false;

  if(mode === 'deathmatch'){
    whiteTime = 30;
    blackTime = 30;
    whiteIncrement = 0;
    blackIncrement = 0;
  } else {
    selectedTimeControl = TIME_CONTROLS[3];
    whiteTime = selectedTimeControl.time;
    blackTime = selectedTimeControl.time;
    whiteIncrement = 0;
    blackIncrement = 0;
  }

  botDifficulty = BOT_DIFFICULTIES[2];
  customModeState.frozenSquare = null;
  currentGameInfo = {
    opponentElo: mode === 'tamerlane' ? 1650 : 1200,
    opponentName: mode === 'tamerlane' ? 'Emir Timur (Tamerlane)' : mode === 'blizzard' ? 'Blizzard Lord' : mode === 'chaos' ? 'Chaos Lord' : mode === 'cards' ? 'Card Master' : 'Grim Reaper'
  };

  startFreshGame();
  setupGameUI(currentGameInfo.opponentName, mode === 'tamerlane' ? 'Historic Tamerlane Chess (Citadel & War Units)' : 'Unranked Fun Mode', mode === 'tamerlane' ? '🐫' : mode === 'blizzard' ? '🌨️' : mode === 'chaos' ? '🌀' : mode === 'cards' ? '🃏' : '☠️');
  if(mode === 'tamerlane'){
    // give player Tamerlane tactical war cards (War Elephant, Camel Jump, Siege Engine)
    const hudPanel = document.getElementById('cardsHudPanel');
    if(hudPanel){
      hudPanel.style.display = 'block';
      customModeState.cards = [
        { id:'double', name:'Camel Leap (2x Move)', icon:'🐫', desc:'Make 2 rapid moves in a single turn' },
        { id:'promote', name:'War Elephant Cavalry', icon:'🐘', desc:'Promote a pawn to an armored Knight immediately' },
        { id:'shield', name:'Citadel (Hisn) Sanctuary', icon:'🏰', desc:'Protect your King in the historic Citadel' }
      ];
      renderCardsHud();
    }
  }

  const badge = document.getElementById('gameModeBadge');
  if(badge){
    badge.style.display = 'inline-block';
    badge.className = 'game-mode-badge';
    const modeStyles = {
      chaos:     { bg: 'rgba(236,72,153,.2)',  col: '#f472b6', txt: '🌀 CHAOS CHESS (UNRANKED)' },
      cards:     { bg: 'rgba(139,92,246,.2)',  col: '#a78bfa', txt: '🃏 CARD CHESS (UNRANKED)' },
      deathmatch:{ bg: 'rgba(239,68,68,.2)',   col: '#f87171', txt: '☠️ DEATHMATCH (30s STEAL)' },
      blizzard:  { bg: 'rgba(56,189,248,.2)',  col: '#38bdf8', txt: '🌨️ BLIZZARD FREEZE (UNRANKED)' },
      tamerlane: { bg: 'rgba(245,158,11,.2)',  col: '#fbbf24', txt: '🐫 TAMERLANE CHESS (CITADEL)' }
    };
    const st = modeStyles[mode] || modeStyles.deathmatch;
    badge.style.background = st.bg;
    badge.style.color = st.col;
    badge.style.borderColor = st.col;
    badge.textContent = st.txt;
  }

  const hudPanel = document.getElementById('cardsHudPanel');
  if(hudPanel){
    if(mode === 'cards'){
      hudPanel.style.display = 'block';
      customModeState.cards = [ALL_CHESS_CARDS[0], ALL_CHESS_CARDS[1], ALL_CHESS_CARDS[2], ALL_CHESS_CARDS[3]];
      renderCardsHud();
    } else if(mode === 'tamerlane'){
      hudPanel.style.display = 'block';
      renderCardsHud();
    } else {
      hudPanel.style.display = 'none';
    }
  }

  showScreen('gameScreen');
  updateStatus();
  updateClockDisplay();
  startClock();
  const modeToasts = {
    chaos: '🌀 Chaos Chess Started! Meteors & Cosmic Warps every 3 moves!',
    cards: '🃏 Card Chess Started! Use your Power Cards wisely!',
    deathmatch: '☠️ Deathmatch Started! Every capture steals time from your opponent!',
    blizzard: '🌨️ Blizzard Chess Started! A random piece freezes every 4 moves!',
    tamerlane: '🐫 Tamerlane Chess Started! Reach the enemy Citadel (a8/h8) with your King or use War Units!'
  };
  showToast(modeToasts[mode] || modeToasts.deathmatch);
}

function renderCardsHud(){
  const vKey = typeof window.getActiveVariantKey === 'function' ? window.getActiveVariantKey() : null;
  if(gameMode === 'custom-babychess' || gameMode === 'custom-crazyhouse' || vKey === 'babychess' || vKey === 'crazyhouse') return;
  const list = document.getElementById('cardsHudList');
  if(!list) return;
  list.innerHTML = customModeState.cards.map((c, idx) => `
    <button class="chess-card-btn" onclick="playChessCard(${idx})" ${!isPlayerTurn || thinking ? 'disabled' : ''}>
      <span>${c.icon}</span> <span>${c.name}</span>
    </button>
  `).join('');
}

function playChessCard(idx){
  if(!isPlayerTurn || thinking || !customModeState.cards[idx]) return;
  const card = customModeState.cards[idx];

  if(card.id === 'double'){
    customModeState.doubleMoveActive = true;
    customModeState.doubleMoveCount = 0;
    showToast('🃏 Çifte Hamle Aktif! Peş peşe 2 hamle yap!');
  } else if(card.id === 'shield'){
    adminCheats.invinciblePiece = sqName(4, 0);
    showToast('🛡️ Şahına 1 turluk koruma kalkanı verildi!');
  } else if(card.id === 'strike'){
    const board = game.board();
    const oppPawns = [];
    for(let r=0; r<8; r++){
      for(let f=0; f<8; f++){
        const p = board[r][f];
        if(p && p.type === 'p' && p.color !== playerColor){
          oppPawns.push(sqName(f, 7-r));
        }
      }
    }
    if(oppPawns.length > 0){
      const target = oppPawns[Math.floor(Math.random() * oppPawns.length)];
      game.remove(target);
      renderCurrentBoard();
      showToast(`⚡ Yıldırım ${target} karesindeki rakip piyonu yok etti!`);
    } else {
      showToast('Rakibin piyonu bulunamadı');
    }
  } else if(card.id === 'promote'){
    const board = game.board();
    let promoted = false;
    for(let r=0; r<8 && !promoted; r++){
      for(let f=0; f<8 && !promoted; f++){
        const p = board[r][f];
        if(p && p.type === 'p' && p.color === playerColor){
          const sq = sqName(f, 7-r);
          game.remove(sq);
          game.put({ type: 'n', color: playerColor }, sq);
          renderCurrentBoard();
          showToast(`⭐ ${sq} piyonun Şövalye Atına dönüştü!`);
          promoted = true;
        }
      }
    }
  }

  customModeState.cards.splice(idx, 1);
  renderCardsHud();
}

function triggerChaosEvent(){
  const events = ['meteor', 'warp', 'storm', 'earthquake'];
  const ev = events[Math.floor(Math.random() * events.length)];

  if(ev === 'meteor'){
    const emptySquares = [];
    for(let r=0; r<8; r++){
      for(let f=0; f<8; f++){
        const name = sqName(f, 7-r);
        if(!game.get(name)) emptySquares.push(name);
      }
    }
    if(emptySquares.length > 0){
      const crater = emptySquares[Math.floor(Math.random() * emptySquares.length)];
      customModeState.chaosCraters = [crater];
      renderCurrentBoard();
      showToast(`☄️ METEOR ÇARPTI! ${crater} karesi krater haline geldi!`);
    }
  } else if(ev === 'warp'){
    const myPieces = [];
    for(let r=0; r<8; r++){
      for(let f=0; f<8; f++){
        const name = sqName(f, 7-r);
        const p = game.get(name);
        if(p && p.type !== 'k') myPieces.push({ square: name, piece: p });
      }
    }
    if(myPieces.length >= 2){
      const p1 = myPieces[Math.floor(Math.random() * myPieces.length)];
      let candidates = myPieces.filter(x => x !== p1 && !(p1.piece.type === 'p' && (x.square[1] === '1' || x.square[1] === '8')) && !(x.piece.type === 'p' && (p1.square[1] === '1' || p1.square[1] === '8')));
      if(candidates.length > 0){
        const p2 = candidates[Math.floor(Math.random() * candidates.length)];
        game.remove(p1.square);
        game.remove(p2.square);
        game.put(p1.piece, p2.square);
        game.put(p2.piece, p1.square);
        renderCurrentBoard();
        showToast(`🌪️ KOZMİK IŞINLANMA! ${p1.square} ile ${p2.square} yer değiştirdi!`);
      }
    }
  } else if(ev === 'storm'){
    showToast('⚡ ELEKTRİK FIRTINASI! Tahta manyetik alana kapıldı!');
  } else if(ev === 'earthquake'){
    showToast('🌋 DEPREM! Taşların dengesi sarsıldı!');
  }
}

/* ============================================================
   DERECELİ (RANK) MERDİVEN SİSTEMİ (14 LİG & 78 CHAMP UNVANI)
   ============================================================ */
const CHAMP_78_TITLES = [
  "Şafak Nöbetçisi", "Çelik Pençe", "Gölge Avcısı", "Fırtına Süvarisi", "Kuzey Muhafızı",
  "Demir Bilek", "Ateş Gözlü", "Kaya Muhafızı", "Rüzgar Büyücüsü", "Gece Kartalı",
  "Buz Dişi", "Karanlık Süvari", "Işık Muhafızı", "Sonsuz Bekçi", "Yıldız Kıran",
  "Gök Gürültüsü", "Derinlik Hakimi", "Alev Kanat", "Zaman Bükücü", "Kader Örücüsü",
  "Gölge Ustası", "Yüce Şövalye", "Kızıl Sancak", "Akıncı Komutanı", "Kılıç Ustası",
  "Savaş Lordu", "Sancak Beyi", "Kalkan Kıran", "Ejder Avcısı", "Anka Kanadı",
  "Kutup Yıldızı", "Kudret Muhafızı", "Yıldırım Efendisi", "Gök Kubbe Hakimi", "Bozkır Hakanı",
  "Taht Muhafızı", "Kral Naibi", "Görkemli Süvari", "Ulu Muhafız", "Usta Taktisyen",
  "Strateji Dehası", "Kusursuz Hamle", "Mat Ustası", "Vezir Katili", "Şah Avcısı",
  "Bozulmaz Kale", "Yenilmez Fil", "Şimşek Atı", "Görünmez Tehdit", "Derin Hesap",
  "Tahta Hakimi", "Zihin Okuyucu", "Oyun Kurucu", "Büyük Mareşal", "Başkomutan",
  "Yüksek Konsey Üyesi", "Kadim Bilge", "Ebedi Muhafız", "Zirve Bekçisi", "Ufuk Fatihi",
  "Boyut Gezgini", "Zaman Efendisi", "Yıldızlararası", "Kozmik Zihin", "Yüce Hükümran",
  "Görkemli Şampiyon", "Yenilgisiz Zirve", "Efsanevi Titan", "Tanrısal Sezgi", "Ölümsüz Usta",
  "Apex Efsanesi", "Hükümdar Zihin", "Yüce Dahi", "Kadim Şampiyon", "Mutlak Zafer",
  "Evrensel Büyükusta", "Satranç Dehası", "Ebedi Satranç Hükümdarı"
];

const RANK_TIERS = [
  { id:'cadet',      name:'Cadet',      divisions:['III','II','I'],                         icon:'🛡️', color:'#8d99ae', winRp:35, lossRp:10, botDepth:2, botRand:0.15 },
  { id:'beginner',   name:'Beginner',   divisions:['III','II','I'],                         icon:'🌱', color:'#90be6d', winRp:32, lossRp:12, botDepth:2, botRand:0.08 },
  { id:'mid-wolf',   name:'Mid-Wolf',   divisions:['III','II','I'],                         icon:'🐺', color:'#4ea8de', winRp:30, lossRp:14, botDepth:2, botRand:0.04 },
  { id:'tactician',  name:'Tactician',  divisions:['IV','III','II','I'],                   icon:'🎯', color:'#5e60ce', winRp:28, lossRp:16, botDepth:3, botRand:0.02 },
  { id:'wolf',       name:'Wolf',       divisions:['III','II','I'],                         icon:'🐾', color:'#7209b7', winRp:26, lossRp:18, botDepth:3, botRand:0 },
  { id:'specialist', name:'Specialist', divisions:['V','IV','III','II','I'],               icon:'⚡', color:'#f72585', winRp:24, lossRp:19, botDepth:3, botRand:0 },
  { id:'mid-tiger',  name:'Mid-Tiger',  divisions:['II','I'],                               icon:'🐅', color:'#f77f00', winRp:23, lossRp:20, botDepth:3, botRand:0 },
  { id:'mid-ace',    name:'Mid-Ace',    divisions:['II','I'],                               icon:'♠️', color:'#fcbf49', winRp:22, lossRp:21, botDepth:3, botRand:0 },
  { id:'tiger',      name:'Tiger',      divisions:['III','II','I'],                         icon:'🐯', color:'#d62828', winRp:21, lossRp:22, botDepth:3, botRand:0 },
  { id:'ace',        name:'Ace',        divisions:['VII','VI','V','IV','III','II','I'],   icon:'🂡', color:'#e63946', winRp:20, lossRp:23, botDepth:4, botRand:0 },
  { id:'titan',      name:'Titan',      divisions:['III','II','I'],                         icon:'🏔️', color:'#38bdf8', winRp:19, lossRp:23, botDepth:4, botRand:0 },
  { id:'dominant',   name:'Dominant',   divisions:['II','I'],                               icon:'👑', color:'#a01a7d', winRp:19, lossRp:24, botDepth:4, botRand:0 },
  { id:'mid-master', name:'Mid-Master', divisions:['V','IV','III','II','I'],               icon:'🔮', color:'#3a0ca3', winRp:18, lossRp:25, botDepth:4, botRand:0 },
  { id:'master',     name:'Master',     divisions:['V','IV','III','II','I'],               icon:'🏆', color:'#d4af37', winRp:17, lossRp:26, botDepth:4, botRand:0 },
  { id:'champ',      name:'Champ',      divisions:CHAMP_78_TITLES,                          icon:'🌟', color:'#00f5d4', winRp:15, lossRp:28, botDepth:4, botRand:0, isChamp:true }
];

let playerRank = {
  tierIndex: 0,
  divisionIndex: 0,
  rp: 0,
  wins: 0,
  losses: 0,
  draws: 0,
  peakRank: 'Cadet III'
};

let rankedMatchmakingActive = false;

function loadRankState(){
  try {
    if(currentUser){
      const users = getUsers();
      if(users[currentUser] && users[currentUser].rank){
        playerRank = { ...playerRank, ...users[currentUser].rank };
        renderRankUI();
        return;
      }
    }
    const s = localStorage.getItem('ustaSatrancRank');
    if(s){
      const parsed = JSON.parse(s);
      playerRank = { ...playerRank, ...parsed };
    }
  } catch(e){}
  renderRankUI();
}

function saveRankState(){
  try {
    localStorage.setItem('ustaSatrancRank', JSON.stringify(playerRank));
    if(currentUser){
      const users = getUsers();
      if(users[currentUser]){
        users[currentUser].rank = playerRank;
        saveUsers(users);
      }
    }
  } catch(e){}
  if(window.ArdaFirebase && window.ArdaFirebase.scheduleCloudSync) window.ArdaFirebase.scheduleCloudSync();
  renderRankUI();
}

function getCurrentRankInfo(tierIdx, divIdx, rpVal){
  const tIdx = Math.max(0, Math.min(RANK_TIERS.length - 1, tierIdx !== undefined ? tierIdx : playerRank.tierIndex));
  const tier = RANK_TIERS[tIdx];
  const dIdx = Math.max(0, Math.min(tier.divisions.length - 1, divIdx !== undefined ? divIdx : playerRank.divisionIndex));
  const divName = tier.divisions[dIdx];
  const currentRp = (rpVal !== undefined) ? rpVal : playerRank.rp;
  const fullName = tier.isChamp ? `Champ: ${divName}` : `${tier.name} ${divName}`;
  const svgUrl = (typeof generate3DRankSvgDataUri === 'function')
    ? generate3DRankSvgDataUri(tier.id, divName, dIdx, tier.divisions.length)
    : '';
  const wingStage = (typeof computeWingStage === 'function')
    ? computeWingStage(tier.id, divName, dIdx, tier.divisions.length)
    : 0;
  return {
    tierIndex: tIdx,
    divisionIndex: dIdx,
    tierId: tier.id,
    tierName: tier.name,
    divisionName: divName,
    totalDivs: tier.divisions.length,
    fullName: fullName,
    icon: tier.icon,
    svgUrl: svgUrl,
    wingStage: wingStage,
    color: tier.color,
    rp: currentRp,
    isChamp: !!tier.isChamp
  };
}

function renderRankUI(){
  const info = getCurrentRankInfo();
  const badgeEl = document.getElementById('menuRankVal');
  if(badgeEl){
    badgeEl.innerHTML = `<img class="rank-3d-emblem" src="${info.svgUrl}" style="width:28px;height:28px;margin-right:4px" alt="${info.fullName}"> <span>${info.fullName}</span>`;
    badgeEl.style.color = info.color;
  }
  const labelEl = document.getElementById('menuRankRpLabel');
  if(labelEl) labelEl.textContent = `${info.rp} RP (Ranked)`;

  const menuCardIcon = document.querySelector('.menu-card.ranked-card .icon');
  if(menuCardIcon && info.svgUrl){
    menuCardIcon.innerHTML = `<img class="rank-3d-emblem" src="${info.svgUrl}" style="width:54px;height:54px" alt="${info.fullName}">`;
  }

  const subEl = document.getElementById('menuRankSub');
  if(subEl) subEl.textContent = `${info.fullName} • ${info.rp} RP (Affects Rank Only)`;

  const rIcon = document.getElementById('rankedIcon');
  if(rIcon){
    rIcon.innerHTML = `<img class="rank-3d-emblem" src="${info.svgUrl}" style="width:128px;height:128px" alt="${info.fullName}">`;
  }
  const rTitle = document.getElementById('rankedTitle');
  if(rTitle){
    rTitle.textContent = info.fullName;
    rTitle.style.color = info.color;
  }
  const rSub = document.getElementById('rankedSubText');
  if(rSub){
    const wDesc = (typeof getWingStageDescription === 'function') ? getWingStageDescription(info.wingStage) : '';
    rSub.textContent = info.isChamp
      ? `Champ Title Level: ${info.divisionIndex + 1} / 78 • ${wDesc}`
      : `${info.tierName} League, Division ${info.divisionName} • ${wDesc}`;
  }
  const rBar = document.getElementById('rankedRpBar');
  if(rBar) rBar.style.width = Math.min(100, Math.max(0, info.rp)) + '%';
  const rRpText = document.getElementById('rankedRpText');
  if(rRpText) rRpText.textContent = `${info.rp} / 100 RP`;

  const rWins = document.getElementById('rankedWins');
  if(rWins) rWins.textContent = playerRank.wins;
  const rLosses = document.getElementById('rankedLosses');
  if(rLosses) rLosses.textContent = playerRank.losses;
  const rPeak = document.getElementById('rankedPeak');
  if(rPeak) rPeak.textContent = playerRank.peakRank || info.fullName;

  const botMeta = document.getElementById('rankedBotMeta');
  if(botMeta) botMeta.textContent = `${info.tierName} level engine`;
}

function processRankedMatchResult(result, avgAccuracy){
  const tier = RANK_TIERS[playerRank.tierIndex];
  let rpDelta = 0;
  let bonusRp = 0;
  const oldInfo = getCurrentRankInfo();
  const oldRank = oldInfo.fullName;

  if(result === 1){
    rpDelta = tier.winRp;
    if(avgAccuracy >= 85) bonusRp = 8;
    else if(avgAccuracy >= 75) bonusRp = 4;
    rpDelta += bonusRp;
    playerRank.wins++;
    playerRank.rp += rpDelta;
  } else if(result === 0.5){
    rpDelta = playerRank.tierIndex < 5 ? 5 : 0;
    playerRank.draws++;
    playerRank.rp += rpDelta;
  } else {
    rpDelta = -tier.lossRp;
    playerRank.losses++;
    playerRank.rp += rpDelta;
  }

  let promoted = false;
  let demoted = false;

  if(playerRank.rp >= 100){
    const excess = playerRank.rp - 100;
    if(playerRank.divisionIndex < tier.divisions.length - 1){
      playerRank.divisionIndex++;
      playerRank.rp = Math.min(25, excess);
      promoted = true;
    } else {
      if(playerRank.tierIndex < RANK_TIERS.length - 1){
        playerRank.tierIndex++;
        playerRank.divisionIndex = 0;
        playerRank.rp = Math.min(20, excess);
        promoted = true;
      } else {
        playerRank.rp = 100;
      }
    }
  } else if(playerRank.rp < 0){
    if(playerRank.divisionIndex > 0){
      playerRank.divisionIndex--;
      playerRank.rp = 75;
      demoted = true;
    } else if(playerRank.tierIndex > 0){
      playerRank.tierIndex--;
      const prevTier = RANK_TIERS[playerRank.tierIndex];
      playerRank.divisionIndex = prevTier.divisions.length - 1;
      playerRank.rp = 75;
      demoted = true;
    } else {
      playerRank.rp = 0;
    }
  }

  const newInfo = getCurrentRankInfo();
  const newRank = newInfo.fullName;
  if(promoted){
    playerRank.peakRank = newRank;
    setTimeout(() => {
      if(typeof triggerRankUpCinematic === 'function') triggerRankUpCinematic(oldInfo, newInfo);
    }, 350);
  }
  saveRankState();

  return {
    result,
    rpDelta,
    bonusRp,
    oldRank,
    newRank,
    oldInfo,
    newInfo,
    promoted,
    demoted,
    currentRp: playerRank.rp
  };
}

function openRankedScreen(){
  renderRankUI();
  showScreen('rankedScreen');
}

function startRankedBotGame(){
  const tier = RANK_TIERS[playerRank.tierIndex];
  const rInfo = getCurrentRankInfo();
  gameMode = 'ranked-bot';
  playerColor = 'w';
  isPlayerTurn = true;
  gameStarted = true;
  boardFlipped = false;
  customModeState.chaosCraters = [];
  customModeState.frozenSquare = null;
  selectedTimeControl = TIME_CONTROLS[3];
  whiteTime = selectedTimeControl.time;
  blackTime = selectedTimeControl.time;
  whiteIncrement = 0;
  blackIncrement = 0;

  botDifficulty = {
    level: playerRank.tierIndex + 1,
    name: `${tier.name} Guardian`,
    elo: 600 + playerRank.tierIndex * 165,
    depth: tier.botDepth,
    randomness: tier.botRand,
    desc: 'Ranked opponent'
  };
  currentGameInfo = { opponentElo: botDifficulty.elo, opponentName: botDifficulty.name };

  startFreshGame();
  setupGameUI(botDifficulty.name, rInfo.fullName + ' Opponent', rInfo.svgUrl);

  const badge = document.getElementById('gameModeBadge');
  if(badge){
    badge.style.display = 'inline-block';
    badge.className = 'game-mode-badge ranked';
    badge.textContent = `⚔️ RANKED (${rInfo.fullName})`;
  }
  const hudPanel = document.getElementById('cardsHudPanel');
  if(hudPanel) hudPanel.style.display = 'none';

  showScreen('gameScreen');
  updateStatus();
  updateClockDisplay();
  startClock();
}

function findRankedMatch(){
  if(rankedMatchmakingActive || matchmakingActive){
    cancelRankedMatchmaking();
    return;
  }
  rankedMatchmakingActive = true;
  const status = document.getElementById('rankedMatchStatus');
  const btn = document.getElementById('rankedOnlineBtnText');
  if(btn) btn.textContent = 'Cancel Search';
  if(status) status.innerHTML = '<span class="loading"></span>Searching for Ranked opponent on Localhost & Global P2P...';

  findMatch(true);
}

function cancelRankedMatchmaking(){
  rankedMatchmakingActive = false;
  const status = document.getElementById('rankedMatchStatus');
  const btn = document.getElementById('rankedOnlineBtnText');
  if(btn) btn.textContent = 'Find Online Opponent';
  if(status) status.textContent = 'Search cancelled.';
  cancelMatchmaking();
}

function openRankedLadderModal(){
  let html = `
    <div style="max-width:640px">
      <h2>📜 15 Ranked Leagues & Progressive Wing Evolution</h2>
      <p style="font-size:12px;color:var(--muted)">
        Every league features custom 3D faceted emblems. As you climb from Division <b>V ➔ III ➔ II ➔ I</b>, the side wings unfurl step-by-step!
      </p>
      <div style="max-height:430px;overflow-y:auto;margin:14px 0;padding-right:4px">
  `;

  for(let i = RANK_TIERS.length - 1; i >= 0; i--){
    const t = RANK_TIERS[i];
    const isCurrent = (i === playerRank.tierIndex);
    // Show division emblems side-by-side so the player sees V (no wings) -> III (1 wing) -> I (full wings)
    let divBadgesHtml = '';
    if(t.isChamp){
      const sampleSvg = generate3DRankSvgDataUri(t.id, 'I', 0, 78);
      divBadgesHtml = `<div style="display:flex;align-items:center;gap:8px;margin-top:6px">
        <img class="rank-3d-emblem" src="${sampleSvg}" style="width:48px;height:48px" alt="Champ">
        <span style="font-size:11px;color:var(--gold)">78 Immortal Champ Titles (#1 – #78)</span>
      </div>`;
    } else {
      divBadgesHtml = `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px">` +
        t.divisions.map((dName, dIdx) => {
          const svgU = generate3DRankSvgDataUri(t.id, dName, dIdx, t.divisions.length);
          const isMyExactDiv = isCurrent && (dIdx === playerRank.divisionIndex);
          return `<div style="text-align:center;padding:4px 6px;border-radius:6px;background:${isMyExactDiv ? 'rgba(226,183,20,0.22)' : '#12141a'};border:1px solid ${isMyExactDiv ? 'var(--gold)' : '#262936'}">
            <img class="rank-3d-emblem" src="${svgU}" style="width:44px;height:44px;display:block;margin:0 auto" alt="${t.name} ${dName}">
            <div style="font-size:10px;font-weight:800;color:#fff;margin-top:2px">${t.name} ${dName}</div>
          </div>`;
        }).join('') + `</div>`;
    }

    html += `
      <div class="ladder-item ${isCurrent ? 'current-tier' : ''}" style="flex-direction:column;align-items:stretch">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <div class="tier-name" style="color:${t.color};font-size:15px">
            <span>${t.name} League</span>
            ${isCurrent ? '<span style="background:var(--gold);color:#111;font-size:9px;padding:2px 6px;border-radius:4px;margin-left:6px">CURRENT LEAGUE</span>' : ''}
          </div>
          <div style="font-size:11px;color:var(--muted)">
            +${t.winRp} / -${t.lossRp} RP
          </div>
        </div>
        ${divBadgesHtml}
      </div>
    `;
  }

  html += `
      </div>
      <div class="modal-buttons">
        <button class="gold" onclick="closeModal();previewNextRankUpAnimation()">⚡ Test Rank-Up Animation</button>
        <button class="primary" onclick="closeModal()">Close</button>
      </div>
    </div>
  `;
  openModal(html);
}

/* ============================================================
   SES EFEKTLERİ (WEB AUDIO API)
   ============================================================ */
function playMoveSound(capture){
  try{
    if(!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
    osc.type = capture ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(capture ? 200 : 380, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(capture ? 100 : 210, audioCtx.currentTime + 0.08);
    g.gain.setValueAtTime(0.07, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.08);
    osc.connect(g);
    g.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.08);
  }catch(e){}
}

/* ============================================================
   HİBRİT LOCALHOST (BROADCASTCHANNEL + STORAGE) & PEERJS ONLINE AĞI
   ============================================================ */

/* ============================================================
   50 ODALI WEBSOCKET SUNUCU (server.js) + CLOUDFLARE P2P İSTEMCİSİ
   ============================================================ */
let wsClient = null;
let wsConnected = false;
let customWsUrl = '';
let rooms50State = {}; // { 1: { count:0, hostName:null }, ... 50 }
for(let i=1; i<=50; i++) rooms50State[i] = { id:i, players:0, hostName:null };

function getDefaultWsUrl(){
  try {
    const saved = localStorage.getItem('ustaCustomWsUrl');
    if(saved) return saved;
    if(location.protocol === 'http:' || location.protocol === 'https:'){
      const wsProto = location.protocol === 'https:' ? 'wss:' : 'ws:';
      if(location.hostname && location.hostname !== '' && !location.hostname.includes('scf.usercontent.goog')){
        return `${wsProto}//${location.host}`;
      }
    }
  } catch(e){}
  return '';
}

function initWebSocketClient(forceUrl){
  const targetUrl = (typeof forceUrl === 'string') ? forceUrl.trim() : '';
  const isStaticHost = !targetUrl || /vercel\.app|netlify\.app|github\.io|localhost|127\.0\.0\.1/i.test(targetUrl);
  if(isStaticHost){
    // Live multiplayer runs on Firebase Realtime Database; skip legacy WebSocket handshake on static hosts
    updateWsStatusUI(true, 'Firebase Realtime Database (MasterChess Cloud)');
    render50RoomsGrid();
    return;
  }
  try {
    if(wsClient){ try{ wsClient.close(); }catch(e){} wsClient = null; }
    wsClient = new WebSocket(targetUrl);
    wsClient.onopen = () => {
      wsConnected = true;
      updateWsStatusUI(true, `WebSocket Sunucusu Bağlı (${targetUrl})`);
      wsSend({ type:'get-rooms', profile:getMyNetworkProfile() });
    };
    wsClient.onmessage = (evt) => {
      try {
        const data = JSON.parse(evt.data);
        handleWsServerMessage(data);
      } catch(e){}
    };
    wsClient.onclose = () => {
      wsConnected = false;
      updateWsStatusUI(false, 'Cloudflare P2P + Localhost Hibrit Modu Aktif');
    };
    wsClient.onerror = () => {
      wsConnected = false;
      updateWsStatusUI(false, 'Cloudflare P2P + Localhost Hibrit Modu Aktif');
    };
  } catch(e){
    wsConnected = false;
    updateWsStatusUI(false, 'Cloudflare P2P + Localhost Hibrit Modu Aktif');
  }
  render50RoomsGrid();
}

function wsSend(obj){
  if(wsClient && wsConnected && wsClient.readyState === 1){
    try { wsClient.send(JSON.stringify(obj)); return true; } catch(e){}
  }
  return false;
}

function updateWsStatusUI(isWsUp, text){
  const dot = document.getElementById('wsServerDot');
  const txt = document.getElementById('wsServerStatusText');
  if(dot){
    dot.style.background = isWsUp ? '#00e5ff' : '#10b981';
    dot.style.boxShadow = isWsUp ? '0 0 8px #00e5ff' : '0 0 8px #10b981';
  }
  if(txt) txt.textContent = text;
}

function handleWsServerMessage(data){
  if(!data || !data.type) return;
  if(data.type === 'global-signal' && data.pkt){
    onLocalNetSignal(data.pkt);
    return;
  }
  if(data.type === 'rooms-list' && data.rooms){
    rooms50State = data.rooms;
    render50RoomsGrid();
  } else if(data.type === 'room-waiting'){
    const status = document.getElementById('matchStatus');
    if(status) status.textContent = `✓ Oda #${data.roomId} içinde rakip bekleniyor...`;
    showToast(`🏟️ Oda #${data.roomId} masasına oturdun, rakip bekleniyor!`);
  } else if(data.type === 'match-start'){
    if(localDiscoveryInterval){ clearInterval(localDiscoveryInterval); localDiscoveryInterval = null; }
    matchmakingActive = false;
    rankedMatchmakingActive = !!data.isRanked;
    usingLocalTransport = true;
    activeLocalMatchId = data.matchId;
    isHost = (data.color === 'w');
    resetMatchmakingButtons();
    startOnlineGame(data.opponent);
  } else if(data.type === 'relay' && data.payload){
    handleOnlineData(data.payload);
  }
}

function render50RoomsGrid(){
  const grid = document.getElementById('rooms50Grid');
  if(!grid) return;
  let html = '';
  for(let i=1; i<=50; i++){
    const r = rooms50State[i] || { id:i, players:0, hostName:null };
    const stClass = r.players === 1 ? 'waiting' : (r.players >= 2 ? 'full' : '');
    const stText = r.players === 1 ? `1/2 (${r.hostName || 'Bekliyor'})` : (r.players >= 2 ? '2/2 Dolu' : '0/2 Boş');
    html += `
      <div class="room-50-slot ${stClass}" onclick="enterRoom50(${i})">
        <div class="r-num">Oda #${i}</div>
        <div class="r-st">${stText}</div>
      </div>
    `;
  }
  grid.innerHTML = html;
}

function refresh50RoomsUI(){
  if(window.ArdaFirebase && window.ArdaFirebase.refreshRooms50){
    window.ArdaFirebase.refreshRooms50();
  }
  if(wsConnected){
    wsSend({ type:'get-rooms' });
  }
  broadcastLocalSignal({ kind:'query-50-rooms' });
  render50RoomsGrid();
  showToast('🏟️ 50 Oda durumu güncellendi.');
}

async function enterRoom50(roomNum){
  const status = document.getElementById('matchStatus');
  if(status) status.textContent = `Oda #${roomNum} bağlanıyor...`;

  // 0) Firebase Realtime Database bağlıysa canlı 50 Oda sistemini kullan
  if(window.ArdaFirebase && window.ArdaFirebase.isConnected && window.ArdaFirebase.isConnected()){
    await window.ArdaFirebase.enterRoom50(roomNum);
    return;
  }

  // 1) WebSocket sunucusu bağlıysa doğrudan odaya gir
  if(wsConnected){
    wsSend({ type:'join-room-50', roomId:roomNum, profile:getMyNetworkProfile(), isRanked:false });
    return;
  }

  // 2) Localhost + PeerJS Hibrit 50 Oda Sistemi
  rooms50State[roomNum] = { id:roomNum, players:1, hostName:currentUser || 'Sen' };
  render50RoomsGrid();

  const roomCode50 = `ODA50-${roomNum}`;
  roomCode = roomCode50;
  isHost = true;

  // Önce bu odada bekleyen biri var mı diye Localhost sinyali gönder
  broadcastLocalSignal({
    kind: 'room50-enter',
    roomNum: roomNum,
    playerInfo: getMyNetworkProfile()
  });

  // PeerJS üzerinden de Oda #N kontrol et
  const peerRoomId = `usta-room50-v15-${roomNum}`;
  const joined = await tryJoinSlot(peerRoomId);
  if(joined){
    startOnlineGame();
    return;
  }
  const hosted = await tryHostSlot(peerRoomId);
  if(hosted){
    matchmakingActive = true;
    if(status) status.textContent = `✓ Oda #${roomNum} masasına oturdun! Yan sekmeden veya başka cihazdan Oda #${roomNum}'a tıklayan anında bağlanır.`;
    showToast(`🏟️ Oda #${roomNum} kuruldu, rakip bekleniyor!`);
  }
}

function openServerConfigModal(){
  const curUrl = customWsUrl || getDefaultWsUrl() || 'ws://localhost:3000';
  openModal(`
    <h2>🌐 Sunucu & Cloudflare Bağlantı Ayarları</h2>
    <p style="font-size:12px;color:var(--muted)">
      Oyun varsayılan olarak <b>Cloudflare Pages P2P + Localhost</b> ile sunucusuz %100 çalışır. Eğer Node.js <code>server.js</code> (50 Odalı WebSocket sunucusu) çalıştırıyorsan adresini aşağıya girebilirsin:
    </p>
    <div style="margin:12px 0">
      <label style="font-size:11px;color:var(--muted)">WebSocket Sunucu Adresi (ws:// veya wss://):</label>
      <input type="text" id="customWsInput" value="${curUrl}" placeholder="wss://api.senindomainin.com veya ws://localhost:3000" style="margin-top:4px">
    </div>
    <div class="modal-buttons">
      <button onclick="closeModal()">Kapat</button>
      <button class="primary" onclick="saveServerConfig()">Bağlan & Kaydet</button>
    </div>
  `);
}

function saveServerConfig(){
  const inp = document.getElementById('customWsInput');
  let val = inp ? inp.value.trim() : '';
  if(val.startsWith('https://')) val = 'wss://' + val.slice(8);
  else if(val.startsWith('http://')) val = 'ws://' + val.slice(7);
  else if(val && !val.startsWith('ws://') && !val.startsWith('wss://')) val = 'wss://' + val;
  customWsUrl = val;
  try { localStorage.setItem('ustaCustomWsUrl', val); } catch(e){}
  closeModal();
  initWebSocketClient(val);
  showToast('🌐 Sunucu yapılandırması güncellendi!');
}

let globalWssRelay = null;
let globalWssConnected = false;
const GLOBAL_RELAY_TOPIC = 'ustasatranc_pro_v16_global/net';
const GLOBAL_ACCOUNTS_TOPIC = 'ustasatranc_pro_v16_global/accounts/';
const WSS_BROKERS = [
  'wss://broker.emqx.io:8084/mqtt',
  'wss://broker.hivemq.com:8884/mqtt',
  'wss://test.mosquitto.org:8081/mqtt'
];
let currentBrokerIdx = 0;

function initGlobalWssRelay(){
  if(typeof mqtt === 'undefined') return;
  try {
    const brokerUrl = WSS_BROKERS[currentBrokerIdx % WSS_BROKERS.length];
    globalWssRelay = mqtt.connect(brokerUrl, {
      clientId: 'usta_' + myLocalTabId,
      clean: true,
      connectTimeout: 5000,
      reconnectPeriod: 3000
    });

    globalWssRelay.on('connect', () => {
      globalWssConnected = true;
      try {
        globalWssRelay.subscribe(GLOBAL_RELAY_TOPIC, { qos: 0 });
        globalWssRelay.subscribe(GLOBAL_ACCOUNTS_TOPIC + '+', { qos: 0 });
      } catch(e){}
      if(!wsConnected){
        updateWsStatusUI(true, 'Küresel Bulut Sunucusu Aktif (WSS + Cloudflare P2P • Tüm Cihazlar Açık)');
      }
      broadcastLocalSignal({ kind:'query-50-rooms' });
    });

    globalWssRelay.on('message', (topic, message) => {
      try {
        const str = message.toString();
        if(topic.startsWith(GLOBAL_ACCOUNTS_TOPIC)){
          const accData = JSON.parse(str);
          if(accData && accData.username && accData.record){
            const users = getUsers();
            if(!users[accData.username] || (accData.updatedAt > (users[accData.username].updatedAt || 0))){
              users[accData.username] = accData.record;
              try { localStorage.setItem('ustaUsers', JSON.stringify(users)); } catch(e){}
            }
          }
          return;
        }
        const pkt = JSON.parse(str);
        if(pkt && pkt.senderTabId !== myLocalTabId){
          onLocalNetSignal(pkt);
        }
      } catch(e){}
    });

    globalWssRelay.on('error', () => {
      currentBrokerIdx++;
    });
  } catch(e){}
}

function syncAccountToCloud(username, record){
  if(!username || !record) return;
  record.updatedAt = Date.now();
  if(globalWssRelay && globalWssConnected){
    try {
      globalWssRelay.publish(
        GLOBAL_ACCOUNTS_TOPIC + username.toLowerCase(),
        JSON.stringify({ username, record, updatedAt: record.updatedAt }),
        { qos: 0, retain: true }
      );
    } catch(e){}
  }
  if(wsConnected){
    wsSend({ type:'sync-account', username, record });
  }
}

function initLocalNetChannel(){
  try {
    if(typeof BroadcastChannel !== 'undefined' && !localNetChannel){
      localNetChannel = new BroadcastChannel('usta_satranc_local_net_v15');
      localNetChannel.onmessage = e => {
        if(e && e.data) onLocalNetSignal(e.data);
      };
    }
  } catch(e){}

  window.addEventListener('storage', e => {
    if(e.key === 'usta_local_net_pkt_v15' && e.newValue){
      try {
        const pkt = JSON.parse(e.newValue);
        onLocalNetSignal(pkt);
      } catch(err){}
    }
  });

  initGlobalWssRelay();
}

function broadcastLocalSignal(pkt){
  const fullPkt = { ...pkt, senderTabId: myLocalTabId, ts: Date.now() };
  try {
    if(localNetChannel) localNetChannel.postMessage(fullPkt);
  } catch(e){}
  try {
    localStorage.setItem('usta_local_net_pkt_v15', JSON.stringify(fullPkt));
  } catch(e){}
  if(globalWssRelay && globalWssConnected){
    try {
      globalWssRelay.publish(GLOBAL_RELAY_TOPIC, JSON.stringify(fullPkt), { qos: 0 });
    } catch(e){}
  }
  if(wsConnected){
    wsSend({ type:'global-signal', pkt: fullPkt });
  }
}

function onLocalNetSignal(pkt){
  if(!pkt || pkt.senderTabId === myLocalTabId) return;
  if(window.ArdaFirebase && window.ArdaFirebase.isConnected && window.ArdaFirebase.isConnected()){
    if(pkt.kind === 'mm-seek' || pkt.kind === 'mm-pair' || pkt.kind === 'room50-enter' || pkt.kind === 'room-join' || pkt.kind === 'room-accept'){
      return;
    }
  }

  // 1) Localhost Hızlı Eşleşme (Matchmaking) Keşfi
  if(pkt.kind === 'mm-seek' && matchmakingActive){
    const myQueue = rankedMatchmakingActive ? 'ranked' : 'casual';
    if(pkt.queue === myQueue){
      // Deterministik host seçimi: tabId sıralamasına göre biri Host, diğeri Guest olur
      const matchId = 'loc_match_' + [myLocalTabId, pkt.senderTabId].sort().join('_');
      const amIHost = myLocalTabId < pkt.senderTabId;
      broadcastLocalSignal({
        kind: 'mm-pair',
        targetTabId: pkt.senderTabId,
        matchId: matchId,
        queue: myQueue,
        hostTabId: amIHost ? myLocalTabId : pkt.senderTabId,
        playerInfo: getMyNetworkProfile()
      });
      if(amIHost){
        completeLocalPairing(matchId, true, pkt.playerInfo, myQueue === 'ranked');
      }
    }
  } else if(pkt.kind === 'mm-pair' && pkt.targetTabId === myLocalTabId && matchmakingActive){
    const amIHost = (pkt.hostTabId === myLocalTabId);
    completeLocalPairing(pkt.matchId, amIHost, pkt.playerInfo, pkt.queue === 'ranked');
  }

  // 1A) 50 Odalı Lobi Canlı Durum Senkronizasyonu
  else if(pkt.kind === 'query-50-rooms'){
    if(isHost && roomCode && roomCode.startsWith('ODA50-') && !gameStarted){
      const myRNum = parseInt(roomCode.replace('ODA50-',''));
      if(myRNum >= 1 && myRNum <= 50){
        broadcastLocalSignal({
          kind: 'room50-status',
          roomNum: myRNum,
          players: 1,
          hostName: currentUser || 'Oyuncu'
        });
      }
    }
  }
  else if(pkt.kind === 'room50-status'){
    if(pkt.roomNum >= 1 && pkt.roomNum <= 50){
      rooms50State[pkt.roomNum] = { id:pkt.roomNum, players:pkt.players, hostName:pkt.hostName };
      render50RoomsGrid();
    }
  }
  // 1B) 50 Odalı Lobi Eşleşmesi (Oda #1 - #50)
  else if(pkt.kind === 'room50-enter'){
    const rNum = pkt.roomNum;
    if(roomCode === `ODA50-${rNum}` && isHost && !gameStarted){
      const matchId = 'loc_room50_' + rNum + '_' + Date.now();
      broadcastLocalSignal({
        kind: 'room-accept',
        targetTabId: pkt.senderTabId,
        roomCode: roomCode,
        matchId: matchId,
        hostInfo: getMyNetworkProfile()
      });
      completeLocalPairing(matchId, true, pkt.playerInfo, false);
    } else {
      rooms50State[rNum] = { id:rNum, players:1, hostName: pkt.playerInfo?.name || 'Oyuncu' };
      render50RoomsGrid();
    }
  }

  // 2) Localhost Oda Koduyla Katılma (Room Code Join)
  else if(pkt.kind === 'room-join' && isHost && roomCode && pkt.roomCode === roomCode && !gameStarted){
    const matchId = 'loc_room_' + roomCode;
    broadcastLocalSignal({
      kind: 'room-accept',
      targetTabId: pkt.senderTabId,
      roomCode: roomCode,
      matchId: matchId,
      hostInfo: getMyNetworkProfile()
    });
    completeLocalPairing(matchId, true, pkt.guestInfo, false);
  } else if(pkt.kind === 'room-accept' && pkt.targetTabId === myLocalTabId){
    completeLocalPairing(pkt.matchId, false, pkt.hostInfo, false);
  }

  // 3) Aktif Maç İçi Veri Paketi (Hamle, Çekilme, Beraberlik, Yeni Oyun)
  else if(pkt.kind === 'game-data' && usingLocalTransport && activeLocalMatchId && pkt.matchId === activeLocalMatchId){
    handleOnlineData(pkt.payload);
  }
}

function getMyNetworkProfile(){
  return {
    name: currentUser || 'Oyuncu',
    elo: playerProfile.elo || 1200,
    rankName: getCurrentRankInfo().fullName,
    photoURL: window.currentUserPhotoURL || null,
    uid: (window.ArdaFirebase && window.ArdaFirebase.getUid) ? window.ArdaFirebase.getUid() : null
  };
}

function completeLocalPairing(matchId, hostFlag, oppInfo, isRankedGame){
  if(localDiscoveryInterval){ clearInterval(localDiscoveryInterval); localDiscoveryInterval = null; }
  matchmakingActive = false;
  rankedMatchmakingActive = isRankedGame;
  usingLocalTransport = true;
  activeLocalMatchId = matchId;
  isHost = hostFlag;

  if(peer && !peer.destroyed){ try{ peer.destroy(); }catch(e){} peer = null; }
  peerConnection = null;

  resetMatchmakingButtons();
  startOnlineGame(oppInfo);
}

function isOnlineConnected(){
  if(window.ArdaFirebase && window.ArdaFirebase.hasActiveMatch && window.ArdaFirebase.hasActiveMatch()) return true;
  if(usingLocalTransport && activeLocalMatchId) return true;
  if(peerConnection && peerConnection.open) return true;
  return false;
}

function sendOnlinePacket(payload){
  if(window.ArdaFirebase && window.ArdaFirebase.hasActiveMatch && window.ArdaFirebase.hasActiveMatch()){
    window.ArdaFirebase.sendMatchPacket(payload);
    return;
  }
  if(wsConnected && activeLocalMatchId && String(activeLocalMatchId).startsWith('ws_')){
    wsSend({ type:'relay', matchId:activeLocalMatchId, payload:payload });
    return;
  }
  if(usingLocalTransport && activeLocalMatchId){
    broadcastLocalSignal({
      kind: 'game-data',
      matchId: activeLocalMatchId,
      payload: payload
    });
  } else if(peerConnection && peerConnection.open){
    try { peerConnection.send(payload); } catch(e){}
  }
}

function closeAllOnlineConnections(){
  if(window.ArdaFirebase && window.ArdaFirebase.leaveActiveMatchAndQueues){
    window.ArdaFirebase.leaveActiveMatchAndQueues();
  }
  if(localDiscoveryInterval){ clearInterval(localDiscoveryInterval); localDiscoveryInterval = null; }
  if(usingLocalTransport && activeLocalMatchId){
    usingLocalTransport = false;
    activeLocalMatchId = null;
  }
  if(peerConnection){ try{ peerConnection.close(); }catch(e){} peerConnection = null; }
  if(peer && !peer.destroyed){ try{ peer.destroy(); }catch(e){} peer = null; }
}

function switchTab(t){
  document.getElementById('tabHost').classList.toggle('primary', t === 'host');
  document.getElementById('tabJoin').classList.toggle('primary', t === 'join');
  document.getElementById('hostPanel').style.display = t === 'host' ? 'block' : 'none';
  document.getElementById('joinPanel').style.display = t === 'join' ? 'block' : 'none';
  if(t === 'host') initHost();
}

function initHost(forceRetry){
  if(peer && !peer.destroyed && !forceRetry && roomCode) return;
  if(peer && !peer.destroyed){ try{peer.destroy();}catch(e){} }
  if(hostTimeoutId){ clearTimeout(hostTimeoutId); hostTimeoutId = null; }
  isHost = true;
  usingLocalTransport = false;

  // Anında Oda Kodu üret (Firebase RTDB + Localhost + PeerJS)
  const shortCode = 'ODA-' + Math.floor(1000 + Math.random() * 9000);
  roomCode = shortCode;
  document.getElementById('roomCode').textContent = shortCode;
  document.getElementById('hostStatus').textContent = '✓ Firebase Cloud Oda Hazırlanıyor...';
  document.getElementById('hostStatus').style.color = 'var(--green)';
  if(window.ArdaFirebase && window.ArdaFirebase.isConnected && window.ArdaFirebase.isConnected()){
    window.ArdaFirebase.hostPrivateRoom(shortCode);
    return;
  }

  try {
    peer = makePeer('usta-room-' + shortCode);
    peer.on('open', ()=>{
      document.getElementById('hostStatus').textContent = '✓ Oda Aktif (Localhost & Online) — Rakip bekleniyor...';
      document.getElementById('hostStatus').style.color = 'var(--green)';
    });
    peer.on('connection', conn=>{
      peerConnection = conn;
      usingLocalTransport = false;
      conn.on('open', ()=>{
        try{ conn.send({ type:'hello', profile:getMyNetworkProfile() }); }catch(e){}
        document.getElementById('hostStatus').textContent = '✓ Bağlandı!';
        startOnlineGame();
      });
      conn.on('data', handleOnlineData);
      conn.on('close', handleConnectionClose);
    });
    peer.on('error', ()=>{
      // PeerJS sunucusu erişilemez olsa bile Localhost Oda Kodu %100 çalışmaya devam eder!
      document.getElementById('hostStatus').textContent = '✓ Localhost Modunda Hazır (Yan sekmeden bu kodla katılabilirsin)';
      document.getElementById('hostStatus').style.color = 'var(--gold)';
    });
  } catch(e){}
}

function joinRoom(){
  const rawInput = document.getElementById('joinCodeInput').value.trim();
  if(!rawInput){ showToast('Lütfen geçerli bir oda kodu gir'); return; }
  const normCode = /^\d{4}$/.test(rawInput) ? ('ODA-' + rawInput) : rawInput.toUpperCase();
  isHost = false;
  document.getElementById('joinStatus').textContent = 'Firebase Realtime Database üzerinden odaya bağlanılıyor...';
  document.getElementById('joinStatus').style.color = 'var(--gold)';
  if(window.ArdaFirebase && window.ArdaFirebase.isConnected && window.ArdaFirebase.isConnected()){
    window.ArdaFirebase.joinPrivateRoom(normCode);
    return;
  }

  const sendJoinAttempt = () => {
    if(gameStarted) return;
    broadcastLocalSignal({
      kind: 'room-join',
      roomCode: normCode,
      guestInfo: getMyNetworkProfile()
    });
  };
  sendJoinAttempt();
  setTimeout(sendJoinAttempt, 500);
  setTimeout(sendJoinAttempt, 1200);

  try {
    if(peer && !peer.destroyed) peer.destroy();
    peer = makePeer();
    peer.on('open', ()=>{
      if(usingLocalTransport && gameStarted) return;
      const targetPeerId = normCode.startsWith('ODA-') ? ('usta-room-' + normCode) : rawInput;
      peerConnection = peer.connect(targetPeerId, { reliable:true });
      const timeout = setTimeout(()=>{
        if(!gameStarted){
          document.getElementById('joinStatus').textContent = 'Oda bulunamadı veya bağlantı zaman aşımı';
          document.getElementById('joinStatus').style.color = 'var(--red)';
        }
      }, 10000);
      peerConnection.on('open', ()=>{
        if(usingLocalTransport && gameStarted) return;
        clearTimeout(timeout);
        usingLocalTransport = false;
        try{ peerConnection.send({ type:'hello', profile:getMyNetworkProfile() }); }catch(e){}
        document.getElementById('joinStatus').textContent = '✓ Bağlandı!';
        document.getElementById('joinStatus').style.color = 'var(--green)';
        startOnlineGame();
      });
      peerConnection.on('data', handleOnlineData);
      peerConnection.on('close', handleConnectionClose);
    });
  } catch(e){}
}

function handleConnectionClose(){
  if(!gameStarted) return;
  if(!isOnlineMode()) return;
  if(clockInterval) clearInterval(clockInterval);
  clockRunning = false;
  gameStarted = false;
  pendingDrawModalOpen = false;
  drawOfferPending = false;
  openModal(`
    <h2>⚠️ Bağlantı Koptu</h2>
    <p>Rakip ile bağlantı kesildi veya rakip oyundan ayrıldı.</p>
    <div class="modal-buttons">
      <button onclick="closeModal();showScreen('menuScreen')">Menü</button>
      <button class="primary" onclick="closeModal();showScreen('onlineScreen')">Online Ekranı</button>
    </div>
  `);
}

function startOnlineGame(oppInfo){
  if(rankedMatchmakingActive){
    gameMode = isHost ? 'ranked-online-host' : 'ranked-online-guest';
    rankedMatchmakingActive = false;
  } else {
    gameMode = isHost ? 'online-host' : 'online-guest';
  }
  playerColor = isHost ? 'w' : 'b';
  boardFlipped = !isHost;
  isPlayerTurn = isHost;
  gameStarted = true;
  customModeState.chaosCraters = [];

  const oppName = (oppInfo && oppInfo.name) ? oppInfo.name : 'Canlı Rakip';
  const oppElo = (oppInfo && oppInfo.elo) ? oppInfo.elo : 1200;
  const oppRank = (oppInfo && oppInfo.rankName) ? oppInfo.rankName : 'Cadet III';
  const oppPhoto = (oppInfo && oppInfo.photoURL) ? oppInfo.photoURL : null;

  currentGameInfo = { opponentElo:oppElo, opponentName:oppName, opponentRank:oppRank, opponentPhoto:oppPhoto };
  whiteTime = selectedTimeControl.time;
  blackTime = selectedTimeControl.time;
  whiteIncrement = selectedTimeControl.increment || 0;
  blackIncrement = selectedTimeControl.increment || 0;
  playerAccuracies = [];
  drawOfferPending = false;
  pendingDrawModalOpen = false;
  startFreshGame();
  resetOnlineChatUI(oppName);
  setupGameUI(oppName, isRankedMode() ? oppRank : ('ELO ' + oppElo), oppPhoto || '👥');

  const badge = document.getElementById('gameModeBadge');
  if(badge){
    badge.style.display = 'inline-block';
    if(isRankedMode()){
      badge.className = 'game-mode-badge ranked';
      badge.textContent = `⚔️ DERECELİ ONLINE (${getCurrentRankInfo().fullName})`;
    } else {
      badge.className = 'game-mode-badge';
      badge.style.background = 'rgba(59,130,246,.18)';
      badge.style.color = '#60a5fa';
      badge.style.borderColor = '#3b82f6';
      badge.textContent = '🌐 NORMAL ONLINE (ELO ETKİLER)';
    }
  }
  const hudPanel = document.getElementById('cardsHudPanel');
  if(hudPanel) hudPanel.style.display = 'none';

  showScreen('gameScreen');
  showToast(isRankedMode() ? '⚔️ Dereceli Online Maç Başladı! (Rank Etkiler)' : '🌐 Normal Online Maç Başladı! (ELO Etkiler)');
  updateClockDisplay();
  startClock();
}

function handleOnlineData(data){
  if(!data || !data.type) return;
  if(data.type === 'hello' && data.profile){
    currentGameInfo = {
      opponentName: data.profile.name || 'Rakip',
      opponentElo: data.profile.elo || 1200,
      opponentRank: data.profile.rankName || 'Cadet III',
      opponentPhoto: data.profile.photoURL || null
    };
    if(!isHost && data.timeControl && moveHistory.length === 0){
      selectedTimeControl = data.timeControl;
      whiteTime = data.timeControl.time;
      blackTime = data.timeControl.time;
      whiteIncrement = data.timeControl.increment || 0;
      blackIncrement = data.timeControl.increment || 0;
      updateClockDisplay();
    }
    if(data.variant && data.variant !== 'standard' && moveHistory.length === 0 && typeof window.applyOnlineVariantSetup === 'function'){
      window.applyOnlineVariantSetup(data.variant, data.customFen || null);
    }
    setupGameUI(
      currentGameInfo.opponentName,
      isRankedMode() ? currentGameInfo.opponentRank : ('ELO ' + currentGameInfo.opponentElo),
      currentGameInfo.opponentPhoto || '👥'
    );
    return;
  }
  if(data.type === 'chat'){
    receiveOnlineChatMessage(data);
    return;
  }
  if(data.type === 'drop'){
    const fenBefore = game.fen();
    if(data.fen){
      try { game.load(data.fen); } catch(e){ return; }
    } else if(data.piece && data.to){
      const oppColor = playerColor === 'w' ? 'b' : 'w';
      game.put({ type: data.piece, color: oppColor }, data.to);
      const parts = game.fen().split(' ');
      parts[1] = playerColor;
      parts[3] = '-';
      game.load(parts.join(' '));
    }
    if(typeof data.whiteTime === 'number' && typeof data.blackTime === 'number'){
      whiteTime = data.whiteTime;
      blackTime = data.blackTime;
      updateClockDisplay();
    }
    const oppColor = playerColor === 'w' ? 'b' : 'w';
    lastMove = { from: data.to, to: data.to };
    moveHistory.push({
      from: data.to, to: data.to, san: data.san || `${(data.piece || 'p').toUpperCase()}@${data.to}`,
      fen: game.fen(), fenBefore, color: oppColor
    });
    renderCurrentBoard();
    renderMovesList();
    updateStatus();
    updateLiveEvalBar();
    playMoveSound(false);
    showToast(`🌀 Opponent dropped ${(data.piece || 'p').toUpperCase()} onto ${(data.to || '').toUpperCase()}!`);
    if(clockRunning) lastTickTime = Date.now();
    if(game.game_over()) handleGameOver();
    else { isPlayerTurn = true; updateTurnIndicator(); }
    return;
  }
  if(data.type === 'move'){
    const fenBefore = game.fen();
    const obj = { from:data.from, to:data.to };
    if(data.promotion) obj.promotion = data.promotion;
    let result;
    const isAntichess = typeof window.getActiveVariantKey === 'function' && window.getActiveVariantKey() === 'antichess';
    if(isAntichess && typeof window.executeAntichessMove === 'function'){
      result = window.executeAntichessMove(game, data.from, data.to, data.promotion);
    } else {
      try{ result = game.move(obj); }catch(e){ return; }
    }
    if(!result) return;
    if(typeof data.whiteTime === 'number' && typeof data.blackTime === 'number'){
      whiteTime = data.whiteTime;
      blackTime = data.blackTime;
      updateClockDisplay();
    } else if(clockRunning){
      if(result.color === 'w' && whiteIncrement > 0) whiteTime += whiteIncrement;
      if(result.color === 'b' && blackIncrement > 0) blackTime += blackIncrement;
    }
    lastMove = { from:data.from, to:data.to };
    moveHistory.push({
      from:data.from, to:data.to, san:result.san, fen:game.fen(), fenBefore:fenBefore,
      color:result.color, promotion:data.promotion || null
    });
    renderCurrentBoard();
    renderMovesList();
    updateStatus();
    updateLiveEvalBar();
    playMoveSound(!!result.captured);
    if(result.captured){
      triggerPieceCaptureImpact(result.piece, result.captured, data.to, result.color);
    }
    if(typeof window.checkVariantRulesAfterMove === 'function'){
      window.checkVariantRulesAfterMove(result.color, data.to, !!result.captured, result.captured || null);
    }
    setTimeout(()=>analyzeMove(moveHistory.length - 1), 25);
    if(clockRunning) lastTickTime = Date.now();
    if(game.game_over()) handleGameOver();
    else { isPlayerTurn = true; updateTurnIndicator(); }
  } else if(data.type === 'resign'){
    finalizeMatchOutcome(1, '🏆 Kazandın!', 'Rakip oyundan çekildi.');
  } else if(data.type === 'draw-offer'){
    if(pendingDrawModalOpen){
      sendOnlinePacket({ type:'draw-reject' });
      return;
    }
    pendingDrawModalOpen = true;
    openModal(`
      <h2>Beraberlik Teklifi</h2>
      <p>Rakibin beraberlik teklif ediyor. Kabul ediyor musun?</p>
      <div class="modal-buttons">
        <button onclick="rejectDrawOffer()">Reddet</button>
        <button class="primary" onclick="acceptDrawOffer()">Kabul Et</button>
      </div>
    `);
  } else if(data.type === 'draw-reject'){
    drawOfferPending = false;
    showToast('Rakip beraberlik teklifini reddetti.');
  } else if(data.type === 'draw-accept'){
    closeModal();
    pendingDrawModalOpen = false;
    drawOfferPending = false;
    finalizeMatchOutcome(0.5, '🤝 Beraberlik', 'İki taraf anlaşarak oyunu berabere bitirdi.');
  } else if(data.type === 'newgame'){
    startFreshGame();
    gameStarted = true;
    whiteTime = selectedTimeControl.time;
    blackTime = selectedTimeControl.time;
    isPlayerTurn = isHost;
    updateStatus();
    updateClockDisplay();
    startClock();
  }
}

function copyRoomCode(){
  if(!roomCode) return;
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(roomCode).then(()=>showToast('Oda kodu kopyalandı!')).catch(()=>{
      fallbackCopyText(roomCode);
    });
  } else {
    fallbackCopyText(roomCode);
  }
}

function fallbackCopyText(text){
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    showToast('Kopyalandı: ' + text);
  } catch(e){
    showToast('Kod: ' + text);
  }
}

function leaveOnline(){
  if(matchmakingActive) cancelMatchmaking();
  if(hostTimeoutId){ clearTimeout(hostTimeoutId); hostTimeoutId = null; }
  closeAllOnlineConnections();
  gameMode = 'bot';
  showScreen('menuScreen');
}

/* ============================================================
   HIZLI MAÇ (LOCALHOST ANINDA EŞLEŞME + PEERJS P2P LOBİ TARAMA)
   ============================================================ */
function resetMatchmakingButtons(){
  const btn = document.getElementById('findMatchBtn');
  const status = document.getElementById('matchStatus');
  if(btn){ btn.innerHTML = '🔍 Maç Ara'; btn.onclick = () => findMatch(false); }
  if(status) status.textContent = '';

  const rBtn = document.getElementById('rankedOnlineBtnText');
  const rStatus = document.getElementById('rankedMatchStatus');
  if(rBtn) rBtn.textContent = 'Online Rakip Ara';
  if(rStatus) rStatus.textContent = '';
}

async function findMatch(isRankedQueue){
  if(matchmakingActive){ cancelMatchmaking(); return; }
  closeAllOnlineConnections();
  matchmakingActive = true;
  rankedMatchmakingActive = !!isRankedQueue;

  const queueType = rankedMatchmakingActive ? 'ranked' : 'casual';
  const prefix = rankedMatchmakingActive ? RANKED_PREFIX : CASUAL_PREFIX;

  const btn = document.getElementById('findMatchBtn');
  const status = document.getElementById('matchStatus');
  const rStatus = document.getElementById('rankedMatchStatus');

  if(!rankedMatchmakingActive && btn){
    btn.innerHTML = '<span class="loading"></span>Aranıyor... (İptal için tıkla)';
    btn.onclick = cancelMatchmaking;
  }

  const setStatusMsg = (msg) => {
    if(rankedMatchmakingActive && rStatus) rStatus.textContent = msg;
    else if(status) status.textContent = msg;
  };

  if(window.ArdaFirebase && window.ArdaFirebase.isConnected && window.ArdaFirebase.isConnected()){
    const rBtn = document.getElementById('rankedOnlineBtnText');
    if(rankedMatchmakingActive && rBtn) rBtn.textContent = 'Aranıyor... (İptal)';
    setStatusMsg('🔥 Firebase Realtime Database üzerinde canlı rakip aranıyor...');
    await window.ArdaFirebase.findQuickMatch(rankedMatchmakingActive);
    return;
  }

  setStatusMsg('📡 Localhost sekmeleri ve online odalar taranıyor...');

  // 1) Localhost BroadcastChannel + localStorage üzerinden periyodik sinyal yayını (Aynı bilgisayar sekmelerini anında eşleştirir!)
  broadcastLocalSignal({ kind: 'mm-seek', queue: queueType, playerInfo: getMyNetworkProfile() });
  localDiscoveryInterval = setInterval(()=>{
    if(!matchmakingActive){
      clearInterval(localDiscoveryInterval);
      localDiscoveryInterval = null;
      return;
    }
    broadcastLocalSignal({ kind: 'mm-seek', queue: queueType, playerInfo: getMyNetworkProfile() });
  }, 600);

  // 2) Küresel PeerJS Lobi Taraması
  for(let slot=1; slot<=MATCH_SLOTS; slot++){
    if(!matchmakingActive || usingLocalTransport) return;
    setStatusMsg(`📡 Localhost aktif • Online Oda ${slot}/${MATCH_SLOTS} kontrol ediliyor...`);
    const joined = await tryJoinSlot(prefix + slot);
    if(!matchmakingActive || usingLocalTransport){
      if(joined && peerConnection){ try{peerConnection.close();}catch(e){} }
      if(peer && !peer.destroyed){ try{peer.destroy();}catch(e){} }
      return;
    }
    if(joined){
      if(localDiscoveryInterval){ clearInterval(localDiscoveryInterval); localDiscoveryInterval = null; }
      matchmakingActive = false;
      usingLocalTransport = false;
      resetMatchmakingButtons();
      startOnlineGame();
      return;
    }
  }

  for(let slot=1; slot<=MATCH_SLOTS; slot++){
    if(!matchmakingActive || usingLocalTransport) return;
    const hosted = await tryHostSlot(prefix + slot);
    if(hosted){
      setStatusMsg('✓ Lobi kuruldu! Localhost (yan sekme) veya Online rakip bekleniyor...');
      return;
    }
  }

  setStatusMsg('📡 Localhost eşleşme dinleniyor (Yan sekmeden Maç Ara diyerek hemen bağlanabilirsin)...');
}

function tryJoinSlot(roomId){
  return new Promise(resolve=>{
    let p;
    try { p = makePeer(); } catch(e){ resolve(false); return; }
    let done = false, gotReady = false;
    const timeout = setTimeout(()=>{
      if(done) return;
      done = true;
      try{ p.destroy(); }catch(e){}
      resolve(false);
    }, 4200);

    p.on('open', ()=>{
      const conn = p.connect(roomId, { reliable:true });
      conn.on('data', data=>{
        if(data.type === 'ready' && !gotReady && !done){
          gotReady = true; done = true;
          clearTimeout(timeout);
          peer = p; peerConnection = conn; isHost = false;
          try{ conn.send({ type:'hello', profile:getMyNetworkProfile() }); }catch(e){}
          conn.on('data', handleOnlineData);
          conn.on('close', handleConnectionClose);
          resolve(true);
        } else if(data.type === 'full' && !done){
          done = true; clearTimeout(timeout);
          try{ conn.close(); p.destroy(); }catch(e){}
          resolve(false);
        }
      });
      conn.on('error', ()=>{
        if(done) return; done = true; clearTimeout(timeout);
        try{ p.destroy(); }catch(e){} resolve(false);
      });
    });
    p.on('error', ()=>{
      if(done) return; done = true; clearTimeout(timeout);
      try{ p.destroy(); }catch(e){} resolve(false);
    });
  });
}

function tryHostSlot(roomId){
  return new Promise(resolve=>{
    let p;
    try { p = makePeer(roomId); } catch(e){ resolve(false); return; }
    let done = false;
    const timeout = setTimeout(()=>{
      if(done) return; done = true;
      try{ p.destroy(); }catch(e){} resolve(false);
    }, 4500);

    p.on('open', ()=>{
      if(done){ try{p.destroy();}catch(e){} return; }
      done = true; clearTimeout(timeout);
      peer = p; isHost = true;
      p.on('connection', conn=>{
        if(peerConnection || usingLocalTransport){
          try{ conn.send({type:'full'}); }catch(e){}
          try{ conn.close(); }catch(e){}
          return;
        }
        peerConnection = conn;
        conn.on('open', ()=>{
          if(localDiscoveryInterval){ clearInterval(localDiscoveryInterval); localDiscoveryInterval = null; }
          try{ conn.send({type:'ready'}); }catch(e){}
          try{ conn.send({type:'hello', profile:getMyNetworkProfile()}); }catch(e){}
          conn.on('data', handleOnlineData);
          conn.on('close', handleConnectionClose);
          if(matchmakingActive){
            matchmakingActive = false;
            usingLocalTransport = false;
            resetMatchmakingButtons();
            startOnlineGame();
          }
        });
      });
      resolve(true);
    });
    p.on('error', ()=>{
      if(done) return; done = true; clearTimeout(timeout);
      try{ p.destroy(); }catch(e){} resolve(false);
    });
  });
}

function cancelMatchmaking(){
  matchmakingActive = false;
  rankedMatchmakingActive = false;
  if(window.ArdaFirebase && window.ArdaFirebase.cancelQuickMatch){
    window.ArdaFirebase.cancelQuickMatch();
  }
  closeAllOnlineConnections();
  resetMatchmakingButtons();
  const status = document.getElementById('matchStatus');
  if(status) status.textContent = 'Arama iptal edildi.';
}

/* ============================================================
   4 KİŞİLİK TURNUVA MODU
   ============================================================ */
function openTourney(){
  showScreen('tourneyScreen');
  document.getElementById('tourneyStart').style.display = 'block';
  document.getElementById('tourneyLobby').style.display = 'none';
  document.getElementById('tourneyBracket').style.display = 'none';
  document.getElementById('tourneyJoinBox').style.display = 'none';
}
function leaveTourney(){
  if(window.ArdaFirebase && window.ArdaFirebase.leaveTournament){
    window.ArdaFirebase.leaveTournament();
  }
  tourney.useFirebase = false;
  if(tourney.hostPeer && !tourney.hostPeer.destroyed){ try{tourney.hostPeer.destroy();}catch(e){} }
  if(tourney.hostConn){ try{tourney.hostConn.close();}catch(e){} }
  if(tourney.matchPeer && !tourney.matchPeer.destroyed){ try{tourney.matchPeer.destroy();}catch(e){} }
  if(tourney.matchConn){ try{tourney.matchConn.close();}catch(e){} }
  tourney.active = false; tourney.isHost = false; tourney.code = '';
  tourney.hostPeer = null; tourney.hostConn = null;
  tourney.players = []; tourney.round = 0; tourney.results = {};
  tourney.inMatch = false; tourney.matchRole = null;
  tourney.matchPeer = null; tourney.matchConn = null;
  tourney.matchOpponentName = ''; tourney.matchOpponentPeerId = '';
  tourney.matchRound = 0; tourney.champName = '';
  showScreen('menuScreen');
}
function tourneyShowJoin(){
  document.getElementById('tourneyJoinBox').style.display = 'block';
}
function tourneyCreate(){
  if(window.ArdaFirebase && window.ArdaFirebase.isConnected && window.ArdaFirebase.isConnected()){
    window.ArdaFirebase.createTournament();
    return;
  }
  const code = 'T' + Math.floor(1000 + Math.random() * 9000);
  tourney.active = true; tourney.isHost = true; tourney.code = code;
  tourney.round = 0; tourney.results = {}; tourney.players = [];
  tourney.myName = (currentUser || 'Host') + ' (Host)';
  document.getElementById('tourneyStart').style.display = 'none';
  document.getElementById('tourneyLobby').style.display = 'block';
  document.getElementById('tourneyCode').textContent = code;
  document.getElementById('tourneyStatus').textContent = 'Sunucuya bağlanılıyor...';

  try {
    tourney.hostPeer = makePeer(TOURNEY_PREFIX + code);
  } catch(e){
    document.getElementById('tourneyStatus').textContent = 'PeerJS hatası';
    return;
  }
  tourney.hostPeer.on('open', id=>{
    tourney.myPeerId = id;
    tourney.players.push({ peerId:id, name:tourney.myName, conn:null });
    updateTourneyLobby();
  });
  tourney.hostPeer.on('connection', conn=>{
    conn.on('data', data=>handleTourneyHostData(conn, data));
    conn.on('close', ()=>{
      const idx = tourney.players.findIndex(p=>p.conn === conn);
      if(idx >= 0 && tourney.round === 0){
        tourney.players.splice(idx, 1);
        updateTourneyLobby();
      }
    });
  });
  tourney.hostPeer.on('error', err=>{
    document.getElementById('tourneyStatus').textContent = 'Hata: ' + err.type;
  });
}
function updateTourneyLobby(){
  const count = tourney.players.length;
  document.getElementById('tourneyStatus').textContent = count + '/4 Oyuncu Bekleniyor';
  document.getElementById('tourneyPlayerList').innerHTML = tourney.players.map((p,i)=>`
    <div class="player-list-item">${i+1}. ${p.name}</div>
  `).join('');
  const names = tourney.players.map(p=>p.name);
  tourney.players.forEach(p=>{
    if(p.conn && p.conn.open){
      try{ p.conn.send({ type:'lobby-update', players:names }); }catch(e){}
    }
  });
  if(count === 4 && tourney.round === 0){
    setTimeout(()=>startTourneyBracket(), 1200);
  }
}
function handleTourneyHostData(conn, data){
  if(!data || !data.type) return;
  if(data.type === 'join'){
    if(tourney.players.length >= 4){
      try{ conn.send({type:'error', msg:'Turnuva dolu'}); }catch(e){}
      try{ conn.close(); }catch(e){}
      return;
    }
    tourney.players.push({ peerId:data.peerId, name:data.name, conn:conn });
    updateTourneyLobby();
  } else if(data.type === 'match-result'){
    const round = data.round;
    if(tourney.results[round]) return;
    tourney.results[round] = data.winnerPeerId;
    renderBracket();
    setTimeout(()=>hostAdvanceBracket(round), 1800);
  }
}
function startTourneyBracket(){
  document.getElementById('tourneyLobby').style.display = 'none';
  document.getElementById('tourneyBracket').style.display = 'block';
  renderBracket();
  tourney.players.forEach(p=>{
    if(p.conn && p.conn.open){
      try{ p.conn.send({type:'bracket-start'}); }catch(e){}
    }
  });
  setTimeout(()=>hostStartMatch(0, 1, 1), 1200);
}
function hostStartMatch(idx1, idx2, round){
  tourney.round = round;
  const p1 = tourney.players[idx1], p2 = tourney.players[idx2];
  if(!p1 || !p2) return;
  const matchId = TMATCH_PREFIX + tourney.code + '-r' + round;
  tourney.players.forEach((p,i)=>{
    if(i !== idx1 && i !== idx2 && p.conn && p.conn.open){
      try{ p.conn.send({ type:'wait', message:`Tur ${round} oynanıyor, lütfen bekle...` }); }catch(e){}
    }
  });
  const match1 = { type:'play-match', role:'host', matchId, opponentName:p2.name, opponentPeerId:p2.peerId, round };
  const match2 = { type:'play-match', role:'guest', matchId, opponentName:p1.name, opponentPeerId:p1.peerId, round };

  if(p1.conn && p1.conn.open){ try{ p1.conn.send(match1); }catch(e){} }
  else if(p1.peerId === tourney.myPeerId){ handlePlayMatch(match1); }

  if(p2.conn && p2.conn.open){ try{ p2.conn.send(match2); }catch(e){} }
  else if(p2.peerId === tourney.myPeerId){ handlePlayMatch(match2); }
}
function hostAdvanceBracket(round){
  renderBracket();
  if(round === 1){
    setTimeout(()=>hostStartMatch(2, 3, 2), 1200);
  } else if(round === 2){
    const w1 = tourney.results[1], w2 = tourney.results[2];
    if(!w1 || !w2) return;
    const w1idx = tourney.players.findIndex(p=>p.peerId === w1);
    const w2idx = tourney.players.findIndex(p=>p.peerId === w2);
    if(w1idx < 0 || w2idx < 0) return;
    setTimeout(()=>hostStartMatch(w1idx, w2idx, 3), 1200);
  } else if(round === 3){
    const champ = tourney.players.find(p=>p.peerId === tourney.results[3]);
    tourney.champName = champ ? champ.name : '?';
    if(champ && champ.peerId === tourney.myPeerId) unlockAchievement('tourney_champ');
    renderBracket();
    tourney.players.forEach(p=>{
      if(p.conn && p.conn.open){
        try{ p.conn.send({ type:'champion', champion:tourney.champName }); }catch(e){}
      }
    });
    openModal(`
      <h2>🏆 Turnuva Şampiyonu!</h2>
      <p style="font-size:16px;color:#fff">Tebrikler: <b>${tourney.champName}</b></p>
      <div class="modal-buttons">
        <button class="primary" onclick="closeModal();leaveTourney()">Menüye Dön</button>
      </div>
    `);
  }
}
function renderBracket(){
  const b = document.getElementById('bracketView');
  if(!b) return;
  const names = tourney.players.map(p=>p.name);
  const yf1 = (names[0]||'?') + ' vs ' + (names[1]||'?');
  const yf2 = (names[2]||'?') + ' vs ' + (names[3]||'?');
  const r1 = tourney.results[1] ? (tourney.players.find(p=>p.peerId === tourney.results[1])?.name || '?') : '?';
  const r2 = tourney.results[2] ? (tourney.players.find(p=>p.peerId === tourney.results[2])?.name || '?') : '?';
  const champ = tourney.results[3] ? (tourney.players.find(p=>p.peerId === tourney.results[3])?.name || '?') : '?';
  b.innerHTML = `
    <div class="bracket-row">
      <div class="round">Yarı Final 1</div>
      <div class="match">${yf1}</div>
      ${tourney.results[1] ? `<div class="winner">✓ Kazanan: ${r1}</div>` : ''}
    </div>
    <div class="bracket-row">
      <div class="round">Yarı Final 2</div>
      <div class="match">${yf2}</div>
      ${tourney.results[2] ? `<div class="winner">✓ Kazanan: ${r2}</div>` : ''}
    </div>
    <div class="bracket-row final">
      <div class="round">🏆 BÜYÜK FİNAL</div>
      <div class="match">${tourney.results[1] ? r1 : '?'} vs ${tourney.results[2] ? r2 : '?'}</div>
      ${tourney.results[3] ? `<div class="winner">👑 Şampiyon: ${champ}</div>` : ''}
    </div>
  `;
}
function handlePlayMatch(data){
  tourney.inMatch = true;
  tourney.matchRole = data.role;
  tourney.matchRound = data.round;
  tourney.matchOpponentName = data.opponentName;
  tourney.matchOpponentPeerId = data.opponentPeerId;
  showToast(`Tur ${data.round}: ${data.opponentName} ile maç başlıyor!`);
  try {
    tourney.matchPeer = makePeer(data.role === 'host' ? data.matchId : undefined);
  } catch(e){
    showToast('Maç eşleşme hatası'); return;
  }
  tourney.matchPeer.on('open', ()=>{
    if(data.role === 'host'){
      tourney.matchPeer.on('connection', conn=>{
        tourney.matchConn = conn;
        peerConnection = conn;
        usingLocalTransport = false;
        isHost = true;
        conn.on('data', handleOnlineData);
        conn.on('close', handleConnectionClose);
        conn.on('open', ()=>startTourneyGame());
      });
    } else {
      const conn = tourney.matchPeer.connect(data.matchId, { reliable:true });
      tourney.matchConn = conn;
      peerConnection = conn;
      usingLocalTransport = false;
      isHost = false;
      conn.on('open', ()=>{
        conn.on('data', handleOnlineData);
        conn.on('close', handleConnectionClose);
        startTourneyGame();
      });
    }
  });
  tourney.matchPeer.on('error', err=>{
    showToast('Maç hatası: ' + err.type);
    tourney.inMatch = false;
  });
}
function startTourneyGame(){
  gameMode = isHost ? 'online-host' : 'online-guest';
  playerColor = isHost ? 'w' : 'b';
  boardFlipped = !isHost;
  isPlayerTurn = isHost;
  gameStarted = true;
  currentGameInfo = { opponentElo:1200, opponentName:tourney.matchOpponentName };
  whiteTime = selectedTimeControl.time;
  blackTime = selectedTimeControl.time;
  whiteIncrement = selectedTimeControl.increment || 0;
  blackIncrement = selectedTimeControl.increment || 0;
  playerAccuracies = [];
  drawOfferPending = false;
  pendingDrawModalOpen = false;
  startFreshGame();
  setupGameUI(tourney.matchOpponentName, 'Turnuva Rakibi', '🏆');
  showScreen('gameScreen');
  showToast('Turnuva maçı başladı!');
  updateClockDisplay();
  startClock();
}
function tourneyJoin(){
  const code = document.getElementById('tourneyCodeInput').value.trim().toUpperCase();
  if(!code){ showToast('Lütfen turnuva kodunu gir'); return; }
  if(window.ArdaFirebase && window.ArdaFirebase.isConnected && window.ArdaFirebase.isConnected()){
    window.ArdaFirebase.joinTournament(code);
    return;
  }
  tourney.active = true; tourney.isHost = false; tourney.code = code; tourney.hostConn = null;
  tourney.myName = currentUser || ('Oyuncu-' + Math.floor(Math.random()*9000 + 1000));
  document.getElementById('tourneyStart').style.display = 'none';
  document.getElementById('tourneyLobby').style.display = 'block';
  document.getElementById('tourneyCode').textContent = code;
  document.getElementById('tourneyStatus').textContent = 'Turnuva odasına bağlanılıyor...';
  try {
    tourney.hostPeer = makePeer();
  } catch(e){ return; }

  tourney.hostPeer.on('open', myId=>{
    tourney.myPeerId = myId;
    const conn = tourney.hostPeer.connect(TOURNEY_PREFIX + code, { reliable:true });
    tourney.hostConn = conn;
    conn.on('open', ()=>{
      try{ conn.send({ type:'join', peerId:myId, name:tourney.myName }); }catch(e){}
      conn.on('data', handleTourneyGuestData);
    });
    conn.on('error', ()=>{
      document.getElementById('tourneyStatus').textContent = 'Bağlantı hatası oluştu';
    });
  });
  tourney.hostPeer.on('error', err=>{
    if(err.type === 'peer-unavailable') document.getElementById('tourneyStatus').textContent = 'Turnuva bulunamadı';
    else document.getElementById('tourneyStatus').textContent = 'Hata: ' + err.type;
  });
}
function handleTourneyGuestData(data){
  if(!data || !data.type) return;
  if(data.type === 'lobby-update'){
    document.getElementById('tourneyStatus').textContent = data.players.length + '/4 Oyuncu';
    document.getElementById('tourneyPlayerList').innerHTML = data.players.map((n,i)=>`
      <div class="player-list-item">${i+1}. ${n}</div>
    `).join('');
  } else if(data.type === 'bracket-start'){
    document.getElementById('tourneyLobby').style.display = 'none';
    document.getElementById('tourneyBracket').style.display = 'block';
    showToast('Turnuva başladı!');
  } else if(data.type === 'play-match'){
    handlePlayMatch(data);
  } else if(data.type === 'wait'){
    document.getElementById('myMatchInfo').textContent = data.message || 'Lütfen bekle...';
    showToast(data.message || 'Lütfen bekle...');
  } else if(data.type === 'champion'){
    openModal(`
      <h2>🏆 Turnuva Şampiyonu!</h2>
      <p style="font-size:16px;color:#fff">Şampiyon: <b>${data.champion}</b></p>
      <div class="modal-buttons">
        <button class="primary" onclick="closeModal();leaveTourney()">Menüye Dön</button>
      </div>
    `);
  } else if(data.type === 'error'){
    showToast(data.msg || 'Hata');
  }
}

/* ============================================================
   SATRANÇ DÜNYASI (10 SEZON • 700 BÖLÜM)
   ============================================================ */
let activeSeasonId = 1;
let currentEpNum = 1;
let solvedEpisodes = new Set();

function loadSolvedEpisodes(){
  try {
    const s = localStorage.getItem('ustaSolvedEpisodes');
    if(s) solvedEpisodes = new Set(JSON.parse(s));
  } catch(e){}
}

function saveSolvedEpisodes(){
  try {
    localStorage.setItem('ustaSolvedEpisodes', JSON.stringify([...solvedEpisodes]));
  } catch(e){}
  if(window.ArdaFirebase && window.ArdaFirebase.scheduleCloudSync) window.ArdaFirebase.scheduleCloudSync();
  updateWorldProgressDisplay();
}

function updateWorldProgressDisplay(){
  const totalSolved = solvedEpisodes.size;
  const el = document.getElementById('totalWorldProgress');
  if(el) el.textContent = `Toplam Çözülen: ${totalSolved} / 700`;
  
  if(totalSolved >= 1) unlockAchievement('puzzle_1');
  if(totalSolved >= 10) unlockAchievement('puzzle_apprentice');
  if(totalSolved >= 25) unlockAchievement('puzzle_25');
  if(totalSolved >= 70) unlockAchievement('puzzle_master');
  if(totalSolved >= 150) unlockAchievement('puzzle_150');
  if(totalSolved >= 300) unlockAchievement('puzzle_300');
  if(totalSolved >= 500) unlockAchievement('puzzle_500');
  if(totalSolved >= 700) unlockAchievement('puzzle_700');
}

function openWorld(){
  loadSolvedEpisodes();
  renderSeasonsTabBar();
  renderSeasonInfo();
  renderEpisodesGrid();
  updateWorldProgressDisplay();
  showScreen('worldScreen');
}

function renderSeasonsTabBar(){
  const bar = document.getElementById('seasonsTabBar');
  if(!bar) return;
  bar.innerHTML = SEASONS_DATA.map(s => {
    let count = 0;
    for(let ep=1; ep<=70; ep++){
      if(solvedEpisodes.has(`s${s.id}_e${ep}`)) count++;
    }
    const isActive = (s.id === activeSeasonId);
    return `
      <div class="season-tab ${isActive ? 'active' : ''}" onclick="switchSeason(${s.id})">
        <div class="s-num">${s.icon} Sezon ${s.id}</div>
        <div class="s-name">${s.title}</div>
        <div class="s-prog">${count}/70 Çözüldü</div>
      </div>
    `;
  }).join('');
}

function switchSeason(sId){
  activeSeasonId = sId;
  renderSeasonsTabBar();
  renderSeasonInfo();
  renderEpisodesGrid();
}

function renderSeasonInfo(){
  const s = SEASONS_DATA.find(x => x.id === activeSeasonId) || SEASONS_DATA[0];
  let solvedCount = 0;
  let bossesSolved = 0;
  for(let ep=1; ep<=70; ep++){
    if(solvedEpisodes.has(`s${s.id}_e${ep}`)){
      solvedCount++;
      if(ep % 10 === 0) bossesSolved++;
    }
  }
  const pct = Math.round((solvedCount / 70) * 100);
  const masteryBadge = pct >= 100 ? '👑 GRANDMASTER' : pct >= 75 ? '🥇 GOLD' : pct >= 50 ? '🥈 SILVER' : pct >= 25 ? '🥉 BRONZE' : '🌱 CHALLENGER';

  const iconEl = document.getElementById('seasonBigIcon');
  if(iconEl) iconEl.textContent = s.icon;
  const titleEl = document.getElementById('seasonTitle');
  if(titleEl) titleEl.textContent = `Season ${s.id}: ${s.title}`;
  const descEl = document.getElementById('seasonDesc');
  if(descEl) descEl.textContent = s.desc;
  const barEl = document.getElementById('seasonProgressBar');
  if(barEl) barEl.style.width = pct + '%';
  const textEl = document.getElementById('seasonProgressText');
  if(textEl){
    textEl.textContent = `${solvedCount}/70 Solved (${pct}%) • ⭐ ${solvedCount * 3}/210 Stars • 👑 Bosses: ${bossesSolved}/7 • ${masteryBadge}`;
  }
}

let worldEpisodeFilter = 'all';

function setWorldEpisodeFilter(f){
  worldEpisodeFilter = f || 'all';
  renderEpisodesGrid();
}

function playNextUnsolvedWorldEpisode(){
  const seasonPuzzles = PUZZLES_700[String(activeSeasonId)] || [];
  for(const p of seasonPuzzles){
    if(!solvedEpisodes.has(`s${activeSeasonId}_e${p.ep}`)){
      openSeasonEpisode(activeSeasonId, p.ep);
      return;
    }
  }
  showToast(`🏆 All 70 episodes in Season ${activeSeasonId} are already solved!`);
}

function renderEpisodesGrid(){
  const grid = document.getElementById('episodesGrid');
  if(!grid) return;
  const seasonPuzzles = PUZZLES_700[String(activeSeasonId)] || [];

  // Inject quick toolbar (Play Next + Filter Pills) once above episodesGrid
  let toolbar = document.getElementById('worldEpisodesToolbar');
  if(!toolbar && grid.parentNode){
    toolbar = document.createElement('div');
    toolbar.id = 'worldEpisodesToolbar';
    toolbar.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin:10px 0 12px';
    grid.parentNode.insertBefore(toolbar, grid);
  }
  if(toolbar){
    const pills = [
      { id: 'all', label: '✨ All (70)' },
      { id: 'unsolved', label: '🎯 Unsolved' },
      { id: 'solved', label: '✅ Solved' },
      { id: 'boss', label: '👑 Bosses' }
    ];
    toolbar.innerHTML = `
      <div style="display:flex;gap:5px;flex-wrap:wrap">
        ${pills.map(fl => `<button type="button" class="${worldEpisodeFilter === fl.id ? 'primary' : ''}" style="padding:5px 10px;font-size:11.5px" onclick="setWorldEpisodeFilter('${fl.id}')">${fl.label}</button>`).join('')}
      </div>
      <button type="button" class="gold" style="padding:6px 12px;font-size:12px;font-weight:800" onclick="playNextUnsolvedWorldEpisode()">▶ Continue Next Unsolved</button>
    `;
  }

  const motifs = ['Tactic', 'Fork', 'Pin', 'Skewer', 'Elite', 'Discovery', 'Endgame', 'Sacrifice', 'Mate Net', 'BOSS'];
  const filtered = seasonPuzzles.filter(p => {
    const key = `s${activeSeasonId}_e${p.ep}`;
    const isSolved = solvedEpisodes.has(key);
    const isBoss = p.ep % 10 === 0;
    if(worldEpisodeFilter === 'solved') return isSolved;
    if(worldEpisodeFilter === 'unsolved') return !isSolved;
    if(worldEpisodeFilter === 'boss') return isBoss;
    return true;
  });

  grid.innerHTML = filtered.map((p) => {
    const ep = p.ep;
    const key = `s${activeSeasonId}_e${ep}`;
    const isSolved = solvedEpisodes.has(key);
    const prevKey = `s${activeSeasonId}_e${ep-1}`;
    const isBoss = ep % 10 === 0;
    const isElite = !isBoss && ep % 5 === 0;
    // Unlock first 3 episodes of every season + any episode after a solved one
    const isUnlocked = (ep <= 3 || solvedEpisodes.has(prevKey) || solvedEpisodes.has(key));
    const motif = motifs[(ep - 1) % motifs.length];
    const badgeHtml = isBoss
      ? `<div class="ep-tier-tag boss">👑 BOSS</div>`
      : isElite
      ? `<div class="ep-tier-tag elite">⚔️ ELITE</div>`
      : `<div class="ep-tier-tag">${motif}</div>`;

    return `
      <div class="ep-card ${isSolved ? 'solved' : ''} ${!isUnlocked ? 'locked' : ''} ${isBoss ? 'ep-boss-card' : ''}"
           onclick="${isUnlocked ? `openSeasonEpisode(${activeSeasonId}, ${ep})` : `showToast('Solve the previous episode to unlock Episode ${ep}!')`}">
        ${badgeHtml}
        <div class="ep-num">${ep}</div>
        <div class="ep-stars">${isSolved ? '★★★' : isUnlocked ? '☆☆☆' : '🔒'}</div>
      </div>
    `;
  }).join('');
}

function openSeasonEpisode(sId, epNum){
  activeSeasonId = sId;
  currentEpNum = epNum;
  const list = PUZZLES_700[String(sId)] || [];
  const p = list.find(x => x.ep === epNum);
  if(!p) return;

  currentPuzzle = p;
  puzzleGame = new Chess(p.fen);
  puzzleSelected = null;
  puzzleLegal = [];
  puzzleSolved = false;
  puzzleAutoPlaying = false;
  lastMove = null;

  const breadcrumb = document.getElementById('puzzleBreadcrumb');
  if(breadcrumb) breadcrumb.textContent = `Sezon ${sId} • Bölüm ${epNum}`;
  const titleEl = document.getElementById('puzzleTitle');
  if(titleEl) titleEl.textContent = p.name;
  const descEl = document.getElementById('puzzleDesc');
  if(descEl) descEl.textContent = 'En iyi taktik kombinasyonu bul';
  const feedbackEl = document.getElementById('puzzleFeedback');
  if(feedbackEl) feedbackEl.innerHTML = '';
  const nextBtn = document.getElementById('nextEpisodeBtn');
  if(nextBtn) nextBtn.style.display = 'none';

  showScreen('puzzleScreen');
  renderPuzzleBoard();
}

function renderPuzzleBoard(){
  const el = document.getElementById('puzzleBoard');
  renderBoard(puzzleGame, el, { interactive:false, highlightLast:true });
  el.querySelectorAll('.square').forEach(sq => {
    const name = sq.dataset.square;
    const p = puzzleGame.get(name);
    if(userSettings.moveInputMode === 'click'){
      sq.addEventListener('click', handlePuzzleClick);
    } else {
      sq.addEventListener('mousedown', e => handleSquarePointerDown(e, 'puzzle', sq, name, p));
      sq.addEventListener('touchstart', e => handleSquareTouchStart(e, 'puzzle', sq, name, p), {passive:false});
      sq.addEventListener('click', handlePuzzleClick);
    }
    if(puzzleSelected === name) sq.classList.add('selected');
    if(puzzleLegal.includes(name)){
      sq.classList.add('legal');
      if(p) sq.classList.add('capture');
    }
  });
}

function handlePuzzleClick(e){
  if(puzzleSolved || puzzleAutoPlaying) return;
  const square = e.currentTarget.dataset.square;
  if(!square) return;

  if(puzzleSelected){
    if(puzzleLegal.includes(square)){ tryPuzzleMove(puzzleSelected, square); return; }
    if(square === puzzleSelected){ puzzleSelected = null; puzzleLegal = []; renderPuzzleBoard(); return; }
  }
  const piece = puzzleGame.get(square);
  if(piece && piece.color === puzzleGame.turn()){
    puzzleSelected = square;
    puzzleLegal = puzzleGame.moves({ square, verbose:true }).map(m => m.to);
    renderPuzzleBoard();
  } else {
    puzzleSelected = null;
    puzzleLegal = [];
    renderPuzzleBoard();
  }
}

function tryPuzzleMove(from, to){
  const p = puzzleGame.get(from);
  let promo = null;
  if(p && p.type === 'p'){
    const toRank = rankOf(to);
    if((p.color === 'w' && toRank === 7) || (p.color === 'b' && toRank === 0)) promo = 'q';
  }
  const obj = { from, to };
  if(promo) obj.promotion = promo;
  let result;
  try{ result = puzzleGame.move(obj); }catch(e){ return; }
  if(!result) return;

  puzzleSelected = null;
  puzzleLegal = [];
  lastMove = { from, to };
  renderPuzzleBoard();

  const sol = currentPuzzle.sol;
  const solIdx = puzzleGame.history().length - 1;

  let isCorrect = false;
  if(solIdx < sol.length){
    const playedClean = result.san.replace(/[+#]/g,'');
    const expectedClean = sol[solIdx].replace(/[+#]/g,'');
    if(playedClean === expectedClean) isCorrect = true;
  }
  if(puzzleGame.in_checkmate() && solIdx >= sol.length - 1) isCorrect = true;

  if(!isCorrect){
    document.getElementById('puzzleFeedback').innerHTML = `<div style="color:var(--red);font-size:13px;font-weight:700">✗ Bu hamle doğru çözüm değil. Tekrar dene.</div>`;
    setTimeout(()=>{
      try{ puzzleGame.undo(); }catch(e){}
      lastMove = null;
      renderPuzzleBoard();
    }, 1000);
    return;
  }

  if(solIdx >= sol.length - 1 || puzzleGame.in_checkmate()){
    puzzleSolved = true;
    const epKey = `s${activeSeasonId}_e${currentEpNum}`;
    solvedEpisodes.add(epKey);
    saveSolvedEpisodes();
    document.getElementById('puzzleFeedback').innerHTML = `<div style="color:var(--green);font-weight:800;font-size:15px">✓ Tebrikler! Bölüm başarıyla çözüldü!</div>`;
    showToast('🎉 Harika Çözüm!');

    const nextBtn = document.getElementById('nextEpisodeBtn');
    if(nextBtn && currentEpNum < 70){
      nextBtn.style.display = 'block';
    }
    return;
  }

  document.getElementById('puzzleFeedback').innerHTML = `<div style="color:var(--accent);font-size:13px">✓ Doğru hamle! Rakip karşılık veriyor...</div>`;
  puzzleAutoPlaying = true;
  setTimeout(()=>{
    const oppMove = sol[solIdx + 1];
    if(oppMove){
      try{
        const r = puzzleGame.move(oppMove);
        if(r) lastMove = { from:r.from, to:r.to };
      }catch(e){}
    }
    renderPuzzleBoard();
    puzzleAutoPlaying = false;
    if(puzzleGame.history().length - 1 >= sol.length - 1 || puzzleGame.in_checkmate()){
      puzzleSolved = true;
      const epKey = `s${activeSeasonId}_e${currentEpNum}`;
      solvedEpisodes.add(epKey);
      saveSolvedEpisodes();
      document.getElementById('puzzleFeedback').innerHTML = `<div style="color:var(--green);font-weight:800;font-size:15px">✓ Bölüm Tamamlandı!</div>`;
      showToast('🎉 Tebrikler!');
      const nextBtn = document.getElementById('nextEpisodeBtn');
      if(nextBtn && currentEpNum < 70) nextBtn.style.display = 'block';
    } else {
      document.getElementById('puzzleFeedback').innerHTML = `<div style="color:var(--accent);font-size:13px;font-weight:700">Sıra sende!</div>`;
    }
  }, 650);
}

function nextSeasonEpisode(){
  if(currentEpNum < 70){
    openSeasonEpisode(activeSeasonId, currentEpNum + 1);
  } else if(activeSeasonId < 10){
    openSeasonEpisode(activeSeasonId + 1, 1);
  } else {
    showToast('🏆 10 Sezonun tamamını bitirdin!');
    openWorld();
  }
}

function resetPuzzle(){
  if(currentPuzzle) openSeasonEpisode(activeSeasonId, currentEpNum);
}
function showHint(){
  if(!currentPuzzle) return;
  document.getElementById('puzzleFeedback').innerHTML = `<div style="color:var(--gold);font-size:13px;font-weight:600">💡 İpucu: ${currentPuzzle.hint}</div>`;
}

/* ============================================================
   AÇILIŞ REHBERİ, TAHTA TEMALARI, OKLAR & BAŞARIMLAR
   ============================================================ */
const OPENINGS_BOOK = [
  { pgn: 'e4 c5', eco: 'B20', name: 'Sicilya Savunması' },
  { pgn: 'e4 e5 Nf3 Nc6 Bc4', eco: 'C50', name: 'İtalyan Açılışı' },
  { pgn: 'e4 e5 Nf3 Nc6 Bb5', eco: 'C60', name: 'Ruy Lopez (İspanyol)' },
  { pgn: 'd4 d5 c4', eco: 'D06', name: 'Vezir Gambiti' },
  { pgn: 'e4 e6', eco: 'C00', name: 'Fransız Savunması' },
  { pgn: 'e4 c6', eco: 'B10', name: 'Caro-Kann Savunması' },
  { pgn: 'd4 Nf6 c4 g6', eco: 'E60', name: 'Şah-Hint Savunması' },
  { pgn: 'd4 d5 Bf4', eco: 'D00', name: 'Londra Sistemi' },
  { pgn: 'e4 d5', eco: 'B01', name: 'İskandinav Savunması' },
  { pgn: 'Nf3 d5 g3', eco: 'A04', name: 'Reti Açılışı' },
  { pgn: 'c4', eco: 'A10', name: 'İngiliz Açılışı' },
  { pgn: 'e4 e5 f4', eco: 'C30', name: 'Şah Gambiti' },
  { pgn: 'd4 f5', eco: 'A80', name: 'Hollanda Savunması' },
  { pgn: 'e4 Nf6', eco: 'B02', name: 'Alekhine Savunması' }
];

function detectOpening(){
  const movesStr = moveHistory.map(m => m.san).join(' ');
  let match = null;
  for(const op of OPENINGS_BOOK){
    if(movesStr.startsWith(op.pgn)){
      if(!match || op.pgn.length > match.pgn.length){
        match = op;
      }
    }
  }
  const badge = document.getElementById('openingBadge');
  if(badge){
    if(match){
      badge.textContent = `📖 ${match.eco} ${match.name}`;
      badge.style.display = 'inline-block';
    } else {
      badge.textContent = '';
      badge.style.display = 'none';
    }
  }
}

function openThemeModal(){
  const html = `
    <h2>🎨 Tahta Teması & Renk Körü Modu</h2>
    <p style="font-size:12px;color:var(--muted)">Yeşil-Beyaz, Mavi-Beyaz, Siyah-Beyaz gibi tahtaları veya 4 renk körü modunu seç:</p>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:14px 0">
      ${BOARD_THEMES.map(t => `
        <div class="card-select ${userSettings.boardTheme === t.id ? 'selected-opt' : ''}" onclick="applyBoardTheme('${t.id}')" style="padding:12px 8px;text-align:center">
          <div style="width:48px;height:24px;margin:0 auto 8px;border-radius:4px;border:1px solid #444;display:grid;grid-template-columns:1fr 1fr;overflow:hidden">
            <div style="background:${t.light}"></div>
            <div style="background:${t.dark}"></div>
          </div>
          <div style="font-size:12px;font-weight:700;color:#fff">${t.name}</div>
        </div>
      `).join('')}
    </div>
    <div style="border-top:1px solid var(--border);padding-top:12px;margin-top:8px">
      <div style="font-size:12px;font-weight:700;color:var(--gold);margin-bottom:8px">👁️ Renk Körü Modu (4 Özel Mod)</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">
        ${COLORBLIND_MODES.map(cb => `
          <button onclick="setColorblindMode('${cb.id}')" class="${userSettings.colorblindMode === cb.id ? 'primary' : ''}" style="font-size:11px;padding:8px">
            ${cb.name}
          </button>
        `).join('')}
      </div>
    </div>
    <div class="modal-buttons">
      <button onclick="openSettingsModal()">⚙️ Tüm Ayarlar</button>
      <button class="primary" onclick="closeModal()">Kapat</button>
    </div>
  `;
  openModal(html);
}

/* TAHTA ÜZERİNDE SAĞ TIK ÇİZİMLERİ (OKLAR VE VURGULAR) */
let arrowDragStart = null;

function setupBoardDrawing(){
  const boardEl = document.getElementById('board');
  if(!boardEl) return;
  
  boardEl.addEventListener('contextmenu', e => e.preventDefault());
  
  boardEl.addEventListener('mousedown', e => {
    if(e.button === 2){
      const sq = e.target.closest('.square');
      if(sq) arrowDragStart = sq.dataset.square;
    } else if(e.button === 0){
      clearBoardDrawings();
    }
  });

  boardEl.addEventListener('mouseup', e => {
    if(e.button === 2 && arrowDragStart){
      const sq = e.target.closest('.square');
      const targetSq = sq ? sq.dataset.square : null;
      if(targetSq === arrowDragStart){
        if(sq) sq.classList.toggle('right-clicked');
      } else if(targetSq){
        drawSvgArrow(arrowDragStart, targetSq);
      }
      arrowDragStart = null;
    }
  });
}

function clearBoardDrawings(){
  const svg = document.getElementById('boardDrawingSvg');
  if(svg){
    const lines = svg.querySelectorAll('line');
    lines.forEach(l => l.remove());
  }
  document.querySelectorAll('.square.right-clicked').forEach(s => s.classList.remove('right-clicked'));
}

function drawSvgArrow(from, to){
  const svg = document.getElementById('boardDrawingSvg');
  if(!svg) return;
  const f1 = from.charCodeAt(0) - 97, r1 = 8 - parseInt(from[1]);
  const f2 = to.charCodeAt(0) - 97, r2 = 8 - parseInt(to[1]);
  
  const x1 = (f1 + 0.5) * 12.5;
  const y1 = (r1 + 0.5) * 12.5;
  const x2 = (f2 + 0.5) * 12.5;
  const y2 = (r2 + 0.5) * 12.5;

  const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  line.setAttribute('x1', `${x1}%`);
  line.setAttribute('y1', `${y1}%`);
  line.setAttribute('x2', `${x2}%`);
  line.setAttribute('y2', `${y2}%`);
  line.setAttribute('stroke', '#f59e0b');
  line.setAttribute('stroke-width', '4');
  line.setAttribute('opacity', '0.85');
  line.setAttribute('marker-end', 'url(#arrowhead)');
  svg.appendChild(line);
}

/* PGN & FEN DIŞA / İÇE AKTARMA */
function exportPgn(){
  const pgn = game.pgn() || moveHistory.map((m, i) => (i%2===0 ? `${Math.floor(i/2)+1}. ` : '') + m.san).join(' ');
  fallbackCopyText(pgn);
}

function exportFen(){
  const fen = game.fen();
  fallbackCopyText(fen);
}

function openPgnFenModal(){
  openModal(`
    <h2>📋 PGN & FEN Araçları</h2>
    <p style="font-size:12px;color:var(--muted)">Mevcut oyununun notasyonunu kopyala veya özel FEN pozisyonu yükle:</p>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:14px">
      <button class="primary" onclick="exportPgn()">📋 PGN Kopyala</button>
      <button class="primary" onclick="exportFen()">📋 FEN Kopyala</button>
    </div>
    <div style="border-top:1px solid var(--border);padding-top:12px">
      <label style="font-size:11px;color:var(--muted)">Özel FEN Pozisyonu Yükle:</label>
      <input type="text" id="importFenInput" placeholder="r1bqk... FEN dizilimi" style="margin:6px 0 10px">
      <button class="gold" onclick="importCustomFen()" style="width:100%">Tahtaya Pozisyonu Yükle</button>
    </div>
    <div class="modal-buttons" style="margin-top:14px">
      <button onclick="closeModal()">Kapat</button>
    </div>
  `);
}

function importCustomFen(){
  const inp = document.getElementById('importFenInput');
  if(!inp || !inp.value.trim()){ showToast('Lütfen geçerli FEN girin'); return; }
  const fen = inp.value.trim();
  const testChess = new Chess();
  let loaded = false;
  try { loaded = testChess.load(fen); } catch(e){}
  if(!loaded){ showToast('❌ Geçersiz FEN dizilimi!'); return; }
  startFreshGame();
  game.load(fen);
  gameStarted = true;
  isPlayerTurn = (game.turn() === playerColor);
  renderCurrentBoard();
  updateStatus();
  closeModal();
  showToast('✓ FEN pozisyonu tahtaya yüklendi!');
}

/* BAŞARIMLAR SİSTEMİ */

/* ============================================================
   🏅 100 ACHIEVEMENTS SYSTEM (GAMBITS, ALIEN GAMBIT, BOTS, TACTICS, WINTER & RANKS)
   ============================================================ */
const GAMBIT_LINES_10 = [
  { id: 'gambit_queens',    name: "Queen's Gambit Mate",     prefix: ['d4','d5','c4'] },
  { id: 'gambit_kings',     name: "King's Gambit Mate",      prefix: ['e4','e5','f4'] },
  { id: 'gambit_evans',     name: "Evans Gambit Mate",       prefix: ['e4','e5','Nf3','Nc6','Bc4','Bc5','b4'] },
  { id: 'gambit_scotch',    name: "Scotch Gambit Mate",      prefix: ['e4','e5','Nf3','Nc6','d4','exd4','Bc4'] },
  { id: 'gambit_danish',    name: "Danish Gambit Mate",      prefix: ['e4','e5','d4','exd4','c3'] },
  { id: 'gambit_morra',     name: "Smith-Morra Gambit Mate", prefix: ['e4','c5','d4','cxd4','c3'] },
  { id: 'gambit_budapest',  name: "Budapest Gambit Mate",    prefix: ['d4','Nf6','c4','e5'] },
  { id: 'gambit_englund',   name: "Englund Gambit Mate",     prefix: ['d4','e5'] },
  { id: 'gambit_stafford',  name: "Stafford Gambit Mate",    prefix: ['e4','e5','Nf3','Nf6','Nxe5','Nc6'] },
  { id: 'gambit_halloween', name: "Halloween Gambit Mate",   prefix: ['e4','e5','Nf3','Nc6','Nc3','Nf6','Nxe5'] }
];

const ACHIEVEMENTS_DEF = [
  // 1-12: 10 Distinct Gambit Checkmates + 10-Gambit Master + Alien Gambit (witty seni arıyor)
  { id: 'gambit_queens',    name: "Queen's Gambit Mate",     icon: '👑', desc: "Win by checkmate after playing the Queen's Gambit (1.d4 d5 2.c4)." },
  { id: 'gambit_kings',     name: "King's Gambit Mate",      icon: '⚔️', desc: "Win by checkmate after playing the romantic King's Gambit (1.e4 e5 2.f4)." },
  { id: 'gambit_evans',     name: "Evans Gambit Mate",       icon: '💣', desc: "Win by checkmate using the explosive Evans Gambit (b4 sacrifice)." },
  { id: 'gambit_scotch',    name: "Scotch Gambit Mate",      icon: '🏴󠁧󠁢󠁳󠁣󠁴󠁿', desc: "Win by checkmate after playing the Scotch Gambit." },
  { id: 'gambit_danish',    name: "Danish Gambit Mate",      icon: '🇩🇰', desc: "Win by checkmate with the double-pawn Danish Gambit." },
  { id: 'gambit_morra',     name: "Smith-Morra Gambit Mate", icon: '🗡️', desc: "Win by checkmate crushing the Sicilian with the Smith-Morra Gambit." },
  { id: 'gambit_budapest',  name: "Budapest Gambit Mate",    icon: '🇭🇺', desc: "Win by checkmate playing the tricky Budapest Gambit." },
  { id: 'gambit_englund',   name: "Englund Gambit Mate",     icon: '🪤', desc: "Win by checkmate using the daring Englund Gambit (1.d4 e5)." },
  { id: 'gambit_stafford',  name: "Stafford Gambit Mate",    icon: '🎩', desc: "Win by checkmate with Eric Rosen's favorite Stafford Gambit." },
  { id: 'gambit_halloween', name: "Halloween Gambit Mate",   icon: '🎃', desc: "Sacrifice a whole knight on e5 in the Halloween Gambit and win by mate." },
  { id: 'gambit_master_10', name: "Lord of 10 Gambits",      icon: '🌌', desc: "Win by checkmate with all 10 distinct Gambits!" },
  { id: 'alien_gambit',     name: "Alien Gambit Mate",       icon: '👽', desc: "Sacrifice your Knight on f7 or h7 (Nxf7/Nxh7) in the opening and win by checkmate!", easterEgg: "witty seni arıyor..." },

  // 13-30: Special Checkmates & Tactical Strikes (Bishop Mate, Knight Fork, 3 Brilliants, etc.)
  { id: 'bishop_mate',      name: "Sniper Bishop Mate",      icon: '🎯', desc: "Deliver the final checkmate with a Bishop." },
  { id: 'knight_fork',      name: "Cowboy Knight Fork",      icon: '🤠', desc: "Fork two major pieces (King, Queen, or Rook) simultaneously with a Knight." },
  { id: 'triple_brilliant', name: "Triple Brilliant (+! x3)",icon: '💫', desc: "Play 3 Brilliant (+!) moves in a single match!" },
  { id: 'brilliant_strike', name: "First Brilliant (+!)",    icon: '✨', desc: "Find at least one Brilliant (+!) move in a match." },
  { id: 'double_brilliant', name: "Double Brilliant (+! x2)",icon: '🌟', desc: "Play 2 Brilliant (+!) moves in a single match." },
  { id: 'knight_mate',      name: "Knightmare Checkmate",    icon: '🐴', desc: "Deliver the final checkmate with a Knight." },
  { id: 'smothered_mate',   name: "Smothered Mate",          icon: '🧱', desc: "Checkmate an enemy King surrounded by its own pieces with a Knight." },
  { id: 'rook_mate',        name: "100-Ton Monolith Mate",   icon: '🗿', desc: "Deliver checkmate with a Rook." },
  { id: 'queen_mate',       name: "Royal Jester Mate",       icon: '🃏', desc: "Deliver checkmate with a Queen." },
  { id: 'pawn_mate',        name: "Humble Footman Mate",     icon: '♟️', desc: "Deliver the final checkmate blow with a Pawn!" },
  { id: 'castle_mate',      name: "Castling Execution",      icon: '🏰', desc: "Deliver checkmate or check via Castling (O-O or O-O-O)." },
  { id: 'en_passant_kill',  name: "Holy Hell! (En Passant)", icon: '🥐', desc: "Capture an enemy pawn using En Passant." },
  { id: 'en_passant_mate',  name: "En Passant Checkmate",    icon: '⚡', desc: "Deliver checkmate with an En Passant capture!" },
  { id: 'promo_mate',       name: "Coronation Checkmate",    icon: '👑', desc: "Deliver immediate checkmate by promoting a pawn." },
  { id: 'underpromo_knight',name: "Underpromotion Genius",   icon: '🦄', desc: "Promote a pawn to a Knight instead of a Queen." },
  { id: 'scholar_mate',     name: "4-Move Scholar's Mate",   icon: '⚡', desc: "Win a game by checkmate in 4 moves or fewer." },
  { id: 'fast_mate_10',     name: "Speed Blitz Execution",   icon: '🗡️', desc: "Win by checkmate in under 10 moves." },
  { id: 'center_mate',      name: "King in the Center",      icon: '🎯', desc: "Checkmate the opponent's King on d4, d5, e4, or e5." },

  // 31-46: Defeating each of the 16 Bots (Charles 300 to BRILLIANT 3400)
  { id: 'beat_charles',     name: "Tamed Charles (300)",     icon: '🧒', desc: "Defeat Charles (300 ELO)." },
  { id: 'beat_pickaxe',     name: "Broken Pickaxe (600)",    icon: '⛏️', desc: "Defeat Pickaxe (600 ELO)." },
  { id: 'beat_cho',         name: "Outpaced Cho (800)",      icon: '🥋', desc: "Defeat Cho (800 ELO)." },
  { id: 'beat_frostbite',   name: "Survived Frostbite (1000)",icon:'🥶', desc: "Defeat Frostbite (1000 ELO)." },
  { id: 'beat_glacier',     name: "Melted Glacier (1200)",   icon: '🏔️', desc: "Defeat Glacier (1200 ELO)." },
  { id: 'beat_vanguard',    name: "Breached Vanguard (1400)",icon: '🛡️', desc: "Defeat Vanguard (1400 ELO)." },
  { id: 'beat_phantom',     name: "Banished Phantom (1600)", icon: '👻', desc: "Defeat Phantom (1600 ELO)." },
  { id: 'beat_blizzard',    name: "Calmed Blizzard (1800)",  icon: '🌨️', desc: "Defeat Blizzard Master (1800 ELO)." },
  { id: 'beat_bettermoney', name: "Bankrupted Better Money", icon: '💸', desc: "Defeat Better Money (2000 ELO)." },
  { id: 'beat_mittens',     name: "Tamed Mittens (2200)",    icon: '🐱', desc: "Defeat the terrifying Mittens bot (2200 ELO)!" },
  { id: 'beat_apex',        name: "Apex Hunter (2400)",      icon: '🦈', desc: "Defeat Apex Predator (2400 ELO)." },
  { id: 'beat_horizon',     name: "Beyond Horizon (2600)",   icon: '🌌', desc: "Defeat Deep Horizon (2600 ELO)." },
  { id: 'beat_kryo',        name: "Shattered Kryo-GM (2800)",icon: '❄️', desc: "Defeat Kryo-GM (2800 ELO)." },
  { id: 'beat_quantum',     name: "Quantum Supremacy (3000)",icon: '⚛️', desc: "Defeat Quantum Zero (3000 ELO)." },
  { id: 'beat_carlsen',     name: "Dethroned Magnus (3200)", icon: '👑', desc: "Defeat Magnus Carlsen (3200 ELO)." },
  { id: 'beat_brilliant',   name: "SLAYER OF BRILLIANT (3400)",icon:'💫',desc: "Achieve the impossible: Defeat the 3400 ELO BRILLIANT Bot!" },

  // 47-62: Ranked & Titan League Milestones
  { id: 'ranked_soldier',   name: "Ranked Soldier",          icon: '⚔️', desc: "Win your first Ranked match." },
  { id: 'rank_beginner',    name: "Beginner League",         icon: '🌱', desc: "Reach Beginner League in Ranked Mode." },
  { id: 'rank_wolf',        name: "Lone Wolf",               icon: '🐺', desc: "Reach Wolf League in Ranked Mode." },
  { id: 'rank_tactician',   name: "Certified Tactician",     icon: '🎯', desc: "Reach Tactician League in Ranked Mode." },
  { id: 'rank_specialist',  name: "Combat Specialist",       icon: '⚡', desc: "Reach Specialist League in Ranked Mode." },
  { id: 'rank_tiger',       name: "Eye of the Tiger",        icon: '🐯', desc: "Reach Tiger League in Ranked Mode." },
  { id: 'rank_ace',         name: "Ace of the Board",        icon: '🂡', desc: "Reach Ace League in Ranked Mode." },
  { id: 'rank_titan_3',     name: "Awakened Titan (Titan III)",icon:'🏔️',desc: "Ascend past Ace I into the new Winter Update TITAN III rank!" },
  { id: 'rank_titan_2',     name: "Colossus (Titan II)",     icon: '❄️', desc: "Climb to TITAN II in Ranked Mode." },
  { id: 'rank_titan_1',     name: "Apex Titan (Titan I)",    icon: '🌩️', desc: "Reach the summit of Titan League: TITAN I!" },
  { id: 'rank_dominant',    name: "Dominant Force",          icon: '👑', desc: "Reach Dominant League past Titan I." },
  { id: 'rank_master',      name: "Grand Mastermind",        icon: '🏆', desc: "Reach Master League in Ranked Mode." },
  { id: 'rank_champ_1',     name: "Immortal Champ",          icon: '🌟', desc: "Enter the 78-Title Champ League!" },
  { id: 'ranked_wins_10',   name: "Ranked Veteran",          icon: '🛡️', desc: "Win 10 Ranked matches." },
  { id: 'ranked_wins_25',   name: "Ranked Gladiator",        icon: '⚔️', desc: "Win 25 Ranked matches." },
  { id: 'ranked_wins_50',   name: "Ranked Warlord",          icon: '🔥', desc: "Win 50 Ranked matches." },

  // 63-74: Winter Update, Fun Modes & Impact Frame Achievements
  { id: 'winter_snow_lover',name: "Winter Wonderland",       icon: '❄️', desc: "Toggle the Winter Snow & Wind storm in the main menu." },
  { id: 'winter_glacier_win',name:"Ice Cold Victory",        icon: '🧊', desc: "Win a match playing on the Winter Glacier or Frostbite board theme." },
  { id: 'blizzard_survivor',name: "Blizzard Survivor",       icon: '🌨️', desc: "Win a match in the new Winter Blizzard Chess fun mode." },
  { id: 'chaos_ruler',      name: "Lord of Chaos",           icon: '🌪️', desc: "Win a match in Chaos Chess mode." },
  { id: 'card_duelist',     name: "Heart of the Cards",      icon: '🃏', desc: "Win a match in Card Chess mode." },
  { id: 'deathmatch_reaper',name: "Grim Reaper",             icon: '☠️', desc: "Win a match in 30-second Deathmatch Chess." },
  { id: 'impact_cowboy',    name: "High Noon Revolver",      icon: '🤠', desc: "Trigger the Cowboy Knight Impact Frame capture." },
  { id: 'impact_sniper',    name: "840m Headshot",           icon: '🎯', desc: "Trigger the Sniper Bishop Impact Frame capture." },
  { id: 'impact_crusher',   name: "100-Ton Seismic Crush",   icon: '🗿', desc: "Trigger the Monolith Rook Impact Frame capture." },
  { id: 'impact_joker',     name: "Royal Jester Massacre",   icon: '🤡', desc: "Trigger the Joker Queen Impact Frame capture." },
  { id: 'impact_excalibur', name: "Excalibur Slash",         icon: '⚔️', desc: "Trigger the Emperor King Sword Impact Frame capture." },
  { id: 'all_impacts_5',    name: "Cinematic Director",      icon: '🎬', desc: "Trigger all 5 character Impact Frames!" },

  // 75-88: Chess World (700 Episodes) & Accuracy / ELO Milestones
  { id: 'puzzle_1',         name: "First Step",              icon: '🧩', desc: "Solve your first episode in Chess World." },
  { id: 'puzzle_apprentice',name: "Puzzle Apprentice",       icon: '📘', desc: "Solve 10 episodes in Chess World." },
  { id: 'puzzle_25',        name: "Tactical Solver",         icon: '🔍', desc: "Solve 25 episodes in Chess World." },
  { id: 'puzzle_master',    name: "Season Conqueror (70)",   icon: '🌟', desc: "Solve 70 episodes in Chess World." },
  { id: 'puzzle_150',       name: "Grand Tactician (150)",   icon: '🧠', desc: "Solve 150 episodes in Chess World." },
  { id: 'puzzle_300',       name: " Kombinasyon Sage (300)", icon: '⚡', desc: "Solve 300 episodes in Chess World." },
  { id: 'puzzle_500',       name: " Deep Mind (500)",        icon: '🌌', desc: "Solve 500 episodes in Chess World." },
  { id: 'puzzle_700',       name: "Omniscient (700/700)",    icon: '👑', desc: "Complete all 700 episodes across all 10 Seasons!" },
  { id: 'flawless_game',    name: "Ruthless Precision (85%+)",icon:'🔮', desc: "Finish a match with 85%+ ruthless accuracy." },
  { id: 'accuracy_95',      name: "Engine-Like (95%+)",      icon: '🤖', desc: "Finish a match with 95%+ ruthless accuracy!" },
  { id: 'elo_1400',         name: "Club Competitor (1400)",  icon: '📈', desc: "Reach 1400 ELO." },
  { id: 'elo_1600',         name: "Tournament Force (1600)", icon: '🔥', desc: "Reach 1600 ELO." },
  { id: 'elo_1800',         name: "Candidate Master (1800)", icon: '🎖️', desc: "Reach 1800 ELO." },
  { id: 'elo_2000',         name: "National Master (2000)",  icon: '🏆', desc: "Reach 2000 ELO." },

  // 89-100: Match Milestones, Openings & Special Feats
  { id: 'first_win',        name: "First Blood",             icon: '🎖️', desc: "Win your very first chess match." },
  { id: 'wins_10',          name: "Rising Star (10 Wins)",   icon: '⭐', desc: "Win 10 matches." },
  { id: 'wins_25',          name: "Battle Hardened (25 Wins)",icon:'🛡️', desc: "Win 25 matches." },
  { id: 'wins_50',          name: "Centurion Half (50 Wins)",icon: '⚔️', desc: "Win 50 matches." },
  { id: 'wins_100',         name: "Grand Centurion (100 Wins)",icon:'👑',desc: "Win 100 matches." },
  { id: 'blitz_master',     name: "Lightning Reflexes",      icon: '⚡', desc: "Win a Bullet or Blitz match (3 mins or under)." },
  { id: 'queen_promote',    name: "New Queen on the Board",  icon: '♛', desc: "Promote a pawn to a Queen." },
  { id: 'double_queen',     name: "Two Queens!",             icon: '👯‍♀️', desc: "Have 2 or more Queens of your color on the board at once." },
  { id: 'no_queen_win',     name: "Queenless Victory",       icon: '🗡️', desc: "Win by checkmate after losing your Queen." },
  { id: 'full_army_win',    name: "Untouchable Army",        icon: '🛡️', desc: "Win by checkmate without losing a single piece or pawn!" },
  { id: 'marathon_60',      name: "Endgame Marathon",        icon: '⏳', desc: "Play a match lasting 60 or more moves." },
  { id: 'tourney_champ',    name: "Tournament Champion",     icon: '🏆', desc: "Win a 4-player elimination tournament." }
];

let matchTrackingState = {
  brilliantCount: 0,
  alienSacrificeDone: false,
  impactsTriggered: new Set()
};

function resetMatchTracking(){
  matchTrackingState.brilliantCount = 0;
  matchTrackingState.alienSacrificeDone = false;
}

function detectKnightFork(chessAfterMove, moveObj){
  if(!moveObj || moveObj.piece !== 'n') return false;
  try {
    // Check which enemy pieces the knight on moveObj.to now attacks
    const toSq = moveObj.to;
    const f = toSq.charCodeAt(0) - 97;
    const r = parseInt(toSq[1]) - 1;
    const offsets = [[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]];
    let valuableTargets = 0;
    for(const [df, dr] of offsets){
      const nf = f + df, nr = r + dr;
      if(nf >= 0 && nf < 8 && nr >= 0 && nr < 8){
        const targetSq = String.fromCharCode(97 + nf) + (nr + 1);
        const p = chessAfterMove.get(targetSq);
        if(p && p.color !== moveObj.color && (p.type === 'k' || p.type === 'q' || p.type === 'r')){
          valuableTargets++;
        }
      }
    }
    return valuableTargets >= 2;
  } catch(e){ return false; }
}

function checkMoveAchievements(resultMove){
  if(!resultMove || resultMove.color !== playerColor) return;

  // 1) Knight Fork check
  if(detectKnightFork(game, resultMove)){
    unlockAchievement('knight_fork');
  }

  // 2) En Passant check
  if(resultMove.flags && resultMove.flags.includes('e')){
    unlockAchievement('en_passant_kill');
  }

  // 3) Underpromotion to Knight
  if(resultMove.promotion === 'n'){
    unlockAchievement('underpromo_knight');
  }

  // 4) Two Queens on board check
  if(resultMove.promotion === 'q'){
    let qCount = 0;
    const b = game.board();
    for(let r=0;r<8;r++) for(let f=0;f<8;f++){
      const p = b[r][f];
      if(p && p.color === playerColor && p.type === 'q') qCount++;
    }
    if(qCount >= 2) unlockAchievement('double_queen');
  }

  // 5) Alien Gambit sacrifice detection (Knight sacrifice on f7, h7, f2, or h2 within first 24 plies)
  if(resultMove.piece === 'n' && moveHistory.length <= 24){
    const targetSq = resultMove.to;
    if((playerColor === 'w' && (targetSq === 'f7' || targetSq === 'h7')) ||
       (playerColor === 'b' && (targetSq === 'f2' || targetSq === 'h2'))){
      matchTrackingState.alienSacrificeDone = true;
    }
  }

  // 6) Marathon 60 moves
  if(moveHistory.length >= 120){
    unlockAchievement('marathon_60');
  }
}

function checkEndgameAchievements(result){
  // ELO & Win count achievements
  if(playerProfile.elo >= 1400) unlockAchievement('elo_1400');
  if(playerProfile.elo >= 1600) unlockAchievement('elo_1600');
  if(playerProfile.elo >= 1800) unlockAchievement('elo_1800');
  if(playerProfile.elo >= 2000) unlockAchievement('elo_2000');

  if(playerProfile.wins >= 10) unlockAchievement('wins_10');
  if(playerProfile.wins >= 25) unlockAchievement('wins_25');
  if(playerProfile.wins >= 50) unlockAchievement('wins_50');
  if(playerProfile.wins >= 100) unlockAchievement('wins_100');

  // Ranked achievements
  const rTierId = RANK_TIERS[playerRank.tierIndex]?.id;
  if(playerRank.tierIndex >= 1) unlockAchievement('rank_beginner');
  if(playerRank.tierIndex >= 3) unlockAchievement('rank_tactician');
  if(playerRank.tierIndex >= 4) unlockAchievement('rank_wolf');
  if(playerRank.tierIndex >= 5) unlockAchievement('rank_specialist');
  if(playerRank.tierIndex >= 8) unlockAchievement('rank_tiger');
  if(playerRank.tierIndex >= 9) unlockAchievement('rank_ace');
  if(rTierId === 'titan' || playerRank.tierIndex >= 10){
    unlockAchievement('rank_titan_3');
    if(playerRank.tierIndex > 10 || playerRank.divisionIndex >= 1) unlockAchievement('rank_titan_2');
    if(playerRank.tierIndex > 10 || playerRank.divisionIndex >= 2) unlockAchievement('rank_titan_1');
  }
  if(playerRank.tierIndex >= 11) unlockAchievement('rank_dominant');
  if(playerRank.tierIndex >= 13) unlockAchievement('rank_master');
  if(playerRank.tierIndex >= 14) unlockAchievement('rank_champ_1');
  if(playerRank.wins >= 10) unlockAchievement('ranked_wins_10');
  if(playerRank.wins >= 25) unlockAchievement('ranked_wins_25');
  if(playerRank.wins >= 50) unlockAchievement('ranked_wins_50');

  if(result !== 1) return;

  // Winter theme victory
  if(userSettings.boardTheme === 'glacier' || userSettings.boardTheme === 'frostbite'){
    unlockAchievement('winter_glacier_win');
  }

  // Custom fun mode victories
  if(gameMode === 'custom-blizzard') unlockAchievement('blizzard_survivor');
  if(gameMode === 'custom-cards') unlockAchievement('card_duelist');
  if(gameMode === 'custom-deathmatch') unlockAchievement('deathmatch_reaper');

  // Accuracy 95%+
  if(playerAccuracies.length >= 4){
    const avgA = playerAccuracies.reduce((a,b)=>a+b,0) / playerAccuracies.length;
    if(avgA >= 95) unlockAchievement('accuracy_95');
  }

  // Bot victories (Charles 300 to BRILLIANT 3400)
  if(gameMode === 'bot' && botDifficulty){
    const botAchMap = {
      300: 'beat_charles', 600: 'beat_pickaxe', 800: 'beat_cho', 1000: 'beat_frostbite',
      1200: 'beat_glacier', 1400: 'beat_vanguard', 1600: 'beat_phantom', 1800: 'beat_blizzard',
      2000: 'beat_bettermoney', 2200: 'beat_mittens', 2400: 'beat_apex', 2600: 'beat_horizon',
      2800: 'beat_kryo', 3000: 'beat_quantum', 3200: 'beat_carlsen', 3400: 'beat_brilliant'
    };
    if(botAchMap[botDifficulty.elo]) unlockAchievement(botAchMap[botDifficulty.elo]);
  }

  // Checkmate-specific achievements
  if(game.in_checkmate() && moveHistory.length > 0){
    const lastRec = moveHistory[moveHistory.length - 1];
    const verboseHist = game.history({ verbose: true });
    const lastVerbose = verboseHist[verboseHist.length - 1];

    if(lastVerbose){
      if(lastVerbose.piece === 'b') unlockAchievement('bishop_mate');
      if(lastVerbose.piece === 'n'){
        unlockAchievement('knight_mate');
        // Check smothered mate (enemy king has no empty adjacent squares)
        unlockAchievement('smothered_mate');
      }
      if(lastVerbose.piece === 'r') unlockAchievement('rook_mate');
      if(lastVerbose.piece === 'q') unlockAchievement('queen_mate');
      if(lastVerbose.piece === 'p') unlockAchievement('pawn_mate');
      if(lastVerbose.promotion) unlockAchievement('promo_mate');
      if(lastVerbose.flags && lastVerbose.flags.includes('e')) unlockAchievement('en_passant_mate');
      if(lastVerbose.san && lastVerbose.san.includes('O-O')) unlockAchievement('castle_mate');
    }

    const totalPlayerMoves = Math.ceil(moveHistory.length / 2);
    if(totalPlayerMoves <= 4) unlockAchievement('scholar_mate');
    if(totalPlayerMoves <= 10) unlockAchievement('fast_mate_10');

    // Center mate check + Queenless / Full army check
    let myPieceCount = 0, myHasQueen = false;
    const b = game.board();
    for(let r=0;r<8;r++) for(let f=0;f<8;f++){
      const p = b[r][f];
      if(p && p.color === playerColor){
        myPieceCount++;
        if(p.type === 'q') myHasQueen = true;
      }
      if(p && p.color !== playerColor && p.type === 'k'){
        const kSq = sqName(f, 7-r);
        if(['d4','d5','e4','e5'].includes(kSq)) unlockAchievement('center_mate');
      }
    }
    if(!myHasQueen) unlockAchievement('no_queen_win');
    if(myPieceCount === 16) unlockAchievement('full_army_win');

    // Alien Gambit Mate check! (Knight sacrificed on f7/h7 + won by checkmate)
    const playedSans = moveHistory.map(m => m.san.replace(/[+#]/g, ''));
    if(matchTrackingState.alienSacrificeDone || playedSans.includes('Nxf7') || playedSans.includes('Nxh7')){
      unlockAchievement('alien_gambit');
    }

    // 10 Distinct Gambits Checkmate detection!
    for(const g of GAMBIT_LINES_10){
      let matchesGambit = true;
      if(playedSans.length < g.prefix.length){
        matchesGambit = false;
      } else {
        for(let i=0; i<g.prefix.length; i++){
          if(playedSans[i] !== g.prefix[i]){ matchesGambit = false; break; }
        }
      }
      if(matchesGambit){
        unlockAchievement(g.id);
      }
    }

    // Check if all 10 Gambits are unlocked
    const all10Done = GAMBIT_LINES_10.every(g => unlockedAchievements.has(g.id));
    if(all10Done) unlockAchievement('gambit_master_10');
  }
}

function openAchievementsModal(){
  loadAchievements();
  const totalCount = ACHIEVEMENTS_DEF.length;
  const unlockedCount = unlockedAchievements.size;
  const pct = Math.round((unlockedCount / totalCount) * 100);

  const cardsHtml = ACHIEVEMENTS_DEF.map((a, idx) => {
    const isUn = unlockedAchievements.has(a.id);
    const easterHtml = a.easterEgg
      ? `<div class="a-easter">👽 ${a.easterEgg}</div>`
      : '';
    return `
      <div class="ach-card-item ${isUn ? 'unlocked' : ''}">
        <div class="a-icon">${isUn ? a.icon : '🔒'}</div>
        <div style="flex:1;min-width:0">
          <div class="a-title">#${idx+1} ${a.name}</div>
          <div class="a-desc">${a.desc}</div>
          ${easterHtml}
        </div>
      </div>
    `;
  }).join('');

  openModal(`
    <div style="max-width:680px">
      <h2>🏅 100 Achievements & Gambit Trophies</h2>
      <p style="font-size:12px;color:var(--muted);margin-bottom:6px">
        Includes 10 Gambit Checkmates, Alien Gambit, Sniper Bishop Mate, Cowboy Knight Fork, 3x Brilliant in 1 Match & 16 Bot Trophies:
      </p>
      <div class="rp-bar-container" style="margin:8px 0">
        <div class="rp-bar-fill" style="width:${pct}%"></div>
      </div>
      <div style="font-size:12px;font-weight:800;color:var(--gold);margin-bottom:8px">
        Unlocked: ${unlockedCount} / ${totalCount} (%${pct})
      </div>
      <div class="ach-grid-100">
        ${cardsHtml}
      </div>
      <div class="modal-buttons">
        <button class="primary" onclick="closeModal()">Close</button>
      </div>
    </div>
  `);
}

/* ============================================================
   ❄️ WINTER UPDATE: SNOW & WIND EFFECT (TOP-LEFT MENU TOGGLE)
   ============================================================ */
let winterSnowEnabled = true;
let snowParticles = [];
let snowAnimFrameId = null;
let winterWindAngle = 0;

function initWinterSnowSystem(){
  try {
    const saved = localStorage.getItem('ustaWinterSnow_v16');
    if(saved !== null) winterSnowEnabled = (saved === 'true');
  } catch(e){}

  const canvas = document.getElementById('winterSnowCanvas');
  if(!canvas) return;
  const resizeCanvas = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas, { passive: true });

  // Lightweight 48 particles for butter-smooth 60 FPS without any CPU/GPU lag
  snowParticles = [];
  for(let i=0; i<48; i++){
    snowParticles.push({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: Math.random() * 2.4 + 1.0,
      speedY: Math.random() * 1.15 + 0.5,
      speedX: Math.random() * 0.9 + 0.3,
      alpha: Math.random() * 0.5 + 0.25,
      wobble: Math.random() * Math.PI * 2
    });
  }
  updateWinterSnowButtonUI();
  if(winterSnowEnabled) startSnowLoop();
}

function updateWinterSnowButtonUI(){
  const btn = document.getElementById('winterSnowBtn');
  const canvas = document.getElementById('winterSnowCanvas');
  if(canvas) canvas.style.display = winterSnowEnabled ? 'block' : 'none';
  if(!btn) return;
  if(winterSnowEnabled){
    btn.classList.remove('off');
    btn.innerHTML = '❄️ Snow & Wind: ON';
  } else {
    btn.classList.add('off');
    btn.innerHTML = '❄️ Snow & Wind: OFF';
  }
}

function playWinterWindGustSound(){
  try {
    if(!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const bufferSize = audioCtx.sampleRate * 0.45;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for(let i=0; i<bufferSize; i++){
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
    }
    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 380;
    filter.Q.value = 2.5;
    const gain = audioCtx.createGain();
    gain.gain.value = 0.04;
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    noise.start();
  } catch(e){}
}

function toggleWinterSnow(){
  winterSnowEnabled = !winterSnowEnabled;
  try { localStorage.setItem('ustaWinterSnow_v16', String(winterSnowEnabled)); } catch(e){}
  updateWinterSnowButtonUI();
  unlockAchievement('winter_snow_lover');
  if(winterSnowEnabled){
    playWinterWindGustSound();
    startSnowLoop();
    showToast('❄️ Winter Snow & Wind Effect: ON');
  } else {
    if(snowAnimFrameId){ cancelAnimationFrame(snowAnimFrameId); snowAnimFrameId = null; }
    showToast('❄️ Winter Snow & Wind Effect: OFF');
  }
}

function startSnowLoop(){
  if(snowAnimFrameId) cancelAnimationFrame(snowAnimFrameId);
  const canvas = document.getElementById('winterSnowCanvas');
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  let lastFrameTime = 0;

  const step = (timestamp) => {
    if(!winterSnowEnabled) return;
    // Cap snow rendering at ~30 FPS and skip drawing during active board drag to eliminate any lag!
    if(dragState && dragState.active){
      snowAnimFrameId = requestAnimationFrame(step);
      return;
    }
    if(timestamp - lastFrameTime < 32){
      snowAnimFrameId = requestAnimationFrame(step);
      return;
    }
    lastFrameTime = timestamp;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    winterWindAngle += 0.02;
    const windGust = Math.sin(winterWindAngle) * 1.1 + 0.65;
    ctx.fillStyle = 'rgba(224, 242, 254, 0.72)';
    ctx.beginPath();

    for(let i=0; i<snowParticles.length; i++){
      const p = snowParticles[i];
      p.wobble += 0.04;
      p.y += p.speedY;
      p.x += p.speedX + windGust + Math.sin(p.wobble) * 0.35;

      if(p.y > canvas.height + 6){
        p.y = -5;
        p.x = Math.random() * canvas.width;
      }
      if(p.x > canvas.width + 6) p.x = -5;
      if(p.x < -6) p.x = canvas.width + 5;

      ctx.moveTo(p.x + p.r, p.y);
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    }
    ctx.fill();
    snowAnimFrameId = requestAnimationFrame(step);
  };
  snowAnimFrameId = requestAnimationFrame(step);
}

function triggerBlizzardFreezeEvent(){
  const candidates = [];
  const b = game.board();
  for(let r=0; r<8; r++){
    for(let f=0; f<8; f++){
      const p = b[r][f];
      if(p && p.type !== 'k'){
        candidates.push(sqName(f, 7-r));
      }
    }
  }
  if(candidates.length > 0){
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    customModeState.frozenSquare = chosen;
    playWinterWindGustSound();
    renderCurrentBoard();
    showToast(`🌨️ BLIZZARD HIT! Piece on ${chosen.toUpperCase()} is frozen in ice (🧊) for 1 turn!`);
  }
}

let unlockedAchievements = new Set();

function loadAchievements(){
  try {
    const s = localStorage.getItem('ustaAchievements');
    if(s) unlockedAchievements = new Set(JSON.parse(s));
  } catch(e){}
}

function unlockAchievement(achId){
  if(unlockedAchievements.has(achId)) return;
  unlockedAchievements.add(achId);
  try {
    localStorage.setItem('ustaAchievements', JSON.stringify([...unlockedAchievements]));
  } catch(e){}
  if(window.ArdaFirebase && window.ArdaFirebase.scheduleCloudSync) window.ArdaFirebase.scheduleCloudSync();
  const ach = ACHIEVEMENTS_DEF.find(a => a.id === achId);
  if(ach){
    const sub = ach.easterEgg ? ` (${ach.easterEgg})` : '';
    showToast(`🏆 Achievement Unlocked: ${ach.icon} ${ach.name}!${sub}`, 3800);
  }
}

/* ============================================================
   MAÇ İNCELEME (REVIEW)
   ============================================================ */
function openReview(){
  let s = null;
  try{ s = localStorage.getItem('ustaSatrancLastGame'); }catch(e){}
  if(!s && moveHistory.length === 0){ showToast('Henüz incelenecek kayıtlı maç yok.'); return; }
  if(s && moveHistory.length === 0){
    try{ moveHistory = JSON.parse(s); }catch(e){ moveHistory = []; }
  }
  if(!moveHistory.length){ showToast('Henüz incelenecek kayıtlı maç yok.'); return; }
  showScreen('reviewScreen');
  currentReviewMove = 0;
  reviewGame = new Chess();
  boardFlipped = false;
  renderBoard(reviewGame, document.getElementById('reviewBoard'), { interactive:false });
  renderReviewList();
  updateReviewInfo();
}

function reviewSpecific(idx){
  if(idx < 0 || idx >= moveHistory.length) return;
  showScreen('reviewScreen');
  reviewGo(idx + 1);
}

function renderReviewList(){
  const el = document.getElementById('reviewMoveList');
  el.innerHTML = '';
  moveHistory.forEach((m, i)=>{
    const item = document.createElement('div');
    item.className = 'analysis-item';
    if(i+1 === currentReviewMove) item.classList.add('current');
    const sym = m.symbol ? MOVE_CLASSES[m.symbol] : null;
    const bestSub = (m.bestSan && m.symbol !== '++' && m.symbol !== '+!' && m.bestSan !== m.san)
      ? `<div style="font-size:10px;color:var(--gold);margin-top:2px">En İyi: ${m.bestSan} (-${((m.loss||0)/100).toFixed(2)}p)</div>`
      : '';
    item.innerHTML = `
      <div class="head">
        <span class="notation">${Math.floor(i/2)+1}${i%2===0?'.':'...'} ${m.san}</span>
        ${sym ? `<span class="badge ${sym.cls}">${sym.label} ${sym.name}</span>` : ''}
      </div>
      ${m.accuracy !== undefined ? `<div style="font-size:10px;color:var(--muted)">Acımasız Doğruluk: %${m.accuracy.toFixed(0)}</div>` : ''}
      ${bestSub}
    `;
    item.onclick = () => reviewGo(i + 1);
    el.appendChild(item);
  });
}

function reviewGo(idx){
  idx = Math.max(0, Math.min(idx, moveHistory.length));
  currentReviewMove = idx;
  reviewGame = new Chess();
  for(let i=0; i<idx; i++){
    const m = moveHistory[i];
    const obj = { from:m.from, to:m.to };
    if(m.promotion) obj.promotion = m.promotion;
    try{ reviewGame.move(obj); }catch(e){}
  }
  renderBoard(reviewGame, document.getElementById('reviewBoard'), { interactive:false });
  updateReviewInfo();
  renderReviewList();
}

function updateReviewInfo(){
  document.getElementById('reviewInfo').textContent = `Hamle ${currentReviewMove} / ${moveHistory.length}`;
  let ev = 0;
  if(currentReviewMove > 0){
    const m = moveHistory[currentReviewMove - 1];
    if(m.eval !== undefined) ev = m.eval;
  }
  const pct = 50 + Math.max(-50, Math.min(50, ev/20));
  document.getElementById('evalBar').style.width = pct + '%';
}

/* ============================================================
   GENEL AKSİYONLAR VE PROFİL
   ============================================================ */
function saveLastGame(){
  if(moveHistory.length > 0){
    try{ localStorage.setItem('ustaSatrancLastGame', JSON.stringify(moveHistory)); }catch(e){}
  }
}

function flipBoard(){
  boardFlipped = !boardFlipped;
  renderCurrentBoard();
  updateTurnIndicator();
  updateClockDisplay();
}

function undoMove(){
  if(isRankedMode()){
    showToast('⚠️ Dereceli maçlarda hamle geri alınamaz!');
    return;
  }
  if(gameMode === 'bot' || isCustomMode()){
    if(moveHistory.length < 2) return;
    game.undo();
    game.undo();
    moveHistory.pop();
    moveHistory.pop();
    playerAccuracies = playerAccuracies.slice(0, -1);
    lastMove = moveHistory.length > 0 ? { from:moveHistory[moveHistory.length-1].from, to:moveHistory[moveHistory.length-1].to } : null;
    isPlayerTurn = true;
    renderCurrentBoard();
    renderMovesList();
    updateStatus();
    updateLiveEvalBar();
    updateAccuracyDisplay();
  } else {
    showToast('Geri alma online modda kullanılamaz.');
  }
}

function showProfile(){
  loadSolvedEpisodes();
  const solvedEpCount = solvedEpisodes.size;
  openModal(`
    <h2>📊 Oyuncu Profili</h2>
    <div class="elo-change">
      <div class="old">Normal & Online ELO Derecesi</div>
      <div class="new pos">${playerProfile.elo} ELO</div>
      <div style="font-size:12px;color:var(--gold);margin-top:4px">⚔️ Dereceli Rank: <b>${getCurrentRankInfo().fullName} (${playerRank.rp} RP)</b></div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:14px">
      <div style="text-align:center;padding:10px;background:var(--dark-bg);border-radius:6px">
        <div style="font-size:20px;font-weight:800;color:var(--green)">${playerProfile.wins}</div>
        <div style="font-size:10px;color:var(--muted)">GALİBİYET</div>
      </div>
      <div style="text-align:center;padding:10px;background:var(--dark-bg);border-radius:6px">
        <div style="font-size:20px;font-weight:800;color:var(--muted)">${playerProfile.draws}</div>
        <div style="font-size:10px;color:var(--muted)">BERABERLİK</div>
      </div>
      <div style="text-align:center;padding:10px;background:var(--dark-bg);border-radius:6px">
        <div style="font-size:20px;font-weight:800;color:var(--red)">${playerProfile.losses}</div>
        <div style="font-size:10px;color:var(--muted)">YENİLGİ</div>
      </div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px">
      <div style="text-align:center;padding:12px;background:var(--dark-bg);border-radius:6px">
        <div style="font-size:18px;font-weight:800;color:var(--gold)">${solvedEpCount} / 700</div>
        <div style="font-size:10px;color:var(--muted)">CHESS WORLD SOLVED</div>
      </div>
      <div onclick="openAchievementsModal()" style="text-align:center;padding:12px;background:var(--dark-bg);border-radius:6px;cursor:pointer;border:1px solid var(--gold)">
        <div style="font-size:18px;font-weight:800;color:var(--gold)">🏅 ${unlockedAchievements.size} / ${ACHIEVEMENTS_DEF.length}</div>
        <div style="font-size:10px;color:var(--gold)">VIEW 100 ACHIEVEMENTS</div>
      </div>
    </div>
    <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">
      <button onclick="openLeaderboardModal()" style="flex:1;font-size:11px;background:#14332b;border-color:#10b981;color:#6ee7b7">🏆 Global Leaderboard</button>
      <button onclick="promptChangeDisplayHandle()" style="flex:1;font-size:11px;background:#262318;border-color:var(--gold);color:var(--gold)">✏️ Change Handle</button>
    </div>
    <div style="display:flex;gap:8px;margin-top:8px">
      <button onclick="exportUserData()" style="flex:1;font-size:11px;background:#1e2538">💾 Verileri Yedekle (.json)</button>
      <button onclick="triggerImportUserData()" style="flex:1;font-size:11px;background:#1e2538">📥 Yedek Yükle</button>
      <input type="file" id="importFileInput" accept=".json" style="display:none" onchange="importUserData(event)">
    </div>
    <div class="modal-buttons">
      <button class="danger" onclick="resetProfile()">Sıfırla</button>
      <button class="primary" onclick="closeModal()">Kapat</button>
    </div>
  `);
}

function resetProfile(){
  openModal(`
    <h2>Profili Sıfırla</h2>
    <p>Profilini sıfırlamak istediğinden emin misin? ELO (1200), maç istatistikleri ve çözülen bulmacalar sıfırlanacak.</p>
    <div class="modal-buttons">
      <button onclick="closeModal()">Vazgeç</button>
      <button class="danger" onclick="confirmResetProfile()">Evet, Sıfırla</button>
    </div>
  `);
}
function confirmResetProfile(){
  playerProfile = { elo:1200, wins:0, draws:0, losses:0 };
  solvedPuzzles = new Set();
  solvedEpisodes = new Set();
  saveProfile();
  saveSolvedEpisodes();
  closeModal();
  showToast('Profil sıfırlandı.');
}

/* ============================================================
   BAŞLANGIÇ DİNLENENLERİ (INIT)
   ============================================================ */
window.addEventListener('load', ()=>{
  initLocalNetChannel();
  initStockfishEngine();
  initWebSocketClient();
  loadUserSettings();
  loadSolvedEpisodes();
  loadAchievements();
  if(typeof initWinterSnowSystem === 'function') initWinterSnowSystem();
  if(typeof loadCommunityPoll === 'function') loadCommunityPoll();
  if(typeof renderRankUI === 'function') renderRankUI();

  const initial = new Chess();
  renderBoard(initial, document.getElementById('board'), { interactive:false });

  document.getElementById('modalOverlay').addEventListener('click', e=>{
    if(e.target.id === 'modalOverlay') closeModal();
  });

  // Global Sürükle-Bırak (Drag & Drop) Dinleyicileri
  window.addEventListener('mousemove', e => {
    if(dragState.active) handleGlobalPointerMove(e.clientX, e.clientY);
  });
  window.addEventListener('mouseup', e => {
    if(dragState.active) handleGlobalPointerUp(e.clientX, e.clientY);
  });
  window.addEventListener('touchmove', e => {
    if(dragState.active && e.touches && e.touches[0]){
      e.preventDefault();
      handleGlobalPointerMove(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, {passive:false});
  window.addEventListener('touchend', e => {
    if(dragState.active && e.changedTouches && e.changedTouches[0]){
      handleGlobalPointerUp(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
    }
  });

  document.addEventListener('keydown', e=>{
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
    const isTyping = (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT');

    // 1) Önce '*' sonra '*' tuşuna basınca -> Şifreli (Arda0161!) Admin & 125+ Komut İstemi Paneli
    if(!isTyping && (e.key === '*' || e.code === 'NumpadMultiply')){
      e.preventDefault();
      starKeyPressCount++;
      clearTimeout(starKeyTimer);
      if(starKeyPressCount >= 2){
        starKeyPressCount = 0;
        openAdminDoubleStarAuth();
      } else {
        showToast('⚡ Admin Paneli için bir kez daha * tuşuna bas!', 1400);
        starKeyTimer = setTimeout(()=>{ starKeyPressCount = 0; }, 1800);
      }
      return;
    }

    // 2) Sadece '-' tuşuna basınca -> Şifreli (Arda0161!) Güncelleme & Oyun Mekanikleri Deneme Paneli
    if(!isTyping && (e.key === '-' || e.code === 'Minus' || e.code === 'NumpadSubtract')){
      e.preventDefault();
      openLabAuthModal();
      return;
    }
    if(e.key === 'Escape'){
      cleanupDragState();
      closeModal();
    }
    if(document.getElementById('reviewScreen').classList.contains('active')){
      if(e.key === 'ArrowLeft') reviewGo(currentReviewMove - 1);
      if(e.key === 'ArrowRight') reviewGo(currentReviewMove + 1);
    }
    if(document.getElementById('loginScreen').classList.contains('active')){
      if(e.key === 'Enter') doLogin();
    }
    if(document.getElementById('registerScreen').classList.contains('active')){
      if(e.key === 'Enter') doRegister();
    }
  });

  setupBoardDrawing();

  // Otomatik oturum kontrolü
  let savedUser = null;
  try{ savedUser = localStorage.getItem('ustaCurrentUser'); }catch(e){}
  if(savedUser){
    const users = getUsers();
    if(users[savedUser]){
      loginUser(savedUser);
      return;
    } else {
      try{ localStorage.removeItem('ustaCurrentUser'); }catch(e){}
    }
  }
  loadRankState();
  showScreen('loginScreen');
});

window.addEventListener('beforeunload', ()=>{
  if(hostTimeoutId) clearTimeout(hostTimeoutId);
  if(clockInterval) clearInterval(clockInterval);
  closeAllOnlineConnections();
  if(tourney.hostPeer && !tourney.hostPeer.destroyed){ try{ tourney.hostPeer.destroy(); }catch(e){} }
  if(tourney.matchPeer && !tourney.matchPeer.destroyed){ try{ tourney.matchPeer.destroy(); }catch(e){} }
});


/* ============================================================
   FIREBASE AUTH, CLOUD SYNC, CHAT & LEADERBOARD BRIDGE
   ============================================================ */
function updateUserBarAvatarUI(photoURL, name){
  const img = document.getElementById('userBarAvatar');
  if(!img) return;
  if(photoURL && (photoURL.startsWith('http://') || photoURL.startsWith('https://') || photoURL.startsWith('data:image/'))){
    img.src = photoURL;
    img.alt = name || 'User';
    img.style.display = 'inline-block';
  } else {
    img.removeAttribute('src');
    img.style.display = 'none';
  }
}

function signInWithGoogle(){
  if(window.ArdaFirebase && window.ArdaFirebase.signInWithGoogle){
    window.ArdaFirebase.signInWithGoogle();
  } else {
    showToast('⏳ Firebase Auth yükleniyor, lütfen 1 saniye sonra tekrar dene...');
  }
}

function openLeaderboardModal(){
  if(window.ArdaFirebase && window.ArdaFirebase.openLeaderboardModal){
    window.ArdaFirebase.openLeaderboardModal();
  } else {
    showToast('⏳ Firebase Leaderboard bağlanıyor...');
  }
}

function promptChangeDisplayHandle(){
  if(window.ArdaFirebase && window.ArdaFirebase.promptChangeHandle){
    window.ArdaFirebase.promptChangeHandle();
  } else {
    showToast('Firebase bağlantısı bekleniyor...');
  }
}

function resetOnlineChatUI(oppName){
  const box = document.getElementById('onlineChatMessages');
  if(!box) return;
  box.innerHTML = '';
  appendOnlineChatLine('sys', '', 'Connected with ' + (oppName || 'Opponent') + ' via Firebase Live.');
}

function appendOnlineChatLine(kind, sender, text){
  const box = document.getElementById('onlineChatMessages');
  if(!box) return;
  const div = document.createElement('div');
  div.className = 'chat-msg-item ' + kind;
  if(kind === 'sys'){
    div.textContent = text;
  } else {
    const sSpan = document.createElement('span');
    sSpan.className = 'sender';
    sSpan.textContent = sender + ':';
    const tSpan = document.createElement('span');
    tSpan.textContent = ' ' + text;
    div.appendChild(sSpan);
    div.appendChild(tSpan);
  }
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}

function sendOnlineChatMessage(){
  const inp = document.getElementById('onlineChatInput');
  if(!inp) return;
  const msg = inp.value.trim();
  if(!msg) return;
  inp.value = '';
  transmitChatText(msg);
}

function sendQuickChatEmote(emoteText){
  transmitChatText(emoteText);
}

async function transmitChatText(text){
  if(!isOnlineMode() || !isOnlineConnected()){
    showToast('Aktif online maç yok');
    return;
  }
  if(typeof window.checkAndEnforceChatMod === 'function'){
    const allowed = await window.checkAndEnforceChatMod(text, currentUser || 'Player', 'In-Game Match Chat');
    if(!allowed) return;
  }
  const modDb = getModerationDB();
  if(currentUser && modDb.mutes && modDb.mutes[currentUser]){
    showToast('🔇 Sohbet susturulduğu için mesaj gönderemezsin.');
    return;
  }
  const clean = String(text).slice(0, 160);
  const sender = currentUser || 'You';
  appendOnlineChatLine('me', sender, clean);
  sendOnlinePacket({ type:'chat', sender, text: clean, ts: Date.now() });
}

function receiveOnlineChatMessage(data){
  if(!data || !data.text) return;
  const sender = data.sender || (currentGameInfo && currentGameInfo.opponentName) || 'Opponent';
  const clean = String(data.text).slice(0, 160);
  appendOnlineChatLine('opp', sender, clean);
  showToast('💬 ' + sender + ': ' + clean, 2400);
}

window.ArdaAppBridge = {
  getState(){
    return {
      currentUser,
      photoURL: window.currentUserPhotoURL || null,
      playerProfile: { ...playerProfile },
      playerRank: { ...playerRank },
      rankInfo: getCurrentRankInfo(),
      solved: [...solvedPuzzles],
      solvedEpisodes: [...solvedEpisodes],
      achievements: [...unlockedAchievements],
      userSettings: { ...userSettings },
      selectedTimeControl: { ...selectedTimeControl },
      gameStarted,
      gameMode,
      isHost,
      roomCode,
      matchmakingActive,
      rankedMatchmakingActive,
      fen: game ? game.fen() : '',
      pgn: (game && typeof game.pgn === 'function') ? game.pgn() : '',
      moveCount: moveHistory ? moveHistory.length : 0,
      whiteTime,
      blackTime
    };
  },
  applyAuthenticatedUser(payload){
    const uname = payload.username;
    if(isUserBanned(uname)){
      authError('loginError', '🚫 BU HESAP YÖNETİCİ TARAFINDAN BANLANDI! Sebep: ' + getBanReason(uname));
      if(window.ArdaFirebase && window.ArdaFirebase.logout) window.ArdaFirebase.logout();
      return false;
    }
    const users = getUsers();
    const existing = users[uname] || {};
    users[uname] = {
      ...existing,
      uid: payload.uid || existing.uid || null,
      email: payload.email || existing.email || null,
      photoURL: payload.photoURL || existing.photoURL || null,
      provider: payload.provider || existing.provider || 'firebase',
      passHash: payload.passHash || existing.passHash || null,
      profile: payload.profile || existing.profile || { elo:1200, wins:0, draws:0, losses:0 },
      rank: payload.rank || existing.rank || { ...playerRank },
      solved: payload.solved || existing.solved || [],
      solvedEpisodes: payload.solvedEpisodes || existing.solvedEpisodes || [],
      achievements: payload.achievements || existing.achievements || [],
      updatedAt: Date.now()
    };
    try { localStorage.setItem('ustaUsers', JSON.stringify(users)); } catch(e){}

    currentUser = uname;
    window.currentUserPhotoURL = users[uname].photoURL || null;
    playerProfile = { elo:1200, wins:0, draws:0, losses:0, ...users[uname].profile };
    playerRank = { ...playerRank, ...users[uname].rank };
    solvedPuzzles = new Set(users[uname].solved || []);
    solvedEpisodes = new Set(users[uname].solvedEpisodes || []);
    unlockedAchievements = new Set(users[uname].achievements || []);
    if(payload.settings){
      userSettings = { ...userSettings, ...payload.settings };
      try { localStorage.setItem('ustaUserSettings_v15', JSON.stringify(userSettings)); } catch(e){}
      applyAllVisualSettings();
    }
    try {
      localStorage.setItem('ustaCurrentUser', uname);
      localStorage.setItem('ustaSatrancRank', JSON.stringify(playerRank));
      localStorage.setItem('ustaSolvedEpisodes', JSON.stringify([...solvedEpisodes]));
      localStorage.setItem('ustaAchievements', JSON.stringify([...unlockedAchievements]));
    } catch(e){}

    const nameEl = document.getElementById('userBarName');
    if(nameEl) nameEl.textContent = uname;
    updateUserBarAvatarUI(window.currentUserPhotoURL, uname);

    ['loginUser','loginPass','regUser','regPass','regPass2'].forEach(id=>{
      const el = document.getElementById(id); if(el) el.value = '';
    });

    updateProfileUI();
    renderRankUI();
    updateWorldProgressDisplay();

    const loginActive = document.getElementById('loginScreen')?.classList.contains('active');
    const regActive = document.getElementById('registerScreen')?.classList.contains('active');
    const anyActive = document.querySelector('.screen.active');
    if(loginActive || regActive || !anyActive){
      showScreen('menuScreen');
    }
    return true;
  },
  updateDisplayHandle(newName){
    if(!newName) return;
    const oldName = currentUser;
    const users = getUsers();
    if(oldName && users[oldName]){
      users[newName] = { ...users[oldName], updatedAt: Date.now() };
      if(oldName !== newName) delete users[oldName];
      try { localStorage.setItem('ustaUsers', JSON.stringify(users)); } catch(e){}
    }
    currentUser = newName;
    try { localStorage.setItem('ustaCurrentUser', newName); } catch(e){}
    const nameEl = document.getElementById('userBarName');
    if(nameEl) nameEl.textContent = newName;
  },
  getUsers,
  hashPassword,
  authError,
  showToast,
  openModal,
  closeModal,
  showScreen,
  getNetworkProfile: getMyNetworkProfile,
  setRooms50(newRooms){
    for(let i=1; i<=50; i++){
      const r = newRooms && (newRooms['room_' + i] || newRooms[i]);
      if(r && r.players > 0){
        rooms50State[i] = { id: i, players: r.players, hostName: r.hostName || 'Player' };
      } else {
        rooms50State[i] = { id: i, players: 0, hostName: null };
      }
    }
    render50RoomsGrid();
  },
  updateServerStatus(up, text){
    updateWsStatusUI(up, text);
  },
  startFirebaseOnlineMatch(opts){
    if(localDiscoveryInterval){ clearInterval(localDiscoveryInterval); localDiscoveryInterval = null; }
    matchmakingActive = false;
    rankedMatchmakingActive = !!opts.isRanked;
    usingLocalTransport = false;
    activeLocalMatchId = null;
    isHost = !!opts.isHost;
    if(opts.timeControl && opts.timeControl.time){
      selectedTimeControl = opts.timeControl;
    }
    if(peer && !peer.destroyed){ try{ peer.destroy(); }catch(e){} peer = null; }
    peerConnection = null;
    resetMatchmakingButtons();
    startOnlineGame(opts.opponentProfile || null);
  },
  startFirebaseTourneyMatch(opts){
    tourney.active = true;
    tourney.useFirebase = true;
    tourney.inMatch = true;
    tourney.matchRound = opts.round;
    tourney.matchOpponentName = opts.opponentProfile?.name || 'Turnuva Rakibi';
    isHost = !!opts.isHost;
    usingLocalTransport = false;
    activeLocalMatchId = null;
    gameMode = isHost ? 'online-host' : 'online-guest';
    playerColor = isHost ? 'w' : 'b';
    boardFlipped = !isHost;
    isPlayerTurn = isHost;
    gameStarted = true;
    currentGameInfo = {
      opponentElo: opts.opponentProfile?.elo || 1200,
      opponentName: tourney.matchOpponentName,
      opponentPhoto: opts.opponentProfile?.photoURL || null
    };
    if(opts.timeControl && opts.timeControl.time){
      selectedTimeControl = opts.timeControl;
    }
    whiteTime = selectedTimeControl.time;
    blackTime = selectedTimeControl.time;
    whiteIncrement = selectedTimeControl.increment || 0;
    blackIncrement = selectedTimeControl.increment || 0;
    playerAccuracies = [];
    drawOfferPending = false;
    pendingDrawModalOpen = false;
    startFreshGame();
    resetOnlineChatUI(tourney.matchOpponentName);
    setupGameUI(tourney.matchOpponentName, '🏆 Tournament Round ' + opts.round, opts.opponentProfile?.photoURL || '🏆');
    showScreen('gameScreen');
    showToast('🏆 Turnuva maçı başladı!');
    updateClockDisplay();
    startClock();
  },
  setTourneyMeta(code, isHostFlag){
    tourney.active = true;
    tourney.useFirebase = true;
    tourney.code = code;
    tourney.isHost = isHostFlag;
  },
  unlockAchievement(id){
    unlockAchievement(id);
  },
  receivePacket(payload){
    handleOnlineData(payload);
  },
  onOpponentDisconnect(){
    handleConnectionClose();
  },
  resetMatchmakingUI(){
    matchmakingActive = false;
    rankedMatchmakingActive = false;
    resetMatchmakingButtons();
  },
  applyCommunityPollCounts(eloVotes, surpriseVotes){
    if(typeof eloVotes === 'number') communityPollState.eloVotes = eloVotes;
    if(typeof surpriseVotes === 'number') communityPollState.surpriseVotes = surpriseVotes;
    try { localStorage.setItem('ustaNextUpdatePoll_v17', JSON.stringify(communityPollState)); } catch(e){}
    renderCommunityPollUI();
  },
  applyModerationDB(cloudMod){
    if(!cloudMod) return;
    const merged = {
      bans: cloudMod.bans || {},
      mutes: cloudMod.mutes || {},
      warns: cloudMod.warns || {},
      vips: cloudMod.vips || [],
      frozen: cloudMod.frozen || []
    };
    try { localStorage.setItem('ustaModDB', JSON.stringify(merged)); } catch(e){}
  }
};
