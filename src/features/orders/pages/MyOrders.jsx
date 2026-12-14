import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { selectOrders } from "../ordersSlice";
import { Icon } from "../../../components/ui/Icons";
import { formatDate, formatPrice } from "../ordersSlice";

export default function MyOrders() {
  const userId = useSelector((state) => state.auth.user?.id);
  const orders = useSelector(selectOrders).filter((order) => order.userId === userId);
  return (
    <main data-commerce id="my-orders" className="customer-page">
      <nav className="customer-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><span>/</span><Link to="/profile">My account</Link><span>/</span><span>Orders</span></nav>
      <header className="customer-heading"><div><span className="customer-eyebrow">MY ACCOUNT</span><h1>My orders</h1><p>Review your order history and track the status of your demo orders.</p></div><Link className="customer-secondary" to="/products">Continue shopping →</Link></header>
      {orders.length ? <div className="customer-order-grid">{orders.map(order=><article className="customer-order-card" key={order.id}><div className="customer-order-top"><div><small>ORDER</small><h2>#{order.id.slice(0,8).toUpperCase()}</h2><p>{formatDate(order.createdAt)}</p></div><span className="commerce-badge" data-status={order.status}>{order.status}</span></div><div className="customer-order-preview">{order.items.slice(0,3).map(item=><div key={item.productId} className="customer-order-image">{item.image?<img src={item.image} alt={item.productName}/>:<Icon name="cart"/>}</div>)}{order.items.length>3&&<span>+{order.items.length-3}</span>}</div><div className="customer-order-bottom"><div><small>{order.items.reduce((sum,item)=>sum+item.quantity,0)} items</small><strong>{formatPrice(order.totalAmount)}</strong></div><Link className="customer-secondary" to={`/my-orders/${order.id}`}>View details →</Link></div></article>)}</div>:<section className="customer-empty"><span className="customer-empty-icon"><Icon name="cart"/></span><h2>No orders yet.</h2><p>Your order history will appear here after you complete a checkout.</p><Link className="customer-primary" to="/products">Explore products</Link></section>}
    </main>
  );
}
