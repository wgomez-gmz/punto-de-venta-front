import { SET_ORDERS, ADD_ORDER, UPDATE_ORDER, DELETE_ORDER, SET_LOADING, SET_CURRENT_ORDER } from '../actions/orderActions';

const initialState = {
  orders: [],
  currentOrder: null,
  loading: false,
};

const orderReducer = (state = initialState, action) => {
  switch (action.type) {
    case SET_ORDERS:
      return {
        ...state,
        orders: action.payload,
        loading: false,
      };
    case ADD_ORDER:
      return {
        ...state,
        orders: [...state.orders, action.payload],
      };
    case UPDATE_ORDER:
      return {
        ...state,
        orders: state.orders.map(order =>
          order.id === action.payload.id ? action.payload : order
        ),
      };
    case DELETE_ORDER:
      return {
        ...state,
        orders: state.orders.filter(order => order.id !== action.payload),
      };
    case SET_LOADING:
      return {
        ...state,
        loading: action.payload,
      };
    case SET_CURRENT_ORDER:
      return {
        ...state,
        currentOrder: action.payload,
        loading: false,
      };
    case 'FETCH_ORDERS':
      return {
        ...state,
        loading: true,
      };
    default:
      return state;
  }
};

export default orderReducer;