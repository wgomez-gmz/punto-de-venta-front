import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Box, Button, Dialog, DialogContent, DialogTitle, Drawer, IconButton, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import api from '../../services/api';
import {
  addProductFavorite,
  createProductQuestion,
  getMyFavorites,
  getProductQuestions,
  getProductReviews,
  getRelatedProducts,
  registerProductView,
  removeProductFavorite,
  upsertProductReview,
} from '../../services/apiFunctions';
import { API_BASE_URL } from '../../constants';
import defaultImage from '../../assets/image-product-default.webp';
import { resolveDisplayPricing } from '../../utils/pricing';

const RECENT_PRODUCTS_STORAGE_KEY = 'recentlyViewedProducts';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useSelector((state) => state.user);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentImage, setCurrentImage] = useState(0);
  const [showZoomModal, setShowZoomModal] = useState(false);
  const [showQAModal, setShowQAModal] = useState(false);
  const [showReviewsModal, setShowReviewsModal] = useState(false);
  const [selectedVariations, setSelectedVariations] = useState({});
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [reviewSummary, setReviewSummary] = useState({ rating: 0, reviewCount: 0 });
  const [questions, setQuestions] = useState([]);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [questionText, setQuestionText] = useState('');
  const [isFavorite, setIsFavorite] = useState(false);

  const variationAttributes = product?.attributes?.filter((attr) => attr.usedInVariations) || [];

  const parseCombination = (combination = '') =>
    combination
      .split('+')
      .map((segment) => segment.trim())
      .filter(Boolean)
      .reduce((accumulator, segment) => {
        const separatorIndex = segment.indexOf(':');
        if (separatorIndex === -1) {
          return accumulator;
        }

        const key = segment.slice(0, separatorIndex).trim();
        const value = segment.slice(separatorIndex + 1).trim();
        if (key) {
          accumulator[key] = value;
        }
        return accumulator;
      }, {});

  const getCurrentVariation = () => {
    if (!product?.variations || variationAttributes.length === 0) return null;

    const selectedKeys = Object.keys(selectedVariations);
    if (selectedKeys.length !== variationAttributes.length) return null;

    return product.variations.find((variation) => {
      const variationMap = parseCombination(variation.combination);
      return variationAttributes.every(
        (attribute) => variationMap[attribute.name] === selectedVariations[attribute.name]
      );
    }) || null;
  };

  const currentVariation = getCurrentVariation();
  const pricingTarget = currentVariation || product;
  const { finalPrice, originalPrice, hasDiscount } = resolveDisplayPricing(pricingTarget);
  const displayStock = currentVariation?.stock ?? product?.stock ?? 0;
  const images = product?.attachments?.length
    ? product.attachments.map((attachmentId) => attachmentId === 0 ? defaultImage : `${API_BASE_URL}/attachments/${attachmentId}/image`)
    : [defaultImage];

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const productData = await api.get(`/products/${id}`, token);
        setProduct(productData);

        const [reviewsResponse, questionsResponse, relatedResponse] = await Promise.all([
          getProductReviews(id, token),
          getProductQuestions(id, token),
          getRelatedProducts(id, 4, token),
        ]);

        setReviews(reviewsResponse.data || []);
        setReviewSummary(reviewsResponse.summary || { rating: 0, reviewCount: 0 });
        setQuestions(questionsResponse || []);
        setRelatedProducts(relatedResponse || []);

        if (token) {
          await registerProductView(id, token);
          const favorites = await getMyFavorites(token);
          setIsFavorite((favorites || []).some((favorite) => Number(favorite.id) === Number(id)));
        } else {
          const recentIds = JSON.parse(localStorage.getItem(RECENT_PRODUCTS_STORAGE_KEY) || '[]')
            .filter((itemId) => Number(itemId) !== Number(id));
          recentIds.unshift(Number(id));
          localStorage.setItem(RECENT_PRODUCTS_STORAGE_KEY, JSON.stringify(recentIds.slice(0, 10)));
        }
      } catch (fetchError) {
        setError(fetchError.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, token]);

  const renderStars = (rating) => Array.from({ length: 5 }, (_, index) => (
    <span key={index} className={`me-1 ${index < Math.round(rating) ? 'text-warning' : 'text-muted'}`}>
      ★
    </span>
  ));

  const handleVariationChange = (attributeName, value) => {
    setSelectedVariations((previous) => ({
      ...previous,
      [attributeName]: value,
    }));
  };

  const handleAddToCart = async () => {
    if (!product) return;

    if (variationAttributes.length > 0 && !currentVariation) {
      alert('Por favor selecciona todas las variaciones antes de agregar al carrito');
      return;
    }

    if (!token) {
      navigate('/login-client');
      return;
    }

    try {
      await api.post('/cart-items/add', {
        productId: Number(id),
        productVariationId: currentVariation ? currentVariation.id : 0,
      }, token);
      setDrawerOpen(true);
    } catch (cartError) {
      console.error('Error adding to cart:', cartError);
      alert('Error al agregar el producto al carrito');
    }
  };

  const handleFavoriteToggle = async () => {
    if (!token) {
      navigate('/login-client');
      return;
    }

    try {
      if (isFavorite) {
        await removeProductFavorite(id, token);
        setIsFavorite(false);
      } else {
        await addProductFavorite(id, token);
        setIsFavorite(true);
      }
    } catch (favoriteError) {
      console.error('Error updating favorite:', favoriteError);
    }
  };

  const handleReviewSubmit = async (event) => {
    event.preventDefault();
    if (!token) {
      navigate('/login-client');
      return;
    }

    try {
      await upsertProductReview(id, reviewForm, token);
      const reviewsResponse = await getProductReviews(id, token);
      setReviews(reviewsResponse.data || []);
      setReviewSummary(reviewsResponse.summary || { rating: 0, reviewCount: 0 });
      setReviewForm({ rating: 5, title: '', comment: '' });
    } catch (reviewError) {
      console.error('Error creating review:', reviewError);
      alert(reviewError.message || 'No fue posible guardar la reseña.');
    }
  };

  const handleQuestionSubmit = async () => {
    if (!questionText.trim()) return;
    if (!token) {
      navigate('/login-client');
      return;
    }

    try {
      await createProductQuestion(id, { question: questionText }, token);
      const questionsResponse = await getProductQuestions(id, token);
      setQuestions(questionsResponse || []);
      setQuestionText('');
    } catch (questionError) {
      console.error('Error creating question:', questionError);
      alert(questionError.message || 'No fue posible enviar la pregunta.');
    }
  };

  if (loading) {
    return <div className="container text-center py-5">Cargando producto...</div>;
  }

  if (error || !product) {
    return (
      <div className="container text-center py-5">
        <h2 className="text-danger">Error al cargar el producto</h2>
        <p className="text-muted">{error || 'Producto no encontrado'}</p>
      </div>
    );
  }

  return (
    <div className="bg-light min-vh-100 py-5">
      <div className="container">
        <div className="card border-0 shadow-lg">
          <div className="card-body">
            <div className="row">
              <div className="col-md-6">
                <div className="p-3">
                  <img
                    src={images[currentImage]}
                    className="img-fluid rounded"
                    style={{ height: '400px', width: '100%', objectFit: 'cover', cursor: 'pointer' }}
                    alt={product.name}
                    onClick={() => setShowZoomModal(true)}
                  />
                  {images.length > 1 && (
                    <div className="d-flex justify-content-center mt-3">
                      {images.map((img, index) => (
                        <img
                          key={index}
                          src={img}
                          className={`img-thumbnail me-2 ${index === currentImage ? 'border-primary border-3' : ''}`}
                          style={{ width: '60px', height: '60px', cursor: 'pointer' }}
                          onClick={() => setCurrentImage(index)}
                          alt={`Thumbnail ${index + 1}`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="col-md-6">
                <div className="d-flex flex-column h-100">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <h1 className="h2 fw-bold mb-0">{product.name}</h1>
                    <button type="button" className={`btn ${isFavorite ? 'btn-danger' : 'btn-outline-danger'}`} onClick={handleFavoriteToggle}>
                      {isFavorite ? 'Quitar favorito' : 'Agregar a favoritos'}
                    </button>
                  </div>

                  <div className="mb-3">
                    {renderStars(reviewSummary.rating)}
                    <small className="text-muted ms-2">({reviewSummary.reviewCount} valoraciones)</small>
                  </div>

                  {product.shortDescription && (
                    <div className="mb-4" dangerouslySetInnerHTML={{ __html: product.shortDescription }} />
                  )}

                  {variationAttributes.length > 0 && (
                    <div className="mb-4">
                      {variationAttributes.map((attribute) => (
                        <div key={attribute.id} className="mb-3">
                          <label className="form-label fw-bold">{attribute.name}:</label>
                          <div className="d-flex flex-wrap gap-2">
                            {attribute.value.split(',').map((option) => (
                              <button
                                key={option.trim()}
                                type="button"
                                className={`btn btn-outline-secondary btn-sm ${selectedVariations[attribute.name] === option.trim() ? 'active' : ''}`}
                                onClick={() => handleVariationChange(attribute.name, option.trim())}
                              >
                                {option.trim()}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="row align-items-center mb-4">
                    <div className="col">
                      <div className="d-flex align-items-baseline">
                        <span className="display-4 text-primary fw-bold me-2">${finalPrice}</span>
                        {hasDiscount && (
                          <span className="text-muted text-decoration-line-through">${originalPrice}</span>
                        )}
                      </div>
                      <small className="text-muted">Stock disponible: {displayStock} unidades</small>
                    </div>
                  </div>

                  <button
                    className="btn btn-primary btn-lg w-100 mb-3"
                    onClick={handleAddToCart}
                    disabled={variationAttributes.length > 0 && !currentVariation}
                  >
                    Agregar al carrito
                  </button>
                </div>
              </div>
            </div>

            {product.completeDescription && (
              <div className="row mt-4">
                <div className="col-12">
                  <hr />
                  <h4 className="mb-3">Descripcion completa</h4>
                  <div dangerouslySetInnerHTML={{ __html: product.completeDescription }} />
                </div>
              </div>
            )}

            <div className="row mt-4">
              <div className="col-12">
                <hr />
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h4 className="mb-0">Preguntas y respuestas</h4>
                  <button className="btn btn-link p-0 text-decoration-none" onClick={() => setShowQAModal(true)}>
                    Ver todas
                  </button>
                </div>
                <div className="input-group mb-3">
                  <input
                    type="text"
                    className="form-control"
                    value={questionText}
                    onChange={(event) => setQuestionText(event.target.value)}
                    placeholder="Escribe tu pregunta sobre este producto..."
                  />
                  <button className="btn btn-primary" type="button" onClick={handleQuestionSubmit}>
                    Preguntar
                  </button>
                </div>
                {questions.slice(0, 3).map((question) => (
                  <div key={question.id} className="border rounded p-3 mb-2 bg-white">
                    <p className="mb-1"><strong>{question.userName}</strong></p>
                    <p className="mb-2">{question.question}</p>
                    <p className="mb-0 text-muted">
                      {question.answer || 'Pendiente de respuesta'}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {relatedProducts.length > 0 && (
              <div className="row mt-4">
                <div className="col-12">
                  <hr />
                  <h4 className="mb-3">Productos relacionados</h4>
                  <div className="row row-cols-1 row-cols-md-2 row-cols-lg-4 g-4">
                    {relatedProducts.map((relatedProduct) => {
                      const pricing = resolveDisplayPricing(relatedProduct);
                      return (
                        <div key={relatedProduct.id} className="col">
                          <div className="card h-100 shadow-sm border-0">
                          <img
                            src={relatedProduct.attachmentId && relatedProduct.attachmentId !== 0 ? `${API_BASE_URL}/attachments/${relatedProduct.attachmentId}/image` : defaultImage}
                            className="card-img-top"
                            alt={relatedProduct.name}
                            style={{ height: '150px', objectFit: 'cover' }}
                          />
                          <div className="card-body d-flex flex-column">
                            <h6 className="card-title">{relatedProduct.name}</h6>
                            <div className="mb-2">
                              {renderStars(relatedProduct.rating)}
                              <small className="text-muted ms-2">({relatedProduct.reviewCount || 0})</small>
                            </div>
                            <div className="mt-auto d-flex justify-content-between align-items-center">
                              <div className="d-flex flex-column">
                                <span className="h6 text-primary mb-0">${pricing.finalPrice}</span>
                                {pricing.hasDiscount && (
                                  <small className="text-muted text-decoration-line-through">${pricing.originalPrice}</small>
                                )}
                              </div>
                              <Link to={`/client/products/${relatedProduct.id}`} className="btn btn-sm btn-primary">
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
              </div>
            )}

            <div className="row mt-4">
              <div className="col-12">
                <hr />
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h4 className="mb-0">Opiniones de clientes</h4>
                  <button className="btn btn-link p-0 text-decoration-none" onClick={() => setShowReviewsModal(true)}>
                    Ver todas
                  </button>
                </div>
                <form className="card card-body mb-4" onSubmit={handleReviewSubmit}>
                  <div className="row g-3">
                    <div className="col-md-2">
                      <label className="form-label">Calificacion</label>
                      <select
                        className="form-select"
                        value={reviewForm.rating}
                        onChange={(event) => setReviewForm((current) => ({ ...current, rating: Number(event.target.value) }))}
                      >
                        {[5, 4, 3, 2, 1].map((rating) => (
                          <option key={rating} value={rating}>{rating}</option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-10">
                      <label className="form-label">Titulo</label>
                      <input
                        type="text"
                        className="form-control"
                        value={reviewForm.title}
                        onChange={(event) => setReviewForm((current) => ({ ...current, title: event.target.value }))}
                      />
                    </div>
                  </div>
                  <div className="mt-3">
                    <label className="form-label">Comentario</label>
                    <textarea
                      className="form-control"
                      rows="3"
                      value={reviewForm.comment}
                      onChange={(event) => setReviewForm((current) => ({ ...current, comment: event.target.value }))}
                      required
                    />
                  </div>
                  <div className="mt-3">
                    <button type="submit" className="btn btn-outline-primary">Publicar reseña</button>
                  </div>
                </form>
                {reviews.slice(0, 3).map((review) => (
                  <div key={review.id} className="border-bottom pb-3 mb-3">
                    <div className="d-flex align-items-center mb-2">
                      {renderStars(review.rating)}
                      <small className="text-muted ms-2">{review.userName}</small>
                      {review.verifiedPurchase && (
                        <span className="badge bg-success ms-2">Compra verificada</span>
                      )}
                    </div>
                    {review.title && <h6 className="mb-1">{review.title}</h6>}
                    <p className="mb-0">{review.comment}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <Dialog open={showZoomModal} onClose={() => setShowZoomModal(false)} fullScreen maxWidth="lg">
        <DialogTitle>
          {product.name}
          <IconButton
            aria-label="close"
            onClick={() => setShowZoomModal(false)}
            sx={{ position: 'absolute', right: 8, top: 8, color: (theme) => theme.palette.grey[500] }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '80vh' }}>
          <img src={images[currentImage]} alt={product.name} style={{ maxHeight: '80vh', maxWidth: '80vw', objectFit: 'contain' }} />
        </DialogContent>
      </Dialog>

      <Dialog open={showQAModal} onClose={() => setShowQAModal(false)} maxWidth="lg" fullWidth>
        <DialogTitle>Preguntas y respuestas sobre {product.name}</DialogTitle>
        <DialogContent>
          {questions.length === 0 && <p className="text-muted">Aun no hay preguntas para este producto.</p>}
          {questions.map((question) => (
            <div key={question.id} className="border-bottom py-3">
              <p className="mb-1"><strong>{question.userName}</strong></p>
              <p className="mb-2">{question.question}</p>
              <p className="mb-0 text-muted">{question.answer || 'Pendiente de respuesta'}</p>
            </div>
          ))}
        </DialogContent>
      </Dialog>

      <Dialog open={showReviewsModal} onClose={() => setShowReviewsModal(false)} maxWidth="lg" fullWidth>
        <DialogTitle>Opiniones de clientes - {product.name}</DialogTitle>
        <DialogContent>
          {reviews.length === 0 && <p className="text-muted">Aun no hay reseñas para este producto.</p>}
          {reviews.map((review) => (
            <div key={review.id} className="border-bottom py-3">
              <div className="d-flex align-items-center mb-2">
                {renderStars(review.rating)}
                <small className="text-muted ms-2">{review.userName}</small>
                {review.verifiedPurchase && <span className="badge bg-success ms-2">Compra verificada</span>}
              </div>
              {review.title && <h6 className="mb-1">{review.title}</h6>}
              <p className="mb-0">{review.comment}</p>
            </div>
          ))}
        </DialogContent>
      </Dialog>

      <Drawer anchor="right" open={drawerOpen} onClose={() => setDrawerOpen(false)} sx={{ width: 350 }}>
        <Box sx={{ width: 350, p: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <img src={images[0]} alt={product.name} style={{ width: 60, height: 60, objectFit: 'cover', marginRight: 16 }} />
            <Typography variant="h6" sx={{ color: 'success.main' }}>Agregaste a tu carrito</Typography>
          </Box>
          <Typography variant="body1" sx={{ mb: 3 }}>{product.name}</Typography>
          <Box sx={{ position: 'absolute', bottom: 16, left: 16, right: 16 }}>
            <Button variant="outlined" fullWidth sx={{ mb: 1 }} onClick={() => { setDrawerOpen(false); navigate('/client'); }}>
              Ver mas productos
            </Button>
            <Button variant="contained" fullWidth onClick={() => { setDrawerOpen(false); navigate('/client/cart'); }}>
              Ir al carrito
            </Button>
          </Box>
        </Box>
      </Drawer>
    </div>
  );
};

export default ProductDetails;
