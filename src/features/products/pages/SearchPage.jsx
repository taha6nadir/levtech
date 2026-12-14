import { useSearchParams } from 'react-router-dom';
import ProductListPage from './ProductListPage';

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const q = (searchParams.get('q') || '').trim();
  const title = q ? `Results for “${q}”` : 'All products';

  return <ProductListPage category="" title={title} />;
}
