import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import {
  createMyAddress,
  deleteMyAddress,
  getMyAddresses,
  updateMyAddress,
  validatePostalCode,
} from '../../services/apiFunctions';

const emptyAddress = {
  alias: '',
  recipientName: '',
  contactPhone: '',
  postalCode: '',
  country: 'Mexico',
  state: '',
  municipality: '',
  city: '',
  neighborhood: '',
  street: '',
  exteriorNumber: '',
  interiorNumber: '',
  betweenStreets: '',
  reference: '',
  deliveryInstructions: '',
  addressType: 'home',
  isDefault: false,
};

const Addresses = () => {
  const { token } = useSelector((state) => state.user);
  const [addresses, setAddresses] = useState([]);
  const [formData, setFormData] = useState(emptyAddress);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [postalCodeStatus, setPostalCodeStatus] = useState({ valid: false, message: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const loadAddresses = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const response = await getMyAddresses(token);
        setAddresses(response || []);
      } catch (loadError) {
        setError(loadError.message || 'No fue posible cargar las direcciones.');
      } finally {
        setLoading(false);
      }
    };

    loadAddresses();
  }, [token]);

  const resetForm = () => {
    setFormData(emptyAddress);
    setEditingId(null);
    setPostalCodeStatus({ valid: false, message: '' });
  };

  const reloadAddresses = async () => {
    const response = await getMyAddresses(token);
    setAddresses(response || []);
  };

  const handleChange = async (event) => {
    const { name, value, type, checked } = event.target;
    const nextValue = type === 'checkbox' ? checked : value;

    setFormData((current) => ({
      ...current,
      [name]: nextValue,
    }));

    if (name === 'postalCode') {
      setPostalCodeStatus({ valid: false, message: '' });
      if (String(nextValue).length === 5) {
        try {
          const validation = await validatePostalCode(String(nextValue));
          setPostalCodeStatus(validation);
        } catch (validationError) {
          setPostalCodeStatus({
            valid: false,
            message: validationError.message || 'No fue posible validar el codigo postal.',
          });
        }
      }
    }
  };

  const handleEdit = (address) => {
    setEditingId(address.id);
    setFormData({
      alias: address.alias || '',
      recipientName: address.recipientName || '',
      contactPhone: address.contactPhone || '',
      postalCode: address.postalCode || '',
      country: address.country || 'Mexico',
      state: address.state || '',
      municipality: address.municipality || '',
      city: address.city || '',
      neighborhood: address.neighborhood || '',
      street: address.street || '',
      exteriorNumber: address.exteriorNumber || '',
      interiorNumber: address.interiorNumber || '',
      betweenStreets: address.betweenStreets || '',
      reference: address.reference || '',
      deliveryInstructions: address.deliveryInstructions || '',
      addressType: address.addressType || 'home',
      isDefault: !!address.isDefault,
    });
    setPostalCodeStatus({ valid: true, message: 'Codigo postal valido.' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Se eliminara esta direccion. Desea continuar?')) {
      return;
    }

    try {
      await deleteMyAddress(id, token);
      await reloadAddresses();
      setSuccess('Direccion eliminada correctamente.');
      if (editingId === id) {
        resetForm();
      }
    } catch (deleteError) {
      setError(deleteError.message || 'No fue posible eliminar la direccion.');
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const validation = await validatePostalCode(formData.postalCode);
      setPostalCodeStatus(validation);
      if (!validation.valid) {
        throw new Error(validation.message);
      }

      if (editingId) {
        await updateMyAddress(editingId, formData, token);
        setSuccess('Direccion actualizada correctamente.');
      } else {
        await createMyAddress(formData, token);
        setSuccess('Direccion creada correctamente.');
      }
      await reloadAddresses();
      resetForm();
    } catch (saveError) {
      setError(saveError.message || 'No fue posible guardar la direccion.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-center py-5">Cargando direcciones...</div>;
  }

  return (
    <div className="row g-4">
      <div className="col-xl-7">
        <div className="card shadow-sm h-100">
          <div className="card-header bg-primary text-white">
            <h4 className="mb-0">Mis direcciones</h4>
          </div>
          <div className="card-body">
            {addresses.length === 0 && (
              <p className="text-muted mb-0">Aun no tienes direcciones registradas.</p>
            )}

            <div className="row">
              {addresses.map((address) => (
                <div className="col-md-6 mb-3" key={address.id}>
                  <div className={`card h-100 border ${address.isDefault ? 'border-success' : 'border-light'}`}>
                    <div className="card-body">
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <div>
                          <h5 className="card-title mb-1">{address.alias || 'Direccion guardada'}</h5>
                          <span className={`badge ${address.isDefault ? 'bg-success' : 'bg-secondary'}`}>
                            {address.isDefault ? 'Predeterminada' : 'Secundaria'}
                          </span>
                        </div>
                        <span className="badge bg-light text-dark text-uppercase">{address.addressType}</span>
                      </div>
                      <p className="mb-1"><strong>Recibe:</strong> {address.recipientName}</p>
                      <p className="mb-1"><strong>Telefono:</strong> {address.contactPhone}</p>
                      <p className="mb-1">
                        {address.street} {address.exteriorNumber}
                        {address.interiorNumber ? ` Int. ${address.interiorNumber}` : ''}
                      </p>
                      <p className="mb-1">{address.neighborhood}, {address.city}</p>
                      <p className="mb-1">{address.municipality}, {address.state}, CP {address.postalCode}</p>
                      {address.reference && <p className="mb-2"><strong>Referencia:</strong> {address.reference}</p>}
                      <div className="d-flex gap-2">
                        <button type="button" className="btn btn-outline-primary btn-sm" onClick={() => handleEdit(address)}>
                          Editar
                        </button>
                        <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => handleDelete(address.id)}>
                          Eliminar
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="col-xl-5">
        <div className="card shadow-sm">
          <div className={`card-header text-white ${editingId ? 'bg-warning' : 'bg-success'}`}>
            <h4 className="mb-0">{editingId ? 'Editar direccion' : 'Agregar direccion'}</h4>
          </div>
          <div className="card-body">
            {error && <div className="alert alert-danger">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}

            <form onSubmit={handleSubmit}>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label htmlFor="alias" className="form-label fw-bold">Alias</label>
                  <input type="text" className="form-control" id="alias" name="alias" value={formData.alias} onChange={handleChange} placeholder="Casa, Oficina, Bodega" />
                </div>
                <div className="col-md-6 mb-3">
                  <label htmlFor="addressType" className="form-label fw-bold">Tipo</label>
                  <select className="form-select" id="addressType" name="addressType" value={formData.addressType} onChange={handleChange}>
                    <option value="home">Casa</option>
                    <option value="work">Trabajo</option>
                    <option value="other">Otra</option>
                  </select>
                </div>
              </div>

              <div className="row">
                <div className="col-md-8 mb-3">
                  <label htmlFor="recipientName" className="form-label fw-bold">Nombre de quien recibe</label>
                  <input type="text" className="form-control" id="recipientName" name="recipientName" value={formData.recipientName} onChange={handleChange} required />
                </div>
                <div className="col-md-4 mb-3">
                  <label htmlFor="contactPhone" className="form-label fw-bold">Telefono</label>
                  <input type="text" className="form-control" id="contactPhone" name="contactPhone" value={formData.contactPhone} onChange={handleChange} required />
                </div>
              </div>

              <div className="row">
                <div className="col-md-4 mb-3">
                  <label htmlFor="postalCode" className="form-label fw-bold">Codigo postal</label>
                  <input type="text" className="form-control" id="postalCode" name="postalCode" value={formData.postalCode} onChange={handleChange} maxLength="5" required />
                  {postalCodeStatus.message && (
                    <small className={postalCodeStatus.valid ? 'text-success' : 'text-danger'}>
                      {postalCodeStatus.message}
                    </small>
                  )}
                </div>
                <div className="col-md-8 mb-3">
                  <label htmlFor="country" className="form-label fw-bold">Pais</label>
                  <input type="text" className="form-control" id="country" name="country" value={formData.country} onChange={handleChange} required />
                </div>
              </div>

              <div className="row">
                <div className="col-md-6 mb-3">
                  <label htmlFor="state" className="form-label fw-bold">Estado</label>
                  <input type="text" className="form-control" id="state" name="state" value={formData.state} onChange={handleChange} required />
                </div>
                <div className="col-md-6 mb-3">
                  <label htmlFor="municipality" className="form-label fw-bold">Municipio o alcaldia</label>
                  <input type="text" className="form-control" id="municipality" name="municipality" value={formData.municipality} onChange={handleChange} required />
                </div>
              </div>

              <div className="row">
                <div className="col-md-6 mb-3">
                  <label htmlFor="city" className="form-label fw-bold">Ciudad</label>
                  <input type="text" className="form-control" id="city" name="city" value={formData.city} onChange={handleChange} required />
                </div>
                <div className="col-md-6 mb-3">
                  <label htmlFor="neighborhood" className="form-label fw-bold">Colonia</label>
                  <input type="text" className="form-control" id="neighborhood" name="neighborhood" value={formData.neighborhood} onChange={handleChange} required />
                </div>
              </div>

              <div className="row">
                <div className="col-md-6 mb-3">
                  <label htmlFor="street" className="form-label fw-bold">Calle</label>
                  <input type="text" className="form-control" id="street" name="street" value={formData.street} onChange={handleChange} required />
                </div>
                <div className="col-md-3 mb-3">
                  <label htmlFor="exteriorNumber" className="form-label fw-bold">No. exterior</label>
                  <input type="text" className="form-control" id="exteriorNumber" name="exteriorNumber" value={formData.exteriorNumber} onChange={handleChange} required />
                </div>
                <div className="col-md-3 mb-3">
                  <label htmlFor="interiorNumber" className="form-label fw-bold">No. interior</label>
                  <input type="text" className="form-control" id="interiorNumber" name="interiorNumber" value={formData.interiorNumber} onChange={handleChange} />
                </div>
              </div>

              <div className="mb-3">
                <label htmlFor="betweenStreets" className="form-label fw-bold">Entre calles</label>
                <input type="text" className="form-control" id="betweenStreets" name="betweenStreets" value={formData.betweenStreets} onChange={handleChange} />
              </div>

              <div className="mb-3">
                <label htmlFor="reference" className="form-label fw-bold">Referencia</label>
                <textarea className="form-control" id="reference" name="reference" value={formData.reference} onChange={handleChange} rows="2" placeholder="Fachada, color, punto de referencia o acceso" />
              </div>

              <div className="mb-3">
                <label htmlFor="deliveryInstructions" className="form-label fw-bold">Instrucciones de entrega</label>
                <textarea className="form-control" id="deliveryInstructions" name="deliveryInstructions" value={formData.deliveryInstructions} onChange={handleChange} rows="2" />
              </div>

              <div className="form-check mb-3">
                <input className="form-check-input" type="checkbox" id="isDefault" name="isDefault" checked={formData.isDefault} onChange={handleChange} />
                <label className="form-check-label" htmlFor="isDefault">
                  Usar como direccion predeterminada
                </label>
              </div>

              <div className="d-flex gap-2">
                <button type="submit" className="btn btn-success" disabled={saving}>
                  {saving ? 'Guardando...' : editingId ? 'Actualizar direccion' : 'Agregar direccion'}
                </button>
                {editingId && (
                  <button type="button" className="btn btn-outline-secondary" onClick={resetForm}>
                    Cancelar
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Addresses;
