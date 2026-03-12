import React, {useEffect, useMemo, useState} from 'react';
import {Link, useLocation, useNavigate} from 'react-router-dom';
import {resendVerificationEmail, validateEmailVerificationToken, verifyEmail} from '../../services/apiFunctions';

const VerifyEmail = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const token = useMemo(() => new URLSearchParams(location.search).get('token') || '', [location.search]);
  const [email, setEmail] = useState('');
  const [validating, setValidating] = useState(true);
  const [isValidToken, setIsValidToken] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');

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
        const response = await validateEmailVerificationToken(token);
        setIsValidToken(Boolean(response?.valid));
      } catch {
        setIsValidToken(false);
      } finally {
        setValidating(false);
      }
    };

    runValidation();
  }, [token]);

  const handleVerify = async () => {
    try {
      setSubmitting(true);
      setError('');
      const response = await verifyEmail(token);
      setSuccessMessage(response?.message || 'Tu correo fue verificado correctamente.');
      setTimeout(() => {
        navigate('/login-client', {state: {emailVerifiedSuccess: true}});
      }, 1500);
    } catch (verificationError) {
      setError(verificationError.message || 'No fue posible verificar tu correo.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async (event) => {
    event.preventDefault();

    try {
      setResending(true);
      setError('');
      setSuccessMessage('');
      setPreviewUrl('');
      const response = await resendVerificationEmail(email);
      setSuccessMessage(response?.message || 'Si la cuenta existe y aun no esta verificada, enviaremos un nuevo enlace.');
      setPreviewUrl(response?.verificationUrl || '');
    } catch (resendError) {
      setError(resendError.message || 'No fue posible reenviar el correo de verificacion.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-6">
          <div className="card">
            <div className="card-body">
              <h2 className="card-title text-center">Verificar Correo Electronico</h2>
              {validating ? (
                <div className="text-center py-4">Validando enlace...</div>
              ) : token && isValidToken ? (
                <>
                  {error && <div className="alert alert-danger">{error}</div>}
                  {successMessage && <div className="alert alert-success">{successMessage}</div>}
                  {!successMessage && (
                    <>
                      <div className="alert alert-info">
                        Tu enlace es valido. Confirma la verificacion para activar tu cuenta.
                      </div>
                      <button
                        type="button"
                        className="btn btn-primary w-100 mb-3"
                        onClick={handleVerify}
                        disabled={submitting}
                      >
                        {submitting ? 'Verificando...' : 'Verificar mi correo'}
                      </button>
                    </>
                  )}
                </>
              ) : (
                <>
                  {error && <div className="alert alert-danger">{error}</div>}
                  {successMessage && <div className="alert alert-success">{successMessage}</div>}
                  <div className="alert alert-warning">
                    El enlace de verificacion no es valido o ya expiro. Solicita uno nuevo.
                  </div>
                  <form onSubmit={handleResend}>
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
                    <button type="submit" className="btn btn-primary w-100 mb-3" disabled={resending}>
                      {resending ? 'Enviando...' : 'Reenviar correo de verificacion'}
                    </button>
                  </form>
                  {previewUrl && (
                    <div className="alert alert-warning">
                      <div className="fw-bold mb-2">Vista previa del enlace</div>
                      <a href={previewUrl}>{previewUrl}</a>
                    </div>
                  )}
                </>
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

export default VerifyEmail;
