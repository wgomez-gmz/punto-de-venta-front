import React, { useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';

const MyAccount = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  const navigate = useNavigate();

  const handleLogout = () => {
    // Implement logout logic here, e.g., clear session, redirect to login
    navigate('/login');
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