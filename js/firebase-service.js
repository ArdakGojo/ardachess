// ============================================================================
// ArdaChess — Firebase Authentication (Google OAuth + Credentials), Analytics
// & Realtime Database Multiplayer / Cloud Sync Service
// Database: https://ardachess-default-rtdb.firebaseio.com/
// ============================================================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import { getAnalytics, isSupported as isAnalyticsSupported, logEvent } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-analytics.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  onAuthStateChanged,
  signOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  sendPasswordResetEmail,
  sendEmailVerification
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
import {
  getDatabase,
  ref,
  set,
  get,
  update,
  remove,
  push,
  onValue,
  onChildAdded,
  onDisconnect,
  runTransaction,
  serverTimestamp,
  query,
  orderByChild,
  limitToLast
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-database.js";

// User's exact Firebase configuration + Realtime Database URL
const firebaseConfig = {
  apiKey: "AIzaSyBoGLJ3AI_CKzvCyEMHe0XTAVp_XqbWEoQ",
  authDomain: "ardachess.firebaseapp.com",
  databaseURL: "https://ardachess-default-rtdb.firebaseio.com",
  projectId: "ardachess",
  storageBucket: "ardachess.firebasestorage.app",
  messagingSenderId: "373592800641",
  appId: "1:373592800641:web:b414e86596110a6e817c80",
  measurementId: "G-13MXYK9RPH"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);

let analytics = null;
isAnalyticsSupported()
  .then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  })
  .catch(() => {});

function trackEvent(name, params = {}) {
  try {
    if (analytics) logEvent(analytics, name, params);
  } catch (e) {}
}

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

// Unique per-tab session identifier (100% Firebase RTDB key-safe)
const mySessionId =
  "ses_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 9);

let rtdbConnected = false;
let rtdbPermissionError = null;
let currentFbUser = null;
let onlinePlayerCount = 1;
let syncTimer = null;
let clientIpAddr = null;
let cachedModerationData = { bans: {}, mutes: {}, ipBans: {} };
const IP_BAN_EXEMPT_LOW = "bora_yilmaz";

async function resolveClientIp() {
  if (clientIpAddr) return clientIpAddr;
  const host = (typeof location !== "undefined" && location.hostname) ? location.hostname : "";
  const isLocal = !host || host === "localhost" || host === "127.0.0.1" || host.startsWith("192.168.");
  if (!isLocal) {
    try {
      const res = await withTimeout(fetch("https://www.cloudflare.com/cdn-cgi/trace"), 2500, null);
      if (res && res.ok) {
        const text = await res.text();
        const m = text.match(/^ip=(.+)$/m);
        if (m && m[1]) {
          clientIpAddr = m[1].trim();
          return clientIpAddr;
        }
      }
    } catch (e) {}
  }
  // Fallback persistent browser/device network ID for localhost/offline testing
  let fallback = null;
  try { fallback = localStorage.getItem("mcDeviceNetId"); } catch (e) {}
  if (!fallback) {
    fallback = "dev_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
    try { localStorage.setItem("mcDeviceNetId", fallback); } catch (e) {}
  }
  clientIpAddr = fallback;
  return clientIpAddr;
}
resolveClientIp();

function isExemptFromIpBan(username) {
  return String(username || "").trim().toLowerCase() === IP_BAN_EXEMPT_LOW;
}

function getActiveIpBanFor(username, modObj) {
  if (isExemptFromIpBan(username)) return null;
  const mod = modObj || cachedModerationData;
  if (!mod || !mod.ipBans || !clientIpAddr) return null;
  const ipKey = sanitizeKey(clientIpAddr);
  return mod.ipBans[ipKey] || null;
}

// Active multiplayer state
let activeMatchId = null;
let activeMatchRole = null; // 'w' | 'b'
let activeMatchRoom50 = null;
let matchUnsubs = [];
let matchPresenceRef = null;
let oppDisconnectTimer = null;

let queueTicketRef = null;
let queueUnsub = null;
let queueHeartbeatInterval = null;

let hostedRoom50Num = null;
let room50WaitUnsub = null;

let hostedPrivRoomRef = null;
let privRoomUnsub = null;

// Active tournament state
let activeTourneyCode = null;
let tourneyUnsub = null;
let launchedTourneyMatches = new Set();
let announcedTourneyChamp = false;

function bridge() {
  return window.ArdaAppBridge || null;
}

function sanitizeKey(str) {
  return String(str || "player")
    .trim()
    .toLowerCase()
    .replace(/[.#$\[\]\/\s@]+/g, "_")
    .replace(/[^a-z0-9_\-]/g, "")
    .slice(0, 40) || "player";
}

function deriveCleanHandle(fbUser) {
  let base = "";
  if (fbUser.displayName) {
    base = fbUser.displayName.trim().replace(/\s+/g, "_").replace(/[^a-zA-Z0-9_\-ğüşıöçĞÜŞİÖÇ]/g, "");
  }
  if (!base && fbUser.email) {
    base = fbUser.email.split("@")[0].replace(/[^a-zA-Z0-9_\-]/g, "_");
  }
  if (!base || base.length < 2) {
    base = "Player_" + fbUser.uid.slice(0, 5);
  }
  return base.slice(0, 22);
}

function withTimeout(promise, ms = 4500, fallback = null) {
  return Promise.race([
    promise,
    new Promise((resolve) => setTimeout(() => resolve(fallback), ms))
  ]);
}

// ============================================================================
// 1. CONNECTION, PRESENCE & GLOBAL LIVE LISTENERS
// ============================================================================
function updateStatusBadges() {
  const loginBadge = document.getElementById("fbAuthStatusLogin");
  const menuBadge = document.getElementById("fbMenuOnlineBadge");
  const countTxt = document.getElementById("fbOnlineCountText");
  const onlineCounter = document.getElementById("onlinePlayersCounter");

  const onlineLabel = `${Math.max(1, onlinePlayerCount)} Online`;
  if (countTxt) countTxt.textContent = onlineLabel;

  if (rtdbConnected) {
    if (loginBadge) {
      loginBadge.className = "fb-auth-badge";
      loginBadge.innerHTML = `<span class="fb-dot-pulse"></span>Firebase Cloud Connected`;
    }
    if (menuBadge) menuBadge.className = "fb-auth-badge";
    if (onlineCounter) {
      onlineCounter.className = "fb-auth-badge";
      onlineCounter.innerHTML = `<span class="fb-dot-pulse"></span>Firebase Live • ${onlineLabel}`;
    }
    bridge()?.updateServerStatus(
      true,
      `Firebase Realtime DB Active (ardachess-default-rtdb • ${onlineLabel})`
    );
  } else {
    const warnMsg = rtdbPermissionError
      ? "Firebase RTDB Rules Locked (Fallback Active)"
      : "Connecting to Firebase Cloud...";
    if (loginBadge) {
      loginBadge.className = "fb-auth-badge offline";
      loginBadge.innerHTML = `<span class="fb-dot-pulse"></span>${warnMsg}`;
    }
    if (menuBadge) menuBadge.className = "fb-auth-badge offline";
    if (onlineCounter) {
      onlineCounter.className = "fb-auth-badge offline";
      onlineCounter.innerHTML = `<span class="fb-dot-pulse"></span>Hybrid P2P Mode`;
    }
  }
}

function refreshMyPresence() {
  if (!rtdbConnected) return;
  const st = bridge()?.getState();
  const presRef = ref(db, `presence/${mySessionId}`);
  const payload = {
    sessionId: mySessionId,
    uid: currentFbUser ? currentFbUser.uid : null,
    name: (st && st.currentUser) || (currentFbUser && currentFbUser.displayName) || "Guest",
    elo: (st && st.playerProfile && st.playerProfile.elo) || 1200,
    rank: (st && st.rankInfo && st.rankInfo.fullName) || "Cadet III",
    photoURL: (st && st.photoURL) || (currentFbUser && currentFbUser.photoURL) || null,
    ip: clientIpAddr || null,
    updatedAt: Date.now()
  };
  onDisconnect(presRef).remove().catch(() => {});
  set(presRef, payload).catch((err) => {
    if (err && String(err.code || err.message).includes("PERMISSION_DENIED")) {
      rtdbPermissionError = err.message;
      updateStatusBadges();
    }
  });
}

function initRealtimeListeners() {
  // 1) Monitor Firebase RTDB socket connection
  const connRef = ref(db, ".info/connected");
  onValue(connRef, (snap) => {
    rtdbConnected = !!snap.val();
    if (rtdbConnected) {
      rtdbPermissionError = null;
      refreshMyPresence();
    }
    updateStatusBadges();
  });

  // 2) Live Online Players Count
  onValue(
    ref(db, "presence"),
    (snap) => {
      const val = snap.val();
      onlinePlayerCount = val ? Object.keys(val).length : 1;
      updateStatusBadges();
    },
    (err) => {
      if (err && String(err.message).includes("permission_denied")) {
        rtdbPermissionError = err.message;
        updateStatusBadges();
      }
    }
  );

  // 3) Live 50-Room Lobby State
  onValue(
    ref(db, "rooms50"),
    (snap) => {
      const raw = snap.val() || {};
      const now = Date.now();
      const cleaned = {};
      Object.keys(raw).forEach((k) => {
        const r = raw[k];
        if (!r) return;
        // Ignore stale abandoned rooms older than 15 minutes
        if (r.updatedAt && now - r.updatedAt > 15 * 60 * 1000) return;
        cleaned[k] = r;
      });
      bridge()?.setRooms50(cleaned);
    },
    () => {}
  );

  // 4) Live Community Poll Totals
  onValue(
    ref(db, "communityPoll"),
    (snap) => {
      const val = snap.val();
      if (val && (typeof val.eloVotes === "number" || typeof val.surpriseVotes === "number")) {
        bridge()?.applyCommunityPollCounts(
          typeof val.eloVotes === "number" ? val.eloVotes : 148,
          typeof val.surpriseVotes === "number" ? val.surpriseVotes : 162
        );
      }
    },
    () => {}
  );

  // 5) Global Moderation Sync (Bans / Mutes / IP-Bans / Hard-Locked Declined Appeals) + Live Auto-Enforcement
  onValue(
    ref(db, "moderation"),
    (snap) => {
      const val = snap.val();
      if (val) {
        cachedModerationData = val;
        bridge()?.applyModerationDB(val);
        enforceLiveBanIfNeeded(val);
        checkPermanentDeclinedLockout(val);
      }
    },
    () => {}
  );

  // 6) Live Admin Global Broadcast Listener (`/adminBroadcast`)
  let lastBroadcastTs = Date.now() - 5000;
  onValue(
    ref(db, "adminBroadcast"),
    (snap) => {
      const val = snap.val();
      if (val && val.message && val.ts && val.ts > lastBroadcastTs) {
        lastBroadcastTs = val.ts;
        bridge()?.showToast(`📢 ADMIN: ${val.message}`, 5200);
      }
    },
    () => {}
  );

  // 7) Server-Side Global Config & Maintenance Banner (`/serverConfig`)
  onValue(
    ref(db, "serverConfig"),
    (snap) => {
      const cfg = snap.val() || {};
      let banner = document.getElementById("mcServerMaintenanceBanner");
      if (cfg.maintenance) {
        if (!banner) {
          banner = document.createElement("div");
          banner.id = "mcServerMaintenanceBanner";
          banner.className = "server-maint-banner";
          document.body.prepend(banner);
        }
        banner.textContent = `🚧 SERVER NOTICE: ${cfg.maintenanceMsg || "MasterChess maintenance is active."}`;
        banner.style.display = "block";
      } else if (banner) {
        banner.style.display = "none";
      }
    },
    () => {}
  );

  // 8) Server-Side Remote Admin Commands Listener (`/adminCommands/{mySessionId}`)
  onValue(
    ref(db, `adminCommands/${mySessionId}`),
    (snap) => {
      if (!snap.exists()) return;
      const cmd = snap.val();
      remove(ref(db, `adminCommands/${mySessionId}`)).catch(() => {});
      if (cmd && cmd.action === "kick") {
        bridge()?.showToast(`👢 Disconnected by Server Admin: ${cmd.reason || "Policy violation"}`, 5000);
        if (typeof window.doLogout === "function") {
          setTimeout(() => window.doLogout(), 800);
        }
      } else if (cmd && cmd.action === "warn" && cmd.message) {
        bridge()?.openModal(`
          <h2>⚠️ Official Moderator Warning</h2>
          <p style="margin:12px 0;font-size:14px;color:#fde68a">${escapeHtml(cmd.message)}</p>
          <p style="font-size:11px;color:var(--muted)">Issued by: ${escapeHtml(cmd.by || "MasterChess Moderator")}</p>
          <div class="modal-buttons"><button class="primary" onclick="closeModal()">I Understand</button></div>
        `);
      } else if (cmd && cmd.action === "alert" && cmd.message) {
        bridge()?.openModal(`
          <h2>📢 Message from Server Admin</h2>
          <p style="margin:12px 0;font-size:14px">${escapeHtml(cmd.message)}</p>
          <div class="modal-buttons"><button class="primary" onclick="closeModal()">OK</button></div>
        `);
      }
    },
    () => {}
  );
}

// ============================================================================
// 2. GOOGLE OAUTH & CREDENTIAL AUTHENTICATION + CLOUD PROFILE SYNC
// ============================================================================
function setGoogleButtonsLoading(loading) {
  document.querySelectorAll(".google-auth-btn").forEach((btn) => {
    btn.disabled = loading;
    const span = btn.querySelector("span");
    if (span) {
      if (loading) {
        btn.dataset.origLabel = span.textContent;
        span.textContent = "Connecting to Google...";
      } else if (btn.dataset.origLabel) {
        span.textContent = btn.dataset.origLabel;
      }
    }
  });
}

async function signInWithGoogle() {
  const b = bridge();
  setGoogleButtonsLoading(true);
  try {
    const res = await signInWithPopup(auth, googleProvider);
    trackEvent("login", { method: "Google" });
    if (res && res.user) {
      b?.showToast("✓ Signed in with Google!");
    }
  } catch (err) {
    const code = err?.code || "";
    if (
      code === "auth/popup-blocked" ||
      code === "auth/operation-not-supported-in-this-environment"
    ) {
      try {
        await signInWithRedirect(auth, googleProvider);
        return;
      } catch (redirErr) {
        b?.authError("loginError", "Google Redirect Error: " + (redirErr.message || code));
      }
    } else if (code === "auth/unauthorized-domain") {
      const host = window.location.hostname || "localhost";
      b?.authError(
        "loginError",
        `Add "${host}" to Firebase Console → Authentication → Settings → Authorized domains.`
      );
      b?.authError(
        "regError",
        `Add "${host}" to Firebase Console → Authentication → Settings → Authorized domains.`
      );
    } else if (code !== "auth/popup-closed-by-user" && code !== "auth/cancelled-popup-request") {
      b?.authError("loginError", "Google Sign-In failed: " + (err.message || code));
      b?.authError("regError", "Google Sign-In failed: " + (err.message || code));
    }
  } finally {
    setGoogleButtonsLoading(false);
  }
}

// Handle redirect result on startup if signInWithRedirect was used
getRedirectResult(auth)
  .then((res) => {
    if (res && res.user) {
      trackEvent("login", { method: "GoogleRedirect" });
      bridge()?.showToast("✓ Signed in with Google!");
    }
  })
  .catch((err) => {
    if (err && err.code) {
      bridge()?.authError("loginError", "Google Auth: " + err.message);
    }
  });

async function handleFirebaseUserSession(fbUser) {
  currentFbUser = fbUser;
  const b = bridge();
  if (!b) return;

  // Enforce Email Verification before playing for Email/Password accounts (Google OAuth is already verified)
  const isPasswordProvider = Array.isArray(fbUser.providerData) && fbUser.providerData.some((p) => p && p.providerId === "password");
  const isRealEmail = fbUser.email && !fbUser.email.endsWith("@users.ardachess.app");
  const dispLower = String(fbUser.displayName || "").trim().toLowerCase();
  const isExemptAdmin = dispLower === "boralances" || dispLower === "bora_yilmaz";
  if (isPasswordProvider && isRealEmail && !fbUser.emailVerified && !isExemptAdmin) {
    window.openEmailVerificationGateModal(fbUser.email, fbUser.displayName || "");
    return;
  }

  let cloudData = null;
  let lbName = null;
  try {
    const [uSnap, lbSnap] = await Promise.all([
      withTimeout(get(ref(db, `users/${fbUser.uid}`)), 3500, null),
      withTimeout(get(ref(db, `leaderboard/uid_${fbUser.uid}`)), 3500, null)
    ]);
    if (uSnap && uSnap.exists()) cloudData = uSnap.val();
    if (lbSnap && lbSnap.exists() && lbSnap.val()?.name) lbName = lbSnap.val().name;
  } catch (e) {}

  let localChosen = null;
  try { localChosen = localStorage.getItem(`mcGoogleUserChosen_${fbUser.uid}`); } catch (e) {}
  const existingName = localChosen || (cloudData && cloudData.username) || lbName || null;
  const isNewGoogleAccount = !existingName;
  const suggestedHandle = existingName || deriveCleanHandle(fbUser);

  if (isNewGoogleAccount) {
    openGoogleUsernamePickerModal(fbUser, suggestedHandle, cloudData);
    return;
  }

  try { localStorage.setItem(`mcGoogleUserChosen_${fbUser.uid}`, suggestedHandle); } catch (e) {}
  await finalizeGoogleLoginSession(fbUser, suggestedHandle, cloudData);
}

function openGoogleUsernamePickerModal(fbUser, suggestedHandle, cloudData) {
  const b = bridge();
  if (!b) return;
  window._pendingGoogleAuth = { fbUser, cloudData };
  b.openModal(`
    <div style="text-align:center">
      <div style="font-size:38px;margin-bottom:6px">♛</div>
      <h2>Choose Your MasterChess Username</h2>
      <p style="font-size:12.5px;color:var(--muted);margin-bottom:12px">
        Welcome! Pick the public username you want to use on the board & Global Leaderboard:
      </p>
      <input type="text" id="googleChooseUserInput" value="${escapeHtml(suggestedHandle)}" placeholder="Username (3-20 chars, no spaces)" maxlength="20" style="text-align:center;margin-bottom:8px">
      <div id="googleUserPickErr" class="error-msg"></div>
      <div class="modal-buttons">
        <button onclick="window.ArdaFirebase.logout();closeModal();showScreen('loginScreen')">Cancel</button>
        <button class="primary" onclick="window.ArdaFirebase.confirmGoogleUsername()">Continue ▶</button>
      </div>
    </div>
  `);
  setTimeout(() => {
    const inp = document.getElementById("googleChooseUserInput");
    if (inp) {
      inp.focus();
      inp.select();
      inp.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter") window.ArdaFirebase.confirmGoogleUsername();
      });
    }
  }, 60);
}

async function confirmGoogleUsername() {
  const b = bridge();
  const pending = window._pendingGoogleAuth;
  const inp = document.getElementById("googleChooseUserInput");
  if (!b || !pending || !inp) return;
  const chosen = inp.value.trim();
  if (chosen.length < 3 || chosen.length > 20 || /\s/.test(chosen) || !/^[a-zA-Z0-9_\-ğüşıöçĞÜŞİÖÇ]+$/.test(chosen)) {
    b.authError("googleUserPickErr", "Use 3–20 letters, numbers, or underscores (no spaces).");
    return;
  }
  const ipBan = getActiveIpBanFor(chosen, cachedModerationData);
  if (ipBan) {
    b.authError("googleUserPickErr", "🚫 This IP address is banned: " + (ipBan.reason || "Rule violation"));
    return;
  }
  // Check if taken by a different user on RTDB accounts
  try {
    const accSnap = await withTimeout(get(ref(db, `accounts/${sanitizeKey(chosen)}`)), 2500, null);
    if (accSnap && accSnap.exists()) {
      const existing = accSnap.val();
      if (existing && existing.record && existing.record.uid && existing.record.uid !== pending.fbUser.uid) {
        b.authError("googleUserPickErr", "That username is already taken! Try another.");
        return;
      }
    }
  } catch (e) {}

  try {
    await updateProfile(pending.fbUser, { displayName: chosen });
    localStorage.setItem(`mcGoogleUserChosen_${pending.fbUser.uid}`, chosen);
  } catch (e) {}

  window._pendingGoogleAuth = null;
  b.closeModal();
  await finalizeGoogleLoginSession(pending.fbUser, chosen, {
    ...(pending.cloudData || {}),
    username: chosen,
    usernameChosen: true
  });
}

async function finalizeGoogleLoginSession(fbUser, username, cloudData) {
  const b = bridge();
  if (!b) return;
  await resolveClientIp();
  const ipBan = getActiveIpBanFor(username, cachedModerationData);
  if (ipBan) {
    enforceLiveBanIfNeeded(cachedModerationData, username);
    return;
  }

  const photoURL = fbUser.photoURL || (cloudData && cloudData.photoURL) || null;
  const providerId =
    (fbUser.providerData && fbUser.providerData[0] && fbUser.providerData[0].providerId) ||
    "firebase";

  // Merge local & cloud progress generously so player never loses ELO/puzzles
  const localUsers = b.getUsers ? b.getUsers() : {};
  const localRec = localUsers[username] || {};

  const mergedSolved = Array.from(
    new Set([...(localRec.solved || []), ...((cloudData && cloudData.solved) || [])])
  );
  const mergedEpisodes = Array.from(
    new Set([
      ...(localRec.solvedEpisodes || []),
      ...((cloudData && cloudData.solvedEpisodes) || [])
    ])
  );
  const mergedAchievements = Array.from(
    new Set([
      ...(localRec.achievements || []),
      ...((cloudData && cloudData.achievements) || [])
    ])
  );

  const profile =
    (cloudData && cloudData.profile) ||
    localRec.profile || { elo: 1200, wins: 0, draws: 0, losses: 0 };
  const rank = (cloudData && cloudData.rank) || localRec.rank || null;
  const settings = (cloudData && cloudData.settings) || null;

  const ok = b.applyAuthenticatedUser({
    username,
    uid: fbUser.uid,
    email: fbUser.email || null,
    photoURL,
    provider: providerId,
    profile,
    rank,
    solved: mergedSolved,
    solvedEpisodes: mergedEpisodes,
    achievements: mergedAchievements,
    settings
  });

  if (ok) {
    refreshMyPresence();
    await syncCurrentUserToCloud(true);
    claimWelcomeProGrant(username).catch(() => {});
  }
}

async function claimWelcomeProGrant(rawUsername) {
  const uname = String(rawUsername || "").trim();
  if (!uname || uname.toLowerCase() === "player") return;
  const uKey = uname.toLowerCase().replace(/[^a-z0-9_-]/g, "_");
  if (uKey === "boralances" || uKey === "bora_yilmaz") return;

  const DAY_MS = 24 * 60 * 60 * 1000;
  const ONE_MONTH_MS = 30 * DAY_MS;
  const TWO_YEARS_MS = 730 * DAY_MS;

  try {
    const myRef = ref(db, `proMembers/${uKey}`);
    const mySnap = await withTimeout(get(myRef), 3500, null);
    if (mySnap && mySnap.exists()) {
      const existing = mySnap.val();
      if (existing && existing.active) {
        try { localStorage.setItem("mcProMember_v1", JSON.stringify(existing)); } catch (e) {}
        if (typeof window.syncProBadgeUI === "function") window.syncProBadgeUI();
      }
      return;
    }

    // Count how many Founder (2-Year) grants have been issued globally
    const allSnap = await withTimeout(get(ref(db, "proMembers")), 3500, null);
    const allVal = (allSnap && allSnap.exists()) ? (allSnap.val() || {}) : {};
    const foundersCount = Object.values(allVal).filter(v => v && v.grantType === "founder_2y").length;
    const isFounder = foundersCount < 10;
    const now = Date.now();
    const record = {
      active: true,
      username: uname,
      grantType: isFounder ? "founder_2y" : "welcome_1m",
      founderRank: isFounder ? (foundersCount + 1) : null,
      grantedAt: now,
      expiresAt: now + (isFounder ? TWO_YEARS_MS : ONE_MONTH_MS)
    };
    await set(myRef, record);
    try { localStorage.setItem("mcProMember_v1", JSON.stringify(record)); } catch (e) {}
    if (typeof window.syncProBadgeUI === "function") window.syncProBadgeUI();
    if (typeof window.showToast === "function") {
      if (isFounder) {
        window.showToast(`🎉 Founder #${record.founderRank}! You received 2 YEARS of FREE MasterChess PRO!`, 5500);
      } else {
        window.showToast(`🎁 Welcome Gift! You received 1 MONTH of FREE MasterChess PRO!`, 4800);
      }
    }
  } catch (e) {}
}

onAuthStateChanged(auth, (fbUser) => {
  if (fbUser) {
    handleFirebaseUserSession(fbUser);
  } else {
    currentFbUser = null;
    refreshMyPresence();
  }
});

async function loginWithCredentials(usernameOrEmail, password) {
  const b = bridge();
  if (!b) return;
  const rawInput = usernameOrEmail.trim();
  await resolveClientIp();
  const ipBan = getActiveIpBanFor(rawInput, cachedModerationData);
  if (ipBan) {
    b.authError("loginError", `🚫 THIS IP IS BANNED! Reason: ${ipBan.reason || "Rule violation"}`);
    return;
  }
  const isEmail = rawInput.includes("@");
  const synthEmail = isEmail ? rawInput : `${sanitizeKey(rawInput)}@users.ardachess.app`;

  // 1) Try Firebase Auth Email/Password first (works for email users & Firebase-registered usernames)
  try {
    const cred = await signInWithEmailAndPassword(auth, synthEmail, password);
    if (cred && cred.user) {
      trackEvent("login", { method: "Password" });
      return; // onAuthStateChanged handles login & cloud sync
    }
  } catch (fbErr) {
    const code = fbErr?.code || "";
    if (code === "auth/wrong-password" || code === "auth/invalid-credential") {
      // Fall through to check RTDB/local hash in case password was created locally before Firebase Auth
    }
  }

  // 2) Check Firebase Realtime Database `/accounts/{sanitizedKey}` + local cache
  const uKey = sanitizeKey(rawInput);
  const passHash = await b.hashPassword(password);

  let cloudAcc = null;
  try {
    const snap = await withTimeout(get(ref(db, `accounts/${uKey}`)), 3500, null);
    if (snap && snap.exists()) {
      cloudAcc = snap.val();
    }
  } catch (e) {}

  const localUsers = b.getUsers();
  const localAcc =
    localUsers[rawInput] ||
    Object.values(localUsers).find(
      (x) => x && x.email && x.email.toLowerCase() === rawInput.toLowerCase()
    );

  const targetUsername = (cloudAcc && cloudAcc.username) || (localUsers[rawInput] ? rawInput : null);
  const record = cloudAcc ? cloudAcc.record || cloudAcc : localAcc;

  if (!record) {
    b.authError("loginError", "Account not found. Sign in with Google or Register first.");
    return;
  }
  if (record.passHash && record.passHash !== passHash) {
    b.authError("loginError", "Incorrect password.");
    return;
  }

  const finalUsername = targetUsername || rawInput;
  b.applyAuthenticatedUser({
    username: finalUsername,
    uid: record.uid || null,
    email: record.email || (isEmail ? rawInput : null),
    photoURL: record.photoURL || null,
    provider: "password",
    passHash,
    profile: record.profile || { elo: 1200, wins: 0, draws: 0, losses: 0 },
    rank: record.rank || null,
    solved: record.solved || [],
    solvedEpisodes: record.solvedEpisodes || [],
    achievements: record.achievements || [],
    settings: record.settings || null
  });
  trackEvent("login", { method: "RTDBAccount" });
  refreshMyPresence();
  scheduleCloudSync();
}

async function registerWithCredentials(username, password, realEmail) {
  const b = bridge();
  if (!b) return;
  await resolveClientIp();
  const ipBan = getActiveIpBanFor(username, cachedModerationData);
  if (ipBan) {
    b.authError("regError", `🚫 THIS IP IS BANNED! Reason: ${ipBan.reason || "Rule violation"}`);
    return;
  }
  const uKey = sanitizeKey(username);
  const passHash = await b.hashPassword(password);

  // Check if username already exists in RTDB or locally
  const localUsers = b.getUsers();
  if (localUsers[username]) {
    b.authError("regError", "Username is already taken!");
    return;
  }
  try {
    const existingSnap = await withTimeout(get(ref(db, `accounts/${uKey}`)), 3500, null);
    if (existingSnap && existingSnap.exists()) {
      b.authError("regError", "Username is already taken on MasterChess Cloud!");
      return;
    }
  } catch (e) {}

  let createdFbUid = null;
  let emailVerificationSent = false;
  let createdFbUser = null;
  if (password.length >= 6) {
    try {
      const targetEmail = (realEmail && realEmail.includes("@")) ? realEmail.trim().toLowerCase() : `${uKey}@users.ardachess.app`;
      const cred = await createUserWithEmailAndPassword(auth, targetEmail, password);
      if (cred && cred.user) {
        createdFbUser = cred.user;
        createdFbUid = cred.user.uid;
        try {
          await updateProfile(cred.user, { displayName: username });
        } catch (e) {}
        if (realEmail && realEmail.includes("@")) {
          try {
            await sendEmailVerification(cred.user);
            emailVerificationSent = true;
          } catch (e) {}
        }
      }
    } catch (fbErr) {
      if (fbErr && fbErr.code === "auth/email-already-in-use") {
        b.authError("regError", "❌ That Email address is already registered! Sign in or reset your password.");
        return;
      }
    }
  }

  const initialRecord = {
    username,
    email: realEmail || null,
    uid: createdFbUid,
    passHash,
    provider: "password",
    profile: { elo: 1200, wins: 0, draws: 0, losses: 0 },
    solved: [],
    solvedEpisodes: [],
    achievements: [],
    created: Date.now(),
    updatedAt: Date.now()
  };

  try {
    await withTimeout(
      set(ref(db, `accounts/${uKey}`), {
        username,
        record: initialRecord,
        updatedAt: Date.now()
      }),
      3500
    );
    if (createdFbUid) {
      await withTimeout(set(ref(db, `users/${createdFbUid}`), initialRecord), 3500);
    }
  } catch (e) {}

  trackEvent("sign_up", { method: createdFbUid ? "FirebasePassword" : "RTDBAccount" });

  // Block playing until the user verifies their email!
  if (createdFbUser && !createdFbUser.emailVerified) {
    b.authError("regError", "✉️ Account created! Please verify your email before playing.", true);
    window.openEmailVerificationGateModal(realEmail, username);
    return;
  }

  b.authError("regError", "✓ Account created! Signing in...", true);

  if (!createdFbUid) {
    setTimeout(() => {
      b.applyAuthenticatedUser(initialRecord);
      refreshMyPresence();
      scheduleCloudSync();
    }, 450);
  }
}

async function syncCurrentUserToCloud(markUsernameChosen = false) {
  const b = bridge();
  if (!b) return;
  const st = b.getState();
  if (!st || !st.currentUser) return;

  const uKey = sanitizeKey(st.currentUser);
  const users = b.getUsers ? b.getUsers() : {};
  const localRec = users[st.currentUser] || {};

  const userDoc = {
    username: st.currentUser,
    usernameChosen: markUsernameChosen ? true : true,
    uid: currentFbUser ? currentFbUser.uid : localRec.uid || null,
    email: currentFbUser ? currentFbUser.email : localRec.email || null,
    photoURL: st.photoURL || (currentFbUser && currentFbUser.photoURL) || null,
    ip: clientIpAddr || null,
    provider: currentFbUser ? "google" : localRec.provider || "password",
    passHash: localRec.passHash || null,
    profile: st.playerProfile,
    rank: st.playerRank,
    solved: st.solved || [],
    solvedEpisodes: st.solvedEpisodes || [],
    achievements: st.achievements || [],
    settings: st.userSettings || null,
    updatedAt: Date.now()
  };

  let savedFide = null;
  try { savedFide = JSON.parse(localStorage.getItem("mcVerifiedFide_v1") || "null"); } catch (e) {}
  const myFideElo = (savedFide && savedFide.verified && savedFide.fide) ? Number(savedFide.fide) : (st.playerProfile?.fideElo || null);
  const myFideTitle = (savedFide && savedFide.verified && savedFide.title) ? String(savedFide.title) : (st.playerProfile?.fideTitle || "");

  const leaderboardEntry = {
    name: st.currentUser,
    photoURL: userDoc.photoURL || null,
    elo: st.playerProfile?.elo || 1200,
    fideElo: myFideElo || null,
    fideTitle: myFideTitle || "",
    wins: st.playerProfile?.wins || 0,
    draws: st.playerProfile?.draws || 0,
    losses: st.playerProfile?.losses || 0,
    rankName: st.rankInfo?.fullName || "Cadet III",
    tierIndex: st.playerRank?.tierIndex || 0,
    divisionIndex: st.playerRank?.divisionIndex || 0,
    rp: st.playerRank?.rp || 0,
    solvedCount: (st.solvedEpisodes || []).length,
    achievementsCount: (st.achievements || []).length,
    isGoogle: !!currentFbUser,
    updatedAt: Date.now()
  };

  try {
    const writes = [];
    if (currentFbUser && currentFbUser.uid) {
      writes.push(set(ref(db, `users/${currentFbUser.uid}`), userDoc));
      writes.push(set(ref(db, `leaderboard/uid_${currentFbUser.uid}`), leaderboardEntry));
      // Remove legacy non-uid duplicate entry for the same handle if it exists
      writes.push(remove(ref(db, `leaderboard/usr_${uKey}`)));
    } else {
      writes.push(
        set(ref(db, `accounts/${uKey}`), {
          username: st.currentUser,
          record: userDoc,
          updatedAt: Date.now()
        })
      );
      writes.push(set(ref(db, `leaderboard/usr_${uKey}`), leaderboardEntry));
    }
    await Promise.allSettled(writes);
  } catch (e) {}

  refreshMyPresence();
}

function scheduleCloudSync() {
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => {
    syncCurrentUserToCloud();
  }, 350);
}

async function logout() {
  leaveActiveMatchAndQueues();
  leaveTournament();
  try {
    await remove(ref(db, `presence/${mySessionId}`));
  } catch (e) {}
  try {
    if (auth.currentUser) {
      await signOut(auth);
    }
  } catch (e) {}
  currentFbUser = null;
}

function promptChangeHandle() {
  const b = bridge();
  if (!b) return;
  const st = b.getState();
  const cur = st?.currentUser || "";
  b.openModal(`
    <h2>✏️ Change Chess Handle</h2>
    <p style="font-size:12px;color:var(--muted);margin-bottom:12px">
      Choose your public display name shown on the chess board and Global Leaderboard:
    </p>
    <input type="text" id="newHandleInput" value="${cur}" placeholder="New username (3–20 chars, no spaces)" maxlength="20">
    <div id="handleChangeErr" class="error-msg"></div>
    <div class="modal-buttons">
      <button onclick="closeModal()">Cancel</button>
      <button class="primary" onclick="window.ArdaFirebase.confirmChangeHandle()">Save Handle</button>
    </div>
  `);
}

async function confirmChangeHandle() {
  const b = bridge();
  const inp = document.getElementById("newHandleInput");
  if (!b || !inp) return;
  const val = inp.value.trim();
  if (val.length < 3 || val.length > 20 || /\s/.test(val) || !/^[a-zA-Z0-9_\-ğüşıöçĞÜŞİÖÇ]+$/.test(val)) {
    b.authError("handleChangeErr", "Use 3–20 letters, numbers, or underscores (no spaces).");
    return;
  }
  b.updateDisplayHandle(val);
  if (currentFbUser) {
    try {
      await updateProfile(currentFbUser, { displayName: val });
    } catch (e) {}
  }
  await syncCurrentUserToCloud();
  b.closeModal();
  b.showToast("✓ Handle updated to " + val);
}

// ============================================================================
// 3. GLOBAL LEADERBOARD MODAL (FIREBASE RTDB)
// ============================================================================
async function openLeaderboardModal(sortBy = "elo") {
  const b = bridge();
  if (!b) return;
  b.openModal(`
    <h2>🏆 MasterChess Global Leaderboard</h2>
    <p style="font-size:12px;color:var(--muted)">Loading live rankings from Firebase Realtime Database...</p>
    <div style="text-align:center;padding:24px"><span class="loading"></span></div>
  `);

  let entries = [];
  try {
    const qRef = query(ref(db, "leaderboard"), orderByChild("elo"), limitToLast(100));
    const snap = await withTimeout(get(qRef), 4500, null);
    if (snap && snap.exists()) {
      const raw = snap.val();
      entries = Object.values(raw || {}).filter((x) => x && x.name);
    }
  } catch (e) {
    // Fallback if .indexOn not yet deployed on RTDB rules
    try {
      const snap = await withTimeout(get(ref(db, "leaderboard")), 4500, null);
      if (snap && snap.exists()) {
        entries = Object.values(snap.val() || {}).filter((x) => x && x.name);
      }
    } catch (e2) {}
  }

  // Deduplicate leaderboard entries by normalized username (keep best/latest record)
  const dedupMap = new Map();
  entries.forEach((p) => {
    const normName = String(p.name || "").trim().toLowerCase();
    if (!normName) return;
    const prev = dedupMap.get(normName);
    if (!prev) {
      dedupMap.set(normName, p);
      return;
    }
    const prevScore = (prev.isGoogle ? 1e13 : 0) + (prev.updatedAt || 0) + (prev.elo || 1200) * 1000;
    const curScore = (p.isGoogle ? 1e13 : 0) + (p.updatedAt || 0) + (p.elo || 1200) * 1000;
    if (curScore > prevScore) {
      dedupMap.set(normName, p);
    }
  });
  entries = Array.from(dedupMap.values());

  // Ensure current player is included (case-insensitive check)
  const st = b.getState();
  let curFideSaved = null;
  try { curFideSaved = JSON.parse(localStorage.getItem("mcVerifiedFide_v1") || "null"); } catch (e) {}
  const curNorm = st && st.currentUser ? st.currentUser.trim().toLowerCase() : "";
  if (st && st.currentUser && !dedupMap.has(curNorm)) {
    entries.push({
      name: st.currentUser,
      photoURL: st.photoURL || null,
      elo: st.playerProfile?.elo || 1200,
      fideElo: (curFideSaved && curFideSaved.verified && curFideSaved.fide) ? Number(curFideSaved.fide) : (st.playerProfile?.fideElo || null),
      fideTitle: (curFideSaved && curFideSaved.verified && curFideSaved.title) ? curFideSaved.title : (st.playerProfile?.fideTitle || ""),
      wins: st.playerProfile?.wins || 0,
      draws: st.playerProfile?.draws || 0,
      losses: st.playerProfile?.losses || 0,
      rankName: st.rankInfo?.fullName || "Cadet III",
      tierIndex: st.playerRank?.tierIndex || 0,
      divisionIndex: st.playerRank?.divisionIndex || 0,
      rp: st.playerRank?.rp || 0
    });
  } else if (curNorm && dedupMap.has(curNorm) && curFideSaved && curFideSaved.verified) {
    const me = dedupMap.get(curNorm);
    if (curFideSaved.fide) me.fideElo = Number(curFideSaved.fide);
    if (curFideSaved.title) me.fideTitle = curFideSaved.title;
  }

  if (sortBy === "fide") {
    entries = entries.filter((p) => Number(p.fideElo) > 0);
    entries.sort((a, c) => (Number(c.fideElo) || 0) - (Number(a.fideElo) || 0));
  } else if (sortBy === "rank") {
    entries.sort((a, c) => {
      const scoreA = (a.tierIndex || 0) * 10000 + (a.divisionIndex || 0) * 200 + (a.rp || 0);
      const scoreC = (c.tierIndex || 0) * 10000 + (c.divisionIndex || 0) * 200 + (c.rp || 0);
      return scoreC - scoreA || (c.elo || 1200) - (a.elo || 1200);
    });
  } else {
    entries.sort((a, c) => (c.elo || 1200) - (a.elo || 1200) || (c.wins || 0) - (a.wins || 0));
  }

  const top50 = entries.slice(0, 50);
  const rowsHtml =
    top50.length === 0
      ? `<div style="padding:18px;text-align:center;color:var(--muted)">${sortBy === "fide" ? "No players have linked a verified FIDE ELO yet! Click 🏅 FIDE in the top bar to appear here." : "No players recorded yet. Play a match to claim #1!"}</div>`
      : top50
          .map((p, idx) => {
            const rankNum = idx + 1;
            const posCls = rankNum === 1 ? "top1" : rankNum === 2 ? "top2" : rankNum === 3 ? "top3" : "";
            const medal = rankNum === 1 ? "🥇" : rankNum === 2 ? "🥈" : rankNum === 3 ? "🥉" : `#${rankNum}`;
            const isMe = st && st.currentUser === p.name ? "me" : "";
            const av = p.photoURL
              ? `<img src="${p.photoURL}" referrerpolicy="no-referrer" alt="">`
              : "♟️";
            const titleTag = p.fideTitle
              ? `<span class="chess-title-badge" style="font-size:9.5px;padding:1px 5px;margin-right:4px">${escapeHtml(p.fideTitle)}</span>`
              : "";
            const rightMetric =
              sortBy === "fide"
                ? `${p.fideElo} FIDE`
                : sortBy === "rank"
                ? `${p.rankName || "Cadet III"} (${p.rp || 0} RP)`
                : `${p.elo || 1200} ELO`;
            return `
              <div class="lb-row ${isMe}">
                <div class="lb-pos ${posCls}">${medal}</div>
                <div class="lb-av">${av}</div>
                <div class="lb-info">
                  <div class="lb-name">${titleTag}${escapeHtml(p.name)}</div>
                  <div class="lb-sub">W:${p.wins || 0} D:${p.draws || 0} L:${p.losses || 0} • ${escapeHtml(p.rankName || "Cadet III")}${p.fideElo ? ` • FIDE ${p.fideElo}` : ""}</div>
                </div>
                <div class="lb-elo">${escapeHtml(rightMetric)}</div>
              </div>
            `;
          })
          .join("");

  b.openModal(`
    <h2>🏆 Global Leaderboard</h2>
    <div style="display:flex;gap:6px;margin:10px 0">
      <button class="${sortBy === "elo" ? "primary" : ""}" style="flex:1;padding:7px;font-size:12px" onclick="window.ArdaFirebase.openLeaderboardModal('elo')">📊 MasterChess ELO</button>
      <button class="${sortBy === "fide" ? "gold" : ""}" style="flex:1;padding:7px;font-size:12px" onclick="window.ArdaFirebase.openLeaderboardModal('fide')">🏅 FIDE ELO</button>
      <button class="${sortBy === "rank" ? "primary" : ""}" style="flex:1;padding:7px;font-size:12px" onclick="window.ArdaFirebase.openLeaderboardModal('rank')">⚔️ Ranked RP</button>
    </div>
    <div class="lb-list">${rowsHtml}</div>
    <div class="modal-buttons">
      <button class="primary" onclick="closeModal()">Close</button>
    </div>
  `);
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ============================================================================
// 4. COMMUNITY POLL & MODERATION SYNC
// ============================================================================
function votePoll(choice) {
  if (!rtdbConnected) return;
  const pollRef = ref(db, "communityPoll");
  runTransaction(pollRef, (cur) => {
    if (cur === null) {
      return {
        eloVotes: choice === "elo" ? 149 : 148,
        surpriseVotes: choice === "surprise" ? 163 : 162,
        updatedAt: Date.now()
      };
    }
    return {
      eloVotes: (cur.eloVotes || 148) + (choice === "elo" ? 1 : 0),
      surpriseVotes: (cur.surpriseVotes || 162) + (choice === "surprise" ? 1 : 0),
      updatedAt: Date.now()
    };
  }).catch(() => {});
}

function syncModerationDB(modDb) {
  if (!rtdbConnected || !modDb) return;
  set(ref(db, "moderation"), { ...modDb, updatedAt: Date.now() }).catch(() => {});
}

// ============================================================================
// 5. REALTIME CHESS MULTIPLAYER ENGINE (MATCHES, QUEUES, 50 ROOMS, CODES)
// ============================================================================
function cleanupQueueAndRoomWaiters() {
  if (queueHeartbeatInterval) {
    clearInterval(queueHeartbeatInterval);
    queueHeartbeatInterval = null;
  }
  if (queueUnsub) {
    try { queueUnsub(); } catch (e) {}
    queueUnsub = null;
  }
  if (queueTicketRef) {
    try { onDisconnect(queueTicketRef).cancel(); } catch (e) {}
    remove(queueTicketRef).catch(() => {});
    queueTicketRef = null;
  }
  if (room50WaitUnsub) {
    try { room50WaitUnsub(); } catch (e) {}
    room50WaitUnsub = null;
  }
  if (hostedRoom50Num !== null) {
    const rRef = ref(db, `rooms50/room_${hostedRoom50Num}`);
    try { onDisconnect(rRef).cancel(); } catch (e) {}
    remove(rRef).catch(() => {});
    hostedRoom50Num = null;
  }
  if (privRoomUnsub) {
    try { privRoomUnsub(); } catch (e) {}
    privRoomUnsub = null;
  }
  if (hostedPrivRoomRef) {
    try { onDisconnect(hostedPrivRoomRef).cancel(); } catch (e) {}
    remove(hostedPrivRoomRef).catch(() => {});
    hostedPrivRoomRef = null;
  }
}

function detachMatchListeners() {
  if (oppDisconnectTimer) {
    clearTimeout(oppDisconnectTimer);
    oppDisconnectTimer = null;
  }
  matchUnsubs.forEach((u) => {
    try { u(); } catch (e) {}
  });
  matchUnsubs = [];
  if (matchPresenceRef) {
    try {
      set(matchPresenceRef, { online: false, sessionId: mySessionId, leftAt: Date.now() }).catch(() => {});
      onDisconnect(matchPresenceRef).cancel().catch(() => {});
    } catch (e) {}
    matchPresenceRef = null;
  }
  if (activeMatchRoom50 !== null) {
    remove(ref(db, `rooms50/room_${activeMatchRoom50}`)).catch(() => {});
    activeMatchRoom50 = null;
  }
  activeMatchId = null;
  activeMatchRole = null;
}

function leaveActiveMatchAndQueues() {
  cleanupQueueAndRoomWaiters();
  detachMatchListeners();
}

async function attachToFirebaseMatch({
  matchId,
  isHost,
  opponentProfile,
  isRanked = false,
  timeControl = null,
  room50Num = null,
  tourneyRound = null,
  variant = "standard",
  customFen = null
}) {
  const b = bridge();
  if (!b) return;

  // Clean up any waiting tickets (keep room50 marked 2/2 during match if applicable)
  if (room50Num !== null && hostedRoom50Num === room50Num) {
    if (room50WaitUnsub) {
      try { room50WaitUnsub(); } catch (e) {}
      room50WaitUnsub = null;
    }
    hostedRoom50Num = null;
  }
  cleanupQueueAndRoomWaiters();
  detachMatchListeners();

  activeMatchId = matchId;
  activeMatchRole = isHost ? "w" : "b";
  activeMatchRoom50 = room50Num;

  const st = b.getState();
  const effectiveTimeControl = timeControl || st.selectedTimeControl || { time: 600, increment: 0 };
  const myProfile = b.getNetworkProfile();

  // Initialize match metadata if Host
  if (isHost) {
    set(ref(db, `matches/${matchId}/meta`), {
      matchId,
      isRanked: !!isRanked,
      tourneyRound: tourneyRound || null,
      timeControl: effectiveTimeControl,
      white: myProfile,
      black: opponentProfile || null,
      status: "active",
      createdAt: Date.now()
    }).catch(() => {});
  } else {
    update(ref(db, `matches/${matchId}/meta`), {
      black: myProfile,
      status: "active",
      joinedAt: Date.now()
    }).catch(() => {});
  }

  // Register live per-match presence
  const myRole = activeMatchRole;
  const oppRole = isHost ? "b" : "w";
  matchPresenceRef = ref(db, `matches/${matchId}/presence/${myRole}`);
  onDisconnect(matchPresenceRef)
    .set({ online: false, sessionId: mySessionId, leftAt: serverTimestamp() })
    .catch(() => {});
  set(matchPresenceRef, {
    online: true,
    sessionId: mySessionId,
    name: myProfile.name,
    ts: serverTimestamp()
  }).catch(() => {});

  // Watch opponent disconnect (with 4s grace window for brief network blips)
  let oppSeenOnline = false;
  const oppPresUnsub = onValue(ref(db, `matches/${matchId}/presence/${oppRole}`), (snap) => {
    const val = snap.val();
    if (!val) return;
    if (val.online) {
      oppSeenOnline = true;
      if (oppDisconnectTimer) {
        clearTimeout(oppDisconnectTimer);
        oppDisconnectTimer = null;
      }
    } else if (oppSeenOnline && activeMatchId === matchId) {
      if (oppDisconnectTimer) clearTimeout(oppDisconnectTimer);
      oppDisconnectTimer = setTimeout(() => {
        const curState = b.getState();
        if (activeMatchId === matchId && curState && curState.gameStarted) {
          b.onOpponentDisconnect();
        }
      }, 4000);
    }
  });
  matchUnsubs.push(oppPresUnsub);

  // Subscribe to ordered packet stream (`/matches/{matchId}/events`)
  const processedKeys = new Set();
  const eventsUnsub = onChildAdded(ref(db, `matches/${matchId}/events`), (snap) => {
    if (!snap.exists()) return;
    const key = snap.key;
    if (processedKeys.has(key)) return;
    processedKeys.add(key);

    const evt = snap.val();
    if (!evt || evt.sender === mySessionId || !evt.payload) return;
    b.receivePacket(evt.payload);
  });
  matchUnsubs.push(eventsUnsub);

  // Launch game UI!
  if (tourneyRound !== null) {
    b.startFirebaseTourneyMatch({
      matchId,
      isHost,
      opponentProfile,
      round: tourneyRound,
      timeControl: effectiveTimeControl
    });
  } else {
    b.startFirebaseOnlineMatch({
      matchId,
      isHost,
      opponentProfile,
      isRanked,
      timeControl: effectiveTimeControl
    });
    if (typeof window.applyOnlineVariantSetup === "function") {
      window.applyOnlineVariantSetup(variant || "standard", customFen || null);
    }
  }

  // Exchange initial hello packet (includes Google photoURL, authoritative Host timeControl & Variant)
  sendMatchPacket({
    type: "hello",
    profile: myProfile,
    timeControl: isHost ? effectiveTimeControl : null,
    variant: variant || "standard",
    customFen: customFen || null
  });

  trackEvent("chess_match_start", {
    mode: tourneyRound ? "tournament" : isRanked ? "ranked_online" : "casual_online",
    role: myRole
  });
}

function sendMatchPacket(payload) {
  if (!activeMatchId || !payload) return;
  const eventsRef = ref(db, `matches/${activeMatchId}/events`);
  push(eventsRef, {
    sender: mySessionId,
    role: activeMatchRole,
    payload,
    ts: Date.now()
  }).catch(() => {});

  // Also mirror live board state on `/matches/{matchId}/state` for persistence & auditing
  if (payload.type === "move") {
    const st = bridge()?.getState();
    update(ref(db, `matches/${activeMatchId}/state`), {
      fen: payload.fen || st?.fen || "",
      pgn: st?.pgn || "",
      lastMove: { from: payload.from, to: payload.to, san: payload.san || null },
      whiteTime: typeof payload.whiteTime === "number" ? payload.whiteTime : st?.whiteTime || 0,
      blackTime: typeof payload.blackTime === "number" ? payload.blackTime : st?.blackTime || 0,
      moveCount: st?.moveCount || 0,
      updatedAt: Date.now()
    }).catch(() => {});
  }
}

function recordMatchEnd(result, title, msg) {
  if (!activeMatchId) return;
  const st = bridge()?.getState();
  update(ref(db, `matches/${activeMatchId}/state`), {
    status: "ended",
    fen: st?.fen || "",
    pgn: st?.pgn || "",
    endedAt: Date.now(),
    summary: `${title || ""} — ${msg || ""}`
  }).catch(() => {});

  if (activeMatchRoom50 !== null) {
    remove(ref(db, `rooms50/room_${activeMatchRoom50}`)).catch(() => {});
    activeMatchRoom50 = null;
  }
}

// ----------------------------------------------------------------------------
// 5A. Quick Matchmaking (`/matchmaking/casual` & `/matchmaking/ranked`)
// ----------------------------------------------------------------------------
async function findQuickMatch(isRanked = false) {
  const b = bridge();
  if (!b) return;
  cleanupQueueAndRoomWaiters();

  const queueName = isRanked ? "ranked" : "casual";
  const myProfile = b.getNetworkProfile();
  const myTimeControl = b.getState()?.selectedTimeControl || { time: 600, increment: 0 };

  const setStatus = (txt) => {
    const el = document.getElementById(isRanked ? "rankedMatchStatus" : "matchStatus");
    if (el) el.textContent = txt;
  };

  setStatus("🔥 Scanning Firebase live matchmaking queue...");

  // 1) Look for a waiting opponent in the queue
  try {
    const qSnap = await get(ref(db, `matchmaking/${queueName}`));
    if (qSnap.exists()) {
      const entries = qSnap.val() || {};
      const now = Date.now();
      const candidates = Object.keys(entries).filter((k) => {
        if (k === mySessionId) return false;
        const item = entries[k];
        if (!item || item.status !== "waiting") return false;
        const age = now - (item.heartbeat || item.createdAt || 0);
        return age < 45000;
      });

      for (const candKey of candidates) {
        const candRef = ref(db, `matchmaking/${queueName}/${candKey}`);
        const tx = await runTransaction(candRef, (cur) => {
          if (cur === null) return null;
          if (cur.status !== "waiting" || cur.hostSessionId === mySessionId) {
            return; // Abort
          }
          return {
            ...cur,
            status: "matched",
            guestSessionId: mySessionId,
            guestProfile: myProfile,
            matchedAt: Date.now()
          };
        });

        if (tx.committed && tx.snapshot.exists()) {
          const matchedTicket = tx.snapshot.val();
          if (matchedTicket && matchedTicket.guestSessionId === mySessionId) {
            await attachToFirebaseMatch({
              matchId: matchedTicket.matchId,
              isHost: false,
              opponentProfile: matchedTicket.hostProfile,
              isRanked,
              timeControl: matchedTicket.timeControl || myTimeControl
            });
            return;
          }
        }
      }
    }
  } catch (e) {}

  // 2) No waiting opponent found -> Post our own waiting ticket and listen in real time
  const matchId = `fbm_${queueName}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const myTicket = ref(db, `matchmaking/${queueName}/${mySessionId}`);
  queueTicketRef = myTicket;

  onDisconnect(myTicket).remove().catch(() => {});
  await set(myTicket, {
    status: "waiting",
    queue: queueName,
    matchId,
    hostSessionId: mySessionId,
    hostProfile: myProfile,
    timeControl: myTimeControl,
    createdAt: Date.now(),
    heartbeat: Date.now()
  });

  setStatus("✓ Waiting in Firebase Live Queue — Next player to click Find Match joins instantly!");

  queueHeartbeatInterval = setInterval(() => {
    if (queueTicketRef) {
      update(queueTicketRef, { heartbeat: Date.now() }).catch(() => {});
    }
  }, 12000);

  queueUnsub = onValue(myTicket, (snap) => {
    const val = snap.val();
    if (val && val.status === "matched" && val.guestSessionId) {
      const guestProf = val.guestProfile;
      const mId = val.matchId;
      const tc = val.timeControl || myTimeControl;
      remove(myTicket).catch(() => {});
      queueTicketRef = null;
      attachToFirebaseMatch({
        matchId: mId,
        isHost: true,
        opponentProfile: guestProf,
        isRanked,
        timeControl: tc
      });
    }
  });
}

function cancelQuickMatch() {
  cleanupQueueAndRoomWaiters();
}

// ----------------------------------------------------------------------------
// 5B. 50-Room Live Match Lobby (`/rooms50/room_1` .. `room_50`)
// ----------------------------------------------------------------------------
async function enterRoom50(roomNum) {
  const b = bridge();
  if (!b) return;
  const statusEl = document.getElementById("matchStatus");

  // If user clicks the room they are already waiting in -> leave seat
  if (hostedRoom50Num === roomNum) {
    cleanupQueueAndRoomWaiters();
    if (statusEl) statusEl.textContent = `Left Room #${roomNum}.`;
    b.showToast(`Left Room #${roomNum}`);
    return;
  }

  cleanupQueueAndRoomWaiters();

  const myProfile = b.getNetworkProfile();
  const myTimeControl = b.getState()?.selectedTimeControl || { time: 600, increment: 0 };
  const roomRef = ref(db, `rooms50/room_${roomNum}`);
  const freshMatchId = `fbr50_${roomNum}_${Date.now()}`;

  try {
    await get(roomRef); // Warm local cache for instant transaction
    let actionTaken = null;

    const tx = await runTransaction(roomRef, (cur) => {
      const now = Date.now();
      const isStale = cur && cur.updatedAt && now - cur.updatedAt > 10 * 60 * 1000;

      if (cur === null || !cur.players || cur.players === 0 || isStale) {
        actionTaken = "hosted";
        return {
          id: roomNum,
          players: 1,
          hostSessionId: mySessionId,
          hostName: myProfile.name,
          hostProfile: myProfile,
          timeControl: myTimeControl,
          matchId: freshMatchId,
          status: "waiting",
          updatedAt: now
        };
      }

      if (cur.players === 1 && cur.hostSessionId !== mySessionId) {
        actionTaken = "joined";
        return {
          ...cur,
          players: 2,
          guestSessionId: mySessionId,
          guestName: myProfile.name,
          guestProfile: myProfile,
          status: "playing",
          updatedAt: now
        };
      }

      actionTaken = "full";
      return; // Abort
    });

    if (!tx.committed) {
      b.showToast(`⚠️ Room #${roomNum} is currently full (2/2). Try another room!`);
      if (statusEl) statusEl.textContent = `Room #${roomNum} is full.`;
      return;
    }

    const finalRoom = tx.snapshot.val();
    if (actionTaken === "joined" && finalRoom && finalRoom.guestSessionId === mySessionId) {
      onDisconnect(roomRef).remove().catch(() => {});
      await attachToFirebaseMatch({
        matchId: finalRoom.matchId,
        isHost: false,
        opponentProfile: finalRoom.hostProfile,
        isRanked: false,
        timeControl: finalRoom.timeControl || myTimeControl,
        room50Num: roomNum
      });
      return;
    }

    if (actionTaken === "hosted" && finalRoom && finalRoom.hostSessionId === mySessionId) {
      hostedRoom50Num = roomNum;
      onDisconnect(roomRef).remove().catch(() => {});
      if (statusEl) {
        statusEl.textContent = `✓ Seated at Room #${roomNum}! Waiting for an opponent (click Room #${roomNum} again to leave)...`;
      }
      b.showToast(`🏟️ Seated at Room #${roomNum} — Waiting for opponent!`);

      room50WaitUnsub = onValue(roomRef, (snap) => {
        const val = snap.val();
        if (val && val.players === 2 && val.guestSessionId && val.hostSessionId === mySessionId) {
          attachToFirebaseMatch({
            matchId: val.matchId,
            isHost: true,
            opponentProfile: val.guestProfile,
            isRanked: false,
            timeControl: val.timeControl || myTimeControl,
            room50Num: roomNum
          });
        }
      });
    }
  } catch (err) {
    b.showToast("Room connection error: " + (err.message || "retry"));
  }
}

async function refreshRooms50() {
  try {
    const snap = await get(ref(db, "rooms50"));
    bridge()?.setRooms50(snap.val() || {});
  } catch (e) {}
}

// ----------------------------------------------------------------------------
// 5C. Private Friend Room Codes (`/privateRooms/ODA-XXXX`)
// ----------------------------------------------------------------------------
async function hostPrivateRoom(roomCode, forcedVariant, forcedFen) {
  const b = bridge();
  if (!b || !roomCode) return;

  if (privRoomUnsub) {
    try { privRoomUnsub(); } catch (e) {}
    privRoomUnsub = null;
  }
  if (hostedPrivRoomRef) {
    try { onDisconnect(hostedPrivRoomRef).cancel(); } catch (e) {}
    remove(hostedPrivRoomRef).catch(() => {});
    hostedPrivRoomRef = null;
  }

  const myProfile = b.getNetworkProfile();
  const myTimeControl = b.getState()?.selectedTimeControl || { time: 600, increment: 0 };
  const selEl = document.getElementById("privateRoomVariantSelect");
  const variant = forcedVariant || (selEl ? selEl.value : "standard") || "standard";
  const customFen = forcedFen || (variant !== "standard" && typeof window.generateVariantInitialFen === "function" ? window.generateVariantInitialFen(variant) : null);
  const matchId = `fbpriv_${ sanitizeKey(roomCode) }_${Date.now()}`;
  const rRef = ref(db, `privateRooms/${sanitizeKey(roomCode)}`);
  hostedPrivRoomRef = rRef;

  onDisconnect(rRef).remove().catch(() => {});
  await set(rRef, {
    roomCode,
    matchId,
    variant,
    customFen: customFen || null,
    hostSessionId: mySessionId,
    hostProfile: myProfile,
    timeControl: myTimeControl,
    status: "waiting",
    updatedAt: Date.now()
  });

  const hostStatus = document.getElementById("hostStatus");
  if (hostStatus) {
    const vLabel = variant !== "standard" ? ` [${variant.toUpperCase()}]` : "";
    hostStatus.textContent = `✓ Room Active${vLabel} on Firebase Cloud — Waiting for friend to join...`;
    hostStatus.style.color = "var(--green)";
  }

  privRoomUnsub = onValue(rRef, (snap) => {
    const val = snap.val();
    if (val && val.status === "matched" && val.guestSessionId) {
      const guestProf = val.guestProfile;
      const mId = val.matchId;
      const tc = val.timeControl || myTimeControl;
      const vMode = val.variant || variant || "standard";
      const vFen = val.customFen || customFen || null;
      remove(rRef).catch(() => {});
      hostedPrivRoomRef = null;
      attachToFirebaseMatch({
        matchId: mId,
        isHost: true,
        opponentProfile: guestProf,
        isRanked: false,
        timeControl: tc,
        variant: vMode,
        customFen: vFen
      });
    }
  });
}

async function joinPrivateRoom(normCode) {
  const b = bridge();
  if (!b || !normCode) return;
  const joinStatus = document.getElementById("joinStatus");
  const rKey = sanitizeKey(normCode);
  const rRef = ref(db, `privateRooms/${rKey}`);
  const myProfile = b.getNetworkProfile();

  try {
    const snap = await get(rRef);
    if (!snap.exists()) {
      if (joinStatus) {
        joinStatus.textContent = "Room not found or expired. Check the code and try again.";
        joinStatus.style.color = "var(--red)";
      }
      return;
    }

    const tx = await runTransaction(rRef, (cur) => {
      if (cur === null) return null;
      if (cur.status !== "waiting" || cur.hostSessionId === mySessionId) {
        return; // Abort
      }
      return {
        ...cur,
        status: "matched",
        guestSessionId: mySessionId,
        guestProfile: myProfile,
        matchedAt: Date.now()
      };
    });

    if (tx.committed && tx.snapshot.exists()) {
      const val = tx.snapshot.val();
      if (val && val.guestSessionId === mySessionId) {
        if (joinStatus) {
          joinStatus.textContent = "✓ Connected! Starting match...";
          joinStatus.style.color = "var(--green)";
        }
        await attachToFirebaseMatch({
          matchId: val.matchId,
          isHost: false,
          opponentProfile: val.hostProfile,
          isRanked: false,
          timeControl: val.timeControl,
          variant: val.variant || "standard",
          customFen: val.customFen || null
        });
        return;
      }
    }

    if (joinStatus) {
      joinStatus.textContent = "Could not join room (already full or host is your current tab).";
      joinStatus.style.color = "var(--red)";
    }
  } catch (err) {
    if (joinStatus) {
      joinStatus.textContent = "Connection error: " + (err.message || "retry");
      joinStatus.style.color = "var(--red)";
    }
  }
}

// ============================================================================
// 6. 4-PLAYER SINGLE ELIMINATION TOURNAMENT ENGINE (`/tournaments/{code}`)
// ============================================================================
async function createTournament() {
  const b = bridge();
  if (!b) return;
  leaveTournament();

  const code = "T" + Math.floor(1000 + Math.random() * 9000);
  const myProfile = b.getNetworkProfile();
  const sizeSel = document.getElementById("tourneySizeSelect");
  const maxPlayers = [4, 8, 16, 32, 64].includes(parseInt(sizeSel?.value, 10)) ? parseInt(sizeSel.value, 10) : 8;
  const nameInp = document.getElementById("tourneyNameInput");
  const tourneyName = (nameInp?.value || "").trim() || `MasterChess ${maxPlayers}-Player Open`;
  const timeSel = document.getElementById("tourneyTimeSelect")?.value || "300:2";
  const [tSec, tInc] = timeSel.split(":").map((x) => parseInt(x, 10) || 0);
  const myTimeControl = { time: tSec || 300, increment: tInc || 0 };

  activeTourneyCode = code;
  launchedTourneyMatches.clear();
  announcedTourneyChamp = false;
  b.setTourneyMeta(code, true);

  document.getElementById("tourneyStart").style.display = "none";
  document.getElementById("tourneyLobby").style.display = "block";
  document.getElementById("tourneyBracket").style.display = "none";
  document.getElementById("tourneyCode").textContent = code;
  const titleDisp = document.getElementById("tourneyTitleDisplay");
  if (titleDisp) titleDisp.textContent = `🏆 ${tourneyName} (${maxPlayers} Players)`;
  document.getElementById("tourneyStatus").textContent = "Creating tournament on Firebase...";

  const tSel = document.getElementById("tourneyVariantSelect");
  const tVariant = tSel ? tSel.value : "standard";
  const tRef = ref(db, `tournaments/${code}`);
  await set(tRef, {
    code,
    tourneyName,
    maxPlayers,
    variant: tVariant,
    hostSessionId: mySessionId,
    timeControl: myTimeControl,
    status: "lobby",
    createdAt: Date.now(),
    players: {
      s0: { slot: 0, sessionId: mySessionId, ...myProfile }
    },
    results: {}
  });

  subscribeToTournament(code);
  if (typeof window.initTournamentSpeakingChannel === "function") {
    window.initTournamentSpeakingChannel(code);
  }
}

window.fillTourneyWithBotsAndStart = async function () {
  if (!activeTourneyCode) return;
  const tRef = ref(db, `tournaments/${activeTourneyCode}`);
  const snap = await get(tRef);
  if (!snap.exists()) return;
  const t = snap.val();
  if (t.status !== "lobby" || t.hostSessionId !== mySessionId) return;
  const maxP = t.maxPlayers || 4;
  const players = { ...(t.players || {}) };
  const botNames = ["NovaBot", "ApexGM", "TacticsAI", "KnightRider", "RookieBot", "BlitzKing", "EndgamePro", "GambitAI"];
  for (let s = 0; s < maxP; s++) {
    if (!players["s" + s]) {
      const elo = 1100 + ((s * 97) % 1200);
      players["s" + s] = {
        slot: s,
        sessionId: `bot_slot_${s}`,
        isBot: true,
        name: `🤖 ${botNames[s % botNames.length]} #${s + 1}`,
        elo
      };
    }
  }
  await update(tRef, {
    players,
    status: maxP === 4 ? "semifinals" : "bracket",
    currentRound: 1,
    sf1MatchId: `fbtrn_${activeTourneyCode}_sf1`,
    sf2MatchId: `fbtrn_${activeTourneyCode}_sf2`,
    startedAt: Date.now()
  });
  bridge()?.showToast?.(`🤖 Filled ${maxP}-player bracket with AI Bots & started Round 1!`);
};

async function joinTournament(rawCode) {
  const b = bridge();
  if (!b) return;
  const code = String(rawCode || "").trim().toUpperCase();
  if (!code) return;
  leaveTournament();

  const tRef = ref(db, `tournaments/${code}`);
  const snap = await get(tRef);
  if (!snap.exists()) {
    b.showToast("⚠️ Tournament not found: " + code);
    return;
  }

  const myProfile = b.getNetworkProfile();
  let assignedSlot = -1;

  const tx = await runTransaction(tRef, (cur) => {
    if (cur === null) return null;
    const players = cur.players || {};
    // Check if already joined
    for (const k of Object.keys(players)) {
      if (players[k] && players[k].sessionId === mySessionId) {
        assignedSlot = players[k].slot;
        return cur;
      }
    }
    if (cur.status !== "lobby") return;
    const maxP = cur.maxPlayers || 4;
    for (let s = 0; s < maxP; s++) {
      if (!players["s" + s]) {
        assignedSlot = s;
        players["s" + s] = { slot: s, sessionId: mySessionId, ...myProfile };
        return { ...cur, players };
      }
    }
    return; // Full
  });

  if (!tx.committed || assignedSlot < 0) {
    b.showToast("⚠️ Tournament is full or already in progress.");
    return;
  }

  activeTourneyCode = code;
  launchedTourneyMatches.clear();
  announcedTourneyChamp = false;
  b.setTourneyMeta(code, false);

  document.getElementById("tourneyStart").style.display = "none";
  document.getElementById("tourneyLobby").style.display = "block";
  document.getElementById("tourneyBracket").style.display = "none";
  document.getElementById("tourneyCode").textContent = code;

  subscribeToTournament(code);
  if (typeof window.initTournamentSpeakingChannel === "function") {
    window.initTournamentSpeakingChannel(code);
  }
}

function subscribeToTournament(code) {
  const b = bridge();
  const tRef = ref(db, `tournaments/${code}`);

  tourneyUnsub = onValue(tRef, (snap) => {
    if (!snap.exists()) return;
    const t = snap.val();
    const maxP = t.maxPlayers || 4;
    const playersObj = t.players || {};
    const ordered = Array.from({ length: maxP }, (_, i) => playersObj["s" + i] || null);
    const joinedList = ordered.filter(Boolean);

    const titleDisp = document.getElementById("tourneyTitleDisplay");
    if (titleDisp && t.tourneyName) {
      titleDisp.textContent = `🏆 ${t.tourneyName} (${maxP} Players • ${(t.variant || "standard").toUpperCase()})`;
    }
    const fillBtn = document.getElementById("tourneyFillBotsBtn");
    if (fillBtn) {
      fillBtn.style.display = (t.status === "lobby" && t.hostSessionId === mySessionId) ? "block" : "none";
    }

    // 1) Lobby phase
    if (t.status === "lobby") {
      const stEl = document.getElementById("tourneyStatus");
      const listEl = document.getElementById("tourneyPlayerList");
      if (stEl) stEl.textContent = `${joinedList.length}/${maxP} Players Connected (Firebase Live)`;
      if (listEl) {
        listEl.innerHTML = joinedList
          .map((p, idx) => `<div class="player-list-item">${idx + 1}. ${escapeHtml(p.name)} (ELO ${p.elo || 1200})</div>`)
          .join("");
      }

      // Host automatically starts bracket once maxPlayers join
      if (joinedList.length === maxP && t.hostSessionId === mySessionId) {
        update(tRef, {
          status: maxP === 4 ? "semifinals" : "bracket",
          currentRound: 1,
          sf1MatchId: `fbtrn_${code}_sf1`,
          sf2MatchId: `fbtrn_${code}_sf2`,
          startedAt: Date.now()
        }).catch(() => {});
      }
      return;
    }

    // 2) Bracket rendering (Semifinals, Final, Completed)
    document.getElementById("tourneyLobby").style.display = "none";
    document.getElementById("tourneyBracket").style.display = "block";
    renderFirebaseBracketUI(t, ordered);

    const results = t.results || {};

    // Launch Semifinal 1 (s0 vs s1) or Semifinal 2 (s2 vs s3)
    if (t.status === "semifinals") {
      if (!results.r1 && ordered[0] && ordered[1]) {
        if (ordered[0].sessionId === mySessionId && !launchedTourneyMatches.has(t.sf1MatchId)) {
          launchedTourneyMatches.add(t.sf1MatchId);
          attachToFirebaseMatch({
            matchId: t.sf1MatchId,
            isHost: true,
            opponentProfile: ordered[1],
            timeControl: t.timeControl,
            tourneyRound: 1
          });
        } else if (ordered[1].sessionId === mySessionId && !launchedTourneyMatches.has(t.sf1MatchId)) {
          launchedTourneyMatches.add(t.sf1MatchId);
          attachToFirebaseMatch({
            matchId: t.sf1MatchId,
            isHost: false,
            opponentProfile: ordered[0],
            timeControl: t.timeControl,
            tourneyRound: 1
          });
        }
      }

      if (!results.r2 && ordered[2] && ordered[3]) {
        if (ordered[2].sessionId === mySessionId && !launchedTourneyMatches.has(t.sf2MatchId)) {
          launchedTourneyMatches.add(t.sf2MatchId);
          attachToFirebaseMatch({
            matchId: t.sf2MatchId,
            isHost: true,
            opponentProfile: ordered[3],
            timeControl: t.timeControl,
            tourneyRound: 2
          });
        } else if (ordered[3].sessionId === mySessionId && !launchedTourneyMatches.has(t.sf2MatchId)) {
          launchedTourneyMatches.add(t.sf2MatchId);
          attachToFirebaseMatch({
            matchId: t.sf2MatchId,
            isHost: false,
            opponentProfile: ordered[2],
            timeControl: t.timeControl,
            tourneyRound: 2
          });
        }
      }

      // Advance to Grand Final once both semifinals have winners!
      if (results.r1 && results.r2 && (t.hostSessionId === mySessionId || results.r1.sessionId === mySessionId)) {
        update(tRef, {
          status: "final",
          finalMatchId: `fbtrn_${code}_final`
        }).catch(() => {});
      }
    }

    // Launch Grand Final (r1 winner vs r2 winner)
    if (t.status === "final" && results.r1 && results.r2 && !results.r3) {
      const fWhite = results.r1;
      const fBlack = results.r2;
      if (fWhite.sessionId === mySessionId && !launchedTourneyMatches.has(t.finalMatchId)) {
        launchedTourneyMatches.add(t.finalMatchId);
        attachToFirebaseMatch({
          matchId: t.finalMatchId,
          isHost: true,
          opponentProfile: fBlack,
          timeControl: t.timeControl,
          tourneyRound: 3
        });
      } else if (fBlack.sessionId === mySessionId && !launchedTourneyMatches.has(t.finalMatchId)) {
        launchedTourneyMatches.add(t.finalMatchId);
        attachToFirebaseMatch({
          matchId: t.finalMatchId,
          isHost: false,
          opponentProfile: fWhite,
          timeControl: t.timeControl,
          tourneyRound: 3
        });
      }
    }

    // Champion Crowned!
    if ((t.status === "completed" || results.r3) && results.r3 && !announcedTourneyChamp) {
      announcedTourneyChamp = true;
      const champ = results.r3;
      if (champ.sessionId === mySessionId) {
        b?.unlockAchievement("tourney_champ");
      }
      b?.openModal(`
        <h2>🏆 Tournament Champion!</h2>
        <p style="font-size:18px;color:var(--gold);font-weight:900;margin:10px 0">👑 ${escapeHtml(champ.name)}</p>
        <p style="font-size:12px;color:var(--muted)">4-Player Firebase Single Elimination Tournament Complete!</p>
        <div class="modal-buttons">
          <button class="primary" onclick="closeModal();leaveTourney()">Back to Menu</button>
        </div>
      `);
    }
  });
}

function renderFirebaseBracketUI(t, ordered) {
  const bEl = document.getElementById("bracketView");
  const infoEl = document.getElementById("myMatchInfo");
  if (!bEl) return;

  const maxP = t.maxPlayers || ordered.length || 4;
  if (maxP > 4) {
    const roundNames = { 64: "Round of 64", 32: "Round of 32", 16: "Round of 16", 8: "Quarterfinals", 4: "Semifinals", 2: "🏆 GRAND FINAL" };
    const rTitle = roundNames[maxP] || `Round 1 (${maxP} Players)`;
    let html = `<div style="font-size:12px;color:#fbbf24;font-weight:800;margin-bottom:8px">${escapeHtml(t.tourneyName || "Grand Open")} • ${maxP}-Player Single Elimination (${rTitle})</div>`;
    html += `<div style="max-height:280px;overflow-y:auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:6px">`;
    for (let i = 0; i < maxP; i += 2) {
      const p1 = ordered[i] ? escapeHtml(ordered[i].name) : "BYE";
      const p2 = ordered[i + 1] ? escapeHtml(ordered[i + 1].name) : "BYE";
      const isMine = (ordered[i]?.sessionId === mySessionId) || (ordered[i + 1]?.sessionId === mySessionId);
      html += `<div class="bracket-row" style="margin:0;padding:8px 10px;${isMine ? "border-color:#38bdf8;background:rgba(56,189,248,0.12)" : ""}">
        <div class="round" style="font-size:10.5px">Match #${i / 2 + 1}${isMine ? " (YOUR MATCH)" : ""}</div>
        <div class="match" style="font-size:12px">${p1} <b>vs</b> ${p2}</div>
      </div>`;
    }
    html += `</div>`;
    bEl.innerHTML = html;
    if (infoEl) infoEl.textContent = `⚔️ ${maxP}-Player Bracket Active! Total Rounds: ${Math.log2(maxP)}`;
    return;
  }

  const pName = (idx) => (ordered[idx] ? escapeHtml(ordered[idx].name) : "?");
  const res = t.results || {};
  const w1 = res.r1 ? escapeHtml(res.r1.name) : null;
  const w2 = res.r2 ? escapeHtml(res.r2.name) : null;
  const champ = res.r3 ? escapeHtml(res.r3.name) : null;

  bEl.innerHTML = `
    <div class="bracket-row">
      <div class="round">Semifinal 1</div>
      <div class="match">${pName(0)} vs ${pName(1)}</div>
      ${w1 ? `<div class="winner">✓ Winner: ${w1}</div>` : `<div style="font-size:11px;color:var(--gold)">⚔️ In Progress</div>`}
    </div>
    <div class="bracket-row">
      <div class="round">Semifinal 2</div>
      <div class="match">${pName(2)} vs ${pName(3)}</div>
      ${w2 ? `<div class="winner">✓ Winner: ${w2}</div>` : `<div style="font-size:11px;color:var(--gold)">⚔️ In Progress</div>`}
    </div>
    <div class="bracket-row final">
      <div class="round">🏆 GRAND FINAL</div>
      <div class="match">${w1 || "Winner SF1"} vs ${w2 || "Winner SF2"}</div>
      ${champ ? `<div class="winner">👑 Champion: ${champ}</div>` : ""}
    </div>
  `;

  if (infoEl) {
    if (champ) infoEl.textContent = `👑 Tournament Champion: ${res.r3.name}`;
    else if (t.status === "final") infoEl.textContent = "🔥 Grand Final is live!";
    else infoEl.textContent = "⚔️ Semifinal matches in progress...";
  }
}

async function reportTourneyMatchResult(result, title, msg) {
  const b = bridge();
  if (!b || !activeTourneyCode) return;

  const tRef = ref(db, `tournaments/${activeTourneyCode}`);
  const snap = await get(tRef);
  if (!snap.exists()) return;
  const t = snap.val();
  const players = t.players || {};
  const res = t.results || {};

  // Determine round we just played from active match or tournament status
  const st = b.getState();
  let myRound = t.status === "final" ? 3 : 1;
  if (t.status === "semifinals") {
    const inSf2 =
      (players.s2 && players.s2.sessionId === mySessionId) ||
      (players.s3 && players.s3.sessionId === mySessionId);
    myRound = inSf2 ? 2 : 1;
  }

  // Determine winner profile (in knockout draw 0.5, White/top seed advances deterministically)
  const iWon = result === 1 || (result === 0.5 && st.isHost);
  if (iWon) {
    const myProf = { sessionId: mySessionId, ...b.getNetworkProfile() };
    const updates = {};
    updates[`results/r${myRound}`] = myProf;
    if (myRound === 3) {
      updates["status"] = "completed";
      updates["champion"] = myProf.name;
    }
    await update(tRef, updates).catch(() => {});
  }

  detachMatchListeners();

  if (myRound < 3) {
    b.openModal(`
      <h2>${title}</h2>
      <p>${msg}</p>
      <p style="color:var(--muted);font-size:12px;margin-top:8px">
        ${iWon ? "🎉 You advanced to the GRAND FINAL! Waiting for the other semifinal..." : "Returning to live tournament bracket..."}
      </p>
      <div class="modal-buttons">
        <button class="primary" onclick="closeModal();showScreen('tourneyScreen')">View Bracket</button>
      </div>
    `);
  }
}

function leaveTournament() {
  if (tourneyUnsub) {
    try { tourneyUnsub(); } catch (e) {}
    tourneyUnsub = null;
  }
  if (activeTourneyCode) {
    // If still in lobby, free our slot
    const code = activeTourneyCode;
    const tRef = ref(db, `tournaments/${code}`);
    get(tRef)
      .then((snap) => {
        if (!snap.exists()) return;
        const t = snap.val();
        if (t.status === "lobby" && t.players) {
          Object.keys(t.players).forEach((k) => {
            if (t.players[k]?.sessionId === mySessionId) {
              remove(ref(db, `tournaments/${code}/players/${k}`)).catch(() => {});
            }
          });
        }
      })
      .catch(() => {});
    activeTourneyCode = null;
  }
  launchedTourneyMatches.clear();
  announcedTourneyChamp = false;
  detachMatchListeners();
}

// ============================================================================
// 7. CLOUD INFO & SERVER CONFIG MODAL ENHANCEMENT
// ============================================================================
window.openServerConfigModal = function openFirebaseCloudInfoModal() {
  const b = bridge();
  if (!b) return;
  const authLabel = currentFbUser
    ? `✅ Google / Firebase Auth (${escapeHtml(currentFbUser.email || currentFbUser.displayName || currentFbUser.uid)})`
    : "👤 Local / Username Session (Click Logout → Continue with Google for OAuth)";
  const dbLabel = rtdbConnected
    ? `🟢 Connected to https://ardachess-default-rtdb.firebaseio.com/ (${onlinePlayerCount} online)`
    : rtdbPermissionError
    ? `⚠️ Permission Denied (${escapeHtml(rtdbPermissionError)})`
    : "🟡 Connecting...";

  b.openModal(`
    <h2>🔥 Firebase Cloud & Network Status</h2>
    <div style="text-align:left;font-size:12px;line-height:1.65;background:var(--dark-bg);padding:12px;border-radius:8px;border:1px solid var(--border);margin:10px 0">
      <div><b>Project ID:</b> <code>ardachess</code></div>
      <div><b>Realtime Database:</b> <code>ardachess-default-rtdb.firebaseio.com</code></div>
      <div><b>DB Status:</b> ${dbLabel}</div>
      <div><b>Auth Status:</b> ${authLabel}</div>
      <div><b>Analytics:</b> <code>G-13MXYK9RPH</code></div>
    </div>
    <p style="font-size:11px;color:var(--muted)">
      Matchmaking, 50-Room Live Lobby, Private Room Codes, Live Match Moves/Clocks/Chat, 4-Player Tournaments, and Global Leaderboard sync directly through Firebase Realtime Database.
    </p>
    <div class="modal-buttons">
      <button onclick="window.ArdaFirebase.openLeaderboardModal()">🏆 Leaderboard</button>
      <button class="primary" onclick="closeModal()">Done</button>
    </div>
  `);
};

// ============================================================================
// 8. FULLY SERVER-SIDE FIREBASE ADMIN PORTAL (AUTH, PLAYERS, KICK, CONFIG, LOGS)
// ============================================================================
let serverAdminVerified = false;

async function sha256Hex(text) {
  try {
    if (window.crypto && crypto.subtle) {
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("mc_srv_admin_" + text));
      return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
    }
  } catch (e) {}
  return await (bridge()?.hashPassword ? bridge().hashPassword(text) : Promise.resolve(text));
}

async function isCurrentUserServerAdmin() {
  if (serverAdminVerified) return true;
  if (!currentFbUser || !currentFbUser.uid) return false;
  try {
    const snap = await withTimeout(get(ref(db, `admins/${currentFbUser.uid}`)), 3000, null);
    if (snap && snap.exists() && snap.val()) {
      serverAdminVerified = true;
      return true;
    }
  } catch (e) {}
  return false;
}

window.openAdminDoubleStarAuth = async function openServerAdminAuth() {
  const b = bridge();
  if (!b) return;
  if (await isCurrentUserServerAdmin()) {
    b.showToast("🔓 Server-Verified Admin Session Active!");
    openFirebaseAdminPortal();
    return;
  }
  b.openModal(`
    <div style="text-align:center">
      <div class="admin-badge">🔥 FIREBASE SERVER-SIDE ADMIN PORTAL (* *)</div>
      <h2>🔐 Server Admin Verification</h2>
      <p style="font-size:12px;color:var(--muted);margin-bottom:10px">
        Verified against Firebase RTDB (<code>/admins/{uid}</code> & SHA-256 <code>/adminConfig/passHash</code>):
      </p>
      <input type="password" id="adminStarPassInput" placeholder="Server Admin Passphrase..." style="margin-bottom:12px;text-align:center">
      <div class="modal-buttons">
        <button onclick="closeModal()">Cancel</button>
        <button class="gold" onclick="verifyAdminDoubleStarAuth()">Verify on Server</button>
      </div>
    </div>
  `);
  setTimeout(() => {
    const el = document.getElementById("adminStarPassInput");
    if (el) {
      el.focus();
      el.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter") window.verifyAdminDoubleStarAuth();
      });
    }
  }, 80);
};

window.verifyAdminDoubleStarAuth = async function verifyServerAdminAuth() {
  const b = bridge();
  const inp = document.getElementById("adminStarPassInput");
  const rawPass = inp ? inp.value : "";
  if (!rawPass) {
    b?.showToast("❌ Enter server admin passphrase.");
    return;
  }

  const enteredHash = await sha256Hex(rawPass);
  let storedHash = null;
  try {
    const snap = await withTimeout(get(ref(db, "adminConfig/passHash")), 3500, null);
    if (snap && snap.exists()) {
      storedHash = snap.val();
    } else {
      // First-time bootstrap: seed SHA-256 hash on Firebase RTDB (never stored in plaintext)
      const defaultSeedHash = await sha256Hex("Arda0161!");
      await set(ref(db, "adminConfig/passHash"), defaultSeedHash).catch(() => {});
      storedHash = defaultSeedHash;
    }
  } catch (e) {}

  if (storedHash && enteredHash === storedHash) {
    serverAdminVerified = true;
    if (currentFbUser && currentFbUser.uid) {
      set(ref(db, `admins/${currentFbUser.uid}`), {
        email: currentFbUser.email || null,
        name: currentFbUser.displayName || bridge()?.getState()?.currentUser || "Admin",
        grantedAt: Date.now()
      }).catch(() => {});
    }
    logAdminAction("ADMIN_LOGIN", "Server SHA-256 verified");
    b?.showToast("🔓 Server-Side Admin Portal Unlocked!");
    openFirebaseAdminPortal();
  } else {
    logAdminAction("ADMIN_LOGIN_FAILED", "Invalid passphrase attempt");
    b?.showToast("❌ Server verification failed! Access denied.");
    b?.closeModal();
  }
};

function logAdminAction(action, detail = "") {
  if (!rtdbConnected) return;
  const st = bridge()?.getState();
  push(ref(db, "adminLogs"), {
    actor: st?.currentUser || currentFbUser?.email || "Admin",
    action,
    detail,
    ts: Date.now()
  }).catch(() => {});
}

async function openFirebaseAdminPortal() {
  const b = bridge();
  if (!b) return;

  b.openModal(`
    <div style="text-align:center;padding:20px">
      <h2>🔥 Firebase Server-Side Admin Portal</h2>
      <p style="font-size:12px;color:var(--muted)">Fetching live server state from <code>ardachess-default-rtdb</code>...</p>
      <div style="margin:18px 0"><span class="loading"></span></div>
    </div>
  `);

  const [presSnap, lbSnap, modSnap, r50Snap, mmSnap, logsSnap, srvSnap, adminsSnap] = await Promise.all([
    withTimeout(get(ref(db, "presence")), 3500, null),
    withTimeout(get(ref(db, "leaderboard")), 3500, null),
    withTimeout(get(ref(db, "moderation")), 3500, null),
    withTimeout(get(ref(db, "rooms50")), 3500, null),
    withTimeout(get(ref(db, "matchmaking")), 3500, null),
    withTimeout(get(query(ref(db, "adminLogs"), limitToLast(12))), 3500, null),
    withTimeout(get(ref(db, "serverConfig")), 3500, null),
    withTimeout(get(ref(db, "admins")), 3500, null)
  ]);

  const presenceList = presSnap && presSnap.exists() ? Object.values(presSnap.val() || {}) : [];
  const playersEntries = lbSnap && lbSnap.exists() ? Object.entries(lbSnap.val() || {}) : [];
  const modData = (modSnap && modSnap.exists() ? modSnap.val() : null) || { bans: {}, mutes: {} };
  const roomsObj = r50Snap && r50Snap.exists() ? r50Snap.val() || {} : {};
  const activeRoomsCount = Object.values(roomsObj).filter((r) => r && r.players > 0).length;
  const mmObj = mmSnap && mmSnap.exists() ? mmSnap.val() || {} : {};
  const queuedCount =
    Object.keys(mmObj.casual || {}).length + Object.keys(mmObj.ranked || {}).length;
  const logsList = logsSnap && logsSnap.exists() ? Object.values(logsSnap.val() || {}).reverse() : [];
  const srvCfg = (srvSnap && srvSnap.exists() ? srvSnap.val() : null) || { maintenance: false, maintenanceMsg: "" };
  const adminsCount = adminsSnap && adminsSnap.exists() ? Object.keys(adminsSnap.val() || {}).length : 0;

  const onlineRows =
    presenceList.length === 0
      ? `<div style="font-size:12px;color:var(--muted);padding:8px">No active sessions.</div>`
      : presenceList
          .slice(0, 20)
          .map(
            (p) => `
        <div class="lb-row" style="padding:7px 10px">
          <div class="lb-info">
            <div class="lb-name">🟢 ${escapeHtml(p.name || "Guest")} <span style="color:var(--gold);font-size:11px">(${p.elo || 1200} ELO)</span></div>
            <div class="lb-sub">${escapeHtml(p.rank || "Cadet III")} • ${escapeHtml((p.sessionId || "").slice(0, 14))}</div>
          </div>
          <div style="display:flex;gap:4px">
            <button style="padding:4px 7px;font-size:10px" title="Kick Session" onclick="window.ArdaFirebase.adminKickSession('${escapeHtml(p.sessionId || "")}','${escapeHtml(p.name || "")}')">👢</button>
            <button style="padding:4px 7px;font-size:10px" title="Global Mute" onclick="window.ArdaFirebase.adminQuickMute('${escapeHtml(p.name || "")}')">🔇</button>
            <button style="padding:4px 7px;font-size:10px" title="Unmute / Clear Chat Ban" onclick="window.ArdaFirebase.adminUnmuteUser('${escapeHtml(p.name || "")}')">🔊</button>
            <button class="danger" style="padding:4px 7px;font-size:10px" onclick="window.ArdaFirebase.adminQuickBan('${escapeHtml(p.name || "")}')">🚫</button>
          </div>
        </div>`
          )
          .join("");

  const cloudPlayerRows = playersEntries
    .sort((a, c) => (c[1]?.elo || 1200) - (a[1]?.elo || 1200))
    .slice(0, 15)
    .map(
      ([lbKey, p]) => `
      <div style="display:flex;justify-content:space-between;align-items:center;padding:5px 8px;background:rgba(15,20,38,0.5);border-radius:7px;margin-bottom:4px;font-size:12px;gap:6px">
        <span><b>${escapeHtml(p?.name || lbKey)}</b> • <span style="color:var(--gold)">${p?.elo || 1200} ELO</span></span>
        <div style="display:flex;gap:4px">
          <button style="padding:3px 7px;font-size:10px" onclick="window.ArdaFirebase.adminSetCloudElo('${escapeHtml(lbKey)}','${escapeHtml(p?.name || lbKey)}',${p?.elo || 1200})">✏️ ELO</button>
          <button class="danger" style="padding:3px 7px;font-size:10px" onclick="window.ArdaFirebase.adminQuickBan('${escapeHtml(p?.name || lbKey)}')">🚫</button>
        </div>
      </div>`
    )
    .join("");

  const bannedKeys = Object.keys(modData.bans || {});
  const banRows =
    bannedKeys.length === 0
      ? `<div style="font-size:11px;color:var(--muted)">No globally banned users.</div>`
      : bannedKeys
          .map(
            (u) => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:5px 8px;background:rgba(220,38,38,0.12);border-radius:6px;margin-bottom:4px;font-size:12px">
          <span>🚫 <b>${escapeHtml(modData.bans[u]?.name || u)}</b> — ${escapeHtml(modData.bans[u]?.reason || "Banned")}</span>
          <button style="padding:3px 8px;font-size:10px" onclick="window.ArdaFirebase.adminUnbanUser('${escapeHtml(u)}')">Unban</button>
        </div>`
          )
          .join("");

  const logRows =
    logsList.length === 0
      ? `<div style="font-size:11px;color:var(--muted)">No audit logs yet.</div>`
      : logsList
          .map(
            (l) => `
        <div style="font-size:11px;font-family:var(--f-mono);color:var(--muted);border-bottom:1px solid rgba(255,255,255,0.06);padding:3px 0">
          [${new Date(l.ts || Date.now()).toLocaleTimeString()}] <b>${escapeHtml(l.actor)}</b>: ${escapeHtml(l.action)} ${escapeHtml(l.detail || "")}
        </div>`
          )
          .join("");

  b.openModal(`
    <div style="text-align:left;max-height:80vh;overflow-y:auto;padding-right:4px">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:10px">
        <h2 style="margin:0">🔥 Server-Side Admin Portal</h2>
        <div style="display:flex;gap:6px">
          <button style="padding:5px 10px;font-size:11px" onclick="openAdminPanel()">💻 CLI & Cheats</button>
          <button class="primary" style="padding:5px 10px;font-size:11px" onclick="window.ArdaFirebase.openFirebaseAdminPortal()">↻ Refresh</button>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:12px;text-align:center">
        <div style="padding:8px;border-radius:10px;background:rgba(16,185,129,0.14);border:1px solid rgba(16,185,129,0.35)">
          <div style="font-size:18px;font-weight:900;color:#34d399">${presenceList.length}</div>
          <div style="font-size:10px;color:var(--muted)">ONLINE</div>
        </div>
        <div style="padding:8px;border-radius:10px;background:rgba(56,189,248,0.14);border:1px solid rgba(56,189,248,0.35)">
          <div style="font-size:18px;font-weight:900;color:#7dd3fc">${playersEntries.length}</div>
          <div style="font-size:10px;color:var(--muted)">USERS</div>
        </div>
        <div style="padding:8px;border-radius:10px;background:rgba(245,158,11,0.14);border:1px solid rgba(245,158,11,0.35)">
          <div style="font-size:18px;font-weight:900;color:#fde047">${activeRoomsCount}</div>
          <div style="font-size:10px;color:var(--muted)">ROOMS</div>
        </div>
        <div style="padding:8px;border-radius:10px;background:rgba(168,85,247,0.14);border:1px solid rgba(168,85,247,0.35)">
          <div style="font-size:18px;font-weight:900;color:#c084fc">${adminsCount}</div>
          <div style="font-size:10px;color:var(--muted)">ADMINS</div>
        </div>
      </div>

      <div class="admin-section" style="margin-bottom:10px">
        <h4>📢 Global Broadcast & 🚧 Server Maintenance Banner</h4>
        <div style="display:flex;gap:6px;margin-bottom:8px">
          <input type="text" id="fbAdminBroadcastInput" placeholder="Send instant broadcast to all players..." style="margin:0">
          <button class="gold" style="flex-shrink:0" onclick="window.ArdaFirebase.adminSendBroadcast()">Send 📢</button>
        </div>
        <div style="display:flex;gap:6px;align-items:center">
          <input type="text" id="fbMaintMsgInput" value="${escapeHtml(srvCfg.maintenanceMsg || "Scheduled update in progress.")}" placeholder="Maintenance banner text..." style="margin:0;font-size:12px">
          <button class="${srvCfg.maintenance ? "danger" : ""}" style="flex-shrink:0;font-size:11px" onclick="window.ArdaFirebase.adminToggleMaintenance(${!srvCfg.maintenance})">
            ${srvCfg.maintenance ? "🚧 Banner: ON" : "🚧 Banner: OFF"}
          </button>
        </div>
      </div>

      <div class="admin-section" style="margin-bottom:10px">
        <h4>🟢 Online Sessions (${presenceList.length}) — Kick / Mute / Ban</h4>
        <div style="max-height:140px;overflow-y:auto;display:flex;flex-direction:column;gap:5px">${onlineRows}</div>
      </div>

      <div class="admin-section" style="margin-bottom:10px">
        <h4>☁️ Cloud Players (${playersEntries.length}) — Server ELO Editor</h4>
        <div style="max-height:140px;overflow-y:auto">${cloudPlayerRows || '<div style="font-size:11px;color:var(--muted)">No cloud players yet.</div>'}</div>
      </div>

      <div class="admin-section" style="margin-bottom:10px">
        <h4>🚫 Global Bans (${bannedKeys.length}) & Server Security</h4>
        <div style="max-height:100px;overflow-y:auto;margin-bottom:8px">${banRows}</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          <button style="flex:1;font-size:11px" onclick="window.ArdaFirebase.adminClearRoomsAndQueues()">🧹 Clear Rooms</button>
          <button style="flex:1;font-size:11px" onclick="window.ArdaFirebase.adminDeduplicateLeaderboard()">✨ Fix Duplicate LB</button>
          <button style="flex:1;font-size:11px" onclick="window.ArdaFirebase.openAntiCheatReportsModal()">🛡️ Anti-Cheat</button>
          <button style="flex:1;font-size:11px" onclick="window.ArdaFirebase.openBanAppealsAdminModal()">📨 Ban Appeals</button>
          <button style="flex:1;font-size:11px" onclick="window.ArdaFirebase.openFideApprovalsModal()">🏅 FIDE Requests</button>
          <button style="flex:1;font-size:11px" onclick="window.ArdaFirebase.openManageModeratorsModal()">👮 Moderators</button>
          <button style="flex:1;font-size:11px" onclick="window.ArdaFirebase.adminChangeServerPassphrase()">🔑 Change Pass</button>
        </div>
      </div>

      <div class="admin-section" style="margin-bottom:10px">
        <h4>📜 Server Audit Logs (${logsList.length})</h4>
        <div style="max-height:110px;overflow-y:auto">${logRows}</div>
      </div>

      <div class="modal-buttons">
        <button class="primary" onclick="closeModal()">Close</button>
      </div>
    </div>
  `);
}

async function adminToggleMaintenance(enable) {
  const inp = document.getElementById("fbMaintMsgInput");
  const msg = inp ? inp.value.trim() : "Scheduled update in progress.";
  await set(ref(db, "serverConfig"), {
    maintenance: !!enable,
    maintenanceMsg: msg,
    updatedAt: Date.now()
  }).catch(() => {});
  logAdminAction("MAINTENANCE", `${enable ? "ENABLED" : "DISABLED"}: ${msg}`);
  bridge()?.showToast(enable ? "🚧 Maintenance Banner Enabled Globally!" : "✓ Maintenance Banner Disabled.");
  openFirebaseAdminPortal();
}

async function adminKickSession(sessionId, name) {
  if (!sessionId) return;
  await set(ref(db, `adminCommands/${sessionId}`), {
    action: "kick",
    reason: "Kicked by MasterChess Server Admin",
    ts: Date.now()
  }).catch(() => {});
  await remove(ref(db, `presence/${sessionId}`)).catch(() => {});
  logAdminAction("KICK", `${name} (${sessionId})`);
  bridge()?.showToast(`👢 Kicked ${name || sessionId} from server!`);
  openFirebaseAdminPortal();
}

async function adminSetCloudElo(lbKey, name, currentElo) {
  const val = prompt(`Set new Server ELO for ${name}:`, String(currentElo || 1200));
  if (val === null) return;
  const num = parseInt(val, 10);
  if (isNaN(num) || num < 100 || num > 5000) {
    bridge()?.showToast("❌ Invalid ELO (100 – 5000).");
    return;
  }
  await update(ref(db, `leaderboard/${lbKey}`), { elo: num, updatedAt: Date.now() }).catch(() => {});
  // Also sync localStorage if editing own account
  const st = bridge()?.getState();
  if (st && st.currentUser && st.currentUser.toLowerCase() === String(name || "").toLowerCase()) {
    const users = bridge()?.getUsers ? bridge().getUsers() : {};
    if (users[st.currentUser]) {
      users[st.currentUser].profile = { ...users[st.currentUser].profile, elo: num };
      try { localStorage.setItem("ustaUsers", JSON.stringify(users)); } catch (e) {}
    }
    bridge()?.applyAuthenticatedUser({
      username: st.currentUser,
      profile: { ...st.playerProfile, elo: num }
    });
  }
  logAdminAction("SET_CLOUD_ELO", `${name} -> ${num}`);
  bridge()?.showToast(`✓ Updated ${name}'s Server & Local ELO to ${num}!`);
  openFirebaseAdminPortal();
}

let banModalShownFor = null;
function enforceLiveBanIfNeeded(modData, overrideUser = null) {
  if (!modData) return;
  const st = bridge()?.getState();
  const uname = overrideUser || st?.currentUser;
  if (!uname) return;
  const low = uname.trim().toLowerCase();
  const safe = sanitizeKey(uname);
  const bans = modData.bans || {};
  const banRec =
    bans[uname] ||
    bans[low] ||
    bans[safe] ||
    (currentFbUser && bans[currentFbUser.uid]) ||
    Object.values(bans).find((r) => r && r.name && String(r.name).toLowerCase() === low) ||
    getActiveIpBanFor(uname, modData);

  if (banRec && banModalShownFor !== low) {
    banModalShownFor = low;
    const isIpBan = !!(banRec.ip && !bans[safe] && !bans[low] && !bans[uname]);
    const reason = isIpBan
      ? `IP-BAN (${banRec.reason || "Associated with banned account"})`
      : (banRec.reason || "FairPlay Anti-Cheat / Rule Violation");
    if (typeof window.doLogout === "function") {
      window.doLogout();
    }
    bridge()?.openModal(`
      <div style="text-align:center">
        <div style="font-size:48px;margin-bottom:8px">🚫</div>
        <h2 style="color:#f87171">${isIpBan ? "IP ADDRESS BANNED" : "ACCOUNT BANNED"}</h2>
        <p style="margin:10px 0;font-size:14px;color:#fff">Account <b>${escapeHtml(uname)}</b> cannot access MasterChess.</p>
        <div style="padding:10px 12px;border-radius:10px;background:rgba(239,68,68,0.16);border:1px solid rgba(239,68,68,0.45);font-size:12.5px;color:#fca5a5;margin-bottom:14px">
          <b>Reason:</b> ${escapeHtml(reason)}
        </div>
        <div class="modal-buttons">
          <button class="gold" onclick="window.ArdaFirebase.openBanAppealModal('${escapeHtml(uname)}')">📝 Appeal Ban</button>
          <button class="danger" onclick="closeModal()">Close</button>
        </div>
      </div>
    `);
  }
}

async function clearIpBansForUser(username) {
  const low = String(username || "").trim().toLowerCase();
  if (!low) return;
  try {
    const snap = await withTimeout(get(ref(db, "moderation/ipBans")), 2500, null);
    if (!snap || !snap.exists()) return;
    const ipBans = snap.val() || {};
    const removals = [];
    Object.entries(ipBans).forEach(([k, v]) => {
      if (v && v.bannedUser && String(v.bannedUser).trim().toLowerCase() === low) {
        removals.push(remove(ref(db, `moderation/ipBans/${k}`)));
      }
    });
    if (removals.length) await Promise.allSettled(removals);
  } catch (e) {}
}

async function lookupTargetIpForBan(username) {
  const low = String(username || "").trim().toLowerCase();
  // Check online presence first
  try {
    const pSnap = await withTimeout(get(ref(db, "presence")), 2500, null);
    if (pSnap && pSnap.exists()) {
      const hit = Object.values(pSnap.val() || {}).find(
        (p) => p && p.name && String(p.name).trim().toLowerCase() === low && p.ip
      );
      if (hit && hit.ip) return hit.ip;
    }
  } catch (e) {}
  // Fallback: check account record
  try {
    const aSnap = await withTimeout(get(ref(db, `accounts/${sanitizeKey(username)}`)), 2500, null);
    if (aSnap && aSnap.exists()) {
      const rec = aSnap.val()?.record || aSnap.val();
      if (rec && rec.ip) return rec.ip;
    }
  } catch (e) {}
  return null;
}

async function autoBanForCheating(reason, telemetry = {}) {
  const st = bridge()?.getState();
  const uname = st?.currentUser;
  if (!uname) return;
  // Never auto-ban verified Server Admins (so opening DevTools while developing won't lock you out)
  if (await isCurrentUserServerAdmin()) {
    bridge()?.showToast("🛡️ FairPlay Alert (Admin Exempt from Auto-Ban)");
    return;
  }
  await resolveClientIp();
  const safeKey = sanitizeKey(uname);
  const fullReason = `AUTO-BAN (FairPlay Anti-Cheat): ${reason || "Cheating / Automation Detected"}`;

  // 1) Update local moderation DB immediately so ban works even offline
  try {
    const localMod = JSON.parse(localStorage.getItem("ustaModDB") || '{"bans":{},"mutes":{},"ipBans":{},"warns":{},"vips":[],"frozen":[]}');
    localMod.bans = localMod.bans || {};
    localMod.ipBans = localMod.ipBans || {};
    localMod.bans[safeKey] = { name: uname, reason: fullReason, autoBan: true, at: Date.now() };
    if (!isExemptFromIpBan(uname) && clientIpAddr) {
      localMod.ipBans[sanitizeKey(clientIpAddr)] = { ip: clientIpAddr, bannedUser: uname, reason: fullReason, at: Date.now() };
    }
    localStorage.setItem("ustaModDB", JSON.stringify(localMod));
  } catch (e) {}

  // 2) Persist globally to Firebase RTDB `/moderation/bans` + `/moderation/ipBans` (exempting Bora_YILMAZ)
  try {
    const snap = await withTimeout(get(ref(db, "moderation")), 3000, null);
    const mod = (snap && snap.exists() ? snap.val() : null) || { bans: {}, mutes: {}, ipBans: {}, warns: {}, vips: [], frozen: [] };
    mod.bans = mod.bans || {};
    mod.ipBans = mod.ipBans || {};
    mod.bans[safeKey] = { name: uname, uid: currentFbUser?.uid || null, reason: fullReason, autoBan: true, at: Date.now() };
    if (!isExemptFromIpBan(uname) && clientIpAddr) {
      mod.ipBans[sanitizeKey(clientIpAddr)] = { ip: clientIpAddr, bannedUser: uname, reason: fullReason, at: Date.now() };
    }
    await set(ref(db, "moderation"), mod);
    cachedModerationData = mod;
    reportAntiCheatFlag({
      riskScore: telemetry.riskScore || 100,
      trustScore: 0,
      tabSwitches: telemetry.tabSwitches || 0,
      moves: telemetry.moves || 0,
      mode: `AUTO-BANNED: ${reason}`
    });
    logAdminAction("FAIRPLAY_AUTO_BAN", `${uname}${isExemptFromIpBan(uname) ? " (IP-Exempt)" : " + IP-BAN"} — ${reason}`);
    enforceLiveBanIfNeeded(mod);
  } catch (e) {
    enforceLiveBanIfNeeded({ bans: { [safeKey]: { name: uname, reason: fullReason } } });
  }
}

function reportAntiCheatFlag(report) {
  if (!rtdbConnected || !report) return;
  const st = bridge()?.getState();
  push(ref(db, "antiCheatReports"), {
    player: st?.currentUser || "Guest",
    uid: currentFbUser ? currentFbUser.uid : null,
    sessionId: mySessionId,
    riskScore: report.riskScore || 0,
    trustScore: report.trustScore || 0,
    tabSwitches: report.tabSwitches || 0,
    moves: report.moves || 0,
    mode: report.mode || "online",
    ts: Date.now()
  }).catch(() => {});
}

async function openAntiCheatReportsModal() {
  const b = bridge();
  if (!b) return;
  const snap = await withTimeout(get(query(ref(db, "antiCheatReports"), limitToLast(25))), 3500, null);
  const list = snap && snap.exists() ? Object.values(snap.val() || {}).reverse() : [];
  const rows = list.length === 0
    ? `<div style="padding:16px;text-align:center;color:var(--muted)">🛡️ Clean record! No FairPlay anti-cheat alerts.</div>`
    : list.map(r => `
      <div class="lb-row" style="padding:8px 10px">
        <div class="lb-info">
          <div class="lb-name">🚨 ${escapeHtml(r.player)} <span style="color:#f87171;font-size:11px">(Risk ${r.riskScore}% • Trust ${r.trustScore}%)</span></div>
          <div class="lb-sub">${escapeHtml(r.mode)} • Tabs: ${r.tabSwitches} • Moves: ${r.moves} • ${new Date(r.ts || Date.now()).toLocaleString()}</div>
        </div>
        <button class="danger" style="padding:4px 8px;font-size:10px" onclick="window.ArdaFirebase.adminQuickBan('${escapeHtml(r.player)}')">🚫 Ban</button>
      </div>
    `).join("");

  b.openModal(`
    <h2>🛡️ Firebase Anti-Cheat FairPlay Reports (${list.length})</h2>
    <div style="max-height:360px;overflow-y:auto;display:flex;flex-direction:column;gap:6px;margin:10px 0">${rows}</div>
    <div class="modal-buttons">
      <button onclick="window.ArdaFirebase.openFirebaseAdminPortal()">← Admin Portal</button>
      <button class="primary" onclick="closeModal()">Close</button>
    </div>
  `);
}

async function openManageModeratorsModal() {
  const b = bridge();
  if (!b) return;
  const snap = await withTimeout(get(ref(db, "moderators")), 3500, null);
  const mods = snap && snap.exists() ? snap.val() || {} : {};
  const entries = Object.entries(mods);
  const rows = entries.length === 0
    ? `<div style="padding:12px;text-align:center;color:var(--muted);font-size:12px">No moderators appointed yet.</div>`
    : entries.map(([k, m]) => `
      <div class="lb-row" style="padding:7px 10px">
        <div class="lb-info">
          <div class="lb-name">🛡️ ${escapeHtml(m?.name || k)}</div>
          <div class="lb-sub">Added ${new Date(m?.grantedAt || Date.now()).toLocaleDateString()} by ${escapeHtml(m?.by || "Admin")}</div>
        </div>
        <button class="danger" style="padding:4px 8px;font-size:10px" onclick="window.ArdaFirebase.adminRevokeModerator('${escapeHtml(k)}')">Revoke</button>
      </div>
    `).join("");

  b.openModal(`
    <h2>👮 Manage Server Moderators</h2>
    <p style="font-size:12px;color:var(--muted);margin-bottom:10px">
      Moderators can warn, mute, kick, ban, and review Anti-Cheat FairPlay reports without full Admin privileges.
    </p>
    <div style="display:flex;gap:6px;margin-bottom:10px">
      <input type="text" id="newModUsernameInput" placeholder="Username to appoint as Moderator..." style="margin:0">
      <button class="primary" style="flex-shrink:0" onclick="window.ArdaFirebase.adminGrantModerator()">+ Appoint</button>
    </div>
    <div style="max-height:240px;overflow-y:auto;display:flex;flex-direction:column;gap:5px">${rows}</div>
    <div class="modal-buttons">
      <button onclick="window.ArdaFirebase.openFirebaseAdminPortal()">← Admin Portal</button>
      <button class="primary" onclick="closeModal()">Done</button>
    </div>
  `);
}

async function adminGrantModerator() {
  const inp = document.getElementById("newModUsernameInput");
  const name = inp ? inp.value.trim() : "";
  if (!name) return;
  const key = sanitizeKey(name);
  await set(ref(db, `moderators/${key}`), {
    name,
    by: bridge()?.getState()?.currentUser || "Admin",
    grantedAt: Date.now()
  }).catch(() => {});
  logAdminAction("GRANT_MOD", name);
  bridge()?.showToast(`👮 Appointed ${name} as Server Moderator!`);
  openManageModeratorsModal();
}

async function adminRevokeModerator(modKey) {
  if (!modKey) return;
  await remove(ref(db, `moderators/${modKey}`)).catch(() => {});
  logAdminAction("REVOKE_MOD", modKey);
  bridge()?.showToast(`✓ Revoked Moderator role from ${modKey}.`);
  openManageModeratorsModal();
}

async function checkIsModeratorOrAdmin() {
  if (await isCurrentUserServerAdmin()) return "admin";
  const st = bridge()?.getState();
  const uname = st?.currentUser;
  if (!uname) return null;
  const key = sanitizeKey(uname);
  try {
    const snap = await withTimeout(get(ref(db, `moderators/${key}`)), 3000, null);
    if (snap && snap.exists() && snap.val()) return "mod";
  } catch (e) {}
  return null;
}

async function openModeratorPortal() {
  const b = bridge();
  if (!b) return;
  const role = await checkIsModeratorOrAdmin();
  if (!role) {
    b.showToast("🔒 Moderator or Admin role required! (Admins can appoint moderators in * * Admin Portal)");
    return;
  }

  const [presSnap, acSnap] = await Promise.all([
    withTimeout(get(ref(db, "presence")), 3500, null),
    withTimeout(get(query(ref(db, "antiCheatReports"), limitToLast(15))), 3500, null)
  ]);

  const presenceList = presSnap && presSnap.exists() ? Object.values(presSnap.val() || {}) : [];
  const acList = acSnap && acSnap.exists() ? Object.values(acSnap.val() || {}).reverse() : [];

  const onlineHtml = presenceList.length === 0
    ? `<div style="font-size:12px;color:var(--muted)">No online players.</div>`
    : presenceList.slice(0, 20).map(p => `
      <div class="lb-row" style="padding:7px 10px">
        <div class="lb-info">
          <div class="lb-name">🟢 ${escapeHtml(p.name || "Guest")} (${p.elo || 1200})</div>
        </div>
        <div style="display:flex;gap:4px">
          <button style="padding:4px 7px;font-size:10px" title="Warn Player" onclick="window.ArdaFirebase.modWarnSession('${escapeHtml(p.sessionId || "")}','${escapeHtml(p.name || "")}')">⚠️</button>
          <button style="padding:4px 7px;font-size:10px" title="Mute" onclick="window.ArdaFirebase.adminQuickMute('${escapeHtml(p.name || "")}')">🔇</button>
          <button style="padding:4px 7px;font-size:10px" title="Unmute / Clear Chat Ban" onclick="window.ArdaFirebase.adminUnmuteUser('${escapeHtml(p.name || "")}')">🔊</button>
          <button style="padding:4px 7px;font-size:10px" title="Kick" onclick="window.ArdaFirebase.adminKickSession('${escapeHtml(p.sessionId || "")}','${escapeHtml(p.name || "")}')">👢</button>
          <button class="danger" style="padding:4px 7px;font-size:10px" onclick="window.ArdaFirebase.adminQuickBan('${escapeHtml(p.name || "")}')">🚫</button>
        </div>
      </div>
    `).join("");

  const acHtml = acList.length === 0
    ? `<div style="font-size:12px;color:var(--muted)">🛡️ No active FairPlay alerts.</div>`
    : acList.map(r => `
      <div class="lb-row" style="padding:6px 10px">
        <div class="lb-info">
          <div class="lb-name">🚨 ${escapeHtml(r.player)} <span style="color:#f87171;font-size:11px">(Risk ${r.riskScore}%)</span></div>
          <div class="lb-sub">${escapeHtml(r.reason || r.mode)} • Tabs: ${r.tabSwitches || 0}</div>
        </div>
        <button class="danger" style="padding:4px 7px;font-size:10px" onclick="window.ArdaFirebase.adminQuickBan('${escapeHtml(r.player)}')">🚫 Ban</button>
      </div>
    `).join("");

  b.openModal(`
    <div style="text-align:left;max-height:78vh;overflow-y:auto">
      <h2>👮 MasterChess Moderator Portal</h2>
      <p style="font-size:12px;color:var(--muted);margin-bottom:10px">
        Role: <b style="color:#34d399">${role === "admin" ? "👑 SERVER ADMIN" : "🛡️ MODERATOR"}</b> • Live FairPlay & Chat Moderation
      </p>
      <div class="admin-section" style="margin-bottom:10px">
        <h4>🟢 Online Players (${presenceList.length}) — Warn / Mute / Kick / Ban</h4>
        <div style="max-height:170px;overflow-y:auto;display:flex;flex-direction:column;gap:5px">${onlineHtml}</div>
      </div>
      <div class="admin-section" style="margin-bottom:10px">
        <h4>🚨 Recent FairPlay Anti-Cheat Alerts (${acList.length})</h4>
        <div style="max-height:170px;overflow-y:auto;display:flex;flex-direction:column;gap:5px">${acHtml}</div>
      </div>
      <div class="modal-buttons">
        <button onclick="window.ArdaFirebase.openBanAppealsAdminModal()">📨 Ban Appeals</button>
        <button onclick="window.ArdaFirebase.openFideApprovalsModal()">🏅 FIDE Requests</button>
        ${role === "admin" ? `<button class="gold" onclick="window.ArdaFirebase.openFirebaseAdminPortal()">🔥 Full Admin Portal</button>` : ""}
        <button class="primary" onclick="closeModal()">Close</button>
      </div>
    </div>
  `);
}

async function modWarnSession(sessionId, playerName) {
  const msg = prompt(`Enter official warning for ${playerName}:`, "Please follow MasterChess FairPlay & chat rules.");
  if (!msg) return;
  await set(ref(db, `adminCommands/${sessionId}`), {
    action: "warn",
    message: msg,
    by: bridge()?.getState()?.currentUser || "Moderator",
    ts: Date.now()
  }).catch(() => {});
  logAdminAction("WARN", `${playerName}: ${msg}`);
  bridge()?.showToast(`⚠️ Warning sent to ${playerName}!`);
}

async function openBanAppealModal(prefillUsername = "") {
  const b = bridge();
  if (!b) return;
  const initUser = prefillUsername || document.getElementById("loginUser")?.value.trim() || "";
  let existingAppeal = null;
  if (initUser) {
    try {
      const snap = await withTimeout(get(ref(db, `banAppeals/${sanitizeKey(initUser)}`)), 2500, null);
      if (snap && snap.exists()) existingAppeal = snap.val();
    } catch (e) {}
  }

  // Block submitting another appeal if one is already pending or denied!
  if (existingAppeal && (existingAppeal.status === "pending" || existingAppeal.status === "denied")) {
    const isDenied = existingAppeal.status === "denied";
    const col = isDenied ? "#f87171" : "#fbbf24";
    b.openModal(`
      <h2>${isDenied ? "❌ Ban Appeal Denied" : "⏳ Ban Appeal Pending Review"}</h2>
      <div style="padding:14px;border-radius:12px;background:rgba(15,20,38,0.68);border:1.5px solid ${col};margin:12px 0;text-align:left;font-size:13px">
        <div><b>Account:</b> ${escapeHtml(existingAppeal.username || initUser)}</div>
        <div style="margin-top:4px"><b>Status:</b> <span style="color:${col};font-weight:900">${isDenied ? "DECLINED (FINAL)" : "PENDING STAFF REVIEW"}</span></div>
        ${existingAppeal.staffNote ? `<div style="margin-top:6px;color:#fca5a5"><b>Staff Note:</b> ${escapeHtml(existingAppeal.staffNote)}</div>` : ""}
        <div style="margin-top:8px;font-size:12px;color:var(--muted)">
          ${isDenied
            ? "Your ban appeal was declined. You cannot submit another appeal for this ban."
            : "You have already submitted a ban appeal. You cannot send another appeal while this one is pending."}
        </div>
      </div>
      <div class="modal-buttons">
        <button class="primary" onclick="closeModal()">Close</button>
      </div>
    `);
    return;
  }

  b.openModal(`
    <h2>📝 Submit / Check Ban Appeal</h2>
    <p style="font-size:12px;color:var(--muted);margin-bottom:10px">
      Think your ban or FairPlay Auto-Ban was a mistake? You may submit <b>one appeal</b> for staff review:
    </p>
    <div style="text-align:left">
      <label style="font-size:11px;color:var(--muted)">Banned Username:</label>
      <input type="text" id="appealUserInput" value="${escapeHtml(initUser)}" placeholder="Your username..." style="margin:4px 0 8px">
      <label style="font-size:11px;color:var(--muted)">Why should your ban be lifted?</label>
      <textarea id="appealReasonInput" rows="4" placeholder="Explain clearly what happened..." style="width:100%;background:rgba(10,14,28,0.65);color:#f8fafc;border:1px solid rgba(255,255,255,0.22);border-radius:10px;padding:10px;font-size:13px;margin-top:4px"></textarea>
    </div>
    <div class="modal-buttons">
      <button onclick="closeModal()">Cancel</button>
      <button class="gold" onclick="window.ArdaFirebase.submitBanAppeal()">📨 Submit Appeal</button>
    </div>
  `);
}

async function submitBanAppeal() {
  const b = bridge();
  const uname = document.getElementById("appealUserInput")?.value.trim() || "";
  const explanation = document.getElementById("appealReasonInput")?.value.trim() || "";
  if (!uname || explanation.length < 6) {
    b?.showToast("❌ Please enter your username and a brief explanation (min 6 chars).");
    return;
  }
  const safeKey = sanitizeKey(uname);

  // Server-side guard: block duplicate appeal if already pending or denied
  try {
    const existingSnap = await withTimeout(get(ref(db, `banAppeals/${safeKey}`)), 2500, null);
    if (existingSnap && existingSnap.exists()) {
      const cur = existingSnap.val();
      if (cur && (cur.status === "pending" || cur.status === "denied")) {
        b?.showToast(
          cur.status === "denied"
            ? "❌ Your previous appeal was declined. You cannot submit another appeal."
            : "⏳ You already have a pending appeal under review!"
        );
        openBanAppealModal(uname);
        return;
      }
    }
  } catch (e) {}

  await set(ref(db, `banAppeals/${safeKey}`), {
    username: uname,
    safeKey,
    explanation: explanation.slice(0, 500),
    status: "pending",
    staffNote: "",
    submittedAt: Date.now()
  }).catch(() => {});
  b?.showToast("📨 Ban appeal submitted! You cannot send another while it is under review.");
  b?.closeModal();
}

async function openBanAppealsAdminModal() {
  const b = bridge();
  if (!b) return;
  const snap = await withTimeout(get(ref(db, "banAppeals")), 3500, null);
  const all = snap && snap.exists() ? Object.values(snap.val() || {}) : [];
  all.sort((a, c) => (c.submittedAt || 0) - (a.submittedAt || 0));

  const rows = all.length === 0
    ? `<div style="padding:18px;text-align:center;color:var(--muted)">No ban appeals submitted yet.</div>`
    : all.map((ap) => {
        const col = ap.status === "approved" ? "#34d399" : ap.status === "denied" ? "#f87171" : "#fbbf24";
        return `
          <div style="padding:10px 12px;border-radius:10px;background:rgba(15,20,38,0.6);border:1px solid rgba(255,255,255,0.14);margin-bottom:8px;text-align:left">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
              <b style="color:#fff">👤 ${escapeHtml(ap.username)}</b>
              <span style="font-size:11px;font-weight:800;color:${col}">${escapeHtml(String(ap.status || "pending").toUpperCase())}</span>
            </div>
            <div style="font-size:12px;color:#cbd5e1;margin:6px 0;line-height:1.45">${escapeHtml(ap.explanation)}</div>
            <div style="font-size:10.5px;color:var(--muted);margin-bottom:8px">${new Date(ap.submittedAt || Date.now()).toLocaleString()}</div>
            <div style="display:flex;gap:6px">
              <button class="primary" style="flex:1;padding:5px;font-size:11px" onclick="window.ArdaFirebase.resolveBanAppeal('${escapeHtml(ap.safeKey)}','${escapeHtml(ap.username)}',true)">✅ Approve & Unban</button>
              <button class="danger" style="flex:1;padding:5px;font-size:11px" onclick="window.ArdaFirebase.resolveBanAppeal('${escapeHtml(ap.safeKey)}','${escapeHtml(ap.username)}',false)">❌ Deny</button>
            </div>
          </div>
        `;
      }).join("");

  b.openModal(`
    <h2>📨 Ban Appeals Queue (${all.length})</h2>
    <div style="max-height:400px;overflow-y:auto;margin:10px 0">${rows}</div>
    <div class="modal-buttons">
      <button onclick="window.ArdaFirebase.openModeratorPortal()">← Back</button>
      <button class="primary" onclick="closeModal()">Close</button>
    </div>
  `);
}

async function checkPermanentDeclinedLockout(modData) {
  await resolveClientIp();
  const st = bridge()?.getState();
  const uname = st?.currentUser || localStorage.getItem("ustaCurrentUser") || "";
  if (isExemptFromIpBan(uname)) return;

  const hardIps = (modData && modData.hardLockIps) || {};
  const ipKey = clientIpAddr ? sanitizeKey(clientIpAddr) : "";
  const lockRec = ipKey && hardIps[ipKey] ? hardIps[ipKey] : null;
  let existingOverlay = document.getElementById("mcPermanentLockScreen");

  if (lockRec) {
    if (!existingOverlay) {
      existingOverlay = document.createElement("div");
      existingOverlay.id = "mcPermanentLockScreen";
      existingOverlay.className = "mc-hard-lock-screen";
      existingOverlay.innerHTML = `
        <div class="mc-hard-lock-card">
          <div style="font-size:56px;margin-bottom:10px">🔒</div>
          <h1 style="color:#f87171;margin-bottom:8px">ACCESS PERMANENTLY REVOKED</h1>
          <p style="font-size:14px;color:#e2e8f0;margin-bottom:12px">
            Your ban appeal for <b>${escapeHtml(lockRec.bannedUser || "this account")}</b> was <b>DECLINED</b>.
          </p>
          <div style="padding:12px;border-radius:10px;background:rgba(239,68,68,0.16);border:1px solid rgba(239,68,68,0.45);font-size:12.5px;color:#fca5a5">
            <b>Staff Decision:</b> ${escapeHtml(lockRec.reason || "Appeal declined — permanent access block.")}
          </div>
          <p style="font-size:11.5px;color:var(--muted);margin-top:14px">
            Login, registration, gameplay, and developer tools are permanently disabled on this device.
          </p>
        </div>
      `;
      document.body.appendChild(existingOverlay);
      // Block F12, DevTools shortcuts, view-source, and context menu while hard-locked
      window._mcHardLocked = true;
      document.addEventListener("contextmenu", (e) => { if (window._mcHardLocked) e.preventDefault(); }, true);
      document.addEventListener("keydown", (e) => {
        if (!window._mcHardLocked) return;
        if (e.key === "F12" || (e.ctrlKey && e.shiftKey && ["I", "J", "C", "i", "j", "c"].includes(e.key)) || (e.ctrlKey && (e.key === "u" || e.key === "U"))) {
          e.preventDefault();
          e.stopPropagation();
        }
      }, true);
    }
  } else if (existingOverlay) {
    window._mcHardLocked = false;
    existingOverlay.remove();
  }
}

async function resolveBanAppeal(safeKey, username, approve) {
  if (approve) {
    await Promise.allSettled([
      remove(ref(db, `banAppeals/${safeKey}`)),
      remove(ref(db, `moderation/bans/${safeKey}`)),
      remove(ref(db, `moderation/bans/${username}`)),
      clearIpBansForUser(username)
    ]);
    banModalShownFor = null;
    logAdminAction("APPROVE_APPEAL_UNBAN", `${username} (appeal deleted & IP unbanned)`);
    bridge()?.showToast(`✅ Approved & deleted appeal — ${username} is unbanned!`);
  } else {
    const note = prompt(`Optional denial reason for ${username}:`, "FairPlay violation confirmed.") || "Appeal denied.";
    await update(ref(db, `banAppeals/${safeKey}`), {
      status: "denied",
      hardLocked: true,
      staffNote: note,
      resolvedBy: bridge()?.getState()?.currentUser || "Staff",
      resolvedAt: Date.now()
    }).catch(() => {});

    // Apply full-site hard lockout to the user's IP (unless Bora_YILMAZ)
    if (!isExemptFromIpBan(username)) {
      const targetIp = await lookupTargetIpForBan(username);
      if (targetIp) {
        await set(ref(db, `moderation/hardLockIps/${sanitizeKey(targetIp)}`), {
          ip: targetIp,
          bannedUser: username,
          reason: note,
          at: Date.now()
        }).catch(() => {});
      }
    }
    logAdminAction("DENY_APPEAL_HARDLOCK", `${username}: ${note}`);
    bridge()?.showToast(`❌ Denied appeal for ${username} — full site access locked.`);
  }
  openBanAppealsAdminModal();
}

// Server-Side Global Chat Lounge (`/globalChat`)
let globalChatUnsub = null;
async function openGlobalChatLounge() {
  const b = bridge();
  if (!b) return;
  if (globalChatUnsub) { try { globalChatUnsub(); } catch (e) {} globalChatUnsub = null; }

  b.openModal(`
    <h2>💬 MasterChess Global Lounge</h2>
    <p style="font-size:12px;color:var(--muted);margin-bottom:8px">Live server-side chat across all online players (moderated by Staff):</p>
    <div id="globalLoungeFeed" style="height:260px;overflow-y:auto;background:rgba(10,14,28,0.65);border:1px solid rgba(255,255,255,0.16);border-radius:12px;padding:10px;text-align:left;margin-bottom:10px;display:flex;flex-direction:column;gap:6px">
      <div style="font-size:12px;color:var(--muted)">Loading live messages...</div>
    </div>
    <div style="display:flex;gap:6px">
      <input type="text" id="globalLoungeInput" placeholder="Say hello to MasterChess players..." maxlength="180" style="margin:0" onkeydown="if(event.key==='Enter')window.ArdaFirebase.sendGlobalChatMsg()">
      <button class="primary" style="flex-shrink:0" onclick="window.ArdaFirebase.sendGlobalChatMsg()">Send</button>
    </div>
    <div class="modal-buttons"><button onclick="closeModal()">Close</button></div>
  `);

  globalChatUnsub = onValue(query(ref(db, "globalChat"), limitToLast(40)), (snap) => {
    const feed = document.getElementById("globalLoungeFeed");
    if (!feed) { if (globalChatUnsub) { globalChatUnsub(); globalChatUnsub = null; } return; }
    const entries = snap.exists() ? Object.entries(snap.val() || {}) : [];
    if (!entries.length) {
      feed.innerHTML = `<div style="font-size:12px;color:var(--muted)">No messages yet — say hi!</div>`;
      return;
    }
    const meName = String(bridge()?.getState?.()?.currentUser || "").trim().toLowerCase();
    const isStaff = meName === "boralances" || meName === "bora_yilmaz" || isCurrentUserVerifiedAdmin;
    feed.innerHTML = entries.map(([msgId, m]) => {
      const tBadge = m.title
        ? `<span class="chess-title-badge" style="font-size:9.5px;padding:1px 5px;margin-right:4px">${escapeHtml(m.title)}</span>`
        : "";
      const canDel = isStaff || (meName && String(m.sender || "").trim().toLowerCase() === meName);
      const delBtn = canDel
        ? `<button type="button" title="Delete Message" onclick="deleteGlobalChatMsg('${escapeHtml(msgId)}')" style="padding:1px 5px;font-size:10px;margin-left:auto;background:rgba(239,68,68,0.18);border:1px solid rgba(239,68,68,0.4);color:#fca5a5;border-radius:6px;flex-shrink:0">🗑️</button>`
        : "";
      return `
      <div style="font-size:12.5px;line-height:1.4;display:flex;align-items:flex-start;gap:6px">
        <div style="flex:1;min-width:0;word-break:break-word">
          ${tBadge}<b style="color:var(--gold)">${escapeHtml(m.sender || "Player")}</b>
          <span style="font-size:10px;color:var(--muted);margin-left:4px">(${m.elo || 1200})</span>:
          <span style="color:#f1f5f9">${escapeHtml(m.text || "")}</span>
        </div>
        ${delBtn}
      </div>
    `;
    }).join("");
    feed.scrollTop = feed.scrollHeight;
  });
}

window.deleteGlobalChatMsg = async function (msgId) {
  if (!msgId) return;
  await remove(ref(db, `globalChat/${msgId}`)).catch(() => {});
  bridge()?.showToast?.("🗑️ Message deleted");
};

async function sendGlobalChatMsg() {
  const inp = document.getElementById("globalLoungeInput");
  const text = inp ? inp.value.trim() : "";
  if (!text) return;
  const st = bridge()?.getState();
  const uname = st?.currentUser || "Guest";
  if (cachedModerationData?.mutes && (cachedModerationData.mutes[sanitizeKey(uname)] || cachedModerationData.mutes[uname])) {
    bridge()?.showToast("🔇 You are muted from Global Chat.");
    return;
  }
  if (typeof window.checkAndEnforceChatMod === "function") {
    const allowed = await window.checkAndEnforceChatMod(text, uname, "Global Chat");
    if (!allowed) return;
  }
  let myTitle = st?.playerProfile?.fideTitle || "";
  if (!myTitle) {
    try {
      const sf = JSON.parse(localStorage.getItem("mcVerifiedFide_v1") || "null");
      if (sf && sf.verified && sf.title) myTitle = sf.title;
    } catch (e) {}
  }
  inp.value = "";
  await push(ref(db, "globalChat"), {
    sender: uname,
    title: myTitle || "",
    elo: st?.playerProfile?.elo || 1200,
    text: text.slice(0, 180),
    ts: Date.now()
  }).catch(() => {});
}

window.openBanAppealShortcut = function () {
  openBanAppealModal();
};

async function adminDeduplicateLeaderboard() {
  const snap = await withTimeout(get(ref(db, "leaderboard")), 4000, null);
  if (!snap || !snap.exists()) {
    bridge()?.showToast("Leaderboard is already clean.");
    return;
  }
  const all = snap.val() || {};
  const bestByName = new Map();
  const toDelete = [];

  Object.entries(all).forEach(([key, rec]) => {
    if (!rec || !rec.name) {
      toDelete.push(key);
      return;
    }
    const norm = String(rec.name).trim().toLowerCase();
    const score = (rec.isGoogle ? 1e13 : 0) + (rec.updatedAt || 0) + (rec.elo || 1200) * 1000;
    const prev = bestByName.get(norm);
    if (!prev) {
      bestByName.set(norm, { key, score });
    } else if (score > prev.score) {
      toDelete.push(prev.key);
      bestByName.set(norm, { key, score });
    } else {
      toDelete.push(key);
    }
  });

  await Promise.allSettled(toDelete.map((k) => remove(ref(db, `leaderboard/${k}`))));
  logAdminAction("DEDUP_LEADERBOARD", `Removed ${toDelete.length} duplicates`);
  bridge()?.showToast(`✨ Cleaned ${toDelete.length} duplicate leaderboard entries!`);
  openFirebaseAdminPortal();
}

async function adminChangeServerPassphrase() {
  const nextPass = prompt("Enter new Server Admin Passphrase (min 6 chars):");
  if (!nextPass || nextPass.length < 6) {
    bridge()?.showToast("❌ Passphrase must be at least 6 characters.");
    return;
  }
  const nextHash = await sha256Hex(nextPass);
  await set(ref(db, "adminConfig/passHash"), nextHash).catch(() => {});
  logAdminAction("CHANGE_ADMIN_PASS", "Updated server SHA-256 passHash");
  bridge()?.showToast("🔑 Server Admin Passphrase updated in Firebase RTDB!");
}

async function adminSendBroadcast() {
  const inp = document.getElementById("fbAdminBroadcastInput");
  if (!inp || !inp.value.trim()) return;
  const msg = inp.value.trim().slice(0, 180);
  inp.value = "";
  await set(ref(db, "adminBroadcast"), { message: msg, ts: Date.now() }).catch(() => {});
  logAdminAction("BROADCAST", msg);
  bridge()?.showToast("✓ Global broadcast sent to all players!");
}

async function adminQuickBan(username) {
  if (!username) return;
  const safeKey = sanitizeKey(username);
  const snap = await withTimeout(get(ref(db, "moderation")), 3000, null);
  const mod = (snap && snap.exists() ? snap.val() : null) || { bans: {}, mutes: {}, ipBans: {}, warns: {}, vips: [], frozen: [] };
  mod.bans = mod.bans || {};
  mod.ipBans = mod.ipBans || {};
  mod.bans[safeKey] = { name: username, reason: "Banned by Firebase Admin Portal", at: Date.now() };
  // Apply IP-Ban unless target is Bora_YILMAZ
  if (!isExemptFromIpBan(username)) {
    const targetIp = await lookupTargetIpForBan(username);
    if (targetIp) {
      mod.ipBans[sanitizeKey(targetIp)] = {
        ip: targetIp,
        bannedUser: username,
        reason: "IP-Banned by Firebase Admin Portal",
        at: Date.now()
      };
    }
  }
  await set(ref(db, "moderation"), mod).catch(() => {});
  cachedModerationData = mod;
  bridge()?.applyModerationDB(mod);
  logAdminAction("BAN", `${username}${isExemptFromIpBan(username) ? " (IP-Exempt)" : " + IP-BAN"}`);
  bridge()?.showToast(`🚫 Globally banned ${username}${isExemptFromIpBan(username) ? "" : " (+ IP-Ban)"}`);
  openFirebaseAdminPortal();
}

async function adminQuickMute(username) {
  if (!username) return;
  const safeKey = sanitizeKey(username);
  const snap = await withTimeout(get(ref(db, "moderation")), 3000, null);
  const mod = (snap && snap.exists() ? snap.val() : null) || { bans: {}, mutes: {}, warns: {}, vips: [], frozen: [] };
  mod.mutes = mod.mutes || {};
  mod.mutes[safeKey] = { name: username, at: Date.now() };
  await set(ref(db, "moderation"), mod).catch(() => {});
  bridge()?.applyModerationDB(mod);
  logAdminAction("MUTE", username);
  bridge()?.showToast(`🔇 Globally muted ${username}`);
}

async function adminUnmuteUser(username) {
  if (!username) return;
  const safeKey = sanitizeKey(username);
  const lowerKey = sanitizeKey(String(username).toLowerCase());
  await Promise.allSettled([
    remove(ref(db, `moderation/mutes/${safeKey}`)),
    remove(ref(db, `moderation/mutes/${lowerKey}`)),
    remove(ref(db, `moderation/chatBans/${safeKey}`)),
    remove(ref(db, `moderation/chatBans/${lowerKey}`))
  ]);
  try {
    localStorage.removeItem("mcChatBanUntil_" + lowerKey);
    localStorage.removeItem("mcChatBanReason_" + lowerKey);
  } catch (e) {}
  logAdminAction("UNMUTE", username);
  bridge()?.showToast(`🔊 Unmuted ${username} (cleared mute & 30-min chat ban)!`);
}

async function adminUnbanUser(username) {
  if (!username) return;
  const safeKey = sanitizeKey(username);
  await Promise.allSettled([
    remove(ref(db, `moderation/bans/${safeKey}`)),
    safeKey !== username ? remove(ref(db, `moderation/bans/${username}`)) : Promise.resolve(),
    clearIpBansForUser(username)
  ]);
  banModalShownFor = null;
  logAdminAction("UNBAN", `${username} (+ IP unbanned)`);
  bridge()?.showToast(`✓ Unbanned ${username} & cleared IP ban`);
  openFirebaseAdminPortal();
}

async function adminClearRoomsAndQueues() {
  await Promise.allSettled([
    remove(ref(db, "rooms50")),
    remove(ref(db, "matchmaking")),
    remove(ref(db, "privateRooms"))
  ]);
  logAdminAction("CLEAR_ROOMS_QUEUES", "Cleared rooms50, matchmaking, privateRooms");
  bridge()?.showToast("🧹 Cleared all rooms and matchmaking queues!");
  openFirebaseAdminPortal();
}

// Hook existing openAdminPanel to add a prominent Firebase Live Admin Portal button
if (typeof window.openAdminPanel === "function") {
  const origOpenAdmin = window.openAdminPanel;
  window.openAdminPanel = function () {
    origOpenAdmin();
    setTimeout(() => {
      const badge = document.querySelector("#modalContent .admin-badge");
      if (badge && !document.getElementById("fbAdminPortalLaunchBtn")) {
        const btn = document.createElement("button");
        btn.id = "fbAdminPortalLaunchBtn";
        btn.className = "gold";
        btn.style.cssText = "width:100%;margin:8px 0 10px;font-size:13px";
        btn.textContent = "🔥 Open Firebase Live Admin Portal (Online Players, Broadcast, Global Bans)";
        btn.onclick = () => openFirebaseAdminPortal();
        badge.insertAdjacentElement("afterend", btn);
      }
    }, 30);
  };
}

// ============================================================================
// 9. EXPOSE PUBLIC API ON `window.ArdaFirebase` & BOOTSTRAP
// ============================================================================
window.ArdaFirebase = {
  app,
  auth,
  db,
  isReady: () => true,
  isConnected: () => rtdbConnected && !rtdbPermissionError,
  getUid: () => (currentFbUser ? currentFbUser.uid : null),
  signInWithGoogle,
  confirmGoogleUsername,
  loginWithCredentials,
  registerWithCredentials,
  logout,
  scheduleCloudSync,
  syncCurrentUserToCloud,
  onLocalUserLoggedIn: () => {
    refreshMyPresence();
    scheduleCloudSync();
    const b = bridge();
    const u = b && b.getCurrentUser ? b.getCurrentUser() : "";
    if (u) claimWelcomeProGrant(u).catch(() => {});
  },
  promptChangeHandle,
  confirmChangeHandle,
  openLeaderboardModal,
  openFirebaseAdminPortal,
  adminSendBroadcast,
  adminToggleMaintenance,
  adminKickSession,
  adminSetCloudElo,
  adminDeduplicateLeaderboard,
  reportAntiCheatFlag,
  autoBanForCheating,
  openAntiCheatReportsModal,
  openManageModeratorsModal,
  adminGrantModerator,
  adminRevokeModerator,
  openBanAppealModal,
  submitBanAppeal,
  openBanAppealsAdminModal,
  resolveBanAppeal,
  submitFideRequest,
  checkApprovedFide,
  openFideApprovalsModal,
  resolveFideRequest,
  openGlobalChatLounge,
  sendGlobalChatMsg,
  openModeratorPortal,
  modWarnSession,
  adminChangeServerPassphrase,
  adminQuickBan,
  adminQuickMute,
  adminUnmuteUser,
  adminUnbanUser,
  adminClearRoomsAndQueues,
  votePoll,
  syncModerationDB,
  hasActiveMatch: () => !!activeMatchId,
  sendMatchPacket,
  recordMatchEnd,
  leaveActiveMatchAndQueues,
  findQuickMatch,
  cancelQuickMatch,
  enterRoom50,
  refreshRooms50,
  hostPrivateRoom,
  joinPrivateRoom,
  createTournament,
  joinTournament,
  reportTourneyMatchResult,
  leaveTournament
};

initRealtimeListeners();

window.addEventListener("beforeunload", () => {
  try {
    if (activeMatchId && matchPresenceRef) {
      set(matchPresenceRef, { online: false, sessionId: mySessionId, leftAt: Date.now() }).catch(() => {});
    }
    remove(ref(db, `presence/${mySessionId}`)).catch(() => {});
  } catch (e) {}
});


// ============================================================================
// CLOUD FRIENDS & DIRECT VARIANT CHALLENGE SYSTEM (`/friends`, `/friendRequests`, `/friendChallenges`)
// ============================================================================
const ONLINE_VARIANT_OPTIONS = [
  { id: "standard",   label: "♟️ Standard Chess" },
  { id: "antichess",  label: "🔄 Antichess (Mandatory Captures)" },
  { id: "crazyhouse", label: "🌀 Crazyhouse (Piece Drops)" },
  { id: "babychess",  label: "🤝 4-Player Team BabyChess (Bughouse)" },
  { id: "atomic",     label: "💣 Atomic Explosion Chess" },
  { id: "koth",       label: "🏔️ King of the Hill" },
  { id: "threecheck", label: "⚡ Three-Check Chess" },
  { id: "fogofwar",   label: "🌫️ Fog of War" },
  { id: "chess960",   label: "🎲 Chess960 (Fischer Random)" },
  { id: "horde",      label: "🛡️ Horde Chess (35 Pawns)" }
];

let friendsWatchKey = null;
let friendsReqUnsub = null;
let friendsChalUnsub = null;
let pendingReqCount = 0;
let pendingChalCount = 0;
const seenChallengeIds = new Set();

function getFriendsCurrentUser() {
  const b = bridge();
  const st = b?.getState?.();
  if (st && st.currentUser) {
    if (typeof st.currentUser === "string") {
      return { username: st.currentUser, elo: b?.getNetworkProfile?.()?.elo || 1200 };
    }
    if (st.currentUser.username) return st.currentUser;
  }
  const prof = b?.getNetworkProfile?.();
  if (prof && prof.name && prof.name !== "Player") {
    return { username: prof.name, elo: prof.elo || 1200 };
  }
  const barName = document.getElementById("userBarName")?.textContent?.trim();
  if (barName && barName !== "Player") {
    return { username: barName, elo: 1200 };
  }
  return null;
}

function getMyFriendKey() {
  const u = getFriendsCurrentUser();
  if (!u || !u.username) return null;
  return sanitizeKey(u.username.toLowerCase());
}

function updateFriendsBadge() {
  const el = document.getElementById("friendsNotifBadge");
  if (!el) return;
  const total = pendingReqCount + pendingChalCount;
  if (total > 0) {
    el.style.display = "inline-flex";
    el.textContent = String(total);
  } else {
    el.style.display = "none";
  }
}

function startFriendsRealtimeWatch() {
  const myKey = getMyFriendKey();
  if (!myKey || myKey === friendsWatchKey) return;
  friendsWatchKey = myKey;
  if (friendsReqUnsub) { try { friendsReqUnsub(); } catch (e) {} }
  if (friendsChalUnsub) { try { friendsChalUnsub(); } catch (e) {} }

  friendsReqUnsub = onValue(ref(db, `friendRequests/${myKey}`), (snap) => {
    const val = snap.val() || {};
    pendingReqCount = Object.keys(val).length;
    updateFriendsBadge();
  });

  friendsChalUnsub = onValue(ref(db, `friendChallenges/${myKey}`), (snap) => {
    const val = snap.val() || {};
    const entries = Object.entries(val).filter(([, c]) => c && c.status === "pending" && (Date.now() - (c.sentAt || 0) < 1000 * 60 * 5));
    pendingChalCount = entries.length;
    updateFriendsBadge();

    for (const [cid, c] of entries) {
      if (!seenChallengeIds.has(cid)) {
        seenChallengeIds.add(cid);
        const vObj = ONLINE_VARIANT_OPTIONS.find((v) => v.id === c.variant) || ONLINE_VARIANT_OPTIONS[0];
        if (typeof window.showToast === "function") {
          window.showToast(`⚔️ ${c.fromName} challenged you to ${vObj.label}! Open 👥 Friends to accept!`, 5000);
        }
      }
    }
  });
}

setInterval(startFriendsRealtimeWatch, 3000);

window.openFriendsModal = async function () {
  const b = bridge();
  const u = getFriendsCurrentUser();
  if (!u || !u.username) {
    b?.showToast?.("Sign in to use the Friends system!");
    return;
  }
  startFriendsRealtimeWatch();
  const myKey = getMyFriendKey();

  const [friendsSnap, reqSnap, chalSnap, presSnap] = await Promise.all([
    get(ref(db, `friends/${myKey}`)).catch(() => null),
    get(ref(db, `friendRequests/${myKey}`)).catch(() => null),
    get(ref(db, `friendChallenges/${myKey}`)).catch(() => null),
    get(ref(db, "presence")).catch(() => null)
  ]);

  const friendsObj = friendsSnap?.val() || {};
  const reqObj = reqSnap?.val() || {};
  const chalObj = chalSnap?.val() || {};
  const presObj = presSnap?.val() || {};

  const onlineNames = new Set(
    Object.values(presObj)
      .filter((p) => p && p.name)
      .map((p) => String(p.name).toLowerCase())
  );

  const activeChals = Object.entries(chalObj).filter(([, c]) => c && c.status === "pending" && (Date.now() - (c.sentAt || 0) < 1000 * 60 * 5));
  const chalHtml = activeChals.length
    ? `<div style="margin-bottom:12px;padding:10px;border-radius:10px;background:rgba(245,158,11,0.14);border:1px solid rgba(245,158,11,0.45)">
         <div style="font-size:12px;font-weight:800;color:#fbbf24;margin-bottom:6px">⚔️ Incoming Variant Challenges (${activeChals.length})</div>
         ${activeChals.map(([cid, c]) => {
           const vObj = ONLINE_VARIANT_OPTIONS.find((v) => v.id === c.variant) || ONLINE_VARIANT_OPTIONS[0];
           return `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;border-top:1px solid rgba(255,255,255,0.08)">
             <div style="font-size:12px;text-align:left"><b>${escapeHtml(c.fromName)}</b> (${c.fromElo || 1200})<br><span style="color:#fde047">${vObj.label}</span></div>
             <div style="display:flex;gap:5px">
               <button class="primary" style="padding:4px 9px;font-size:11px" onclick="acceptFriendChallenge('${cid}','${escapeHtml(c.roomCode)}')">Accept ▶</button>
               <button class="danger" style="padding:4px 8px;font-size:11px" onclick="declineFriendChallenge('${cid}')">✕</button>
             </div>
           </div>`;
         }).join("")}
       </div>`
    : "";

  const reqEntries = Object.entries(reqObj);
  const reqHtml = reqEntries.length
    ? `<div style="margin-bottom:12px;padding:10px;border-radius:10px;background:rgba(56,189,248,0.12);border:1px solid rgba(56,189,248,0.35)">
         <div style="font-size:12px;font-weight:800;color:#7dd3fc;margin-bottom:6px">📩 Friend Requests (${reqEntries.length})</div>
         ${reqEntries.map(([fk, r]) => `
           <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:5px 0;border-top:1px solid rgba(255,255,255,0.08)">
             <span style="font-size:12.5px"><b>${escapeHtml(r.fromName || fk)}</b> (ELO ${r.fromElo || 1200})</span>
             <div style="display:flex;gap:5px">
               <button class="primary" style="padding:4px 9px;font-size:11px" onclick="acceptFriendRequest('${fk}','${escapeHtml(r.fromName || fk)}')">Accept</button>
               <button class="danger" style="padding:4px 8px;font-size:11px" onclick="declineFriendRequest('${fk}')">Decline</button>
             </div>
           </div>`).join("")}
       </div>`
    : "";

  const friendEntries = Object.entries(friendsObj);
  const friendsHtml = friendEntries.length
    ? friendEntries.map(([fk, f]) => {
        const fname = f.username || fk;
        const isOnline = onlineNames.has(fname.toLowerCase());
        return `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 10px;border-radius:10px;background:rgba(15,23,42,0.65);border:1px solid rgba(255,255,255,0.1);margin-bottom:6px">
          <div style="text-align:left">
            <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${isOnline ? "#22c55e" : "#64748b"};margin-right:6px"></span>
            <strong style="font-size:13px">${escapeHtml(fname)}</strong>
            <span style="font-size:11px;color:${isOnline ? "#4ade80" : "var(--muted)"};margin-left:5px">${isOnline ? "Online" : "Offline"}</span>
          </div>
          <div style="display:flex;gap:5px">
            <button class="primary" style="padding:4px 9px;font-size:11px" onclick="openChallengeFriendModal('${escapeHtml(fname)}')">⚔️ Challenge</button>
            <button class="danger" style="padding:4px 8px;font-size:11px" onclick="removeFriend('${fk}')">Remove</button>
          </div>
        </div>`;
      }).join("")
    : `<div style="font-size:12.5px;color:var(--muted);padding:12px 0">No friends added yet. Enter a player's username above to send a friend request!</div>`;

  window.openModal(`
    <h2>👥 Friends & Variant Challenges</h2>
    <div style="display:flex;gap:6px;margin:10px 0 12px">
      <input type="text" id="addFriendUsernameInput" placeholder="Enter friend's MasterChess username..." style="flex:1;margin:0">
      <button type="button" class="primary" onclick="sendFriendRequestByName()" style="white-space:nowrap">➕ Add Friend</button>
    </div>
    ${chalHtml}
    ${reqHtml}
    <div style="text-align:left;font-size:12px;font-weight:800;color:var(--gold);margin-bottom:6px">Your Friends (${friendEntries.length})</div>
    <div style="max-height:240px;overflow-y:auto">${friendsHtml}</div>
    <div class="modal-buttons">
      <button type="button" onclick="openFriendsModal()">↻ Refresh</button>
      <button type="button" class="primary" onclick="closeModal()">Close</button>
    </div>
  `);
};

window.sendFriendRequestByName = async function () {
  const b = bridge();
  const u = getFriendsCurrentUser();
  if (!u) return;
  const inp = document.getElementById("addFriendUsernameInput");
  const targetName = inp ? inp.value.trim() : "";
  if (!targetName || targetName.length < 2) {
    b?.showToast?.("Enter a valid username!");
    return;
  }
  const myKey = getMyFriendKey();
  const targetKey = sanitizeKey(targetName.toLowerCase());
  if (myKey === targetKey) {
    b?.showToast?.("You cannot add yourself as a friend!");
    return;
  }
  await set(ref(db, `friendRequests/${targetKey}/${myKey}`), {
    fromName: u.username,
    fromElo: u.elo || 1200,
    sentAt: Date.now()
  });
  if (inp) inp.value = "";
  b?.showToast?.(`📩 Friend request sent to ${targetName}!`);
};

window.acceptFriendRequest = async function (fromKey, fromName) {
  const b = bridge();
  const u = getFriendsCurrentUser();
  if (!u) return;
  const myKey = getMyFriendKey();
  await Promise.all([
    set(ref(db, `friends/${myKey}/${fromKey}`), { username: fromName, addedAt: Date.now() }),
    set(ref(db, `friends/${fromKey}/${myKey}`), { username: u.username, addedAt: Date.now() }),
    remove(ref(db, `friendRequests/${myKey}/${fromKey}`))
  ]);
  b?.showToast?.(`🤝 ${fromName} is now your friend!`);
  window.openFriendsModal();
};

window.declineFriendRequest = async function (fromKey) {
  const myKey = getMyFriendKey();
  if (!myKey) return;
  await remove(ref(db, `friendRequests/${myKey}/${fromKey}`));
  window.openFriendsModal();
};

window.removeFriend = async function (friendKey) {
  const myKey = getMyFriendKey();
  if (!myKey) return;
  await Promise.all([
    remove(ref(db, `friends/${myKey}/${friendKey}`)),
    remove(ref(db, `friends/${friendKey}/${myKey}`))
  ]);
  bridge()?.showToast?.("Removed friend.");
  window.openFriendsModal();
};

window.openChallengeFriendModal = function (friendName) {
  const opts = ONLINE_VARIANT_OPTIONS.map((v) => `<option value="${v.id}">${v.label}</option>`).join("");
  window.openModal(`
    <h2>⚔️ Challenge ${escapeHtml(friendName)}</h2>
    <p style="font-size:12.5px;color:var(--muted);margin-bottom:10px">Choose any Chess Variant to play live online against <b>${escapeHtml(friendName)}</b>:</p>
    <select id="friendChallengeVariantSel" style="width:100%;padding:9px 10px;border-radius:10px;background:rgba(15,23,42,0.9);color:#fff;border:1px solid rgba(139,92,246,0.45);margin-bottom:12px">
      ${opts}
    </select>
    <div class="modal-buttons">
      <button type="button" onclick="openFriendsModal()">← Back</button>
      <button type="button" class="primary" onclick="sendFriendVariantChallenge('${escapeHtml(friendName)}')">Send Challenge ⚔️</button>
    </div>
  `);
};

window.sendFriendVariantChallenge = async function (friendName) {
  const b = bridge();
  const u = getFriendsCurrentUser();
  if (!u) return;
  const sel = document.getElementById("friendChallengeVariantSel");
  const variant = sel ? sel.value : "standard";
  const customFen = variant !== "standard" && typeof window.generateVariantInitialFen === "function"
    ? window.generateVariantInitialFen(variant)
    : null;
  const roomCode = "FRD-" + Math.floor(1000 + Math.random() * 9000);
  const targetKey = sanitizeKey(friendName.toLowerCase());
  const chalId = "ch_" + Date.now();

  await hostPrivateRoom(roomCode, variant, customFen);
  await set(ref(db, `friendChallenges/${targetKey}/${chalId}`), {
    fromName: u.username,
    fromElo: u.elo || 1200,
    variant,
    customFen: customFen || null,
    roomCode,
    status: "pending",
    sentAt: Date.now()
  });

  window.closeModal();
  if (typeof window.showScreen === "function") window.showScreen("onlineScreen");
  const rcEl = document.getElementById("roomCode");
  if (rcEl) rcEl.textContent = roomCode;
  b?.showToast?.(`⚔️ Challenge sent to ${friendName} (${variant.toUpperCase()})! Waiting for them to accept...`, 4200);
};

window.acceptFriendChallenge = async function (chalId, roomCode) {
  const myKey = getMyFriendKey();
  if (myKey) {
    remove(ref(db, `friendChallenges/${myKey}/${chalId}`)).catch(() => {});
  }
  window.closeModal();
  await joinPrivateRoom(roomCode);
};

window.declineFriendChallenge = async function (chalId) {
  const myKey = getMyFriendKey();
  if (myKey) {
    await remove(ref(db, `friendChallenges/${myKey}/${chalId}`));
  }
  window.openFriendsModal();
};


// ============================================================================
// TOURNAMENT LIVE SPEAKING (MIC SPEECH-TO-TEXT + TTS VOICE ANNOUNCER + RTDB CHAT)
// ============================================================================
let tourneyChatUnsub = null;
let tourneyAutoSpeak = true;
let activeTourneyChatCode = null;
const spokenTourneyMsgKeys = new Set();

function speakTourneyAloud(text) {
  if (!tourneyAutoSpeak || !("speechSynthesis" in window) || !text) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 1.05;
    u.pitch = 1.0;
    window.speechSynthesis.speak(u);
  } catch (e) {}
}

window.toggleTourneyAutoSpeak = function () {
  tourneyAutoSpeak = !tourneyAutoSpeak;
  const btn = document.getElementById("tourneyAutoSpeakBtn");
  if (btn) {
    btn.textContent = tourneyAutoSpeak ? "🔊 Voice: ON" : "🔇 Voice: OFF";
    btn.style.borderColor = tourneyAutoSpeak ? "#34d399" : "#94a3b8";
    btn.style.color = tourneyAutoSpeak ? "#34d399" : "#94a3b8";
  }
  bridge()?.showToast?.(tourneyAutoSpeak ? "🔊 Tournament Voice Announcer ON" : "🔇 Tournament Voice Announcer OFF");
};

window.initTournamentSpeakingChannel = function (code) {
  if (tourneyChatUnsub) {
    try { tourneyChatUnsub(); } catch (e) {}
    tourneyChatUnsub = null;
  }
  activeTourneyChatCode = code;
  spokenTourneyMsgKeys.clear();
  const panel = document.getElementById("tourneyVoiceChatPanel");
  const listEl = document.getElementById("tourneyChatMessages");
  if (panel) panel.style.display = "block";
  if (listEl) listEl.innerHTML = `<div style="color:var(--muted)">Connected to Tournament <b>${escapeHtml(code)}</b> Voice & Chat!</div>`;

  speakTourneyAloud(`Joined Tournament ${code}. Waiting for players.`);

  const chatRef = ref(db, `tournaments/${code}/chat`);
  tourneyChatUnsub = onValue(chatRef, (snap) => {
    const val = snap.val() || {};
    const entries = Object.entries(val).sort((a, b) => (a[1].ts || 0) - (b[1].ts || 0)).slice(-40);
    if (listEl) {
      const meName = String(bridge()?.getState?.()?.currentUser || "").trim().toLowerCase();
      const isStaff = meName === "boralances" || meName === "bora_yilmaz" || isCurrentUserVerifiedAdmin;
      listEl.innerHTML = entries.length
        ? entries.map(([msgId, m]) => {
            const voiceBadge = m.isVoice ? `<span style="color:#f472b6;font-weight:800">🎙️</span> ` : "";
            const titleTag = m.title ? `<span class="chess-title-badge" style="font-size:9px;padding:1px 4px;margin-right:3px">${escapeHtml(m.title)}</span>` : "";
            const canDel = isStaff || m.sender === mySessionId || (meName && String(m.name || "").trim().toLowerCase() === meName);
            const delBtn = canDel
              ? `<button type="button" title="Delete Message" onclick="deleteTourneyChatMsg('${escapeHtml(code)}','${escapeHtml(msgId)}')" style="padding:1px 5px;font-size:10px;margin-left:auto;background:rgba(239,68,68,0.18);border:1px solid rgba(239,68,68,0.4);color:#fca5a5;border-radius:6px;flex-shrink:0">🗑️</button>`
              : "";
            return `<div style="padding:3px 0;border-bottom:1px solid rgba(255,255,255,0.06);display:flex;align-items:center;gap:6px"><div style="flex:1;min-width:0;word-break:break-word">${voiceBadge}${titleTag}<b style="color:#7dd3fc">${escapeHtml(m.name || "Player")}:</b> <span>${escapeHtml(m.text || "")}</span></div>${delBtn}</div>`;
          }).join("")
        : `<div style="color:var(--muted)">No messages yet. Click 🎙️ Speak or type below!</div>`;
      listEl.scrollTop = listEl.scrollHeight;
    }
    // Speak newest incoming message aloud
    if (entries.length > 0) {
      const [lastKey, lastMsg] = entries[entries.length - 1];
      if (!spokenTourneyMsgKeys.has(lastKey)) {
        spokenTourneyMsgKeys.add(lastKey);
        if (lastMsg && lastMsg.sender !== mySessionId && (Date.now() - (lastMsg.ts || 0) < 12000)) {
          speakTourneyAloud(`${lastMsg.name || "Player"} says: ${lastMsg.text}`);
        }
      }
    }
  });
};

window.deleteTourneyChatMsg = async function (code, msgId) {
  if (!code || !msgId) return;
  await remove(ref(db, `tournaments/${code}/chat/${msgId}`)).catch(() => {});
  bridge()?.showToast?.("🗑️ Tournament message deleted");
};

window.sendTourneyChatMessage = async function (presetText, isVoice) {
  const code = activeTourneyChatCode || activeTourneyCode;
  if (!code) return;
  const inp = document.getElementById("tourneyChatInput");
  const text = (typeof presetText === "string" ? presetText : (inp ? inp.value : "")).trim();
  if (!text) return;
  if (inp && typeof presetText !== "string") inp.value = "";
  const prof = bridge()?.getNetworkProfile?.() || { name: "Player" };
  if (typeof window.checkAndEnforceChatMod === "function") {
    const allowed = await window.checkAndEnforceChatMod(text, prof.name || "Player", "Tournament Chat");
    if (!allowed) return;
  }
  let myTitle = "";
  try {
    const sf = JSON.parse(localStorage.getItem("mcVerifiedFide_v1") || "null");
    if (sf && sf.verified && sf.title) myTitle = sf.title;
  } catch (e) {}
  await push(ref(db, `tournaments/${code}/chat`), {
    sender: mySessionId,
    name: prof.name || "Player",
    title: myTitle,
    text: text.slice(0, 180),
    isVoice: !!isVoice,
    ts: Date.now()
  }).catch(() => {});
};

window.startTourneyMicSpeak = function () {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRec) {
    bridge()?.showToast?.("🎙️ Microphone Speech-to-Text is not supported in this browser — type in Tournament Chat instead!");
    return;
  }
  const btn = document.getElementById("tourneyMicBtn");
  try {
    const rec = new SpeechRec();
    rec.lang = "en-US";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    if (btn) {
      btn.textContent = "🔴 Listening...";
      btn.disabled = true;
    }
    rec.onresult = (evt) => {
      const spoken = evt.results?.[0]?.[0]?.transcript?.trim();
      if (spoken) {
        window.sendTourneyChatMessage(spoken, true);
        bridge()?.showToast?.(`🎙️ Spoke: "${spoken}"`);
      }
    };
    rec.onerror = () => {
      bridge()?.showToast?.("🎙️ Microphone cancelled or permission denied.");
    };
    rec.onend = () => {
      if (btn) {
        btn.textContent = "🎙️ Speak (Mic)";
        btn.disabled = false;
      }
    };
    rec.start();
  } catch (e) {
    if (btn) {
      btn.textContent = "🎙️ Speak (Mic)";
      btn.disabled = false;
    }
  }
};


// ============================================================================
// 30-MINUTE AUTO-MOD CHAT BAN ENGINE (INSULT & SPAM PROTECTION FOR ALL CHATS)
// ============================================================================
const CHAT_INSULT_WORDS = [
  "fuck", "fucking", "fck", "shit", "bitch", "asshole", "bastard", "idiot", "stupid",
  "moron", "retard", "loser", "dumbass", "cunt", "dick", "slut", "whore", "kys", "stfu",
  "amk", "aq", "orospu", "siktir", "sikim", "pic", "piç", "salak", "aptal", "gerizekali",
  "gerizekalı", "mal", "ananı", "anani", "oc", "oç", "sg", "yavsak", "yavşak", "ibne"
];
const chatRecentTimestamps = [];
const chatRecentTexts = [];

function normalizeForMod(str) {
  return String(str || "")
    .toLowerCase()
    .replace(/[@4]/g, "a")
    .replace(/[3]/g, "e")
    .replace(/[1!]/g, "i")
    .replace(/[0]/g, "o")
    .replace(/[$5]/g, "s")
    .replace(/[*._\-]+/g, "");
}

function detectChatViolation(text) {
  const raw = String(text || "").trim();
  const norm = normalizeForMod(raw);
  const tokens = norm.split(/\s+/);

  // 1) Insult / Profanity check (exact word boundary match to prevent false positives)
  for (const bad of CHAT_INSULT_WORDS) {
    if (tokens.includes(bad)) {
      return { violated: true, reason: "Insult / Abusive language" };
    }
    if (bad.length >= 4 && norm.includes(bad)) {
      return { violated: true, reason: "Insult / Abusive language" };
    }
  }

  // 2) Excessive character flooding (e.g. "aaaaaaaaaa") or giant ALL-CAPS spam
  if (/(.)\1{7,}/i.test(raw)) {
    return { violated: true, reason: "Chat flooding / Spam" };
  }
  if (raw.length >= 24 && raw === raw.toUpperCase() && /[A-Z]/.test(raw)) {
    return { violated: true, reason: "Caps-Lock Spam" };
  }

  // 3) Burst rate-limit spam (4+ messages in 6 seconds) or 3 identical messages in a row
  const now = Date.now();
  chatRecentTimestamps.push(now);
  while (chatRecentTimestamps.length > 0 && now - chatRecentTimestamps[0] > 6000) {
    chatRecentTimestamps.shift();
  }
  if (chatRecentTimestamps.length >= 4) {
    return { violated: true, reason: "Rapid message spamming" };
  }

  const lowerTrim = raw.toLowerCase();
  chatRecentTexts.push(lowerTrim);
  if (chatRecentTexts.length > 3) chatRecentTexts.shift();
  if (chatRecentTexts.length === 3 && chatRecentTexts[0] === chatRecentTexts[1] && chatRecentTexts[1] === chatRecentTexts[2]) {
    return { violated: true, reason: "Repeated message spamming" };
  }

  return { violated: false };
}

window.checkAndEnforceChatMod = async function (text, uname, channelName) {
  const b = bridge();
  const safeName = String(uname || "Player").trim();
  const uKey = sanitizeKey(safeName.toLowerCase());
  const now = Date.now();

  // Check if already under an active 30-minute chat ban (Firebase + localStorage)
  let banUntil = parseInt(localStorage.getItem("mcChatBanUntil_" + uKey) || "0", 10) || 0;
  let banReason = localStorage.getItem("mcChatBanReason_" + uKey) || "Insult / Spam";

  const cloudBan = cachedModerationData?.chatBans?.[uKey];
  if (cloudBan && cloudBan.expiresAt > banUntil) {
    banUntil = cloudBan.expiresAt;
    banReason = cloudBan.reason || banReason;
  }

  if (banUntil > now) {
    const remSec = Math.ceil((banUntil - now) / 1000);
    const mins = Math.floor(remSec / 60);
    const secs = remSec % 60;
    b?.showToast?.(`🚫 Chat Banned for ${mins}m ${secs}s (Reason: ${banReason})`, 4200);
    return false;
  }

  // Check new message for insult or spam
  const check = detectChatViolation(text);
  if (!check.violated) return true;

  // Issue 30-Minute Chat Ban (1,800,000 ms)
  const expiresAt = now + 30 * 60 * 1000;
  localStorage.setItem("mcChatBanUntil_" + uKey, String(expiresAt));
  localStorage.setItem("mcChatBanReason_" + uKey, check.reason);

  try {
    await set(ref(db, `moderation/chatBans/${uKey}`), {
      username: safeName,
      reason: check.reason,
      channel: channelName || "Chat",
      sample: String(text || "").slice(0, 80),
      bannedAt: now,
      expiresAt
    });
    if (window.ArdaFirebase?.reportAntiCheatFlag) {
      window.ArdaFirebase.reportAntiCheatFlag({
        riskScore: 45,
        trustScore: 55,
        tabSwitches: 0,
        moves: 0,
        mode: `30-MIN CHAT BAN (${check.reason}) | ${channelName || "Chat"} | Msg: "${String(text || "").slice(0, 60)}"`
      });
    }
  } catch (e) {}

  b?.showToast?.(`🚫 30-MINUTE CHAT BAN! Reason: ${check.reason}. You cannot chat for 30 minutes.`, 5500);
  return false;
};


// ============================================================================
// ADMIN 1-CLICK FIDE APPROVAL QUEUE (`/fideVerificationRequests` -> `/approvedFide`)
// ============================================================================
async function submitFideRequest(reqData) {
  if (!reqData || !reqData.username) return;
  const uKey = sanitizeKey(String(reqData.username).toLowerCase());
  await set(ref(db, `fideVerificationRequests/${uKey}`), {
    ...reqData,
    userKey: uKey,
    requestedAt: Date.now()
  }).catch(() => {});
}

async function checkApprovedFide(username) {
  if (!username) return null;
  const uKey = sanitizeKey(String(username).toLowerCase());
  const snap = await withTimeout(get(ref(db, `approvedFide/${uKey}`)), 3000, null);
  return (snap && snap.exists()) ? snap.val() : null;
}

async function openFideApprovalsModal() {
  const b = bridge();
  if (!b) return;
  const snap = await withTimeout(get(ref(db, "fideVerificationRequests")), 4000, null);
  const reqs = snap && snap.exists() ? Object.entries(snap.val() || {}) : [];

  const rowsHtml = reqs.length === 0
    ? `<div style="padding:18px;color:var(--muted);font-size:13px">No pending FIDE verification requests right now.</div>`
    : reqs.map(([key, r]) => `
      <div style="padding:10px 12px;border-radius:10px;background:rgba(15,23,42,0.7);border:1px solid rgba(245,158,11,0.35);margin-bottom:8px;text-align:left">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
          <div>
            <b style="color:#fff;font-size:13.5px">${escapeHtml(r.username)}</b>
            → ${r.title ? `<span class="chess-title-badge" style="font-size:9.5px;padding:1px 5px">${escapeHtml(r.title)}</span> ` : ''}
            <b style="color:var(--gold)">${escapeHtml(r.fideName || "FIDE Player")}</b>
          </div>
          ${r.fideId ? `<a href="https://ratings.fide.com/profile/${encodeURIComponent(r.fideId)}" target="_blank" rel="noopener" style="font-size:11px;color:#7dd3fc">Check FIDE.com ↗</a>` : ""}
        </div>
        <div style="font-size:11.5px;color:var(--muted);margin:5px 0 8px">
          FIDE ID: <code>${escapeHtml(String(r.fideId || "—"))}</code> • Fed: <b>${escapeHtml(r.federation || "—")}</b> • FIDE ELO: <b style="color:var(--gold)">${r.fide || "—"}</b>
        </div>
        <div style="display:flex;gap:6px">
          <button class="primary" style="flex:1;padding:6px;font-size:12px" onclick="window.ArdaFirebase.resolveFideRequest('${escapeHtml(key)}', true)">✅ Approve FIDE</button>
          <button class="danger" style="flex:1;padding:6px;font-size:12px" onclick="window.ArdaFirebase.resolveFideRequest('${escapeHtml(key)}', false)">❌ Decline</button>
        </div>
      </div>
    `).join("");

  b.openModal(`
    <h2>🏅 Admin FIDE Approval Queue (${reqs.length})</h2>
    <p style="font-size:12px;color:var(--muted);margin-bottom:10px">Verify the player's official FIDE card and click Approve to activate their separate FIDE ELO & Title badge:</p>
    <div style="max-height:320px;overflow-y:auto">${rowsHtml}</div>
    <div class="modal-buttons">
      <button onclick="window.ArdaFirebase.openFirebaseAdminPortal()">← Back to Admin Portal</button>
      <button class="primary" onclick="closeModal()">Close</button>
    </div>
  `);
}

async function resolveFideRequest(reqKey, approve) {
  if (!reqKey) return;
  const reqRef = ref(db, `fideVerificationRequests/${reqKey}`);
  const snap = await withTimeout(get(reqRef), 3000, null);
  const r = snap && snap.exists() ? snap.val() : null;

  if (approve && r) {
    const approvedDoc = {
      verified: true,
      approvedBy: bridge()?.getState?.()?.currentUser || "Admin",
      approvedAt: Date.now(),
      fideName: r.fideName || r.username,
      fideId: r.fideId || null,
      federation: r.federation || "",
      title: r.title || "",
      fide: r.fide || null,
      fideStd: r.fideStd || r.fide || null,
      fideRapid: r.fideRapid || null,
      fideBlitz: r.fideBlitz || null
    };
    await set(ref(db, `approvedFide/${reqKey}`), approvedDoc).catch(() => {});
    // Also update their leaderboard record if present
    const lbSnap = await withTimeout(get(ref(db, "leaderboard")), 3500, null);
    if (lbSnap && lbSnap.exists()) {
      const targetLower = String(r.username || "").trim().toLowerCase();
      for (const [lbKey, lbVal] of Object.entries(lbSnap.val() || {})) {
        if (lbVal && String(lbVal.name || "").trim().toLowerCase() === targetLower) {
          await update(ref(db, `leaderboard/${lbKey}`), {
            fideElo: approvedDoc.fide,
            fideTitle: approvedDoc.title
          }).catch(() => {});
        }
      }
    }
    logAdminAction("APPROVE_FIDE", `${r.username} -> ${r.title || ""} ${r.fide || ""}`);
    bridge()?.showToast?.(`✅ Approved FIDE for ${r.username}!`);
  } else {
    logAdminAction("DECLINE_FIDE", reqKey);
    bridge()?.showToast?.(`❌ Declined FIDE request.`);
  }

  await remove(reqRef).catch(() => {});
  openFideApprovalsModal();
}


// ============================================================================
// ACCOUNT SECURITY: EMAIL VERIFICATION GATE, PASSWORD RESET & USERNAME CHANGE
// ============================================================================
window.openEmailVerificationGateModal = function (email, username) {
  const b = bridge();
  if (!b) return;
  window._pendingUnverifiedUsername = username || auth.currentUser?.displayName || "";
  if (typeof window.showScreen === "function") window.showScreen("loginScreen");
  b.openModal(`
    <h2>✉️ Verify Your Email to Play</h2>
    <p style="font-size:13px;color:var(--muted);margin:8px 0 12px">
      We sent a verification link to <b style="color:#7dd3fc">${escapeHtml(email || auth.currentUser?.email || "your email")}</b>.<br>
      You must verify your email address before you can play on MasterChess!
    </p>
    <div id="emailGateStatus" style="font-size:12px;color:#fde047;margin-bottom:10px">
      Check your Inbox & Spam folder, click the link, then click the button below.
    </div>
    <div style="display:flex;flex-direction:column;gap:8px">
      <button type="button" class="primary" onclick="recheckEmailVerificationAndEnter()">✅ I Verified My Email — Enter MasterChess</button>
      <button type="button" onclick="sendVerificationEmailNow()">📨 Resend Verification Email</button>
      <button type="button" class="danger" onclick="closeModal();if(typeof doLogout==='function')doLogout()">Sign Out / Switch Account</button>
    </div>
  `);
};

window.recheckEmailVerificationAndEnter = async function () {
  const stEl = document.getElementById("emailGateStatus");
  const fbUser = auth.currentUser;
  if (!fbUser) {
    if (stEl) { stEl.textContent = "❌ Please sign in again after verifying your email."; stEl.style.color = "#f87171"; }
    return;
  }
  try {
    await fbUser.reload();
    if (auth.currentUser && auth.currentUser.emailVerified) {
      closeModal();
      const uname = window._pendingUnverifiedUsername || auth.currentUser.displayName || "Player";
      bridge()?.showToast?.("✅ Email verified! Welcome to MasterChess!", 3500);
      bridge()?.loginAsUser?.(uname, auth.currentUser.photoURL || null);
      syncCurrentUserToCloud(true);
    } else {
      if (stEl) {
        stEl.textContent = "⚠️ Email is NOT verified yet! Please click the link we sent to your inbox first.";
        stEl.style.color = "#f87171";
      }
    }
  } catch (err) {
    if (stEl) { stEl.textContent = `❌ ${err?.message || "Could not check verification status."}`; stEl.style.color = "#f87171"; }
  }
};

window.openPasswordResetModal = function () {
  const b = bridge();
  if (!b) return;
  const prefill = document.getElementById("loginUser")?.value?.includes("@")
    ? document.getElementById("loginUser").value.trim()
    : (auth.currentUser?.email || "");

  b.openModal(`
    <h2>🔑 Reset Your Password</h2>
    <p style="font-size:12.5px;color:var(--muted);margin-bottom:10px">
      Enter the email address linked to your MasterChess Firebase account. We will send an official password reset link directly to your inbox!
    </p>
    <input type="email" id="resetPassEmailInput" value="${escapeHtml(prefill)}" placeholder="your.email@example.com" style="margin-bottom:10px" onkeydown="if(event.key==='Enter')sendPasswordResetNow()">
    <div id="resetPassStatus" style="font-size:12px;color:var(--muted);margin-bottom:10px"></div>
    <div class="modal-buttons">
      <button type="button" onclick="closeModal()">Cancel</button>
      <button type="button" class="primary" onclick="sendPasswordResetNow()">📧 Send Reset Email</button>
    </div>
  `);
};

window.sendPasswordResetNow = async function () {
  const inp = document.getElementById("resetPassEmailInput");
  const stEl = document.getElementById("resetPassStatus");
  const email = inp ? inp.value.trim() : "";
  if (!email || !email.includes("@")) {
    if (stEl) { stEl.textContent = "❌ Please enter a valid email address."; stEl.style.color = "#f87171"; }
    return;
  }
  if (stEl) { stEl.textContent = "Sending reset email..."; stEl.style.color = "#7dd3fc"; }
  try {
    await sendPasswordResetEmail(auth, email);
    if (stEl) {
      stEl.textContent = `✅ Password reset link sent to ${email}! Check your Inbox & Spam folder.`;
      stEl.style.color = "#4ade80";
    }
    bridge()?.showToast?.(`📧 Password reset link sent to ${email}!`);
  } catch (err) {
    const msg = err?.code === "auth/user-not-found"
      ? "❌ No Firebase account found with that email."
      : `❌ Error: ${err?.message || "Could not send reset email."}`;
    if (stEl) { stEl.textContent = msg; stEl.style.color = "#f87171"; }
  }
};

window.openAccountSecurityModal = function () {
  const b = bridge();
  if (!b) return;
  const fbUser = auth.currentUser;
  const email = fbUser?.email || "";
  const emailVerified = !!fbUser?.emailVerified;

  b.openModal(`
    <h2>🔐 Account Security & Verification</h2>
    <p style="font-size:12px;color:var(--muted);margin-bottom:12px">
      Manage your Email Verification, Username, and Password Reset.
    </p>

    <!-- 1. Email Verification -->
    <div style="padding:10px 12px;border-radius:10px;background:rgba(15,23,42,0.6);border:1px solid rgba(255,255,255,0.14);text-align:left;margin-bottom:10px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
        <strong style="font-size:13px">✉️ Email Verification</strong>
        <span style="font-size:11px;font-weight:800;color:${emailVerified ? "#4ade80" : "#fbbf24"}">${emailVerified ? "✅ Verified" : "⚠️ Unverified"}</span>
      </div>
      <div style="font-size:11.5px;color:var(--muted);margin-bottom:8px">
        ${email ? `Account Email: <b>${escapeHtml(email)}</b>` : "Sign in with Google or an Email account to verify your email address."}
      </div>
      ${email && !emailVerified
        ? `<button type="button" class="primary" style="width:100%;font-size:12px;padding:7px" onclick="sendVerificationEmailNow()">📨 Send Verification Email</button>`
        : ""}
    </div>

    <!-- 2. Username Change & Password Reset -->
    <div style="padding:10px 12px;border-radius:10px;background:rgba(15,23,42,0.6);border:1px solid rgba(255,255,255,0.14);text-align:left;margin-bottom:10px">
      <strong style="font-size:13px;display:block;margin-bottom:6px">✏️ Change Username & Password</strong>
      <div style="display:flex;gap:6px;margin-bottom:6px">
        <input type="text" id="changeUsernameInput" placeholder="New username (3-20 chars)..." maxlength="20" style="flex:1;margin:0;font-size:12.5px">
        <button type="button" class="gold" style="flex-shrink:0;font-size:12px" onclick="submitUsernameChange()">✏️ Rename</button>
      </div>
      <div id="changeUsernameStatus" style="font-size:11.5px;color:var(--muted);margin-bottom:8px"></div>
      <button type="button" style="width:100%;font-size:12px;padding:7px" onclick="openPasswordResetModal()">🔑 Send Password Reset Email →</button>
    </div>

    <div class="modal-buttons">
      <button type="button" class="primary" onclick="closeModal()">Done</button>
    </div>
  `);
};

window.sendVerificationEmailNow = async function () {
  const fbUser = auth.currentUser;
  if (!fbUser) {
    bridge()?.showToast?.("Sign in with a Firebase Email/Google account first!");
    return;
  }
  try {
    await sendEmailVerification(fbUser);
    bridge()?.showToast?.(`📨 Verification link sent to ${fbUser.email}! Check your inbox.`, 4200);
  } catch (err) {
    bridge()?.showToast?.(`❌ ${err?.message || "Could not send verification email."}`, 4000);
  }
};


// Live Username Changing (Updates Firebase Auth, RTDB Users/Accounts, Leaderboard & Local Session)
window.submitUsernameChange = async function () {
  const b = bridge();
  const inp = document.getElementById("changeUsernameInput");
  const stEl = document.getElementById("changeUsernameStatus");
  const newName = inp ? inp.value.trim() : "";
  const oldName = b?.getState?.()?.currentUser || document.getElementById("userBarName")?.textContent?.trim() || "";

  if (!newName || newName.length < 3 || newName.length > 20 || !/^[a-zA-Z0-9_]+$/.test(newName)) {
    if (stEl) { stEl.textContent = "❌ Username must be 3–20 characters (letters, numbers, underscore only)."; stEl.style.color = "#f87171"; }
    return;
  }
  if (newName.toLowerCase() === oldName.toLowerCase()) {
    if (stEl) { stEl.textContent = "⚠️ That is already your current username."; stEl.style.color = "#fbbf24"; }
    return;
  }

  if (stEl) { stEl.textContent = "Checking availability..."; stEl.style.color = "#7dd3fc"; }
  const newKey = sanitizeKey(newName);
  const oldKey = sanitizeKey(oldName);

  try {
    const takenSnap = await withTimeout(get(ref(db, `accounts/${newKey}`)), 3000, null);
    if (takenSnap && takenSnap.exists()) {
      if (stEl) { stEl.textContent = "❌ That username is already taken!"; stEl.style.color = "#f87171"; }
      return;
    }

    // Update Firebase Auth displayName if signed in
    if (auth.currentUser) {
      await updateProfile(auth.currentUser, { displayName: newName }).catch(() => {});
      try { localStorage.setItem("mcGoogleUserChosen_" + auth.currentUser.uid, newName); } catch (e) {}
    }

    // Migrate local users map cleanly
    const localUsers = b?.getUsers ? b.getUsers() : {};
    if (oldName && localUsers[oldName]) {
      localUsers[newName] = { ...localUsers[oldName] };
      delete localUsers[oldName];
      if (b?.saveUsers) b.saveUsers(localUsers);
    }

    // Update active session username in app.js
    if (b?.loginAsUser) {
      b.loginAsUser(newName, b.getState?.()?.photoURL || auth.currentUser?.photoURL || null);
    }
    const barEl = document.getElementById("userBarName");
    if (barEl) barEl.textContent = newName;

    // Migrate legacy RTDB account/leaderboard nodes if non-Google
    if (!auth.currentUser && oldKey && oldKey !== newKey) {
      await remove(ref(db, `accounts/${oldKey}`)).catch(() => {});
      await remove(ref(db, `leaderboard/usr_${oldKey}`)).catch(() => {});
    }

    await syncCurrentUserToCloud(true);

    if (stEl) { stEl.textContent = `✅ Username changed to ${newName}!`; stEl.style.color = "#4ade80"; }
    b?.showToast?.(`✏️ Username updated to ${newName}!`, 3500);
  } catch (err) {
    if (stEl) { stEl.textContent = `❌ Could not change username: ${err?.message || "retry"}`; stEl.style.color = "#f87171"; }
  }
};
