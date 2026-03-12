import React, { useState } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import DashboardIcon from '@mui/icons-material/Dashboard';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import CategoryIcon from '@mui/icons-material/Category';
import PaymentsIcon from '@mui/icons-material/Payments';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import ContactMailIcon from '@mui/icons-material/ContactMail';
import QuizIcon from '@mui/icons-material/Quiz';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import GroupIcon from '@mui/icons-material/Group';
import ViewCarouselIcon from '@mui/icons-material/ViewCarousel';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import MenuIcon from '@mui/icons-material/Menu';
import LogoutIcon from '@mui/icons-material/Logout';
import { logoutUser } from '../actions/userActions';

const navigationItems = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: DashboardIcon },
  { to: '/admin/products', label: 'Productos', icon: Inventory2Icon },
  { to: '/admin/categories', label: 'Categorias', icon: CategoryIcon },
  { to: '/admin/payment-methods', label: 'Pagos', icon: PaymentsIcon },
  { to: '/admin/payment-gateway/paypal', label: 'PayPal Gateway', icon: AccountBalanceWalletIcon },
  { to: '/admin/coupons', label: 'Cupones', icon: LocalOfferIcon },
  { to: '/admin/contact-form', label: 'Contacto', icon: ContactMailIcon },
  { to: '/admin/product-questions', label: 'Preguntas', icon: QuizIcon },
  { to: '/admin/orders', label: 'Pedidos', icon: ReceiptLongIcon },
  { to: '/admin/users', label: 'Clientes', icon: GroupIcon },
  { to: '/admin/carousel', label: 'Carrusel', icon: ViewCarouselIcon },
];

const AdminLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const { user } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    dispatch(logoutUser());
    navigate('/');
  };

  return (
    <div className="d-flex">
      <nav
        className="bg-dark text-white p-3 d-flex flex-column"
        style={{
          width: collapsed ? '86px' : '260px',
          minHeight: '100vh',
          transition: 'width 0.3s',
        }}
      >
        <div className="d-flex align-items-center mb-3">
          <button
            className="btn btn-dark me-2"
            onClick={() => setCollapsed((current) => !current)}
            style={{ fontSize: '1.1rem' }}
            type="button"
          >
            <MenuIcon />
          </button>
          {!collapsed && <h4 className="mb-0">Admin Panel</h4>}
        </div>

        <ul className="nav flex-column flex-grow-1">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            return (
            <li className="nav-item" key={item.to}>
              <Link className="nav-link text-white d-flex align-items-center" to={item.to}>
                <span className="me-2 d-inline-flex align-items-center justify-content-center" style={{ minWidth: '28px' }}>
                  <Icon fontSize="small" />
                </span>
                {!collapsed && <span>{item.label}</span>}
              </Link>
            </li>
            );
          })}
        </ul>

        <div className="mt-auto">
          {user && (
            <div className="text-white p-2 border-top">
              {!collapsed && (
                <>
                  <div className="small mb-1">
                    <strong>{user.name || user.username}</strong>
                  </div>
                  <div className="small mb-2 text-muted">
                    {user.email || 'No email'}
                  </div>
                </>
              )}
              <button
                className={`btn btn-outline-light btn-sm ${!collapsed ? 'w-100' : ''}`}
                onClick={handleLogout}
                title="Cerrar sesion"
                type="button"
              >
                {collapsed ? <LogoutIcon fontSize="small" /> : <span className="d-inline-flex align-items-center gap-2"><LogoutIcon fontSize="small" /> Cerrar sesion</span>}
              </button>
            </div>
          )}
        </div>
      </nav>
      <div className="flex-grow-1 p-3">
        <Outlet />
      </div>
    </div>
  );
};

export default AdminLayout;
