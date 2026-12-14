import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { Icon, CategoryIcon } from '../ui/Icons';
import { hardwareMenu, homelabMenu, menuIconByName, menuSlugByName, ENABLED_CATEGORY_SLUGS } from '../../features/categories/data/categories';
import { selectFavoriteCount } from '../../features/favorites/favoritesSlice';
import { useAuth } from '../../features/auth/AuthContext';

function categoryHref(name, fallback) {
  const slug = menuSlugByName[name];
  return slug && ENABLED_CATEGORY_SLUGS.includes(slug) ? `/category/${slug}` : fallback;
}

function DropdownLink({ name, fallback, children }) {
  const href = categoryHref(name, fallback);
  return href.startsWith('/') ? <Link to={href}>{children}</Link> : <a href={href}>{children}</a>;
}

function NavDropdown({ label, anchor, items, className = '' }) {
  return (
    <div className="nav-item">
      <a href={anchor}>{label} <span className="nav-chevron"><Icon name="chevron" /></span></a>
      <div className={`nav-dropdown ${className}`}>
        <div className="dropdown-grid">
          {items.map((item) => (
            <DropdownLink key={item} name={item} fallback={anchor}>
              <span className="dropdown-icon"><CategoryIcon name={menuIconByName[item]} /></span>{item}
            </DropdownLink>
          ))}
        </div>
        <div className="dropdown-footer"><a href={anchor}>All hardware</a><a href={anchor}>Price index</a></div>
      </div>
    </div>
  );
}

export default function Header() {
  const favoriteCount = useSelector(selectFavoriteCount);
  const { role, isLoggedIn, isAdmin, openLogin, logout } = useAuth();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');

  const submitSearch = (event) => {
    event.preventDefault();
    const q = searchTerm.trim();
    if (!q) return;
    navigate(`/search?q=${encodeURIComponent(q)}`);
  };

  return (
    <header className="site-header">
      <Link className="brand" to="/"><span className="brand-mark">V<span>S</span></span><b>VANTASPEC</b></Link>
      <nav className="main-nav" aria-label="Main navigation">
        <NavDropdown label="HARDWARE" anchor="#hardware" items={hardwareMenu} />
        <NavDropdown label="HOMELAB" anchor="#homelab" items={homelabMenu} className="homelab-dropdown" />
        <a className="deals-link" href="#deals">DEALS</a>
      </nav>
      <form className="header-search" role="search" onSubmit={submitSearch}>
        <Icon name="search" />
        <input aria-label="Search hardware" placeholder="Search hardware..." value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} />
      </form>
      <div className="header-actions">
        {isAdmin && <Link className="admin-link" to="/admin/products">Admin</Link>}
        <Link className="header-icon" to="/liked" aria-label={isLoggedIn && favoriteCount > 0 ? `Liked products (${favoriteCount})` : 'Liked products'}>
          <Icon name="heart" />
          {isLoggedIn && favoriteCount > 0 && <span className="header-count">{favoriteCount > 99 ? '99+' : favoriteCount}</span>}
        </Link>
        <span className="header-cart" aria-label="Cart" title="Cart coming soon"><Icon name="cart" /></span>
      </div>
      {isLoggedIn ? (
        <button type="button" className="sign-in" onClick={logout} title="Sign out">
          <Icon name="user" /><span>{role === 'admin' ? 'Admin' : 'Demo customer'}</span>
        </button>
      ) : (
        <button type="button" className="sign-in" onClick={openLogin}>
          <Icon name="user" /><span>Sign in</span>
        </button>
      )}
    </header>
  );
}
