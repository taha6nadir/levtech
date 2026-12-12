import { createSlice } from "@reduxjs/toolkit";

export const ORDER_STATUSES = ["Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"];

export const formatPrice = (value) => `£${Number(value || 0).toFixed(2)}`;

export const formatDate = (value) => {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
};

function loadOrders() {
    try {
        const stored = JSON.parse(localStorage.getItem("orders"));
        return Array.isArray(stored) ? stored : [];
    } catch (error) {
        return [];
    }
}

function persistOrders(orders) {
    localStorage.setItem("orders", JSON.stringify(orders));
}

const ordersSlice = createSlice({
    name: "orders",
    initialState: {
        orders: loadOrders()
    },
    reducers: {
        placeOrder: (state, action) => {
            state.orders.unshift(action.payload);
            persistOrders(state.orders);
        },
        updateOrderStatus: (state, action) => {
            const { id, status } = action.payload;
            const order = state.orders.find((order) => order.id === id);

            if (order && ORDER_STATUSES.includes(status)) {
                order.status = status;
                persistOrders(state.orders);
            }
        },
        cancelOrder: (state, action) => {
            const order = state.orders.find((order) => order.id === action.payload);

            if (order && order.status !== "Delivered" && order.status !== "Cancelled") {
                order.status = "Cancelled";
                persistOrders(state.orders);
            }
        },
        deleteOrder: (state, action) => {
            state.orders = state.orders.filter((order) => order.id !== action.payload);
            persistOrders(state.orders);
        }
    }
});

export const { placeOrder, updateOrderStatus, cancelOrder, deleteOrder } = ordersSlice.actions;

export const selectOrders = (state) => state.orders.orders;
export const selectOrdersByUser = (state, userId) =>
    state.orders.orders.filter((order) => order.userId === userId);
export const selectOrderById = (state, orderId) =>
    state.orders.orders.find((order) => order.id === orderId);

export default ordersSlice.reducer;
