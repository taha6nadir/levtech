import { notify } from '../../../components/common/notify';
import { selectCommerceProducts } from "../../products/commerceSelectors";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addCategory, updateCategory, deleteCategory } from "../categoriesSlice";
import AdminNavigation from "../components/AdminNavigation";

export default function AdminCategories() {
  const categories = useSelector((state) => state.categories.categories);
  const products = useSelector(selectCommerceProducts);
  const dispatch = useDispatch();
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");
  const matching = categories.filter((category) =>
    `${category.name} ${category.description}`.toLowerCase().includes(search.trim().toLowerCase())
  );

  function saveCategory(event) {
    event.preventDefault();
    const name = form.name.trim();
    const description = form.description.trim();
    const image = form.image.trim();
    if (!name) {
      setError("Enter a category name.");
      return;
    }
    if (categories.some((category) => category.id !== form.id && category.name.toLowerCase() === name.toLowerCase())) {
      setError("A category with this name already exists.");
      return;
    }
    if (image && !/^https?:\/\/\S+$/i.test(image)) {
      setError("Use an http or https image URL.");
      return;
    }
    if (form.id) {
      dispatch(updateCategory({ id: form.id, name, description, image }));
      notify('Category updated');
    } else {
      dispatch(addCategory({ id: crypto.randomUUID(), name, description, image, createdAt: new Date().toISOString() }));
      notify('Category added');
    }
    setForm(null);
    setError("");
  }

  function removeCategory(category) {
    if ((category.count != null && category.count > 0) || (Array.isArray(products) && products.some((product) => product.categoryId === category.id && product.isActive !== false))) {
      setError("Move this category's products to another category before deleting it.");
      return;
    }
    if (window.confirm(`Delete ${category.name}?`)) {
      dispatch(deleteCategory(category.id));
      notify('Category deleted');
      if (form?.id === category.id) setForm(null);
      setError("");
    }
  }

  function changeField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  return (
    <main data-commerce id="admin-categories">
      <AdminNavigation />
      <header><h1>Manage categories</h1><p>Organise the LevTech catalogue.</p></header>
      <div className="commerce-toolbar">
        <label>Search categories<input type="search" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
        <button type="button" onClick={() => { setForm({ id: null, name: "", description: "", image: "" }); setError(""); }}>Add category</button>
      </div>
      <div id="categories-error" role="alert">{error}</div>
      {form && (
        <section aria-labelledby="category-form-title">
          <h2 id="category-form-title">{form.id ? "Edit category" : "New category"}</h2>
          <form onSubmit={saveCategory} aria-describedby="categories-error" noValidate>
            <label>Name<input name="name" value={form.name} onChange={changeField} required autoFocus /></label>
            <label>Description<textarea name="description" value={form.description} onChange={changeField} rows="3" /></label>
            <label>Image URL (optional)<input name="image" type="url" value={form.image} onChange={changeField} /></label>
            <div className="commerce-actions">
              <button type="submit">Save category</button>
              <button type="button" onClick={() => { setForm(null); setError(""); }}>Cancel</button>
            </div>
          </form>
        </section>
      )}
      <div className="commerce-table">
        <table>
          <caption>{matching.length} categories</caption>
          <thead><tr><th scope="col">Name</th><th scope="col">Description</th><th scope="col">Actions</th></tr></thead>
          <tbody>{matching.map((category) => (
            <tr key={category.id}>
              <td>{category.image && <img src={category.image} alt="" width="48" height="48" />} {category.name}</td>
              <td>{category.description || "No description"}</td>
              <td><div className="commerce-actions">
                <button type="button" onClick={() => { setForm({ ...category }); setError(""); }}>Edit</button>
                <button type="button" onClick={() => removeCategory(category)}>Delete</button>
              </div></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      {!matching.length && <p>No categories match the search.</p>}
    </main>
  );
}
