import { notify } from '../../../components/common/notify';
import { useState } from "react";
import { Link } from "react-router-dom";
import { Icon } from "../../../components/ui/Icons";
import { useAuth } from "../../auth/AuthContext";
import { useDispatch, useSelector } from "react-redux";
import { login } from "../../auth/AuthSlice";
import { updateUser } from "../usersSlice";

export default function Profile() {
  const { user, logout } = useAuth();
  const orderCount = useSelector(state => state.orders.orders.filter(order => order.userId === state.auth.user?.id).length);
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
    notify('Account updated');
    dispatch(login({ ...profile, role: user.role, isActive: user.isActive, createdAt: user.createdAt }));
    setError("");
    setSuccess("Profile updated successfully.");
    setIsEditing(false);
  }

  const initials = [user.firstName, user.lastName].map(name => name?.trim()?.[0] || '').join('').toUpperCase();
  const fields = [
    {name:'firstName', label:'First name', autoComplete:'given-name'},
    {name:'lastName', label:'Last name', autoComplete:'family-name'},
    {name:'username', label:'Username', autoComplete:'username'},
    {name:'email', label:'Email address', autoComplete:'email', type:'email'}
  ];
  return (
    <main className="account-page">
      <nav className="account-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><span>/</span><span>My account</span></nav>
      <div className="account-heading"><div><p>MY ACCOUNT</p><h1>Account overview</h1><span>Manage your personal information and preferences.</span></div></div>
      <section className="account-identity">
        <div className="account-banner" aria-hidden="true"/>
        <div className="account-identity-content">
          <div className="account-avatar" aria-hidden="true">{initials || <Icon name="user"/>}</div>
          <div className="account-name"><h2>{user.firstName} {user.lastName}</h2><p>@{user.username}</p><span className="account-role">{user.role === 'admin' ? 'Administrator' : 'Customer'}</span></div>
          <button type="button" className="account-primary" onClick={handleEdit} disabled={isEditing}>Edit profile</button>
        </div>
      </section>
      <div className="account-layout">
        <aside className="account-sidebar" aria-label="Account navigation">
          <h2>Account</h2>
          <Link className="account-active" to="/profile" aria-current="page"><Icon name="user"/>Personal information</Link>
          {user.role !== "admin" && <Link to="/my-orders"><Icon name="cart"/>My orders <span>{orderCount}</span></Link>}
          {user.role !== "admin" && <Link to="/liked"><Icon name="heart"/>Favorites</Link>}
          {user.role === 'admin' && <Link to="/admin">Admin dashboard</Link>}
          <button type="button" onClick={logout}>Sign out</button>
        </aside>
        <section className="account-details">
          <header><h2>Personal information</h2><p>Keep your account details up to date.</p></header>
          {success && <p className="account-success" role="status">{success}</p>}
          {isEditing ? (
            <form className="account-form" onSubmit={handleSave} noValidate aria-describedby="profile-error">
              {fields.map(field => <label key={field.name}>{field.label}<input name={field.name} type={field.type || 'text'} autoComplete={field.autoComplete} value={form[field.name]} onChange={handleChange} required/></label>)}
              <div id="profile-error" role="alert">{error}</div>
              <div className="account-form-actions"><button className="account-primary" type="submit">Save changes</button><button className="account-secondary" type="button" onClick={handleCancel}>Cancel</button></div>
            </form>
          ) : (
            <dl className="account-fields">{fields.map(field => <div key={field.name}><dt>{field.label}</dt><dd>{user[field.name] || '—'}</dd></div>)}</dl>
          )}
        </section>
      </div>
    </main>
  );
}
