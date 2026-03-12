import React, {useEffect, useMemo, useState} from 'react';
import {Link, useLocation, useNavigate} from 'react-router-dom';
import {resetPassword, validatePasswordResetToken} from '../../services/apiFunctions';

const ResetPassword = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const token = useMemo(() => new URLSearchParams(location.search).get('token') || '', [location.search]);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [validating, setValidating] = useState(true);
  const [isValidToken, setIsValidToken] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const runValidation = async () => {
      if (!token) {
        setIsValidToken(false);
        setValidating(false);
        return;
      }

      try {
        setValidating(true);
        const response = await validatePasswordResetToken(token);
        setIsValidToken(Boolean(response?.valid));
      } catch {
        setIsValidToken(false);
      } finally {
        setValidating(false);
      }
    };

    runValidation();
  }, [token]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (password.length < 8 || password.length > 64) {
      setError('La contrasena debe tener entre 8 y 64 caracteres.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Las contrasenas no coinciden.');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      const response = await resetPassword(token, password);
      setSuccessMessage(response?.message || 'Tu contrasena fue actualizada correctamente.');
      setTimeout(() => {
        navigate('/login-client', {state: {passwordResetSuccess: true}});
      }, 1500);
    } catch (resetError) {
      setError(resetError.message || 'No fue posible restablecer la contrasena.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-6">
          <div className="card">
            <div className="card-body">
              <h2 className="card-title text-center">Restablecer Contrasena</h2>
              {validating ? (
                <div className="text-center py-4">Validando enlace...</div>
              ) : !isValidToken ? (
                <div>
                  <div className="alert alert-danger">
                    El enlace de recuperacion no es valido o ya expiro.
                  </div>
                  <div className="text-center">
                    <Link to="/client/forgot-password">Solicitar un nuevo enlace</Link>
                  </div>
                </div>
              ) : (
                <>
                  {error && <div className="alert alert-danger">{error}</div>}
                  {successMessage && <div className="alert alert-success">{successMessage}</div>}
                  <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                      <label htmlFor="password" className="form-label">Nueva Contrasena</label>
                      <input
                        type="password"
                        className="form-control"
                        id="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                    </div>
                    <div className="mb-3">
                      <label htmlFor="confirmPassword" className="form-label">Confirmar Contrasena</label>
                      <input
                        type="password"
                        className="form-control"
                        id="confirmPassword"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                      />
                    </div>
                    <button type="submit" className="btn btn-primary w-100 mb-3" disabled={submitting}>
                      {submitting ? 'Actualizando...' : 'Restablecer Contrasena'}
                    </button>
                  </form>
                  <div className="text-center">
                    <Link to="/login-client">Volver al inicio de sesion</Link>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
