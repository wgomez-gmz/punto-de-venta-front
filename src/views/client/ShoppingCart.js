import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../../constants';
import { fetchClientCart, updateCartItemQuantity, removeFromCartAPI } from '../../actions/cartActions';
import api from '../../services/api';

const ShoppingCart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { cart, items } = useSelector(state => state.cart);
  const { token } = useSelector(state => state.user);
  const [selectedItems, setSelectedItems] = useState(new Set());

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (token) {
      dispatch(fetchClientCart(token));
    }
  }, [dispatch, token]);

  // Update selected items when cart items change
  useEffect(() => {
    if (items && items.length > 0) {
      setSelectedItems(new Set(items.map(item => item.id)));
    }
  }, [items]);

  const handleQuantityChange = (cartItem, newQuantity) => {
    if (newQuantity > 0 && cart && token) {
      dispatch(updateCartItemQuantity(cart.id, cartItem, newQuantity, token));
    }
  };

  const handleRemoveItem = (cartItemId) => {
    if (cart && token) {
      dispatch(removeFromCartAPI(cart.id, cartItemId, token));
    }
  };

  const calculateItemPrice = (item) => {
    // Use the prices directly from the cart item
    const price = item.discountEnable && item.discountedPrice ? item.discountedPrice : item.price;
    return price * item.quantity;
  };

  const handleItemEnableToggle = async (itemId, enable) => {
    if (token) {
      try {
        await api.patch(`/cart-items/${itemId}`, { enable }, token);
        // Update local state
        dispatch({
          type: 'UPDATE_CART_ITEM',
          payload: { id: itemId, enable }
        });
      } catch (error) {
        console.error('Error updating cart item enable status:', error);
      }
    }
  };

  const handleSelectAll = () => {
    const enabledItems = items.filter(item => item.enable);
    const disabledItems = items.filter(item => !item.enable);

    if (enabledItems.length === items.length) {
      // All items are enabled, disable all
      items.forEach(item => handleItemEnableToggle(item.id, false));
    } else {
      // Not all items are enabled, enable all
      disabledItems.forEach(item => handleItemEnableToggle(item.id, true));
    }
  };

  const calculateTotal = () => {
    return items
      .filter(item => item.enable)
      .reduce((total, item) => total + calculateItemPrice(item), 0);
  };

  const calculateOriginalTotal = () => {
    return items
      .filter(item => item.enable)
      .reduce((total, item) => {
        // Use the original price from the cart item
        return total + (item.price * item.quantity);
      }, 0);
  };

  const getSelectedItemsCount = () => {
    return items.filter(item => item.enable).length;
  };

  const handleProductClick = (productId) => {
    navigate(`/client/products/${productId}`);
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN'
    }).format(price);
  };

  return (
    <div className="bg-light min-vh-100 py-5">
      <div className="container">
        {!items || items.length === 0 ? (
          <div className="text-center py-5">
            <div className="mb-4">
              <svg className="bi bi-cart-x" width="4em" height="4em" fill="currentColor" viewBox="0 0 16 16">
                <path d="M7.354 5.646a.5.5 0 1 0-.708.708L7.793 7.5 6.646 8.646a.5.5 0 1 0 .708.708L8.5 8.207l1.146 1.147a.5.5 0 0 0 .708-.708L9.207 7.5l1.147-1.146a.5.5 0 0 0-.708-.708L8.5 7.793 7.354 5.646z"/>
                <path d="M.5 1a.5.5 0 0 0 0 1h1.11l.401 1.607 1.498 7.985A.5.5 0 0 0 4 12h1a2 2 0 1 0 0 4 2 2 0 0 0 0-4h7a2 2 0 1 0 0 4 2 2 0 0 0 0-4h1a.5.5 0 0 0 .491-.408l1.5-8A.5.5 0 0 0 14.5 3H2.89l-.405-1.621A.5.5 0 0 0 2 1H.5zm3.915 10L3.102 4h10.796l-1.313 7h-8.17zM6 14a1 1 0 1 1-2 0 1 1 0 0 1 2 0zm7 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0z"/>
              </svg>
            </div>
            <h3 className="text-muted">Tu carrito está vacío</h3>
            <p className="text-muted">¡Agrega algunos productos para comenzar!</p>
          </div>
        ) : (
          <div className="row">
            <div className="col-lg-8">
              <div className="card shadow mb-4">
                <div className="card-header bg-white d-flex align-items-center">
                  <div className="form-check me-3">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="selectAll"
                      checked={items.filter(item => item.enable).length === items.length && items.length > 0}
                      onChange={handleSelectAll}
                    />
                    <label className="form-check-label fw-bold" htmlFor="selectAll">
                      Seleccionar todo
                    </label>
                  </div>
                  <h5 className="mb-0 ms-auto">Productos en tu carrito ({items.length})</h5>
                </div>
                <div className="card-body p-0">
                  {items.map(item => {
                    const product = item.product;
                    const variation = item.productVariation;
                    const price = item.discountEnable && item.discountedPrice ? item.discountedPrice : item.price;
                    const originalPrice = item.price;

                    return (
                      <div key={item.id} className="border-bottom p-3">
                        <div className="row align-items-center">
                          <div className="col-auto">
                            <div className="form-check">
                              <input
                                className="form-check-input"
                                type="checkbox"
                                id={`item-${item.id}`}
                                checked={item.enable}
                                onChange={() => handleItemEnableToggle(item.id, !item.enable)}
                              />
                            </div>
                          </div>
                          <div className="col-md-2">
                            <img
                              src={product.attachmentId ? `${API_BASE_URL}/attachments/${product.attachmentId}/image` : '/placeholder-product.jpg'}
                              alt={product.name}
                              className="img-fluid rounded"
                              style={{ maxHeight: '100px', objectFit: 'cover', cursor: 'pointer' }}
                              onClick={() => handleProductClick(product.id)}
                            />
                          </div>
                          <div className="col-md-4">
                            <h4
                              className="mb-1 text-truncate"
                              style={{
                                fontSize: '1.1rem',
                                lineHeight: '1.4',
                                marginBottom: '0.25rem',
                                cursor: 'pointer'
                              }}
                              title={product.name}
                              onClick={() => handleProductClick(product.id)}
                            >
                              {product.name}
                            </h4>
                            {variation && (
                              <small className="text-muted">{variation.combination}</small>
                            )}
                            <div className="mt-2">
                              {(() => {
                                const unitPrice = item.discountEnable && item.discountedPrice ? item.discountedPrice : item.price;
                                const originalUnitPrice = item.price;

                                return unitPrice < originalUnitPrice ? (
                                  <>
                                    <span className="text-decoration-line-through text-muted me-2">
                                      {formatPrice(originalUnitPrice)}
                                    </span>
                                    <span className="text-success fw-bold">
                                      {formatPrice(unitPrice)}
                                    </span>
                                  </>
                                ) : (
                                  <span className="fw-bold">{formatPrice(unitPrice)}</span>
                                );
                              })()}
                            </div>
                            <div className="mt-2">
                              <button
                                className="btn btn-link text-danger p-0"
                                style={{ fontSize: '0.875rem', textDecoration: 'none' }}
                                onClick={() => handleRemoveItem(item.id)}
                              >
                                Eliminar
                              </button>
                            </div>
                          </div>
                          <div className="col-md-4">
                            <div className="d-flex align-items-center justify-content-between">
                              <div className="d-flex align-items-center">
                                <button
                                  className="btn btn-outline-secondary btn-sm"
                                  onClick={() => handleQuantityChange(item, item.quantity - 1)}
                                  disabled={item.quantity <= 1}
                                >
                                  -
                                </button>
                                <span className="mx-3 fw-bold">{item.quantity}</span>
                                <button
                                  className="btn btn-outline-secondary btn-sm"
                                  onClick={() => handleQuantityChange(item, item.quantity + 1)}
                                >
                                  +
                                </button>
                              </div>
                              <div className="text-end ms-3">
                                {(() => {
                                  const unitPrice = item.discountEnable && item.discountedPrice ? item.discountedPrice : item.price;
                                  const originalUnitPrice = item.price;

                                  const totalPrice = unitPrice * item.quantity;
                                  const originalTotalPrice = originalUnitPrice * item.quantity;

                                  return (
                                    <>
                                      {totalPrice < originalTotalPrice && (
                                        <div className="text-muted text-decoration-line-through" style={{ fontSize: '0.875rem', lineHeight: '1' }}>
                                          {formatPrice(originalTotalPrice)}
                                        </div>
                                      )}
                                      <div className="fw-bold text-primary">
                                        {formatPrice(totalPrice)}
                                      </div>
                                    </>
                                  );
                                })()}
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
            <div className="col-lg-4">
              <div className="card shadow">
                <div className="card-header bg-white">
                  <h5 className="mb-0">Resumen del pedido</h5>
                </div>
                <div className="card-body">
                  <div className="d-flex justify-content-between mb-3">
                    <span>Productos ({getSelectedItemsCount()})</span>
                    <div className="text-end">
                      {(() => {
                        const discountedTotal = calculateTotal();
                        const originalTotal = calculateOriginalTotal();
                        return (
                          <>
                            {discountedTotal < originalTotal && (
                              <span className="text-muted text-decoration-line-through me-2">
                                {formatPrice(originalTotal)}
                              </span>
                            )}
                            <span>{formatPrice(discountedTotal)}</span>
                          </>
                        );
                      })()}
                    </div>
                  </div>
                  <div className="d-flex justify-content-between mb-3">
                    <span>Envío</span>
                    <span className="text-success">Gratis</span>
                  </div>
                  <hr />
                  <div className="d-flex justify-content-between mb-4">
                    <strong>Total</strong>
                    <strong className="text-primary">{formatPrice(calculateTotal())}</strong>
                  </div>
                  <button
                    className="btn btn-primary w-100 btn-lg"
                    disabled={getSelectedItemsCount() === 0}
                    onClick={() => navigate('/client/checkout')}
                  >
                    Continuar compra
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ShoppingCart;