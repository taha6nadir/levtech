import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  items: [], // full product snapshots, newest first
};

const favoritesSlice = createSlice({
  name: 'favorites',
  initialState,
  reducers: {
    replaceItems(state, action) { state.items = Array.isArray(action.payload) ? action.payload : []; },
    toggleFavorite(state, action) {
      const product = action.payload;
      if (!product?.id) return;
      const index = state.items.findIndex((item) => item.id === product.id);
      if (index >= 0) state.items.splice(index, 1);
      else state.items.unshift(product);
    },
    removeFavorite(state, action) {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
    clearFavorites(state) {
      state.items = [];
    },
  },
});

export const { toggleFavorite, removeFavorite, clearFavorites } = favoritesSlice.actions;

export const selectFavorites = (state) => state.favorites.items;
export const selectFavoriteCount = (state) => state.favorites.items.length;
export const selectIsFavorite = (id) => (state) => state.favorites.items.some((item) => item.id === id);

export default favoritesSlice.reducer;
