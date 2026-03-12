import React, {useEffect, useState} from 'react';
import {useDispatch} from 'react-redux';
import {Link, useLocation, useNavigate} from 'react-router-dom';
import {loginUser} from '../../actions/userActions';
import {resendVerificationEmail} from '../../services/apiFunctions';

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
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [resendingVerification, setResendingVerification] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (location.state?.passwordResetSuccess) {
      setSuccessMessage('Tu contrasena fue restablecida. Ya puedes iniciar sesion.');
    }
    if (location.state?.emailVerifiedSuccess) {
      setSuccessMessage('Tu correo fue verificado. Ya puedes iniciar sesion.');
    }
    if (location.state?.pendingVerificationEmail) {
      setInfoMessage(`Revisa ${location.state.pendingVerificationEmail} para verificar tu cuenta antes de iniciar sesion.`);
      setEmail(location.state.pendingVerificationEmail);
    }
  }, [location.state]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setErrorMessage('');
      setInfoMessage('');
      const response = await dispatch(loginUser({username: email, passwordUser: password}));
      if (response && response.user) {
        const roles = getUserRoles(response.user);
        if (roles.includes('customer')) {
          localStorage.setItem('token', response.token);
          localStorage.setItem('user', JSON.stringify(response.user));
          dispatch({type: 'LOGIN_USER', payload: {user: response.user, token: response.token}});
          navigate('/client');
        } else {
          navigate('/login');
        }
      }
    } catch (error) {
      console.error('Login failed:', error);
      setErrorMessage(error.message || 'No fue posible iniciar sesion.');
    }
  };

  const handleResendVerification = async () => {
    if (!email) {
      setErrorMessage('Ingresa tu correo para reenviar el enlace de verificacion.');
      return;
    }

    try {
      setResendingVerification(true);
      setErrorMessage('');
      const response = await resendVerificationEmail(email);
      setInfoMessage(response?.message || 'Si la cuenta existe y aun no esta verificada, enviaremos un nuevo enlace.');
    } catch (error) {
      setErrorMessage(error.message || 'No fue posible reenviar el correo de verificacion.');
    } finally {
      setResendingVerification(false);
    }
  };

  const handleGoogleLogin = () => {
    console.log('Google login clicked');
  };

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-6">
          <div className="card">
            <div className="card-body">
              <h2 className="card-title text-center">Iniciar Sesion</h2>
              {successMessage && <div className="alert alert-success">{successMessage}</div>}
              {infoMessage && <div className="alert alert-info">{infoMessage}</div>}
              {errorMessage && <div className="alert alert-danger">{errorMessage}</div>}
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="email" className="form-label">Correo Electronico</label>
                  <input
                    type="email"
                    className="form-control"
                    id="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label htmlFor="password" className="form-label">Contrasena</label>
                  <input
                    type="password"
                    className="form-control"
                    id="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary w-100 mb-3">Iniciar Sesion</button>
              </form>
              <div className="text-center mb-3">
                <Link to="/client/forgot-password">Olvidaste tu contrasena?</Link>
              </div>
              <div className="text-center mb-3">
                <button
                  type="button"
                  className="btn btn-link p-0"
                  onClick={handleResendVerification}
                  disabled={resendingVerification}
                >
                  {resendingVerification ? 'Reenviando verificacion...' : 'Reenviar correo de verificacion'}
                </button>
              </div>
              <div className="text-center mb-3">
                <Link to="/client/register">Crear Cuenta</Link>
              </div>
              <hr />
              <button className="btn btn-outline-danger w-100" onClick={handleGoogleLogin}>
                <i className="bi bi-google me-2"></i>Iniciar Sesion con Google
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginClient;
