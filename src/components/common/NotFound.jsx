import { Link } from 'react-router-dom';
export default function NotFound({message='The page you are looking for could not be found.'}){
  return <main className="not-found-page"><span className="not-found-code">404</span><h1>Page not found</h1><p>{message}</p><div className="not-found-actions"><Link className="customer-primary" to="/">Back to home</Link><Link className="customer-secondary" to="/products">Browse products</Link></div></main>;
}
