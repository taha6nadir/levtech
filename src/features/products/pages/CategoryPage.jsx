import { useParams } from 'react-router-dom';
import { useSelector,useDispatch } from 'react-redux';
import NotFound from '../../../components/common/NotFound';
import ProductListPage from './ProductListPage';
import { loadCategories } from '../../categories/categoriesSlice';
export default function CategoryPage(){
  const {slug}=useParams();
  const dispatch=useDispatch();
  const {categories,status,error}=useSelector(s=>s.categories);
  const category=categories.find(c=>c.slug===slug);
  if(!category && (status==='idle'||status==='loading')) return <section className="products-page">Loading categories…</section>;
  if(!category && status==='failed') return <section className="products-page"><p role="alert">{error}</p><button onClick={()=>dispatch(loadCategories())}>Try again</button></section>;
  if(!category) return <NotFound message="That category doesn't exist."/>;
  return <ProductListPage key={slug} category={slug} title={category.name}/>;
}
