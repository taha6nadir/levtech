import { useParams } from 'react-router-dom';
import { categoryLabelBySlug } from '../../categories/data/categories';
import NotFound from '../../../components/common/NotFound';
import ProductListPage from './ProductListPage';

export default function CategoryPage() {
  const { slug } = useParams();
  const title = categoryLabelBySlug[slug];

  if (!title) return <NotFound message="That category doesn’t exist." />;

  return <ProductListPage key={slug} category={slug} title={title} />;
}
