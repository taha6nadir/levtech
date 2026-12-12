import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import App from './App';
import store from './app/store';

test('unknown routes offer a way back home', () => {
  render(<MemoryRouter initialEntries={['/missing-page']}><App /></MemoryRouter>);
  expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Back to home' })).toHaveAttribute('href', '/');
});

test('visitors attempting checkout are sent to login', () => {
  render(<Provider store={store}><MemoryRouter initialEntries={['/checkout']}><App /></MemoryRouter></Provider>);
  expect(screen.getByRole('heading', { name: 'Log in' })).toBeInTheDocument();
});
