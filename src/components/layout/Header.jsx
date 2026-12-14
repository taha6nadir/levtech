import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import logo from '../../assets/levtech-logo.svg';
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
  const [menuOpen,setMenuOpen]=useState(false);
  const {pathname,search}=useLocation();
  useEffect(()=>setMenuOpen(false),[pathname,search]);
  return <header className="site-header">
    <Link className="brand" to="/"><img src={logo} alt="LevTech"/></Link>
    <button className="mobile-menu-toggle" type="button" aria-label="Toggle navigation" aria-expanded={menuOpen} aria-controls="mobile-navigation" onClick={()=>setMenuOpen(v=>!v)}>{menuOpen?"✕":"☰"}</button>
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
    {menuOpen && <nav id="mobile-navigation" className="mobile-navigation" aria-label="Mobile navigation"><Link to="/">Home</Link><Link to="/products">Products</Link><Link to="/about">About</Link>{isAdmin?<Link to="/admin">Administration</Link>:<><Link to="/cart">Cart ({cartCount})</Link><Link to="/liked">Favorites ({favoriteCount})</Link></>}{isLoggedIn?<><Link to="/profile">Profile</Link>{!isAdmin&&<Link to="/my-orders">My orders</Link>}<button onClick={()=>{setMenuOpen(false);logout();}}>Sign out</button></>:<Link to="/login">Sign in</Link>}</nav>}
  </header>;
}
