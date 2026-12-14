import axios from 'axios';

// In development CRA's "proxy" in package.json forwards these relative
// requests to https://vantaspec.com, which sidesteps the API's missing CORS
// headers. In production set REACT_APP_API_BASE to the API origin.
const api = axios.create({
  baseURL: process.env.REACT_APP_API_BASE || '',
  timeout: 20000,
});

const PROXY_HINT = 'The API proxy is not active. Stop the dev server and run "npm start" again.';

function readableError(error) {
  if (error.name === 'CanceledError' || error.code === 'ERR_CANCELED') return error;

  const response = error.response;
  const contentType = String(response?.headers?.['content-type'] || '');
  // The dev server answered with index.html instead of JSON: setupProxy.js
  // wasn't loaded, which happens when the server was started before it existed.
  if (response && (contentType.includes('text/html') || typeof response.data === 'string')) {
    return new Error(PROXY_HINT);
  }
  if (error.code === 'ECONNABORTED') {
    return new Error('The API took too long to respond.');
  }
  if (!response) {
    return new Error('Could not reach the API. Check your connection and try again.');
  }
  return error;
}

/**
 * GET /api/products/search
 * @param {{ category: string, page?: number, limit?: number, q?: string, sort?: string,
 *           brand?: string, minPrice?: string|number, maxPrice?: string|number,
 *           signal?: AbortSignal }} options
 * @returns {Promise<{ products: Array, total: number, page: number, totalPages: number }>}
 */
export async function fetchProducts({ category, page = 1, limit = 24, q, sort, brand, minPrice, maxPrice, signal }) {
  const params = { page, limit };
  if (category) params.category = category;
  if (q) params.q = q;
  if (sort) params.sort = sort;
  if (brand) params.brand = brand;
  if (minPrice !== undefined && minPrice !== '') params.minPrice = minPrice;
  if (maxPrice !== undefined && maxPrice !== '') params.maxPrice = maxPrice;

  let data;
  try {
    ({ data } = await api.get('/api/products/search', { params, signal }));
  } catch (error) {
    throw readableError(error);
  }

  if (typeof data === 'string' || !Array.isArray(data?.products)) {
    throw new Error(PROXY_HINT);
  }

  return {
    products: data.products,
    total: data.total ?? 0,
    page: data.page ?? page,
    totalPages: data.totalPages ?? 1,
  };
}

/**
 * There is no "get product by id" endpoint, so this rebuilds the product from
 * a text search and only accepts an exact slug or id match.
 * @param {string} slug Product slug (or id) taken from the URL.
 * @returns {Promise<object|null>} The product, or null when it does not exist.
 */
export async function fetchProductBySlug(slug, { signal } = {}) {
  const wanted = String(slug || '').trim();
  if (!wanted) return null;

  const data = await fetchProducts({ q: wanted.replace(/-/g, ' '), limit: 10, signal });
  return data.products.find((product) => product.slug === wanted || product.id === wanted) || null;
}

export default api;
