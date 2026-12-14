import { Route, Routes } from 'react-router-dom';
import './styles/home.css';
import './styles/products.css';
import Header from './components/layout/Header';
import NotFound from './components/common/NotFound';
import HomePage from './features/categories/pages/HomePage';
import CategoryPage from './features/products/pages/CategoryPage';
import ProductDetailPage from './features/products/pages/ProductDetailPage';
import SearchPage from './features/products/pages/SearchPage';
import LikedPage from './features/favorites/pages/LikedPage';
import AdminProductsPage from './features/admin/pages/AdminProductsPage';
import RequireRole from './components/common/RequireRole';
import { AuthProvider } from './features/auth/AuthContext';
import LoginModal from './features/auth/LoginModal';

function Garland() {
  return <div className="garland" aria-hidden="true"><div className="wire" />{Array.from({ length: 42 }, (_, i) => <span className={`bulb bulb-${i % 4}`} key={i} />)}</div>;
}

function App() {
  return (
    <AuthProvider>
      <div className="home-page">
        <Header />
        <Garland />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/category/:slug" element={<CategoryPage />} />
          <Route path="/product/:slug" element={<ProductDetailPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/liked" element={<LikedPage />} />
          <Route path="/admin/products" element={<RequireRole role="admin"><AdminProductsPage /></RequireRole>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        <LoginModal />
      </div>
    </AuthProvider>
  );
}

export default App;
