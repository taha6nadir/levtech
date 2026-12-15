import { notify } from '../../../components/common/notify';
import { useRef, useState } from "react";
import { selectCommerceProducts } from "../../products/commerceSelectors";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { clearCart, formatPrice, selectCartItems } from "../cartSlice";
import { cartTotal, getCartError, resolveCartItems } from "../cartHelpers";
import { placeOrder } from "../../orders/ordersSlice";

export default function Checkout() {
  const user = useSelector((state) => state.users.users.find((entry) => entry.id === state.auth.user?.id));
  const savedItems = useSelector(selectCartItems);
  const products = useSelector(selectCommerceProducts);
  const items = resolveCartItems(savedItems, products);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const submitted = useRef(false);
  const [error, setError] = useState("");
  const [shipping, setShipping] = useState({
    fullName: `${user?.firstName || ""} ${user?.lastName || ""}`.trim(), phone: "", city: "", address: "",
  });
  const cartError = getCartError(items);

  function submitOrder(event) {
    event.preventDefault();
    if (submitted.current) return;
    const shippingAddress = Object.fromEntries(Object.entries(shipping).map(([key, value]) => [key, value.trim()]));
    if (Object.values(shippingAddress).some((value) => !value)) {
      setError("Fill in all shipping address fields.");
      return;
    }
    if (!/^[+\d][\d\s().-]{5,24}$/.test(shippingAddress.phone)) {
      setError("Enter a valid phone number.");
      return;
    }
    if (!items.length || cartError || !user?.isActive) {
      setError(cartError || "Your cart is empty or your account is unavailable.");
      return;
    }
    const id = crypto.randomUUID();
    submitted.current = true;
    try {
      dispatch(placeOrder({
        id, userId: user.id,
        items: items.map(({ productId, productName, image, unitPrice, quantity }) => ({ productId, productName, image, unitPrice, quantity })),
        totalAmount: cartTotal(items), status: "Pending", shippingAddress, createdAt: new Date().toISOString(),
      }));
      notify('Order placed');
    } catch (error) {
      submitted.current = false;
      setError("Could not save your order. Check browser storage availability and try again. Your cart has been kept.");
      return;
    }
    // Once the order is saved, never offer a retry that could duplicate it.
    let cartClearFailed = false;
    try {
      dispatch(clearCart());
      notify('Cart cleared');
    } catch (error) {
      cartClearFailed = true;
    }
    navigate(`/my-orders/${id}`, { replace: true, state: { orderPlaced: true, cartClearFailed } });
  }

  function changeField(event) {
    const { name, value } = event.target;
    setShipping((current) => ({ ...current, [name]: value }));
  }

  return (
    <main data-commerce id="checkout">
      <nav aria-label="Checkout navigation"><Link to="/cart">Back to cart</Link><Link to="/products">Continue shopping</Link></nav>
      <header><h1>Checkout</h1><p>Where should we send your order?</p></header>
      <div id="checkout-error" role="alert">{error || cartError}</div>
      {!items.length ? <section><h2>Your cart is empty.</h2><Link to="/products">Browse products</Link></section> : (
        <div className="commerce-columns">
          <section aria-labelledby="shipping-title">
            <h2 id="shipping-title">Shipping address</h2>
            <form onSubmit={submitOrder} aria-describedby="checkout-error" noValidate>
              <label>Full name<input name="fullName" autoComplete="name" value={shipping.fullName} onChange={changeField} required /></label>
              <label>Phone<input name="phone" type="tel" autoComplete="tel" value={shipping.phone} onChange={changeField} required /></label>
              <label>City<input name="city" autoComplete="address-level2" value={shipping.city} onChange={changeField} required /></label>
              <label>Address<textarea name="address" autoComplete="street-address" rows="3" value={shipping.address} onChange={changeField} required /></label>
              <p>This is a demo order. No payment details are required or collected.</p>
              <button type="submit" disabled={Boolean(cartError)}>Place order</button>
            </form>
          </section>
          <aside aria-labelledby="checkout-summary-title">
            <h2 id="checkout-summary-title">Your order</h2>
            <ul>{items.map((item) => <li key={item.productId}>{item.productName} × {item.quantity} — {formatPrice(item.unitPrice * item.quantity)}</li>)}</ul>
            <p>Shipping: free</p>
            <p className="commerce-total">Total <strong>{formatPrice(cartTotal(items))}</strong></p>
          </aside>
        </div>
      )}
    </main>
  );
}
