import React, {useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import {requestPasswordReset} from '../../services/apiFunctions';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSubmitting(true);
      setError('');
      setSuccessMessage('');
      setPreviewUrl('');
      const response = await requestPasswordReset(email);
      setSuccessMessage(response?.message || 'Si el correo esta registrado, recibiras un enlace para restablecer tu contrasena.');
      setPreviewUrl(response?.resetUrl || '');
    } catch (requestError) {
      setError(requestError.message || 'No fue posible iniciar la recuperacion de contrasena.');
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
              <h2 className="card-title text-center">Recuperar Contrasena</h2>
              {error && <div className="alert alert-danger">{error}</div>}
              {successMessage && <div className="alert alert-success">{successMessage}</div>}
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="email" className="form-label">Correo Electronico</label>
                  <input
                    type="email"
                    className="form-control"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary w-100 mb-3" disabled={submitting}>
                  {submitting ? 'Enviando...' : 'Enviar Enlace de Recuperacion'}
                </button>
              </form>
              {previewUrl && (
                <div className="alert alert-warning">
                  <div className="fw-bold mb-2">Vista previa del enlace</div>
                  <a href={previewUrl}>{previewUrl}</a>
                </div>
              )}
              <div className="text-center">
                <Link to="/login-client">Volver al inicio de sesion</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
