import React, { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { createCoupon, getCoupons, updateCoupon } from '../../services/apiFunctions';

const initialForm = {
  code: '',
  name: '',
  description: '',
  discountType: 'percent',
  discountValue: '',
  minimumOrderAmount: '',
  maxDiscountAmount: '',
  startDate: '',
  endDate: '',
  usageLimit: '',
  perUserLimit: '1',
  isActive: true,
};

const CouponAdmin = () => {
  const { token } = useSelector((state) => state.user);
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingCouponId, setEditingCouponId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');

  const loadCoupons = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError('');
      const response = await getCoupons(token);
      setCoupons(response || []);
    } catch (loadError) {
      setError(loadError.message || 'No fue posible cargar los cupones.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadCoupons();
  }, [loadCoupons]);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingCouponId(null);
  };

  const handleEdit = (coupon) => {
    setEditingCouponId(coupon.id);
    setForm({
      code: coupon.code || '',
      name: coupon.name || '',
      description: coupon.description || '',
      discountType: coupon.discountType || 'percent',
      discountValue: coupon.discountValue ?? '',
      minimumOrderAmount: coupon.minimumOrderAmount ?? '',
      maxDiscountAmount: coupon.maxDiscountAmount ?? '',
      startDate: coupon.startDate ? String(coupon.startDate).slice(0, 10) : '',
      endDate: coupon.endDate ? String(coupon.endDate).slice(0, 10) : '',
      usageLimit: coupon.usageLimit ?? '',
      perUserLimit: coupon.perUserLimit ?? '1',
      isActive: coupon.isActive !== false,
    });
  };

  const parseOptionalNumber = (value) => {
    if (value === '' || value === null || value === undefined) {
      return undefined;
    }
    return Number(value);
  };

  const buildPayload = () => ({
    code: form.code.trim().toUpperCase(),
    name: form.name.trim(),
    description: form.description.trim() || undefined,
    discountType: form.discountType,
    discountValue: Number(form.discountValue),
    minimumOrderAmount: parseOptionalNumber(form.minimumOrderAmount) ?? 0,
    maxDiscountAmount: parseOptionalNumber(form.maxDiscountAmount),
    startDate: form.startDate || undefined,
    endDate: form.endDate || undefined,
    usageLimit: parseOptionalNumber(form.usageLimit),
    perUserLimit: parseOptionalNumber(form.perUserLimit) ?? 1,
    isActive: form.isActive,
  });

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError('');
      const payload = buildPayload();

      if (editingCouponId) {
        await updateCoupon(editingCouponId, payload, token);
      } else {
        await createCoupon(payload, token);
      }

      resetForm();
      await loadCoupons();
    } catch (saveError) {
      setError(saveError.message || 'No fue posible guardar el cupon.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-1">Cupones</h2>
          <p className="text-muted mb-0">Administra promociones con vigencia, limites de uso y descuentos fijos o porcentuales.</p>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h5 className="mb-3">{editingCouponId ? 'Editar cupon' : 'Nuevo cupon'}</h5>
          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-md-3">
                <label className="form-label fw-bold">Codigo</label>
                <input className="form-control" name="code" value={form.code} onChange={handleChange} required />
              </div>
              <div className="col-md-5">
                <label className="form-label fw-bold">Nombre</label>
                <input className="form-control" name="name" value={form.name} onChange={handleChange} required />
              </div>
              <div className="col-md-4">
                <label className="form-label fw-bold">Tipo de descuento</label>
                <select className="form-select" name="discountType" value={form.discountType} onChange={handleChange}>
                  <option value="percent">Porcentaje</option>
                  <option value="fixed">Monto fijo</option>
                </select>
              </div>
              <div className="col-md-12">
                <label className="form-label fw-bold">Descripcion</label>
                <textarea className="form-control" name="description" rows="2" value={form.description} onChange={handleChange} />
              </div>
              <div className="col-md-2">
                <label className="form-label fw-bold">Valor</label>
                <input className="form-control" type="number" min="0" step="0.01" name="discountValue" value={form.discountValue} onChange={handleChange} required />
              </div>
              <div className="col-md-2">
                <label className="form-label fw-bold">Minimo</label>
                <input className="form-control" type="number" min="0" step="0.01" name="minimumOrderAmount" value={form.minimumOrderAmount} onChange={handleChange} />
              </div>
              <div className="col-md-2">
                <label className="form-label fw-bold">Tope desc.</label>
                <input className="form-control" type="number" min="0" step="0.01" name="maxDiscountAmount" value={form.maxDiscountAmount} onChange={handleChange} />
              </div>
              <div className="col-md-2">
                <label className="form-label fw-bold">Uso total</label>
                <input className="form-control" type="number" min="1" name="usageLimit" value={form.usageLimit} onChange={handleChange} />
              </div>
              <div className="col-md-2">
                <label className="form-label fw-bold">Uso por cliente</label>
                <input className="form-control" type="number" min="1" name="perUserLimit" value={form.perUserLimit} onChange={handleChange} />
              </div>
              <div className="col-md-2 d-flex align-items-end">
                <div className="form-check form-switch">
                  <input className="form-check-input" type="checkbox" role="switch" id="couponActive" name="isActive" checked={form.isActive} onChange={handleChange} />
                  <label className="form-check-label" htmlFor="couponActive">Activo</label>
                </div>
              </div>
              <div className="col-md-3">
                <label className="form-label fw-bold">Vigencia inicial</label>
                <input className="form-control" type="date" name="startDate" value={form.startDate} onChange={handleChange} />
              </div>
              <div className="col-md-3">
                <label className="form-label fw-bold">Vigencia final</label>
                <input className="form-control" type="date" name="endDate" value={form.endDate} onChange={handleChange} />
              </div>
            </div>

            <div className="d-flex gap-2 mt-4">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Guardando...' : editingCouponId ? 'Actualizar cupon' : 'Crear cupon'}
              </button>
              {editingCouponId && (
                <button type="button" className="btn btn-outline-secondary" onClick={resetForm}>
                  Cancelar edicion
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          {loading ? (
            <div className="text-center py-4">Cargando cupones...</div>
          ) : (
            <div className="table-responsive">
              <table className="table table-striped align-middle">
                <thead>
                  <tr>
                    <th>Codigo</th>
                    <th>Nombre</th>
                    <th>Descuento</th>
                    <th>Vigencia</th>
                    <th>Uso</th>
                    <th>Estatus</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {coupons.length === 0 && (
                    <tr>
                      <td colSpan="7" className="text-center text-muted py-4">No hay cupones registrados.</td>
                    </tr>
                  )}
                  {coupons.map((coupon) => (
                    <tr key={coupon.id}>
                      <td className="fw-bold">{coupon.code}</td>
                      <td>
                        <div>{coupon.name}</div>
                        {coupon.description && <small className="text-muted">{coupon.description}</small>}
                      </td>
                      <td>
                        {coupon.discountType === 'percent' ? `${coupon.discountValue}%` : `$${coupon.discountValue}`}
                      </td>
                      <td>
                        <div>{coupon.startDate ? String(coupon.startDate).slice(0, 10) : 'Sin inicio'}</div>
                        <div>{coupon.endDate ? String(coupon.endDate).slice(0, 10) : 'Sin fin'}</div>
                      </td>
                      <td>{coupon.usageCount || 0}/{coupon.usageLimit || 'Ilimitado'}</td>
                      <td>
                        <span className={`badge ${coupon.isActive ? 'bg-success' : 'bg-secondary'}`}>
                          {coupon.isActive ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td>
                        <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => handleEdit(coupon)}>
                          Editar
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

export default CouponAdmin;
