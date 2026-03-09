import { configureStore } from '@reduxjs/toolkit';
import cartReducer from './reducers/cartReducer';
import productReducer from './reducers/productReducer';
import categoryReducer from './reducers/categoryReducer';
import orderReducer from './reducers/orderReducer';
import clientReducer from './reducers/clientReducer';
import userReducer from './reducers/userReducer';
import paymentReducer from './reducers/paymentReducer';
import formReducer from './reducers/formReducer';

const store = configureStore({
  reducer: {
    cart: cartReducer,
    products: productReducer,
    categories: categoryReducer,
    orders: orderReducer,
    clients: clientReducer,
    user: userReducer,
    payments: paymentReducer,
    forms: formReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      immutableCheck: false,
      serializableCheck: false,
    }),
});

export default store;