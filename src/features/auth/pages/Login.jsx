import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../AuthSlice";

export default function Login() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const users = useSelector((state) => state.users.users);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  function handleSubmit(event) {
    event.preventDefault();
    const user = users.find((item) =>
      (item.email.toLowerCase() === identifier.trim().toLowerCase() ||
        item.username.toLowerCase() === identifier.trim().toLowerCase()) &&
      item.password === password
    );

    if (!user) {
      setError("Incorrect username, email or password.");
    } else if (!user.isActive) {
      setError("This account is inactive.");
    } else {
      // Send only the profile to the authentication slice.
      const profile = { ...user };
      delete profile.password;
      dispatch(login(profile));
      if (user.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/");
      }
    }
  }

  return (
    <main>
      <h1>Log in</h1>
      <form onSubmit={handleSubmit}>
        <p>
          <label>
            Email or username
            <br />
            <input value={identifier} onChange={(event) => setIdentifier(event.target.value)} autoComplete="username" required />
          </label>
        </p>
        <p>
          <label>
            Password
            <br />
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required />
          </label>
        </p>
        <div role="alert">{error}</div>
        <button type="submit">Log in</button>
      </form>
      <p><Link to="/register">Create an account</Link></p>
      <p><Link to="/forgot-password">Forgot password?</Link></p>
    </main>
  );
}
