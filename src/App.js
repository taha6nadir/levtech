import { Link, Route, Routes } from 'react-router-dom';
import './styles/home.css';
import './styles/products.css';
import Header from './components/layout/Header';
import HomePage from './features/categories/pages/HomePage';
import CpusPage from './features/products/pages/CpusPage';
import LikedPage from './features/favorites/pages/LikedPage';
import AdminProductsPage from './features/admin/pages/AdminProductsPage';
import RequireRole from './components/common/RequireRole';
import { AuthProvider } from './features/auth/AuthContext';
import LoginModal from './features/auth/LoginModal';

function Garland() {
  return <div className="garland" aria-hidden="true"><div className="wire" />{Array.from({ length: 42 }, (_, i) => <span className={`bulb bulb-${i % 4}`} key={i} />)}</div>;
}

function NotFound() {
  return (
    <section className="products-page">
      <div className="products-message">
        <h2>Page not found</h2>
        <p>That category isn&apos;t available yet. Only CPUs are wired up for now.</p>
        <Link to="/">Back to home</Link>
      </div>
    </section>
  );
}

function App() {
  return (
    <AuthProvider>
      <div className="home-page">
        <Header />
        <Garland />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/category/cpus" element={<CpusPage />} />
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
