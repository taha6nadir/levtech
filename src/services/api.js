import axios from 'axios';

// Le proxy de développement et celui de GitHub Pages restent inchangés.
const isGitHubPages = process.env.NODE_ENV === 'production' &&
  window.location.hostname.endsWith('.github.io');

let baseURL = process.env.REACT_APP_API_BASE || '';
if (isGitHubPages) {
  baseURL = 'https://levtech-lake.vercel.app';
}
const api = axios.create({ baseURL, timeout: 20000 });

function checked(data) {
  if (!data || typeof data === 'string') {
    throw new Error('The VantaSpec API proxy returned an invalid response.');
  }
  return data;
}

// Récupérer une page du catalogue avec les filtres choisis.
export async function fetchProducts({
  category, page = 1, limit = 24, q, sort, brand, minPrice, maxPrice, signal
} = {}) {
  const params = { page, limit };
  const filters = { category, q, sort, brand, minPrice, maxPrice };
  for (const key of Object.keys(filters)) {
    const value = filters[key];
    if (value !== undefined && value !== null && value !== '') {
      params[key] = value;
    }
  }

  const response = await api.get('/api/products/search', { params, signal });
  const data = checked(response.data);
  if (!Array.isArray(data.products)) {
    throw new Error('Invalid products response.');
  }
  return {
    products: data.products,
    total: data.total ?? 0,
    page: data.page ?? page,
    totalPages: data.totalPages ?? 1
  };
}

export async function fetchCategories({ signal } = {}) {
  const response = await api.get('/api/categories', { signal });
  const data = checked(response.data);
  let list = data.categories;
  if (Array.isArray(data)) list = data;
  if (!Array.isArray(list)) throw new Error('Invalid categories response.');

  const categories = [];
  for (const c of list) {
    if (!c || !c.slug) continue;
    let count = c._count?.products ?? c.productCount ?? null;
    if (typeof c._count === 'number') count = c._count;
    categories.push({
      id: String(c.slug),
      apiId: String(c.id ?? c.slug),
      slug: String(c.slug),
      name: c.name || c.slug,
      description: c.description || '',
      image: c.imageUrl || c.image || '',
      count,
      source: 'api'
    });
  }
  return categories;
}

export async function fetchProductBySlug(slug, { signal } = {}) {
  const wanted = String(slug || '').trim();
  if (!wanted) return null;

  let url = '/api/products/' + encodeURIComponent(wanted);
  const options = { signal };
  if (isGitHubPages) {
    url = '/api/mobile/product';
    options.params = { slug: wanted };
  }

  try {
    const response = await api.get(url, options);
    const data = checked(response.data);
    const product = data.product || data;
    if (product && (String(product.id) === wanted || product.slug === wanted)) {
      return product;
    }
  } catch (error) {
    if (signal?.aborted || error.code === 'ERR_CANCELED') throw error;
    const status = error.response?.status;
    if (status !== 404 && status !== 400) throw error;
  }

  // Si le détail est introuvable, rechercher le produit dans le catalogue.
  const data = await fetchProducts({
    q: wanted.replace(/-/g, ' '), limit: 10, signal
  });
  return data.products.find(p => String(p.id) === wanted || p.slug === wanted) || null;
}

export default api;
