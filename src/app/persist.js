const FAVORITES_KEY = 'vantaspec:favorites';
const CATALOG_KEY = 'vantaspec:catalog';

function readFavorites() {
  try {
    const raw = window.localStorage.getItem(FAVORITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item) => item && item.id) : [];
  } catch {
    return [];
  }
}

function readCatalog() {
  try {
    const raw = window.localStorage.getItem(CATALOG_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const created = Array.isArray(parsed?.created) ? parsed.created.filter((item) => item && item.id) : [];
    const deleted = Array.isArray(parsed?.deleted) ? parsed.deleted.filter((item) => item && item.id) : [];
    const edits = parsed?.edits && typeof parsed.edits === 'object' && !Array.isArray(parsed.edits) ? parsed.edits : {};
    return { created, edits, deleted };
  } catch {
    return null;
  }
}

/** Reads saved likes and the local admin catalog so the store starts pre-filled. */
export function loadPersistedState() {
  if (typeof window === 'undefined') return undefined;
  const state = {};

  const items = readFavorites();
  if (items.length) state.favorites = { items };

  const catalog = readCatalog();
  if (catalog && (catalog.created.length || catalog.deleted.length || Object.keys(catalog.edits).length)) {
    state.catalog = catalog;
  }

  return Object.keys(state).length ? state : undefined;
}

/** Saves likes and the admin catalog whenever those slices change. */
export function persistState(store) {
  if (typeof window === 'undefined') return;
  let previousFavorites = store.getState().favorites.items;
  let previousCatalog = store.getState().catalog;

  store.subscribe(() => {
    const { favorites, catalog } = store.getState();

    if (favorites.items !== previousFavorites) {
      previousFavorites = favorites.items;
      try {
        window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites.items));
      } catch {
        // localStorage can be full or blocked; likes still work for this session.
      }
    }

    if (catalog !== previousCatalog) {
      previousCatalog = catalog;
      try {
        window.localStorage.setItem(CATALOG_KEY, JSON.stringify(catalog));
      } catch {
        // Catalog changes still work for this session if storage is blocked.
      }
    }
  });
}
