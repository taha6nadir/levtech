import { notify } from '../../../components/common/notify';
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
  selectProductsTotal,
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
  const total = useSelector(selectProductsTotal);
  const [search,setSearch]=useState('');
  const [queryText,setQueryText]=useState('');
  const [confirmation,setConfirmation]=useState(null);
  const [page,setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [category, setCategory] = useState('');

  useEffect(() => {
    const query = { category, page, limit: ADMIN_LIMIT, q:queryText };
    dispatch(viewPage(query));
    const request=dispatch(fetchCategoryProducts(query));
    return ()=>request.abort();
  }, [dispatch, category, page, queryText]);

  const products = useMemo(
    () => applyCatalog(apiProducts, catalog, { category, page, q:queryText }),
    [apiProducts, catalog, category, page, queryText]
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
      notify('Product updated');
    } else {
      dispatch(createProduct({ id: makeLocalId(), ...values }));
      notify('Product added');
    }
    setFormOpen(false);
  };

  const removeProduct = product => setConfirmation({title:'Remove product?',message:product.displayName||product.name,action:()=>{dispatch(deleteProduct(product));notify('Product removed');dispatch(removeFavorite(product.id));}});
  const resetAll = () => setConfirmation({title:'Reset demo catalogue?',message:'All locally added, edited and hidden products will be reset.',action:()=>{dispatch(resetCatalog());}});
  const categoryNames=Object.fromEntries(categories.map(c=>[c.slug,c.name]));
  return (
    <section className="products-page admin-page inventory-page">
      <header className="inventory-heading"><div><span className="admin-kicker">CATALOGUE MANAGEMENT</span><h1>Products</h1><p>Browse and manage the LevTech inventory.</p></div><button className="admin-primary" type="button" onClick={openCreate}>+ Add product</button></header>
      <div className="inventory-stats"><div><span>API results</span><strong>{status==='ready'?total.toLocaleString('en-GB'):'—'}</strong></div><div><span>Locally created</span><strong>{catalog.created.length}</strong></div><div><span>Modified</span><strong>{Object.keys(catalog.edits).length}</strong></div><div><span>Hidden</span><strong>{catalog.deleted.length}</strong></div></div>
      <div className="inventory-toolbar"><form onSubmit={e=>{e.preventDefault();setPage(1);setQueryText(search.trim());}}><label htmlFor="inventory-search">Search products</label><div><input id="inventory-search" type="search" placeholder="Product name or brand…" value={search} onChange={e=>setSearch(e.target.value)}/><button className="admin-primary" type="submit">Search</button>{queryText&&<button className="admin-ghost" type="button" onClick={()=>{setSearch('');setQueryText('');setPage(1);}}>Clear</button>}</div></form><label className="admin-category-field"><span>Category</span><select value={category} onChange={e=>{setCategory(e.target.value);setPage(1);}}><option value="">All categories</option>{categories.map(c=><option key={c.id} value={c.slug}>{c.name}</option>)}</select></label><button className="admin-ghost" type="button" onClick={resetAll}>Reset demo</button></div>
      <p className="admin-note">Catalogue data from VantaSpec. Changes are saved locally for this TP.</p>

      {(status === 'loading' || status === 'idle') && <div className="admin-table-skeleton" aria-busy="true" />}
      {status === 'failed' && (
        <div className="products-message">
          <h2>Couldn&apos;t load products</h2>
          <p>Check the API connection and try again.</p><button type="button" onClick={()=>dispatch(fetchCategoryProducts({category,page,limit:ADMIN_LIMIT,q:queryText,force:true}))}>Retry</button>
        </div>
      )}

      {status === 'ready' && (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Source</th>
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
                    <td><div className="inventory-product"><div className="inventory-thumb">{(product.imageUrl||product.officialImage)?<img src={product.imageUrl||product.officialImage} alt="" loading="lazy" onError={e=>{e.currentTarget.style.visibility='hidden';}}/>:<span>—</span>}</div><div><span className="admin-product-name" title={product.displayName||product.name}>{product.displayName||product.name}</span><small>{product.brand||'Unknown brand'}</small></div></div></td>
                    <td>{categoryNames[product.category?.slug]||product.category?.name||'—'}</td>
                    <td className="inventory-price">{price === null ? '—' : money.format(price)}</td>
                    <td>
                      <span className={`admin-badge${local ? ' is-local' : edited ? ' is-edited' : ''}`}>
                        {local ? 'Local' : edited ? 'Edited' : 'API'}
                      </span>
                    </td>
                    <td><div className="admin-row-actions">
                      <button type="button" onClick={() => openEdit(product)}>Edit</button>
                      <button type="button" className="is-danger" onClick={() => removeProduct(product)}>Delete</button>
                    </div></td>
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

      {confirmation && <div className="inventory-dialog-backdrop" onClick={()=>setConfirmation(null)}><section className="inventory-dialog" role="alertdialog" aria-modal="true" aria-labelledby="inventory-confirm-title" onClick={e=>e.stopPropagation()}><h2 id="inventory-confirm-title">{confirmation.title}</h2><p>{confirmation.message}</p><div><button className="admin-ghost" type="button" autoFocus onClick={()=>setConfirmation(null)}>Cancel</button><button className="inventory-danger" type="button" onClick={()=>{confirmation.action();setConfirmation(null);}}>Confirm</button></div></section></div>}
      {formOpen && <ProductFormModal product={editing} defaultCategory={category} onClose={closeForm} onSubmit={saveProduct} />}
    </section>
  );
}
