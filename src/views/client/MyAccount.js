import React, { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';

const MyAccount = () => {
  const dispatch = useDispatch();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch({ type: 'LOGOUT_USER' });
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login-client');
  };

  return (
    <div className="container mt-4">
      <h2 className="mb-4">Mi Cuenta</h2>
      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <NavLink className="nav-link" to="/client/my-account/profile">Perfil</NavLink>
        </li>
        <li className="nav-item">
          <NavLink className="nav-link" to="/client/my-account/orders">Pedidos</NavLink>
        </li>
        <li className="nav-item">
          <NavLink className="nav-link" to="/client/my-account/addresses">Direcciones</NavLink>
        </li>
      </ul>
      <div className="row">
        <div className="col-12">
          <Outlet />
        </div>
      </div>
      <div className="mt-4">
        <button className="btn btn-outline-danger" onClick={handleLogout}>Cerrar Sesión</button>
      </div>
    </div>
  );
};

export default MyAccount;
