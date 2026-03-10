import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getCurrentUserProfile, updateCurrentUserProfile } from '../../services/apiFunctions';

const buildProfileForm = (user) => ({
  name: user?.people?.name || '',
  firstLastName: user?.people?.firstLastName || '',
  secondLastName: user?.people?.secondLastName || '',
  email: user?.people?.email || user?.email || user?.username || '',
  phone: user?.people?.phone || '',
  birthday: user?.people?.birthday ? String(user.people.birthday).slice(0, 10) : '',
});

const Profile = () => {
  const dispatch = useDispatch();
  const { token, user: storedUser } = useSelector((state) => state.user);
  const [formData, setFormData] = useState(buildProfileForm(storedUser));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const loadProfile = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const profile = await getCurrentUserProfile(token);
        setFormData(buildProfileForm(profile));
        localStorage.setItem('user', JSON.stringify(profile));
        dispatch({ type: 'LOGIN_USER', payload: { user: profile, token } });
      } catch (loadError) {
        setError(loadError.message || 'No fue posible cargar el perfil.');
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [dispatch, token]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const updatedUser = await updateCurrentUserProfile(formData, token);
      setFormData(buildProfileForm(updatedUser));
      localStorage.setItem('user', JSON.stringify(updatedUser));
      dispatch({ type: 'LOGIN_USER', payload: { user: updatedUser, token } });
      setSuccess('Perfil actualizado correctamente.');
    } catch (saveError) {
      setError(saveError.message || 'No fue posible guardar los cambios.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-center py-5">Cargando perfil...</div>;
  }

  return (
    <div className="row">
      <div className="col-lg-9">
        <div className="card shadow-sm">
          <div className="card-header bg-primary text-white">
            <h4 className="mb-0">Informacion personal</h4>
          </div>
          <div className="card-body">
            {error && <div className="alert alert-danger">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}

            <form onSubmit={handleSubmit}>
              <div className="row">
                <div className="col-md-4 mb-3">
                  <label htmlFor="name" className="form-label fw-bold">Nombre</label>
                  <input
                    type="text"
                    className="form-control"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="col-md-4 mb-3">
                  <label htmlFor="firstLastName" className="form-label fw-bold">Apellido paterno</label>
                  <input
                    type="text"
                    className="form-control"
                    id="firstLastName"
                    name="firstLastName"
                    value={formData.firstLastName}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="col-md-4 mb-3">
                  <label htmlFor="secondLastName" className="form-label fw-bold">Apellido materno</label>
                  <input
                    type="text"
                    className="form-control"
                    id="secondLastName"
                    name="secondLastName"
                    value={formData.secondLastName}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="row">
                <div className="col-md-5 mb-3">
                  <label htmlFor="email" className="form-label fw-bold">Correo electronico</label>
                  <input
                    type="email"
                    className="form-control"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="col-md-4 mb-3">
                  <label htmlFor="phone" className="form-label fw-bold">Telefono</label>
                  <input
                    type="text"
                    className="form-control"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-md-3 mb-3">
                  <label htmlFor="birthday" className="form-label fw-bold">Fecha de nacimiento</label>
                  <input
                    type="date"
                    className="form-control"
                    id="birthday"
                    name="birthday"
                    value={formData.birthday}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-success" disabled={saving}>
                {saving ? 'Guardando...' : 'Guardar cambios'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
