// Les modifications admin sont locales : VantaSpec est en lecture seule.
function lowestPrice(product) {
  const prices = Array.isArray(product?.prices) ? product.prices : [];
  const values = prices.map(offer => Number(offer.price))
    .filter(value => Number.isFinite(value));
  if (values.length === 0) return null;
  return Math.min(...values);
}

function categorySlugOf(product) {
  return product?.category?.slug || product?.categorySlug || 'cpus';
}

function hasValue(value) {
  return value !== '' && value !== undefined && value !== null;
}

function matchesFilters(product, filters = {}) {
  const { q, brand, minPrice, maxPrice } = filters;
  if (brand && String(product.brand || '').toLowerCase() !== String(brand).toLowerCase()) {
    return false;
  }
  const price = lowestPrice(product);
  if (hasValue(minPrice) && (price === null || price < Number(minPrice))) return false;
  if (hasValue(maxPrice) && (price === null || price > Number(maxPrice))) return false;
  if (q) {
    const text = (product.displayName || '') + ' ' + (product.name || '') + ' ' + (product.brand || '');
    if (!text.toLowerCase().includes(String(q).toLowerCase())) return false;
  }
  return true;
}

export function applyCatalog(products, catalog, { page = 1, filters = {}, category = '' } = {}) {
  const list = Array.isArray(products) ? products : [];
  const created = Array.isArray(catalog?.created) ? catalog.created : [];
  const edits = catalog?.edits || {};
  const deletedIds = (catalog?.deleted || []).map(item => item.id);
  const result = [];

  // Ajouter les produits créés par l'admin sur la première page.
  if (page === 1) {
    for (const product of created) {
      if (deletedIds.includes(product.id)) continue;
      if (category && categorySlugOf(product) !== category) continue;
      if (!matchesFilters(product, filters)) continue;
      result.push(product);
    }
  }

  // Afficher les produits API, sauf ceux supprimés localement.
  for (const product of list) {
    if (deletedIds.includes(product.id)) continue;
    if (edits[product.id]) {
      result.push({ ...product, ...edits[product.id] });
    } else {
      result.push(product);
    }
  }
  return result;
}

export function isLocalProduct(id) {
  return String(id || '').startsWith('local-');
}
