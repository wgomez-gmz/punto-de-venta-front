import {
  createCart as apiCreateCart,
  getCarts as apiGetCarts,
  updateCart as apiUpdateCart,
  deleteCart as apiDeleteCart,
  createCartItemInCart as apiCreateCartItemInCart,
  getCartItemsByCartId as apiGetCartItemsByCartId,
  updateCartItemsInCart as apiUpdateCartItemsInCart,
  deleteCartItemsInCart as apiDeleteCartItemsInCart,
  deleteCartItemById as apiDeleteCartItemById,
  getClientCart as apiGetClientCart,
  updateCartItemQuantity as apiUpdateCartItemQuantity,
} from '../services/apiFunctions';

export const ADD_TO_CART = 'ADD_TO_CART';
export const REMOVE_FROM_CART = 'REMOVE_FROM_CART';
export const UPDATE_QUANTITY = 'UPDATE_QUANTITY';
export const CLEAR_CART = 'CLEAR_CART';
export const SET_CART = 'SET_CART';
export const SET_CART_ITEMS = 'SET_CART_ITEMS';

export const addToCart = (product) => ({
  type: ADD_TO_CART,
  payload: product,
});

export const removeFromCart = (productId) => ({
  type: REMOVE_FROM_CART,
  payload: productId,
});

export const updateQuantity = (productId, quantity) => ({
  type: UPDATE_QUANTITY,
  payload: { productId, quantity },
});

export const clearCart = () => ({
  type: CLEAR_CART,
});

export const setCart = (cart) => ({
  type: SET_CART,
  payload: cart,
});

export const setCartItems = (cartItems) => ({
  type: SET_CART_ITEMS,
  payload: cartItems,
});

// Async actions for API
export const createCart = (cartData, token) => {
  return async (dispatch) => {
    try {
      const newCart = await apiCreateCart(cartData, token);
      dispatch(setCart(newCart));
    } catch (error) {
      console.error('Error creating cart:', error);
    }
  };
};

export const fetchCart = (userId, token) => {
  return async (dispatch) => {
    try {
      const carts = await apiGetCarts(token, { usersId: userId });
      if (carts.length > 0) {
        dispatch(setCart(carts[0]));
        const cartItems = await apiGetCartItemsByCartId(carts[0].id, token);
        dispatch(setCartItems(cartItems));
      }
    } catch (error) {
      console.error('Error fetching cart:', error);
    }
  };
};

export const fetchClientCart = (token) => {
  return async (dispatch) => {
    try {
      const cartData = await apiGetClientCart(token);
      dispatch(setCart(cartData.cart));
      dispatch(setCartItems(cartData.cart.cartItems));
    } catch (error) {
      console.error('Error fetching client cart:', error);
    }
  };
};

export const addToCartAPI = (cartId, cartItemData, token) => {
  return async (dispatch) => {
    try {
      const newCartItem = await apiCreateCartItemInCart(cartId, cartItemData, token);
      dispatch(addToCart(newCartItem));
    } catch (error) {
      console.error('Error adding to cart:', error);
    }
  };
};

export const updateCartItemQuantity = (cartId, cartItem, quantity, token) => {
  return async (dispatch) => {
    try {
      const updateData = {
        productId: cartItem.productId,
        quantity: quantity,
        productVariationId: cartItem.productVariationId && cartItem.productVariationId !== 0 ? cartItem.productVariationId : 0
      };

      await apiUpdateCartItemQuantity(cartId, updateData, token);

      // Refetch cart data to update all calculations and totals
      const cartData = await apiGetClientCart(token);
      dispatch(setCart(cartData.cart));
      dispatch(setCartItems(cartData.cart.cartItems));
    } catch (error) {
      console.error('Error updating cart item:', error);
    }
  };
};

export const removeFromCartAPI = (cartId, cartItemId, token) => {
  return async (dispatch) => {
    try {
      await apiDeleteCartItemById(cartId, cartItemId, token);
      dispatch(removeFromCart(cartItemId));
    } catch (error) {
      console.error('Error removing from cart:', error);
    }
  };
};