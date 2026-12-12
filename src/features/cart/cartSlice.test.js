import reducer, { addToCart, updateQuantity } from "./cartSlice";
import { getCartError, resolveCartItems } from "./cartHelpers";

beforeEach(() => localStorage.clear());

test("adding a snapshot with unknown stock preserves unknown stock", () => {
  const state = reducer({ items: [] }, addToCart({ productId: "p1", productName: "Mouse", unitPrice: 25, stock: null }));
  expect(resolveCartItems(state.items)[0].stock).toBeNull();
  expect(getCartError(resolveCartItems(state.items))).toBe("");
});

test("cart quantities remain positive integers", () => {
  let state = reducer({ items: [] }, addToCart({ productId: "p1", quantity: 1.5 }));
  expect(state.items[0].quantity).toBe(1);
  state = reducer(state, updateQuantity({ productId: "p1", quantity: 2.7 }));
  expect(state.items[0].quantity).toBe(2);
});

test("live prices and stock override snapshots but absent product data does not erase them", () => {
  const items = [{ productId: "p1", productName: "Mouse", unitPrice: 25, quantity: 2, stock: 5 }];
  const resolved = resolveCartItems(items, [{ id: "p1", name: "Updated mouse", price: 30, stock: 1 }]);
  expect(resolved[0]).toMatchObject({ productName: "Updated mouse", unitPrice: 30, stock: 1 });
  expect(getCartError(resolved)).toMatch(/stock/i);
  expect(resolveCartItems(items)[0]).toMatchObject({ productName: "Mouse", unitPrice: 25, stock: 5 });
});

test("invalid prices and fractional quantities cannot be checked out", () => {
  expect(getCartError(resolveCartItems([{ productId: "p1", quantity: 1, unitPrice: "invalid" }]))).toMatch(/price/i);
  expect(getCartError(resolveCartItems([{ productId: "p1", quantity: 1.5, unitPrice: 25 }]))).toMatch(/whole-number/i);
});

test.each([undefined, null, "invalid"])("a missing or invalid price (%s) blocks checkout rather than becoming zero", (unitPrice) => {
  const state = reducer({ items: [] }, addToCart({ productId: "p1", unitPrice }));
  expect(getCartError(resolveCartItems(state.items))).toMatch(/price/i);
});
