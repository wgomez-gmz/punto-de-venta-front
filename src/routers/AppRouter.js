import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Login from '../views/admin/Login';
import LoginClient from '../views/client/LoginClient';
import Register from '../views/client/Register';
import ForgotPassword from '../views/client/ForgotPassword';
import ResetPassword from '../views/client/ResetPassword';
import VerifyEmail from '../views/client/VerifyEmail';
import AdminLayout from '../components/AdminLayout';
import AdminDashboard from '../views/admin/AdminDashboard';
import ProductAdmin from '../views/admin/ProductAdmin';
import ProductCreate from '../views/admin/ProductCreate';
import ProductEdit from '../views/admin/ProductEdit';
import ProductGallery from '../views/admin/ProductGallery';
import CategoryAdmin from '../views/admin/CategoryAdmin';
import OrderAdmin from '../views/admin/OrderAdmin';
import ClientAdmin from '../views/admin/ClientAdmin';
import PromotionCarouselAdmin from '../views/admin/PromotionCarouselAdmin';
import PromotionCarouselCreate from '../views/admin/PromotionCarouselCreate';
import PromotionCarouselEdit from '../views/admin/PromotionCarouselEdit';
import PaymentMethodsAdmin from '../views/admin/PaymentMethodsAdmin';
import ContactFormAdmin from '../views/admin/ContactFormAdmin';
import CouponAdmin from '../views/admin/CouponAdmin';
import ProductQuestionAdmin from '../views/admin/ProductQuestionAdmin';
import PaypalGatewayAdmin from '../views/admin/PaypalGatewayAdmin';
import ClientLayout from '../components/ClientLayout';
import ProtectedRoute from '../components/ProtectedRoute';
import ProductList from '../views/client/ProductList';
import ProductDetails from '../views/client/ProductDetails';
import ShoppingCart from '../views/client/ShoppingCart';
import MyAccount from '../views/client/MyAccount';
import Profile from '../views/client/Profile';
import ClientOrders from '../views/client/ClientOrders';
import OrderDetails from '../views/client/OrderDetails';
import Addresses from '../views/client/Addresses';
import Checkout from '../views/client/Checkout';
import PurchaseSummary from '../views/client/PurchaseSummary';
import Favorites from '../views/client/Favorites';
import PaymentReturn from '../views/client/PaymentReturn';

const AppRouter = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/login-client" element={<LoginClient />} />
      <Route
        path="/admin"
        element={(
          <ProtectedRoute allowedRoles={['admin', 'administrator', 'super_admin']} redirectTo="/login">
            <AdminLayout />
          </ProtectedRoute>
        )}
      >
        <Route index element={<AdminDashboard />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="products" element={<ProductAdmin />} />
        <Route path="products/create" element={<ProductCreate />} />
        <Route path="products/:id/edit" element={<ProductEdit />} />
        <Route path="products/:id/gallery" element={<ProductGallery />} />
        <Route path="categories" element={<CategoryAdmin />} />
        <Route path="orders" element={<OrderAdmin />} />
        <Route path="users" element={<ClientAdmin />} />
        <Route path="carousel" element={<PromotionCarouselAdmin />} />
        <Route path="carousel/create" element={<PromotionCarouselCreate />} />
        <Route path="carousel/:id/edit" element={<PromotionCarouselEdit />} />
        <Route path="payment-methods" element={<PaymentMethodsAdmin />} />
        <Route path="payment-gateway/paypal" element={<PaypalGatewayAdmin />} />
        <Route path="contact-form" element={<ContactFormAdmin />} />
        <Route path="coupons" element={<CouponAdmin />} />
        <Route path="product-questions" element={<ProductQuestionAdmin />} />
        {/* Add more admin routes as needed */}
      </Route>
      <Route path="/client" element={<ClientLayout />}>
        <Route path="login" element={<LoginClient />} />
        <Route path="register" element={<Register />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="reset-password" element={<ResetPassword />} />
        <Route path="verify-email" element={<VerifyEmail />} />
        <Route index element={<ProductList />} />
        <Route path="products" element={<ProductList />} />
        <Route path="products/:id" element={<ProductDetails />} />
        <Route path="cart" element={<ShoppingCart />} />
        <Route
          path="checkout"
          element={(
            <ProtectedRoute allowedRoles={['customer']} redirectTo="/login-client">
              <Checkout />
            </ProtectedRoute>
          )}
        />
        <Route
          path="purchase-summary"
          element={(
            <ProtectedRoute allowedRoles={['customer']} redirectTo="/login-client">
              <PurchaseSummary />
            </ProtectedRoute>
          )}
        />
        <Route
          path="payment-return"
          element={(
            <ProtectedRoute allowedRoles={['customer']} redirectTo="/login-client">
              <PaymentReturn />
            </ProtectedRoute>
          )}
        />
        <Route
          path="orders"
          element={(
            <ProtectedRoute allowedRoles={['customer']} redirectTo="/login-client">
              <ClientOrders />
            </ProtectedRoute>
          )}
        />
        <Route
          path="orders/:orderId"
          element={(
            <ProtectedRoute allowedRoles={['customer']} redirectTo="/login-client">
              <OrderDetails />
            </ProtectedRoute>
          )}
        />
        <Route
          path="my-account"
          element={(
            <ProtectedRoute allowedRoles={['customer']} redirectTo="/login-client">
              <MyAccount />
            </ProtectedRoute>
          )}
        >
          <Route index element={<Profile />} />
          <Route path="profile" element={<Profile />} />
          <Route path="orders" element={<ClientOrders />} />
          <Route path="addresses" element={<Addresses />} />
          <Route path="favorites" element={<Favorites />} />
        </Route>
      </Route>
      <Route path="/" element={<Login />} />
    </Routes>
  );
};

export default AppRouter;
