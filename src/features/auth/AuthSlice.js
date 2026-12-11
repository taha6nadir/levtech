import { createSlice } from "@reduxjs/toolkit";

const authSlice = createSlice({
    name: "auth",

    initialState: {
        user: null
    },

    reducers: {
        login: (state, action) => {
            const profile = { ...action.payload };

            state.user = profile;
        },

        logout: (state) => {
            state.user = null;
        }
    }
});

export const { login, logout } = authSlice.actions;

export default authSlice.reducer;
