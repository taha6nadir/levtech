// Merges the local admin catalog over the read-only API products.
// The API has no write endpoints, so created/edited/deleted products are
// stored in the Redux catalog slice (and localStorage) as a local overlay.

function lowestPrice(product) {
  const prices = Array.isArray(product?.prices) ? product.prices : [];
  const values = prices.map((offer) => Number(offer.price)).filter((value) => Number.isFinite(value));
  return values.length ? Math.min(...values) : null;
}

function categorySlugOf(product) {
  return product?.category?.slug || product?.categorySlug || 'cpus';
}

function matchesFilters(product, filters = {}) {
  const { q, brand, minPrice, maxPrice } = filters;

  if (brand && String(product.brand || '').toLowerCase() !== String(brand).toLowerCase()) return false;

  const price = lowestPrice(product);
  const hasMin = minPrice !== '' && minPrice !== undefined && minPrice !== null;
  const hasMax = maxPrice !== '' && maxPrice !== undefined && maxPrice !== null;
  if (hasMin && (price === null || price < Number(minPrice))) return false;
  if (hasMax && (price === null || price > Number(maxPrice))) return false;

  if (q) {
    const haystack = `${product.displayName || ''} ${product.name || ''} ${product.brand || ''}`.toLowerCase();
    if (!haystack.includes(String(q).toLowerCase())) return false;
  }

  return true;
}

export function applyCatalog(products, catalog, { page = 1, filters = {}, category = '' } = {}) {
  const list = Array.isArray(products) ? products : [];
  const created = Array.isArray(catalog?.created) ? catalog.created : [];
  const edits = catalog?.edits || {};
  const deletedIds = new Set((catalog?.deleted || []).map((item) => item.id));

  const apiProducts = list
    .filter((product) => !deletedIds.has(product.id))
    .map((product) => (edits[product.id] ? { ...product, ...edits[product.id] } : product));

  // Local products are paginated client-side: they show on page 1 only and only
  // in their own category (or anywhere when no category filter is given).
  const createdForPage = page === 1
    ? created.filter((product) => (
      !deletedIds.has(product.id)
      && (!category || categorySlugOf(product) === category)
      && matchesFilters(product, filters)
    ))
    : [];

  return [...createdForPage, ...apiProducts];
}

export function isLocalProduct(id) {
  return String(id || '').startsWith('local-');
}
