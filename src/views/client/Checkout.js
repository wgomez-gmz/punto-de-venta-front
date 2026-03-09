import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchForm } from '../../actions/formActions';
import { fetchClientCart } from '../../actions/cartActions';
import { fetchPaymentMethods } from '../../actions/paymentActions';
import api from '../../services/api';
import { Card, CardContent, Typography, Button, Grid, TextField, Select, MenuItem, FormControl, InputLabel, FormGroup, Checkbox, FormControlLabel, Box, Divider, Paper, RadioGroup, Radio, FormControlLabel as MuiFormControlLabel } from '@mui/material';
import { API_BASE_URL } from '../../constants';

const Checkout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { form } = useSelector(state => state.forms);
  const { cart, items } = useSelector(state => state.cart);
  const { paymentMethods } = useSelector(state => state.payments);
  const { token } = useSelector(state => state.user);
  const [formData, setFormData] = useState({});
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('');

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
    setFormData(prev => ({
      ...prev,
      [fieldName]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      // Prepare form responses
      const responses = form?.campoFormularios?.map(field => {
        let respuesta = formData[`${field.etiqueta}:${field.id}`] || field.value || '';

        // For select fields, send the selected option object
        if (field.tipo === 'select' && respuesta) {
          const selectedOption = field.opcionCampos?.find(option => option.valor === respuesta);
          respuesta = selectedOption || respuesta;
        }

        return {
          pregunta: field,
          respuesta: respuesta,
          formularioId: form.id
        };
      }) || [];

      // Prepare order data
      const selectedPaymentMethodObj = paymentMethods?.find(method => method.id.toString() === selectedPaymentMethod);
      const orderData = {
        formResponses: responses,
        cartItems: items?.filter(item => item.enable) || [],
        total: calculateTotal(),
        paymentMethod: selectedPaymentMethodObj
      };

      // Send to API
      const result = await api.post('/purchase-orders', orderData, token);
      console.log('Order created:', result);

      // Navigate to purchase summary page with order data
      navigate('/client/purchase-summary', {
        state: {
          orderData: result,
          cartItems: items?.filter(item => item.enable) || [],
          total: calculateTotal(),
          paymentMethod: selectedPaymentMethodObj
        }
      });

    } catch (error) {
      console.error('Error creating order:', error);
      // Handle error (show message to user)
    }
  };

  const calculateTotal = () => {
    if (!items) return 0;
    return items
      .filter(item => item.enable)
      .reduce((total, item) => {
        const price = item.discountEnable && item.discountedPrice ? item.discountedPrice : item.price;
        return total + (price * item.quantity);
      }, 0);
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN'
    }).format(price);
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
            onChange={(e) => handleInputChange(`${field.etiqueta}:${field.id}`, e.target.value)}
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
            onChange={(e) => handleInputChange(`${field.etiqueta}:${field.id}`, e.target.value)}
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
            onChange={(e) => handleInputChange(`${field.etiqueta}:${field.id}`, e.target.value)}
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
              onChange={(e) => handleInputChange(`${field.etiqueta}:${field.id}`, e.target.value)}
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
                control={
                  <Checkbox
                    name={`${field.etiqueta}:${field.id}`}
                    checked={formData[`${field.etiqueta}:${field.id}`]?.includes(option.valor) || false}
                    onChange={(e) => {
                      const currentValues = formData[`${field.etiqueta}:${field.id}`] || [];
                      if (e.target.checked) {
                        handleInputChange(`${field.etiqueta}:${field.id}`, [...currentValues, option.valor]);
                      } else {
                        handleInputChange(`${field.etiqueta}:${field.id}`, currentValues.filter(v => v !== option.valor));
                      }
                    }}
                  />
                }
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
          {/* Contact Form - Left Side */}
          <div className="col-lg-7 mb-4">
            <Paper elevation={2} sx={{ p: 3, borderRadius: 2 }}>
              <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold', color: '#333', mb: 3 }}>
                Cómo quieres recibir tu compra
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
                  Método de pago
                </Typography>
                <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
                  Selecciona tu método de pago preferido
                </Typography>

                {/* Payment Methods */}
                <Box sx={{ mb: 3 }}>
                  <FormControl component="fieldset">
                    <RadioGroup
                      value={selectedPaymentMethod}
                      onChange={(e) => setSelectedPaymentMethod(e.target.value)}
                    >
                      {paymentMethods && paymentMethods.filter(method => method.isActive).map((method) => (
                        <Paper key={method.id} elevation={1} sx={{ p: 2, mb: 1, border: '1px solid #e0e0e0' }}>
                          <MuiFormControlLabel
                            value={method.id.toString()}
                            control={<Radio />}
                            label={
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
                                    border: '1px solid #e0e0e0'
                                  }}
                                  onError={(e) => { e.target.style.display = 'none'; }}
                                />
                                <Box>
                                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                                    {method.displayName}
                                  </Typography>
                                  <Typography variant="body2" color="textSecondary">
                                    {method.description}
                                  </Typography>
                                  {method.isSandbox && (
                                    <Typography variant="caption" sx={{ color: '#ff9800', fontWeight: 500 }}>
                                      Modo Sandbox
                                    </Typography>
                                  )}
                                </Box>
                              </Box>
                            }
                          />
                        </Paper>
                      ))}
                    </RadioGroup>
                  </FormControl>
                </Box>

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
                    fontWeight: 'bold'
                  }}
                >
                  Continuar
                </Button>
              </form>
            </Paper>
          </div>

          {/* Order Summary - Right Side */}
          <div className="col-lg-5">
            <Paper elevation={2} sx={{ p: 3, borderRadius: 2 }}>
              <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold', color: '#333' }}>
                Resumen del pedido
              </Typography>

              {/* Products List */}
              <Box sx={{ mb: 3 }}>
                {items && items.filter(item => item.enable).map((item) => {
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
                          border: '1px solid #e0e0e0'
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
                        {item.discountEnable && item.discountedPrice && item.discountedPrice > 0 && (
                          <Typography variant="body2" color="textSecondary" sx={{ textDecoration: 'line-through' }}>
                            {formatPrice(item.price * item.quantity)}
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  );
                })}
              </Box>

              {/* Order Summary */}
              <Box sx={{ borderTop: '2px solid #f0f0f0', pt: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body1">Subtotal</Typography>
                  <Typography variant="body1">{formatPrice(calculateTotal())}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body1">Envío</Typography>
                  <Typography variant="body1" color="success.main">Gratis</Typography>
                </Box>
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