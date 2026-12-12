import { Link } from "react-router-dom";
import { formatDate, formatPrice } from "../ordersSlice";

export default function OrderTable({ orders, admin = false }) {
  return (
    <div className="commerce-table">
      <table>
        <caption>{orders.length} orders</caption>
        <thead><tr>
          <th scope="col">Order</th><th scope="col">Date</th>
          {admin && <th scope="col">Customer</th>}
          <th scope="col">Status</th><th scope="col">Total</th>
        </tr></thead>
        <tbody>{orders.map((order) => <tr key={order.id}>
          <td><Link to={`${admin ? "/admin/orders" : "/my-orders"}/${order.id}`}>{order.id}</Link></td>
          <td>{formatDate(order.createdAt)}</td>
          {admin && <td>{order.shippingAddress.fullName}<br /><small>{order.userId}</small></td>}
          <td><span className="commerce-badge" data-status={order.status}>{order.status}</span></td>
          <td>{formatPrice(order.totalAmount)}</td>
        </tr>)}</tbody>
      </table>
    </div>
  );
}
