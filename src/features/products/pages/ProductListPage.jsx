import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import {
  PAGE_SIZE,
  fetchCategoryProducts,
  viewPage,
  selectProducts,
  selectProductsTotal,
  selectProductsPage,
  selectProductsTotalPages,
  selectProductsStatus,
  selectProductsError,
} from '../productsSlice';
import { applyCatalog, isLocalProduct } from '../../admin/catalog';
import { selectCatalog } from '../../admin/catalogSlice';
import { Icon } from '../../../components/ui/Icons';
import '../../../styles/products.css';

const SORT_OPTIONS = [
  { value: 'popular', label: 'Most Popular' },
  { value: 'price_asc', label: 'Cheapest' },
  { value: 'offers', label: 'Most Offers' },
  { value: 'price_desc', label: 'Highest Price' },
  { value: 'name', label: 'Name' },
];

const EMPTY_FILTERS = { q: '', sort: '', brand: '', minPrice: '', maxPrice: '' };

function visiblePages(currentPage, pageCount) {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, index) => index + 1);
  if (currentPage <= 4) return [1, 2, 3, 4, 5, 6, 'after', pageCount];
  if (currentPage >= pageCount - 3) return [1, 'before', pageCount - 5, pageCount - 4, pageCount - 3, pageCount - 2, pageCount - 1, pageCount];
  return [1, 'before', currentPage - 1, currentPage, currentPage + 1, 'after', pageCount];
}

function priceLabel({ minPrice, maxPrice }) {
  if (minPrice && maxPrice) return `£${minPrice}–£${maxPrice}`;
  if (minPrice) return `from £${minPrice}`;
  return `up to £${maxPrice}`;
}

/**
 * Shared listing page for a category and for global search.
 * `category` is an API slug, or '' for a search across every category.
 */
export default function ProductListPage({ category = '', title = 'Products' }) {
  const dispatch = useDispatch();
  const products = useSelector(selectProducts);
  const total = useSelector(selectProductsTotal);
  const page = useSelector(selectProductsPage);
  const totalPages = useSelector(selectProductsTotalPages);
  const status = useSelector(selectProductsStatus);
  const error = useSelector(selectProductsError);
  const catalog = useSelector(selectCatalog);

  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = searchParams.get('q') || '';
  const [filters, setFilters] = useState(() => ({ ...EMPTY_FILTERS, q: urlQuery }));
  const [searchDraft, setSearchDraft] = useState(urlQuery);
  const [brandDraft, setBrandDraft] = useState('');
  const [priceDraft, setPriceDraft] = useState({ minPrice: '', maxPrice: '' });
  const [reloadKey, setReloadKey] = useState(0);
  const filtersRef = useRef(filters);
  const pageRef = useRef(1);
  const requestRef = useRef(null);

  const load = useCallback((nextPage, force = false, override) => {
    const active = override || filtersRef.current;
    pageRef.current = nextPage;
    requestRef.current?.abort();
    const query = { category, page: nextPage, limit: PAGE_SIZE, ...active };
    dispatch(viewPage(query));
    requestRef.current = dispatch(fetchCategoryProducts(force ? { ...query, force } : query));
  }, [dispatch, category]);

  const applyFilters = useCallback((patch) => {
    const next = { ...filtersRef.current, ...patch };
    filtersRef.current = next;
    setFilters(next);
    load(1, false, next);
  }, [load]);

  const updateUrlQuery = useCallback((q) => {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      if (q) next.set('q', q);
      else next.delete('q');
      return next;
    }, { replace: true });
  }, [setSearchParams]);

  // The header search navigates here with ?q=...; keep the page filter in sync.
  useEffect(() => {
    if (urlQuery === filtersRef.current.q) return;
    const next = { ...filtersRef.current, q: urlQuery };
    filtersRef.current = next;
    setFilters(next);
    setSearchDraft(urlQuery);
    load(1, false, next);
  }, [urlQuery, load]);

  useEffect(() => {
    load(pageRef.current);
    return () => requestRef.current?.abort();
  }, [load, reloadKey]);

  const retry = () => setReloadKey((key) => key + 1);
  const pages = visiblePages(page, totalPages);
  const hasFilters = Boolean(filters.q || filters.sort || filters.brand || filters.minPrice || filters.maxPrice);

  // Apply the local admin catalog (created / edited / deleted products) on top of the API page.
  const mergedProducts = useMemo(
    () => applyCatalog(products, catalog, { page, filters, category }),
    [products, catalog, page, filters, category]
  );
  const createdOnPage = mergedProducts.filter((item) => isLocalProduct(item.id)).length;
  const displayTotal = total + (page === 1 ? createdOnPage : 0);

  const submitSearch = (event) => {
    event.preventDefault();
    const q = searchDraft.trim();
    if (q === filtersRef.current.q) return;
    applyFilters({ q });
    updateUrlQuery(q);
  };

  const clearSearch = () => {
    setSearchDraft('');
    applyFilters({ q: '' });
    updateUrlQuery('');
  };

  const applyBrand = (event) => {
    event.preventDefault();
    const brand = brandDraft.trim();
    if (brand === filtersRef.current.brand) return;
    applyFilters({ brand });
  };

  const commitBrand = () => {
    const brand = brandDraft.trim();
    if (brand !== filtersRef.current.brand) applyFilters({ brand });
  };

  const applyPrice = (event) => {
    event.preventDefault();
    applyFilters({
      minPrice: String(priceDraft.minPrice).trim(),
      maxPrice: String(priceDraft.maxPrice).trim(),
    });
  };

  const clearFilters = () => {
    setSearchDraft('');
    setBrandDraft('');
    setPriceDraft({ minPrice: '', maxPrice: '' });
    applyFilters(EMPTY_FILTERS);
    updateUrlQuery('');
  };

  return (
    <section className="products-page">
      <div className="products-toolbar">
        <form className="products-search" role="search" onSubmit={submitSearch}>
          <Icon name="search" />
          <input
            aria-label={`Search ${title}`}
            placeholder={`Search ${title}...`}
            value={searchDraft}
            onChange={(event) => setSearchDraft(event.target.value)}
          />
          {searchDraft && <button type="button" className="search-clear" onClick={clearSearch} aria-label="Clear search">✕</button>}
          <button type="submit">Search</button>
        </form>

        <div className="products-sort" aria-label={`Sort ${title}`}>
          <span className="sort-label"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M8 12h11m-8 5h8" /><path d="M4 17V5m0 12-2-2m2 2 2-2" /></svg>SORT</span>
          {SORT_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              className={filters.sort === option.value ? 'selected' : ''}
              aria-pressed={filters.sort === option.value}
              onClick={() => applyFilters({ sort: filters.sort === option.value ? '' : option.value })}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="products-filters" aria-label="Product filters">
          <form className="products-filter-field products-brand-filter" onSubmit={applyBrand}>
            <span>Brand</span>
            <input
              aria-label="Brand"
              placeholder="Any"
              value={brandDraft}
              onChange={(event) => setBrandDraft(event.target.value)}
              onBlur={commitBrand}
            />
          </form>
          <form className="products-price-filter" onSubmit={applyPrice}>
            <span>Price £</span>
            <input
              aria-label="Minimum price"
              inputMode="numeric"
              placeholder="Min"
              value={priceDraft.minPrice}
              onChange={(event) => setPriceDraft((draft) => ({ ...draft, minPrice: event.target.value }))}
            />
            <span className="price-dash">–</span>
            <input
              aria-label="Maximum price"
              inputMode="numeric"
              placeholder="Max"
              value={priceDraft.maxPrice}
              onChange={(event) => setPriceDraft((draft) => ({ ...draft, maxPrice: event.target.value }))}
            />
            <button type="submit">Apply</button>
          </form>
          {hasFilters && <button type="button" className="clear-filters" onClick={clearFilters}>Clear all</button>}
        </div>
      </div>

      <div className="products-results">
        <h1 className="visually-hidden">{title}</h1>
        <div className="products-result-meta">
          <span>
            <b>{status === 'ready' ? displayTotal.toLocaleString('en-GB') : '…'}</b> products
            {filters.q && <> matching <b>“{filters.q}”</b></>}
            {filters.brand && <> · <b>{filters.brand}</b></>}
            {(filters.minPrice || filters.maxPrice) && <> · <b>{priceLabel(filters)}</b></>}
          </span>
          <span>Page {page} of {totalPages}</span>
        </div>

        {(status === 'loading' || status === 'idle') && <div className="product-grid" aria-busy="true">{Array.from({ length: 6 }, (_, index) => <div className="product-card skeleton" key={index} />)}</div>}
        {status === 'failed' && <div className="products-message"><h2>Couldn&apos;t load products</h2><p>{error}</p><button type="button" onClick={retry}>Try again</button></div>}
        {status === 'ready' && mergedProducts.length === 0 && (
          <div className="products-message">
            <h2>No products found</h2>
            <p>{hasFilters ? 'Try a different search or clear the filters.' : 'The API returned no products for this category.'}</p>
            {hasFilters && <button type="button" onClick={clearFilters}>Clear all filters</button>}
          </div>
        )}
        {status === 'ready' && mergedProducts.length > 0 && <>
          <div className="product-grid">{mergedProducts.map((product) => <ProductCard key={product.id} product={product} />)}</div>
          {totalPages > 1 && <nav className="products-pagination" aria-label="Product pages">
            <button className="pagination-arrow" type="button" onClick={() => load(page - 1)} disabled={page <= 1} aria-label="Previous page"><span className="chevron-left" /></button>
            {pages.map((item, index) => typeof item === 'number' ? <button className={`pagination-page${item === page ? ' active' : ''}`} type="button" key={item} onClick={() => item !== page && load(item)} aria-current={item === page ? 'page' : undefined} aria-label={`Page ${item}`}>{item}</button> : <span className="pagination-ellipsis" key={`${item}-${index}`} aria-hidden="true">...</span>)}
            <button className="pagination-arrow" type="button" onClick={() => load(page + 1)} disabled={page >= totalPages} aria-label="Next page"><span className="chevron-right" /></button>
          </nav>}
        </>}
      </div>
    </section>
  );
}
