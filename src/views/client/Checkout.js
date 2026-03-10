import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Checkbox,
  Divider,
  FormControl,
  FormControlLabel,
  FormGroup,
  InputLabel,
  MenuItem,
  Paper,
  Radio,
  RadioGroup,
  Select,
  TextField,
  Typography,
  FormControlLabel as MuiFormControlLabel,
} from '@mui/material';
import { fetchForm } from '../../actions/formActions';
import { fetchClientCart } from '../../actions/cartActions';
import { fetchPaymentMethods } from '../../actions/paymentActions';
import api from '../../services/api';
import { validateCoupon } from '../../services/apiFunctions';
import { API_BASE_URL } from '../../constants';

const Checkout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { form } = useSelector((state) => state.forms);
  const { items } = useSelector((state) => state.cart);
  const { paymentMethods } = useSelector((state) => state.payments);
  const { token } = useSelector((state) => state.user);
  const [formData, setFormData] = useState({});
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [couponValidation, setCouponValidation] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (token) {
      dispatch(fetchForm('checkout_contact_form', token));
      dispatch(fetchClientCart(token));
      dispatch(fetchPaymentMethods(token));
    }
  }, [dispatch, token]);

  const handleInputChange = (fieldName, value) => {
    setFormData((previous) => ({
      ...previous,
      [fieldName]: value,
    }));
  };

  const calculateSubtotal = () => {
    if (!items) return 0;
    return items
      .filter((item) => item.enable)
      .reduce((total, item) => {
        const price = item.discountEnable && item.discountedPrice ? item.discountedPrice : item.price;
        return total + (price * item.quantity);
      }, 0);
  };

  const calculateTotal = () => couponValidation?.total ?? calculateSubtotal();

  const formatPrice = (price) => new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(price);

  const handleValidateCoupon = async () => {
    if (!couponCode.trim()) {
      setCouponError('Ingresa un codigo de cupon.');
      setCouponValidation(null);
      return;
    }

    try {
      setValidatingCoupon(true);
      setCouponError('');
      const validation = await validateCoupon({
        code: couponCode.trim(),
        subtotal: calculateSubtotal(),
      }, token);
      setCouponValidation(validation);
    } catch (error) {
      setCouponValidation(null);
      setCouponError(error.message || 'No fue posible validar el cupon.');
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      const responses = form?.campoFormularios?.map((field) => {
        let respuesta = formData[`${field.etiqueta}:${field.id}`] || field.value || '';

        if (field.tipo === 'select' && respuesta) {
          const selectedOption = field.opcionCampos?.find((option) => option.valor === respuesta);
          respuesta = selectedOption || respuesta;
        }

        return {
          pregunta: field,
          respuesta,
          formularioId: form.id,
        };
      }) || [];

      const selectedPaymentMethodObj = paymentMethods?.find((method) => method.id.toString() === selectedPaymentMethod);
      const orderData = {
        formResponses: responses,
        cartItems: items?.filter((item) => item.enable) || [],
        total: calculateTotal(),
        paymentMethod: selectedPaymentMethodObj,
        couponCode: couponValidation?.coupon?.code || undefined,
      };

      const result = await api.post('/purchase-orders', orderData, token);

      navigate('/client/purchase-summary', {
        state: {
          orderData: result,
          cartItems: items?.filter((item) => item.enable) || [],
          total: calculateTotal(),
          paymentMethod: selectedPaymentMethodObj,
          coupon: couponValidation,
        },
      });
    } catch (error) {
      console.error('Error creating order:', error);
    }
  };

  const renderField = (field) => {
    if (!field.visible) return null;

    switch (field.tipo) {
      case 'text':
        return (
          <TextField
            key={field.id}
            fullWidth
            name={`${field.etiqueta}:${field.id}`}
            label={field.etiqueta}
            placeholder={field.placeholder}
            required={field.requerido}
            value={formData[`${field.etiqueta}:${field.id}`] || field.value || ''}
            onChange={(event) => handleInputChange(`${field.etiqueta}:${field.id}`, event.target.value)}
            sx={{ mb: 2 }}
          />
        );
      case 'email':
        return (
          <TextField
            key={field.id}
            fullWidth
            label={field.etiqueta}
            placeholder={field.placeholder}
            required={field.requerido}
            type="email"
            name={`${field.etiqueta}:${field.id}`}
            value={formData[`${field.etiqueta}:${field.id}`] || field.value || ''}
            onChange={(event) => handleInputChange(`${field.etiqueta}:${field.id}`, event.target.value)}
            sx={{ mb: 2 }}
          />
        );
      case 'textarea':
        return (
          <TextField
            key={field.id}
            name={`${field.etiqueta}:${field.id}`}
            fullWidth
            label={field.etiqueta}
            placeholder={field.placeholder}
            required={field.requerido}
            multiline
            rows={3}
            value={formData[`${field.etiqueta}:${field.id}`] || field.value || ''}
            onChange={(event) => handleInputChange(`${field.etiqueta}:${field.id}`, event.target.value)}
            sx={{ mb: 2 }}
          />
        );
      case 'select':
        return (
          <FormControl key={field.id} fullWidth required={field.requerido} sx={{ mb: 2 }}>
            <InputLabel>{field.etiqueta}</InputLabel>
            <Select
              name={`${field.etiqueta}:${field.id}`}
              label={field.etiqueta}
              value={formData[`${field.etiqueta}:${field.id}`] || field.value || ''}
              onChange={(event) => handleInputChange(`${field.etiqueta}:${field.id}`, event.target.value)}
            >
              {field.opcionCampos?.map((option) => (
                <MenuItem key={option.id} value={option.valor}>
                  {option.etiqueta}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        );
      case 'checkbox':
        return (
          <FormGroup key={field.id} sx={{ mb: 2 }}>
            {field.opcionCampos?.map((option) => (
              <FormControlLabel
                key={option.id}
                control={(
                  <Checkbox
                    name={`${field.etiqueta}:${field.id}`}
                    checked={formData[`${field.etiqueta}:${field.id}`]?.includes(option.valor) || false}
                    onChange={(event) => {
                      const currentValues = formData[`${field.etiqueta}:${field.id}`] || [];
                      if (event.target.checked) {
                        handleInputChange(`${field.etiqueta}:${field.id}`, [...currentValues, option.valor]);
                      } else {
                        handleInputChange(`${field.etiqueta}:${field.id}`, currentValues.filter((value) => value !== option.valor));
                      }
                    }}
                  />
                )}
                label={option.etiqueta}
              />
            ))}
          </FormGroup>
        );
      default:
        return null;
    }
  };

  return (
    <div className="bg-light min-vh-100 py-5">
      <div className="container">
        <div className="row">
          <div className="col-lg-7 mb-4">
            <Paper elevation={2} sx={{ p: 3, borderRadius: 2 }}>
              <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold', color: '#333', mb: 3 }}>
                Como quieres recibir tu compra
              </Typography>

              <form onSubmit={handleSubmit}>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                  {form?.campoFormularios
                    ?.sort((a, b) => a.orden - b.orden)
                    .map((field) => (
                      <Box
                        key={field.id}
                        sx={{
                          flex: field.layoutSpan === 'half' ? '1 1 calc(50% - 16px)' : '1 1 100%',
                          minWidth: '280px',
                        }}
                      >
                        {renderField(field)}
                      </Box>
                    ))}
                </Box>

                <Divider sx={{ my: 3 }} />

                <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', color: '#333' }}>
                  Metodo de pago
                </Typography>
                <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
                  Selecciona tu metodo de pago preferido
                </Typography>

                <Box sx={{ mb: 3 }}>
                  <FormControl component="fieldset">
                    <RadioGroup
                      value={selectedPaymentMethod}
                      onChange={(event) => setSelectedPaymentMethod(event.target.value)}
                    >
                      {paymentMethods && paymentMethods.filter((method) => method.isActive).map((method) => (
                        <Paper key={method.id} elevation={1} sx={{ p: 2, mb: 1, border: '1px solid #e0e0e0' }}>
                          <MuiFormControlLabel
                            value={method.id.toString()}
                            control={<Radio />}
                            label={(
                              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <Box
                                  component="img"
                                  src={`${API_BASE_URL}/assets/payment-methods-icons/${method.name}.png`}
                                  alt={method.displayName}
                                  sx={{
                                    width: 40,
                                    height: 40,
                                    mr: 2,
                                    borderRadius: 1,
                                    border: '1px solid #e0e0e0',
                                  }}
                                  onError={(event) => { event.target.style.display = 'none'; }}
                                />
                                <Box>
                                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                                    {method.displayName}
                                  </Typography>
                                  <Typography variant="body2" color="textSecondary">
                                    {method.description}
                                  </Typography>
                                </Box>
                              </Box>
                            )}
                          />
                        </Paper>
                      ))}
                    </RadioGroup>
                  </FormControl>
                </Box>

                <Divider sx={{ my: 3 }} />

                <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', color: '#333' }}>
                  Cupon de descuento
                </Typography>
                <Box sx={{ display: 'flex', gap: 2, mb: 2, alignItems: 'center' }}>
                  <TextField
                    fullWidth
                    label="Codigo de cupon"
                    value={couponCode}
                    onChange={(event) => {
                      setCouponCode(event.target.value.toUpperCase());
                      setCouponValidation(null);
                      setCouponError('');
                    }}
                  />
                  <Button variant="outlined" onClick={handleValidateCoupon} disabled={validatingCoupon}>
                    {validatingCoupon ? 'Validando...' : 'Aplicar'}
                  </Button>
                </Box>
                {couponError && (
                  <Typography variant="body2" sx={{ color: '#d32f2f', mb: 2 }}>
                    {couponError}
                  </Typography>
                )}
                {couponValidation?.valid && (
                  <Typography variant="body2" sx={{ color: '#2e7d32', mb: 2 }}>
                    Cupon aplicado. Descuento: {formatPrice(couponValidation.discountAmount)}
                  </Typography>
                )}

                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  size="large"
                  sx={{
                    bgcolor: '#00a650',
                    '&:hover': { bgcolor: '#007a3d' },
                    py: 1.5,
                    fontSize: '1.1rem',
                    fontWeight: 'bold',
                  }}
                >
                  Continuar
                </Button>
              </form>
            </Paper>
          </div>

          <div className="col-lg-5">
            <Paper elevation={2} sx={{ p: 3, borderRadius: 2 }}>
              <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold', color: '#333' }}>
                Resumen del pedido
              </Typography>

              <Box sx={{ mb: 3 }}>
                {items && items.filter((item) => item.enable).map((item) => {
                  const product = item.product;
                  const variation = item.productVariation;
                  const price = item.discountEnable && item.discountedPrice ? item.discountedPrice : item.price;

                  return (
                    <Box key={item.id} sx={{ display: 'flex', mb: 2, pb: 2, borderBottom: '1px solid #f0f0f0' }}>
                      <Box
                        component="img"
                        src={product.attachmentId ? `${API_BASE_URL}/attachments/${product.attachmentId}/image` : `${API_BASE_URL}/assets/image-product-default.webp`}
                        alt={product.name}
                        sx={{
                          width: 60,
                          height: 60,
                          objectFit: 'cover',
                          borderRadius: 1,
                          mr: 2,
                          border: '1px solid #e0e0e0',
                        }}
                      />
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="body1" sx={{ fontWeight: 500, mb: 0.5 }}>
                          {product.name}
                        </Typography>
                        {variation && (
                          <Typography variant="body2" color="textSecondary" sx={{ mb: 0.5 }}>
                            {variation.combination}
                          </Typography>
                        )}
                        <Typography variant="body2" color="textSecondary">
                          Cantidad: {item.quantity}
                        </Typography>
                      </Box>
                      <Box sx={{ textAlign: 'right' }}>
                        <Typography variant="body1" sx={{ fontWeight: 500 }}>
                          {formatPrice(price * item.quantity)}
                        </Typography>
                      </Box>
                    </Box>
                  );
                })}
              </Box>

              <Box sx={{ borderTop: '2px solid #f0f0f0', pt: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body1">Subtotal</Typography>
                  <Typography variant="body1">{formatPrice(calculateSubtotal())}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body1">Envio</Typography>
                  <Typography variant="body1" color="success.main">Gratis</Typography>
                </Box>
                {couponValidation?.discountAmount > 0 && (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body1">Descuento</Typography>
                    <Typography variant="body1" color="success.main">
                      -{formatPrice(couponValidation.discountAmount)}
                    </Typography>
                  </Box>
                )}
                <Divider sx={{ my: 2 }} />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>Total</Typography>
                  <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#00a650' }}>
                    {formatPrice(calculateTotal())}
                  </Typography>
                </Box>
              </Box>
            </Paper>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
