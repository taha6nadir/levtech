import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    users: [
        {
            id: "admin_001",
            firstName: "LevTech",
            lastName: "Admin",
            username: "admin",
            email: "admin@levtech.com",
            password: "Admin123",
            role: "admin",
            isActive: true,
            createdAt: "2026-12-11"
        }
    ]
};

const usersSlice = createSlice({
    name: "users",
    initialState,
    reducers: {
        addUser: (state, action) => {
            state.users.push(action.payload);
        },
        resetPassword: (state, action) => {
            const { id, password } = action.payload;
            const user = state.users.find((user) => user.id === id);

            if (user) {
                user.password = password;
            }
        }
    }
});

export const { addUser, resetPassword } = usersSlice.actions;
export default usersSlice.reducer;
