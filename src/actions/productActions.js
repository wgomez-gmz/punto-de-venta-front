import {
  createProduct as apiCreateProduct,
  getProducts as apiGetProducts,
  updateProduct as apiUpdateProduct,
  deleteProduct as apiDeleteProduct,
} from '../services/apiFunctions';

export const FETCH_PRODUCTS = 'FETCH_PRODUCTS';
export const SET_PRODUCTS = 'SET_PRODUCTS';
export const ADD_PRODUCT = 'ADD_PRODUCT';
export const UPDATE_PRODUCT = 'UPDATE_PRODUCT';
export const DELETE_PRODUCT = 'DELETE_PRODUCT';

export const setProducts = (products) => ({
  type: SET_PRODUCTS,
  payload: products,
});

export const addProduct = (product) => ({
  type: ADD_PRODUCT,
  payload: product,
});

export const updateProductAction = (product) => ({
  type: UPDATE_PRODUCT,
  payload: product,
});

export const deleteProductAction = (id) => ({
  type: DELETE_PRODUCT,
  payload: id,
});

export const fetchProducts = (token, filter = {}) => {
  return async (dispatch) => {
    try {
      const products = await apiGetProducts(token, filter);
      dispatch(setProducts(products));
    } catch (error) {
      console.error('Error fetching products:', error);
      // Handle error, perhaps dispatch an error action
    }
  };
};

export const createProduct = (productData, token) => {
  return async (dispatch) => {
    try {
      const newProduct = await apiCreateProduct(productData, token);
      dispatch(addProduct(newProduct));
      return newProduct;
    } catch (error) {
      console.error('Error creating product:', error);
      throw error;
    }
  };
};

export const updateProduct = (id, productData, token) => {
  return async (dispatch) => {
    try {
      const updatedProduct = await apiUpdateProduct(id, productData, token);
      dispatch(updateProductAction(updatedProduct));
    } catch (error) {
      console.error('Error updating product:', error);
    }
  };
};

export const deleteProduct = (id, token) => {
  return async (dispatch) => {
    try {
      await apiDeleteProduct(id, token);
      dispatch(deleteProductAction(id));
    } catch (error) {
      console.error('Error deleting product:', error);
    }
  };
};