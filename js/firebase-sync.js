// ==========================================
// Firebase Realtime Database Sync
// Dynamically loads SDK only when configured
// ==========================================

const CONFIG_KEY = 'lexidesk_firebase_config';
const FB_VERSION = '10.12.0';
const CDN = `https://www.gstatic.com/firebasejs/${FB_VERSION}`;
const DB_PATH = 'campaign_data';

let modules = null;   // cached Firebase SDK modules
let db = null;         // database instance
let dataRef = null;    // ref to our data node
let unsub = null;      // onValue unsubscribe function
let lastWriteId = null;
let _connected = false;

// ---- Config Persistence ----

export function getStoredConfig() {
  const s = localStorage.getItem(CONFIG_KEY);
  if (!s) return null;
  try { return JSON.parse(s); } catch { return null; }
}

export function storeConfig(config) {
  localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
}

export function clearConfig() {
  localStorage.removeItem(CONFIG_KEY);
}

// ---- Connection Status ----

export function isConnected() {
  return _connected;
}

// ---- Load Firebase SDK (once, on demand) ----

async function loadSDK() {
  if (modules) return modules;
  const [appMod, dbMod] = await Promise.all([
    import(`${CDN}/firebase-app.js`),
    import(`${CDN}/firebase-database.js`)
  ]);
  modules = { ...appMod, ...dbMod };
  return modules;
}

// ---- Connect ----

/**
 * Connect to Firebase Realtime Database.
 * @param {Object} config — Firebase project config object
 * @param {Function} onRemoteChange — called with remote data object when another user writes
 * @returns {Promise<{connected: boolean, hadData: boolean}>}
 */
export async function connect(config, onRemoteChange) {
  try {
    const { initializeApp, getDatabase, ref, set, onValue } = await loadSDK();

    // Prevent duplicate apps
    let app;
    try {
      app = initializeApp(config);
    } catch (e) {
      // App already initialized (e.g. reconnecting) — use existing
      const { getApp } = await import(`${CDN}/firebase-app.js`);
      app = getApp();
    }

    db = getDatabase(app);
    dataRef = ref(db, DB_PATH);

    return new Promise((resolve) => {
      let firstFire = true;

      unsub = onValue(dataRef, (snapshot) => {
        const val = snapshot.val();

        if (firstFire) {
          firstFire = false;
          _connected = true;

          if (val && val._writeId !== lastWriteId) {
            // Server has data from another session — apply it
            if (onRemoteChange) onRemoteChange(val);
          }

          resolve({ connected: true, hadData: !!val });
          return;
        }

        // Subsequent fires — remote changes
        if (!val) return;
        if (val._writeId === lastWriteId) return; // echo of our own write
        if (onRemoteChange) onRemoteChange(val);

      }, (error) => {
        console.error('Firebase listener error:', error);
        _connected = false;
        resolve({ connected: false, hadData: false });
      });
    });

  } catch (e) {
    console.error('Firebase connect failed:', e);
    _connected = false;
    return { connected: false, hadData: false };
  }
}

// ---- Disconnect ----

export function disconnect() {
  if (unsub) { unsub(); unsub = null; }
  _connected = false;
  db = null;
  dataRef = null;
}

// ---- Push Data ----

/**
 * Write the full data object to Firebase.
 * @param {Object} data — the campaign data
 * @param {string} writeId — unique ID to identify this write (for echo suppression)
 */
export function push(data, writeId) {
  if (!db || !dataRef || !modules) return;
  lastWriteId = writeId;
  const payload = { ...data, _writeId: writeId };
  modules.set(dataRef, payload).catch(e => {
    console.error('Firebase push failed:', e);
  });
}
