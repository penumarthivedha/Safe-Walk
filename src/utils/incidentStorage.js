export const INCIDENTS_STORAGE_KEY = 'safewalk_incidents_v1';

const INITIAL_INCIDENTS = [
  {
    id: 'inc-seed-1',
    lat: 22.2559,
    lng: 84.9078,
    type: 'Broken Streetlight',
    description:
      'Streetlights out along Back Gate Shortcut Alley near Jagda Nala Footbridge; pitch dark after 8 PM.',
    timestamp: '2026-12-11T21:40:00.000Z',
  },
  {
    id: 'inc-seed-2',
    lat: 22.2448,
    lng: 84.9046,
    type: 'Suspicious Activity',
    description:
      'Isolated stretch inside the Sector-2 Railway Underpass with poor visibility and no open shops nearby.',
    timestamp: '2026-12-11T22:15:00.000Z',
  },
];

function getStorage() {
  if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
    return globalThis.localStorage;
  }
  return null;
}

function cloneSeedIncidents() {
  return INITIAL_INCIDENTS.map((item) => ({ ...item }));
}

function readStoredIncidents(storage) {
  const raw = storage.getItem(INCIDENTS_STORAGE_KEY);
  if (raw === null) {
    return null;
  }
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/**
 * Seeds the two default night-time incidents on dark shortcuts if storage is
 * uninitialized or empty (unless `force` is true).
 */
export function seedInitialIncidents({ force = false } = {}) {
  const storage = getStorage();
  const seeded = cloneSeedIncidents();
  if (!storage) {
    return seeded;
  }

  if (!force) {
    const existing = readStoredIncidents(storage);
    if (existing && existing.length > 0) {
      return existing;
    }
  }

  storage.setItem(INCIDENTS_STORAGE_KEY, JSON.stringify(seeded));
  return seeded;
}

/**
 * Returns all persisted incidents from localStorage, auto-seeding initial
 * night-time incidents on first load when no storage key exists yet.
 */
export function getIncidents() {
  const storage = getStorage();
  if (!storage) {
    return cloneSeedIncidents();
  }

  const raw = storage.getItem(INCIDENTS_STORAGE_KEY);
  if (raw === null) {
    return seedInitialIncidents();
  }

  const parsed = readStoredIncidents(storage);
  if (parsed === null) {
    return seedInitialIncidents({ force: true });
  }
  return parsed;
}

/**
 * Adds a new user-submitted hazard report and persists it to localStorage.
 */
export function addIncident({ lat, lng, type, description } = {}) {
  const parsedLat = Number(lat);
  const parsedLng = Number(lng);
  if (!Number.isFinite(parsedLat) || !Number.isFinite(parsedLng)) {
    throw new TypeError('addIncident requires valid numeric lat and lng coordinates.');
  }

  const incident = {
    id: `inc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    lat: parsedLat,
    lng: parsedLng,
    type: String(type ?? 'Safety Hazard').trim() || 'Safety Hazard',
    description: String(description ?? '').trim(),
    timestamp: new Date().toISOString(),
  };

  const current = getIncidents();
  const updated = [incident, ...current];

  const storage = getStorage();
  if (storage) {
    storage.setItem(INCIDENTS_STORAGE_KEY, JSON.stringify(updated));
  }

  return incident;
}

/**
 * Clears all stored incidents in localStorage (preserving an empty list so
 * first-load auto-seeding does not immediately re-populate after clearing).
 */
export function clearIncidents() {
  const storage = getStorage();
  if (storage) {
    storage.setItem(INCIDENTS_STORAGE_KEY, JSON.stringify([]));
  }
  return [];
}
