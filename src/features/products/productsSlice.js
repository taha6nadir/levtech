import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { fetchProducts } from '../../services/api';

export const PAGE_SIZE = 12;

const EMPTY_PAGE = { products: [], total: 0, page: 1, totalPages: 1 };

function makeQueryKey({ category = '', page = 1, limit = PAGE_SIZE, q = '', sort = '', brand = '', minPrice = '', maxPrice = '' } = {}) {
  // Une clé par combinaison de filtres et numéro de page.
  const values = [category || 'all', page, limit, q, sort, brand, minPrice, maxPrice];
  return values.join('|');
}

/**
 * Loads one page of a category and caches it under its query key.
 * Pages already in the cache are skipped, so revisiting a page is instant.
 */
export const fetchCategoryProducts = createAsyncThunk(
  'products/fetchCategoryProducts',
  async (arg = {}, { signal, rejectWithValue }) => {
    const { category = '', page = 1, limit = PAGE_SIZE, q, sort, brand, minPrice, maxPrice } = arg;
    try {
      const data = await fetchProducts({ category, page, limit, q, sort, brand, minPrice, maxPrice, signal });
      return { ...data, key: makeQueryKey(arg) };
    } catch (error) {
      if (error.name === 'CanceledError' || error.code === 'ERR_CANCELED') throw error;
      return rejectWithValue(error.message || 'Could not load products.');
    }
  },
  {
    condition: (arg = {}, { getState }) => {
      if (arg.force) return true;
      const key = makeQueryKey(arg);
      const pages = getState().products.pages;
      return !pages[key];
    },
  }
);

const initialState = {
  pages: {}, // queryKey -> { products, total, page, totalPages }
  currentKey: '',
  requestId: null,
  status: 'idle', // idle | loading | ready | failed
  error: null,
};

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    // Switch the visible page synchronously: cached pages render immediately,
    // uncached ones show the loading state until the thunk fills them.
    viewPage(state, action) {
      const key = makeQueryKey(action.payload);
      state.currentKey = key;
      state.error = null;
      state.status = 'loading';
      if (state.pages[key]) state.status = 'ready';
    },
    clearProductCache() {
      return initialState;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategoryProducts.pending, (state, action) => {
        state.currentKey = makeQueryKey(action.meta.arg);
        state.requestId = action.meta.requestId;
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchCategoryProducts.fulfilled, (state, action) => {
        const { key, products, total, page, totalPages } = action.payload;
        state.pages[key] = { products, total, page, totalPages };
        if (action.meta.requestId !== state.requestId) return;
        state.status = 'ready';
        state.error = null;
      })
      .addCase(fetchCategoryProducts.rejected, (state, action) => {
        if (action.meta.aborted) return;
        // Only the latest in-flight request may change the visible state.
        if (action.meta.requestId !== state.requestId) return;
        state.status = 'failed';
        state.error = action.payload || action.error.message || 'Could not load products.';
      });
  },
});

export const { viewPage, clearProductCache } = productsSlice.actions;

function selectCurrentPage(state) {
  const key = state.products.currentKey;
  return state.products.pages[key] || EMPTY_PAGE;
}

export const selectProducts = (state) => selectCurrentPage(state).products;
export const selectProductsTotal = (state) => selectCurrentPage(state).total;
export const selectProductsPage = (state) => selectCurrentPage(state).page;
export const selectProductsTotalPages = (state) => selectCurrentPage(state).totalPages;
export const selectProductsStatus = (state) => state.products.status;
export const selectProductsError = (state) => state.products.error;

export default productsSlice.reducer;
