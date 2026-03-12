import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Button,
  Divider,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Chip,
  Stack,
  Alert,
} from '@mui/material';
import {
  CheckCircle as CheckCircleIcon,
  ShoppingCart as ShoppingCartIcon,
  Receipt as ReceiptIcon,
  Home as HomeIcon,
} from '@mui/icons-material';
import { API_BASE_URL } from '../../constants';

const PurchaseSummary = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const orderData = location.state?.orderData;
  const cartItems = location.state?.cartItems || orderData?.purchaseOrderItems || [];
  const total = location.state?.total || orderData?.total || 0;
  const paymentMethod = location.state?.paymentMethod || orderData?.paymentMethodSnapshot;
  const paymentIntent = orderData?.paymentIntentSnapshot;
  const isCanceledPayment = paymentIntent?.status === 'canceled';
  const isPaidPayment = paymentIntent?.status === 'paid';

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (!orderData) {
      navigate('/client');
    }
  }, [orderData, navigate]);

  const formatPrice = (price) => new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(Number(price || 0));

  const formatDate = (dateString) => {
    if (!dateString) {
      return 'No disponible';
    }

    return new Date(dateString).toLocaleDateString('es-MX', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (!orderData) {
    return null;
  }

  return (
    <Box sx={{ bgcolor: '#f8f9fa', minHeight: '100vh', py: 4 }}>
      <Container maxWidth="lg">
        <Paper elevation={0} sx={{ p: 4, mb: 4, border: '1px solid #e0e0e0', textAlign: 'center' }}>
          <CheckCircleIcon sx={{ fontSize: 80, color: isCanceledPayment ? '#d32f2f' : '#00a650', mb: 2 }} />
          <Typography variant="h4" sx={{ color: '#0F1111', fontWeight: 'bold', mb: 2 }}>
            {isCanceledPayment ? 'Pago cancelado' : isPaidPayment ? 'Compra realizada con exito' : 'Pedido generado'}
          </Typography>
          <Typography variant="h6" sx={{ color: '#565959', mb: 1 }}>
            {isCanceledPayment ? 'La orden fue creada pero el pago no se completo' : 'Gracias por tu compra'}
          </Typography>
          <Typography variant="body1" sx={{ color: '#565959' }}>
            {isCanceledPayment
              ? 'Puedes volver a intentar el pago desde tu historial de pedidos.'
              : 'Tu pedido ha sido procesado correctamente. Recibiras un correo electronico con los detalles.'}
          </Typography>
        </Paper>

        <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', lg: 'row' } }}>
          <Box sx={{ flex: { xs: '1', lg: '3' }, maxWidth: { lg: '75%' } }}>
            <Paper elevation={0} sx={{ p: 3, mb: 3, border: '1px solid #e0e0e0' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <ShoppingCartIcon sx={{ mr: 2, color: '#007185' }} />
                <Typography variant="h6" sx={{ color: '#0F1111', fontWeight: 'bold' }}>
                  Articulos del pedido ({cartItems.length})
                </Typography>
              </Box>

              <List>
                {cartItems.map((item, index) => {
                  const product = item.product || item.productSnapshot || {};
                  const variation = item.productVariation || item.productVariationSnapshot;
                  const price = item.discountEnable && item.discountedPrice ? item.discountedPrice : (item.price || 0);
                  const productName = product.name || 'Producto no disponible';
                  const productImage = product.attachmentId
                    ? `${API_BASE_URL}/attachments/${product.attachmentId}/image`
                    : `${API_BASE_URL}/assets/image-product-default.webp`;

                  return (
                    <ListItem key={`${item.id || 'item'}-${index}`} sx={{ px: 0, py: 2, alignItems: 'flex-start' }}>
                      <ListItemAvatar sx={{ mt: 0, mr: 2 }}>
                        <Avatar
                          src={productImage}
                          variant="rounded"
                          sx={{ width: 80, height: 80, border: '1px solid #e0e0e0' }}
                        />
                      </ListItemAvatar>
                      <ListItemText
                        sx={{ my: 0, flex: 1 }}
                        primary={(
                          <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: '#0F1111' }}>
                            {productName}
                          </Typography>
                        )}
                        secondary={(
                          <Box sx={{ mt: 0.5 }}>
                            {variation?.combination && (
                              <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                                {variation.combination}
                              </Typography>
                            )}
                            <Typography variant="body2" color="text.secondary">
                              Cantidad: {item.quantity || 0}
                            </Typography>
                          </Box>
                        )}
                      />
                      <Box sx={{ textAlign: 'right', ml: 2 }}>
                        {item.discountEnable && item.discountedPrice && item.discountedPrice > 0 ? (
                          <Box>
                            <Typography
                              variant="body2"
                              sx={{
                                textDecoration: 'line-through',
                                color: 'text.secondary',
                                fontSize: '0.875rem',
                              }}
                            >
                              {formatPrice((item.price || 0) * (item.quantity || 0))}
                            </Typography>
                            <Typography variant="h6" sx={{ color: '#0F1111', fontWeight: 'bold' }}>
                              {formatPrice(price * (item.quantity || 0))}
                            </Typography>
                          </Box>
                        ) : (
                          <Typography variant="h6" sx={{ color: '#0F1111', fontWeight: 'bold' }}>
                            {formatPrice(price * (item.quantity || 0))}
                          </Typography>
                        )}
                      </Box>
                    </ListItem>
                  );
                })}
              </List>
            </Paper>

            <Paper elevation={0} sx={{ p: 3, border: '1px solid #e0e0e0' }}>
              <Stack spacing={2}>
                <Button
                  variant="contained"
                  fullWidth
                  startIcon={<ReceiptIcon />}
                  onClick={() => navigate(`/client/orders/${orderData.id}`)}
                  sx={{
                    bgcolor: '#ffd814',
                    color: 'black',
                    fontWeight: 'bold',
                    '&:hover': { bgcolor: '#fcd200' },
                  }}
                >
                  Ver detalles del pedido
                </Button>

                <Button
                  variant="outlined"
                  fullWidth
                  startIcon={<HomeIcon />}
                  onClick={() => navigate('/client')}
                  sx={{
                    borderColor: '#007185',
                    color: '#007185',
                    '&:hover': { borderColor: '#007185', bgcolor: 'rgba(0, 113, 133, 0.04)' },
                  }}
                >
                  Continuar comprando
                </Button>
              </Stack>
            </Paper>
          </Box>

          <Box sx={{ flex: { xs: '1', lg: '1' } }}>
            <Stack spacing={3}>
              <Paper elevation={0} sx={{ p: 3, border: '1px solid #e0e0e0' }}>
                <Typography variant="h6" sx={{ mb: 3, color: '#0F1111', fontWeight: 'bold' }}>
                  Resumen del pedido
                </Typography>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    Subtotal ({cartItems.length} productos)
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#0F1111' }}>
                    {formatPrice(total)}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    Envio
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
                  <Typography variant="h5" sx={{ fontWeight: 'bold', color: isCanceledPayment ? '#d32f2f' : '#00a650' }}>
                    {formatPrice(total)}
                  </Typography>
                </Box>

                <Chip
                  label={isCanceledPayment ? 'Pago cancelado' : isPaidPayment ? 'Pago exitoso' : 'Pago pendiente'}
                  sx={{
                    bgcolor: isCanceledPayment ? '#f8d7da' : isPaidPayment ? '#d1e7dd' : '#fff3cd',
                    color: isCanceledPayment ? '#842029' : isPaidPayment ? '#0f5132' : '#664d03',
                    fontWeight: 'bold',
                    width: '100%',
                    py: 1,
                  }}
                />
              </Paper>

              <Paper elevation={0} sx={{ p: 3, border: '1px solid #e0e0e0' }}>
                <Typography variant="h6" sx={{ mb: 3, color: '#0F1111', fontWeight: 'bold' }}>
                  Informacion del pedido
                </Typography>

                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    Numero de pedido
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 'bold', color: '#0F1111' }}>
                    #{orderData.id}
                  </Typography>
                </Box>

                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    Fecha del pedido
                  </Typography>
                  <Typography variant="body1" sx={{ color: '#0F1111' }}>
                    {formatDate(orderData.creationDate)}
                  </Typography>
                </Box>

                <Divider sx={{ my: 2 }} />

                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    Metodo de pago
                  </Typography>
                  {paymentMethod ? (
                    <Box>
                      <Typography variant="body1" sx={{ fontWeight: 'bold', color: '#0F1111', mb: 1 }}>
                        {paymentMethod.displayName}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {paymentMethod.description}
                      </Typography>
                    </Box>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      Informacion no disponible
                    </Typography>
                  )}
                </Box>

                <Divider sx={{ my: 2 }} />

                <Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    Estado del pedido
                  </Typography>
                  <Chip
                    label={orderData.currentStatus?.name || 'Procesando'}
                    sx={{
                      bgcolor: '#cff4fc',
                      color: '#055160',
                      fontWeight: 'bold',
                    }}
                  />
                </Box>

                {paymentIntent && (
                  <>
                    <Divider sx={{ my: 2 }} />
                    <Box>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        Intent de pago
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 'bold', color: '#0F1111' }}>
                        #{paymentIntent.id}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Estado: {paymentIntent.status}
                      </Typography>
                    </Box>
                  </>
                )}
              </Paper>

              <Paper elevation={0} sx={{ p: 3, border: '1px solid #e0e0e0' }}>
                <Typography variant="h6" sx={{ mb: 3, color: '#0F1111', fontWeight: 'bold' }}>
                  Que sigue
                </Typography>

                <Alert severity={isCanceledPayment ? 'warning' : 'info'} sx={{ mb: 2 }}>
                  <Typography variant="body2">
                    {isCanceledPayment
                      ? 'El pago fue cancelado. Puedes volver a intentarlo desde el detalle del pedido.'
                      : 'Te enviaremos actualizaciones sobre el estado de tu pedido por correo electronico.'}
                  </Typography>
                </Alert>

                {!isCanceledPayment && (
                  <Typography variant="body2" color="text.secondary">
                    Recibiras un correo de confirmacion con los detalles de tu compra.
                    <br />
                    Tu pedido sera procesado en las proximas 24-48 horas.
                    <br />
                    Te notificaremos cuando tu pedido sea enviado.
                  </Typography>
                )}
              </Paper>
            </Stack>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default PurchaseSummary;
