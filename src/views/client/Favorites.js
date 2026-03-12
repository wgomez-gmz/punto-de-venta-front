import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { getMyFavorites, removeProductFavorite } from '../../services/apiFunctions';
import { API_BASE_URL } from '../../constants';
import defaultImage from '../../assets/image-product-default.webp';
import { resolveDisplayPricing } from '../../utils/pricing';

const Favorites = () => {
  const { token } = useSelector((state) => state.user);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadFavorites = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError('');
      const response = await getMyFavorites(token);
      setFavorites(response || []);
    } catch (loadError) {
      setError(loadError.message || 'No fue posible cargar tus favoritos.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadFavorites();
  }, [loadFavorites]);

  const handleRemove = async (productId) => {
    try {
      await removeProductFavorite(productId, token);
      await loadFavorites();
    } catch (removeError) {
      setError(removeError.message || 'No fue posible quitar el producto de favoritos.');
    }
  };

  const renderStars = (rating = 0) => {
    const safeRating = Math.round(rating);
    return Array.from({ length: 5 }, (_, index) => (
      <span key={index} className={index < safeRating ? 'text-warning' : 'text-muted'}>
        *
      </span>
    ));
  };

  return (
    <div className="card shadow-sm">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h4 className="mb-1">Favoritos</h4>
            <p className="text-muted mb-0">Consulta y gestiona los productos guardados por el cliente.</p>
          </div>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        {loading ? (
          <div className="text-center py-4">Cargando favoritos...</div>
        ) : (
          <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
            {favorites.length === 0 && (
              <div className="col-12 text-center text-muted py-4">Aun no tienes productos en favoritos.</div>
            )}
            {favorites.map((product) => {
              const pricing = resolveDisplayPricing(product);
              return (
                <div className="col" key={product.id}>
                  <div className="card h-100 border-0 shadow-sm">
                  <img
                    src={product.attachmentId && product.attachmentId !== 0 ? `${API_BASE_URL}/attachments/${product.attachmentId}/image` : defaultImage}
                    className="card-img-top"
                    alt={product.name}
                    style={{ height: '220px', objectFit: 'cover' }}
                  />
                  <div className="card-body d-flex flex-column">
                    <h5 className="card-title">{product.name}</h5>
                    <div className="mb-2">
                      {renderStars(product.rating)}
                      <small className="text-muted ms-2">({product.reviewCount || 0})</small>
                    </div>
                    <div className="mt-auto d-flex justify-content-between align-items-center gap-2">
                      <div className="d-flex flex-column">
                        <span className="h5 text-primary mb-0">${pricing.finalPrice}</span>
                        {pricing.hasDiscount && (
                          <small className="text-muted text-decoration-line-through">${pricing.originalPrice}</small>
                        )}
                      </div>
                      <div className="d-flex gap-2">
                        <Link className="btn btn-outline-primary btn-sm" to={`/client/products/${product.id}`}>
                          Ver
                        </Link>
                        <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => handleRemove(product.id)}>
                          Quitar
                        </button>
                      </div>
                    </div>
                  </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Favorites;
