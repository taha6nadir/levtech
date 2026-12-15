import { notify } from '../../../components/common/notify';
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { cancelOrder, deleteOrder, formatDate, formatPrice, ORDER_STATUSES, selectOrderById, updateOrderStatus } from "../ordersSlice";
import AdminNavigation from "../../categories/components/AdminNavigation";

// Both routes share the immutable purchase view. Admin controls are enabled only
// by the admin route component, behind ProtectedRoute role="admin".
export function OrderDetailPage({ admin = false }) {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const userId = useSelector((state) => state.auth.user?.id);
  const savedOrder = useSelector((state) => selectOrderById(state, id));
  const order = savedOrder && (admin || savedOrder.userId === userId) ? savedOrder : null;
  const back = admin ? "/admin/orders" : "/my-orders";

  if (!order) {
    return <main data-commerce><h1>Order not found</h1><p>This order is unavailable.</p><Link to={back}>Back to orders</Link></main>;
  }
  const shipping = order.shippingAddress;
  const canCancel = order.status !== "Delivered" && order.status !== "Cancelled";

  function removeOrder() {
    if (window.confirm(`Permanently delete order ${order.id}?`)) {
      dispatch(deleteOrder(order.id));
      notify('Order deleted');
      navigate(back, { replace: true });
    }
  }

  return (
    <main data-commerce className={admin ? undefined : "customer-page"} id={admin ? "admin-order-details" : "order-details"}>
      {admin ? <AdminNavigation /> : <nav aria-label="Order navigation"><Link to={back}>Back to orders</Link><Link to="/products">Continue shopping</Link></nav>}
      <header><h1>Order details</h1><p className="commerce-order-id">{order.id}</p></header>
      {!admin && location.state?.orderPlaced && <p role="status">Order placed. Thank you for shopping with LevTech.</p>}
      {!admin && location.state?.cartClearFailed && <p role="alert">Your order was saved, but your cart could not be cleared. Clear it before shopping again to avoid ordering these items twice.</p>}
      <div className="commerce-toolbar">
        <p>Placed {formatDate(order.createdAt)}</p>
        <span className="commerce-badge" data-status={order.status}>{order.status}</span>
      </div>
      <div className="commerce-columns">
        <section aria-labelledby="order-items-title">
          <h2 id="order-items-title">Items ordered</h2>
          <ul className="commerce-items">{order.items.map((item) => <li key={item.productId}>
            {item.image && <img src={item.image} alt="" width="80" height="80" />}
            <div><h3>{item.productName}</h3><p>{item.quantity} × {formatPrice(item.unitPrice)}</p></div>
            <p>{formatPrice(item.unitPrice * item.quantity)}</p>
          </li>)}</ul>
          <p className="commerce-total">Total <strong>{formatPrice(order.totalAmount)}</strong></p>
        </section>
        <aside aria-labelledby="shipping-title">
          <h2 id="shipping-title">Shipping address</h2>
          <address>{shipping.fullName}<br />{shipping.address}<br />{shipping.city}<br />{shipping.phone}</address>
          {admin && <p>Customer ID: {order.userId}</p>}
          {admin && <label>Order status<select value={order.status} onChange={(event) => { dispatch(updateOrderStatus({ id: order.id, status: event.target.value })); notify('Order updated'); }}>
            {ORDER_STATUSES.map((status) => <option key={status}>{status}</option>)}
          </select></label>}
          <div className="commerce-actions">
            {canCancel && <button type="button" onClick={() => { if (window.confirm(`Cancel order ${order.id}?`)) { dispatch(cancelOrder(order.id)); notify('Order cancelled'); } }}>Cancel order</button>}
            {admin && <button type="button" onClick={removeOrder}>Delete order</button>}
          </div>
        </aside>
      </div>
    </main>
  );
}

export default function OrderDetails() {
  return <OrderDetailPage />;
}
