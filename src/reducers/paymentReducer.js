import { SET_PAYMENT_METHODS, UPDATE_PAYMENT_METHOD } from '../actions/paymentActions';

const initialState = {
  paymentMethods: [],
  loading: false,
};

const paymentReducer = (state = initialState, action) => {
  switch (action.type) {
    case SET_PAYMENT_METHODS:
      return {
        ...state,
        paymentMethods: action.payload,
        loading: false,
      };
    case UPDATE_PAYMENT_METHOD:
      return {
        ...state,
        paymentMethods: state.paymentMethods.map(method =>
          method.id === action.payload.id ? action.payload : method
        ),
      };
    default:
      return state;
  }
};

export default paymentReducer;