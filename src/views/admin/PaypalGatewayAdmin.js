import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import {
  createPaypalGatewayProvider,
  getPaypalGatewayProvider,
  updatePaypalGatewayProvider,
} from '../../services/apiFunctions';

const initialForm = {
  displayName: 'PayPal',
  description: 'Pago con PayPal',
  environment: 'sandbox',
  isActive: true,
  webhookPath: '/webhooks/paypal',
  clientId: '',
  clientSecret: '',
  webhookId: '',
};

const PaypalGatewayAdmin = () => {
  const { token } = useSelector((state) => state.user);
  const [form, setForm] = useState(initialForm);
  const [providerExists, setProviderExists] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const loadProvider = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError('');
        const provider = await getPaypalGatewayProvider(token);

        if (!provider) {
          setProviderExists(false);
          setForm(initialForm);
          return;
        }

        setProviderExists(true);
        setForm({
          displayName: provider.displayName || 'PayPal',
          description: provider.description || 'Pago con PayPal',
          environment: provider.environment || 'sandbox',
          isActive: provider.isActive !== false,
          webhookPath: provider.webhookPath || '/webhooks/paypal',
          clientId: provider.settings?.clientId || '',
          clientSecret: provider.settings?.clientSecret || '',
          webhookId: provider.settings?.webhookId || '',
        });
      } catch (loadError) {
        setError(loadError.message || 'No fue posible cargar la configuracion de PayPal.');
      } finally {
        setLoading(false);
      }
    };

    loadProvider();
  }, [token]);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    const payload = {
      displayName: form.displayName.trim(),
      description: form.description.trim(),
      environment: form.environment,
      isActive: form.isActive,
      webhookPath: form.webhookPath.trim() || '/webhooks/paypal',
      settings: {
        clientId: form.clientId.trim(),
        clientSecret: form.clientSecret.trim(),
        webhookId: form.webhookId.trim(),
      },
    };

    try {
      if (providerExists) {
        await updatePaypalGatewayProvider(payload, token);
        setSuccess('Configuracion de PayPal actualizada.');
      } else {
        await createPaypalGatewayProvider(payload, token);
        setProviderExists(true);
        setSuccess('Proveedor PayPal creado y configurado.');
      }
    } catch (saveError) {
      setError(saveError.message || 'No fue posible guardar la configuracion de PayPal.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-1">Pasarela PayPal</h2>
          <p className="text-muted mb-0">Administra credenciales y entorno de PayPal desde el panel.</p>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-5">Cargando configuracion...</div>
      ) : (
        <div className="card shadow-sm">
          <div className="card-body">
            {error && <div className="alert alert-danger">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}

            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label fw-bold">Nombre visible</label>
                  <input className="form-control" name="displayName" value={form.displayName} onChange={handleChange} required />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-bold">Entorno</label>
                  <select className="form-select" name="environment" value={form.environment} onChange={handleChange}>
                    <option value="sandbox">Sandbox</option>
                    <option value="production">Produccion</option>
                  </select>
                </div>
                <div className="col-12">
                  <label className="form-label fw-bold">Descripcion</label>
                  <input className="form-control" name="description" value={form.description} onChange={handleChange} />
                </div>
                <div className="col-md-8">
                  <label className="form-label fw-bold">Webhook path</label>
                  <input className="form-control" name="webhookPath" value={form.webhookPath} onChange={handleChange} />
                </div>
                <div className="col-md-4 d-flex align-items-end">
                  <div className="form-check form-switch">
                    <input className="form-check-input" type="checkbox" id="paypalIsActive" name="isActive" checked={form.isActive} onChange={handleChange} />
                    <label className="form-check-label" htmlFor="paypalIsActive">Proveedor activo</label>
                  </div>
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-bold">Client ID</label>
                  <input className="form-control" name="clientId" value={form.clientId} onChange={handleChange} required />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-bold">Client Secret</label>
                  <input className="form-control" name="clientSecret" value={form.clientSecret} onChange={handleChange} required />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-bold">Webhook ID</label>
                  <input className="form-control" name="webhookId" value={form.webhookId} onChange={handleChange} />
                </div>
              </div>

              <div className="mt-4 d-flex gap-2">
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Guardando...' : providerExists ? 'Actualizar PayPal' : 'Crear PayPal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaypalGatewayAdmin;
