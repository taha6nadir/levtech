import { notify } from '../../../components/common/notify';
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { login } from "../../auth/AuthSlice";
import { addUser, deleteUser, toggleUserStatus, updateUser, updateUserRole } from "../usersSlice";

export default function ManageUsers() {
  const users = useSelector((state) => state.users.users);
  const currentUserId = useSelector((state) => state.auth.user?.id);
  const dispatch = useDispatch();
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");

  const isEditing = form !== null && form.id !== null;
  const activeAdminCount = users.filter((user) => user.role === "admin" && user.isActive).length;
  const query = search.trim().toLowerCase();
  const matchingUsers = users.filter((user) =>
    user.firstName.toLowerCase().includes(query) ||
    user.lastName.toLowerCase().includes(query) ||
    user.username.toLowerCase().includes(query) ||
    user.email.toLowerCase().includes(query)
  );

  function openAddForm() {
    setForm({ id: null, firstName: "", lastName: "", username: "", email: "", password: "", role: "customer" });
    setError("");
  }

  function openEditForm(user) {
    const { id, firstName, lastName, username, email, role } = user;
    setForm({ id, firstName, lastName, username, email, role });
    setError("");
  }

  function closeForm() {
    setForm(null);
    setError("");
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((currentForm) => ({ ...currentForm, [name]: value }));
  }

  function getRestriction(user, operation) {
    if (user.role === "admin" && user.isActive && activeAdminCount === 1) {
      return `You cannot ${operation} the last active administrator.`;
    }
    if (user.id === currentUserId) {
      return `You cannot ${operation} your own account.`;
    }
    return "";
  }

  function handleSave(event) {
    event.preventDefault();

    const { id, role, password } = form;
    const firstName = form.firstName.trim();
    const lastName = form.lastName.trim();
    const username = form.username.trim();
    const email = form.email.trim();

    if (!firstName || !lastName || !username || !email || (!isEditing && !password.trim())) {
      setError("Fill in all required fields.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter a valid email address.");
      return;
    }
    if (role !== "customer" && role !== "admin") {
      setError("Select a valid role.");
      return;
    }
    if (!isEditing && password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }
    if (users.some((user) => user.id !== id && user.username.toLowerCase() === username.toLowerCase())) {
      setError("This username is already in use.");
      return;
    }
    if (users.some((user) => user.id !== id && user.email.toLowerCase() === email.toLowerCase())) {
      setError("This email is already in use.");
      return;
    }

    const profile = { firstName, lastName, username, email };

    if (isEditing) {
      const user = users.find((user) => user.id === id);
      if (!user) {
        setError("This account no longer exists.");
        return;
      }

      if (user.role === "admin" && role === "customer") {
        const restriction = getRestriction(user, "demote");
        if (restriction) {
          setError(restriction);
          return;
        }
      }

      dispatch(updateUser({ id, ...profile }));
      notify('Account updated');
      if (role !== user.role) {
        dispatch(updateUserRole({ id, role }));
      }
      if (id === currentUserId) {
        dispatch(login({ id, ...profile, role, isActive: user.isActive }));
      }
    } else {
      dispatch(addUser({ id: crypto.randomUUID(), ...profile, password, role, isActive: true }));
    }

    closeForm();
  }

  function handleDelete(user) {
    const restriction = getRestriction(user, "delete");
    setError(restriction);
    if (restriction) {
      return;
    }

    if (window.confirm(`Delete ${user.username}'s account?`)) {
      dispatch(deleteUser(user.id));
      notify('Account deleted');
      if (form?.id === user.id) {
        closeForm();
      }
    }
  }

  function handleToggleStatus(user) {
    const restriction = user.isActive ? getRestriction(user, "deactivate") : "";
    setError(restriction);
    if (!restriction) {
      dispatch(toggleUserStatus(user.id));
    }
  }

  return (
    <main className="admin-users-page" data-commerce>
      <header className="admin-page-heading"><div><span className="admin-kicker">ACCOUNTS</span><h1>Manage users</h1><p>Manage customer accounts, roles and account access.</p></div></header>
      <p>
        <label>
          Search users{" "}
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} />
        </label>
      </p>
      <button type="button" onClick={openAddForm}>Add User</button>
      <div id="manage-users-error" role="alert">{error}</div>

      {form && (
        <>
          <h2>{isEditing ? "Edit user" : "Add a user"}</h2>
          <form onSubmit={handleSave} aria-describedby="manage-users-error" noValidate>
            <p>
              <label>
                First name
                <br />
                <input name="firstName" value={form.firstName} onChange={handleChange} required />
              </label>
            </p>
            <p>
              <label>
                Last name
                <br />
                <input name="lastName" value={form.lastName} onChange={handleChange} required />
              </label>
            </p>
            <p>
              <label>
                Username
                <br />
                <input name="username" value={form.username} onChange={handleChange} required />
              </label>
            </p>
            <p>
              <label>
                Email
                <br />
                <input name="email" type="email" value={form.email} onChange={handleChange} required />
              </label>
            </p>
            {!isEditing && (
              <p>
                <label>
                  Password
                  <br />
                  <input name="password" type="password" value={form.password} onChange={handleChange} autoComplete="new-password" required />
                </label>
              </p>
            )}
            <p>
              <label>
                Role
                <br />
                <select name="role" value={form.role} onChange={handleChange} required>
                  <option value="customer">Customer</option>
                  <option value="admin">Admin</option>
                </select>
              </label>
            </p>
            <button type="submit">Save</button>{" "}
            <button type="button" onClick={closeForm}>Cancel</button>
          </form>
        </>
      )}

      <table>
        <thead>
          <tr>
            <th scope="col">First name</th>
            <th scope="col">Last name</th>
            <th scope="col">Username</th>
            <th scope="col">Email</th>
            <th scope="col">Role</th>
            <th scope="col">Status</th>
            <th scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {matchingUsers.map((user) => (
            <tr key={user.id}>
              <td>{user.firstName}</td>
              <td>{user.lastName}</td>
              <td>{user.username}</td>
              <td>{user.email}</td>
              <td>{user.role}</td>
              <td>{user.isActive ? "Active" : "Inactive"}</td>
              <td>
                <button type="button" onClick={() => openEditForm(user)}>Edit</button>{" "}
                <button type="button" onClick={() => handleDelete(user)}>Delete</button>{" "}
                <button type="button" onClick={() => handleToggleStatus(user)}>
                  {user.isActive ? "Deactivate" : "Activate"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {matchingUsers.length === 0 && <p>No users match the search.</p>}
    </main>
  );
}
