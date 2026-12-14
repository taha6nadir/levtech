import { Link } from 'react-router-dom';
import { Icon } from '../ui/Icons';
import hardware from '../../assets/levtech-hardware.svg';

const features = [
  {icon:'search', title:'Explore hardware', description:'Find processors, graphics cards, storage, peripherals and more in a single catalogue.'},
  {icon:'heart', title:'Save your favorites', description:'Keep track of the components you like and return to them whenever you need.'},
  {icon:'cart', title:'Plan your next build', description:'Put your selected components in a cart and review the estimated total before checkout.'}
];
export default function About(){
  return <main className="about-page">
    <nav className="customer-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><span>/</span><span>About</span></nav>
    <section className="about-hero">
      <div className="about-intro"><span className="customer-eyebrow">ABOUT LEVTECH</span><h1>Better hardware.<br/><span>Smarter choices.</span></h1><p>LevTech brings PC hardware and gaming accessories together in a modern, easy-to-use catalogue. Discover your next upgrade without losing track of the details that matter.</p><Link className="customer-primary" to="/products">Explore the catalogue <span aria-hidden="true">→</span></Link></div>
      <div className="about-art"><img src={hardware} alt="Illustration of computer hardware"/><div><small>BUILT FOR YOUR</small><strong>Next upgrade.</strong></div></div>
    </section>
    <section className="about-features"><div className="customer-section-heading"><span className="customer-eyebrow">THE EXPERIENCE</span><h2>Everything in one place</h2><p>From discovering components to organizing your next purchase.</p></div><div className="about-feature-grid">{features.map(feature=><article key={feature.title}><span className="about-icon"><Icon name={feature.icon}/></span><h3>{feature.title}</h3><p>{feature.description}</p></article>)}</div></section>
    <section className="about-project"><div><span className="customer-eyebrow">BEHIND THE PROJECT</span><h2>Built to learn. Designed to explore.</h2><p>LevTech is an educational web development project built with React and Redux Toolkit. Product information and retailer prices are supplied by VantaSpec. Orders and checkout are simulated; no real payment is collected.</p></div><Link className="customer-secondary" to="/products">Start exploring →</Link></section>
  </main>;
}
