import { fireEvent, render, screen, within } from "@testing-library/react";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import App from "../App";
import cart from "./cart/cartSlice";
import categories from "./categories/categoriesSlice";
import orders from "./orders/ordersSlice";

const customer = { id: "customer_001", firstName: "Nadir", lastName: "Test", role: "customer", isActive: true };
const admin = { ...customer, id: "admin_001", role: "admin" };
const item = { productId: "p1", productName: "Gaming mouse", unitPrice: 25, quantity: 2, stock: 5, image: "" };
const order = {
  id: "order_001", userId: customer.id, items: [item], totalAmount: 50,
  status: "Pending", createdAt: "2026-12-06",
  shippingAddress: { fullName: "Nadir Test", phone: "0600000000", city: "Tetouan", address: "1 Main Street" },
};

function openPage(path, { user = customer, items = [], savedOrders = [], products } = {}) {
  const store = configureStore({
    reducer: {
      auth: () => ({ user }), users: () => ({ users: [customer, admin] }),
      cart, categories, orders,
      ...(products ? { products: () => ({ products }) } : {}),
    },
    preloadedState: { cart: { items }, orders: { orders: savedOrders } },
  });
  render(<Provider store={store}><MemoryRouter initialEntries={[path]}><App /></MemoryRouter></Provider>);
  return store;
}

beforeEach(() => {
  localStorage.clear();
  jest.spyOn(window, "confirm").mockReturnValue(true);
  Object.defineProperty(global, "crypto", { configurable: true, value: { randomUUID: () => "new-id" } });
});
afterEach(() => jest.restoreAllMocks());

test("admin can create, edit and delete a category", () => {
  const store = openPage("/admin/categories", { user: admin });
  fireEvent.click(screen.getByRole("button", { name: "Add category" }));
  fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Cables" } });
  fireEvent.change(screen.getByLabelText("Description"), { target: { value: "USB cables" } });
  fireEvent.click(screen.getByRole("button", { name: "Save category" }));
  const row = screen.getByRole("row", { name: /^Cables / });
  fireEvent.click(within(row).getByRole("button", { name: "Edit" }));
  fireEvent.change(screen.getByLabelText("Name"), { target: { value: "USB Cables" } });
  fireEvent.click(screen.getByRole("button", { name: "Save category" }));
  fireEvent.click(within(screen.getByRole("row", { name: /^USB Cables / })).getByRole("button", { name: "Delete" }));
  expect(store.getState().categories.categories.some((entry) => entry.id === "new-id")).toBe(false);
  expect(JSON.parse(localStorage.getItem("customCategories")).some((entry) => entry.id === "new-id")).toBe(false);
});

test("cart updates totals, rejects excess stock and removes an item", () => {
  const store = openPage("/cart", { items: [item] });
  expect(screen.getByText("£50.00", { selector: "strong" })).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText("Quantity for Gaming mouse"), { target: { value: "3" } });
  expect(store.getState().cart.items[0].quantity).toBe(3);
  fireEvent.change(screen.getByLabelText("Quantity for Gaming mouse"), { target: { value: "6" } });
  expect(screen.getByRole("alert")).toHaveTextContent(/stock/i);
  expect(store.getState().cart.items[0].quantity).toBe(3);
  fireEvent.click(screen.getByRole("button", { name: "Remove" }));
  expect(screen.getByText("Your cart is empty.")).toBeInTheDocument();
});

test("checkout creates a snapshot order, persists it, clears cart and shows confirmation", () => {
  const store = openPage("/checkout", { items: [item] });
  fireEvent.change(screen.getByLabelText("Phone"), { target: { value: "0600000000" } });
  fireEvent.change(screen.getByLabelText("City"), { target: { value: "Tetouan" } });
  fireEvent.change(screen.getByLabelText("Address"), { target: { value: "1 Main Street" } });
  fireEvent.click(screen.getByRole("button", { name: "Place order" }));
  expect(screen.getByRole("status")).toHaveTextContent(/order placed/i);
  expect(store.getState().orders.orders[0]).toMatchObject({
    id: "new-id", userId: customer.id, totalAmount: 50, status: "Pending",
    items: [{ productId: "p1", productName: "Gaming mouse", unitPrice: 25, quantity: 2 }],
  });
  expect(store.getState().cart.items).toEqual([]);
  expect(JSON.parse(localStorage.getItem("orders"))).toHaveLength(1);
});

test("checkout refuses items exceeding live stock", () => {
  const store = openPage("/checkout", { items: [item], products: [{ id: "p1", stock: 0, price: 25, name: "Gaming mouse" }] });
  expect(screen.getByRole("alert")).toHaveTextContent(/stock/i);
  expect(screen.getByRole("button", { name: "Place order" })).toBeDisabled();
  expect(store.getState().orders.orders).toEqual([]);
});

test("customers cannot read someone else's order", () => {
  openPage("/my-orders/order_001", { savedOrders: [{ ...order, userId: "someone-else" }] });
  expect(screen.getByRole("heading", { name: "Order not found" })).toBeInTheDocument();
  expect(screen.queryByText("1 Main Street")).not.toBeInTheDocument();
});

test("my orders shows only the signed-in customer's orders", () => {
  openPage("/my-orders", { savedOrders: [order, { ...order, id: "private-order", userId: "someone-else" }] });
  expect(screen.getByRole("link", { name: "order_001" })).toHaveAttribute("href", "/my-orders/order_001");
  expect(screen.queryByText("private-order")).not.toBeInTheDocument();
});

test("customer can cancel an undelivered order", () => {
  const store = openPage("/my-orders/order_001", { savedOrders: [order] });
  fireEvent.click(screen.getByRole("button", { name: "Cancel order" }));
  expect(store.getState().orders.orders[0].status).toBe("Cancelled");
  expect(screen.queryByRole("button", { name: "Cancel order" })).not.toBeInTheDocument();
});

test("admin can change order status and delete the order from its details", () => {
  const store = openPage("/admin/orders/order_001", { user: admin, savedOrders: [order] });
  fireEvent.change(screen.getByLabelText("Order status"), { target: { value: "Shipped" } });
  expect(store.getState().orders.orders[0].status).toBe("Shipped");
  fireEvent.click(screen.getByRole("button", { name: "Delete order" }));
  expect(store.getState().orders.orders).toEqual([]);
  expect(screen.getByRole("heading", { name: "Manage orders" })).toBeInTheDocument();
});

test("admin order list links to details and filters by status", () => {
  openPage("/admin/orders", { user: admin, savedOrders: [order, { ...order, id: "delivered-order", status: "Delivered" }] });
  expect(screen.getByRole("link", { name: "order_001" })).toHaveAttribute("href", "/admin/orders/order_001");
  fireEvent.change(screen.getByLabelText("Filter by status"), { target: { value: "Delivered" } });
  expect(screen.queryByRole("link", { name: "order_001" })).not.toBeInTheDocument();
  expect(screen.getByRole("link", { name: "delivered-order" })).toBeInTheDocument();
});

test("checkout validates missing address fields without creating an order", () => {
  const store = openPage("/checkout", { items: [item] });
  fireEvent.click(screen.getByRole("button", { name: "Place order" }));
  expect(screen.getByRole("alert")).toHaveTextContent(/shipping address fields/i);
  expect(store.getState().orders.orders).toEqual([]);
  expect(store.getState().cart.items).toHaveLength(1);
});

test("delivered orders cannot be cancelled by customers", () => {
  openPage("/my-orders/order_001", { savedOrders: [{ ...order, status: "Delivered" }] });
  expect(screen.queryByRole("button", { name: "Cancel order" })).not.toBeInTheDocument();
});

test("customers cannot reach admin order details", () => {
  openPage("/admin/orders/order_001", { savedOrders: [order] });
  expect(screen.getByRole("heading", { name: "Home" })).toBeInTheDocument();
  expect(screen.queryByText("1 Main Street")).not.toBeInTheDocument();
});

test("admin cannot delete a category still referenced by products", () => {
  const store = openPage("/admin/categories", { user: admin, products: [{ id: "p1", categoryId: "category_001" }] });
  const row = screen.getByRole("row", { name: /Gaming Mice/ });
  fireEvent.click(within(row).getByRole("button", { name: "Delete" }));
  expect(screen.getByRole("alert")).toHaveTextContent(/another category/i);
  expect(store.getState().categories.categories.some((entry) => entry.id === "category_001")).toBe(true);
});

test("category names are required and duplicates are rejected", () => {
  const store = openPage("/admin/categories", { user: admin });
  const count = store.getState().categories.categories.length;
  fireEvent.click(screen.getByRole("button", { name: "Add category" }));
  fireEvent.click(screen.getByRole("button", { name: "Save category" }));
  expect(screen.getByRole("alert")).toHaveTextContent(/category name/i);
  fireEvent.change(screen.getByLabelText("Name"), { target: { value: "gaming mice" } });
  fireEvent.click(screen.getByRole("button", { name: "Save category" }));
  expect(screen.getByRole("alert")).toHaveTextContent(/already exists/i);
  expect(store.getState().categories.categories).toHaveLength(count);
});

test("failed order persistence keeps the cart and allows checkout to be retried", () => {
  const store = openPage("/checkout", { items: [item] });
  fireEvent.change(screen.getByLabelText("Phone"), { target: { value: "0600000000" } });
  fireEvent.change(screen.getByLabelText("City"), { target: { value: "Tetouan" } });
  fireEvent.change(screen.getByLabelText("Address"), { target: { value: "1 Main Street" } });
  jest.spyOn(Storage.prototype, "setItem").mockImplementationOnce(() => { throw new Error("Storage full"); });
  fireEvent.click(screen.getByRole("button", { name: "Place order" }));
  expect(screen.getByRole("alert")).toHaveTextContent(/could not save/i);
  expect(store.getState().cart.items).toHaveLength(1);
  expect(store.getState().orders.orders).toHaveLength(0);
  fireEvent.click(screen.getByRole("button", { name: "Place order" }));
  expect(screen.getByRole("status")).toHaveTextContent(/order placed/i);
  expect(store.getState().orders.orders).toHaveLength(1);
});

test("a cart persistence failure after saving an order still opens confirmation without inviting a duplicate submission", () => {
  const store = openPage("/checkout", { items: [item] });
  fireEvent.change(screen.getByLabelText("Phone"), { target: { value: "0600000000" } });
  fireEvent.change(screen.getByLabelText("City"), { target: { value: "Tetouan" } });
  fireEvent.change(screen.getByLabelText("Address"), { target: { value: "1 Main Street" } });
  const setItem = Storage.prototype.setItem;
  jest.spyOn(Storage.prototype, "setItem").mockImplementation(function (key, value) {
    if (key === "cart") throw new Error("Storage full");
    return setItem.call(this, key, value);
  });
  fireEvent.click(screen.getByRole("button", { name: "Place order" }));
  expect(screen.getByRole("status")).toHaveTextContent(/order placed/i);
  expect(screen.getByRole("alert")).toHaveTextContent(/cart could not be cleared/i);
  expect(screen.queryByRole("button", { name: "Place order" })).not.toBeInTheDocument();
  expect(store.getState().orders.orders).toHaveLength(1);
});
