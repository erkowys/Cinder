// ==================== STOCKAGE INDEXEDDB POUR LES SAUVEGARDES DE MONDES (CINDER) ====================
const DB_NAME = 'CinderSurvivalsDB';
const DB_VERSION = 1;
const STORE_NAME = 'survivals';

let dbInstance = null;
let openPromise = null;
const memoryCache = new Map();
let idbReady = false;
let lastIdbError = null;
let onSyncListeners = [];

export function onIndexedDbSynced(fn) {
  if (typeof fn === 'function') onSyncListeners.push(fn);
}

function emitSynced() {
  for (const fn of onSyncListeners) {
    try { fn(); } catch {}
  }
}

export function isIndexedDbAvailable() {
  return typeof indexedDB !== 'undefined' && lastIdbError === null;
}

export function getIndexedDbStats() {
  let cachedBytes = 0;
  for (const [, rec] of memoryCache.entries()) {
    try {
      cachedBytes += new Blob([JSON.stringify(rec)]).size;
    } catch {}
  }
  return {
    ready: idbReady,
    available: isIndexedDbAvailable(),
    recordsCount: memoryCache.size,
    cachedBytes,
    cachedKb: Number((cachedBytes / 1024).toFixed(1)),
    lastError: lastIdbError
  };
}

export async function queryBrowserStorageEstimate() {
  try {
    if (navigator.storage && typeof navigator.storage.estimate === 'function') {
      const est = await navigator.storage.estimate();
      const quotaBytes = Number(est.quota) || (50 * 1024 * 1024);
      const usageBytes = Number(est.usage) || 0;
      return {
        quotaBytes,
        usageBytes,
        quotaMb: Number((quotaBytes / (1024 * 1024)).toFixed(1)),
        usageKb: Number((usageBytes / 1024).toFixed(1)),
        usagePct: Math.min(100, Number(((usageBytes / Math.max(1, quotaBytes)) * 100).toFixed(2)))
      };
    }
  } catch {}
  return {
    quotaBytes: 50 * 1024 * 1024,
    usageBytes: getIndexedDbStats().cachedBytes,
    quotaMb: 50,
    usageKb: getIndexedDbStats().cachedKb,
    usagePct: 0
  };
}

function openDatabase() {
  if (dbInstance) return Promise.resolve(dbInstance);
  if (openPromise) return openPromise;
  if (typeof indexedDB === 'undefined') {
    lastIdbError = 'IndexedDB non supporte sur ce navigateur';
    return Promise.resolve(null);
  }

  openPromise = new Promise(resolve => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = e => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
      req.onsuccess = e => {
        dbInstance = e.target.result;
        idbReady = true;
        lastIdbError = null;
        dbInstance.onversionchange = () => {
          dbInstance.close();
          dbInstance = null;
          idbReady = false;
        };
        resolve(dbInstance);
      };
      req.onerror = () => {
        lastIdbError = req.error?.name || 'IndexedDBOpenError';
        resolve(null);
      };
    } catch (err) {
      lastIdbError = err?.message || 'IndexedDBOpenException';
      resolve(null);
    }
  }).finally(() => {
    openPromise = null;
  });

  return openPromise;
}

export function getCachedSurvivalRecord(id) {
  if (!id) return null;
  return memoryCache.get(id) || null;
}

export function setCachedSurvivalRecord(rec) {
  if (!rec || !rec.id) return;
  memoryCache.set(rec.id, rec);
}

export function removeCachedSurvivalRecord(id) {
  if (!id) return;
  memoryCache.delete(id);
}

export async function idbPutSurvival(rec) {
  if (!rec || !rec.id) return { ok: false, reason: 'InvalidRecord' };
  memoryCache.set(rec.id, rec);
  const db = await openDatabase();
  if (!db) return { ok: true, fallbackOnly: true };

  return new Promise(resolve => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const putReq = store.put(rec);
      putReq.onerror = () => {
        const err = putReq.error;
        const isQuota = err && (err.name === 'QuotaExceededError' || err.code === 22);
        lastIdbError = isQuota ? 'QuotaExceededError' : (err?.message || 'IDBPutError');
        resolve({ ok: false, reason: lastIdbError, isQuota });
      };
      tx.oncomplete = () => {
        lastIdbError = null;
        resolve({ ok: true });
      };
      tx.onerror = () => {
        const err = tx.error;
        const isQuota = err && (err.name === 'QuotaExceededError' || err.code === 22);
        lastIdbError = isQuota ? 'QuotaExceededError' : (err?.message || 'IDBTxError');
        resolve({ ok: false, reason: lastIdbError, isQuota });
      };
    } catch (err) {
      lastIdbError = err?.message || 'IDBException';
      resolve({ ok: false, reason: lastIdbError });
    }
  });
}

export async function idbDeleteSurvival(id) {
  if (!id) return;
  memoryCache.delete(id);
  const db = await openDatabase();
  if (!db) return;
  return new Promise(resolve => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const req = tx.objectStore(STORE_NAME).delete(id);
      req.onsuccess = () => resolve(true);
      req.onerror = () => resolve(false);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

export function purgeOrphanedLocalStorageSurvivals(itemPrefix, keepIds = null) {
  let removedCount = 0;
  try {
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k || !k.startsWith(itemPrefix)) continue;
      if (keepIds && keepIds.size > 0) {
        const id = k.slice(itemPrefix.length);
        if (keepIds.has(id)) continue;
      }
      keysToRemove.push(k);
    }
    for (const k of keysToRemove) {
      localStorage.removeItem(k);
      removedCount++;
    }
  } catch {}
  return removedCount;
}

export async function initAndHydrateSurvivalsFromIdb(itemPrefix, onHydratedCallback = null) {
  const db = await openDatabase();
  if (!db) {
    idbReady = true;
    emitSynced();
    return { hydrated: 0 };
  }

  const existingInIdb = new Map();
  await new Promise(resolve => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => {
        const list = Array.isArray(req.result) ? req.result : [];
        for (const rec of list) {
          if (rec && rec.id) {
            existingInIdb.set(rec.id, rec);
            memoryCache.set(rec.id, rec);
          }
        }
        resolve();
      };
      req.onerror = () => resolve();
    } catch {
      resolve();
    }
  });

  // Migrer automatiquement les anciennes sauvegardes stockees en localStorage (`cinder_survival_*`)
  let migratedCount = 0;
  try {
    const keysToMigrate = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(itemPrefix)) keysToMigrate.push(k);
    }
    for (const k of keysToMigrate) {
      const raw = localStorage.getItem(k);
      if (!raw) continue;
      try {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.id && parsed.world && parsed.player) {
          if (!existingInIdb.has(parsed.id)) {
            await idbPutSurvival(parsed);
            migratedCount++;
          }
          memoryCache.set(parsed.id, parsed);
        }
        // Toujours retirer la sauvegarde complete de localStorage (les mondes vivent dans IndexedDB)
        localStorage.removeItem(k);
      } catch {}
    }
  } catch {}

  idbReady = true;
  if (migratedCount > 0 && typeof onHydratedCallback === 'function') {
    onHydratedCallback(migratedCount);
  }
  emitSynced();
  return { hydrated: memoryCache.size, migratedCount };
}
