import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import Hero from '../components/Hero';
import { productsAPI } from '../services/api';
import {
  handleProductImageError,
  resolveProductImage
} from '../utils/productImages';
import { getProductCategory } from '../utils/productContent';
import '../components/css/home.css';

const formatPrice = (price) => new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0
}).format(price);

const Home = () => {
  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ['products'],
    staleTime: 0,
    refetchOnWindowFocus: true,
    queryFn: async ({ signal }) => {
      const response = await productsAPI.getAll({ signal });
      return response.data.products;
    }
  });

  const featuredProducts = (data || []).slice(0, 3);

  return (
    <main className="home-page">
      <Hero />

      <section className="home-intro section-shell">
        <span className="eyebrow">Contemporary Fine Watchmaking</span>
        <h2>Designed to endure</h2>
        <p>
          Témpora brings together refined materials, precise lines and a
          confident presence in watches created to accompany generations.
        </p>
      </section>

      <section className="featured-section section-shell" aria-labelledby="featured-title">
        <div className="section-heading">
          <div>
            <span className="eyebrow">The Témpora Selection</span>
            <h2 id="featured-title">Featured Pieces</h2>
          </div>
          <Link to="/productos" className="text-link">
            View Full Collection
          </Link>
        </div>

        {error && (
          <div className="featured-state" role="alert">
            <p>We could not load the featured pieces. Please try again.</p>
            <button type="button" onClick={() => refetch()} disabled={isFetching}>
              {isFetching ? 'Loading...' : 'Try Again'}
            </button>
          </div>
        )}
        {!isLoading && !error && featuredProducts.length === 0 && (
          <p className="featured-state">No products are currently available.</p>
        )}
        <div className="featured-grid">
          {isLoading
            ? [1, 2, 3].map((item) => (
              <div className="featured-card featured-card-loading" key={item} />
            ))
            : featuredProducts.map((product) => (
              <article className="featured-card" key={product._id}>
                <Link to={`/productos/${product._id}`} className="featured-image-link">
                  <img
                    src={resolveProductImage(product.image)}
                    onError={handleProductImageError}
                    alt={product.name}
                    loading="lazy"
                  />
                </Link>
                <div className="featured-card-content">
                  <span className="featured-category">
                    {getProductCategory(product.category)}
                  </span>
                  <h3>{product.name}</h3>
                  <div className="featured-card-footer">
                    <span>{formatPrice(product.price)}</span>
                    <Link to={`/productos/${product._id}`}>Discover</Link>
                  </div>
                </div>
              </article>
            ))}
        </div>
      </section>

      <section className="brand-values">
        <div className="section-shell brand-values-grid">
          <article>
            <span>01</span>
            <h3>Curated Selection</h3>
            <p>A focused, cohesive collection built around watches with character.</p>
          </article>
          <article>
            <span>02</span>
            <h3>Refined Materials</h3>
            <p>Gold, steel and finishes chosen to retain their presence over time.</p>
          </article>
          <article>
            <span>03</span>
            <h3>Personal Service</h3>
            <p>Clear, attentive guidance before and after every inquiry.</p>
          </article>
        </div>
      </section>

      <section className="home-cta section-shell">
        <div>
          <span className="eyebrow">Precious Metal Valuation</span>
          <h2>Discover the estimated value of your gold</h2>
          <p>
            Get an estimate based on current market pricing and securely save
            your valuation request.
          </p>
        </div>
        <Link to="/vender-oro" className="primary-link">
          Get a Valuation
        </Link>
      </section>
    </main>
  );
};

export default Home;
