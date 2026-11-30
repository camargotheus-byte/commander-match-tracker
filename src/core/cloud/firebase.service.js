import { FIREBASE_CONFIG, isFirebaseConfigured } from './firebase.config.js';
import { onStorageMutated } from '../storage/storage.service.js';
import { buildBackupPayload, importBackupJsonText } from '../storage/backup.service.js';
import { state, savePlayerName } from '../state/store.js';
import { getAllMatches, isDemoMode, replaceAllMatches } from '../data/matches.repository.js';

const FIREBASE_SDK_VERSION = '10.14.1';
const FIREBASE_CDN_BASE = `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}`;
const CLIENT_SESSION_ID = `cli_${Math.random().toString(36).slice(2, 10)}_${Date.now().toString(36)}`;

let sdkPromise = null;
let fbApp = null;
let fbAuth = null;
let fbDb = null;
let unsubSnapshot = null;
let pushTimer = null;
let isApplyingRemote = false;
let cloudSyncInitialized = false;
let uiCallbacks = { render: () => {}, onDataChange: () => {} };

export const cloudState = {
  configured: isFirebaseConfigured(),
  supportedEnv: typeof window !== 'undefined' && (window.location.protocol === 'https:' || window.location.protocol === 'http:'),
  ready: false,
  user: null, // { uid, displayName, email, photoURL }
  status: isFirebaseConfigured() ? 'idle' : 'unconfigured', // 'unconfigured' | 'idle' | 'signing_in' | 'syncing' | 'synced' | 'offline' | 'error'
  lastSyncedAt: '',
  lastError: ''
};

function notifyUi() {
  if (typeof uiCallbacks.render === 'function') uiCallbacks.render();
}

async function loadFirebaseSdk() {
  if (sdkPromise) return sdkPromise;
  const appUrl = `${FIREBASE_CDN_BASE}/firebase-app.js`;
  const authUrl = `${FIREBASE_CDN_BASE}/firebase-auth.js`;
  const fsUrl = `${FIREBASE_CDN_BASE}/firebase-firestore.js`;
  sdkPromise = Promise.all([import(appUrl), import(authUrl), import(fsUrl)]).then(
    ([appMod, authMod, fsMod]) => ({ appMod, authMod, fsMod })
  );
  return sdkPromise;
}

function sanitizeForFirestore(val) {
  if (val === undefined) return undefined;
  if (val === null) return null;
  if (typeof val === 'number') return Number.isFinite(val) ? val : null;
  if (typeof val === 'string' || typeof val === 'boolean') return val;
  if (Array.isArray(val)) {
    const out = [];
    for (const item of val) {
      if (item === undefined) continue;
      // Firestore does not allow direct nested arrays (array inside array)
      const cleaned = sanitizeForFirestore(item);
      if (cleaned !== undefined) {
        out.push(Array.isArray(cleaned) ? cleaned.join(', ') : cleaned);
      }
    }
    return out;
  }
  if (typeof val === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(val)) {
      if (!k || v === undefined) continue; // Firestore forbids empty keys and undefined values
      const cleaned = sanitizeForFirestore(v);
      if (cleaned !== undefined) out[k] = cleaned;
    }
    return out;
  }
  return String(val);
}

function getUserHubDocRef(fsMod, uid) {
  return fsMod.doc(fbDb, 'users', uid, 'hub', 'state');
}

function mergeLocalAndCloudMatches(cloudMatches, localMatches) {
  const result = Array.isArray(cloudMatches) ? cloudMatches.slice() : [];
  const seen = new Set(result.map(m => `${m.format || 'commander'}::${m.id}`));
  let addedFromLocal = 0;
  for (const m of localMatches) {
    if (m.isDemo) continue;
    const k = `${m.format || 'commander'}::${m.id}`;
    if (!seen.has(k)) {
      seen.add(k);
      result.push(m);
      addedFromLocal++;
    }
  }
  return { merged: result, addedFromLocal };
}

export async function pushHubToCloud({ immediate = false } = {}) {
  if (!cloudState.user || !fbDb || isApplyingRemote) return false;
  if (isDemoMode()) return false; // Never overwrite real cloud data with temporary 10-match Demo Mode

  if (!immediate) {
    clearTimeout(pushTimer);
    pushTimer = setTimeout(() => { pushHubToCloud({ immediate: true }); }, 650);
    return true;
  }

  try {
    const { fsMod } = await loadFirebaseSdk();
    cloudState.status = 'syncing';
    cloudState.lastError = '';
    notifyUi();

    const payload = sanitizeForFirestore(buildBackupPayload());
    const docRef = getUserHubDocRef(fsMod, cloudState.user.uid);
    await fsMod.setDoc(docRef, {
      ...payload,
      updatedByClient: CLIENT_SESSION_ID,
      updatedAt: fsMod.serverTimestamp()
    });

    cloudState.status = 'synced';
    cloudState.lastSyncedAt = payload.exportedAt;
    notifyUi();
    return true;
  } catch (err) {
    console.error('[MTG Cloud Sync] push failed:', err);
    cloudState.status = navigator.onLine === false ? 'offline' : 'error';
    cloudState.lastError = err && err.code ? String(err.code) : 'sync_failed';
    notifyUi();
    return false;
  }
}

function applyRemoteSnapshot(remoteData) {
  if (!remoteData || !Array.isArray(remoteData.matches)) return;
  isApplyingRemote = true;
  try {
    importBackupJsonText(JSON.stringify(remoteData));
    cloudState.status = 'synced';
    cloudState.lastSyncedAt = remoteData.exportedAt || new Date().toISOString();
    cloudState.lastError = '';
    if (typeof uiCallbacks.onDataChange === 'function') uiCallbacks.onDataChange();
  } finally {
    isApplyingRemote = false;
  }
}

async function hydrateAndSubscribeUser(user) {
  const { fsMod } = await loadFirebaseSdk();
  const docRef = getUserHubDocRef(fsMod, user.uid);

  if (unsubSnapshot) {
    try { unsubSnapshot(); } catch (_) {}
    unsubSnapshot = null;
  }

  cloudState.status = 'syncing';
  cloudState.lastError = '';
  notifyUi();

  try {
    const snap = await fsMod.getDoc(docRef);
    const localReal = isDemoMode() ? [] : getAllMatches().filter(m => !m.isDemo);

    if (snap.exists()) {
      const remoteData = snap.data();
      const cloudMatches = Array.isArray(remoteData.matches) ? remoteData.matches : [];

      if (cloudMatches.length === 0 && localReal.length > 0) {
        // First time syncing from a device that already had local matches
        await pushHubToCloud({ immediate: true });
      } else {
        const { merged, addedFromLocal } = mergeLocalAndCloudMatches(cloudMatches, localReal);
        applyRemoteSnapshot({ ...remoteData, matches: merged });
        if (addedFromLocal > 0) {
          replaceAllMatches(merged, { silent: true });
          await pushHubToCloud({ immediate: true });
        }
      }
    } else {
      // Brand-new cloud account: seed cloud with current local state (or clean blank hub)
      if (!state.playerName && user.displayName) {
        savePlayerName(user.displayName.split(' ')[0]);
      }
      await pushHubToCloud({ immediate: true });
    }

    // Real-time multi-device sync listener
    unsubSnapshot = fsMod.onSnapshot(
      docRef,
      nextSnap => {
        if (!nextSnap.exists()) return;
        if (nextSnap.metadata && nextSnap.metadata.hasPendingWrites) return;
        const data = nextSnap.data();
        if (data && data.updatedByClient === CLIENT_SESSION_ID) return;
        applyRemoteSnapshot(data);
      },
      err => {
        cloudState.status = navigator.onLine === false ? 'offline' : 'error';
        cloudState.lastError = err && err.code ? String(err.code) : 'listener_error';
        notifyUi();
      }
    );
  } catch (err) {
    cloudState.status = navigator.onLine === false ? 'offline' : 'error';
    cloudState.lastError = err && err.code ? String(err.code) : 'hydrate_failed';
    notifyUi();
  }
}

export async function initCloudSync({ render, onDataChange } = {}) {
  if (render) uiCallbacks.render = render;
  if (onDataChange) uiCallbacks.onDataChange = onDataChange;
  if (cloudSyncInitialized) return;
  cloudSyncInitialized = true;

  cloudState.configured = isFirebaseConfigured();
  if (!cloudState.configured) {
    cloudState.status = 'unconfigured';
    return;
  }
  if (!cloudState.supportedEnv) {
    cloudState.status = 'offline';
    cloudState.lastError = 'requires_https';
    return;
  }

  // Push any local Hub mutations automatically to Firestore when signed in
  onStorageMutated(() => {
    if (!cloudState.user || isApplyingRemote) return;
    pushHubToCloud({ immediate: false });
  });

  window.addEventListener('online', () => {
    if (cloudState.user) pushHubToCloud({ immediate: true });
  });
  window.addEventListener('offline', () => {
    if (cloudState.user) {
      cloudState.status = 'offline';
      notifyUi();
    }
  });

  try {
    const { appMod, authMod, fsMod } = await loadFirebaseSdk();
    fbApp = appMod.getApps().length ? appMod.getApp() : appMod.initializeApp(FIREBASE_CONFIG);
    fbAuth = authMod.getAuth(fbApp);
    fbDb = fsMod.getFirestore(fbApp);
    cloudState.ready = true;

    // Handle redirect sign-in result (used as fallback on mobile browsers)
    try { await authMod.getRedirectResult(fbAuth); } catch (_) {}

    authMod.onAuthStateChanged(fbAuth, async fbUser => {
      if (fbUser) {
        cloudState.user = {
          uid: fbUser.uid,
          displayName: fbUser.displayName || '',
          email: fbUser.email || '',
          photoURL: fbUser.photoURL || ''
        };
        if (!state.playerName && fbUser.displayName) {
          savePlayerName(fbUser.displayName.split(' ')[0]);
        }
        notifyUi();
        await hydrateAndSubscribeUser(cloudState.user);
      } else {
        if (unsubSnapshot) {
          try { unsubSnapshot(); } catch (_) {}
          unsubSnapshot = null;
        }
        cloudState.user = null;
        cloudState.status = 'idle';
        cloudState.lastError = '';
        notifyUi();
      }
    });
  } catch (err) {
    cloudState.status = 'error';
    cloudState.lastError = err && err.code ? String(err.code) : 'init_failed';
    notifyUi();
  }
}

export async function signInWithGoogle() {
  if (!isFirebaseConfigured()) return { ok: false, reason: 'unconfigured' };
  if (!cloudState.supportedEnv) return { ok: false, reason: 'requires_https' };
  try {
    const { appMod, authMod, fsMod } = await loadFirebaseSdk();
    if (!fbApp) fbApp = appMod.getApps().length ? appMod.getApp() : appMod.initializeApp(FIREBASE_CONFIG);
    if (!fbAuth) fbAuth = authMod.getAuth(fbApp);
    if (!fbDb) fbDb = fsMod.getFirestore(fbApp);

    cloudState.status = 'signing_in';
    cloudState.lastError = '';
    notifyUi();

    const provider = new authMod.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });

    try {
      await authMod.signInWithPopup(fbAuth, provider);
      return { ok: true };
    } catch (popupErr) {
      const code = popupErr && popupErr.code ? String(popupErr.code) : '';
      if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
        await authMod.signInWithRedirect(fbAuth, provider);
        return { ok: true, redirected: true };
      }
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        cloudState.status = 'idle';
        notifyUi();
        return { ok: false, reason: 'cancelled' };
      }
      throw popupErr;
    }
  } catch (err) {
    cloudState.status = 'error';
    cloudState.lastError = err && err.code ? String(err.code) : 'auth_failed';
    notifyUi();
    return { ok: false, reason: cloudState.lastError };
  }
}

export async function signOutFromCloud() {
  if (!fbAuth) return { ok: false };
  try {
    const { authMod } = await loadFirebaseSdk();
    if (unsubSnapshot) {
      try { unsubSnapshot(); } catch (_) {}
      unsubSnapshot = null;
    }
    await authMod.signOut(fbAuth);
    cloudState.user = null;
    cloudState.status = 'idle';
    cloudState.lastSyncedAt = '';
    cloudState.lastError = '';
    notifyUi();
    return { ok: true };
  } catch (_) {
    return { ok: false };
  }
}
