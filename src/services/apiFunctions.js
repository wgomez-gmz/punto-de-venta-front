import api from './api';

// User Authentication and Management
export const loginUser = async (credentials) => {
  return api.post('/users/login', credentials);
};

export const createUser = async (userData, token) => {
  return api.post('/users', userData, token);
};

export const getUsers = async (token, filter = {}) => {
  const query = new URLSearchParams(filter).toString();
  return api.get(`/users?${query}`, token);
};

export const getUserById = async (id, token) => {
  return api.get(`/users/${id}`, token);
};

export const updateUser = async (id, userData, token) => {
  return api.patch(`/users/${id}`, userData, token);
};

export const deleteUser = async (id, token) => {
  return api.delete(`/users/${id}`, token);
};

export const getCurrentUserProfile = async (token) => {
  return api.get('/users/me', token);
};

export const updateCurrentUserProfile = async (profileData, token) => {
  return api.patch('/users/me/profile', profileData, token);
};

export const getCustomerUsers = async (token, filter = {}) => {
  const query = new URLSearchParams(filter).toString();
  return api.get(`/users/customers?${query}`, token);
};

export const updateUserStatus = async (id, status, token) => {
  return api.patch(`/users/${id}/status`, { status }, token);
};

export const requestPasswordReset = async (email) => {
  return api.post('/users/forgot-password', { email });
};

export const validateEmailVerificationToken = async (token) => {
  return api.get(`/users/verify-email/validate?token=${encodeURIComponent(token)}`);
};

export const verifyEmail = async (token) => {
  return api.post('/users/verify-email', { token });
};

export const resendVerificationEmail = async (email) => {
  return api.post('/users/resend-verification-email', { email });
};

export const validatePasswordResetToken = async (token) => {
  return api.get(`/users/reset-password/validate?token=${encodeURIComponent(token)}`);
};

export const resetPassword = async (token, password) => {
  return api.post('/users/reset-password', { token, password });
};

// Product Management
export const createProduct = async (productData, token) => {
  return api.post('/products', productData, token);
};

export const getProducts = async (token, filter = {}) => {
  const query = new URLSearchParams(filter).toString();
  return api.get(`/products?${query}`, token);
};

export const getProductById = async (id, token) => {
  return api.get(`/products/${id}`, token);
};

export const getProductImages = async (id, token) => {
  return api.get(`/products/${id}/images`, token);
};

export const updateProductImages = async (id, imagesData, token) => {
  return api.put(`/products/${id}/images`, imagesData, token);
};

export const addProductImages = async (id, imagesData, token) => {
  return api.post(`/products/${id}/add-images`, imagesData, token);
};

export const deleteProductImage = async (productId, imageId, token) => {
  return api.delete(`/products/${productId}/images/${imageId}`, token);
};

export const updateProduct = async (id, productData, token) => {
  return api.patch(`/products/${id}`, productData, token);
};

export const deleteProduct = async (id, token) => {
  return api.delete(`/products/${id}`, token);
};

// Category Management
export const createCategory = async (categoryData, token) => {
  return api.post('/categories', categoryData, token);
};

export const getCategories = async (token, filter = {}) => {
  const query = new URLSearchParams(filter).toString();
  return api.get(`/categories?${query}`, token);
};

export const getCategoryById = async (id, token) => {
  return api.get(`/categories/${id}`, token);
};

export const updateCategory = async (id, categoryData, token) => {
  return api.patch(`/categories/${id}`, categoryData, token);
};

export const deleteCategory = async (id, token) => {
  return api.delete(`/categories/${id}`, token);
};

// Cart Management
export const createCart = async (cartData, token) => {
  return api.post('/carts', cartData, token);
};

export const getCarts = async (token, filter = {}) => {
  const query = new URLSearchParams(filter).toString();
  return api.get(`/carts?${query}`, token);
};

export const getCartById = async (id, token) => {
  return api.get(`/carts/${id}`, token);
};

export const updateCart = async (id, cartData, token) => {
  return api.patch(`/carts/${id}`, cartData, token);
};

export const deleteCart = async (id, token) => {
  return api.delete(`/carts/${id}`, token);
};

// Cart Item Management
export const createCartItem = async (cartItemData, token) => {
  return api.post('/cart-items', cartItemData, token);
};

export const getCartItems = async (token, filter = {}) => {
  const query = new URLSearchParams(filter).toString();
  return api.get(`/cart-items?${query}`, token);
};

export const getCartItemById = async (id, token) => {
  return api.get(`/cart-items/${id}`, token);
};

export const updateCartItem = async (id, cartItemData, token) => {
  return api.patch(`/cart-items/${id}`, cartItemData, token);
};

export const deleteCartItem = async (id, token) => {
  return api.delete(`/cart-items/${id}`, token);
};

// Cart Relations
export const getCartItemsByCartId = async (cartId, token, filter = {}) => {
  const query = new URLSearchParams(filter).toString();
  return api.get(`/carts/${cartId}/cart-items?${query}`, token);
};

export const createCartItemInCart = async (cartId, cartItemData, token) => {
  return api.post(`/carts/${cartId}/cart-items`, cartItemData, token);
};

export const updateCartItemsInCart = async (cartId, cartItemData, token, where = {}) => {
  const query = new URLSearchParams(where).toString();
  return api.patch(`/carts/${cartId}/cart-items?where=${encodeURIComponent(JSON.stringify(where))}`, cartItemData, token);
};

export const deleteCartItemsInCart = async (cartId, token, where = {}) => {
  const query = new URLSearchParams(where).toString();
  return api.delete(`/carts/${cartId}/cart-items?where=${encodeURIComponent(JSON.stringify(where))}`, token);
};

export const deleteCartItemById = async (cartId, cartItemId, token) => {
  return api.delete(`/carts/${cartId}/cart-items/${cartItemId}`, token);
};

// People (Clients) Management
export const createPeople = async (peopleData, token) => {
  return api.post('/people', peopleData, token);
};

export const getPeople = async (token, filter = {}) => {
  const query = new URLSearchParams(filter).toString();
  return api.get(`/people?${query}`, token);
};

export const getPeopleById = async (id, token) => {
  return api.get(`/people/${id}`, token);
};

export const updatePeople = async (id, peopleData, token) => {
  return api.patch(`/people/${id}`, peopleData, token);
};

export const deletePeople = async (id, token) => {
  return api.delete(`/people/${id}`, token);
};

// Role Management
export const createRole = async (roleData, token) => {
  return api.post('/roles', roleData, token);
};

export const getRoles = async (token, filter = {}) => {
  const query = new URLSearchParams(filter).toString();
  return api.get(`/roles?${query}`, token);
};

export const getRoleById = async (id, token) => {
  return api.get(`/roles/${id}`, token);
};

export const updateRole = async (id, roleData, token) => {
  return api.patch(`/roles/${id}`, roleData, token);
};

export const deleteRole = async (id, token) => {
  return api.delete(`/roles/${id}`, token);
};

// Attachment Management
export const createAttachment = async (attachmentData, token) => {
  return api.post('/attachments', attachmentData, token);
};

export const getAttachments = async (token, filter = {}) => {
  const query = new URLSearchParams(filter).toString();
  return api.get(`/attachments?${query}`, token);
};

export const getAttachmentById = async (id, token) => {
  return api.get(`/attachments/${id}`, token);
};

export const updateAttachment = async (id, attachmentData, token) => {
  return api.patch(`/attachments/${id}`, attachmentData, token);
};

export const deleteAttachment = async (id, token) => {
  return api.delete(`/attachments/${id}`, token);
};

export const validatePostalCode = async (postalCode) => {
  return api.post('/postal-codes/validate', { postalCode });
};

export const getMyAddresses = async (token) => {
  return api.get('/users/me/addresses', token);
};

export const createMyAddress = async (addressData, token) => {
  return api.post('/users/me/addresses', addressData, token);
};

export const updateMyAddress = async (id, addressData, token) => {
  return api.patch(`/users/me/addresses/${id}`, addressData, token);
};

export const deleteMyAddress = async (id, token) => {
  return api.delete(`/users/me/addresses/${id}`, token);
};

// Cart for client
export const getClientCart = async (token) => {
  return api.get('/cart', token);
};

// Update cart item quantity
export const updateCartItemQuantity = async (cartId, itemData, token) => {
  return api.patch(`/carts/${cartId}/items`, itemData, token);
};

// Ping
export const ping = async () => {
  return api.get('/ping');
};

// Payment Methods Management
export const getPaymentMethods = async (token, filter = {}) => {
  const query = new URLSearchParams(filter).toString();
  return api.get(`/payment-methods?${query}`, token);
};

export const updatePaymentMethod = async (id, paymentMethodData, token) => {
  return api.patch(`/payment-methods/${id}`, paymentMethodData, token);
};

// Purchase Orders Management
export const createPurchaseOrder = async (orderData, token) => {
  return api.post('/purchase-orders', orderData, token);
};

export const confirmPurchaseOrderPayment = async (orderId, paymentData, token) => {
  return api.post(`/purchase-orders/${orderId}/payment/confirm`, paymentData, token);
};

export const cancelPurchaseOrderPayment = async (orderId, paymentData, token) => {
  return api.post(`/purchase-orders/${orderId}/payment/cancel`, paymentData, token);
};

export const retryPurchaseOrderPayment = async (orderId, paymentData, token) => {
  return api.post(`/purchase-orders/${orderId}/payment/retry`, paymentData, token);
};

export const getPaymentMethodForm = async (id, token) => {
  return api.get(`/payment-methods/${id}/form`, token);
};

export const updatePaymentMethodForm = async (id, formData, token) => {
  return api.patch(`/payment-methods/${id}/form`, formData, token);
};

export const getPaypalGatewayProvider = async (token) => {
  return api.get('/admin/payment-gateway/providers/paypal', token);
};

export const getPaypalPublicConfig = async (token) => {
  return api.get('/payment-gateway/providers/paypal/public-config', token);
};

export const createPaypalGatewayProvider = async (providerData, token) => {
  return api.post('/admin/payment-gateway/providers/paypal', providerData, token);
};

export const updatePaypalGatewayProvider = async (providerData, token) => {
  return api.patch('/admin/payment-gateway/providers/paypal', providerData, token);
};

export const getFormByKey = async (key, token) => {
  return api.get(`/formularios/by-key/${key}`, token);
};

export const updateFormField = async (fieldId, fieldData, token) => {
  return api.patch(`/campo-formularios/${fieldId}`, fieldData, token);
};

export const createFormField = async (formId, fieldData, token) => {
  return api.post(`/formularios/${formId}/campo-formularios`, fieldData, token);
};

export const deleteFormField = async (fieldId, token) => {
  return api.delete(`/campo-formularios/${fieldId}`, token);
};

export const updateFormFieldOption = async (optionId, optionData, token) => {
  return api.patch(`/opcion-campos/${optionId}`, optionData, token);
};

export const createFormFieldOption = async (fieldId, optionData, token) => {
  return api.post(`/campo-formularios/${fieldId}/opcion-campos`, optionData, token);
};

export const deleteFormFieldOption = async (optionId, token) => {
  return api.delete(`/opcion-campos/${optionId}`, token);
};

// Purchase Orders Management for Client
export const getClientPurchaseOrders = async (token, filter = {}) => {
  const query = new URLSearchParams(filter).toString();
  return api.get(`/purchase-orders/my?${query}`, token);
};

export const getClientPurchaseOrderById = async (orderId, token) => {
  return api.get(`/purchase-orders/my/${orderId}`, token);
};

export const getPurchaseOrderDetail = async (orderId, token) => {
  return api.get(`/purchase-orders/${orderId}/detail`, token);
};

// Admin Purchase Orders Management
export const getAdminPurchaseOrders = async (token, filter = {}) => {
  const query = new URLSearchParams(filter).toString();
  return api.get(`/purchase-orders/admin?${query}`, token);
};

// Purchase Order Statuses Management
export const getPurchaseOrderStatuses = async (token) => {
  return api.get('/purchase-order-statuses', token);
};

export const updatePurchaseOrderStatus = async (statusData, token) => {
  return api.post('/purchase-order-statuses/update-purchase-order-status', statusData, token);
};

export const createCoupon = async (couponData, token) => {
  return api.post('/coupons', couponData, token);
};

export const getCoupons = async (token) => {
  return api.get('/coupons', token);
};

export const updateCoupon = async (id, couponData, token) => {
  return api.patch(`/coupons/${id}`, couponData, token);
};

export const validateCoupon = async (couponData, token) => {
  return api.post('/coupons/validate', couponData, token);
};

export const getProductReviews = async (productId, token = null) => {
  return api.get(`/products/${productId}/reviews`, token);
};

export const upsertProductReview = async (productId, reviewData, token) => {
  return api.post(`/products/${productId}/reviews`, reviewData, token);
};

export const getProductQuestions = async (productId, token = null) => {
  return api.get(`/products/${productId}/questions`, token);
};

export const createProductQuestion = async (productId, questionData, token) => {
  return api.post(`/products/${productId}/questions`, questionData, token);
};

export const answerProductQuestion = async (questionId, answerData, token) => {
  return api.patch(`/product-questions/${questionId}/answer`, answerData, token);
};

export const getAdminProductQuestions = async (token, filter = {}) => {
  const query = new URLSearchParams(filter).toString();
  return api.get(`/admin/product-questions?${query}`, token);
};

export const addProductFavorite = async (productId, token) => {
  return api.post(`/products/${productId}/favorite`, {}, token);
};

export const removeProductFavorite = async (productId, token) => {
  return api.delete(`/products/${productId}/favorite`, token);
};

export const getMyFavorites = async (token) => {
  return api.get('/users/me/favorites', token);
};

export const registerProductView = async (productId, token) => {
  return api.post(`/products/${productId}/view`, {}, token);
};

export const getRecentlyViewedProducts = async (token, limit = 8) => {
  return api.get(`/users/me/recently-viewed?limit=${limit}`, token);
};

export const getRelatedProducts = async (productId, limit = 4, token = null) => {
  return api.get(`/products/${productId}/related?limit=${limit}`, token);
};
