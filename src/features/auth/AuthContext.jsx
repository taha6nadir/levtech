import { createContext, useCallback, useContext, useState } from 'react';

const ROLE_KEY = 'vantaspec:role';
const LEGACY_KEY = 'vantaspec:logged';
const ROLES = ['customer', 'admin'];

const AuthContext = createContext(null);

/** Reads the saved role, migrating anyone signed in with the old boolean flag. */
function readRole() {
  if (typeof window === 'undefined') return null;
  try {
    const stored = window.localStorage.getItem(ROLE_KEY);
    if (ROLES.includes(stored)) return stored;
    if (window.localStorage.getItem(LEGACY_KEY) === 'true') {
      window.localStorage.setItem(ROLE_KEY, 'customer');
      window.localStorage.removeItem(LEGACY_KEY);
      return 'customer';
    }
  } catch {
    // Storage can be blocked; the user simply starts signed out.
  }
  return null;
}

/**
 * One simple "role" variable for the whole app. No reducer, no slice.
 * It lives in React state only so the header, hearts and modal update instantly.
 */
export function AuthProvider({ children }) {
  const [role, setRole] = useState(readRole);
  const [isModalOpen, setModalOpen] = useState(false);

  const openLogin = useCallback(() => setModalOpen(true), []);
  const closeLogin = useCallback(() => setModalOpen(false), []);

  const login = useCallback((selectedRole) => {
    const next = ROLES.includes(selectedRole) ? selectedRole : 'customer';
    setRole(next);
    setModalOpen(false);
    try {
      window.localStorage.setItem(ROLE_KEY, next);
      window.localStorage.removeItem(LEGACY_KEY);
    } catch {
      // Still logged in for this session if storage is blocked.
    }
  }, []);

  const logout = useCallback(() => {
    setRole(null);
    try {
      window.localStorage.removeItem(ROLE_KEY);
    } catch {
      // Nothing to clean up.
    }
  }, []);

  const hasRole = useCallback((name) => role === name, [role]);

  return (
    <AuthContext.Provider
      value={{
        role,
        isLoggedIn: role !== null,
        isCustomer: role === 'customer',
        isAdmin: role === 'admin',
        hasRole,
        isModalOpen,
        openLogin,
        closeLogin,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
