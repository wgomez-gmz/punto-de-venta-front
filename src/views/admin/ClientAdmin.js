import React, { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { getCustomerUsers, updateUserStatus } from '../../services/apiFunctions';

const ClientAdmin = () => {
  const { token } = useSelector((state) => state.user);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [error, setError] = useState('');

  const loadClients = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError('');
      const response = await getCustomerUsers(token, {
        ...(search ? { search } : {}),
        ...(statusFilter !== '' ? { status: statusFilter } : {}),
      });
      setClients(response.data || []);
    } catch (loadError) {
      setError(loadError.message || 'No fue posible cargar los clientes.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, token]);

  useEffect(() => {
    loadClients();
  }, [loadClients]);

  const handleStatusChange = async (client) => {
    const nextStatus = client.status === 1 ? 0 : 1;
    const message = nextStatus === 0
      ? 'Se bloqueara el acceso del cliente. Desea continuar?'
      : 'Se habilitara nuevamente el acceso del cliente. Desea continuar?';

    if (!window.confirm(message)) {
      return;
    }

    try {
      await updateUserStatus(client.id, nextStatus, token);
      await loadClients();
    } catch (statusError) {
      setError(statusError.message || 'No fue posible actualizar el estatus del cliente.');
    }
  };

  const getFullName = (client) => {
    const people = client.people || {};
    return [people.name, people.firstLastName, people.secondLastName].filter(Boolean).join(' ') || client.username;
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-1">Clientes registrados</h2>
          <p className="text-muted mb-0">Usuarios con cuenta cliente que pueden ser bloqueados por uso indebido.</p>
        </div>
      </div>

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-8">
              <label className="form-label fw-bold">Buscar</label>
              <input
                type="text"
                className="form-control"
                placeholder="Nombre, correo o telefono"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label fw-bold">Estatus</label>
              <select
                className="form-select"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
              >
                <option value="">Todos</option>
                <option value="1">Activos</option>
                <option value="0">Bloqueados</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card shadow-sm">
        <div className="card-body">
          {loading ? (
            <div className="text-center py-4">Cargando clientes...</div>
          ) : (
            <div className="table-responsive">
              <table className="table table-striped align-middle">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Cliente</th>
                    <th>Correo</th>
                    <th>Telefono</th>
                    <th>Direcciones</th>
                    <th>Estatus</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {clients.length === 0 && (
                    <tr>
                      <td colSpan="7" className="text-center text-muted py-4">
                        No se encontraron clientes registrados.
                      </td>
                    </tr>
                  )}
                  {clients.map((client) => (
                    <tr key={client.id}>
                      <td>{client.id}</td>
                      <td>{getFullName(client)}</td>
                      <td>{client.people?.email || client.email || client.username}</td>
                      <td>{client.people?.phone || 'Sin telefono'}</td>
                      <td>{client.addresses?.length || 0}</td>
                      <td>
                        <span className={`badge ${client.status === 1 ? 'bg-success' : 'bg-danger'}`}>
                          {client.status === 1 ? 'Activo' : 'Bloqueado'}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className={`btn btn-sm ${client.status === 1 ? 'btn-outline-danger' : 'btn-outline-success'}`}
                          onClick={() => handleStatusChange(client)}
                        >
                          {client.status === 1 ? 'Bloquear' : 'Desbloquear'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ClientAdmin;
