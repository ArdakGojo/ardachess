/* ============================================================================
   MasterChess Pro — Vibrant Multi-Color Studio SVG Icon System (v3)
   100% custom-crafted, rich, multi-tone illustrated vector icons with warm
   human color palettes, specular highlights, and studio depth.
   Zero external emoji images. Ranked League emblems are preserved untouched.
   ============================================================================ */
(function () {
  'use strict';

  function ensureSharedDefs() {
    if (document.getElementById('mc-svg-studio-defs')) return;
    const holder = document.createElement('div');
    holder.innerHTML = `<svg id="mc-svg-studio-defs" width="0" height="0" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="mc-g-gold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#fef08a"/><stop offset="45%" stop-color="#fbbf24"/><stop offset="100%" stop-color="#d97706"/>
        </linearGradient>
        <linearGradient id="mc-g-gold-deep" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#92400e"/>
        </linearGradient>
        <linearGradient id="mc-g-blue" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#60a5fa"/><stop offset="50%" stop-color="#3b82f6"/><stop offset="100%" stop-color="#1d4ed8"/>
        </linearGradient>
        <linearGradient id="mc-g-sky" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#bae6fd"/><stop offset="50%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#0284c7"/>
        </linearGradient>
        <linearGradient id="mc-g-emerald" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#6ee7b7"/><stop offset="50%" stop-color="#10b981"/><stop offset="100%" stop-color="#047857"/>
        </linearGradient>
        <linearGradient id="mc-g-rose" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#fda4af"/><stop offset="48%" stop-color="#f43f5e"/><stop offset="100%" stop-color="#be123c"/>
        </linearGradient>
        <linearGradient id="mc-g-coral" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#fdba74"/><stop offset="50%" stop-color="#fb7185"/><stop offset="100%" stop-color="#e11d48"/>
        </linearGradient>
        <linearGradient id="mc-g-violet" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#d8b4fe"/><stop offset="50%" stop-color="#a855f7"/><stop offset="100%" stop-color="#6d28d9"/>
        </linearGradient>
        <linearGradient id="mc-g-flame" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stop-color="#fef08a"/><stop offset="45%" stop-color="#fb923c"/><stop offset="100%" stop-color="#dc2626"/>
        </linearGradient>
        <linearGradient id="mc-g-silver" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#ffffff"/><stop offset="50%" stop-color="#cbd5e1"/><stop offset="100%" stop-color="#64748b"/>
        </linearGradient>
        <linearGradient id="mc-g-walnut" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#d97706"/><stop offset="50%" stop-color="#92400e"/><stop offset="100%" stop-color="#451a03"/>
        </linearGradient>
        <linearGradient id="mc-g-pink" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#fbcfe8"/><stop offset="50%" stop-color="#f472b6"/><stop offset="100%" stop-color="#db2777"/>
        </linearGradient>
        <linearGradient id="mc-g-peach" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#ffedd5"/><stop offset="55%" stop-color="#fdba74"/><stop offset="100%" stop-color="#ea580c"/>
        </linearGradient>
        <linearGradient id="mc-g-dark" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#475569"/><stop offset="100%" stop-color="#0f172a"/>
        </linearGradient>
      </defs>
    </svg>`;
    if (document.body && holder.firstChild) {
      document.body.insertBefore(holder.firstChild, document.body.firstChild);
    }
  }

  function icon(inner) {
    return `<svg class="mc-svg-el" viewBox="0 0 24 24" aria-hidden="true" fill="none">${inner}</svg>`;
  }

  // Vibrant, multi-color, warm, handcrafted studio vector illustrations
  const CUSTOM_SVGS = {
    // ── Brand, Royalty & Chess ──
    '♛': icon(
      '<path d="M4.2 16.5L2.6 8.2l5 3.6L12 4.8l4.4 7 5-3.6-1.6 8.3H4.2z" fill="url(#mc-g-gold)" stroke="#b45309" stroke-width="0.7" stroke-linejoin="round"/>' +
      '<path d="M12 4.8l4.4 7 5-3.6-1.6 8.3H12V4.8z" fill="#b45309" fill-opacity="0.18"/>' +
      '<rect x="3.8" y="17.2" width="16.4" height="3.2" rx="1.4" fill="url(#mc-g-gold-deep)"/>' +
      '<rect x="5" y="17.8" width="14" height="1" rx="0.5" fill="#fef08a" fill-opacity="0.7"/>' +
      '<circle cx="12" cy="13.2" r="1.4" fill="url(#mc-g-rose)"/>' +
      '<circle cx="7.8" cy="13.8" r="1" fill="url(#mc-g-sky)"/>' +
      '<circle cx="16.2" cy="13.8" r="1" fill="url(#mc-g-sky)"/>' +
      '<circle cx="12" cy="3.6" r="1.5" fill="#fef08a"/>' +
      '<circle cx="2.5" cy="7" r="1.2" fill="#fde047"/>' +
      '<circle cx="21.5" cy="7" r="1.2" fill="#fde047"/>'
    ),
    '👑': icon(
      '<path d="M3.8 16.8L2.5 8.5l5 3.6L12 5l4.5 7.1 5-3.6-1.3 8.3H3.8z" fill="url(#mc-g-gold)" stroke="#b45309" stroke-width="0.7" stroke-linejoin="round"/>' +
      '<rect x="3.8" y="17.4" width="16.4" height="3.1" rx="1.3" fill="url(#mc-g-gold-deep)"/>' +
      '<circle cx="12" cy="13.2" r="1.5" fill="url(#mc-g-rose)"/>' +
      '<circle cx="7.8" cy="13.9" r="1.05" fill="url(#mc-g-emerald)"/>' +
      '<circle cx="16.2" cy="13.9" r="1.05" fill="url(#mc-g-emerald)"/>' +
      '<circle cx="12" cy="3.8" r="1.3" fill="#fef08a"/>'
    ),
    '♕': icon('<path d="M4.5 16.5L3 8.5l4.8 3.5L12 5l4.2 7 4.8-3.5-1.5 8H4.5z" fill="url(#mc-g-silver)" stroke="#64748b" stroke-width="0.7"/><rect x="4" y="17.5" width="16" height="2.8" rx="1.2" fill="url(#mc-g-silver)"/><circle cx="12" cy="13" r="1.2" fill="url(#mc-g-sky)"/>'),
    '♚': icon('<path d="M12 2v3.6M10.2 3.8h3.6" stroke="#fde047" stroke-width="2" stroke-linecap="round"/><path d="M7 17.2c-2-2.8-2.4-6.4-.2-8.4 1.8-1.6 3.9-.6 5.2 1 1.3-1.6 3.4-2.6 5.2-1 2.2 2 1.8 5.6-.2 8.4H7z" fill="url(#mc-g-gold)"/><rect x="5.2" y="18" width="13.6" height="2.8" rx="1.2" fill="url(#mc-g-gold-deep)"/><circle cx="12" cy="13" r="1.3" fill="url(#mc-g-rose)"/>'),
    '♔': icon('<path d="M12 2v3.6M10.2 3.8h3.6" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/><path d="M7 17.2c-2-2.8-2.4-6.4-.2-8.4 1.8-1.6 3.9-.6 5.2 1 1.3-1.6 3.4-2.6 5.2-1 2.2 2 1.8 5.6-.2 8.4H7z" fill="url(#mc-g-silver)"/><rect x="5.2" y="18" width="13.6" height="2.8" rx="1.2" fill="url(#mc-g-silver)"/>'),
    '♟': icon('<circle cx="12" cy="7" r="3.5" fill="url(#mc-g-sky)"/><path d="M8.8 11.2h6.4l2 7H6.8l2-7z" fill="url(#mc-g-blue)"/><rect x="5" y="18.8" width="14" height="2.6" rx="1.2" fill="url(#mc-g-silver)"/><path d="M10.5 6.2a1.8 1.8 0 0 1 2-1" stroke="#ffffff" stroke-opacity="0.7" stroke-width="1" stroke-linecap="round"/>'),
    '♜': icon('<path d="M5.8 3.8h3v2.4h1.7V3.8h3v2.4h1.7V3.8h3v4.4l-1.8 1.6H7.6L5.8 8.2V3.8z" fill="url(#mc-g-silver)"/><path d="M7.8 10h8.4l1.2 8H6.6l1.2-8z" fill="url(#mc-g-blue)"/><rect x="4.8" y="18.6" width="14.4" height="2.6" rx="1.2" fill="url(#mc-g-silver)"/>'),
    '♝': icon('<circle cx="12" cy="4.2" r="1.8" fill="url(#mc-g-gold)"/><path d="M12 6.6c3.4 2.4 4.6 6.2 3 10.8H9C7.4 12.8 8.6 9 12 6.6z" fill="url(#mc-g-violet)"/><path d="M10.5 10.6l3 3" stroke="#ffffff" stroke-opacity="0.8" stroke-width="1.5" stroke-linecap="round"/><rect x="5.8" y="18.2" width="12.4" height="2.8" rx="1.2" fill="url(#mc-g-silver)"/>'),
    '♞': icon('<path d="M7.2 18.2c.2-4.4 2.3-6.4 4.4-7.6l-2.8.8-1.6-2.4L11 4.6l2.2-1.4.9 2.1c2.9 1.2 4.4 5 3.7 12.9H7.2z" fill="url(#mc-g-emerald)"/><circle cx="11.8" cy="7.5" r="1" fill="#fef08a"/><rect x="5.2" y="18.8" width="13.6" height="2.6" rx="1.2" fill="url(#mc-g-silver)"/>'),
    '🏰': icon(
      '<path d="M4 20.5V9.5h3v2h2.5v-2h5v2H17v-2h3v11H4z" fill="url(#mc-g-silver)"/>' +
      '<path d="M4 9.5V6h2.8v3.5M10 9.5V4.8h4v4.7M17.2 9.5V6H20v3.5" fill="url(#mc-g-violet)"/>' +
      '<path d="M9.5 20.5v-4.5a2.5 2.5 0 0 1 5 0v4.5z" fill="url(#mc-g-walnut)"/>' +
      '<path d="M12 2.2v2.6M12 2.2l3 1.1-3 1.1" fill="url(#mc-g-rose)" stroke="url(#mc-g-rose)" stroke-width="0.9"/>'
    ),

    // ── Combat, Play & Competition ──
    '⚔️': icon(
      '<path d="M3.5 3.5l4 .8 8.8 8.8-3.2 3.2-8.8-8.8-.8-4z" fill="url(#mc-g-sky)" stroke="#0284c7" stroke-width="0.6"/>' +
      '<path d="M20.5 3.5l-4 .8-8.8 8.8 3.2 3.2 8.8-8.8.8-4z" fill="url(#mc-g-silver)" stroke="#64748b" stroke-width="0.6"/>' +
      '<path d="M5.2 14.2l4.4 4.4M18.8 14.2l-4.4 4.4" stroke="url(#mc-g-gold)" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M4 20l2.8-2.8M20 20l-2.8-2.8" stroke="url(#mc-g-walnut)" stroke-width="2.2" stroke-linecap="round"/>' +
      '<circle cx="4" cy="20" r="1.4" fill="url(#mc-g-rose)"/><circle cx="20" cy="20" r="1.4" fill="url(#mc-g-rose)"/>'
    ),
    '🗡️': icon(
      '<path d="M19 3.5l1.5 1.5-9.8 11-2.7-2.7L19 3.5z" fill="url(#mc-g-silver)" stroke="#64748b" stroke-width="0.6"/>' +
      '<path d="M6.5 12.2l5.2 5.2" stroke="url(#mc-g-gold)" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M4.2 19.8l3.8-3.8" stroke="url(#mc-g-walnut)" stroke-width="2.4" stroke-linecap="round"/>' +
      '<circle cx="4" cy="20" r="1.4" fill="url(#mc-g-rose)"/>'
    ),
    '🏆': icon(
      '<path d="M6.2 5.8H4a2.4 2.4 0 0 0 0 4.8h2.2M17.8 5.8H20a2.4 2.4 0 0 1 0 4.8h-2.2" stroke="url(#mc-g-gold)" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M6.2 3.5h11.6v6.5a5.8 5.8 0 0 1-11.6 0V3.5z" fill="url(#mc-g-gold)" stroke="#b45309" stroke-width="0.6"/>' +
      '<path d="M9 6.2v3.2" stroke="#ffffff" stroke-opacity="0.65" stroke-width="1.4" stroke-linecap="round"/>' +
      '<rect x="10.4" y="15.2" width="3.2" height="3.2" fill="url(#mc-g-gold-deep)"/>' +
      '<rect x="6.5" y="18.2" width="11" height="3.2" rx="1.2" fill="url(#mc-g-walnut)"/>' +
      '<rect x="9" y="19.2" width="6" height="1.2" rx="0.5" fill="#fbbf24"/>'
    ),
    '🏅': icon(
      '<path d="M8.2 9.5L5.5 2.5h4.5l2 4.5 2-4.5h4.5l-2.7 7z" fill="url(#mc-g-blue)"/>' +
      '<path d="M10 2.5l2 4.5 2-4.5h-4z" fill="url(#mc-g-rose)"/>' +
      '<circle cx="12" cy="14.8" r="6" fill="url(#mc-g-gold)" stroke="#b45309" stroke-width="0.7"/>' +
      '<circle cx="12" cy="14.8" r="4.3" fill="url(#mc-g-gold-deep)" fill-opacity="0.25"/>' +
      '<path d="M12 11.4l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3z" fill="#fffbeb"/>'
    ),
    '🎖️': icon(
      '<path d="M7.2 2.5h9.6L15 9.5H9L7.2 2.5z" fill="url(#mc-g-rose)"/>' +
      '<rect x="10.5" y="2.5" width="3" height="7" fill="#fef08a"/>' +
      '<circle cx="12" cy="15.2" r="5.6" fill="url(#mc-g-gold)" stroke="#b45309" stroke-width="0.7"/>' +
      '<path d="M12 12.2l.9 1.8 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z" fill="#fffbeb"/>'
    ),
    '🥇': icon(
      '<path d="M8 8.8L6 2.5h12l-2 6.3z" fill="url(#mc-g-blue)"/>' +
      '<circle cx="12" cy="14.8" r="6.2" fill="url(#mc-g-gold)" stroke="#b45309" stroke-width="0.7"/>' +
      '<text x="12" y="18.2" text-anchor="middle" font-size="9.5" font-weight="900" fill="#78350f">1</text>'
    ),
    '🥈': icon(
      '<path d="M8 8.8L6 2.5h12l-2 6.3z" fill="url(#mc-g-blue)"/>' +
      '<circle cx="12" cy="14.8" r="6.2" fill="url(#mc-g-silver)" stroke="#475569" stroke-width="0.7"/>' +
      '<text x="12" y="18.2" text-anchor="middle" font-size="9.5" font-weight="900" fill="#1e293b">2</text>'
    ),
    '🥉': icon(
      '<path d="M8 8.8L6 2.5h12l-2 6.3z" fill="url(#mc-g-blue)"/>' +
      '<circle cx="12" cy="14.8" r="6.2" fill="url(#mc-g-walnut)" stroke="#f59e0b" stroke-width="0.7"/>' +
      '<text x="12" y="18.2" text-anchor="middle" font-size="9.5" font-weight="900" fill="#fef3c7">3</text>'
    ),
    '🎯': icon(
      '<circle cx="12" cy="12" r="9.4" fill="url(#mc-g-rose)"/>' +
      '<circle cx="12" cy="12" r="6.4" fill="#ffffff"/>' +
      '<circle cx="12" cy="12" r="3.8" fill="url(#mc-g-rose)"/>' +
      '<circle cx="12" cy="12" r="1.5" fill="#fef08a"/>' +
      '<path d="M13 11l6.8-6.8" stroke="url(#mc-g-sky)" stroke-width="1.8" stroke-linecap="round"/>' +
      '<path d="M18.5 2.8l2.7 2.7-2.2.8-1.3-1.3.8-2.2z" fill="url(#mc-g-sky)"/>'
    ),
    '🏟️': icon(
      '<path d="M2.8 8.8v7.4c0 2.3 4.1 4.2 9.2 4.2s9.2-1.9 9.2-4.2V8.8" fill="url(#mc-g-silver)"/>' +
      '<ellipse cx="12" cy="8.8" rx="9.2" ry="3.6" fill="url(#mc-g-emerald)" stroke="#ffffff" stroke-width="1.2"/>' +
      '<path d="M6.8 13.8v4.8M12 14.4v5.2M17.2 13.8v4.8" stroke="#475569" stroke-width="1.3"/>'
    ),
    '🎮': icon(
      '<rect x="2.2" y="6" width="19.6" height="12" rx="5.5" fill="url(#mc-g-violet)"/>' +
      '<path d="M6.5 12h4.4M8.7 9.8v4.4" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>' +
      '<circle cx="15" cy="10.4" r="1.25" fill="#fde047"/>' +
      '<circle cx="17.6" cy="12.2" r="1.25" fill="#34d399"/>' +
      '<circle cx="15" cy="13.8" r="1.25" fill="#38bdf8"/>'
    ),
    '🎲': icon(
      '<rect x="3" y="3" width="18" height="18" rx="4.2" fill="url(#mc-g-silver)" stroke="#94a3b8" stroke-width="0.7"/>' +
      '<circle cx="8.2" cy="8.2" r="1.5" fill="#1e293b"/><circle cx="15.8" cy="8.2" r="1.5" fill="#1e293b"/>' +
      '<circle cx="12" cy="12" r="1.6" fill="url(#mc-g-rose)"/>' +
      '<circle cx="8.2" cy="15.8" r="1.5" fill="#1e293b"/><circle cx="15.8" cy="15.8" r="1.5" fill="#1e293b"/>'
    ),
    '🃏': icon(
      '<rect x="4" y="2.4" width="16" height="19.2" rx="3" fill="#ffffff" stroke="#cbd5e1" stroke-width="0.8"/>' +
      '<path d="M12 7.2l3.4 4.8-3.4 4.8L8.6 12z" fill="url(#mc-g-rose)"/>' +
      '<circle cx="7.2" cy="5.8" r="1" fill="#e11d48"/><circle cx="16.8" cy="18.2" r="1" fill="#e11d48"/>'
    ),
    '🧩': icon(
      '<path d="M19.2 13a2.1 2.1 0 1 0 0-4H17.8V6a2 2 0 0 0-2-2h-2.8a2.1 2.1 0 1 0-4 0H6a2 2 0 0 0-2 2v3a2.1 2.1 0 1 1 0 4v3a2 2 0 0 0 2 2h3a2.1 2.1 0 1 1 4 0h2.8a2 2 0 0 0 2-2v-3h1.4z" fill="url(#mc-g-emerald)" stroke="#047857" stroke-width="0.6"/>' +
      '<path d="M7 7.5h3.5" stroke="#ffffff" stroke-opacity="0.5" stroke-width="1.3" stroke-linecap="round"/>'
    ),
    '🏁': icon(
      '<path d="M4.2 21V3.8" stroke="url(#mc-g-silver)" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M5 4.2h14l-2 4.4 2 4.4H5V4.2z" fill="#ffffff" stroke="#94a3b8" stroke-width="0.7"/>' +
      '<rect x="5.2" y="4.5" width="3.8" height="4.1" fill="#1e293b"/><rect x="12.8" y="4.5" width="3.8" height="4.1" fill="#1e293b"/>' +
      '<rect x="9" y="8.6" width="3.8" height="4.1" fill="#1e293b"/>'
    ),

    // ── Status, Security & Trust ──
    '✓': icon('<path d="M4.8 12.6l4.6 4.6L19.4 7.2" stroke="url(#mc-g-emerald)" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>'),
    '✅': icon(
      '<circle cx="12" cy="12" r="9.6" fill="url(#mc-g-emerald)"/>' +
      '<path d="M7.8 12.3l2.8 2.9 5.6-5.8" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'
    ),
    '❌': icon(
      '<circle cx="12" cy="12" r="9.6" fill="url(#mc-g-rose)"/>' +
      '<path d="M8.6 8.6l6.8 6.8M15.4 8.6l-6.8 6.8" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>'
    ),
    '✖': icon('<path d="M6.8 6.8l10.4 10.4M17.2 6.8L6.8 17.2" stroke="url(#mc-g-rose)" stroke-width="2.5" stroke-linecap="round"/>'),
    '✕': icon('<path d="M6.8 6.8l10.4 10.4M17.2 6.8L6.8 17.2" stroke="#cbd5e1" stroke-width="2.2" stroke-linecap="round"/>'),
    '✗': icon('<path d="M6.8 6.8l10.4 10.4M17.2 6.8L6.8 17.2" stroke="url(#mc-g-rose)" stroke-width="2.5" stroke-linecap="round"/>'),
    '⚠️': icon(
      '<path d="M10.4 3.8L2.1 18.1a1.9 1.9 0 0 0 1.6 2.9h16.6a1.9 1.9 0 0 0 1.6-2.9L13.6 3.8a1.9 1.9 0 0 0-3.2 0z" fill="url(#mc-g-gold)"/>' +
      '<path d="M12 9v4.5" stroke="#451a03" stroke-width="2.3" stroke-linecap="round"/>' +
      '<circle cx="12" cy="16.9" r="1.2" fill="#451a03"/>'
    ),
    '🚫': icon(
      '<circle cx="12" cy="12" r="9.4" fill="url(#mc-g-rose)"/>' +
      '<circle cx="12" cy="12" r="6.4" fill="#0f172a"/>' +
      '<path d="M6.5 6.5l11 11" stroke="url(#mc-g-rose)" stroke-width="2.5" stroke-linecap="round"/>'
    ),
    '🚨': icon(
      '<path d="M6.8 17.5v-5.2a5.2 5.2 0 0 1 10.4 0v5.2H6.8z" fill="url(#mc-g-rose)"/>' +
      '<path d="M9.2 12.2a2.8 2.8 0 0 1 2.8-2.4" stroke="#ffffff" stroke-opacity="0.7" stroke-width="1.4" stroke-linecap="round"/>' +
      '<rect x="4.5" y="17.5" width="15" height="3.2" rx="1.2" fill="url(#mc-g-silver)"/>' +
      '<path d="M12 2.2v2M5 5l1.5 1.5M19 5l-1.5 1.5" stroke="#fbbf24" stroke-width="2" stroke-linecap="round"/>'
    ),
    '🛡️': icon(
      '<path d="M12 2.4l7.8 3v6c0 5.1-3.3 8.8-7.8 10.3-4.5-1.5-7.8-5.2-7.8-10.3v-6l7.8-3z" fill="url(#mc-g-blue)" stroke="#bae6fd" stroke-width="0.9" stroke-linejoin="round"/>' +
      '<path d="M12 2.4l7.8 3v6c0 5.1-3.3 8.8-7.8 10.3V2.4z" fill="#0f172a" fill-opacity="0.18"/>' +
      '<path d="M8.8 12.1l2.2 2.2 4.3-4.5" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'
    ),
    '🔒': icon(
      '<path d="M7.8 10.5V7.5a4.2 4.2 0 0 1 8.4 0v3" stroke="url(#mc-g-silver)" stroke-width="2.2" stroke-linecap="round"/>' +
      '<rect x="4.2" y="10.2" width="15.6" height="10.8" rx="2.8" fill="url(#mc-g-gold)"/>' +
      '<circle cx="12" cy="14.8" r="1.5" fill="#451a03"/><path d="M12 16v2.2" stroke="#451a03" stroke-width="1.6" stroke-linecap="round"/>'
    ),
    '🔓': icon(
      '<path d="M7.8 10.5V7.5a4.2 4.2 0 0 1 7.8-2" stroke="url(#mc-g-silver)" stroke-width="2.2" stroke-linecap="round"/>' +
      '<rect x="4.2" y="10.2" width="15.6" height="10.8" rx="2.8" fill="url(#mc-g-emerald)"/>' +
      '<circle cx="12" cy="15.4" r="1.5" fill="#ffffff"/>'
    ),
    '🔐': icon(
      '<path d="M7.8 10.5V7.5a4.2 4.2 0 0 1 8.4 0v3" stroke="url(#mc-g-silver)" stroke-width="2.2" stroke-linecap="round"/>' +
      '<rect x="4.2" y="10.2" width="15.6" height="10.8" rx="2.8" fill="url(#mc-g-gold)"/>' +
      '<circle cx="12" cy="15.4" r="1.6" fill="#451a03"/>'
    ),
    '🔑': icon(
      '<circle cx="7.8" cy="15.6" r="4.6" fill="url(#mc-g-gold)" stroke="#b45309" stroke-width="0.7"/>' +
      '<circle cx="7.2" cy="16.2" r="1.6" fill="#0f172a"/>' +
      '<path d="M11 12.4l8.8-8.8M16.5 6.9l2.8 2.8M14 9.4l2.2 2.2" stroke="url(#mc-g-gold)" stroke-width="2.4" stroke-linecap="round"/>'
    ),
    '👮': icon(
      '<path d="M12 2.4l7.8 3v6c0 5.1-3.3 8.8-7.8 10.3-4.5-1.5-7.8-5.2-7.8-10.3v-6l7.8-3z" fill="url(#mc-g-blue)" stroke="#93c5fd" stroke-width="0.9"/>' +
      '<path d="M12 7.6l1.3 2.6 2.9.4-2.1 2 .5 2.9-2.6-1.4-2.6 1.4.5-2.9-2.1-2 2.9-.4z" fill="url(#mc-g-gold)"/>'
    ),

    // ── Navigation, Dock, Controls & Media ──
    '🏠': icon(
      '<path d="M4.5 11.2h15v8.6a1.4 1.4 0 0 1-1.4 1.4H5.9a1.4 1.4 0 0 1-1.4-1.4v-8.6z" fill="#f8fafc"/>' +
      '<path d="M2.5 11.5L12 3.2l9.5 8.3a1 1 0 0 1-.7 1.7H3.2a1 1 0 0 1-.7-1.7z" fill="url(#mc-g-coral)"/>' +
      '<path d="M9.6 21.2v-5.8a1 1 0 0 1 1-1h2.8a1 1 0 0 1 1 1v5.8z" fill="url(#mc-g-walnut)"/>' +
      '<rect x="15.2" y="14.2" width="2.6" height="2.6" rx="0.5" fill="url(#mc-g-sky)"/>'
    ),
    '🌐': icon(
      '<circle cx="12" cy="12" r="9.4" fill="url(#mc-g-blue)"/>' +
      '<ellipse cx="12" cy="12" rx="4.4" ry="9.4" stroke="#e0f2fe" stroke-opacity="0.85" stroke-width="1.4"/>' +
      '<path d="M2.8 12h18.4M4.6 7.5h14.8M4.6 16.5h14.8" stroke="#e0f2fe" stroke-opacity="0.75" stroke-width="1.3"/>'
    ),
    '🌍': icon(
      '<circle cx="12" cy="12" r="9.4" fill="url(#mc-g-blue)"/>' +
      '<path d="M7.2 4.5c2 1 2.4 3 1.2 4.6-.9 1.2 2 2.1 1.6 3.8-.3 1.5-2.2 2.6-2.4 4.4l-2.8-2.4C3.8 11.2 4.8 7 7.2 4.5z" fill="url(#mc-g-emerald)"/>' +
      '<path d="M15 4.8c-1.1 1.7.4 3.2 2 3.8 1.2.5.4 2.6-.6 3.7-.9 1 .9 2.4 2.4 2.8 1.5-1.8 2.2-4.6 1.4-7.4-.8-1.4-2.8-2.6-5.2-2.9z" fill="url(#mc-g-emerald)"/>' +
      '<path d="M6.8 6.5a6.5 6.5 0 0 1 4-1.8" stroke="#ffffff" stroke-opacity="0.5" stroke-width="1.2" stroke-linecap="round"/>'
    ),
    '🧭': icon(
      '<circle cx="12" cy="12" r="9.4" fill="url(#mc-g-gold)" stroke="#b45309" stroke-width="0.7"/>' +
      '<circle cx="12" cy="12" r="7.2" fill="#0f172a"/>' +
      '<polygon points="16.4 7.6 13.6 13.6 10.4 10.4 16.4 7.6" fill="url(#mc-g-rose)"/>' +
      '<polygon points="7.6 16.4 10.4 10.4 13.6 13.6 7.6 16.4" fill="#e2e8f0"/>' +
      '<circle cx="12" cy="12" r="1.4" fill="#fbbf24"/>'
    ),
    '🔍': icon(
      '<circle cx="10.6" cy="10.6" r="6.8" fill="url(#mc-g-sky)" fill-opacity="0.45" stroke="url(#mc-g-silver)" stroke-width="2.2"/>' +
      '<path d="M7.6 8.2a3.6 3.6 0 0 1 3.6-1.4" stroke="#ffffff" stroke-opacity="0.85" stroke-width="1.4" stroke-linecap="round"/>' +
      '<path d="M15.8 15.8l4.8 4.8" stroke="url(#mc-g-gold)" stroke-width="2.8" stroke-linecap="round"/>'
    ),
    '⚙️': icon(
      '<circle cx="12" cy="12" r="7.4" fill="url(#mc-g-silver)" stroke="url(#mc-g-silver)" stroke-width="2.6" stroke-dasharray="3.2 2.4"/>' +
      '<circle cx="12" cy="12" r="5.2" fill="url(#mc-g-silver)"/>' +
      '<circle cx="12" cy="12" r="2.6" fill="#0f172a"/>'
    ),
    '🔄': icon(
      '<path d="M20 11.5a8 8 0 0 0-14.2-4.8L4 8.5M4 4v4.5h4.5" stroke="url(#mc-g-sky)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M4 12.5a8 8 0 0 0 14.2 4.8L20 15.5M20 20v-4.5h-4.5" stroke="url(#mc-g-emerald)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'
    ),
    '▶': icon('<path d="M7 4.8l12 7.2-12 7.2V4.8z" fill="url(#mc-g-sky)"/>'),
    '◀': icon('<path d="M17 4.8L5 12l12 7.2V4.8z" fill="url(#mc-g-sky)"/>'),
    '⏮': icon('<rect x="4.2" y="5.2" width="2.6" height="13.6" rx="1.2" fill="url(#mc-g-sky)"/><path d="M18.8 5.5L8.8 12l10 6.5V5.5z" fill="url(#mc-g-silver)"/>'),
    '⏭': icon('<rect x="17.2" y="5.2" width="2.6" height="13.6" rx="1.2" fill="url(#mc-g-sky)"/><path d="M5.2 5.5l10 6.5-10 6.5V5.5z" fill="url(#mc-g-silver)"/>'),
    '⏸️': icon('<rect x="5.8" y="4.5" width="4.4" height="15" rx="1.5" fill="url(#mc-g-sky)"/><rect x="13.8" y="4.5" width="4.4" height="15" rx="1.5" fill="url(#mc-g-sky)"/>'),
    '🔊': icon(
      '<path d="M11 5.2L6.2 9H3.4a1.2 1.2 0 0 0-1.2 1.2v3.6A1.2 1.2 0 0 0 3.4 15h2.8l4.8 3.8V5.2z" fill="url(#mc-g-blue)"/>' +
      '<path d="M15.2 8.8a4.8 4.8 0 0 1 0 6.4M18.4 6a8.8 8.8 0 0 1 0 12" stroke="url(#mc-g-sky)" stroke-width="2" stroke-linecap="round"/>'
    ),
    '🔇': icon(
      '<path d="M11 5.2L6.2 9H3.4a1.2 1.2 0 0 0-1.2 1.2v3.6A1.2 1.2 0 0 0 3.4 15h2.8l4.8 3.8V5.2z" fill="url(#mc-g-silver)"/>' +
      '<path d="M21 9.2l-5.2 5.2M15.8 9.2L21 14.4" stroke="url(#mc-g-rose)" stroke-width="2.2" stroke-linecap="round"/>'
    ),
    '🎙️': icon(
      '<rect x="8.6" y="2.6" width="6.8" height="10.8" rx="3.4" fill="url(#mc-g-pink)"/>' +
      '<path d="M10.4 5.5h3.2M10.4 8h3.2" stroke="#ffffff" stroke-opacity="0.65" stroke-width="1.2" stroke-linecap="round"/>' +
      '<path d="M5.5 10.6a6.5 6.5 0 0 0 13 0M12 17.2v3.6M8.5 20.8h7" stroke="url(#mc-g-silver)" stroke-width="2" stroke-linecap="round"/>'
    ),
    '🎵': icon(
      '<path d="M9.5 17.5V5.2l10.2-2v12.3" stroke="url(#mc-g-violet)" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<circle cx="6.8" cy="17.8" r="3" fill="url(#mc-g-pink)"/>' +
      '<circle cx="17" cy="15.8" r="3" fill="url(#mc-g-sky)"/>'
    ),
    '🎬': icon(
      '<rect x="2.6" y="8.2" width="18.8" height="11.8" rx="2.4" fill="url(#mc-g-dark)" stroke="#94a3b8" stroke-width="0.9"/>' +
      '<rect x="2.6" y="4.2" width="18.8" height="4.4" rx="1.6" fill="url(#mc-g-violet)"/>' +
      '<path d="M7 4.2l2.2 4.4M13 4.2l2.2 4.4" stroke="#ffffff" stroke-width="1.6"/>' +
      '<polygon points="10.2 11.4 15.2 14.1 10.2 16.8" fill="url(#mc-g-gold)"/>'
    ),
    '🗑️': icon(
      '<path d="M5.4 7.2h13.2l-1.1 12.8a2 2 0 0 1-2 1.8h-7a2 2 0 0 1-2-1.8L5.4 7.2z" fill="url(#mc-g-rose)"/>' +
      '<rect x="3.4" y="5.6" width="17.2" height="2.2" rx="1" fill="url(#mc-g-silver)"/>' +
      '<path d="M9.2 5.6V4a1.4 1.4 0 0 1 1.4-1.4h2.8A1.4 1.4 0 0 1 14.8 4v1.6" stroke="url(#mc-g-silver)" stroke-width="1.8"/>' +
      '<path d="M9.6 11v6.5M14.4 11v6.5" stroke="#ffffff" stroke-opacity="0.7" stroke-width="1.5" stroke-linecap="round"/>'
    ),

    // ── People, Bots, Social, Chat & Mail (Expressive, Warm & Humanful) ──
    '🤖': icon(
      '<path d="M12 3.2V6.6" stroke="url(#mc-g-silver)" stroke-width="2" stroke-linecap="round"/>' +
      '<circle cx="12" cy="2.7" r="1.7" fill="url(#mc-g-coral)"/>' +
      '<circle cx="11.5" cy="2.2" r="0.55" fill="#ffffff" fill-opacity="0.85"/>' +
      '<rect x="3.4" y="6.6" width="17.2" height="13.6" rx="5.2" fill="url(#mc-g-sky)" stroke="#0284c7" stroke-width="0.6"/>' +
      '<path d="M6.8 8.2h10.4" stroke="#ffffff" stroke-opacity="0.55" stroke-width="1.2" stroke-linecap="round"/>' +
      '<rect x="5.8" y="9.8" width="12.4" height="6.2" rx="3" fill="#0f172a"/>' +
      '<path d="M8.1 12.9c.5-1.1 1.7-1.1 2.2 0M13.7 12.9c.5-1.1 1.7-1.1 2.2 0" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round"/>' +
      '<circle cx="7.4" cy="14.3" r="0.85" fill="#fb7185" fill-opacity="0.65"/><circle cx="16.6" cy="14.3" r="0.85" fill="#fb7185" fill-opacity="0.65"/>' +
      '<path d="M9.8 17.7c1.2.8 3.2.8 4.4 0" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round"/>'
    ),
    '👤': icon(
      '<path d="M4.2 20.6c.7-4.3 3.7-6.8 7.8-6.8s7.1 2.5 7.8 6.8a1 1 0 0 1-1 1.1H5.2a1 1 0 0 1-1-1.1z" fill="url(#mc-g-blue)"/>' +
      '<path d="M9.6 14.2l2.4 2.4 2.4-2.4" fill="#ffffff" fill-opacity="0.85"/>' +
      '<circle cx="12" cy="8.2" r="4.4" fill="url(#mc-g-peach)"/>' +
      '<path d="M7.8 7.6c.6-2.5 2.4-3.8 4.4-3.8 2.2 0 3.7 1.3 4.2 3.5-1.6-1-5.6-1.2-8.6.3z" fill="url(#mc-g-walnut)"/>' +
      '<circle cx="10.4" cy="8.6" r="0.65" fill="#1e293b"/><circle cx="13.6" cy="8.6" r="0.65" fill="#1e293b"/>' +
      '<path d="M10.7 10.4c.8.6 1.8.6 2.6 0" stroke="#c2410c" stroke-width="1" stroke-linecap="round"/>'
    ),
    '👥': icon(
      '<path d="M2.4 20.4c.6-3.7 3.1-5.8 6.8-5.8s6.2 2.1 6.8 5.8H2.4z" fill="url(#mc-g-blue)"/>' +
      '<circle cx="9.2" cy="8.4" r="3.8" fill="url(#mc-g-peach)"/>' +
      '<path d="M5.6 7.8c.5-2.1 2-3.2 3.7-3.2s3.2 1.1 3.6 3c-1.4-.9-4.8-1-7.3.2z" fill="url(#mc-g-walnut)"/>' +
      '<circle cx="7.9" cy="8.8" r="0.55" fill="#1e293b"/><circle cx="10.5" cy="8.8" r="0.55" fill="#1e293b"/>' +
      '<path d="M8.2 10.2c.6.5 1.4.5 2 0" stroke="#c2410c" stroke-width="0.9" stroke-linecap="round"/>' +
      '<path d="M15.4 15c2.9.3 5.1 2.1 5.7 5.4h-4.6" fill="url(#mc-g-violet)"/>' +
      '<circle cx="16.4" cy="9.4" r="3" fill="url(#mc-g-gold)"/>' +
      '<circle cx="15.5" cy="9.6" r="0.5" fill="#1e293b"/><circle cx="17.5" cy="9.6" r="0.5" fill="#1e293b"/>'
    ),
    '🤝': icon(
      '<path d="M2.2 11.8l4.6-4.6 5 5-3.9 3.9-5.7-4.3z" fill="url(#mc-g-peach)"/>' +
      '<path d="M21.8 11.8l-4.6-4.6-5 5 3.9 3.9 5.7-4.3z" fill="url(#mc-g-gold)"/>' +
      '<path d="M7.6 14.2l4.4 4.4 4.4-4.4" stroke="url(#mc-g-emerald)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M9.6 12.6l2.4 2.4 2.4-2.4" stroke="#ffffff" stroke-opacity="0.7" stroke-width="1.3" stroke-linecap="round"/>'
    ),
    '💬': icon(
      '<path d="M20.8 11.2a8.2 8.2 0 0 1-8.7 8.1 8.8 8.8 0 0 1-3.8-.8L3 20.8l1.8-4.9A7.9 7.9 0 0 1 3.6 11.2a8.2 8.2 0 0 1 8.4-8h.4a8.2 8.2 0 0 1 8.4 8z" fill="url(#mc-g-sky)"/>' +
      '<path d="M7.2 6.2a6.4 6.4 0 0 1 5-1.4" stroke="#ffffff" stroke-opacity="0.55" stroke-width="1.3" stroke-linecap="round"/>' +
      '<circle cx="8.6" cy="11.4" r="1.3" fill="#ffffff"/><circle cx="12.2" cy="11.4" r="1.3" fill="#fef08a"/><circle cx="15.8" cy="11.4" r="1.3" fill="#ffffff"/>'
    ),
    '📢': icon(
      '<path d="M4 10h3.2l7.5-4.2v12.4L7.2 14H4a1.2 1.2 0 0 1-1.2-1.2v-1.6A1.2 1.2 0 0 1 4 10z" fill="url(#mc-g-coral)"/>' +
      '<path d="M6.5 14l1.4 4.8" stroke="url(#mc-g-silver)" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M17.5 9a4 4 0 0 1 0 6M20 6.5a7.5 7.5 0 0 1 0 11" stroke="url(#mc-g-gold)" stroke-width="1.9" stroke-linecap="round"/>'
    ),
    '📨': icon(
      '<rect x="2.6" y="4.8" width="18.8" height="14.4" rx="2.8" fill="url(#mc-g-sky)"/>' +
      '<path d="M3.4 6.6l8.6 6.4 8.6-6.4" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
    ),
    '📩': icon(
      '<rect x="2.6" y="4.8" width="18.8" height="14.4" rx="2.8" fill="url(#mc-g-blue)"/>' +
      '<path d="M3.4 6.6l8.6 6.4 8.6-6.4" stroke="#fef08a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
    ),
    '✉️': icon(
      '<rect x="2.6" y="4.8" width="18.8" height="14.4" rx="2.8" fill="#f8fafc" stroke="#cbd5e1" stroke-width="0.8"/>' +
      '<path d="M3.4 6.6l8.6 6.4 8.6-6.4" stroke="url(#mc-g-blue)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
    ),
    '📧': icon(
      '<rect x="2.6" y="4.8" width="18.8" height="14.4" rx="2.8" fill="url(#mc-g-sky)"/>' +
      '<path d="M3.4 6.6l8.6 6.4 8.6-6.4" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
    ),
    '📥': icon(
      '<path d="M3.6 13h4.8l1.6 2.6h4l1.6-2.6h4.8v5.6a2 2 0 0 1-2 2H5.6a2 2 0 0 1-2-2V13z" fill="url(#mc-g-blue)"/>' +
      '<path d="M12 3.5v8M8.8 8.4L12 11.6l3.2-3.2" stroke="url(#mc-g-emerald)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'
    ),

    // ── Themes, Seasons, Elements & Magic ──
    '🫧': icon(
      '<circle cx="9.4" cy="13.6" r="5.8" fill="url(#mc-g-sky)" fill-opacity="0.72" stroke="#e0f2fe" stroke-width="1.2"/>' +
      '<path d="M6.8 11.2a3.4 3.4 0 0 1 3.2-1.5" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round"/>' +
      '<circle cx="17.2" cy="7.2" r="3.4" fill="url(#mc-g-pink)" fill-opacity="0.75" stroke="#fbcfe8" stroke-width="1.1"/>' +
      '<circle cx="17.6" cy="16.8" r="2.2" fill="url(#mc-g-violet)" fill-opacity="0.8"/>'
    ),
    '🎨': icon(
      '<path d="M12 2.6a9.4 9.4 0 1 0 0 18.8c1.5 0 2.5-.9 2.5-2.1 0-.6-.2-1.1-.6-1.5-.4-.4-.6-.9-.6-1.4 0-1 .9-1.9 2-1.9h2.1A4.3 4.3 0 0 0 21.4 10.2C21.4 5.8 17.1 2.6 12 2.6z" fill="url(#mc-g-peach)"/>' +
      '<circle cx="7.6" cy="10.8" r="1.6" fill="#f43f5e"/><circle cx="11.2" cy="7" r="1.6" fill="#f59e0b"/><circle cx="16" cy="8.6" r="1.6" fill="#10b981"/><circle cx="8.6" cy="15.4" r="1.5" fill="#3b82f6"/>'
    ),
    '⚡': icon('<polygon points="13.4 2 4 13.4 11.6 13.4 10.6 22 20 10.6 12.4 10.6 13.4 2" fill="url(#mc-g-gold)" stroke="#fef08a" stroke-width="0.8" stroke-linejoin="round"/>'),
    '🔥': icon(
      '<path d="M12.2 2.2c.6 3.6-2.7 5.5-2.7 8.5 0 1.4 1 2.4 2.4 2.4s2.4-1 2.4-2.4c0-.9-.4-1.8-.9-2.5 2.6 1.8 4.6 4.5 4.6 7.4a6.2 6.2 0 1 1-12.4 0c0-3.9 3-7.6 6.6-13.4z" fill="url(#mc-g-flame)"/>' +
      '<path d="M12 19.2a2.8 2.8 0 0 1-2.8-2.8c0-1.6 1.6-2.8 2.8-4.6 1.2 1.8 2.8 3 2.8 4.6a2.8 2.8 0 0 1-2.8 2.8z" fill="#fef08a"/>'
    ),
    '✨': icon(
      '<path d="M11.2 2.6l2 5.4 5.4 2-5.4 2-2 5.4-2-5.4-5.4-2 5.4-2 2-5.4z" fill="url(#mc-g-gold)"/>' +
      '<path d="M18.6 14.2l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1 1-2.4z" fill="url(#mc-g-sky)"/>'
    ),
    '★': icon('<polygon points="12 2.4 15 8.6 21.8 9.5 16.9 14.2 18.1 21 12 17.8 5.9 21 7.1 14.2 2.2 9.5 9 8.6 12 2.4" fill="url(#mc-g-gold)" stroke="#fef08a" stroke-width="0.7" stroke-linejoin="round"/>'),
    '☆': icon('<polygon points="12 2.6 14.9 8.6 21.5 9.5 16.7 14.1 17.9 20.6 12 17.5 6.1 20.6 7.3 14.1 2.5 9.5 9.1 8.6 12 2.6" stroke="url(#mc-g-gold)" stroke-width="1.8" stroke-linejoin="round"/>'),
    '💎': icon(
      '<polygon points="6.2 3.4 17.8 3.4 21.6 9.2 12 21 2.4 9.2 6.2 3.4" fill="url(#mc-g-sky)"/>' +
      '<polygon points="12 3.4 17.8 3.4 21.6 9.2 12 9.2" fill="#bae6fd" fill-opacity="0.55"/>' +
      '<polygon points="8.6 9.2 15.4 9.2 12 21" fill="#0284c7" fill-opacity="0.45"/>' +
      '<path d="M2.6 9.2h18.8" stroke="#ffffff" stroke-opacity="0.7" stroke-width="1.2"/>'
    ),
    '❄️': icon(
      '<path d="M12 2.5v19M3.2 12h17.6M5.2 5.2l13.6 13.6M18.8 5.2L5.2 18.8" stroke="url(#mc-g-sky)" stroke-width="2.1" stroke-linecap="round"/>' +
      '<circle cx="12" cy="12" r="2.8" fill="#ffffff"/>'
    ),
    '🌸': icon(
      '<circle cx="12" cy="6.6" r="3.2" fill="url(#mc-g-pink)"/>' +
      '<circle cx="17" cy="10.2" r="3.2" fill="url(#mc-g-pink)"/>' +
      '<circle cx="15.2" cy="16" r="3.2" fill="url(#mc-g-pink)"/>' +
      '<circle cx="8.8" cy="16" r="3.2" fill="url(#mc-g-pink)"/>' +
      '<circle cx="7" cy="10.2" r="3.2" fill="url(#mc-g-pink)"/>' +
      '<circle cx="12" cy="12" r="2.6" fill="url(#mc-g-gold)"/>'
    ),
    '☀️': icon(
      '<circle cx="12" cy="12" r="5.2" fill="url(#mc-g-gold)"/>' +
      '<path d="M12 2.2v2.6M12 19.2v2.6M4.8 4.8l1.8 1.8M17.4 17.4l1.8 1.8M2.2 12h2.6M19.2 12h2.6M4.8 19.2l1.8-1.8M17.4 6.6l1.8-1.8" stroke="#fbbf24" stroke-width="2.2" stroke-linecap="round"/>'
    ),
    '🍂': icon(
      '<path d="M19.4 4.6C11.8 4.6 6.8 8.8 5.8 16.2l-2 3 3-2c7.4-1 12.6-6 12.6-12.6z" fill="url(#mc-g-flame)"/>' +
      '<path d="M7.2 16.8l7.6-7.6" stroke="#fef08a" stroke-width="1.6" stroke-linecap="round"/>'
    ),
    '💥': icon(
      '<polygon points="12 2.2 14.5 7.8 20.8 6 16.5 11.4 21.6 15.8 15 15.4 13.8 21.6 10.4 16.2 4 18.8 7.5 13 2.4 9.4 8.6 9 12 2.2" fill="url(#mc-g-flame)"/>' +
      '<circle cx="12" cy="12" r="3" fill="#fef08a"/>'
    ),
    '💣': icon(
      '<circle cx="10.2" cy="14.4" r="6.6" fill="url(#mc-g-dark)" stroke="#64748b" stroke-width="0.9"/>' +
      '<path d="M7.2 11.4a3.2 3.2 0 0 1 3-1.4" stroke="#ffffff" stroke-opacity="0.55" stroke-width="1.5" stroke-linecap="round"/>' +
      '<path d="M14.8 9.6l2.4-2.4" stroke="url(#mc-g-gold)" stroke-width="2.2" stroke-linecap="round"/>' +
      '<circle cx="19" cy="5.4" r="2.2" fill="url(#mc-g-flame)"/>'
    ),
    '🌫️': icon('<path d="M3.5 8.5h17M5.5 12.5h15M3 16.5h16" stroke="url(#mc-g-silver)" stroke-width="2.4" stroke-linecap="round"/>'),
    '🌀': icon('<path d="M12 12a2 2 0 1 0-2-2 4 4 0 0 0 4 4 6 6 0 0 0 6-6 8 8 0 0 0-8-8 9.6 9.6 0 0 0-9.6 9.6" stroke="url(#mc-g-violet)" stroke-width="2.4" stroke-linecap="round"/>'),
    '🏔️': icon(
      '<path d="M2.5 19.8l6.4-12.6 4.4 7.6 3.1-5.4 5.1 10.4H2.5z" fill="url(#mc-g-blue)"/>' +
      '<path d="M6.4 12.2L8.9 7.2l2.6 4.5-1.6 1.2-1.2-1.1-1.3 1.2-1-.8z" fill="#ffffff"/>'
    ),
    '🌌': icon(
      '<circle cx="12" cy="12" r="8.8" fill="url(#mc-g-violet)"/>' +
      '<ellipse cx="12" cy="12" rx="9.4" ry="3.2" transform="rotate(-24 12 12)" stroke="#fef08a" stroke-width="1.7"/>' +
      '<circle cx="12" cy="12" r="2.6" fill="url(#mc-g-gold)"/>'
    ),
    '🧊': icon(
      '<polygon points="12 2.4 20.6 7.2 20.6 16.8 12 21.6 3.4 16.8 3.4 7.2 12 2.4" fill="url(#mc-g-sky)"/>' +
      '<polygon points="12 2.4 20.6 7.2 12 12 3.4 7.2" fill="#e0f2fe" fill-opacity="0.75"/>' +
      '<polygon points="12 12 20.6 7.2 20.6 16.8 12 21.6" fill="#0284c7" fill-opacity="0.45"/>'
    ),

    // ── Learning, Analysis, Tools & Time ──
    '💡': icon(
      '<path d="M12 2.4a6.6 6.6 0 0 0-3.8 12v2h7.6v-2a6.6 6.6 0 0 0-3.8-12z" fill="url(#mc-g-gold)"/>' +
      '<path d="M9.6 7.2a3.2 3.2 0 0 1 2.6-1.4" stroke="#ffffff" stroke-opacity="0.75" stroke-width="1.4" stroke-linecap="round"/>' +
      '<rect x="9" y="16.8" width="6" height="2.4" rx="1" fill="url(#mc-g-silver)"/>' +
      '<rect x="10" y="19.6" width="4" height="1.8" rx="0.9" fill="#94a3b8"/>'
    ),
    '🧠': icon(
      '<path d="M9.5 4A3.5 3.5 0 0 0 6 7.5a3.4 3.4 0 0 0-2 3.2 3.4 3.4 0 0 0 2 3.2A3.5 3.5 0 0 0 9.5 19H12V4H9.5z" fill="url(#mc-g-pink)"/>' +
      '<path d="M14.5 4A3.5 3.5 0 0 1 18 7.5a3.4 3.4 0 0 1 2 3.2 3.4 3.4 0 0 1-2 3.2A3.5 3.5 0 0 1 14.5 19H12V4h2.5z" fill="url(#mc-g-violet)"/>' +
      '<path d="M12 4.5v14" stroke="#ffffff" stroke-opacity="0.4" stroke-width="1.2"/>'
    ),
    '📊': icon(
      '<rect x="3.5" y="12.5" width="4.4" height="8" rx="1.4" fill="url(#mc-g-emerald)"/>' +
      '<rect x="9.8" y="4.5" width="4.4" height="16" rx="1.4" fill="url(#mc-g-sky)"/>' +
      '<rect x="16.1" y="9" width="4.4" height="11.5" rx="1.4" fill="url(#mc-g-coral)"/>'
    ),
    '📈': icon(
      '<path d="M3 17.5l5.5-5.5 4 4L20.5 7" stroke="url(#mc-g-emerald)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M15 7h5.5v5.5" stroke="url(#mc-g-emerald)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'
    ),
    '📉': icon(
      '<path d="M3 7l5.5 5.5 4-4 8 8.5" stroke="url(#mc-g-rose)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M15 17h5.5v-5.5" stroke="url(#mc-g-rose)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'
    ),
    '📜': icon(
      '<rect x="4.6" y="3" width="14.8" height="18" rx="2.6" fill="url(#mc-g-peach)"/>' +
      '<path d="M8.2 7.8h7.6M8.2 11.8h7.6M8.2 15.8h4.8" stroke="#92400e" stroke-width="1.7" stroke-linecap="round"/>'
    ),
    '📖': icon(
      '<path d="M2.6 5.2h6a3.4 3.4 0 0 1 3.4 3.4v10.8a2.6 2.6 0 0 0-2.6-2.6H2.6V5.2z" fill="url(#mc-g-sky)"/>' +
      '<path d="M21.4 5.2h-6A3.4 3.4 0 0 0 12 8.6v10.8a2.6 2.6 0 0 1 2.6-2.6h6.8V5.2z" fill="url(#mc-g-blue)"/>'
    ),
    '📚': icon(
      '<rect x="3.6" y="4" width="4.8" height="16.4" rx="1.3" fill="url(#mc-g-rose)"/>' +
      '<rect x="9.6" y="3" width="4.8" height="17.4" rx="1.3" fill="url(#mc-g-sky)"/>' +
      '<rect x="15.6" y="5" width="4.8" height="15.4" rx="1.3" fill="url(#mc-g-emerald)"/>'
    ),
    '📋': icon(
      '<rect x="4.8" y="4.5" width="14.4" height="16.8" rx="2.6" fill="url(#mc-g-peach)"/>' +
      '<rect x="8.6" y="2.4" width="6.8" height="3.6" rx="1.3" fill="url(#mc-g-blue)"/>' +
      '<path d="M8.4 11h7.2M8.4 15h5" stroke="#78350f" stroke-width="1.7" stroke-linecap="round"/>'
    ),
    '📝': icon(
      '<path d="M14 2.6H6.2a2 2 0 0 0-2 2v14.8a2 2 0 0 0 2 2h11.6a2 2 0 0 0 2-2V8.2L14 2.6z" fill="#f8fafc"/>' +
      '<path d="M14 2.6v5.6h5.8z" fill="url(#mc-g-sky)"/>' +
      '<path d="M8 12.6h8M8 16.4h5.2" stroke="url(#mc-g-blue)" stroke-width="1.7" stroke-linecap="round"/>'
    ),
    '✏️': icon(
      '<path d="M16.8 3.4a2.5 2.5 0 0 1 3.6 3.6L8.2 19.2l-4.6 1.2 1.2-4.6L16.8 3.4z" fill="url(#mc-g-gold)"/>' +
      '<path d="M15.4 4.8l3.6 3.6" stroke="url(#mc-g-pink)" stroke-width="2.4"/>' +
      '<path d="M4.8 15.8l3.4 3.4-4.6 1.2 1.2-4.6z" fill="#fef08a"/>'
    ),
    '🧪': icon(
      '<path d="M9 3h6M10 3v6.2L5.6 18a2 2 0 0 0 1.7 3h9.4a2 2 0 0 0 1.7-3L14 9.2V3" fill="#e0f2fe" fill-opacity="0.35" stroke="url(#mc-g-silver)" stroke-width="1.6"/>' +
      '<path d="M7.2 15h9.6l1.4 3a1.5 1.5 0 0 1-1.3 2.2H7.1A1.5 1.5 0 0 1 5.8 18l1.4-3z" fill="url(#mc-g-emerald)"/>'
    ),
    '🔬': icon(
      '<path d="M13.6 3.8L9 11.4l3.2 2 4.6-7.6-3.2-2z" fill="url(#mc-g-sky)"/>' +
      '<path d="M14.6 11.4a5 5 0 0 1-2.6 7.2M6.2 18.8h11.6M9 21h6" stroke="url(#mc-g-silver)" stroke-width="2.1" stroke-linecap="round"/>'
    ),
    '⏱️': icon(
      '<circle cx="12" cy="13.2" r="7.6" fill="url(#mc-g-sky)"/>' +
      '<circle cx="12" cy="13.2" r="5.6" fill="#0f172a"/>' +
      '<path d="M12 9.8v3.6l2.6 1.6" stroke="#fef08a" stroke-width="1.9" stroke-linecap="round"/>' +
      '<path d="M9.2 2.8h5.6" stroke="url(#mc-g-gold)" stroke-width="2.2" stroke-linecap="round"/>'
    ),
    '⏰': icon(
      '<circle cx="12" cy="13.2" r="7.4" fill="url(#mc-g-coral)"/>' +
      '<circle cx="12" cy="13.2" r="5.4" fill="#ffffff"/>' +
      '<path d="M12 10v3.4l2.4 1.4" stroke="#0f172a" stroke-width="1.8" stroke-linecap="round"/>' +
      '<path d="M5 3.6L2.6 6M19 3.6L21.4 6" stroke="url(#mc-g-gold)" stroke-width="2.2" stroke-linecap="round"/>'
    ),
    '⏳': icon(
      '<path d="M6.2 3h11.6M6.2 21h11.6" stroke="url(#mc-g-walnut)" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M7.5 4.2v2.8l4.5 5-4.5 5v2.8h9V17l-4.5-5 4.5-5V4.2h-9z" fill="url(#mc-g-gold)"/>'
    ),
    '👁️': icon(
      '<path d="M2.2 12s3.6-6.6 9.8-6.6 9.8 6.6 9.8 6.6-3.6 6.6-9.8 6.6S2.2 12 2.2 12z" fill="#f8fafc"/>' +
      '<circle cx="12" cy="12" r="3.8" fill="url(#mc-g-blue)"/>' +
      '<circle cx="12" cy="12" r="1.7" fill="#0f172a"/>' +
      '<circle cx="10.8" cy="10.8" r="0.8" fill="#ffffff"/>'
    ),
    '📡': icon(
      '<path d="M5 19C1.4 15.4 1.4 8.6 5 5M8 16c-2-2-2-6 0-8M16 8c2 2 2 6 0 8M19 5c3.6 3.6 3.6 10.4 0 14" stroke="url(#mc-g-emerald)" stroke-width="2" stroke-linecap="round"/>' +
      '<circle cx="12" cy="12" r="2.6" fill="url(#mc-g-sky)"/>'
    ),
    '🖱️': icon(
      '<rect x="6.4" y="2.4" width="11.2" height="19.2" rx="5.6" fill="url(#mc-g-silver)"/>' +
      '<path d="M12 6.2v3.6" stroke="url(#mc-g-blue)" stroke-width="2.4" stroke-linecap="round"/>'
    ),
    '✋': icon('<path d="M17.6 11V6.4a1.4 1.4 0 0 0-2.8 0V10M14.8 10V4.6a1.4 1.4 0 0 0-2.8 0V10M12 10V5.6a1.4 1.4 0 0 0-2.8 0V12l-1.5-1.5a1.4 1.4 0 0 0-2 2L9.5 18a5.2 5.2 0 0 0 8.1-3.8V11z" fill="url(#mc-g-peach)" stroke="#ea580c" stroke-width="0.7" stroke-linejoin="round"/>'),
    '🏳️': icon('<path d="M4.6 20.8V3.8" stroke="url(#mc-g-silver)" stroke-width="2.1" stroke-linecap="round"/><path d="M5.2 4.2h13.2l-2.6 4.6 2.6 4.6H5.2V4.2z" fill="#f8fafc"/>'),
    '🚩': icon('<path d="M4.6 20.8V3.8" stroke="url(#mc-g-silver)" stroke-width="2.1" stroke-linecap="round"/><path d="M5.2 4.2h13.2l-2.6 4.6 2.6 4.6H5.2V4.2z" fill="url(#mc-g-rose)"/>'),
    '⚖️': icon('<path d="M12 3.2v17.4M5 7.4h14M8.2 20.6h7.6" stroke="url(#mc-g-gold)" stroke-width="2" stroke-linecap="round"/><path d="M5 7.4L2.4 13.8h5.2L5 7.4zM19 7.4l-2.6 6.4h5.2L19 7.4z" fill="url(#mc-g-gold)"/>'),
    '💾': icon('<path d="M19 20.6H5a1.8 1.8 0 0 1-1.8-1.8V5a1.8 1.8 0 0 1 1.8-1.8h10.8l5 5v10.6a1.8 1.8 0 0 1-1.8 1.8z" fill="url(#mc-g-blue)"/><rect x="7.4" y="12.8" width="9.2" height="7.8" rx="1" fill="#f8fafc"/><rect x="8" y="3.5" width="6.8" height="4.6" rx="0.8" fill="url(#mc-g-silver)"/>'),
    '🚀': icon(
      '<path d="M12 15.2l-3.2-3.2c1.1-3.8 4.4-8.2 12-9.8-1.6 7.6-6 10.9-8.8 13z" fill="url(#mc-g-silver)"/>' +
      '<path d="M15.8 3.6c1.6-.6 3.3-1.1 5-1.4-.3 1.7-.8 3.4-1.4 5l-3.6-3.6z" fill="url(#mc-g-rose)"/>' +
      '<circle cx="14.8" cy="9.2" r="1.8" fill="url(#mc-g-sky)"/>' +
      '<path d="M5 16.5c-1.5 1.2-2.2 4.2-2.2 4.2s3-.7 4.2-2.2" fill="url(#mc-g-flame)"/>'
    ),
    '💻': icon('<rect x="3.2" y="4.2" width="17.6" height="11.8" rx="2.2" fill="url(#mc-g-sky)" stroke="url(#mc-g-silver)" stroke-width="1.4"/><path d="M2 19.6h20" stroke="url(#mc-g-silver)" stroke-width="2.4" stroke-linecap="round"/>'),
    '📸': icon('<path d="M21 18.6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8.8a2 2 0 0 1 2-2h3.2L9.8 4.2h4.4l1.6 2.6H19a2 2 0 0 1 2 2v9.8z" fill="url(#mc-g-dark)" stroke="#94a3b8" stroke-width="0.9"/><circle cx="12" cy="13.6" r="3.8" fill="url(#mc-g-sky)" stroke="#ffffff" stroke-width="1.2"/><circle cx="17.4" cy="9.6" r="1" fill="url(#mc-g-gold)"/>'),
    '☠️': icon('<path d="M6.4 11.4a5.6 5.6 0 1 1 11.2 0c0 2.3-1 3.9-1.8 4.8v2.6H8.2v-2.6c-.8-.9-1.8-2.5-1.8-4.8z" fill="#f8fafc"/><circle cx="9.6" cy="11.2" r="1.4" fill="url(#mc-g-rose)"/><circle cx="14.4" cy="11.2" r="1.4" fill="url(#mc-g-rose)"/>'),
    '🎉': icon('<path d="M4.2 19.8l5-12.6 7.6 7.6-12.6 5z" fill="url(#mc-g-gold)"/><path d="M7.6 11.2l5.2 5.2" stroke="url(#mc-g-rose)" stroke-width="2.2"/><circle cx="15" cy="5.2" r="1.4" fill="#f472b6"/><circle cx="19.2" cy="8.8" r="1.4" fill="#38bdf8"/><circle cx="18.6" cy="14" r="1.3" fill="#34d399"/>'),
    '👍': icon('<path d="M7 10.5v9.8M14.8 5.8L14 10h5.5a1.9 1.9 0 0 1 1.8 2.5l-2.1 6.5a1.9 1.9 0 0 1-1.8 1.3H4.5A1.5 1.5 0 0 1 3 18.8v-6.8a1.5 1.5 0 0 1 1.5-1.5h2.5l3.6-6.6a2.4 2.4 0 0 1 4.2 1.9z" fill="url(#mc-g-peach)"/>'),
    '❤️': icon('<path d="M12 20.8l-1.2-1.1C5.6 15 2.6 12.2 2.6 8.5a4.9 4.9 0 0 1 4.9-4.9c1.9 0 3.6.9 4.5 2.4.9-1.5 2.6-2.4 4.5-2.4a4.9 4.9 0 0 1 4.9 4.9c0 3.7-3 6.5-8.2 11.2L12 20.8z" fill="url(#mc-g-rose)"/>'),
    '➕': icon('<path d="M12 4.8v14.4M4.8 12h14.4" stroke="url(#mc-g-emerald)" stroke-width="2.8" stroke-linecap="round"/>'),
    '🟢': icon('<circle cx="12" cy="12" r="7.2" fill="url(#mc-g-emerald)" stroke="#a7f3d0" stroke-width="1.2"/>'),
    '🟡': icon('<circle cx="12" cy="12" r="7.2" fill="url(#mc-g-gold)" stroke="#fef08a" stroke-width="1.2"/>'),
    '🔴': icon('<circle cx="12" cy="12" r="7.2" fill="url(#mc-g-rose)" stroke="#fecdd3" stroke-width="1.2"/>'),

    // ── Vibrant Expressive Bot & Character Avatars ──
    '🐱': icon('<path d="M5 10.2L4 4.2l5 3h6l5-3-1 6a7 7 0 0 1-14 0z" fill="url(#mc-g-gold)"/><path d="M5.6 5.6l2.4 1.6-1.8 1.6zM18.4 5.6L16 7.2l1.8 1.6z" fill="url(#mc-g-pink)"/><circle cx="9.2" cy="11.6" r="1.35" fill="#0f172a"/><circle cx="8.8" cy="11.1" r="0.45" fill="#ffffff"/><circle cx="14.8" cy="11.6" r="1.35" fill="#0f172a"/><circle cx="14.4" cy="11.1" r="0.45" fill="#ffffff"/><circle cx="7.4" cy="13.4" r="0.9" fill="#fb7185" fill-opacity="0.5"/><circle cx="16.6" cy="13.4" r="0.9" fill="#fb7185" fill-opacity="0.5"/><polygon points="12 14.4 10.9 13.2 13.1 13.2" fill="url(#mc-g-pink)"/><path d="M10.4 15.2c.6.6 1.2.4 1.6 0 .4.4 1 .6 1.6 0" stroke="#92400e" stroke-width="1" stroke-linecap="round"/>'),
    '🐉': icon('<path d="M4.2 17.2c2-4.2 5.2-6.2 8.2-6.2s4.8-2 5.8-6l2.2 2-1.8 4c1 3-1 7-5.2 8l-3 1.8H4.2z" fill="url(#mc-g-emerald)"/><circle cx="14.2" cy="9.2" r="1.3" fill="#fef08a"/><circle cx="14.4" cy="9" r="0.45" fill="#0f172a"/><path d="M17.5 11.2l2.2-1.2" stroke="url(#mc-g-flame)" stroke-width="1.5" stroke-linecap="round"/>'),
    '🐺': icon('<path d="M5.2 9.2L4.2 3.2l5 4h5.6l5-4-1 6-2.8 7.6L12 20.8l-4-4-2.8-7.6z" fill="url(#mc-g-silver)"/><path d="M8.2 14.5L12 19.6l3.8-5.1L12 13.2z" fill="#ffffff" fill-opacity="0.65"/><circle cx="9.4" cy="11.5" r="1.3" fill="url(#mc-g-sky)"/><circle cx="9.1" cy="11.1" r="0.4" fill="#ffffff"/><circle cx="14.6" cy="11.5" r="1.3" fill="url(#mc-g-sky)"/><circle cx="14.3" cy="11.1" r="0.4" fill="#ffffff"/>'),
    '🐯': icon('<circle cx="12" cy="12.2" r="8" fill="url(#mc-g-flame)"/><ellipse cx="12" cy="15" rx="3.4" ry="2.4" fill="#fef3c7"/><circle cx="9.2" cy="11" r="1.3" fill="#0f172a"/><circle cx="8.9" cy="10.6" r="0.45" fill="#ffffff"/><circle cx="14.8" cy="11" r="1.3" fill="#0f172a"/><circle cx="14.5" cy="10.6" r="0.45" fill="#ffffff"/><polygon points="12 14.2 10.9 13.1 13.1 13.1" fill="#be123c"/>'),
    '🦈': icon('<path d="M3 15.8c3-6 7.2-9.8 13-10.8l-1.8 5 6.8 2.8-6.8 2.8-1.8 4c-3.2-1-6.4-2.2-9.4-3.8z" fill="url(#mc-g-sky)"/><circle cx="14.5" cy="11.2" r="1.1" fill="#0f172a"/><circle cx="14.2" cy="10.9" r="0.35" fill="#ffffff"/>'),
    '🦅': icon('<path d="M2.2 10l6-3 3.8 2 3.8-2 6 3-4.8 4L12 19.8 7 14l-4.8-4z" fill="url(#mc-g-gold)"/><polygon points="12 15.4 10.4 12.6 13.6 12.6" fill="#fef08a"/>'),
    '🦄': icon('<path d="M12 3l1.8 6h4.2l-2 5-3 6H8l1-6-2.8-2.8 3.8-2L12 3z" fill="url(#mc-g-violet)"/><path d="M12 3l1.2 4.2h-2.4L12 3z" fill="url(#mc-g-gold)"/><circle cx="13.2" cy="11.2" r="1" fill="#ffffff"/>'),
    '🐫': icon('<path d="M3.5 18.8v-4.8c0-2 1.8-3.8 3.8-3.8 1.4 0 2.4 1.8 3.8 1.8s2.4-2.8 4.4-2.8c2 0 3.5 1.8 3.5 3.8v5.8" fill="url(#mc-g-gold)"/>'),
    '👽': icon('<path d="M12 3c4.6 0 7.4 3.5 7.4 8 0 5-3.4 9.8-7.4 9.8S4.6 16 4.6 11C4.6 6.5 7.4 3 12 3z" fill="url(#mc-g-emerald)"/><ellipse cx="9" cy="11.5" rx="2.1" ry="1.3" transform="rotate(20 9 11.5)" fill="#0f172a"/><circle cx="8.6" cy="11.1" r="0.45" fill="#ffffff"/><ellipse cx="15" cy="11.5" rx="2.1" ry="1.3" transform="rotate(-20 15 11.5)" fill="#0f172a"/><circle cx="14.6" cy="11.1" r="0.45" fill="#ffffff"/>'),
    '👻': icon('<path d="M5 20.2V11a7 7 0 0 1 14 0v9.2l-2.4-1.8-2.3 1.8-2.3-1.8-2.3 1.8-2.3-1.8L5 20.2z" fill="#f8fafc"/><circle cx="9.4" cy="11" r="1.4" fill="url(#mc-g-blue)"/><circle cx="9.1" cy="10.6" r="0.45" fill="#ffffff"/><circle cx="14.6" cy="11" r="1.4" fill="url(#mc-g-blue)"/><circle cx="14.3" cy="10.6" r="0.45" fill="#ffffff"/><circle cx="7.6" cy="13.2" r="0.9" fill="#fbcfe8"/><circle cx="16.4" cy="13.2" r="0.9" fill="#fbcfe8"/>'),
    '🤠': icon('<circle cx="12" cy="14.8" r="5.2" fill="url(#mc-g-peach)"/><circle cx="10.2" cy="14.4" r="0.85" fill="#1e293b"/><circle cx="13.8" cy="14.4" r="0.85" fill="#1e293b"/><path d="M10.2 16.8c1 .9 2.6.9 3.6 0" stroke="#92400e" stroke-width="1.2" stroke-linecap="round"/><path d="M2.8 10.2h18.4M6.2 10.2L7.8 5h8.4l1.6 5.2" fill="url(#mc-g-walnut)" stroke="url(#mc-g-gold)" stroke-width="1.4" stroke-linecap="round"/>'),
    '🗿': icon('<path d="M8 20.6l1-4.8-1.8-1.8.8-9.2h8l.8 9.2-1.8 1.8 1 4.8H8z" fill="url(#mc-g-silver)"/><path d="M9.5 9.5h5M10.5 13.5h3" stroke="#334155" stroke-width="1.5" stroke-linecap="round"/>'),
    '👶': icon('<circle cx="12" cy="12" r="8.2" fill="url(#mc-g-peach)"/><path d="M10.2 4.6c.8 1.8 2.8 1.8 3.6 0" stroke="url(#mc-g-walnut)" stroke-width="1.6" stroke-linecap="round"/><circle cx="9.2" cy="11.4" r="1.2" fill="#1e293b"/><circle cx="8.9" cy="11" r="0.4" fill="#ffffff"/><circle cx="14.8" cy="11.4" r="1.2" fill="#1e293b"/><circle cx="14.5" cy="11" r="0.4" fill="#ffffff"/><circle cx="7.4" cy="13.6" r="1.1" fill="#fb7185" fill-opacity="0.48"/><circle cx="16.6" cy="13.6" r="1.1" fill="#fb7185" fill-opacity="0.48"/><path d="M9.6 15.2c1.3 1.2 3.5 1.2 4.8 0" stroke="#c2410c" stroke-width="1.6" stroke-linecap="round"/>'),
    '🧒': icon('<circle cx="12" cy="12.2" r="8" fill="url(#mc-g-peach)"/><path d="M4.6 10.4C5.6 5.6 8.6 3.8 12 3.8s6.4 1.8 7.4 6.6c-2.6-1.5-12.2-1.5-14.8 0z" fill="url(#mc-g-walnut)"/><circle cx="9.2" cy="12.2" r="1.15" fill="#1e293b"/><circle cx="8.9" cy="11.8" r="0.4" fill="#ffffff"/><circle cx="14.8" cy="12.2" r="1.15" fill="#1e293b"/><circle cx="14.5" cy="11.8" r="0.4" fill="#ffffff"/><circle cx="7.6" cy="14.2" r="1" fill="#fb7185" fill-opacity="0.45"/><circle cx="16.4" cy="14.2" r="1" fill="#fb7185" fill-opacity="0.45"/><path d="M9.8 15.6c1.2 1.1 3.2 1.1 4.4 0" stroke="#c2410c" stroke-width="1.5" stroke-linecap="round"/>'),
    '🏛️': icon('<path d="M3.2 9.8L12 4l8.8 5.8H3.2z" fill="url(#mc-g-gold)"/><path d="M5.6 10v8.2M10 10v8.2M14 10v8.2M18.4 10v8.2" stroke="#f8fafc" stroke-width="2"/><rect x="2.6" y="18.2" width="18.8" height="2.6" rx="1" fill="url(#mc-g-silver)"/>'),
    '🔮': icon('<circle cx="12" cy="10" r="7" fill="url(#mc-g-violet)"/><path d="M8.8 7.2a3.8 3.8 0 0 1 3.8-1.4" stroke="#ffffff" stroke-opacity="0.7" stroke-width="1.5" stroke-linecap="round"/><rect x="6.8" y="17.5" width="10.4" height="3.2" rx="1.4" fill="url(#mc-g-gold)"/>'),
    '⚛️': icon('<circle cx="12" cy="12" r="2.4" fill="url(#mc-g-gold)"/><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(30 12 12)" stroke="url(#mc-g-sky)" stroke-width="1.8"/><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(-30 12 12)" stroke="url(#mc-g-violet)" stroke-width="1.8"/><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(90 12 12)" stroke="url(#mc-g-emerald)" stroke-width="1.8"/>'),
    '🌱': icon('<path d="M12 20.8V11" stroke="url(#mc-g-emerald)" stroke-width="2.2" stroke-linecap="round"/><path d="M12 11c0-4 3-6 7.2-6 0 4-3 6-7.2 6zM12 13.2c0-3.5-2.6-5.4-6.4-5.4 0 3.5 2.6 5.4 6.4 5.4z" fill="url(#mc-g-emerald)"/>'),
    '🌿': icon('<path d="M5.2 19C5.2 10 11.2 4.8 19.2 4.8c0 8-5.2 14.2-14 14.2z" fill="url(#mc-g-emerald)"/><path d="M5.8 18.4l8.8-8.8" stroke="#fef08a" stroke-width="1.5" stroke-linecap="round"/>'),
    '🌨️': icon('<path d="M5.2 14a4 4 0 0 1 1-7.8A5.4 5.4 0 0 1 16.8 7 3.6 3.6 0 0 1 19 14H5.2z" fill="url(#mc-g-silver)"/><circle cx="8" cy="17.8" r="1.3" fill="url(#mc-g-sky)"/><circle cx="12" cy="19.8" r="1.3" fill="url(#mc-g-sky)"/><circle cx="16" cy="17.8" r="1.3" fill="url(#mc-g-sky)"/>'),
    '☄️': icon('<circle cx="7.4" cy="16.6" r="4" fill="url(#mc-g-flame)"/><path d="M10.4 13.6l9-9M13.2 15.8l6-6M8.2 10.8l6-6" stroke="#fef08a" stroke-width="2" stroke-linecap="round"/>'),
    '🌋': icon('<path d="M2.8 20l5-9.8h8.4l5 9.8H2.8z" fill="url(#mc-g-walnut)"/><path d="M8.8 10.2l1.6-3.2 1.6 2 1.6-3.2 1.6 4.4H8.8z" fill="url(#mc-g-flame)"/>'),
    '⬜': icon('<rect x="4" y="4" width="16" height="16" rx="3.2" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.2"/>'),
    '⬛': icon('<rect x="4" y="4" width="16" height="16" rx="3.2" fill="url(#mc-g-dark)" stroke="#64748b" stroke-width="1.2"/>'),
    '🆓': icon('<rect x="2" y="5" width="20" height="14" rx="3.6" fill="url(#mc-g-emerald)"/><text x="12" y="14.6" text-anchor="middle" font-size="6.8" font-weight="900" fill="#ffffff">FREE</text>'),
    '♾️': icon('<path d="M18.2 9.5a3.5 3.5 0 1 1 0 5c-2.5 0-4.7-5-7.2-5a3.5 3.5 0 1 0 0 5c2.5 0 4.7-5 7.2-5z" stroke="url(#mc-g-sky)" stroke-width="2.4" stroke-linecap="round"/>')
  };

  const ALIASES = {
    '♟️': '♟', '♙': '♟', '♖': '♜', '♗': '♝', '♘': '♞',
    '⚔': '⚔️', '⚠': '⚠️', '🛡': '🛡️', '⚙': '⚙️', '▶️': '▶',
    '⭐': '★', '🌟': '★', '❄': '❄️', '❤': '❤️', '🗡': '🗡️',
    '🎖': '🎖️', '🏟': '🏟️', '🎙': '🎙️', '🗑': '🗑️', '✉': '✉️',
    '☀': '☀️', '🌫': '🌫️', '🏔': '🏔️', '✏': '✏️', '⏱': '⏱️',
    '👁': '👁️', '🖱': '🖱️', '🏳': '🏳️', '⚖': '⚖️', '☠': '☠️',
    '⏸': '⏸️', '🏛': '🏛️', '⚛': '⚛️', '☄': '☄️', '🌨': '🌨️',
    '💫': '✨', '🍁': '🍂', '🌺': '🌸', '🍃': '🌿', '🌊': '🫧',
    '☁️': '🌫️', '🌩️': '⚡', '🌪️': '🌀', '🐴': '♞', '🐎': '♞',
    '🐘': '♜', '🐅': '🐯', '🐾': '🐺', '💀': '☠️', '🤡': '🃏',
    '🎃': '🔥', '🍪': '★', '🥐': '★', '🎩': '👑', '🧱': '🏰',
    '🪨': '🏔️', '🎁': '🏆', '💸': '💎', '⛏️': '⚔️', '🥋': '⚔️',
    '🥶': '❄️', '🧘': '🧠', '📐': '🎯', '⌨️': '💻', '🗳️': '📋',
    '👢': '⚔️', '🪤': '🎯', '🔫': '🎯', '🧹': '✨', '🎹': '🎵',
    '👀': '👁️', '👋': '✋', '🤔': '💡', '👏': '🎉', '😔': '🏳️',
    '🙈': '👁️', '🖥️': '💻', '📘': '📖', '📽️': '🎬', '🚧': '⚠️',
    '♠️': '🃏', '🂡': '🃏', '🏴': '🚩', '↩️': '🔄', '👯‍♀️': '👥',
    '🌰': '🍂'
  };
  for (const [k, v] of Object.entries(ALIASES)) {
    if (CUSTOM_SVGS[v]) CUSTOM_SVGS[k] = CUSTOM_SVGS[v];
  }

  const FALLBACK_SVG = icon(
    '<polygon points="12 2.8 20.6 12 12 21.2 3.4 12 12 2.8" fill="url(#mc-g-sky)"/>' +
    '<polygon points="12 2.8 20.6 12 12 12" fill="#e0f2fe" fill-opacity="0.6"/>' +
    '<circle cx="12" cy="12" r="2.2" fill="#fef08a"/>'
  );

  const EMOJI_REGEX = /(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*|[♛♕♚♔♜♖♝♗♞♘♟♙★☆✓✗✕✖⚡⚔⚙⚖⚠✨⭐❄❤▶◀⏮⏭])/gu;

  const SKIP_TAGS = new Set([
    'SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'SELECT', 'OPTION',
    'TITLE', 'SVG', 'NOSCRIPT', 'CODE', 'PRE', 'CANVAS'
  ]);

  const SKIP_CLOSEST = '.mc-svg-icon, [data-no-svg], svg, script, style, textarea, input, select, option, .rank-emblem, .rank-badge, .league-emblem, #rankUpOverlay, .season-particle, .petal, .snowflake';

  function createIconSpan(match) {
    const span = document.createElement('span');
    span.className = 'mc-svg-icon';
    span.setAttribute('aria-hidden', 'true');
    const normalized = match.replace(/\uFE0F/g, '');
    span.innerHTML = CUSTOM_SVGS[match] || CUSTOM_SVGS[normalized] || FALLBACK_SVG;
    return span;
  }

  function shouldSkipElement(el) {
    if (!el || el.nodeType !== 1) return false;
    if (SKIP_TAGS.has(el.tagName)) return true;
    if (el.classList && (el.classList.contains('mc-svg-icon') || el.classList.contains('mc-no-svg'))) return true;
    if (el.hasAttribute && el.hasAttribute('data-no-svg')) return true;
    return false;
  }

  function replaceEmojisInTextNode(textNode) {
    const val = textNode.nodeValue;
    if (!val || !EMOJI_REGEX.test(val)) return;
    EMOJI_REGEX.lastIndex = 0;

    const frag = document.createDocumentFragment();
    let lastIndex = 0;
    let m;
    while ((m = EMOJI_REGEX.exec(val)) !== null) {
      if (m.index > lastIndex) {
        frag.appendChild(document.createTextNode(val.slice(lastIndex, m.index)));
      }
      frag.appendChild(createIconSpan(m[0]));
      lastIndex = EMOJI_REGEX.lastIndex;
    }
    if (lastIndex < val.length) {
      frag.appendChild(document.createTextNode(val.slice(lastIndex)));
    }
    if (textNode.parentNode) {
      textNode.parentNode.replaceChild(frag, textNode);
    }
  }

  function convertSubtree(root) {
    if (!root) return;
    ensureSharedDefs();
    if (root.nodeType === 3) {
      const parent = root.parentElement;
      if (parent && !shouldSkipElement(parent) && !parent.closest(SKIP_CLOSEST)) {
        replaceEmojisInTextNode(root);
      }
      return;
    }
    if (root.nodeType !== 1 || shouldSkipElement(root)) return;

    const walker = document.createTreeWalker(
      root,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode(node) {
          const p = node.parentElement;
          if (!p) return NodeFilter.FILTER_REJECT;
          if (shouldSkipElement(p)) return NodeFilter.FILTER_REJECT;
          if (p.closest(SKIP_CLOSEST)) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        }
      }
    );

    const nodes = [];
    let current;
    while ((current = walker.nextNode())) {
      if (current.nodeValue && EMOJI_REGEX.test(current.nodeValue)) {
        EMOJI_REGEX.lastIndex = 0;
        nodes.push(current);
      }
    }
    for (let i = 0; i < nodes.length; i++) {
      replaceEmojisInTextNode(nodes[i]);
    }
  }

  const pendingRoots = new Set();
  let rafScheduled = false;

  function flushPending() {
    rafScheduled = false;
    const list = Array.from(pendingRoots);
    pendingRoots.clear();
    for (let i = 0; i < list.length; i++) {
      const n = list[i];
      if (n && n.isConnected) convertSubtree(n);
    }
  }

  function scheduleRoot(node) {
    if (!node) return;
    if (node.nodeType === 1 && shouldSkipElement(node)) return;
    pendingRoots.add(node);
    if (!rafScheduled) {
      rafScheduled = true;
      requestAnimationFrame(flushPending);
    }
  }

  function initSvgIcons() {
    if (!document.body) return;
    ensureSharedDefs();
    convertSubtree(document.body);

    const observer = new MutationObserver((mutations) => {
      for (let i = 0; i < mutations.length; i++) {
        const mut = mutations[i];
        if (mut.type === 'characterData' && mut.target) {
          scheduleRoot(mut.target);
        } else if (mut.addedNodes && mut.addedNodes.length) {
          for (let j = 0; j < mut.addedNodes.length; j++) {
            const added = mut.addedNodes[j];
            if (added.nodeType === 1 && added.classList && added.classList.contains('mc-svg-icon')) continue;
            scheduleRoot(added);
          }
        }
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true
    });
  }

  window.mcIconHtml = function (emoji) {
    ensureSharedDefs();
    return createIconSpan(emoji).outerHTML;
  };
  window.mcRefreshIcons = function (root) {
    convertSubtree(root || document.body);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSvgIcons);
  } else {
    initSvgIcons();
  }
})();
