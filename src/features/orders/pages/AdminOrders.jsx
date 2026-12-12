import { useState } from "react";
import { useSelector } from "react-redux";
import { ORDER_STATUSES, selectOrders } from "../ordersSlice";
import OrderTable from "../components/OrderTable";
import AdminNavigation from "../../categories/components/AdminNavigation";

export default function AdminOrders() {
  const orders = useSelector(selectOrders);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const matching = orders.filter((order) =>
    (!status || order.status === status) &&
    `${order.id} ${order.userId} ${order.shippingAddress.fullName}`.toLowerCase().includes(query)
  );
  return (
    <main data-commerce id="admin-orders">
      <AdminNavigation />
      <header><h1>Manage orders</h1><p>Review customer orders and keep deliveries on track.</p></header>
      <div className="commerce-toolbar">
        <label>Search orders<input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Order ID or customer" /></label>
        <label>Filter by status<select value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">All statuses</option>{ORDER_STATUSES.map((entry) => <option key={entry}>{entry}</option>)}
        </select></label>
      </div>
      <OrderTable orders={matching} admin />
      {!matching.length && <p>No orders match these filters.</p>}
    </main>
  );
}
