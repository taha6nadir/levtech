import { notify } from '../../../components/common/notify';
import { useState } from "react";
import { selectCommerceProducts } from "../../products/commerceSelectors";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { Icon } from "../../../components/ui/Icons";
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

  const itemCount = items.reduce((sum,item)=>sum+item.quantity,0);
  return (
    <main data-commerce id="shopping-cart" className="customer-page">
      <nav className="customer-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><span>/</span><span>Shopping cart</span></nav>
      <header className="customer-heading"><div><span className="customer-eyebrow">YOUR SELECTION</span><h1>Shopping cart</h1><p>Review your components before checkout.</p></div><Link className="customer-secondary" to="/products">Continue shopping →</Link></header>
      <div role="alert">{error || stockError}</div>
      {!items.length ? <section className="customer-empty"><span className="customer-empty-icon"><Icon name="cart"/></span><h2>Your cart is empty.</h2><p>Find your next upgrade in the catalogue and add it to your cart.</p><Link className="customer-primary" to="/products">Browse products</Link></section> : (
        <div className="commerce-columns cart-layout">
          <section className="cart-panel" aria-label="Cart items">
            <div className="cart-panel-heading"><h2>Your items <span>{itemCount}</span></h2><button className="cart-text-button" type="button" onClick={()=>{if(window.confirm("Clear your cart?")){dispatch(clearCart());notify('Cart cleared');setError("");}}}>Clear cart</button></div>
            <ul className="commerce-items cart-items">{items.map(item=>(
              <li key={item.productId} className="cart-row">
                <Link className="cart-image" to={`/products/${encodeURIComponent(item.slug || item.productId)}`} aria-label={`View ${item.productName}`}>{item.image?<img src={item.image} alt=""/>:<Icon name="cart"/>}</Link>
                <div className="cart-item-details"><Link className="cart-item-name" to={`/products/${encodeURIComponent(item.slug || item.productId)}`}>{item.productName}</Link><p>{formatPrice(item.unitPrice)} each</p>{item.stock!==null&&<small>{item.stock} in stock</small>}
                  <div className="cart-quantity" aria-label="Quantity controls"><button type="button" aria-label={`Decrease quantity for ${item.productName}`} disabled={item.quantity<=1} onClick={()=>changeQuantity(item,item.quantity-1)}>−</button><input aria-label={`Quantity for ${item.productName}`} type="number" min="1" step="1" max={item.stock??undefined} value={item.quantity} onChange={event=>changeQuantity(item,event.target.value)}/><button type="button" aria-label={`Increase quantity for ${item.productName}`} disabled={item.stock!==null&&item.quantity>=item.stock} onClick={()=>changeQuantity(item,item.quantity+1)}>+</button></div>
                </div>
                <div className="cart-item-end"><strong>{formatPrice(item.unitPrice*item.quantity)}</strong><button type="button" className="cart-text-button" onClick={()=>{dispatch(removeFromCart(item.productId));notify('Removed from cart');setError("");}}>Remove</button></div>
              </li>
            ))}</ul>
          </section>
          <aside className="cart-summary" aria-labelledby="cart-summary-title"><h2 id="cart-summary-title">Order summary</h2><div className="cart-summary-line"><span>Subtotal ({itemCount} {itemCount===1?'item':'items'})</span><strong>{formatPrice(cartTotal(items))}</strong></div><div className="cart-summary-line"><span>Shipping</span><span className="cart-free">Free</span></div><p className="commerce-total">Total <strong>{formatPrice(cartTotal(items))}</strong></p>{!stockError?<Link className="commerce-primary" to="/checkout">Proceed to checkout →</Link>:<p role="alert">Resolve the cart issues before checkout.</p>}<p className="cart-demo-note">Demo checkout — no real payment is collected.</p></aside>
        </div>
      )}
    </main>
  );
}
