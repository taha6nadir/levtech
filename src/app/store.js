import { configureStore } from '@reduxjs/toolkit';
import productsReducer from '../features/products/productsSlice';
import favoritesReducer from '../features/favorites/favoritesSlice';
import catalogReducer from '../features/admin/catalogSlice';
import { loadPersistedState } from './persist';

export const store = configureStore({
  reducer: {
    products: productsReducer,
    favorites: favoritesReducer,
    catalog: catalogReducer,
  },
  preloadedState: loadPersistedState(),
});

export default store;
