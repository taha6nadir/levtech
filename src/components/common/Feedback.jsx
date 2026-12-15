import { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { notify } from './notify';

export default function Feedback() {
  const [notice, setNotice] = useState(null);
  const userCount = useSelector(state => state.users.users.length);
  const previousCount = useRef(userCount);

  useEffect(() => {
    let timer;
    function receive(event) {
      clearTimeout(timer);
      setNotice(event.detail);
      timer = setTimeout(() => setNotice(null), 3000);
    }
    window.addEventListener('levtech:toast', receive);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('levtech:toast', receive);
    };
  }, []);

  // Garder la notification de création de compte sans modifier Register.
  useEffect(() => {
    if (userCount > previousCount.current) {
      notify('Account created');
    }
    previousCount.current = userCount;
  }, [userCount]);

  if (!notice) return null;
  return (
    <div className="levtech-toast" role="status">
      <span aria-hidden="true">✓</span>
      {notice}
      <button aria-label="Dismiss notification" onClick={() => setNotice(null)}>✕</button>
    </div>
  );
}
