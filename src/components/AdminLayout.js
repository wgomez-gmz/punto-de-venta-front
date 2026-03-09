import React, { useState } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logoutUser } from '../actions/userActions';

const AdminLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const { user } = useSelector(state => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const toggleSidebar = () => {
    setCollapsed(!collapsed);
  };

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
          width: collapsed ? '70px' : '250px',
          minHeight: '100vh',
          transition: 'width 0.3s'
        }}
      >
        <div className="d-flex align-items-center mb-3">
          <button
            className="btn btn-dark me-2"
            onClick={toggleSidebar}
            style={{ fontSize: '1.2rem' }}
          >
            ☰
          </button>
          {!collapsed && <h4 className="mb-0">Admin Panel</h4>}
        </div>
        <ul className="nav flex-column flex-grow-1">
          <li className="nav-item">
            <Link className="nav-link text-white d-flex align-items-center" to="/admin/dashboard">
              <span className="me-2">📊</span>
              {!collapsed && <span>Dashboard</span>}
            </Link>
          </li>
          <li className="nav-item">
            <Link className="nav-link text-white d-flex align-items-center" to="/admin/products">
              <span className="me-2">📦</span>
              {!collapsed && <span>Products</span>}
            </Link>
          </li>
          <li className="nav-item">
            <Link className="nav-link text-white d-flex align-items-center" to="/admin/categories">
              <span className="me-2">🏷️</span>
              {!collapsed && <span>Categories</span>}
            </Link>
          </li>
          <li className="nav-item">
            <Link className="nav-link text-white d-flex align-items-center" to="/admin/payment-methods">
              <span className="me-2">💳</span>
              {!collapsed && <span>Payment Methods</span>}
            </Link>
          </li>
          <li className="nav-item">
            <Link className="nav-link text-white d-flex align-items-center" to="/admin/contact-form">
              <span className="me-2">📝</span>
              {!collapsed && <span>Contact Form</span>}
            </Link>
          </li>
          <li className="nav-item">
            <Link className="nav-link text-white d-flex align-items-center" to="/admin/orders">
              <span className="me-2">📋</span>
              {!collapsed && <span>Orders</span>}
            </Link>
          </li>
          <li className="nav-item">
            <Link className="nav-link text-white d-flex align-items-center" to="/admin/users">
              <span className="me-2">👥</span>
              {!collapsed && <span>Users</span>}
            </Link>
          </li>
          <li className="nav-item">
            <Link className="nav-link text-white d-flex align-items-center" to="/admin/carousel">
              <span className="me-2">🎠</span>
              {!collapsed && <span>Carrusel</span>}
            </Link>
          </li>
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
                title="Cerrar Sesión"
              >
                <i className="bi bi-box-arrow-right"></i>
                {!collapsed && <span className="ms-2">Cerrar Sesión</span>}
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