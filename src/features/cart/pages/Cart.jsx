import { useState } from "react";
import { selectCommerceProducts } from "../../products/commerceSelectors";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { clearCart, formatPrice, removeFromCart, selectCartItems, updateQuantity } from "../cartSlice";
import { cartTotal, getCartError, resolveCartItems } from "../cartHelpers";

export default function Cart() {
  const savedItems = useSelector(selectCartItems);
  const products = useSelector(selectCommerceProducts);
  const dispatch = useDispatch();
  const [error, setError] = useState("");
  const items = resolveCartItems(savedItems, products);
  const stockError = getCartError(items);

  function changeQuantity(item, value) {
    const quantity = Number(value);
    const message = getCartError([{ ...item, quantity }]);
    setError(message);
    if (!message) dispatch(updateQuantity({ productId: item.productId, quantity }));
  }

  return (
    <main data-commerce id="shopping-cart">
      <nav aria-label="Shop navigation"><Link to="/products">Continue shopping</Link><Link to="/my-orders">My orders</Link></nav>
      <header><h1>Shopping cart</h1><p>Review your gear before checkout.</p></header>
      <div role="alert">{error || stockError}</div>
      {!items.length ? <section><h2>Your cart is empty.</h2><p>Find your next upgrade in the catalogue.</p><Link to="/products">Browse products</Link></section> : (
        <div className="commerce-columns">
          <section aria-label="Cart items">
            <ul className="commerce-items">{items.map((item) => (
              <li key={item.productId}>
                {item.image && <img src={item.image} alt="" width="80" height="80" />}
                <div><Link to={`/products/${encodeURIComponent(item.slug || item.productId)}`}>{item.productName}</Link><p>{formatPrice(item.unitPrice)} each</p>
                  <label>Quantity
                    <input aria-label={`Quantity for ${item.productName}`} type="number" min="1" step="1" max={item.stock ?? undefined} value={item.quantity} onChange={(event) => changeQuantity(item, event.target.value)} />
                  </label>
                  {item.stock !== null && <p>{item.stock} in stock</p>}
                </div>
                <div><p>{formatPrice(item.unitPrice * item.quantity)}</p>
                  <button type="button" onClick={() => { dispatch(removeFromCart(item.productId)); setError(""); }}>Remove</button>
                </div>
              </li>
            ))}</ul>
            <button type="button" onClick={() => { if (window.confirm("Clear your cart?")) { dispatch(clearCart()); setError(""); } }}>Clear cart</button>
          </section>
          <aside aria-labelledby="cart-summary-title">
            <h2 id="cart-summary-title">Order summary</h2>
            <p>{items.reduce((sum, item) => sum + item.quantity, 0)} items</p>
            <p className="commerce-total">Total <strong>{formatPrice(cartTotal(items))}</strong></p>
            <p>Shipping: free. No payment is collected in this demo.</p>
            {!stockError ? <Link className="commerce-primary" to="/checkout">Checkout</Link> : <p>Resolve the cart issues before checkout.</p>}
          </aside>
        </div>
      )}
    </main>
  );
}
