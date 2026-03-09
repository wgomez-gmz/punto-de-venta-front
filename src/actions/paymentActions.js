import {
  getPaymentMethods as apiGetPaymentMethods,
  updatePaymentMethod as apiUpdatePaymentMethod,
} from '../services/apiFunctions';

export const FETCH_PAYMENT_METHODS = 'FETCH_PAYMENT_METHODS';
export const SET_PAYMENT_METHODS = 'SET_PAYMENT_METHODS';
export const UPDATE_PAYMENT_METHOD = 'UPDATE_PAYMENT_METHOD';

export const setPaymentMethods = (paymentMethods) => ({
  type: SET_PAYMENT_METHODS,
  payload: paymentMethods,
});

export const updatePaymentMethodAction = (paymentMethod) => ({
  type: UPDATE_PAYMENT_METHOD,
  payload: paymentMethod,
});

export const fetchPaymentMethods = (token, filter = {}) => {
  return async (dispatch) => {
    try {
      const paymentMethods = await apiGetPaymentMethods(token, filter);
      dispatch(setPaymentMethods(paymentMethods));
    } catch (error) {
      console.error('Error fetching payment methods:', error);
    }
  };
};

export const updatePaymentMethod = (id, paymentMethodData, token) => {
  return async (dispatch) => {
    try {
      const updatedPaymentMethod = await apiUpdatePaymentMethod(id, paymentMethodData, token);
      dispatch(updatePaymentMethodAction(updatedPaymentMethod));
    } catch (error) {
      console.error('Error updating payment method:', error);
    }
  };
};