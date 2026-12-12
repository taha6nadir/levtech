import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { selectOrders } from "../ordersSlice";
import OrderTable from "../components/OrderTable";

export default function MyOrders() {
  const userId = useSelector((state) => state.auth.user?.id);
  const orders = useSelector(selectOrders).filter((order) => order.userId === userId);
  return (
    <main data-commerce id="my-orders">
      <nav aria-label="Account navigation"><Link to="/products">Continue shopping</Link><Link to="/profile">My profile</Link><Link to="/cart">Cart</Link></nav>
      <header><h1>My orders</h1><p>Your LevTech order history, all in one place.</p></header>
      {orders.length ? <OrderTable orders={orders} /> : <section><h2>No orders yet.</h2><p>Your next setup starts here.</p><Link to="/products">Browse products</Link></section>}
    </main>
  );
}
