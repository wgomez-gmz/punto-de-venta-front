import React, { useEffect, useMemo, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  Container,
  Typography,
  Card,
  CardContent,
  Box,
  Grid,
  Chip,
  Avatar,
  Button,
  Divider,
  CircularProgress,
  Breadcrumbs,
  Link,
  Paper,
  Stepper,
  Step,
  StepLabel,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  IconButton,
  Tooltip,
  AppBar,
  Toolbar,
  Stack,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  ShoppingCart as ShoppingCartIcon,
  LocalShipping as ShippingIcon,
  Payment as PaymentIcon,
  Receipt as ReceiptIcon,
  ArrowBack as ArrowBackIcon,
  Refresh as RefreshIcon,
  Star as StarIcon,
  CheckCircle as CheckCircleIcon,
  Schedule as ScheduleIcon,
  LocalShipping as TruckIcon,
  Done as DoneIcon
} from '@mui/icons-material';
import { fetchClientOrderById } from '../../actions/orderActions';
import { API_BASE_URL } from '../../constants';
import { getPaymentMethods, retryPurchaseOrderPayment } from '../../services/apiFunctions';
import { resolveDisplayPricing } from '../../utils/pricing';

const OrderDetails = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { orderId } = useParams();
  const { currentOrder, loading } = useSelector(state => state.orders);
  const { token } = useSelector(state => state.user);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [selectedPaymentMethodId, setSelectedPaymentMethodId] = useState('');
  const [paymentActionLoading, setPaymentActionLoading] = useState(false);
  const [paymentActionError, setPaymentActionError] = useState('');
  const [paymentMessage, setPaymentMessage] = useState(location.state?.paymentMessage || '');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (token && orderId) {
      dispatch(fetchClientOrderById(orderId, token));
    }
  }, [dispatch, token, orderId]);

  useEffect(() => {
    if (!token) {
      return;
    }

    getPaymentMethods(token)
      .then((methods) => setPaymentMethods((methods || []).filter((method) => method.isActive)))
      .catch(() => setPaymentMethods([]));
  }, [token]);

  useEffect(() => {
    if (currentOrder?.paymentMethodSnapshot?.id) {
      setSelectedPaymentMethodId(String(currentOrder.paymentMethodSnapshot.id));
    }
  }, [currentOrder]);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-MX', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN'
    }).format(price);
  };

  const getStatusText = (order) => {
    return order.currentStatus ? order.currentStatus.name : 'Sin estado';
  };

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'pendiente de pago':
        return '#fff3cd';
      case 'entregado':
        return '#d1e7dd';
      case 'en proceso':
        return '#cff4fc';
      case 'cancelado':
        return '#f8d7da';
      default:
        return '#e2e3e5';
    }
  };

  const getStatusTextColor = (status) => {
    switch (status.toLowerCase()) {
      case 'pendiente de pago':
        return '#664d03';
      case 'entregado':
        return '#0f5132';
      case 'en proceso':
        return '#055160';
      case 'cancelado':
        return '#842029';
      default:
        return '#41464b';
    }
  };

  const getActiveStep = (status) => {
    switch (status.toLowerCase()) {
      case 'pendiente de pago':
        return 0;
      case 'en proceso':
        return 1;
      case 'enviado':
        return 2;
      case 'entregado':
        return 3;
      default:
        return 0;
    }
  };

  const isPendingPayment = useMemo(() => {
    return currentOrder?.currentStatus?.key === 'pending_payment' || currentOrder?.paymentIntentSnapshot?.status === 'pending_approval';
  }, [currentOrder]);

  const handleRetryPayment = async () => {
    if (!token || !orderId) {
      return;
    }

    const selectedPaymentMethod = paymentMethods.find((method) => String(method.id) === selectedPaymentMethodId);
    if (!selectedPaymentMethod) {
      setPaymentActionError('Selecciona un metodo de pago valido.');
      return;
    }

    try {
      setPaymentActionLoading(true);
      setPaymentActionError('');
      const order = await retryPurchaseOrderPayment(orderId, { paymentMethod: selectedPaymentMethod }, token);

      if (selectedPaymentMethod.name === 'paypal' && order?.paymentIntentSnapshot?.approvalUrl) {
        window.location.href = order.paymentIntentSnapshot.approvalUrl;
        return;
      }

      setPaymentMessage('Metodo de pago actualizado. Puedes continuar con el proceso de pago.');
      dispatch(fetchClientOrderById(orderId, token));
    } catch (error) {
      setPaymentActionError(error.message || 'No fue posible reintentar el pago.');
    } finally {
      setPaymentActionLoading(false);
    }
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4, bgcolor: 'white', minHeight: '100vh' }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
          <CircularProgress sx={{ color: '#ffd814' }} />
          <Typography variant="body1" sx={{ ml: 2, color: 'text.secondary' }}>
            Cargando detalles del pedido...
          </Typography>
        </Box>
      </Container>
    );
  }

  if (!currentOrder) {
    return (
      <Container maxWidth="lg" sx={{ py: 4, bgcolor: 'white', minHeight: '100vh' }}>
        <Box sx={{ textAlign: 'center', py: 5 }}>
          <Typography variant="h5" sx={{ color: '#0F1111', mb: 2 }}>
            Pedido no encontrado
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
            El pedido que buscas no existe o no tienes permisos para verlo.
          </Typography>
          <Button
            variant="contained"
            onClick={() => navigate('/client/orders')}
            sx={{
              bgcolor: '#ffd814',
              color: 'black',
              fontWeight: 'bold',
              '&:hover': { bgcolor: '#fcd200' }
            }}
          >
            Volver a mis pedidos
          </Button>
        </Box>
      </Container>
    );
  }

  const order = currentOrder;

  return (
    <Box sx={{ bgcolor: '#f8f9fa', minHeight: '100vh' }}>
      {/* Header */}
      <AppBar position="static" elevation={0} sx={{ bgcolor: 'white', borderBottom: '1px solid #e0e0e0' }}>
        <Toolbar>
          <IconButton
            edge="start"
            onClick={() => navigate('/client/orders')}
            sx={{ mr: 2, color: '#007185' }}
          >
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h6" sx={{ flexGrow: 1, color: '#0F1111', fontWeight: 'bold' }}>
            Detalles del pedido #{order.id}
          </Typography>
          <Button
            startIcon={<RefreshIcon />}
            sx={{ color: '#007185' }}
            onClick={() => dispatch(fetchClientOrderById(orderId, token))}
          >
            Actualizar
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ py: 3 }}>
        {/* Order Status Timeline */}
        <Paper elevation={0} sx={{ p: 3, mb: 3, border: '1px solid #e0e0e0' }}>
          <Typography variant="h6" sx={{ mb: 3, color: '#0F1111', fontWeight: 'bold' }}>
            Estado del pedido
          </Typography>
          {paymentMessage && (
            <Alert severity="info" sx={{ mb: 3 }} onClose={() => setPaymentMessage('')}>
              {paymentMessage}
            </Alert>
          )}
          {paymentActionError && (
            <Alert severity="error" sx={{ mb: 3 }} onClose={() => setPaymentActionError('')}>
              {paymentActionError}
            </Alert>
          )}
          <Stepper activeStep={getActiveStep(getStatusText(order))} alternativeLabel>
            <Step>
              <StepLabel StepIconComponent={CheckCircleIcon}>
                <Typography variant="body2" sx={{ mt: 1 }}>Pedido realizado</Typography>
                <Typography variant="caption" color="text.secondary">
                  {formatDate(order.creationDate)}
                </Typography>
              </StepLabel>
            </Step>
            <Step>
              <StepLabel StepIconComponent={ScheduleIcon}>
                <Typography variant="body2" sx={{ mt: 1 }}>Procesando</Typography>
              </StepLabel>
            </Step>
            <Step>
              <StepLabel StepIconComponent={TruckIcon}>
                <Typography variant="body2" sx={{ mt: 1 }}>Enviado</Typography>
              </StepLabel>
            </Step>
            <Step>
              <StepLabel StepIconComponent={DoneIcon}>
                <Typography variant="body2" sx={{ mt: 1 }}>Entregado</Typography>
              </StepLabel>
            </Step>
          </Stepper>
        </Paper>

        <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', lg: 'row' } }}>
          {/* Order Items - Left Side - 75% of space */}
          <Box sx={{ flex: { xs: '1', lg: '3' },maxWidth: { lg: '75%' }, display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Paper elevation={0} sx={{ p: 3, border: '1px solid #e0e0e0' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <ShoppingCartIcon sx={{ mr: 2, color: '#007185' }} />
                <Typography variant="h6" sx={{ color: '#0F1111', fontWeight: 'bold' }}>
                  Artículos del pedido ({order.purchaseOrderItems?.length || 0})
                </Typography>
              </Box>

              <List sx={{ minHeight: '400px' }}>
                {order.purchaseOrderItems?.map((item, index) => {
                  const { finalPrice, originalPrice, hasDiscount } = resolveDisplayPricing(item);
                  return (
                  <ListItem key={index} sx={{ px: 0, py: 2, alignItems: 'flex-start' }}>
                    <ListItemAvatar sx={{ mt: 0, mr: 2 }}>
                      <IconButton
                        onClick={() => navigate(`/client/products/${item.productVariationSnapshot?.productId || item.productSnapshot?.id}`)}
                        sx={{ p: 0 }}
                      >
                        <Avatar
                          src={
                            item.productVariationSnapshot?.attachmentId ?
                              `${API_BASE_URL}/attachments/${item.productVariationSnapshot.attachmentId}/image` :
                              item.productSnapshot?.attachmentId ?
                                `${API_BASE_URL}/attachments/${item.productSnapshot.attachmentId}/image` :
                                '/placeholder-product.jpg'
                          }
                          variant="rounded"
                          sx={{ width: 80, height: 80, border: '1px solid #e0e0e0' }}
                        />
                      </IconButton>
                    </ListItemAvatar>
                    <ListItemText
                      sx={{ my: 0, flex: 1, minWidth: 0 }}
                      primary={
                        <Typography
                          variant="subtitle1"
                          sx={{
                            fontWeight: 'bold',
                            color: '#0F1111',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            height: '1.5em',
                            lineHeight: '1.5em',
                            cursor: 'pointer'
                          }}
                          onClick={() => navigate(`/client/products/${item.productVariationSnapshot?.productId || item.productSnapshot?.id}`)}
                        >
                          {item.productVariationSnapshot?.name || item.productSnapshot?.name || 'Producto'}
                        </Typography>
                      }
                      secondary={
                        <Box sx={{ mt: 0.5 }}>
                          {item.productVariationSnapshot?.combination && (
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                              {item.productVariationSnapshot.combination}
                            </Typography>
                          )}
                          <Typography variant="body2" color="text.secondary">
                            Cantidad: {item.quantity}
                          </Typography>
                        </Box>
                      }
                    />
                    <Box sx={{ textAlign: 'right', ml: 2, flexShrink: 0 }}>
                      {hasDiscount ? (
                        <Box>
                          <Typography
                            variant="body2"
                            sx={{
                              textDecoration: 'line-through',
                              color: 'text.secondary',
                              fontSize: '0.875rem'
                            }}
                          >
                            {formatPrice(originalPrice)}
                          </Typography>
                          <Typography variant="h6" sx={{ color: '#0F1111', fontWeight: 'bold' }}>
                            {formatPrice(finalPrice)}
                          </Typography>
                        </Box>
                      ) : (
                        <Typography variant="h6" sx={{ color: '#0F1111', fontWeight: 'bold' }}>
                          {formatPrice(finalPrice)}
                        </Typography>
                      )}
                      <Box sx={{ mt: 2 }}>
                        <Tooltip title="Ver producto">
                          <IconButton size="small" sx={{ color: '#007185', mr: 1 }}>
                            <ReceiptIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Comprar de nuevo">
                          <IconButton size="small" sx={{ color: '#007185' }}>
                            <RefreshIcon />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </Box>
                  </ListItem>
                  );
                })}
              </List>
            </Paper>
            {/* Action Buttons */}
              <Paper elevation={0} sx={{ p: 3, border: '1px solid #e0e0e0' }}>
                <Stack spacing={2}>
                  <Button
                    variant="contained"
                    fullWidth
                    startIcon={<RefreshIcon />}
                    sx={{
                      bgcolor: '#ffd814',
                      color: 'black',
                      fontWeight: 'bold',
                      '&:hover': { bgcolor: '#fcd200' }
                    }}
                  >
                    Comprar productos de nuevo
                  </Button>

                  <Button
                    variant="outlined"
                    fullWidth
                    sx={{
                      borderColor: '#007185',
                      color: '#007185',
                      '&:hover': { borderColor: '#007185', bgcolor: 'rgba(0, 113, 133, 0.04)' }
                    }}
                  >
                    Archivar pedido
                  </Button>

                  <Button
                    variant="text"
                    fullWidth
                    onClick={() => navigate('/client/orders')}
                    sx={{ color: '#007185' }}
                  >
                    Volver a mis pedidos
                  </Button>
                </Stack>
              </Paper>
          </Box>

          {/* Order Summary - Right Side - 25% of space */}
          <Box sx={{ flex: { xs: '1', lg: '1' } }}>
            <Stack spacing={3}>
              {isPendingPayment && (
                <Paper elevation={0} sx={{ p: 3, border: '1px solid #e0e0e0' }}>
                  <Typography variant="h6" sx={{ mb: 2, color: '#0F1111', fontWeight: 'bold' }}>
                    Completar pago
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Si cerraste PayPal o quieres cambiar el metodo de pago, puedes reintentar desde aqui.
                  </Typography>
                  <FormControl fullWidth sx={{ mb: 2 }}>
                    <InputLabel>Metodo de pago</InputLabel>
                    <Select
                      label="Metodo de pago"
                      value={selectedPaymentMethodId}
                      onChange={(event) => setSelectedPaymentMethodId(event.target.value)}
                    >
                      {paymentMethods.map((method) => (
                        <MenuItem key={method.id} value={String(method.id)}>
                          {method.displayName}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <Button
                    variant="contained"
                    fullWidth
                    onClick={handleRetryPayment}
                    disabled={paymentActionLoading}
                    sx={{
                      bgcolor: '#ffd814',
                      color: 'black',
                      fontWeight: 'bold',
                      '&:hover': { bgcolor: '#fcd200' }
                    }}
                  >
                    {paymentActionLoading ? 'Procesando...' : 'Reintentar pago'}
                  </Button>
                </Paper>
              )}

              {/* Order Summary */}
              <Paper elevation={0} sx={{ p: 3, border: '1px solid #e0e0e0' }}>
                <Typography variant="h6" sx={{ mb: 3, color: '#0F1111', fontWeight: 'bold' }}>
                  Resumen del pedido
                </Typography>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    Subtotal ({order.purchaseOrderItems?.length || 0} productos)
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#0F1111' }}>
                    {formatPrice(order.total)}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    Envío
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#0F1111' }}>
                    Gratis
                  </Typography>
                </Box>

                <Divider sx={{ my: 2 }} />

                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                  <Typography variant="body1" sx={{ fontWeight: 'bold', color: '#0F1111' }}>
                    Total
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#0F1111' }}>
                    {formatPrice(order.total)}
                  </Typography>
                </Box>

                <Chip
                  label={getStatusText(order)}
                  sx={{
                    bgcolor: getStatusColor(getStatusText(order)),
                    color: getStatusTextColor(getStatusText(order)),
                    fontWeight: 'bold',
                    width: '100%',
                    py: 1
                  }}
                />
              </Paper>

              {/* Order Details Accordion - Below Summary */}
              <Paper elevation={0} sx={{ border: '1px solid #e0e0e0' }}>
                <Accordion defaultExpanded>
                  <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <ReceiptIcon sx={{ mr: 2, color: '#007185' }} />
                      <Typography variant="h6" sx={{ color: '#0F1111', fontWeight: 'bold' }}>
                        Información del pedido
                      </Typography>
                    </Box>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        Número de pedido
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 'bold', color: '#0F1111' }}>
                        #{order.id}
                      </Typography>
                    </Box>

                    <Box sx={{ mb: 2 }}>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        Fecha del pedido
                      </Typography>
                      <Typography variant="body1" sx={{ color: '#0F1111' }}>
                        {formatDate(order.creationDate)}
                      </Typography>
                    </Box>

                    <Divider sx={{ my: 2 }} />

                    <Box>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        Método de pago
                      </Typography>
                      {order.paymentMethodSnapshot ? (
                        <Box>
                          <Typography variant="body1" sx={{ fontWeight: 'bold', color: '#0F1111', mb: 1 }}>
                            {order.paymentMethodSnapshot.displayName}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {order.paymentMethodSnapshot.description}
                          </Typography>
                        </Box>
                      ) : (
                        <Typography variant="body2" color="text.secondary">
                          Información no disponible
                        </Typography>
                      )}
                    </Box>
                  </AccordionDetails>
                </Accordion>

                <Accordion>
                  <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <ShippingIcon sx={{ mr: 2, color: '#007185' }} />
                      <Typography variant="h6" sx={{ color: '#0F1111', fontWeight: 'bold' }}>
                        Información de envío
                      </Typography>
                    </Box>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Typography variant="body2" color="text.secondary">
                      Dirección de envío no disponible
                    </Typography>
                  </AccordionDetails>
                </Accordion>
              </Paper>

              
            </Stack>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default OrderDetails;
