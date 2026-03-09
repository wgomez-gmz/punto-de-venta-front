import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Card,
  CardContent,
  Box,
  Grid,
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
  Alert
} from '@mui/material';
import {
  CheckCircle as CheckCircleIcon,
  ShoppingCart as ShoppingCartIcon,
  LocalShipping as ShippingIcon,
  Payment as PaymentIcon,
  Receipt as ReceiptIcon,
  ArrowForward as ArrowForwardIcon,
  Home as HomeIcon
} from '@mui/icons-material';
import { API_BASE_URL } from '../../constants';

const PurchaseSummary = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { token } = useSelector(state => state.user);

  // Get order data from navigation state
  const orderData = location.state?.orderData;
  const cartItems = location.state?.cartItems || [];
  const total = location.state?.total || 0;
  const paymentMethod = location.state?.paymentMethod;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // If no order data, redirect to home
  useEffect(() => {
    if (!orderData) {
      navigate('/client');
    }
  }, [orderData, navigate]);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN'
    }).format(price);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-MX', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (!orderData) {
    return null;
  }

  return (
    <Box sx={{ bgcolor: '#f8f9fa', minHeight: '100vh', py: 4 }}>
      <Container maxWidth="lg">
        {/* Success Header */}
        <Paper elevation={0} sx={{ p: 4, mb: 4, border: '1px solid #e0e0e0', textAlign: 'center' }}>
          <CheckCircleIcon sx={{ fontSize: 80, color: '#00a650', mb: 2 }} />
          <Typography variant="h4" sx={{ color: '#0F1111', fontWeight: 'bold', mb: 2 }}>
            ¡Compra realizada con éxito!
          </Typography>
          <Typography variant="h6" sx={{ color: '#565959', mb: 1 }}>
            Gracias por tu compra
          </Typography>
          <Typography variant="body1" sx={{ color: '#565959' }}>
            Tu pedido ha sido procesado correctamente. Recibirás un correo electrónico con los detalles.
          </Typography>
        </Paper>

        <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', lg: 'row' } }}>
          {/* Order Items - Left Side */}
          <Box sx={{ flex: { xs: '1', lg: '3' }, maxWidth: { lg: '75%' } }}>
            <Paper elevation={0} sx={{ p: 3, mb: 3, border: '1px solid #e0e0e0' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <ShoppingCartIcon sx={{ mr: 2, color: '#007185' }} />
                <Typography variant="h6" sx={{ color: '#0F1111', fontWeight: 'bold' }}>
                  Artículos comprados ({cartItems.length})
                </Typography>
              </Box>

              <List>
                {cartItems.map((item, index) => {
                  const product = item.product;
                  const variation = item.productVariation;
                  const price = item.discountEnable && item.discountedPrice ? item.discountedPrice : item.price;

                  return (
                    <ListItem key={index} sx={{ px: 0, py: 2, alignItems: 'flex-start' }}>
                      <ListItemAvatar sx={{ mt: 0, mr: 2 }}>
                        <Avatar
                          src={product.attachmentId ? `${API_BASE_URL}/attachments/${product.attachmentId}/image` : `${API_BASE_URL}/assets/image-product-default.webp`}
                          variant="rounded"
                          sx={{ width: 80, height: 80, border: '1px solid #e0e0e0' }}
                        />
                      </ListItemAvatar>
                      <ListItemText
                        sx={{ my: 0, flex: 1 }}
                        primary={
                          <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: '#0F1111' }}>
                            {product.name}
                          </Typography>
                        }
                        secondary={
                          <Box sx={{ mt: 0.5 }}>
                            {variation && (
                              <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                                {variation.combination}
                              </Typography>
                            )}
                            <Typography variant="body2" color="text.secondary">
                              Cantidad: {item.quantity}
                            </Typography>
                          </Box>
                        }
                      />
                      <Box sx={{ textAlign: 'right', ml: 2 }}>
                        {item.discountEnable && item.discountedPrice && item.discountedPrice > 0 && (
                          <Box>
                            <Typography
                              variant="body2"
                              sx={{
                                textDecoration: 'line-through',
                                color: 'text.secondary',
                                fontSize: '0.875rem'
                              }}
                            >
                              {formatPrice(item.price * item.quantity)}
                            </Typography>
                            <Typography variant="h6" sx={{ color: '#0F1111', fontWeight: 'bold' }}>
                              {formatPrice(price * item.quantity)}
                            </Typography>
                          </Box>
                        )}
                        {!item.discountEnable && (
                          <Typography variant="h6" sx={{ color: '#0F1111', fontWeight: 'bold' }}>
                            {formatPrice(price * item.quantity)}
                          </Typography>
                        )}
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
                  startIcon={<ReceiptIcon />}
                  onClick={() => navigate(`/client/orders/${orderData.id}`)}
                  sx={{
                    bgcolor: '#ffd814',
                    color: 'black',
                    fontWeight: 'bold',
                    '&:hover': { bgcolor: '#fcd200' }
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
                    '&:hover': { borderColor: '#007185', bgcolor: 'rgba(0, 113, 133, 0.04)' }
                  }}
                >
                  Continuar comprando
                </Button>
              </Stack>
            </Paper>
          </Box>

          {/* Order Summary - Right Side */}
          <Box sx={{ flex: { xs: '1', lg: '1' } }}>
            <Stack spacing={3}>
              {/* Order Summary */}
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
                    Envío
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#0F1111' }}>
                    Gratis
                  </Typography>
                </Box>

                <Divider sx={{ my: 2 }} />

                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                  <Typography variant="body1" sx={{ fontWeight: 'bold', color: '#0F1111' }}>
                    Total pagado
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#00a650' }}>
                    {formatPrice(total)}
                  </Typography>
                </Box>

                <Chip
                  label="Pago exitoso"
                  sx={{
                    bgcolor: '#d1e7dd',
                    color: '#0f5132',
                    fontWeight: 'bold',
                    width: '100%',
                    py: 1
                  }}
                />
              </Paper>

              {/* Order Details */}
              <Paper elevation={0} sx={{ p: 3, border: '1px solid #e0e0e0' }}>
                <Typography variant="h6" sx={{ mb: 3, color: '#0F1111', fontWeight: 'bold' }}>
                  Información del pedido
                </Typography>

                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    Número de pedido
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
                    Método de pago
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
                      Información no disponible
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
                      fontWeight: 'bold'
                    }}
                  />
                </Box>
              </Paper>

              {/* Next Steps */}
              <Paper elevation={0} sx={{ p: 3, border: '1px solid #e0e0e0' }}>
                <Typography variant="h6" sx={{ mb: 3, color: '#0F1111', fontWeight: 'bold' }}>
                  ¿Qué sigue?
                </Typography>

                <Alert severity="info" sx={{ mb: 2 }}>
                  <Typography variant="body2">
                    Te enviaremos actualizaciones sobre el estado de tu pedido por correo electrónico.
                  </Typography>
                </Alert>

                <Typography variant="body2" color="text.secondary">
                  • Recibirás un correo de confirmación con los detalles de tu compra<br/>
                  • Tu pedido será procesado en las próximas 24-48 horas<br/>
                  • Te notificaremos cuando tu pedido sea enviado
                </Typography>
              </Paper>
            </Stack>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default PurchaseSummary;