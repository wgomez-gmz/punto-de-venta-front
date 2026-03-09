import { getClientPurchaseOrders, getClientPurchaseOrderById, getPurchaseOrderDetail } from '../services/apiFunctions';

export const FETCH_ORDERS = 'FETCH_ORDERS';
export const SET_ORDERS = 'SET_ORDERS';
export const ADD_ORDER = 'ADD_ORDER';
export const UPDATE_ORDER = 'UPDATE_ORDER';
export const DELETE_ORDER = 'DELETE_ORDER';
export const SET_LOADING = 'SET_LOADING';
export const SET_CURRENT_ORDER = 'SET_CURRENT_ORDER';

export const fetchOrders = () => ({
  type: FETCH_ORDERS,
});

export const setOrders = (orders) => ({
  type: SET_ORDERS,
  payload: orders,
});

export const addOrder = (order) => ({
  type: ADD_ORDER,
  payload: order,
});

export const updateOrder = (order) => ({
  type: UPDATE_ORDER,
  payload: order,
});

export const deleteOrder = (id) => ({
  type: DELETE_ORDER,
  payload: id,
});

export const setLoading = (loading) => ({
  type: SET_LOADING,
  payload: loading,
});

export const setCurrentOrder = (order) => ({
  type: SET_CURRENT_ORDER,
  payload: order,
});

// Async action for fetching client orders
export const fetchClientOrders = (token, filter = {}) => {
  return async (dispatch) => {
    try {
      dispatch(fetchOrders()); // Set loading to true
      const response = await getClientPurchaseOrders(token, filter);
      dispatch(setOrders(response.data));
    } catch (error) {
      console.error('Error fetching client orders:', error);
      dispatch(setLoading(false)); // Ensure loading is turned off on error
    }
  };
};

// Async action for fetching single order details
export const fetchClientOrderById = (orderId, token) => {
  return async (dispatch) => {
    try {
      dispatch(setLoading(true));
      const response = await getPurchaseOrderDetail(orderId, token);
      dispatch(setCurrentOrder(response));
    } catch (error) {
      console.error('Error fetching order details:', error);
      dispatch(setLoading(false));
    }
  };
};