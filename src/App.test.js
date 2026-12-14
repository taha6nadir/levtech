import { render, screen, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import App from './App';
import productsReducer from './features/products/productsSlice';
import favoritesReducer from './features/favorites/favoritesSlice';
import catalogReducer, { createProduct } from './features/admin/catalogSlice';
import { applyCatalog } from './features/admin/catalog';
import { fetchProducts, fetchProductBySlug } from './services/api';

jest.mock('./services/api');

const product = {
  id: 'p1',
  slug: 'amd-ryzen-5-5600',
  name: 'AMD Ryzen 5 5600',
  brand: 'AMD',
  displayName: 'AMD Ryzen 5 5600',
  description: 'Six-core desktop processor for socket AM4.',
  model: 'Ryzen 5 5600',
  mpn: '100-100000927BOX',
  prices: [{ price: 120, retailer: 'Scan', url: 'https://example.com/cpu', inStock: true }],
};

function renderApp(initialEntries = ['/']) {
  const store = configureStore({
    reducer: { products: productsReducer, favorites: favoritesReducer, catalog: catalogReducer },
  });
  const view = render(
    <Provider store={store}>
      <MemoryRouter initialEntries={initialEntries}>
        <App />
      </MemoryRouter>
    </Provider>
  );
  return { store, unmount: view.unmount };
}

function signInAs(role) {
  window.localStorage.setItem('vantaspec:role', role);
}

beforeEach(() => {
  window.localStorage.clear();
  fetchProducts.mockReset();
  fetchProducts.mockResolvedValue({ products: [], total: 0, page: 1, totalPages: 1 });
  fetchProductBySlug.mockReset();
  fetchProductBySlug.mockResolvedValue(null);
});

afterEach(() => {
  jest.restoreAllMocks();
});

test('renders the home page shell', () => {
  renderApp();
  expect(screen.getByText('VANTASPEC')).toBeInTheDocument();
});

test('the header search searches every category with the typed query', async () => {
  renderApp();
  userEvent.type(screen.getByLabelText('Search hardware'), 'ryzen{enter}');

  await waitFor(() => {
    expect(fetchProducts).toHaveBeenCalledWith(expect.objectContaining({ page: 1, q: 'ryzen' }));
  });
  const lastCall = fetchProducts.mock.calls[fetchProducts.mock.calls.length - 1][0];
  expect(lastCall.category).toBe('');
});

test('a category page fetches its own category', async () => {
  renderApp(['/category/gpus']);

  await waitFor(() => {
    expect(fetchProducts).toHaveBeenCalledWith(expect.objectContaining({ category: 'gpus', page: 1 }));
  });
  expect(screen.getByRole('heading', { name: 'GPUs' })).toBeInTheDocument();
});

test('an unknown category shows the not-found page', () => {
  renderApp(['/category/not-a-category']);
  expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
});

test('home category cards link to their category pages', () => {
  renderApp();
  expect(screen.getByRole('link', { name: /GPUs 1,199 parts/ })).toHaveAttribute('href', '/category/gpus');
  expect(screen.getByRole('link', { name: /RAM 1,058 parts/ })).toHaveAttribute('href', '/category/ram');
});

test('local catalog products are limited to their own category', () => {
  const catalog = {
    created: [{
      id: 'local-gpu',
      name: 'Test GPU',
      category: { name: 'GPUs', slug: 'gpus' },
      prices: [{ price: 500 }],
    }],
    edits: {},
    deleted: [],
  };

  expect(applyCatalog([], catalog, { category: 'gpus' })).toHaveLength(1);
  expect(applyCatalog([], catalog, { category: 'cpus' })).toHaveLength(0);
});

test('clicking a product card opens its detail page', async () => {
  fetchProducts.mockResolvedValue({ products: [product], total: 1, page: 1, totalPages: 1 });
  renderApp(['/category/cpus']);

  await screen.findByText('AMD Ryzen 5 5600');
  userEvent.click(screen.getByRole('link', { name: 'View AMD Ryzen 5 5600' }));

  expect(await screen.findByRole('heading', { level: 1, name: 'AMD Ryzen 5 5600' })).toBeInTheDocument();
  expect(screen.getByText('Six-core desktop processor for socket AM4.')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /add to cart/i })).toBeInTheDocument();
});

test('cards and detail pages link internally instead of to retailers', async () => {
  fetchProducts.mockResolvedValue({ products: [product], total: 1, page: 1, totalPages: 1 });
  renderApp(['/category/cpus']);

  await screen.findByText('AMD Ryzen 5 5600');
  expect(document.querySelector('a[href="https://example.com/cpu"]')).toBeNull();
  expect(screen.getByRole('link', { name: 'View AMD Ryzen 5 5600' })).toHaveAttribute('href', '/product/amd-ryzen-5-5600');

  userEvent.click(screen.getByRole('link', { name: 'View AMD Ryzen 5 5600' }));
  await screen.findByRole('heading', { level: 1, name: 'AMD Ryzen 5 5600' });

  expect(document.querySelector('a[href="https://example.com/cpu"]')).toBeNull();
  expect(screen.getByText('Scan')).toBeInTheDocument();
});

test('like and add-to-cart on a card do not open the product page', async () => {
  signInAs('customer');
  fetchProducts.mockResolvedValue({ products: [product], total: 1, page: 1, totalPages: 1 });
  renderApp(['/category/cpus']);

  await screen.findByText('AMD Ryzen 5 5600');
  userEvent.click(screen.getByRole('button', { name: 'Add to cart' }));
  userEvent.click(screen.getByRole('button', { name: 'Like AMD Ryzen 5 5600' }));

  expect(screen.queryByRole('heading', { level: 1, name: 'AMD Ryzen 5 5600' })).not.toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'CPUs' })).toBeInTheDocument();
});

test('a direct product URL loads the product from the API', async () => {
  fetchProductBySlug.mockResolvedValue(product);
  renderApp(['/product/amd-ryzen-5-5600']);

  expect(await screen.findByRole('heading', { level: 1, name: 'AMD Ryzen 5 5600' })).toBeInTheDocument();
  expect(screen.getByText('Six-core desktop processor for socket AM4.')).toBeInTheDocument();
  expect(fetchProductBySlug).toHaveBeenCalledWith('amd-ryzen-5-5600', expect.any(Object));
});

test('an unknown product shows the not-found page', async () => {
  renderApp(['/product/does-not-exist']);

  expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
});

test('liking while signed out opens the login modal, then works after choosing a role', async () => {
  fetchProducts.mockResolvedValue({ products: [product], total: 1, page: 1, totalPages: 1 });
  renderApp(['/category/cpus']);

  await screen.findByText('AMD Ryzen 5 5600');
  userEvent.click(screen.getByRole('button', { name: 'Like AMD Ryzen 5 5600' }));

  expect(await screen.findByRole('dialog', { name: 'Sign in to like products' })).toBeInTheDocument();

  const loginButton = screen.getByRole('button', { name: 'Log in' });
  expect(loginButton).toBeDisabled();

  userEvent.click(screen.getByRole('radio', { name: /customer/i }));
  userEvent.click(screen.getByRole('button', { name: 'Log in' }));

  userEvent.click(screen.getByRole('button', { name: 'Like AMD Ryzen 5 5600' }));

  await waitFor(() => {
    expect(screen.getByRole('button', { name: 'Remove AMD Ryzen 5 5600 from liked' })).toBeInTheDocument();
  });
});

test('the liked page asks signed-out visitors to log in', async () => {
  renderApp(['/liked']);
  expect(await screen.findByRole('heading', { name: 'Sign in to see your liked products' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Log in' })).toBeInTheDocument();
});

test('the chosen Admin role is stored and restored after a reload', async () => {
  const first = renderApp();
  userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
  userEvent.click(await screen.findByRole('radio', { name: /admin/i }));
  userEvent.click(screen.getByRole('button', { name: 'Log in' }));

  await waitFor(() => expect(screen.getByRole('button', { name: 'Admin' })).toBeInTheDocument());
  expect(window.localStorage.getItem('vantaspec:role')).toBe('admin');

  first.unmount();
  renderApp();
  expect(screen.getByRole('button', { name: 'Admin' })).toBeInTheDocument();
});

test('the Customer role is stored too', async () => {
  renderApp();
  userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
  userEvent.click(await screen.findByRole('radio', { name: /customer/i }));
  userEvent.click(screen.getByRole('button', { name: 'Log in' }));

  await waitFor(() => expect(window.localStorage.getItem('vantaspec:role')).toBe('customer'));
  expect(screen.getByRole('button', { name: 'Demo customer' })).toBeInTheDocument();
});


test('an admin can open the admin products page from the header', async () => {
  signInAs('admin');
  renderApp();
  userEvent.click(screen.getByRole('link', { name: 'Admin' }));

  expect(await screen.findByRole('heading', { name: 'Admin products' })).toBeInTheDocument();
});

test('a customer is sent away from the admin products page', async () => {
  signInAs('customer');
  renderApp(['/admin/products']);

  await waitFor(() => {
    expect(screen.queryByRole('heading', { name: 'Admin products' })).not.toBeInTheDocument();
  });
  expect(screen.getByText('VANTASPEC')).toBeInTheDocument();
});

test('admin-created products appear in the public CPU grid', async () => {
  const { store } = renderApp(['/category/cpus']);
  await screen.findByRole('heading', { name: 'No products found' });

  act(() => {
    store.dispatch(createProduct({
      id: 'local-test',
      name: 'Warehouse Ryzen 7',
      displayName: 'Warehouse Ryzen 7',
      brand: 'AMD',
      prices: [{ price: 199, retailer: 'Your store', url: '', inStock: true }],
    }));
  });

  expect(await screen.findByText('Warehouse Ryzen 7')).toBeInTheDocument();
});

test('an admin can create a product from the admin page', async () => {
  signInAs('admin');
  renderApp(['/admin/products']);
  await screen.findByText(/No products yet/);

  userEvent.click(screen.getByRole('button', { name: 'Add product' }));
  userEvent.type(screen.getByLabelText('Name'), 'Custom Ryzen 9');
  userEvent.type(screen.getByLabelText(/price/i), '399.99');
  userEvent.click(screen.getByRole('button', { name: 'Create product' }));

  expect(await screen.findByText('Custom Ryzen 9')).toBeInTheDocument();
});

test('an admin can delete and restore a local product', async () => {
  signInAs('admin');
  jest.spyOn(window, 'confirm').mockReturnValue(true);
  renderApp(['/admin/products']);
  await screen.findByText(/No products yet/);

  userEvent.click(screen.getByRole('button', { name: 'Add product' }));
  userEvent.type(screen.getByLabelText('Name'), 'Temporary CPU');
  userEvent.type(screen.getByLabelText(/price/i), '99');
  userEvent.click(screen.getByRole('button', { name: 'Create product' }));
  await screen.findByText('Temporary CPU');

  userEvent.click(screen.getByRole('button', { name: 'Delete' }));
  await waitFor(() => expect(screen.getByRole('heading', { name: 'Hidden products' })).toBeInTheDocument());
  expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument();

  userEvent.click(screen.getByRole('button', { name: 'Restore' }));
  await waitFor(() => expect(screen.queryByRole('heading', { name: 'Hidden products' })).not.toBeInTheDocument());
  expect(screen.getByText('Temporary CPU')).toBeInTheDocument();
});
