import { render, screen, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import App from './App';
import productsReducer from './features/products/productsSlice';
import favoritesReducer from './features/favorites/favoritesSlice';
import catalogReducer, { createProduct } from './features/admin/catalogSlice';
import { fetchProducts } from './services/api';

jest.mock('./services/api');

const product = {
  id: 'p1',
  name: 'AMD Ryzen 5 5600',
  brand: 'AMD',
  displayName: 'AMD Ryzen 5 5600',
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
});

afterEach(() => {
  jest.restoreAllMocks();
});

test('renders the home page shell', () => {
  renderApp();
  expect(screen.getByText('VANTASPEC')).toBeInTheDocument();
});

test('the header search opens CPUs with the typed query', async () => {
  renderApp();
  userEvent.type(screen.getByLabelText('Search CPUs'), 'ryzen{enter}');

  await waitFor(() => {
    expect(fetchProducts).toHaveBeenCalledWith(expect.objectContaining({ category: 'cpus', page: 1, q: 'ryzen' }));
  });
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

test('an old logged-in flag is migrated to the customer role', () => {
  window.localStorage.setItem('vantaspec:logged', 'true');
  renderApp();
  expect(screen.getByRole('button', { name: 'Demo customer' })).toBeInTheDocument();
  expect(window.localStorage.getItem('vantaspec:role')).toBe('customer');
  expect(window.localStorage.getItem('vantaspec:logged')).toBeNull();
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
  await screen.findByRole('heading', { name: 'No CPUs found' });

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
