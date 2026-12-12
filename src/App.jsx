import { Link, Route, Routes } from "react-router-dom";

import Login from "./features/auth/pages/Login";
import { Register } from "./features/auth/pages/register";
import ForgotPassword from "./features/auth/pages/ForgotPassword";
import ProtectedRoute from "./features/auth/components/ProtectedRoute";
import Profile from "./features/users/pages/Profile";
import ManageUsers from "./features/users/pages/ManageUsers";
import Cart from "./features/cart/pages/Cart";
import Checkout from "./features/cart/pages/Checkout";
import AdminCategories from "./features/categories/pages/AdminCategories";
import MyOrders from "./features/orders/pages/MyOrders";
import OrderDetails from "./features/orders/pages/OrderDetails";
import AdminOrders from "./features/orders/pages/AdminOrders";
import AdminOrderDetails from "./features/orders/pages/AdminOrderDetails";

// Temporary stand-in for feature pages that are not built yet. Replace each
// element with the real page component as the owning developer delivers it.
function Pending({ title }) {
  return (
    <main>
      <h1>{title}</h1>
      <p>This page is not implemented yet.</p>
    </main>
  );
}

function NotFound() {
  return (
    <main>
      <h1>Page not found</h1>
      <p>The page you are looking for does not exist.</p>
      <Link to="/">Back to home</Link>
    </main>
  );
}

export default function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<Pending title="Home" />} />
      <Route path="/products" element={<Pending title="Products" />} />
      <Route path="/products/:id" element={<Pending title="Product details" />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/about" element={<Pending title="About" />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Authenticated customer routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/my-orders" element={<MyOrders />} />
        <Route path="/my-orders/:id" element={<OrderDetails />} />
        <Route path="/profile" element={<Profile />} />
      </Route>

      {/* Admin routes */}
      <Route element={<ProtectedRoute role="admin" />}>
        <Route path="/admin" element={<Pending title="Admin dashboard" />} />
        <Route path="/admin/products" element={<Pending title="Manage products" />} />
        <Route path="/admin/categories" element={<AdminCategories />} />
        <Route path="/admin/orders" element={<AdminOrders />} />
        <Route path="/admin/orders/:id" element={<AdminOrderDetails />} />
        <Route path="/admin/users" element={<ManageUsers />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
