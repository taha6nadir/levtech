import { useState } from "react";
import { useDispatch,useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { addUser } from "../../users/usersSlice";

export const Register = () => {
  const dispatch = useDispatch();
  const users = useSelector((state) => state.users.users);
  const navigate = useNavigate();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [hasPasswordError, setHasPasswordError] = useState(false);
  const [error, setError] = useState("");
  const passwordsMatch = password === confirmPassword;
  const showPasswordError = hasPasswordError && !passwordsMatch;

  function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setHasPasswordError(!passwordsMatch);
    if (!passwordsMatch) {
      event.currentTarget.elements.namedItem("confirm_password").focus();
      return;
    }

    if (!firstName.trim() || !lastName.trim() || username.trim().length < 3) {
      setError("Enter your name and a username with at least 3 characters.");
      return;
    }
    if (/\p{Nd}/u.test(firstName) || /\p{Nd}/u.test(lastName)) {
      setError("First and last names cannot contain numbers.");
      return;
    }
    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }
    if (users.some((user) => user.username.toLowerCase() === username.trim().toLowerCase())) {
      setError("This username is already in use.");
      return;
    }
    if (users.some((user) => user.email.toLowerCase() === email.trim().toLowerCase())) {
      setError("This email is already in use.");
      return;
    }

    // Registration adds an account but does not log the user in.
    const newUser = {
      id: crypto.randomUUID(),
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      username: username.trim(),
      email: email.trim().toLowerCase(),
      password: password,
      role: "customer",
      isActive: true,
      createdAt: new Date().toISOString(),
    };
    dispatch(addUser(newUser));
    console.log(users);
    navigate("/login");
  }

  return (
    <main>
      <h1>Create an account</h1>

      <form method="post" onSubmit={handleSubmit}>
        <p>
          <label>
            First name
            <br />
            <input
              name="first_name"
              value={firstName}
              onChange={(event) => setFirstName(event.target.value)}
              autoComplete="given-name"
              pattern=".*\S.*"
              required
            />
          </label>
        </p>

        <p>
          <label>
            Last name
            <br />
            <input
              name="last_name"
              value={lastName}
              onChange={(event) => setLastName(event.target.value)}
              autoComplete="family-name"
              pattern=".*\S.*"
              required
            />
          </label>
        </p>

        <p>
          <label>
            Username
            <br />
            <input
              name="username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              autoComplete="username"
              minLength={3}
              required
            />
          </label>
        </p>

        <p>
          <label>
            Email address
            <br />
            <input
              name="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />
          </label>
        </p>

        <p>
          <label>
            Password
            <br />
            <input
              name="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="new-password"
              minLength={8}
              required
            />
          </label>
        </p>

        <p>
          <label>
            Confirm password
            <br />
            <input
              name="confirm_password"
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              autoComplete="new-password"
              aria-invalid={showPasswordError}
              required
            />
          </label>
        </p>
        <div role="alert">{showPasswordError && "Passwords do not match."}</div>
        <div role="alert">{error}</div>

        <button type="submit">Sign up</button>
      </form>
    </main>
  );
};
