import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { loginUser } from '../../actions/userActions';

const normalizeRole = (value) => String(value || '').toLowerCase().trim();

const getUserRoles = (user) => {
  const roleFromKey = user?.roleKey;
  const roleFromRoleString = typeof user?.role === 'string' ? user.role : null;
  const roleFromRoleObject = user?.role?.key || user?.role?.name;
  const rolesArray = Array.isArray(user?.roles)
    ? user.roles.map((role) => (typeof role === 'string' ? role : role?.key || role?.name))
    : [];

  return [roleFromKey, roleFromRoleString, roleFromRoleObject, ...rolesArray]
    .map(normalizeRole)
    .filter(Boolean);
};

const LoginClient = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await dispatch(loginUser({ username: email, passwordUser: password }));
      if (response && response.user) {
        const roles = getUserRoles(response.user);
        if (roles.includes('customer')) {
          // Save token and user for customer users
          localStorage.setItem('token', response.token);
          localStorage.setItem('user', JSON.stringify(response.user));
          dispatch({ type: 'LOGIN_USER', payload: { user: response.user, token: response.token } });
          navigate('/client');
        } else {
          navigate('/login');
        }
      }
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  const handleGoogleLogin = () => {
    // Placeholder for Google login
    console.log('Google login clicked');
  };

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-6">
          <div className="card">
            <div className="card-body">
              <h2 className="card-title text-center">Iniciar Sesión</h2>
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="email" className="form-label">Correo Electrónico</label>
                  <input
                    type="email"
                    className="form-control"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label htmlFor="password" className="form-label">Contraseña</label>
                  <input
                    type="password"
                    className="form-control"
                    id="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary w-100 mb-3">Iniciar Sesión</button>
              </form>
              <div className="text-center mb-3">
                <Link to="/client/forgot-password">¿Olvidaste tu contraseña?</Link>
              </div>
              <div className="text-center mb-3">
                <Link to="/client/register">Crear Cuenta</Link>
              </div>
              <hr />
              <button className="btn btn-outline-danger w-100" onClick={handleGoogleLogin}>
                <i className="bi bi-google me-2"></i>Iniciar Sesión con Google
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginClient;
