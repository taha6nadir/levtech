import { NavLink, Link, Outlet, useLocation } from 'react-router-dom';
import dragon from '../../assets/levtech-dragon.svg';
import { useAuth } from '../../features/auth/AuthContext';
const links=[['Dashboard','/admin','▦'],['Products','/admin/products','▣'],['Categories','/admin/categories','▤'],['Orders','/admin/orders','▧'],['Users','/admin/users','♙']];
export default function AdminLayout(){
  const {user,logout}=useAuth();
  const {pathname}=useLocation();
  const title=links.find(([,to])=>to!=='/admin'&&pathname.startsWith(to))?.[0]||'Dashboard';
  return <div className="administration-shell home-page">
    <aside className="administration-sidebar"><Link to="/admin" className="administration-brand"><img className="administration-dragon" src={dragon} alt=""/><div><strong>LEVTECH</strong><small>Administration</small></div></Link><span className="administration-label">WORKSPACE</span><nav aria-label="Administration">{links.map(([label,to,icon])=><NavLink key={to} to={to} end={to==='/admin'}><span aria-hidden="true">{icon}</span>{label}</NavLink>)}</nav><div className="administration-sidebar-bottom"><Link to="/">← Back to store</Link><button type="button" onClick={logout}>Sign out</button></div></aside>
    <div className="administration-main"><header className="administration-topbar"><div><span>Administration</span><span aria-hidden="true"> / </span><strong>{title}</strong></div><Link to="/profile" className="administration-user"><span className="administration-avatar">{(user?.firstName?.[0]||'A').toUpperCase()}</span><div><strong>{user?.firstName} {user?.lastName}</strong><small>Administrator</small></div></Link></header><div className="admin-content"><Outlet/></div></div>
  </div>;
}
