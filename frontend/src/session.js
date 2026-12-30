// Helpers for remembering things for the current browser tab only.
// sessionStorage is cleared when the tab is closed.
// Everything is wrapped in try/catch because storage can be blocked
// (for example in private browsing) and stored text can be corrupted.

export const KEYS = {
  explore: 'energyshift:explore-country',
  compare: 'energyshift:compare-countries',
}

export function loadSession(key, fallback) {
  try {
    const raw = sessionStorage.getItem(key)
    return raw === null ? fallback : JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function saveSession(key, value) {
  try {
    sessionStorage.setItem(key, JSON.stringify(value))
  } catch {
    // If saving fails, the app simply works without remembering. Nothing breaks.
  }
}