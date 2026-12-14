// Compatibility adapter for Developer 1's components. The Redux authentication
// from Developer 2 is the only source of identity; no selectable demo role.
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logout as logoutAction } from './AuthSlice';
export function useAuth() {
  const user = useSelector(state => state.users.users.find(u => u.id === state.auth.user?.id && u.isActive));
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const role = user?.role ?? null;
  return {
    user, role, isLoggedIn: Boolean(user), isCustomer: role === 'customer',
    isAdmin: role === 'admin', hasRole: name => role === name,
    openLogin: () => navigate('/login'),
    logout: () => { dispatch(logoutAction()); navigate('/'); },
  };
}
