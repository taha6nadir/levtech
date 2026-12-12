import { NavLink } from "react-router-dom";

export default function AdminNavigation() {
  return (
    <nav aria-label="Admin navigation">
      <NavLink to="/admin" end>Dashboard</NavLink>
      <NavLink to="/admin/products">Products</NavLink>
      <NavLink to="/admin/categories">Categories</NavLink>
      <NavLink to="/admin/orders">Orders</NavLink>
      <NavLink to="/admin/users">Users</NavLink>
      <NavLink to="/products">Back to shop</NavLink>
    </nav>
  );
}
