import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import ProductFormModal from '../components/ProductFormModal';
import {
  selectCatalog,
  createProduct,
  updateProduct,
  deleteProduct,
  restoreProduct,
  resetCatalog,
} from '../catalogSlice';
import { applyCatalog, isLocalProduct } from '../catalog';
import {
  fetchCategoryProducts,
  viewPage,
  selectProducts,
  selectProductsStatus,
  selectProductsTotalPages,
} from '../../products/productsSlice';
import { removeFavorite } from '../../favorites/favoritesSlice';
import { selectCategories } from '../../categories/categoriesSlice';
import '../../../styles/admin.css';

const ADMIN_LIMIT = 20;

const money = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' });

function priceOf(product) {
  const prices = Array.isArray(product.prices) ? product.prices : [];
  const values = prices.map((offer) => Number(offer.price)).filter((value) => Number.isFinite(value));
  return values.length ? Math.min(...values) : null;
}

function makeLocalId() {
  return `local-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

export default function AdminProductsPage() {
  const dispatch = useDispatch();
  const catalog = useSelector(selectCatalog);
  const apiProducts = useSelector(selectProducts);
  const status = useSelector(selectProductsStatus);
  const categories = useSelector(selectCategories);
  const totalPages = useSelector(selectProductsTotalPages);
  const [page,setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [category, setCategory] = useState('');

  useEffect(() => {
    const query = { category, page, limit: ADMIN_LIMIT };
    dispatch(viewPage(query));
    const request=dispatch(fetchCategoryProducts(query));
    return ()=>request.abort();
  }, [dispatch, category, page]);

  const products = useMemo(
    () => applyCatalog(apiProducts, catalog, { category, page }),
    [apiProducts, catalog, category, page]
  );

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (product) => {
    setEditing(product);
    setFormOpen(true);
  };

  const closeForm = () => setFormOpen(false);

  const saveProduct = (values) => {
    if (editing) {
      dispatch(updateProduct({ id: editing.id, patch: values }));
    } else {
      dispatch(createProduct({ id: makeLocalId(), ...values }));
    }
    setFormOpen(false);
  };

  const removeProduct = (product) => {
    const label = product.displayName || product.name || 'this product';
    if (!window.confirm(`Delete "${label}"? It will be removed from the store and your liked products.`)) return;
    dispatch(deleteProduct(product));
    dispatch(removeFavorite(product.id));
  };

  const resetAll = () => {
    if (!window.confirm('Reset every local product change? Created products will be removed and edits/deletions undone.')) return;
    dispatch(resetCatalog());
  };

  return (
    <section className="products-page admin-page">
      <div className="admin-heading">
        <div>
          <h1>Admin products</h1>
          <p>Create, edit and delete catalogue products. Changes are saved locally in this browser.</p>
        </div>
        <div className="admin-actions">
          <label className="admin-category-field">
            <span>Category</span>
            <select value={category} onChange={(event) => {setCategory(event.target.value);setPage(1);}}>
              <option value="">All categories</option>{categories.map(c => <option key={c.id} value={c.slug}>{c.name}</option>)}
            </select>
          </label>
          <button type="button" className="admin-primary" onClick={openCreate}>Add product</button>
          <button type="button" className="admin-ghost" onClick={resetAll}>Reset demo catalog</button>
        </div>
      </div>

      <p className="admin-note">
        The API is read-only, so edits and deletions are stored as local overrides. Showing {ADMIN_LIMIT} products per API page.
      </p>

      {(status === 'loading' || status === 'idle') && <div className="admin-table-skeleton" aria-busy="true" />}
      {status === 'failed' && (
        <div className="products-message">
          <h2>Couldn&apos;t load products</h2>
          <p>Check the API proxy and try again.</p>
        </div>
      )}

      {status === 'ready' && (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Brand</th>
                <th>Price</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => {
                const price = priceOf(product);
                const local = isLocalProduct(product.id);
                const edited = !local && Boolean(catalog.edits[product.id]);
                return (
                  <tr key={product.id}>
                    <td><span className="admin-product-name">{product.displayName || product.name}</span></td>
                    <td>{product.brand || '—'}</td>
                    <td>{price === null ? '—' : money.format(price)}</td>
                    <td>
                      <span className={`admin-badge${local ? ' is-local' : edited ? ' is-edited' : ''}`}>
                        {local ? 'Local' : edited ? 'Edited' : 'API'}
                      </span>
                    </td>
                    <td className="admin-row-actions">
                      <button type="button" onClick={() => openEdit(product)}>Edit</button>
                      <button type="button" className="is-danger" onClick={() => removeProduct(product)}>Delete</button>
                    </td>
                  </tr>
                );
              })}
              {products.length === 0 && (
                <tr><td colSpan="5" className="admin-empty">No products yet. Use “Add product” to create one.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {status === 'ready' && <div className="admin-pagination"><button type="button" className="admin-ghost" disabled={page<=1} onClick={()=>setPage(p=>p-1)}>Previous</button><span>Page {page} of {totalPages}</span><button type="button" className="admin-ghost" disabled={page>=totalPages} onClick={()=>setPage(p=>p+1)}>Next</button></div>}
      {catalog.deleted.length > 0 && (
        <div className="admin-hidden">
          <h2>Hidden products</h2>
          <ul>
            {catalog.deleted.map((item) => (
              <li key={item.id}>
                <span>{item.name}</span>
                <button type="button" onClick={() => dispatch(restoreProduct(item.id))}>Restore</button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {formOpen && <ProductFormModal product={editing} defaultCategory={category} onClose={closeForm} onSubmit={saveProduct} />}
    </section>
  );
}
