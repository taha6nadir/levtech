// The API has no product-by-id endpoint, so products opened during this (or an
// earlier) session are cached here. A detail page opened from a saved like or
// reloaded tab can then render instantly instead of relying on a text search.
const STORAGE_KEY = 'vantaspec:known-products';
const LIMIT = 60;

/** The URL key for a product: its slug when the API provides one, else its id. */
export function productKey(product) {
  return product?.slug || product?.id || '';
}

function readAll() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function writeAll(store) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Storage can be full or blocked; the detail page still works this session.
  }
}

export function getKnownProduct(key) {
  if (!key) return null;
  return readAll()[key] || null;
}

export function rememberProduct(product) {
  const key = productKey(product);
  if (!key || !product?.id) return;

  const store = readAll();
  // Re-insert so the most recently viewed products are kept when trimming.
  delete store[key];
  store[key] = product;

  const keys = Object.keys(store);
  if (keys.length > LIMIT) {
    keys.slice(0, keys.length - LIMIT).forEach((oldKey) => delete store[oldKey]);
    writeAll(store);
    return;
  }
  writeAll(store);
}
