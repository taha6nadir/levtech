import { configureStore } from '@reduxjs/toolkit';
import auth from '../features/auth/AuthSlice';
import users from '../features/users/usersSlice';
import products from '../features/products/productsSlice';
import catalog from '../features/admin/catalogSlice';
import favorites from '../features/favorites/favoritesSlice';
import categories from '../features/categories/categoriesSlice';
import cart from '../features/cart/cartSlice';
import orders from '../features/orders/ordersSlice';
import { loadPersistedState, persistState } from './persist';

const store = configureStore({
  reducer: { auth, users, products, catalog, favorites, categories, cart, orders },
  preloadedState: loadPersistedState(),
});
persistState(store);
export { store };
export default store;
