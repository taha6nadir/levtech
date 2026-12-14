import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, Route, Routes } from 'react-router-dom';
import './styles/home.css';
import './styles/products.css';
import './styles/levtech-theme.css';
import Header from './components/layout/Header';
import NotFound from './components/common/NotFound';
import HomePage from './features/categories/pages/HomePage';
import CategoryPage from './features/products/pages/CategoryPage';
import ProductDetailPage from './features/products/pages/ProductDetailPage';
import SearchPage from './features/products/pages/SearchPage';
import LikedPage from './features/favorites/pages/LikedPage';
import AdminProductsPage from './features/admin/pages/AdminProductsPage';
import Login from './features/auth/pages/Login';
import { Register } from './features/auth/pages/register';
import ForgotPassword from './features/auth/pages/ForgotPassword';
import ProtectedRoute from './features/auth/components/ProtectedRoute';
import Profile from './features/users/pages/Profile';
import ManageUsers from './features/users/pages/ManageUsers';
import Cart from './features/cart/pages/Cart';
import Checkout from './features/cart/pages/Checkout';
import AdminCategories from './features/categories/pages/AdminCategories';
import MyOrders from './features/orders/pages/MyOrders';
import OrderDetails from './features/orders/pages/OrderDetails';
import AdminOrders from './features/orders/pages/AdminOrders';
import AdminOrderDetails from './features/orders/pages/AdminOrderDetails';
import AdminNavigation from './features/categories/components/AdminNavigation';
import { loadCategories } from './features/categories/categoriesSlice';

function Shop({ children }) {
  return <div className="home-page"><Header />{children}</div>;
}
function About() {
  return <section className="products-page"><h1>About LevTech</h1><p>Discover computer hardware and gaming accessories with product information and retailer prices from VantaSpec. Browse, compare and build a shopping cart. Checkout is a school-project simulation, not a real purchase.</p><Link to="/products">Explore products</Link></section>;
}
function AdminDashboard() {
  const orders = useSelector(state => state.orders.orders);
  const users = useSelector(state => state.users.users);
  const categories = useSelector(state => state.categories.categories);
  const sales = orders.filter(o => o.status !== 'Cancelled').reduce((sum,o) => sum + Number(o.totalAmount || 0),0);
  return <main data-commerce><AdminNavigation/><header><h1>Admin dashboard</h1><p>LevTech demo store overview</p></header><section><h2>Overview</h2><p>Orders: {orders.length}</p><p>Customers: {users.filter(u => u.role === 'customer').length}</p><p>Categories: {categories.length}</p><p>Demo order value: £{sales.toFixed(2)}</p></section><section><h2>Recent orders</h2>{orders.slice(0,5).map(o => <p key={o.id}><Link to={'/admin/orders/'+o.id}>{o.id}</Link> — {o.status}</p>)}</section></main>;
}
export default function App() {
  const dispatch = useDispatch();
  useEffect(() => { dispatch(loadCategories()); }, [dispatch]);
  return <Routes>
    <Route path="/" element={<Shop><HomePage/></Shop>}/>
    <Route path="/products" element={<Shop><SearchPage/></Shop>}/>
    <Route path="/search" element={<Shop><SearchPage/></Shop>}/>
    <Route path="/category/:slug" element={<Shop><CategoryPage/></Shop>}/>
    <Route path="/products/:id" element={<Shop><ProductDetailPage/></Shop>}/>
    <Route path="/product/:slug" element={<Shop><ProductDetailPage/></Shop>}/>
    <Route path="/liked" element={<Shop><LikedPage/></Shop>}/>
    <Route path="/about" element={<Shop><About/></Shop>}/>
    <Route path="/cart" element={<Cart/>}/>
    <Route path="/login" element={<Login/>}/>
    <Route path="/register" element={<Register/>}/>
    <Route path="/forgot-password" element={<ForgotPassword/>}/>
    <Route element={<ProtectedRoute/>}>
      <Route path="/checkout" element={<Checkout/>}/>
      <Route path="/my-orders" element={<MyOrders/>}/>
      <Route path="/my-orders/:id" element={<OrderDetails/>}/>
      <Route path="/profile" element={<Shop><Profile/></Shop>}/>
    </Route>
    <Route element={<ProtectedRoute role="admin"/>}>
      <Route path="/admin" element={<AdminDashboard/>}/>
      <Route path="/admin/products" element={<Shop><AdminProductsPage/></Shop>}/>
      <Route path="/admin/categories" element={<AdminCategories/>}/>
      <Route path="/admin/orders" element={<AdminOrders/>}/>
      <Route path="/admin/orders/:id" element={<AdminOrderDetails/>}/>
      <Route path="/admin/users" element={<ManageUsers/>}/>
    </Route>
    <Route path="*" element={<Shop><NotFound/></Shop>}/>
  </Routes>;
}
