import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { selectCategories } from '../../categories/categoriesSlice';
import '../../../styles/admin.css';

const money = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' });



const EMPTY_DRAFT = {
  name: '',
  category: 'cpus',
  brand: '',
  price: '',
  imageUrl: '',
  retailer: '',
  url: '',
  inStock: true,
};

function toDraft(product, defaultCategory = 'cpus') {
  if (!product) return { ...EMPTY_DRAFT, category: defaultCategory };
  const offer = Array.isArray(product.prices) ? product.prices[0] : null;
  return {
    name: product.displayName || product.name || '',
    category: product.category?.slug || 'cpus',
    brand: product.brand || '',
    price: offer && offer.price !== undefined ? String(offer.price) : '',
    imageUrl: product.imageUrl || product.officialImage || '',
    retailer: offer?.retailer || '',
    url: offer?.url || '',
    inStock: offer ? Boolean(offer.inStock) : true,
  };
}

export default function ProductFormModal({ product, defaultCategory = 'cpus', onClose, onSubmit }) {
  const categories=useSelector(selectCategories);
  const CATEGORY_OPTIONS=categories;
  const categoryLabelBySlug=Object.fromEntries(categories.map(c=>[c.slug,c.name]));
  const [draft, setDraft] = useState(() => toDraft(product, defaultCategory));
  const [errors, setErrors] = useState({});
  const [imageBroken, setImageBroken] = useState(false);

  useEffect(() => {
    setDraft(toDraft(product, defaultCategory));
    setErrors({});
  }, [product, defaultCategory]);

  useEffect(() => {
    setImageBroken(false);
  }, [draft.imageUrl]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const setField = (field) => (event) => {
    const value = field === 'inStock' ? event.target.checked : event.target.value;
    setDraft((current) => ({ ...current, [field]: value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const submit = (event) => {
    event.preventDefault();
    const name = draft.name.trim();
    const price = Number(draft.price);

    const nextErrors = {};
    if (!name) nextErrors.name = 'Product name is required.';
    if (!Number.isFinite(price) || price <= 0) nextErrors.price = 'Enter a price greater than zero.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const categorySlug = draft.category || defaultCategory || categories[0]?.slug;
    if(!categorySlug || !categories.some(c=>c.slug===categorySlug)){setErrors({category:'Select an available category.'});return;}

    onSubmit({
      name,
      displayName: name,
      brand: draft.brand.trim(),
      imageUrl: draft.imageUrl.trim(),
      category: { name: categoryLabelBySlug[categorySlug] || categorySlug, slug: categorySlug },
      prices: [{
        price,
        retailer: draft.retailer.trim() || 'Your store',
        url: draft.url.trim(),
        inStock: Boolean(draft.inStock),
      }],
    });
  };

  const priceNumber = Number(draft.price);
  const hasPrice = draft.price !== '' && Number.isFinite(priceNumber) && priceNumber > 0;
  const showImage = draft.imageUrl.trim() !== '' && !imageBroken;

  return (
    <div className="auth-overlay" role="presentation" onClick={onClose}>
      <form
        className="auth-modal admin-form"
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-form-title"
        onClick={(event) => event.stopPropagation()}
        onSubmit={submit}
      >
        <button type="button" className="auth-close admin-close" onClick={onClose} aria-label="Close product form"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg></button>

        <div className="admin-form-head">
          <span className="auth-badge">{product ? 'Edit product' : 'New product'}</span>
          <h2 id="product-form-title">{product ? 'Edit product' : 'Add a product'}</h2>
          <p>Changes are stored locally in this browser. The API stays read-only.</p>
        </div>

        <div className="admin-form-body">
          <div className="admin-form-fields">
            <h3 className="admin-form-legend">Product details</h3>

            <label className="auth-field">
              <span>Name</span>
              <input
                value={draft.name}
                onChange={setField('name')}
                placeholder="AMD Ryzen 5 5600"
                aria-invalid={Boolean(errors.name)}
                autoFocus
              />
              {errors.name && <em className="admin-field-error">{errors.name}</em>}
            </label>

            <label className="auth-field">
              <span>Category</span>
              <select value={draft.category} onChange={setField('category')}>
                <option value="">Select a category</option>
                {CATEGORY_OPTIONS.map((option) => (
                  <option key={option.slug} value={option.slug}>{option.name}</option>
                ))}
              </select>
              {errors.category && <em className="admin-field-error">{errors.category}</em>}
            </label>

            <div className="admin-form-row">
              <label className="auth-field">
                <span>Brand</span>
                <input value={draft.brand} onChange={setField('brand')} placeholder="AMD" />
              </label>
              <label className="auth-field">
                <span>Price</span>
                <span className={`admin-price${errors.price ? ' has-error' : ''}`}>
                  <span className="admin-price-symbol" aria-hidden="true">£</span>
                  <input
                    value={draft.price}
                    onChange={setField('price')}
                    inputMode="decimal"
                    placeholder="129.99"
                    aria-invalid={Boolean(errors.price)}
                  />
                </span>
                {errors.price && <em className="admin-field-error">{errors.price}</em>}
              </label>
            </div>

            <label className="auth-field">
              <span>Image URL</span>
              <input value={draft.imageUrl} onChange={setField('imageUrl')} placeholder="https://..." />
            </label>

            <h3 className="admin-form-legend">Retailer & stock</h3>

            <div className="admin-form-row">
              <label className="auth-field">
                <span>Retailer</span>
                <input value={draft.retailer} onChange={setField('retailer')} placeholder="Your store" />
              </label>
              <label className="auth-field">
                <span>Product URL</span>
                <input value={draft.url} onChange={setField('url')} placeholder="https://..." />
              </label>
            </div>

            <label className="admin-switch">
              <input type="checkbox" checked={draft.inStock} onChange={setField('inStock')} />
              <span className="admin-switch-track" aria-hidden="true"><span className="admin-switch-thumb" /></span>
              <span className="admin-switch-label">In stock</span>
            </label>
          </div>

          <aside className="admin-preview" aria-label="Live product preview">
            <span className="admin-preview-label">Live preview</span>

            <div className="admin-preview-card">
              <div className="admin-preview-media">
                {showImage
                  ? <img src={draft.imageUrl.trim()} alt="" onError={() => setImageBroken(true)} />
                  : <span>No image</span>}
              </div>
              <div className="admin-preview-body">
                <span className="admin-preview-brand">{categoryLabelBySlug[draft.category] || 'Category'}</span>
                <h3>{draft.name.trim() || 'Product name'}</h3>
                <span className="admin-preview-product-brand">{draft.brand.trim() || 'Brand'}</span>
                <span className="admin-preview-price">{hasPrice ? money.format(priceNumber) : '£—'}</span>
                <span className={`admin-preview-stock${draft.inStock ? ' is-in' : ' is-out'}`}>
                  {draft.inStock ? 'In stock' : 'Out of stock'}
                </span>
              </div>
            </div>

            <p className="admin-preview-note">This is how the product card will look in the CPU list.</p>
          </aside>
        </div>

        <div className="admin-form-actions">
          <button type="button" className="admin-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="admin-primary">{product ? 'Save changes' : 'Create product'}</button>
        </div>
      </form>
    </div>
  );
}
