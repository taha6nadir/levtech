import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/AuthSlice";
import cartReducer from "../features/cart/cartSlice";
import categoriesReducer from "../features/categories/categoriesSlice";
import ordersReducer from "../features/orders/ordersSlice";
import usersReducer from "../features/users/usersSlice";

const store = configureStore({
    reducer: {
        auth: authReducer,
        categories: categoriesReducer,
        cart: cartReducer,
        orders: ordersReducer,
        users: usersReducer
    }
});

export default store;
