import { createSlice } from "@reduxjs/toolkit";

// A cart item keeps a snapshot of the product (name, image, price, stock) so
// the cart still works before productsSlice is delivered. When productsSlice
// exists the UI prefers live product data and falls back to the snapshot.
export const formatPrice = (value) => `£${Number(value || 0).toFixed(2)}`;

function loadCartItems() {
    try {
        const stored = JSON.parse(localStorage.getItem("cart"));
        return Array.isArray(stored) ? stored : [];
    } catch (error) {
        return [];
    }
}

function persistCartItems(items) {
    localStorage.setItem("cart", JSON.stringify(items));
}

function wholeQuantity(value) {
    const quantity = Number(value);
    return Number.isFinite(quantity) ? Math.max(1, Math.floor(quantity)) : 1;
}

const cartSlice = createSlice({
    name: "cart",
    initialState: {
        items: loadCartItems()
    },
    reducers: {
        addToCart: (state, action) => {
            const { productId, quantity = 1, productName, unitPrice, image, stock, slug } = action.payload;
            const amount = wholeQuantity(quantity);
            const existingItem = state.items.find((item) => item.productId === productId);

            if (existingItem) {
                existingItem.quantity += amount;
                if (slug) existingItem.slug = slug;
                if (unitPrice != null) existingItem.unitPrice = Number(unitPrice);
                if (stock != null) existingItem.stock = Number(stock);
            } else {
                state.items.push({
                    productId,
                    slug: slug || productId,
                    productName: productName ?? "Product",
                    unitPrice: unitPrice != null && Number.isFinite(Number(unitPrice)) ? Number(unitPrice) : null,
                    image: image ?? "",
                    stock: stock != null && Number.isFinite(Number(stock)) ? Number(stock) : null,
                    quantity: amount
                });
            }

            persistCartItems(state.items);
        },
        updateQuantity: (state, action) => {
            const { productId, quantity } = action.payload;
            const item = state.items.find((item) => item.productId === productId);

            if (item) {
                item.quantity = wholeQuantity(quantity);
                persistCartItems(state.items);
            }
        },
        removeFromCart: (state, action) => {
            state.items = state.items.filter((item) => item.productId !== action.payload);
            persistCartItems(state.items);
        },
        clearCart: (state) => {
            state.items = [];
            persistCartItems(state.items);
        }
    }
});

export const { addToCart, updateQuantity, removeFromCart, clearCart } = cartSlice.actions;

export const selectCartItems = (state) => state.cart.items;
export const selectCartCount = (state) =>
    state.cart.items.reduce((count, item) => count + item.quantity, 0);
export const selectCartTotal = (state) =>
    Math.round(
        state.cart.items.reduce((total, item) => total + item.unitPrice * item.quantity, 0) * 100
    ) / 100;

export default cartSlice.reducer;
