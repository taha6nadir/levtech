import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Icon, CategoryIcon } from '../../../components/ui/Icons';
import { categories, ENABLED_CATEGORY_SLUGS } from '../data/categories';

function CategoryCard({ icon, name, count, slug }) {
  const content = (
    <>
      <span className="category-icon"><CategoryIcon name={icon} /></span>
      <div><h3>{name}</h3><p>{count} parts</p></div>
    </>
  );

  if (ENABLED_CATEGORY_SLUGS.includes(slug)) {
    return <Link className="category-card" to={`/category/${slug}`}>{content}</Link>;
  }
  return <article className="category-card">{content}</article>;
}

export default function HomePage() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');

  const submitSearch = (event) => {
    event.preventDefault();
    const q = searchTerm.trim();
    if (!q) return;
    navigate(`/search?q=${encodeURIComponent(q)}`);
  };

  return (
    <main>
      <section className="hero" id="home">
        <div className="holly" aria-hidden="true"><i /><i /><i /><b /><b /><b /></div>
        <p className="eyebrow">MERRY CHRISTMAS</p>
        <h1>Hardware Prices,<br /><span>Compared.</span></h1>
        <p className="hero-copy">Comparing 21,000+ PC parts across 38 UK retailers, prices read daily on popular<br className="desktop-break" /> parts.</p>
        <form className="hero-search" role="search" onSubmit={submitSearch}>
          <Icon name="search" />
          <input aria-label="Search components" placeholder="Search CPUs, GPUs, RAM..." value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} />
          <button type="submit">Search</button>
        </form>
        <div className="hero-links"><div><small>Build it from scratch?</small><strong>Select your parts!</strong><span>&gt;</span></div><div><small>Ready-made PC?</small><strong>Browse our Pre-builts.</strong><span>&gt;</span></div></div>
      </section>

      <section className="categories" id="categories">
        <div className="section-heading"><h2>Shop by category</h2><a href="#categories">Browse everything <span>&gt;</span></a></div>
        <div className="category-grid">
          {categories.map(([icon, name, count, slug]) => (
            <CategoryCard key={slug} icon={icon} name={name} count={count} slug={slug} />
          ))}
        </div>
      </section>
    </main>
  );
}
