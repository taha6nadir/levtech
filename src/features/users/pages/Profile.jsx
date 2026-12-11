import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { login } from "../../auth/AuthSlice";
import { updateUser } from "../usersSlice";

export default function Profile() {
  const user = useSelector((state) => state.auth.user);
  const users = useSelector((state) => state.users.users);
  const dispatch = useDispatch();
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({ firstName: "", lastName: "", username: "", email: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  if (!user) {
    return null;
  }

  function handleEdit() {
    const { firstName, lastName, username, email } = user;
    setForm({ firstName, lastName, username, email });
    setSuccess("");
    setIsEditing(true);
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((currentForm) => ({ ...currentForm, [name]: value }));
  }

  function handleCancel() {
    setError("");
    setIsEditing(false);
  }

  function handleSave(event) {
    event.preventDefault();

    const firstName = form.firstName.trim();
    const lastName = form.lastName.trim();
    const username = form.username.trim();
    const email = form.email.trim();

    if (!firstName || !lastName || !username || !email) {
      setError("All four fields are required.");
      return;
    }

    const hasLetter = /\p{L}/u;
    const hasDigit = /\p{Nd}/u;
    if (!hasLetter.test(firstName) || !hasLetter.test(lastName) ||
        hasDigit.test(firstName) || hasDigit.test(lastName)) {
      setError("First and last names must contain letters and cannot contain numbers.");
      return;
    }

    if (username.length < 3) {
      setError("Username must contain at least 3 characters.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter a valid email address.");
      return;
    }

    const usernameExists = users.some((account) =>
      account.id !== user.id && account.username.toLowerCase() === username.toLowerCase()
    );
    if (usernameExists) {
      setError("This username is already in use.");
      return;
    }

    const emailExists = users.some((account) =>
      account.id !== user.id && account.email.toLowerCase() === email.toLowerCase()
    );
    if (emailExists) {
      setError("This email is already in use.");
      return;
    }

    const profile = { id: user.id, firstName, lastName, username, email };
    dispatch(updateUser(profile));
    dispatch(login({ ...profile, role: user.role, isActive: user.isActive }));
    setError("");
    setSuccess("Profile updated successfully.");
    setIsEditing(false);
  }

  return (
    <main>
      <h1>Profile</h1>
      <div role="status">{success}</div>

      {isEditing ? (
        <form onSubmit={handleSave} aria-describedby="profile-error" noValidate>
          <p>
            <label>
              First name
              <br />
              <input name="firstName" value={form.firstName} onChange={handleChange} autoComplete="given-name" required />
            </label>
          </p>
          <p>
            <label>
              Last name
              <br />
              <input name="lastName" value={form.lastName} onChange={handleChange} autoComplete="family-name" required />
            </label>
          </p>
          <p>
            <label>
              Username
              <br />
              <input name="username" value={form.username} onChange={handleChange} autoComplete="username" required />
            </label>
          </p>
          <p>
            <label>
              Email
              <br />
              <input name="email" type="email" value={form.email} onChange={handleChange} autoComplete="email" required />
            </label>
          </p>
          <div id="profile-error" role="alert">{error}</div>
          <button type="submit">Save</button>{" "}
          <button type="button" onClick={handleCancel}>Cancel</button>
        </form>
      ) : (
        <>
          <dl>
            <dt>First name</dt>
            <dd>{user.firstName}</dd>
            <dt>Last name</dt>
            <dd>{user.lastName}</dd>
            <dt>Username</dt>
            <dd>{user.username}</dd>
            <dt>Email</dt>
            <dd>{user.email}</dd>
          </dl>
          <button type="button" onClick={handleEdit}>Edit Profile</button>
        </>
      )}
    </main>
  );
}
