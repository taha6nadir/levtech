import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/AuthSlice";
import usersReducer from "../features/users/usersSlice";

const store = configureStore({
    reducer: {
        auth: authReducer,
        users: usersReducer
    }
});

export default store;
