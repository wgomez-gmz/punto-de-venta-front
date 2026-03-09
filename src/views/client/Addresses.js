import React, { useState, useEffect } from 'react';

const Addresses = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  // Mock addresses data
  const [addresses, setAddresses] = useState([
    {
      id: 1,
      address: 'Calle 123 #45',
      postalCode: '12345',
      municipality: 'Ciudad de México',
      locality: 'Centro',
      colony: 'Centro Histórico',
      interiorNumber: 'Dept 2A',
      deliveryInstructions: 'Tocar timbre',
      type: 'residential',
      contactName: 'Juan Pérez',
      contactPhone: '5551234567'
    },
  ]);

  const [newAddress, setNewAddress] = useState({
    address: '',
    postalCode: '',
    municipality: '',
    locality: '',
    colony: '',
    interiorNumber: '',
    deliveryInstructions: '',
    type: 'residential',
    contactName: '',
    contactPhone: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setNewAddress({ ...newAddress, [name]: value });

    // Simulate auto-fill on postal code change
    if (name === 'postalCode' && value.length === 5) {
      // Mock data based on postal code
      if (value === '12345') {
        setNewAddress(prev => ({
          ...prev,
          municipality: 'Ciudad de México',
          locality: 'Centro',
          colony: 'Centro Histórico'
        }));
      } else {
        setNewAddress(prev => ({
          ...prev,
          municipality: '',
          locality: '',
          colony: ''
        }));
      }
    }
  };

  const handleAdd = (e) => {
    e.preventDefault();
    setAddresses([...addresses, { ...newAddress, id: addresses.length + 1 }]);
    setNewAddress({
      address: '',
      postalCode: '',
      municipality: '',
      locality: '',
      colony: '',
      interiorNumber: '',
      deliveryInstructions: '',
      type: 'residential',
      contactName: '',
      contactPhone: ''
    });
  };

  return (
    <div className="row">
      <div className="col-md-8">
        <div className="card shadow-sm mb-4">
          <div className="card-header bg-primary text-white">
            <h4 className="mb-0">Mis Direcciones</h4>
          </div>
          <div className="card-body">
            {addresses.length > 0 ? (
              <div className="row">
                {addresses.map(addr => (
                  <div key={addr.id} className="col-md-6 mb-3">
                    <div className="card h-100">
                      <div className="card-body">
                        <h5 className="card-title">
                          {addr.type === 'residential' ? '🏠' : '🏢'} Dirección {addr.id}
                        </h5>
                        <p className="card-text mb-1">
                          <strong>{addr.address}</strong>
                          {addr.interiorNumber && `, ${addr.interiorNumber}`}
                        </p>
                        <p className="card-text mb-1">
                          {addr.colony}, {addr.locality}, {addr.municipality} - CP {addr.postalCode}
                        </p>
                        <p className="card-text mb-1">
                          <strong>Contacto:</strong> {addr.contactName} - {addr.contactPhone}
                        </p>
                        {addr.deliveryInstructions && (
                          <p className="card-text mb-1">
                            <strong>Indicaciones:</strong> {addr.deliveryInstructions}
                          </p>
                        )}
                        <button className="btn btn-outline-primary btn-sm">Editar</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted">No tienes direcciones registradas.</p>
            )}
          </div>
        </div>

        <div className="card shadow-sm">
          <div className="card-header bg-success text-white">
            <h4 className="mb-0">Agregar Nueva Dirección</h4>
          </div>
          <div className="card-body">
            <form onSubmit={handleAdd}>
              <div className="row">
                <div className="col-md-8 mb-3">
                  <label htmlFor="address" className="form-label fw-bold">Dirección o Lugar de Entrega</label>
                  <input
                    type="text"
                    className="form-control"
                    id="address"
                    name="address"
                    value={newAddress.address}
                    onChange={handleChange}
                    placeholder="Calle, número exterior"
                    required
                  />
                </div>
                <div className="col-md-4 mb-3">
                  <label htmlFor="postalCode" className="form-label fw-bold">Código Postal</label>
                  <input
                    type="text"
                    className="form-control"
                    id="postalCode"
                    name="postalCode"
                    value={newAddress.postalCode}
                    onChange={handleChange}
                    maxLength="5"
                    required
                  />
                </div>
              </div>
              <div className="row">
                <div className="col-md-4 mb-3">
                  <label htmlFor="municipality" className="form-label fw-bold">Municipio</label>
                  <input
                    type="text"
                    className="form-control"
                    id="municipality"
                    name="municipality"
                    value={newAddress.municipality}
                    onChange={handleChange}
                    readOnly
                  />
                </div>
                <div className="col-md-4 mb-3">
                  <label htmlFor="locality" className="form-label fw-bold">Localidad</label>
                  <input
                    type="text"
                    className="form-control"
                    id="locality"
                    name="locality"
                    value={newAddress.locality}
                    onChange={handleChange}
                    readOnly
                  />
                </div>
                <div className="col-md-4 mb-3">
                  <label htmlFor="colony" className="form-label fw-bold">Colonia</label>
                  <input
                    type="text"
                    className="form-control"
                    id="colony"
                    name="colony"
                    value={newAddress.colony}
                    onChange={handleChange}
                    readOnly
                  />
                </div>
              </div>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label htmlFor="interiorNumber" className="form-label fw-bold">Número Interior / Departamento</label>
                  <input
                    type="text"
                    className="form-control"
                    id="interiorNumber"
                    name="interiorNumber"
                    value={newAddress.interiorNumber}
                    onChange={handleChange}
                    placeholder="Opcional"
                  />
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label fw-bold">Tipo de Dirección</label>
                  <div className="d-flex">
                    <div className="form-check me-3">
                      <input
                        className="form-check-input"
                        type="radio"
                        name="type"
                        id="residential"
                        value="residential"
                        checked={newAddress.type === 'residential'}
                        onChange={handleChange}
                      />
                      <label className="form-check-label" htmlFor="residential">
                        🏠 Residencial
                      </label>
                    </div>
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="radio"
                        name="type"
                        id="work"
                        value="work"
                        checked={newAddress.type === 'work'}
                        onChange={handleChange}
                      />
                      <label className="form-check-label" htmlFor="work">
                        🏢 Laboral
                      </label>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mb-3">
                <label htmlFor="deliveryInstructions" className="form-label fw-bold">Indicaciones para la Entrega</label>
                <textarea
                  className="form-control"
                  id="deliveryInstructions"
                  name="deliveryInstructions"
                  value={newAddress.deliveryInstructions}
                  onChange={handleChange}
                  rows="3"
                  placeholder="Ej: Tocar timbre, dejar con el portero, etc."
                />
              </div>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label htmlFor="contactName" className="form-label fw-bold">Nombre y Apellido de Contacto</label>
                  <input
                    type="text"
                    className="form-control"
                    id="contactName"
                    name="contactName"
                    value={newAddress.contactName}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="col-md-6 mb-3">
                  <label htmlFor="contactPhone" className="form-label fw-bold">Teléfono de Contacto</label>
                  <input
                    type="tel"
                    className="form-control"
                    id="contactPhone"
                    name="contactPhone"
                    value={newAddress.contactPhone}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-success">Agregar Dirección</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Addresses;