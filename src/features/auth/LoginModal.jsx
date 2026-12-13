import { useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import '../../styles/auth.css';

const ROLE_OPTIONS = [
  { value: 'customer', label: 'Customer', note: 'Browse and like products' },
  { value: 'admin', label: 'Admin', note: 'Manage the store' },
];

export default function LoginModal() {
  const { isModalOpen, closeLogin, login } = useAuth();
  const [selectedRole, setSelectedRole] = useState(null);

  useEffect(() => {
    if (isModalOpen) setSelectedRole(null);
  }, [isModalOpen]);

  useEffect(() => {
    if (!isModalOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') closeLogin();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isModalOpen, closeLogin]);

  if (!isModalOpen) return null;

  return (
    <div className="auth-overlay" role="presentation" onClick={closeLogin}>
      <div
        className="auth-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button type="button" className="auth-close" onClick={closeLogin} aria-label="Close login">✕</button>
        <span className="auth-badge">Temporary login</span>
        <h2 id="auth-modal-title">Sign in to like products</h2>
        <p>This is a demo sign-in: choose a role, press Log in, and the role is stored. The real login page comes later.</p>

        <div className="auth-roles" role="radiogroup" aria-label="Choose a role">
          {ROLE_OPTIONS.map((option) => {
            const selected = selectedRole === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={selected}
                className={`auth-role${selected ? ' is-selected' : ''}`}
                onClick={() => setSelectedRole(option.value)}
              >
                <span className="auth-role-name">{option.label}</span>
                <span className="auth-role-note">{option.note}</span>
              </button>
            );
          })}
        </div>

        <button type="button" className="auth-submit" onClick={() => login(selectedRole)} disabled={!selectedRole}>
          Log in
        </button>
      </div>
    </div>
  );
}
