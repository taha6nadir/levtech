import { createContext, useContext, useState } from 'react';

const ROLE_KEY = 'vantaspec:role';
const ROLES = ['customer', 'admin'];

const AuthContext = createContext(null);

/** Reads the saved role. */
function readRole() {
  try {
    const stored = window.localStorage.getItem(ROLE_KEY);
    if (ROLES.includes(stored)) return stored;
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

  const openLogin = () => setModalOpen(true);
  const closeLogin = () => setModalOpen(false);

  const login = (selectedRole) => {
    const next = ROLES.includes(selectedRole) ? selectedRole : 'customer';
    setRole(next);
    setModalOpen(false);
    try {
      window.localStorage.setItem(ROLE_KEY, next);
    } catch {
      // Still logged in for this session if storage is blocked.
    }
  };

  const logout = () => {
    setRole(null);
    try {
      window.localStorage.removeItem(ROLE_KEY);
    } catch {
      // Nothing to clean up.
    }
  };

  const hasRole = (name) => role === name;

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
