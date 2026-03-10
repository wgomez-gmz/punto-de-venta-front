import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Dialog, DialogTitle, DialogContent, IconButton, Drawer, Box, Typography, Button } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import api from '../../services/api';
import { getProducts } from '../../services/apiFunctions';
import { addToCart } from '../../actions/cartActions';
import { API_BASE_URL } from '../../constants';
import defaultImage from '../../assets/image-product-default.webp';

const ProductDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { token } = useSelector(state => state.user);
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

  const handleAddToCart = async () => {
    if (product) {
      // If there are variations, ensure one is selected
      if (variationAttributes.length > 0 && !currentVariation) {
        alert('Por favor selecciona todas las variaciones antes de agregar al carrito');
        return;
      }

      if (token) {
        // User is logged in, add to server cart
        try {
          const cartItemData = {
            productId: parseInt(id),
            productVariationId: currentVariation ? currentVariation.id : 0
          };
          await api.post('/cart-items/add', cartItemData, token);
          setDrawerOpen(true);
        } catch (error) {
          console.error('Error adding to cart:', error);
          alert('Error al agregar el producto al carrito');
        }
      } else {
        // User not logged in, redirect to login
        navigate('/login-client');
      }
    }
  };

  const handleImageClick = () => {
    setShowZoomModal(true);
  };

  const handleOverflowClick = () => {
    setCurrentImage(4);
    setShowZoomModal(true);
  };

  const handleCloseModal = () => {
    setShowZoomModal(false);
  };

  const handlePrevImage = () => {
    setCurrentImage((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNextImage = () => {
    setCurrentImage((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  // Get variation attributes that are used in variations
  const variationAttributes = product?.attributes?.filter(attr => attr.usedInVariations) || [];

  // Get current variation based on selected options
  const getCurrentVariation = () => {
    if (!product?.variations || variationAttributes.length === 0) return null;

    const selectedKeys = Object.keys(selectedVariations);
    if (selectedKeys.length !== variationAttributes.length) return null;

    const combination = variationAttributes
      .map(attr => `${attr.name}: ${selectedVariations[attr.name]}`)
      .join(' + ');

    return product.variations.find(variation => variation.combination === combination) || null;
  };

  const currentVariation = getCurrentVariation();

  // Get display price and stock
  const displayPrice = currentVariation?.price || product?.price || 0;
  const displayStock = currentVariation?.stock || product?.stock || 0;
  const displayDiscountedPrice = currentVariation?.discountedPrice || product?.discountedPrice;

  const handleVariationChange = (attributeName, value) => {
    setSelectedVariations(prev => ({
      ...prev,
      [attributeName]: value
    }));
  };

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const data = await api.get(`/products/${id}`, token);
        setProduct(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchProduct();
    }
  }, [id]);

  useEffect(() => {
    if (product && product.categories && product.categories.length > 0) {
      const fetchRelatedProducts = async () => {
        try {
          const data = await getProducts(token, { limit: 10 });
          /*const filtered = data
            .filter(p => p.id !== parseInt(id) && p.categories && p.categories.some(cat => product.categories.some(pc => pc.id === cat.id)))
            .slice(0, 4);*/
            const filtered = data.slice(0, 4);
          setRelatedProducts(filtered);
        } catch (err) {
          console.error('Error fetching related products:', err);
        }
      };
      fetchRelatedProducts();
    }
  }, [product, id]);

  if (loading) {
    return (
      <div className="container d-flex justify-content-center align-items-center min-vh-100">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Cargando...</span>
          </div>
          <p className="mt-2">Cargando producto...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container d-flex justify-content-center align-items-center min-vh-100">
        <div className="text-center">
          <h2 className="text-danger">Error al cargar el producto</h2>
          <p className="text-muted">{error}</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container d-flex justify-content-center align-items-center min-vh-100">
        <div className="text-center">
          <h2 className="text-muted">Producto no encontrado</h2>
        </div>
      </div>
    );
  }

  // Handle images from attachments
  const images = product.attachments && product.attachments.length > 0
    ? product.attachments.map(attachmentId =>
        attachmentId === 0 ? defaultImage : `${API_BASE_URL}/attachments/${attachmentId}/image`
      )
    : [defaultImage];

  return (
    <div className="bg-light min-vh-100 py-5">
      <div className="container">
        <div className="card border-0 shadow-lg">
          <div className="card-body">
            <div className="row">
              {/* Image Gallery */}
              <div className="col-md-6">
                <div className="p-3">
                  <img
                    src={images[currentImage]}
                    className="img-fluid rounded"
                    style={{ height: '400px', width: '100%', objectFit: 'cover', cursor: 'pointer' }}
                    alt={product.name}
                    onClick={handleImageClick}
                  />
                  {images.length > 1 && (
                    <div className="d-flex justify-content-center mt-3">
                      {images.slice(0, 5).map((img, index) => (
                        <div key={index} className="position-relative me-2">
                          <img
                            src={img}
                            className={`img-thumbnail ${index === currentImage ? 'border-primary border-3' : ''}`}
                            style={{ width: '60px', height: '60px', cursor: 'pointer' }}
                            onClick={() => setCurrentImage(index)}
                            alt={`Thumbnail ${index + 1}`}
                          />
                          {index === 4 && images.length > 5 && (
                            <div
                              className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center bg-dark bg-opacity-50 text-white fw-bold"
                              style={{ borderRadius: '0.25rem', cursor: 'pointer' }}
                              onClick={handleOverflowClick}
                            >
                              +{images.length - 5}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Product Info */}
              <div className="col-md-6">
                <div className="d-flex flex-column h-100">
                  <div className="mb-4">
                    <h1 className="h2 fw-bold mb-3" style={{ fontSize: 'clamp(1.2rem, 4vw, 1.375rem)' }}>{product.name}</h1>
  
                    {/* Product Rating */}
                    <div className="mb-3">
                      <div className="d-flex align-items-center">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <span
                            key={star}
                            className={`me-1 ${star <= (product?.rating || 4.5) ? 'text-warning' : 'text-muted'}`}
                            style={{ fontSize: '1.2rem' }}
                          >
                            ★
                          </span>
                        ))}
                        <small className="text-muted ms-2">
                          ({product?.reviewCount || 0} valoraciones)
                        </small>
                      </div>
                    </div>
  
                    {product.shortDescription && (
                      <div className="mb-4" dangerouslySetInnerHTML={{ __html: product.shortDescription }} />
                    )}
                  </div>

                  <div className="mt-auto">
                    {/* Variations Selector */}
                    {variationAttributes.length > 0 && (
                      <div className="mb-4">
                        {variationAttributes.map(attribute => (
                          <div key={attribute.id} className="mb-3">
                            <label className="form-label fw-bold">{attribute.name}:</label>
                            <div className="d-flex flex-wrap gap-2">
                              {attribute.value.split(',').map(option => (
                                <button
                                  key={option.trim()}
                                  type="button"
                                  className={`btn btn-outline-secondary btn-sm ${
                                    selectedVariations[attribute.name] === option.trim() ? 'active' : ''
                                  }`}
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
                          <span className="display-4 text-primary fw-bold me-2">${displayPrice}</span>
                          {displayDiscountedPrice && displayDiscountedPrice > 0 && (
                            <span className="text-muted text-decoration-line-through">${displayDiscountedPrice}</span>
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
                      Agregar al Carrito
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {product.completeDescription && (
              <div className="row mt-4">
                <div className="col-12">
                  <hr />
                  <h4 className="mb-3">Descripción Completa</h4>
                  <div dangerouslySetInnerHTML={{ __html: product.completeDescription }} />
                </div>
              </div>
            )}

            {/* Preguntas y Respuestas Section */}
            <div className="row mt-4">
              <div className="col-12">
                <hr />
                <h4 className="mb-3">Preguntas y respuestas</h4>

                {/* Ask a question input */}
                <div className="mb-3">
                  <div className="input-group">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Escribe tu pregunta sobre este producto..."
                    />
                    <button className="btn btn-primary" type="button">
                      Preguntar
                    </button>
                  </div>
                </div>

                {/* Link to view all questions */}
                <div className="mb-3">
                  <button
                    className="btn btn-link p-0 text-decoration-none"
                    onClick={() => setShowQAModal(true)}
                  >
                    Ver todas las preguntas
                  </button>
                </div>
              </div>
            </div>

            {/* Productos Relacionados Section */}
            {relatedProducts.length > 0 && (
              <div className="row mt-4">
                <div className="col-12">
                  <hr />
                  <h4 className="mb-3">Productos Relacionados</h4>
                  <div className="row row-cols-1 row-cols-md-2 row-cols-lg-4 g-4">
                    {relatedProducts.map(relatedProduct => (
                      <div key={relatedProduct.id} className="col">
                        <div className="card h-100 shadow-sm border-0">
                          <img
                            src={relatedProduct.attachmentId && relatedProduct.attachmentId !== 0
                              ? `${API_BASE_URL}/attachments/${relatedProduct.attachmentId}/image`
                              : defaultImage}
                            className="card-img-top"
                            alt={relatedProduct.name}
                            style={{ height: '150px', objectFit: 'cover' }}
                          />
                          <div className="card-body d-flex flex-column">
                            <h6 className="card-title">{relatedProduct.name}</h6>
                            <div className="mb-2">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <span key={star} className={`me-1 ${star <= (relatedProduct?.rating || 4.5) ? 'text-warning' : 'text-muted'}`} style={{ fontSize: '0.8rem' }}>
                                  ★
                                </span>
                              ))}
                              <small className="text-muted ms-2">({relatedProduct?.reviewCount || 0})</small>
                            </div>
                            <div className="mt-auto">
                              <div className="d-flex justify-content-between align-items-center">
                                <span className="h6 text-primary mb-0">${relatedProduct.price}</span>
                                <Link to={`/client/products/${relatedProduct.id}`} className="btn btn-sm btn-primary">
                                  Ver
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
            )}

            {/* Opiniones de Clientes Section */}
            <div className="row mt-4">
              <div className="col-12">
                <hr />
                <h4 className="mb-4">Opiniones de clientes</h4>
                <div className="row">
                  {/* Left side - Overall rating and breakdown */}
                  <div className="col-md-4">
                    <div className="text-center mb-4">
                      <div className="display-4 fw-bold mb-2">{product?.rating || 4.5}</div>
                      <div className="mb-2">
                        {[1, 2, 3, 4, 5].map(star => (
                          <span key={star} className={`me-1 ${star <= (product?.rating || 4.5) ? 'text-warning' : 'text-muted'}`} style={{ fontSize: '1.5rem' }}>
                            ★
                          </span>
                        ))}
                      </div>
                      <small className="text-muted">278 calificaciones globales</small>
                    </div>

                    {/* Rating breakdown bars */}
                    <div className="mb-4">
                      {[5, 4, 3, 2, 1].map(stars => (
                        <div key={stars} className="d-flex align-items-center mb-2">
                          <span className="me-2" style={{ minWidth: '20px' }}>{stars}★</span>
                          <div className="progress flex-grow-1" style={{ height: '8px' }}>
                            <div
                              className="progress-bar bg-warning"
                              style={{
                                width: `${stars === 5 ? 65 : stars === 4 ? 20 : stars === 3 ? 8 : stars === 2 ? 4 : 3}%`
                              }}
                            ></div>
                          </div>
                          <span className="ms-2 small text-muted" style={{ minWidth: '30px' }}>
                            {stars === 5 ? 180 : stars === 4 ? 55 : stars === 3 ? 22 : stars === 2 ? 11 : 10}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right side - Individual reviews */}
                  <div className="col-md-8">
                    {/* Mock reviews data - in production this would come from API */}
                    {[
                      {
                        id: 1,
                        rating: 5,
                        date: '2025-01-15',
                        text: 'Excelente producto, llegó en perfectas condiciones y funciona de maravilla. Muy recomendado.',
                        images: [defaultImage, defaultImage]
                      },
                      {
                        id: 2,
                        rating: 4,
                        date: '2025-01-10',
                        text: 'Buen producto, cumple con lo esperado. El envío fue rápido.',
                        images: []
                      },
                      {
                        id: 3,
                        rating: 5,
                        date: '2025-01-08',
                        text: 'Increíble calidad y rendimiento. Superó mis expectativas.',
                        images: [defaultImage]
                      },
                      {
                        id: 4,
                        rating: 3,
                        date: '2025-01-05',
                        text: 'Producto decente, pero esperaba un poco más por el precio.',
                        images: []
                      },
                      {
                        id: 5,
                        rating: 4,
                        date: '2025-01-03',
                        text: 'Muy buen producto, fácil de usar y duradero.',
                        images: []
                      }
                    ].map(review => (
                      <div key={review.id} className="border-bottom pb-3 mb-3">
                        <div className="d-flex align-items-center mb-2">
                          {[1, 2, 3, 4, 5].map(star => (
                            <span key={star} className={`me-1 ${star <= review.rating ? 'text-warning' : 'text-muted'}`}>
                              ★
                            </span>
                          ))}
                          <small className="text-muted ms-2">{review.date}</small>
                        </div>
                        <p className="mb-2 small">{review.text}</p>
                        {review.images.length > 0 && (
                          <div className="d-flex gap-2">
                            {review.images.slice(0, 3).map((img, idx) => (
                              <img
                                key={idx}
                                src={img}
                                alt={`Review ${idx + 1}`}
                                className="img-thumbnail"
                                style={{ width: '40px', height: '40px', objectFit: 'cover' }}
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    ))}

                    <div className="text-center">
                      <button
                        className="btn btn-link p-0 text-decoration-none"
                        onClick={() => setShowReviewsModal(true)}
                      >
                        Mostrar todas las opiniones
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>


      {/* Zoom Modal */}
      <Dialog
        open={showZoomModal}
        onClose={handleCloseModal}
        fullScreen
        maxWidth="lg"
      >
        <DialogTitle>
          {product.name}
          <IconButton
            aria-label="close"
            onClick={handleCloseModal}
            sx={{
              position: 'absolute',
              right: 8,
              top: 8,
              color: (theme) => theme.palette.grey[500],
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            minHeight: '80vh',
          }}
        >
          {images.length > 1 && (
            <>
              <IconButton
                onClick={handlePrevImage}
                sx={{
                  position: 'absolute',
                  left: 16,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  backgroundColor: 'rgba(0, 0, 0, 0.5)',
                  color: 'white',
                  '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.7)' },
                }}
              >
                ‹
              </IconButton>
              <IconButton
                onClick={handleNextImage}
                sx={{
                  position: 'absolute',
                  right: 16,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  backgroundColor: 'rgba(0, 0, 0, 0.5)',
                  color: 'white',
                  '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.7)' },
                }}
              >
                ›
              </IconButton>
            </>
          )}
          <img
            src={images[currentImage]}
            alt={product.name}
            style={{
              maxHeight: '80vh',
              maxWidth: '80vw',
              objectFit: 'contain',
            }}
          />
          {images.length > 1 && (
            <div style={{
              position: 'absolute',
              bottom: 16,
              left: '50%',
              transform: 'translateX(-50%)',
              backgroundColor: 'rgba(0, 0, 0, 0.7)',
              color: 'white',
              padding: '8px 16px',
              borderRadius: '20px',
              fontSize: '1.1rem',
              fontWeight: 'bold',
            }}>
              {currentImage + 1} / {images.length}
            </div>
          )}
        </DialogContent>
      </Dialog>
      {showZoomModal && <div className="modal-backdrop fade show" onClick={handleCloseModal}></div>}

      {/* Q&A Modal */}
      <div className={`modal fade ${showQAModal ? 'show' : ''}`} style={{ display: showQAModal ? 'block' : 'none' }} tabIndex="-1">
        <div className="modal-dialog modal-lg modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Preguntas y respuestas sobre {product?.name}</h5>
              <button type="button" className="btn-close" onClick={() => setShowQAModal(false)}></button>
            </div>
            <div className="modal-body">
              <div className="accordion" id="qaModalAccordion">
                {/* Sample Q&A - In production, this would come from API */}
                <div className="accordion-item">
                  <h2 className="accordion-header">
                    <button className="accordion-button" type="button" data-bs-toggle="collapse" data-bs-target="#modalQa1">
                      ¿Cuál es el tiempo de entrega?
                    </button>
                  </h2>
                  <div id="modalQa1" className="accordion-collapse collapse show" data-bs-parent="#qaModalAccordion">
                    <div className="accordion-body">
                      El tiempo de entrega es de 3-5 días hábiles para entregas locales y 7-10 días para entregas a nivel nacional.
                    </div>
                  </div>
                </div>

                <div className="accordion-item">
                  <h2 className="accordion-header">
                    <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#modalQa2">
                      ¿Aceptan devoluciones?
                    </button>
                  </h2>
                  <div id="modalQa2" className="accordion-collapse collapse" data-bs-parent="#qaModalAccordion">
                    <div className="accordion-body">
                      Sí, aceptamos devoluciones dentro de los 30 días posteriores a la compra, siempre y cuando el producto esté en su estado original.
                    </div>
                  </div>
                </div>

                <div className="accordion-item">
                  <h2 className="accordion-header">
                    <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#modalQa3">
                      ¿Ofrecen garantía?
                    </button>
                  </h2>
                  <div id="modalQa3" className="accordion-collapse collapse" data-bs-parent="#qaModalAccordion">
                    <div className="accordion-body">
                      Sí, todos nuestros productos incluyen garantía de 1 año contra defectos de fabricación.
                    </div>
                  </div>
                </div>

                <div className="accordion-item">
                  <h2 className="accordion-header">
                    <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#modalQa4">
                      ¿Cuál es la política de cambios?
                    </button>
                  </h2>
                  <div id="modalQa4" className="accordion-collapse collapse" data-bs-parent="#qaModalAccordion">
                    <div className="accordion-body">
                      Los cambios se pueden realizar dentro de los primeros 15 días con recibo de compra y producto en perfectas condiciones.
                    </div>
                  </div>
                </div>

                <div className="accordion-item">
                  <h2 className="accordion-header">
                    <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#modalQa5">
                      ¿Envían a todo el país?
                    </button>
                  </h2>
                  <div id="modalQa5" className="accordion-collapse collapse" data-bs-parent="#qaModalAccordion">
                    <div className="accordion-body">
                      Sí, realizamos envíos a todo el territorio nacional con diferentes opciones de entrega según la ubicación.
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setShowQAModal(false)}>
                Cerrar
              </button>
            </div>
          </div>
        </div>
      </div>
      {showQAModal && <div className="modal-backdrop fade show" onClick={() => setShowQAModal(false)}></div>}

      {/* Reviews Modal */}
      <div className={`modal fade ${showReviewsModal ? 'show' : ''}`} style={{ display: showReviewsModal ? 'block' : 'none', marginTop: '50px' }} tabIndex="-1">
        <div className="modal-dialog modal-lg modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Opiniones de clientes - {product?.name}</h5>
              <button type="button" className="btn-close" onClick={() => setShowReviewsModal(false)}></button>
            </div>
            <div className="modal-body">
              {/* Mock reviews data - in production this would come from API */}
              {[
                {
                  id: 1,
                  rating: 5,
                  date: '2025-01-15',
                  text: 'Excelente producto, llegó en perfectas condiciones y funciona de maravilla. Muy recomendado.',
                  images: [defaultImage, defaultImage]
                },
                {
                  id: 2,
                  rating: 4,
                  date: '2025-01-10',
                  text: 'Buen producto, cumple con lo esperado. El envío fue rápido.',
                  images: []
                },
                {
                  id: 3,
                  rating: 5,
                  date: '2025-01-08',
                  text: 'Increíble calidad y rendimiento. Superó mis expectativas.',
                  images: [defaultImage]
                },
                {
                  id: 4,
                  rating: 3,
                  date: '2025-01-05',
                  text: 'Producto decente, pero esperaba un poco más por el precio.',
                  images: []
                },
                {
                  id: 5,
                  rating: 5,
                  date: '2025-01-03',
                  text: 'Perfecto para mis necesidades. Excelente relación calidad-precio.',
                  images: [defaultImage, defaultImage, defaultImage]
                },
                {
                  id: 6,
                  rating: 4,
                  date: '2025-01-01',
                  text: 'Muy buen producto, fácil de usar y duradero.',
                  images: []
                }
              ].map(review => (
                <div key={review.id} className="border-bottom pb-3 mb-3">
                  <div className="d-flex align-items-center mb-2">
                    {[1, 2, 3, 4, 5].map(star => (
                      <span key={star} className={`me-1 ${star <= review.rating ? 'text-warning' : 'text-muted'}`}>
                        ★
                      </span>
                    ))}
                    <small className="text-muted ms-2">{review.date}</small>
                  </div>
                  <p className="mb-2">{review.text}</p>
                  {review.images.length > 0 && (
                    <div className="d-flex gap-2">
                      {review.images.slice(0, 3).map((img, idx) => (
                        <img
                          key={idx}
                          src={img}
                          alt={`Review ${idx + 1}`}
                          className="img-thumbnail"
                          style={{ width: '60px', height: '60px', objectFit: 'cover' }}
                        />
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setShowReviewsModal(false)}>
                Cerrar
              </button>
            </div>
          </div>
        </div>
      </div>
      {showReviewsModal && <div className="modal-backdrop fade show" onClick={() => setShowReviewsModal(false)}></div>}

      {/* Cart Success Drawer */}
      <Drawer
        anchor="right"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        sx={{ width: 350 }}
      >
        <Box sx={{ width: 350, p: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <img
              src={images[0]}
              alt={product.name}
              style={{ width: 60, height: 60, objectFit: 'cover', marginRight: 16 }}
            />
            <Typography variant="h6" sx={{ color: 'success.main' }}>Agregaste a tu carrito</Typography>
          </Box>
          <Typography variant="body1" sx={{ mb: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {product.name}
          </Typography>
          <Typography variant="body2" sx={{ mb: 3 }}>
            1 unidad
          </Typography>
          <Box sx={{ position: 'absolute', bottom: 16, left: 16, right: 16 }}>
            <Button
              variant="outlined"
              fullWidth
              sx={{ mb: 1 }}
              onClick={() => {
                setDrawerOpen(false);
                navigate('/client');
              }}
            >
              Ver más productos
            </Button>
            <Button
              variant="contained"
              fullWidth
              onClick={() => {
                setDrawerOpen(false);
                navigate('/client/cart');
              }}
            >
              Ir al carrito
            </Button>
          </Box>
        </Box>
      </Drawer>
    </div>
  );
};

export default ProductDetails;
