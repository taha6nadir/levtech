import { Link } from 'react-router-dom';

export default function NotFound({ message = 'That category or page isn’t available.' }) {
  return (
    <section className="products-page">
      <div className="products-message">
        <h2>Page not found</h2>
        <p>{message}</p>
        <Link to="/">Back to home</Link>
      </div>
    </section>
  );
}
