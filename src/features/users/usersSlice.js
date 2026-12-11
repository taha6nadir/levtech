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
        },
        {
            id: "customer_001",
            firstName: "taha",
            lastName: "nadir",
            username: "nadir",
            email: "nadirtaha29@gmail.com",
            password: "taha1234",
            role: "customer",
            isActive: true,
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
        },
        updateUser: (state, action) => {
            const { id, firstName, lastName, username, email } = action.payload;
            const user = state.users.find((user) => user.id === id);

            if (user) {
                user.firstName = firstName;
                user.lastName = lastName;
                user.username = username;
                user.email = email;
            }
        },
        deleteUser: (state, action) => {
            state.users = state.users.filter((user) => user.id !== action.payload);
        },
        toggleUserStatus: (state, action) => {
            const user = state.users.find((user) => user.id === action.payload);

            if (user) {
                user.isActive = !user.isActive;
            }
        },
        updateUserRole: (state, action) => {
            const { id, role } = action.payload;
            const user = state.users.find((user) => user.id === id);

            if (user) {
                user.role = role;
            }
        }
    }
});

export const { addUser, resetPassword, updateUser, deleteUser, toggleUserStatus, updateUserRole } = usersSlice.actions;
export default usersSlice.reducer;
