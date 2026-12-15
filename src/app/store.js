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

import toastMiddleware from './toastMiddleware';

const store = configureStore({
  reducer: {
    auth: auth,
    users: users,
    products: products,
    catalog: catalog,
    favorites: favorites,
    categories: categories,
    cart: cart,
    orders: orders
  },
  preloadedState: loadPersistedState(),
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(toastMiddleware)
});

persistState(store);

export { store };
export default store;
