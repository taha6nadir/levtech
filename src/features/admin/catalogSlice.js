import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  created: [], // products added by the admin, newest first
  edits: {}, // id -> partial product patched over the API product
  deleted: [], // snapshots of hidden products so they can be restored
};

function withoutId(list, id) {
  return list.filter((item) => item.id !== id);
}

const catalogSlice = createSlice({
  name: 'catalog',
  initialState,
  reducers: {
    createProduct(state, action) {
      const product = action.payload;
      if (!product?.id) return;
      state.deleted = withoutId(state.deleted, product.id);
      state.created = [product, ...withoutId(state.created, product.id)];
    },
    updateProduct(state, action) {
      const { id, patch } = action.payload || {};
      if (!id || !patch) return;
      const index = state.created.findIndex((item) => item.id === id);
      if (index >= 0) {
        state.created[index] = { ...state.created[index], ...patch, id };
      } else {
        state.edits[id] = { ...(state.edits[id] || {}), ...patch };
      }
    },
    deleteProduct(state, action) {
      const product = action.payload;
      if (!product?.id) return;
      const wasLocal = state.created.some((item) => item.id === product.id);
      state.created = withoutId(state.created, product.id);
      delete state.edits[product.id];
      if (!state.deleted.some((item) => item.id === product.id)) {
        const snapshot = wasLocal
          ? { ...product }
          : { id: product.id, name: product.displayName || product.name || product.id, brand: product.brand || '' };
        state.deleted = [snapshot, ...state.deleted];
      }
    },
    restoreProduct(state, action) {
      const id = action.payload;
      const snapshot = state.deleted.find((item) => item.id === id);
      state.deleted = state.deleted.filter((item) => item.id !== id);
      // Local products were moved out of "created" when deleted; put them back.
      if (snapshot && String(id).startsWith('local-')) {
        state.created = [snapshot, ...state.created.filter((item) => item.id !== id)];
      }
    },
    resetCatalog() {
      return initialState;
    },
  },
});

export const { createProduct, updateProduct, deleteProduct, restoreProduct, resetCatalog } = catalogSlice.actions;

export const selectCatalog = (state) => state.catalog;
export const selectCreatedProducts = (state) => state.catalog.created;
export const selectCatalogEdits = (state) => state.catalog.edits;
export const selectCatalogDeleted = (state) => state.catalog.deleted;

export default catalogSlice.reducer;
