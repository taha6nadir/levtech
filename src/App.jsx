import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, Route, Routes, Navigate, Outlet } from 'react-router-dom';
import './styles/home.css';
import './styles/products.css';
import './styles/levtech-theme.css';
import './styles/customer-pages.css';
import './styles/administration.css';
import AdminLayout from './components/layout/AdminLayout';
import About from './components/common/About';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import Feedback from './components/common/Feedback';
import './styles/finishing.css';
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
import { loadCategories } from './features/categories/categoriesSlice';

function Shop({ children }) {
  return <div className="home-page"><Header />{children}<Footer /></div>;
}
function AdminDashboard() {
  const orders = useSelector(s=>s.orders.orders);
  const users = useSelector(s=>s.users.users);
  const categories = useSelector(s=>s.categories.categories);
  const catalog = useSelector(s=>s.catalog);
  const active = orders.filter(o=>o.status!=='Cancelled');
  const stats = [
    ['Orders', orders.length, '/admin/orders', 'All demo orders'],
    ['Customers', users.filter(u=>u.role==='customer').length, '/admin/users', 'Registered customers'],
    ['Categories', categories.length, '/admin/categories', 'Available categories'],
    ['Order value', '£'+active.reduce((sum,o)=>sum+Number(o.totalAmount||0),0).toFixed(2), '/admin/orders', 'Excluding cancelled orders']
  ];
  return <main className="admin-dashboard"><header className="admin-page-heading"><div><span className="admin-kicker">STORE OVERVIEW</span><h1>Dashboard</h1><p>Monitor your LevTech store and manage its catalogue.</p></div><Link className="admin-primary" to="/admin/products">Manage products →</Link></header>
    <div className="admin-stats">{stats.map(([label,value,to,note])=><Link key={label} to={to}><span>{label}</span><strong>{value}</strong><small>{note}</small></Link>)}</div>
    <div className="admin-dashboard-grid"><section className="admin-panel"><h2>Recent orders</h2>{orders.length?orders.slice(0,5).map(o=><Link className="admin-recent-row" key={o.id} to={'/admin/orders/'+o.id}><span>#{o.id.slice(0,8).toUpperCase()}<small>{o.status}</small></span><strong>£{Number(o.totalAmount||0).toFixed(2)}</strong></Link>):<p className="admin-empty-state">No orders yet. Customer orders will appear here.</p>}<Link className="admin-panel-link" to="/admin/orders">View all orders →</Link></section>
    <section className="admin-panel"><h2>Catalogue activity</h2><div className="admin-recent-row"><span>Locally added products</span><strong>{catalog.created.length}</strong></div><div className="admin-recent-row"><span>Modified API products</span><strong>{Object.keys(catalog.edits).length}</strong></div><div className="admin-recent-row"><span>Hidden products</span><strong>{catalog.deleted.length}</strong></div><Link className="admin-panel-link" to="/admin/products">Open catalogue →</Link></section></div></main>;
}
function NonAdminShopActions(){
  const isAdmin=useSelector(s=>s.users.users.some(u=>u.id===s.auth.user?.id && u.isActive && u.role==='admin'));
  return isAdmin?<Navigate to="/admin" replace/>:<Outlet/>;
}
export default function App() {
  const dispatch = useDispatch();
  useEffect(() => { dispatch(loadCategories()); }, [dispatch]);
  return <><Feedback/><Routes>
    <Route path="/" element={<Shop><HomePage/></Shop>}/>
    <Route path="/products" element={<Shop><SearchPage/></Shop>}/>
    <Route path="/search" element={<Shop><SearchPage/></Shop>}/>
    <Route path="/category/:slug" element={<Shop><CategoryPage/></Shop>}/>
    <Route path="/products/:id" element={<Shop><ProductDetailPage/></Shop>}/>
    <Route path="/product/:slug" element={<Shop><ProductDetailPage/></Shop>}/>
    <Route element={<NonAdminShopActions/>}><Route path="/liked" element={<Shop><LikedPage/></Shop>}/></Route>
    <Route path="/about" element={<Shop><About/></Shop>}/>
    <Route element={<NonAdminShopActions/>}><Route path="/cart" element={<Shop><Cart/></Shop>}/></Route>
    <Route path="/login" element={<Login/>}/>
    <Route path="/register" element={<Register/>}/>
    <Route path="/forgot-password" element={<ForgotPassword/>}/>
    <Route element={<ProtectedRoute role="customer"/>}>
      <Route path="/checkout" element={<Shop><Checkout/></Shop>}/>
      <Route path="/my-orders" element={<Shop><MyOrders/></Shop>}/>
      <Route path="/my-orders/:id" element={<Shop><OrderDetails/></Shop>}/>
    </Route>
    <Route element={<ProtectedRoute/>}><Route path="/profile" element={<Shop><Profile/></Shop>}/></Route>
    <Route element={<ProtectedRoute role="admin"/>}>
      <Route element={<AdminLayout/>}>
      <Route path="/admin" element={<AdminDashboard/>}/>
      <Route path="/admin/products" element={<AdminProductsPage/>}/>
      <Route path="/admin/categories" element={<AdminCategories/>}/>
      <Route path="/admin/orders" element={<AdminOrders/>}/>
      <Route path="/admin/orders/:id" element={<AdminOrderDetails/>}/>
      <Route path="/admin/users" element={<ManageUsers/>}/>
      </Route>
    </Route>
    <Route path="*" element={<Shop><NotFound/></Shop>}/>
  </Routes></>;
}
