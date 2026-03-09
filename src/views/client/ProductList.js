import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchProducts } from '../../actions/productActions';
import api from '../../services/api';
import { API_BASE_URL } from '../../constants';
import defaultImage from '../../assets/image-product-default.webp';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

const ProductList = () => {
  const dispatch = useDispatch();
  const { products, loading } = useSelector(state => state.products);
  const { token } = useSelector(state => state.user);
  const [promotions, setPromotions] = useState([]);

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

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <span key={i} className={i <= rating ? 'text-warning' : 'text-muted'}>
          ★
        </span>
      );
    }
    return stars;
  };

  if (loading) {
    return <div className="text-center">Loading...</div>;
  }

  if (loading) {
    return <div className="text-center">Loading...</div>;
  }

  return (
    <>
      {/* Carousel de Promociones - Full Width */}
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
        {/* Visto Recientemente */}
      <div className="mb-5">
        <h2 className="mb-4">Visto Recientemente</h2>
        <div className="row row-cols-1 row-cols-md-2 row-cols-lg-4 g-4">
          {/* Placeholder for recently viewed products */}
          <div className="col">
            <div className="card h-100 shadow-sm border-0">
              <img src="https://via.placeholder.com/300" className="card-img-top" alt="Producto Reciente" style={{ height: '200px', objectFit: 'cover' }} />
              <div className="card-body d-flex flex-column">
                <h6 className="card-title">Producto Reciente 1</h6>
                <div className="mt-auto">
                  <span className="h5 text-primary">$99.99</span>
                </div>
              </div>
            </div>
          </div>
          <div className="col">
            <div className="card h-100 shadow-sm border-0">
              <img src="https://via.placeholder.com/300" className="card-img-top" alt="Producto Reciente" style={{ height: '200px', objectFit: 'cover' }} />
              <div className="card-body d-flex flex-column">
                <h6 className="card-title">Producto Reciente 2</h6>
                <div className="mt-auto">
                  <span className="h5 text-primary">$149.99</span>
                </div>
              </div>
            </div>
          </div>
          <div className="col">
            <div className="card h-100 shadow-sm border-0">
              <img src="https://via.placeholder.com/300" className="card-img-top" alt="Producto Reciente" style={{ height: '200px', objectFit: 'cover' }} />
              <div className="card-body d-flex flex-column">
                <h6 className="card-title">Producto Reciente 3</h6>
                <div className="mt-auto">
                  <span className="h5 text-primary">$79.99</span>
                </div>
              </div>
            </div>
          </div>
          <div className="col">
            <div className="card h-100 shadow-sm border-0">
              <img src="https://via.placeholder.com/300" className="card-img-top" alt="Producto Reciente" style={{ height: '200px', objectFit: 'cover' }} />
              <div className="card-body d-flex flex-column">
                <h6 className="card-title">Producto Reciente 4</h6>
                <div className="mt-auto">
                  <span className="h5 text-primary">$199.99</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Listado de Productos */}
      <div>
        <h2 className="mb-4">Productos</h2>
        <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 row-cols-xl-4 g-4">
          {products.map(product => (
            <div key={product.id} className="col">
              <div className="card h-100 shadow-sm border-0">
                <img src={product.attachmentId && product.attachmentId !== 0 ? `${API_BASE_URL}/attachments/${product.attachmentId}/image` : defaultImage} className="card-img-top" alt={product.name} style={{ height: '200px', objectFit: 'cover' }} />
                <div className="card-body d-flex flex-column">
                  <h5 className="card-title">{product.name}</h5>
                  <div className="mb-2">
                    {renderStars(4)} {/* Placeholder rating */}
                    <small className="text-muted ms-2">(0)</small>
                  </div>
                  <div className="mt-auto">
                    <div className="d-flex justify-content-between align-items-center">
                      <span className="h4 text-primary mb-0">${product.price}</span>
                      <Link to={`/client/products/${product.id}`} className="btn btn-primary">
                        Ver Detalles
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      </div>
    </>
  );
};

export default ProductList;