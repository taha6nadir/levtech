import { notify } from '../../../components/common/notify';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import ProductCard from '../../products/components/ProductCard';
import { clearFavorites, selectFavorites } from '../favoritesSlice';
import { useAuth } from '../../auth/AuthContext';
import '../../../styles/products.css';

export default function LikedPage() {
  const dispatch = useDispatch();
  const { isLoggedIn, openLogin } = useAuth();
  const items = useSelector(selectFavorites);

  if (!isLoggedIn) {
    return (
      <section className="products-page">
        <div className="products-heading">
          <div>
            <h1>Liked products</h1>
            <p>Sign in to see the products you have saved.</p>
          </div>
        </div>
        <div className="products-message favorites-signin">
          <h2>Sign in to see your liked products</h2>
          <p>Your likes are saved on this device. Log in to view them.</p>
          <div className="favorites-actions">
            <button type="button" className="liked-login" onClick={openLogin}>Log in</button>
            <Link className="customer-secondary" to="/products">Browse all products</Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="products-page">
      <div className="products-heading">
        <div>
          <h1>Liked products</h1>
          <p>Saved on this device and kept after a refresh.</p>
        </div>
        <div style={{display:"flex",gap:12,flexWrap:"wrap",alignItems:"center"}}>
          <Link className="customer-secondary" to="/products">Continue shopping →</Link>
          {items.length > 0 && <button type="button" className="liked-clear" onClick={() => { dispatch(clearFavorites()); notify('Favorites cleared'); }}>Clear all</button>}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="products-message">
          <h2>No liked products yet</h2>
          <p>Tap the heart on any product to save it here.</p>
          <Link to="/products">Browse all products</Link>
        </div>
      ) : (
        <div className="products-results">
          <div className="products-result-meta"><span><b>{items.length}</b> {items.length === 1 ? 'product' : 'products'}</span></div>
          <div className="product-grid">{items.map((product) => <ProductCard key={product.id} product={product} />)}</div>
        </div>
      )}
    </section>
  );
}
