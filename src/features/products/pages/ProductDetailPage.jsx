import { notify } from '../../../components/common/notify';
import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Icon } from '../../../components/ui/Icons';
import NotFound from '../../../components/common/NotFound';
import { selectCatalog } from '../../admin/catalogSlice';
import { isLocalProduct } from '../../admin/catalog';
import { fetchProductBySlug } from '../../../services/api';
import { selectIsFavorite, toggleFavorite } from '../../favorites/favoritesSlice';
import useAddProduct from '../../cart/useAddProduct';
import { useAuth } from '../../auth/AuthContext';
import { getKnownProduct, productKey, rememberProduct } from '../knownProducts';
import { categoryLabelBySlug } from '../../categories/data/categories';
import '../../../styles/products.css';
import '../../../styles/product-detail.css';

const money = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' });

function productOffers(prices) {
  return Array.isArray(prices) ? prices.filter((offer) => Number.isFinite(Number(offer.price))) : [];
}

function bestOffer(offers) {
  const sorted = [...offers].sort((a, b) => Number(a.price) - Number(b.price));
  return sorted.find((offer) => offer.inStock) || sorted[0] || null;
}

function withEdits(product, catalog) {
  const edit = catalog?.edits?.[product.id];
  return edit ? { ...product, ...edit } : product;
}

/**
 * Finds a product without the network: navigation state, the known-products
 * cache, or the local admin catalog. `deleted` hides products the admin removed.
 */
function resolveProduct(key, catalog, stateProduct) {
  const fromState = stateProduct && (productKey(stateProduct) === key || stateProduct.id === key)
    ? stateProduct
    : null;
  const created = Array.isArray(catalog?.created) ? catalog.created : [];
  const local = created.find((item) => productKey(item) === key || item.id === key) || null;
  const candidate = local || fromState || getKnownProduct(key);

  if (!candidate) return { product: null, deleted: false };
  if ((catalog?.deleted || []).some((item) => item.id === candidate.id)) {
    return { product: null, deleted: true };
  }
  return { product: withEdits(candidate, catalog), deleted: false };
}

function formatReleaseDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric' });
}

export default function ProductDetailPage() {
  const { slug, id } = useParams();
  const key = slug || id || '';
  const location = useLocation();
  const stateProduct = location.state?.product || null;
  const dispatch = useDispatch();
  const { isLoggedIn, openLogin } = useAuth();
  const catalog = useSelector(selectCatalog);

  const [product, setProduct] = useState(null);
  const { canAdd, add, isAdmin } = useAddProduct(product);
  const [status, setStatus] = useState('loading'); // loading | ready | missing | failed
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  const favorite = useSelector(selectIsFavorite(product?.id));
  const liked = isLoggedIn && favorite;

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const resolved = resolveProduct(key, catalog, stateProduct);

    if (resolved.deleted) {
      setProduct(null);
      setStatus('missing');
      return () => { active = false; };
    }

    if (resolved.product) {
      setProduct(resolved.product);
      setStatus('ready');
      setError(null);
      rememberProduct(resolved.product);
    } else {
      setProduct(null);
      setStatus('loading');
    }

    // Favorites only store a card snapshot; upgrade it to the full product.
    const needsFetch = !resolved.product
      || (resolved.product.description === undefined && !isLocalProduct(resolved.product.id));

    if (!needsFetch) {
      return () => { active = false; };
    }

    const lookup = resolved.product?.slug || key;
    fetchProductBySlug(lookup, { signal: controller.signal })
      .then((found) => {
        if (!active) return;
        if (!found) {
          if (!resolved.product) setStatus('missing');
          return;
        }
        const full = withEdits(found, catalog);
        setProduct(full);
        setStatus('ready');
        setError(null);
        rememberProduct(full);
      })
      .catch((fetchError) => {
        if (!active || fetchError.name === 'CanceledError' || fetchError.code === 'ERR_CANCELED') return;
        // A partial card snapshot can still be shown if the refresh fails.
        if (resolved.product) return;
        setStatus('failed');
        setError(fetchError.message || 'Could not load this product.');
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [key, catalog, stateProduct, reloadKey]);

  const offers = useMemo(() => productOffers(product?.prices), [product]);
  const best = useMemo(() => bestOffer(offers), [offers]);

  if (status === 'missing') return <NotFound message="That product isn’t available." />;

  if (status === 'loading') {
    return (
      <section className="products-page product-detail-page">
        <div className="product-detail-skeleton" aria-busy="true" aria-label="Loading product">
          <div className="product-detail-skeleton-media" />
          <div className="product-detail-skeleton-lines">
            <span /><span /><span /><span />
          </div>
        </div>
      </section>
    );
  }

  if (status === 'failed') {
    return (
      <section className="products-page product-detail-page">
        <div className="products-message">
          <h2>Couldn’t load this product</h2>
          <p>{error}</p>
          <button type="button" onClick={() => setReloadKey((value) => value + 1)}>Try again</button>
        </div>
      </section>
    );
  }

  const title = product.displayName || product.name || 'Product';
  const categorySlug = product.category?.slug || '';
  const categoryName = categoryLabelBySlug[categorySlug] || product.category?.name || 'Products';
  const categoryHref = categorySlug ? `/category/${categorySlug}` : '/search';
  const image = product.imageUrl || product.officialImage;
  const prices = offers.map((offer) => Number(offer.price)).sort((a, b) => a - b);
  const specs = [
    ['Brand', product.brand],
    ['Model', product.model],
    ['MPN', product.mpn],
    ['GTIN', product.gtin13],
    ['Category', categoryName],
    ['Release date', formatReleaseDate(product.releaseDate)],
    ['Retailers', offers.length ? String(offers.length) : ''],
    ['Best price', best ? money.format(Number(best.price)) : ''],
  ].filter(([, value]) => value);

  const toggleLike = () => {
    if (isAdmin) return;
    if (!isLoggedIn) {
      openLogin();
      return;
    }
    dispatch(toggleFavorite({
      id: product.id,
      slug: product.slug,
      name: product.name,
      displayName: product.displayName,
      brand: product.brand,
      imageUrl: product.imageUrl,
      officialImage: product.officialImage,
      prices: product.prices,
      category: product.category,
    }));
    notify('Favorites updated');
  };

  return (
    <section className="products-page product-detail-page">
      <nav className="products-breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link to={categoryHref}>{categoryName}</Link>
        <span aria-hidden="true">/</span>
        <b>{title}</b>
      </nav>

      <article className="product-detail-card">
        <div className="product-detail-media">
          {image
            ? <img src={image} alt={title} />
            : <span className="product-detail-media-empty">No image available</span>}
        </div>

        <div className="product-detail-info">
          <span className="product-category">{categoryName}</span>
          <h1>{title}</h1>
          {product.brand && <p className="product-detail-brand">{product.brand}</p>}

          <div className="product-detail-price">
            {best
              ? <>
                  <strong>{money.format(Number(best.price))}</strong>
                  {prices.length > 1 && <span>{money.format(prices[0])} – {money.format(prices[prices.length - 1])}</span>}
                </>
              : <em className="no-price">No prices available</em>}
          </div>

          {best && (
            <span className={`product-detail-stock${best.inStock ? ' in' : ' out'}`}>
              {best.inStock ? 'In stock' : 'Out of stock'}
            </span>
          )}

          <div className="product-detail-actions">
            {!isAdmin && <button
              type="button"
              className={`product-detail-like${liked ? ' is-liked' : ''}`}
              onClick={toggleLike}
              aria-pressed={liked}
              aria-label={liked ? `Remove ${title} from liked` : `Like ${title}`}
              title={isLoggedIn ? (liked ? 'Remove from liked' : 'Add to liked') : 'Sign in to like'}
            >
              <Icon name="heart" />
              {liked ? 'Liked' : 'Like'}
            </button>}

            {!isAdmin && <button type="button" className="product-detail-cart" disabled={!canAdd} onClick={add} title={canAdd ? "Add to cart" : "Unavailable"}>
              {canAdd ? 'Add to cart' : 'Unavailable'}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1.4" /><circle cx="18" cy="20" r="1.4" /><path d="M2 3h3l2.4 11.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.5L21 7H6" /></svg>
            </button>}
          </div>

          <p className="product-detail-note">
            {offers.length
              ? `Compared across ${offers.length} ${offers.length === 1 ? 'retailer' : 'retailers'}.`
              : 'No retailer prices are listed for this product yet.'}
          </p>
        </div>
      </article>

      <section className="product-detail-section" aria-labelledby="detail-offers-title">
        <h2 id="detail-offers-title">Prices from retailers</h2>
        {offers.length === 0 ? (
          <p className="product-detail-empty">No prices available right now.</p>
        ) : (
          <ul className="product-detail-offers">
            {offers.map((offer, index) => (
              <li className="product-detail-offer" key={`${offer.retailer || 'retailer'}-${index}`}>
                <span className="product-detail-retailer">{offer.retailer || 'Retailer'}</span>
                <span className={`product-detail-availability${offer.inStock === false ? ' out' : ' in'}`}>
                  {offer.inStock === false ? 'Out of stock' : 'In stock'}
                </span>
                <strong>{money.format(Number(offer.price))}</strong>
              </li>
            ))}
          </ul>
        )}
      </section>

      {product.description && (
        <section className="product-detail-section" aria-labelledby="detail-about-title">
          <h2 id="detail-about-title">About this product</h2>
          <p className="product-detail-description">{product.description}</p>
        </section>
      )}

      {specs.length > 0 && (
        <section className="product-detail-section" aria-labelledby="detail-specs-title">
          <h2 id="detail-specs-title">Specifications</h2>
          <dl className="product-detail-specs">
            {specs.map(([label, value]) => (
              <div className="product-detail-spec" key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </section>
  );
}
