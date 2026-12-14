import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { Icon } from '../ui/Icons';
import { selectFavoriteCount } from '../../features/favorites/favoritesSlice';
import { selectCartCount } from '../../features/cart/cartSlice';
import { useAuth } from '../../features/auth/AuthContext';
export default function Header() {
  const favoriteCount = useSelector(selectFavoriteCount);
  const cartCount = useSelector(selectCartCount);
  const { isLoggedIn, isAdmin, openLogin, logout } = useAuth();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  return <header className="site-header">
    <Link className="brand" to="/"><b>LEVTECH</b></Link>
    <nav className="main-nav" aria-label="Main navigation">
      <Link to="/products">Products</Link><Link to="/about">About</Link>
      {isAdmin && <Link className="administration-link" to="/admin">Administration</Link>}
    </nav>
    <form className="header-search" role="search" onSubmit={e => {e.preventDefault();navigate('/products?q='+encodeURIComponent(searchTerm.trim()));}}>
      <Icon name="search"/><input aria-label="Search hardware" placeholder="Search hardware..." value={searchTerm} onChange={e=>setSearchTerm(e.target.value)}/>
    </form>
    <div className="header-actions">
      {!isAdmin && <Link className="header-icon" to="/liked" aria-label={'Liked products ('+favoriteCount+')'}><Icon name="heart"/></Link>}
      {!isAdmin && <Link className="header-icon" to="/cart" aria-label={'Cart ('+cartCount+')'}><Icon name="cart"/>{cartCount > 0 && <span className="header-count">{cartCount}</span>}</Link>}
    </div>
    {isLoggedIn ? <div className="account-links"><Link to="/profile">Profile</Link>{!isAdmin && <Link to="/my-orders">Orders</Link>}<button type="button" className="sign-in" onClick={logout}>Sign out</button></div> : <button type="button" className="sign-in" onClick={openLogin}><Icon name="user"/>Sign in</button>}
  </header>;
}
