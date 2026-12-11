import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { resetPassword } from "../../users/usersSlice";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [userId, setUserId] = useState(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const users = useSelector((state) => state.users.users);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  function handleEmailSubmit(event) {
    event.preventDefault();
    const user = users.find((user) => user.email.toLowerCase() === email.trim().toLowerCase());

    if (!user) {
      setMessage("Account not found.");
      return;
    }

    setMessage("");
    setUserId(user.id);
  }

  function handlePasswordSubmit(event) {
    event.preventDefault();

    if (password.length < 8) {
      setMessage("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    dispatch(resetPassword({ id: userId, password }));
    navigate("/login");
  }

  return (
    <main>
      <h1>Forgot password</h1>
      {userId === null ? (
        <form key="email" onSubmit={handleEmailSubmit}>
          <p>
            <label>
              Email address
              <br />
              <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" aria-describedby="reset-message" required />
            </label>
          </p>
          <button type="submit">Continue</button>
        </form>
      ) : (
        <form key="password" onSubmit={handlePasswordSubmit}>
          <p>
            <label>
              New Password
              <br />
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="new-password"
                aria-describedby="reset-message"
                minLength={8}
                required
                autoFocus
              />
            </label>
          </p>
          <p>
            <label>
              Confirm Password
              <br />
              <input
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                autoComplete="new-password"
                aria-describedby="reset-message"
                required
              />
            </label>
          </p>
          <button type="submit">Reset password</button>
        </form>
      )}
      <p id="reset-message" aria-live="polite">{message}</p>
      <Link to="/login">Back to login</Link>
    </main>
  );
}
