import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchProducts } from '../../actions/productActions';
import api from '../../services/api';
import { getRecentlyViewedProducts } from '../../services/apiFunctions';
import { API_BASE_URL } from '../../constants';
import defaultImage from '../../assets/image-product-default.webp';
import { resolveDisplayPricing } from '../../utils/pricing';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

const RECENT_PRODUCTS_STORAGE_KEY = 'recentlyViewedProducts';

const ProductList = () => {
  const dispatch = useDispatch();
  const { products, loading } = useSelector((state) => state.products);
  const { token } = useSelector((state) => state.user);
  const [promotions, setPromotions] = useState([]);
  const [recentProducts, setRecentProducts] = useState([]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    dispatch(fetchProducts(token));
  }, [dispatch, token]);

  useEffect(() => {
    const fetchPromotions = async () => {
      try {
        const data = await api.get('/promotion-carousel/active');
        setPromotions(data);
      } catch (error) {
        console.error('Error fetching promotions:', error);
      }
    };

    fetchPromotions();
  }, []);

  useEffect(() => {
    const loadRecentlyViewed = async () => {
      try {
        if (token) {
          const data = await getRecentlyViewedProducts(token, 4);
          setRecentProducts(data);
          return;
        }

        const storedIds = JSON.parse(localStorage.getItem(RECENT_PRODUCTS_STORAGE_KEY) || '[]');
        const recent = storedIds
          .map((id) => products.find((product) => product.id === id))
          .filter(Boolean)
          .slice(0, 4);
        setRecentProducts(recent);
      } catch (error) {
        console.error('Error loading recently viewed products:', error);
      }
    };

    loadRecentlyViewed();
  }, [products, token]);

  const renderStars = (rating = 0) => {
    const safeRating = Math.round(rating);
    return Array.from({ length: 5 }, (_, index) => (
      <span key={index} className={index < safeRating ? 'text-warning' : 'text-muted'}>
        ★
      </span>
    ));
  };

  if (loading) {
    return <div className="text-center">Loading...</div>;
  }

  return (
    <>
      {promotions.length > 0 && (
        <div id="promotionsCarousel" className="carousel slide" data-bs-ride="carousel">
          <div className="carousel-indicators">
            {promotions.map((_, index) => (
              <button
                key={index}
                type="button"
                data-bs-target="#promotionsCarousel"
                data-bs-slide-to={index}
                className={index === 0 ? 'active' : ''}
                aria-current={index === 0 ? 'true' : undefined}
                aria-label={`Slide ${index + 1}`}
              ></button>
            ))}
          </div>
          <div className="carousel-inner">
            {promotions.map((promo, index) => (
              <div key={promo.id} className={`carousel-item ${index === 0 ? 'active' : ''}`}>
                <img src={`${API_BASE_URL}/attachments/${promo.attachmentId}/image`} className="d-block w-100" alt={promo.title} style={{ height: '500px', objectFit: 'cover' }} />
                <div className="carousel-caption d-none d-md-block">
                  <h5>{promo.title}</h5>
                  <p>{promo.description}</p>
                </div>
              </div>
            ))}
          </div>
          <button className="carousel-control-prev" type="button" data-bs-target="#promotionsCarousel" data-bs-slide="prev">
            <span className="carousel-control-prev-icon" aria-hidden="true"></span>
            <span className="visually-hidden">Previous</span>
          </button>
          <button className="carousel-control-next" type="button" data-bs-target="#promotionsCarousel" data-bs-slide="next">
            <span className="carousel-control-next-icon" aria-hidden="true"></span>
            <span className="visually-hidden">Next</span>
          </button>
        </div>
      )}

      <div className="container">
        {recentProducts.length > 0 && (
          <div className="mb-5">
            <h2 className="mb-4">Visto recientemente</h2>
            <div className="row row-cols-1 row-cols-md-2 row-cols-lg-4 g-4">
              {recentProducts.map((product) => {
                const pricing = resolveDisplayPricing(product);
                return (
                  <div className="col" key={product.id}>
                    <div className="card h-100 shadow-sm border-0">
                    <img
                      src={product.attachmentId && product.attachmentId !== 0 ? `${API_BASE_URL}/attachments/${product.attachmentId}/image` : defaultImage}
                      className="card-img-top"
                      alt={product.name}
                      style={{ height: '200px', objectFit: 'cover' }}
                    />
                    <div className="card-body d-flex flex-column">
                      <h6 className="card-title">{product.name}</h6>
                      <div className="mb-2">
                        {renderStars(product.rating)}
                        <small className="text-muted ms-2">({product.reviewCount || 0})</small>
                      </div>
                      <div className="mt-auto d-flex justify-content-between align-items-center">
                        <div className="d-flex flex-column">
                          <span className="h5 text-primary mb-0">${pricing.finalPrice}</span>
                          {pricing.hasDiscount && (
                            <small className="text-muted text-decoration-line-through">${pricing.originalPrice}</small>
                          )}
                        </div>
                        <Link to={`/client/products/${product.id}`} className="btn btn-outline-primary btn-sm">
                          Ver
                        </Link>
                      </div>
                    </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div>
          <h2 className="mb-4">Productos</h2>
          <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 row-cols-xl-4 g-4">
            {products.map((product) => {
              const pricing = resolveDisplayPricing(product);
              return (
                <div key={product.id} className="col">
                  <div className="card h-100 shadow-sm border-0">
                  <img src={product.attachmentId && product.attachmentId !== 0 ? `${API_BASE_URL}/attachments/${product.attachmentId}/image` : defaultImage} className="card-img-top" alt={product.name} style={{ height: '200px', objectFit: 'cover' }} />
                  <div className="card-body d-flex flex-column">
                    <h5 className="card-title">{product.name}</h5>
                    <div className="mb-2">
                      {renderStars(product.rating)}
                      <small className="text-muted ms-2">({product.reviewCount || 0})</small>
                    </div>
                    <div className="mt-auto">
                      <div className="d-flex justify-content-between align-items-center">
                        <div className="d-flex flex-column">
                          <span className="h4 text-primary mb-0">${pricing.finalPrice}</span>
                          {pricing.hasDiscount && (
                            <small className="text-muted text-decoration-line-through">${pricing.originalPrice}</small>
                          )}
                        </div>
                        <Link to={`/client/products/${product.id}`} className="btn btn-primary">
                          Ver detalles
                        </Link>
                      </div>
                    </div>
                  </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
};

export default ProductList;
