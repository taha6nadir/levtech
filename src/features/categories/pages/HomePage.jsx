import { useEffect } from 'react';
import { useDispatch,useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { loadCategories } from '../categoriesSlice';
import { fetchCategoryProducts,viewPage,selectProducts,selectProductsStatus } from '../../products/productsSlice';
import { CategoryIcon } from '../../../components/ui/Icons';
import { categories as categoryMetadata } from '../data/categories';
import ProductCard from '../../products/components/ProductCard';
import { applyCatalog } from '../../admin/catalog';
export default function HomePage(){
  const dispatch=useDispatch();
  const {categories,status,error}=useSelector(s=>s.categories);
  const products=useSelector(selectProducts);
  const productStatus=useSelector(selectProductsStatus);
  const catalog=useSelector(s=>s.catalog);
  useEffect(()=>{const query={page:1,limit:12,sort:'popular'};dispatch(viewPage(query));const req=dispatch(fetchCategoryProducts(query));return ()=>req.abort();},[dispatch]);
  return <main>
    <section className="hero"><p className="eyebrow">LEVTECH</p><h1>Find your next<br/><span>hardware upgrade.</span></h1><p className="hero-copy">Explore computer components and gaming accessories.</p><Link to="/products">Browse products</Link></section>
    <section className="categories"><div className="section-heading"><h2>Shop by category</h2><Link to="/products">Browse everything</Link></div>
      {status==='loading'&&<p>Loading categories…</p>}{status==='failed'&&<p role="alert">{error} <button onClick={()=>dispatch(loadCategories())}>Retry</button></p>}
      <div className="category-grid">{categories.map(c=><Link className="category-card" key={c.id} to={'/category/'+c.slug}><span className="category-icon" aria-hidden="true"><CategoryIcon name={categoryMetadata.find(entry => entry[3] === c.slug)?.[0] || 'cpu'}/></span><div><h3>{c.name}</h3><p>{c.count!=null?c.count+' parts':c.description}</p></div></Link>)}</div>
    </section>
    <section className="products-page"><h2>Popular products</h2>{productStatus==='loading'&&<p>Loading products…</p>}{productStatus==='failed'&&<p>Popular products unavailable.</p>}<div className="product-grid">{productStatus==='ready'&&applyCatalog(products,catalog).map(p=><ProductCard key={p.id} product={p}/>)}</div></section>
  </main>;
}
