import { notify } from '../../../components/common/notify';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { Icon } from '../../../components/ui/Icons';
import { selectIsFavorite, toggleFavorite } from '../../favorites/favoritesSlice';
import { useAuth } from '../../auth/AuthContext';
import useAddProduct from '../../cart/useAddProduct';
import { productKey } from '../knownProducts';

const money = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' });

function productOffers(prices) {
  return Array.isArray(prices) ? prices.filter((offer) => Number.isFinite(Number(offer.price))) : [];
}

function bestOffer(offers) {
  const sorted = [...offers].sort((a, b) => Number(a.price) - Number(b.price));
  return sorted.find((offer) => offer.inStock) || sorted[0] || null;
}

// Only the fields the card needs; keeps localStorage small.
function favoriteSnapshot(product) {
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    displayName: product.displayName,
    brand: product.brand,
    imageUrl: product.imageUrl,
    officialImage: product.officialImage,
    prices: product.prices,
    category: product.category,
  };
}

export default function ProductCard({ product }) {
  const dispatch = useDispatch();
  const { canAdd, add, isAdmin } = useAddProduct(product);
  const navigate = useNavigate();
  const { isLoggedIn, openLogin } = useAuth();
  const favorite = useSelector(selectIsFavorite(product.id));
  const liked = isLoggedIn && favorite;
  const offers = productOffers(product.prices);
  const offer = bestOffer(offers);
  const prices = offers.map((item) => Number(item.price)).sort((a, b) => a - b);
  const image = product.imageUrl || product.officialImage;
  const title = product.displayName || product.name;
  const retailer = offer?.retailer || 'Retailer';
  const categoryName = product.category?.name || 'Product';
  const detailHref = `/product/${encodeURIComponent(productKey(product))}`;
  const linkState = { product };

  // The whole card opens the product page; links still navigate on their own.
  const openDetails = (event) => {
    if (event.target.closest('a, button')) return;
    navigate(detailHref, { state: linkState });
  };

  const toggleLike = (event) => {
    // Liking must not open the product page.
    event.stopPropagation();
    if (isAdmin) return;
    if (!isLoggedIn) {
      openLogin();
      return;
    }
    dispatch(toggleFavorite(favoriteSnapshot(product)));
    notify('Favorites updated');
  };

  return (
    <article className="product-card" onClick={openDetails}>
      <Link className="product-media" to={detailHref} state={linkState} aria-label={`View ${title}`}>
        {image ? <img src={image} alt={title} loading="lazy" /> : <span className="product-media-empty">No image available</span>}
      </Link>

            {!isAdmin && <button
              type="button"
              className={`product-like${liked ? ' is-liked' : ''}`}
              onClick={toggleLike}
              aria-pressed={liked}
              aria-label={liked ? `Remove ${title} from liked` : `Like ${title}`}
              title={isLoggedIn ? (liked ? 'Remove from liked' : 'Add to liked') : 'Sign in to like'}
            >
              <Icon name="heart" />
            </button>}
      <div className="product-body">
        <span className="product-category">{categoryName}</span>
        <h3 className="product-name">
          <Link to={detailHref} state={linkState} title={title}>{title}</Link>
        </h3>
        {product.brand && <p className="product-brand">{product.brand}</p>}

        <div className="product-price">
          {offer ? <><strong>{money.format(Number(offer.price))}</strong>{prices.length > 1 && <span className="price-range">to {money.format(prices[prices.length - 1])}</span>}</> : <em className="no-price">No prices available</em>}
        </div>

        <div className="product-meta">
          <p className="product-retailer">Cheapest at <b>{retailer}</b> · {offers.length} {offers.length === 1 ? 'shop' : 'shops'}</p>

        </div>

        {!isAdmin && <button
          type="button"
          className="product-cta"
          disabled={!canAdd}
          title={canAdd ? "Add to cart" : "Unavailable"}
          onClick={(event) => { event.stopPropagation(); add(); }}
        >
          {canAdd ? 'Add to cart' : 'Unavailable'}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1.4" /><circle cx="18" cy="20" r="1.4" /><path d="M2 3h3l2.4 11.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.5L21 7H6" /></svg>
        </button>}
      </div>
    </article>
  );
}
