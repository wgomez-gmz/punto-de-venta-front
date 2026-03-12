import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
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
import {
  confirmPurchaseOrderPayment,
  createPurchaseOrder,
  getPaypalPublicConfig,
  getPurchaseOrderDetail,
  retryPurchaseOrderPayment,
  validateCoupon,
} from '../../services/apiFunctions';
import { API_BASE_URL } from '../../constants';
import { resolveDisplayPricing } from '../../utils/pricing';

const PAYPAL_SCRIPT_ID = 'paypal-sdk-script';

const Checkout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const formRef = useRef(null);
  const paypalButtonsRef = useRef(null);
  const paypalCardFieldsRef = useRef(null);
  const paypalButtonContainerRef = useRef(null);
  const createdOrderRef = useRef(null);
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
  const [checkoutError, setCheckoutError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paypalConfig, setPaypalConfig] = useState(null);
  const [paypalSdkReady, setPaypalSdkReady] = useState(false);
  const [pendingOrder, setPendingOrder] = useState(null);
  const [checkoutNotice, setCheckoutNotice] = useState(location.state?.paymentMessage || '');
  const [paypalCardEligible, setPaypalCardEligible] = useState(false);

  const selectedPaymentMethodObj = paymentMethods?.find(
    (method) => method.id.toString() === selectedPaymentMethod,
  );
  const isPaypalSelected = selectedPaymentMethodObj?.name === 'paypal';

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (token) {
      dispatch(fetchForm('checkout_contact_form', token));
      dispatch(fetchClientCart(token));
      dispatch(fetchPaymentMethods(token));
      getPaypalPublicConfig(token)
        .then((config) => setPaypalConfig(config))
        .catch(() => setPaypalConfig(null));
    }
  }, [dispatch, token]);

  useEffect(() => {
    const pendingOrderId = location.state?.pendingOrderId;
    if (!token || !pendingOrderId) {
      return;
    }

    getPurchaseOrderDetail(pendingOrderId, token)
      .then((order) => {
        setPendingOrder(order);
        createdOrderRef.current = order;
      })
      .catch(() => {
        setCheckoutError('No fue posible recuperar la orden pendiente.');
      });
  }, [location.state, token]);

  useEffect(() => {
    if (!isPaypalSelected || !paypalConfig?.clientId || !paypalConfig?.isActive) {
      setPaypalSdkReady(false);
      if (paypalButtonsRef.current) {
        paypalButtonsRef.current.forEach((buttonInstance) => buttonInstance.close());
        paypalButtonsRef.current = null;
      }
      if (paypalButtonContainerRef.current) {
        paypalButtonContainerRef.current.innerHTML = '';
      }
      if (paypalCardFieldsRef.current) {
        paypalCardFieldsRef.current.close();
        paypalCardFieldsRef.current = null;
      }
      setPaypalCardEligible(false);
      return undefined;
    }

    const existingScript = document.getElementById(PAYPAL_SCRIPT_ID);
    const paypalClientId = encodeURIComponent(paypalConfig.clientId);
    const scriptSrc = `https://www.paypal.com/sdk/js?client-id=${paypalClientId}&currency=MXN&intent=capture&components=buttons,card-fields`;

    const markReady = () => {
      if (window.paypal) {
        setPaypalSdkReady(true);
      }
    };

    if (existingScript) {
      if (existingScript.getAttribute('src') !== scriptSrc) {
        existingScript.remove();
      } else {
        markReady();
        return undefined;
      }
    }

    setPaypalSdkReady(false);
    const script = document.createElement('script');
    script.id = PAYPAL_SCRIPT_ID;
    script.src = scriptSrc;
    script.async = true;
    script.onload = markReady;
    script.onerror = () => setCheckoutError('No fue posible cargar PayPal SDK.');
    document.body.appendChild(script);

    return () => {
      script.onload = null;
      script.onerror = null;
    };
  }, [isPaypalSelected, paypalConfig]);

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
        const { finalPrice } = resolveDisplayPricing(item);
        return total + (finalPrice * item.quantity);
      }, 0);
  };

  const calculateTotal = () => couponValidation?.total ?? calculateSubtotal();

  const formatPrice = (price) => new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(price);

  const getFormValue = useCallback((labelStartsWith) => {
    const entry = Object.entries(formData).find(([key, value]) => (
      key.toLowerCase().startsWith(labelStartsWith.toLowerCase()) && value
    ));
    return typeof entry?.[1] === 'string' ? entry[1].trim() : '';
  }, [formData]);

  const getFormValueIncludes = useCallback((labelIncludes) => {
    const entry = Object.entries(formData).find(([key, value]) => (
      key.toLowerCase().includes(labelIncludes.toLowerCase()) && value
    ));
    return typeof entry?.[1] === 'string' ? entry[1].trim() : '';
  }, [formData]);

  const buildResponses = useCallback(() => form?.campoFormularios?.map((field) => {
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
  }) || [], [form, formData]);

  const validateCheckoutBeforeSubmit = useCallback(() => {
    if (!selectedPaymentMethodObj) {
      throw new Error('Selecciona un metodo de pago para continuar.');
    }

    if (!items?.some((item) => item.enable)) {
      throw new Error('No hay productos habilitados en el carrito.');
    }

    if (formRef.current && !formRef.current.reportValidity()) {
      throw new Error('Completa los campos obligatorios antes de continuar.');
    }
  }, [items, selectedPaymentMethodObj]);

  const buildOrderData = useCallback(() => ({
    formResponses: buildResponses(),
    cartItems: items?.filter((item) => item.enable) || [],
    total: calculateTotal(),
    paymentMethod: selectedPaymentMethodObj,
    couponCode: couponValidation?.coupon?.code || undefined,
  }), [buildResponses, items, selectedPaymentMethodObj, couponValidation]);

  const submitCheckoutOrder = useCallback(async () => {
    try {
      validateCheckoutBeforeSubmit();
      setCheckoutError('');
      setCheckoutNotice('');
      setIsSubmitting(true);

      const order = pendingOrder?.id
        ? await retryPurchaseOrderPayment(pendingOrder.id, {paymentMethod: selectedPaymentMethodObj}, token)
        : await createPurchaseOrder(buildOrderData(), token);

      createdOrderRef.current = order;
      return order;
    } catch (error) {
      setCheckoutError(error.message || 'No fue posible crear la orden.');
      throw error;
    } finally {
      setIsSubmitting(false);
    }
  }, [buildOrderData, pendingOrder, selectedPaymentMethodObj, token, validateCheckoutBeforeSubmit]);

  const buildPaypalBillingData = useCallback(() => {
    const firstName = getFormValue('Nombre');
    const lastName = getFormValue('Apellido');
    const fullName = [firstName, lastName].filter(Boolean).join(' ').trim();

    return {
      cardholderName: fullName,
      billingAddress: {
        addressLine1: getFormValue('Direcci'),
        adminArea2: getFormValue('Ciudad'),
        adminArea1: getFormValue('Estado'),
        postalCode: getFormValueIncludes('postal'),
        countryCode: 'MX',
      },
    };
  }, [getFormValue, getFormValueIncludes]);

  useEffect(() => {
    if (!isPaypalSelected || !paypalSdkReady || !window.paypal || !paypalButtonContainerRef.current) {
      return undefined;
    }

    const paypalContainer = paypalButtonContainerRef.current;

    if (paypalButtonsRef.current) {
      paypalButtonsRef.current.forEach((buttonInstance) => buttonInstance.close());
      paypalButtonsRef.current = null;
    }
    if (paypalCardFieldsRef.current) {
      paypalCardFieldsRef.current.close();
      paypalCardFieldsRef.current = null;
    }
    paypalContainer.innerHTML = '';
    setPaypalCardEligible(false);

    const createPaypalOrder = async () => {
      const order = await submitCheckoutOrder();
      createdOrderRef.current = order;

      const providerReference = order?.paymentIntentSnapshot?.providerReference;
      if (!providerReference) {
        throw new Error('No fue posible generar la orden de PayPal.');
      }

      return String(providerReference);
    };

    const commonConfig = {
      createOrder: createPaypalOrder,
      onApprove: async (data) => {
        const createdOrder = createdOrderRef.current;
        if (!createdOrder?.id) {
          throw new Error('No existe una orden local para confirmar.');
        }

        const confirmedOrder = await confirmPurchaseOrderPayment(
          createdOrder.id,
          {
            providerReference: data.orderID,
            metadata: {
              payerId: data.payerID,
              source: 'paypal-button',
            },
          },
          token,
        );

        navigate('/client/purchase-summary', {
          state: { orderData: confirmedOrder },
        });
      },
      onCancel: async () => {
        const createdOrder = createdOrderRef.current;
        if (createdOrder?.id) {
          setPendingOrder(createdOrder);
        }
        setCheckoutNotice('El flujo de PayPal se cerro sin completar el pago. Puedes reintentar o cambiar el metodo de pago.');
      },
      onError: (error) => {
        setCheckoutError(error?.message || 'Ocurrio un error durante el pago con PayPal.');
      },
    };

    const paypalButton = window.paypal.Buttons({
      style: {
        shape: 'rect',
        layout: 'vertical',
        color: 'gold',
        label: 'paypal',
      },
      ...commonConfig,
    });

    const buttonInstances = [paypalButton];
    paypalButton.render(paypalContainer).catch(() => {
      setCheckoutError('No fue posible renderizar el formulario de PayPal.');
    });

    if (window.paypal.CardFields) {
      const cardFields = window.paypal.CardFields(commonConfig);

      if (cardFields.isEligible()) {
        setPaypalCardEligible(true);
        paypalCardFieldsRef.current = cardFields;

        cardFields.NameField().render('#paypal-card-name-field').catch(() => {
          setCheckoutError('No fue posible renderizar el campo de nombre de la tarjeta.');
        });
        cardFields.NumberField().render('#paypal-card-number-field').catch(() => {
          setCheckoutError('No fue posible renderizar el campo de numero de tarjeta.');
        });
        cardFields.ExpiryField().render('#paypal-card-expiry-field').catch(() => {
          setCheckoutError('No fue posible renderizar el campo de expiracion.');
        });
        cardFields.CVVField().render('#paypal-card-cvv-field').catch(() => {
          setCheckoutError('No fue posible renderizar el campo de CVV.');
        });
      }
    }

    paypalButtonsRef.current = buttonInstances;

    return () => {
      if (paypalButtonsRef.current) {
        paypalButtonsRef.current.forEach((buttonInstance) => buttonInstance.close());
        paypalButtonsRef.current = null;
      }
      paypalContainer.innerHTML = '';
      if (paypalCardFieldsRef.current) {
        paypalCardFieldsRef.current.close();
        paypalCardFieldsRef.current = null;
      }
      setPaypalCardEligible(false);
    };
  }, [isPaypalSelected, paypalSdkReady, token, navigate, submitCheckoutOrder]);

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

  const handlePayWithCard = async () => {
    if (!paypalCardFieldsRef.current) {
      setCheckoutError('El formulario de tarjeta de PayPal no esta disponible en este momento.');
      return;
    }

    try {
      setCheckoutError('');
      setCheckoutNotice('');
      setIsSubmitting(true);
      const billingData = buildPaypalBillingData();

      await paypalCardFieldsRef.current.submit({
        cardholderName: billingData.cardholderName || undefined,
        billingAddress: billingData.billingAddress,
      });
    } catch (error) {
      setCheckoutError(error.message || 'No fue posible procesar el pago con tarjeta.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isPaypalSelected) {
      setCheckoutError('Usa el boton de PayPal para continuar con el pago sandbox.');
      return;
    }

    try {
      const result = await submitCheckoutOrder();

      if (result?.paymentIntentSnapshot?.approvalUrl) {
        window.location.href = result.paymentIntentSnapshot.approvalUrl;
        return;
      }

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
      setCheckoutError(error.message || 'No fue posible procesar el checkout.');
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

              <form ref={formRef} onSubmit={handleSubmit}>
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
                      onChange={(event) => {
                        setCheckoutError('');
                        setCheckoutNotice('');
                        setSelectedPaymentMethod(event.target.value);
                      }}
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
                {checkoutError && (
                  <Typography variant="body2" sx={{ color: '#d32f2f', mb: 2 }}>
                    {checkoutError}
                  </Typography>
                )}
                {checkoutNotice && (
                  <Typography variant="body2" sx={{ color: '#1565c0', mb: 2 }}>
                    {checkoutNotice}
                  </Typography>
                )}
                {pendingOrder?.id && (
                  <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                    Orden pendiente: #{pendingOrder.id}. Puedes continuar con este checkout sin perder tu compra.
                  </Typography>
                )}

                {isPaypalSelected ? (
                  <Box sx={{ mt: 3 }}>
                    <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                      Se cargara el formulario sandbox de PayPal para completar el pago.
                    </Typography>
                    {!paypalConfig?.clientId && (
                      <Typography variant="body2" sx={{ color: '#d32f2f', mb: 2 }}>
                        PayPal no esta configurado todavia en la pasarela.
                      </Typography>
                    )}
                    {paypalConfig?.clientId && !paypalSdkReady && (
                      <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                        Cargando PayPal sandbox...
                      </Typography>
                    )}
                    <div ref={paypalButtonContainerRef} />
                    {paypalCardEligible && (
                      <Box sx={{ mt: 3, border: '1px solid #e0e0e0', borderRadius: 2, p: 2 }}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
                          Pagar con tarjeta
                        </Typography>
                        <Box id="paypal-card-name-field" sx={{ mb: 2, minHeight: '44px' }} />
                        <Box id="paypal-card-number-field" sx={{ mb: 2, minHeight: '44px' }} />
                        <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                          <Box id="paypal-card-expiry-field" sx={{ flex: 1, minHeight: '44px' }} />
                          <Box id="paypal-card-cvv-field" sx={{ flex: 1, minHeight: '44px' }} />
                        </Box>
                        <Button
                          type="button"
                          variant="contained"
                          fullWidth
                          size="large"
                          disabled={isSubmitting}
                          onClick={handlePayWithCard}
                          sx={{
                            bgcolor: '#111827',
                            '&:hover': { bgcolor: '#000000' },
                            py: 1.5,
                            fontSize: '1rem',
                            fontWeight: 'bold',
                          }}
                        >
                          {isSubmitting ? 'Procesando...' : 'Pagar con tarjeta'}
                        </Button>
                      </Box>
                    )}
                  </Box>
                ) : (
                  <Button
                    type="submit"
                    variant="contained"
                    fullWidth
                    size="large"
                    disabled={isSubmitting}
                    sx={{
                      bgcolor: '#00a650',
                      '&:hover': { bgcolor: '#007a3d' },
                      py: 1.5,
                      fontSize: '1.1rem',
                      fontWeight: 'bold',
                    }}
                  >
                    {isSubmitting ? 'Procesando...' : 'Continuar'}
                  </Button>
                )}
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
                  const { finalPrice, originalPrice, hasDiscount } = resolveDisplayPricing(item);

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
                        {hasDiscount && (
                          <Typography variant="body2" color="text.secondary" sx={{ textDecoration: 'line-through' }}>
                            {formatPrice(originalPrice * item.quantity)}
                          </Typography>
                        )}
                        <Typography variant="body1" sx={{ fontWeight: 500 }}>
                          {formatPrice(finalPrice * item.quantity)}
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
