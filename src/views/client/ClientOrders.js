import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Card,
  CardContent,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Box,
  CircularProgress,
  Grid,
  Chip,
  Avatar,
  Divider
} from '@mui/material';
import { fetchClientOrders } from '../../actions/orderActions';
import { API_BASE_URL } from '../../constants';
import { resolveDisplayPricing } from '../../utils/pricing';

const ClientOrders = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { orders, loading } = useSelector(state => state.orders);
  const { token } = useSelector(state => state.user);
  const [selectedYear, setSelectedYear] = useState('last3months');

  // Generate year options dynamically (current year to 10 years ago)
  const currentYear = new Date().getFullYear();
  const yearOptions = [];
  for (let i = 0; i <= 10; i++) {
    yearOptions.push(currentYear - i);
  }

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (token) {
      // Load orders with default 3-month filter
      applyFilter('last3months');
    }
  }, [dispatch, token]);

  const formatDateForAPI = (date) => {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const applyFilter = (year) => {
    const filter = {};
    if (year) {
      const yearNum = parseInt(year);
      if (year === 'last3months') {
        // Last 3 months
        const now = new Date();
        const threeMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
        filter.startDate = formatDateForAPI(threeMonthsAgo);
        filter.endDate = formatDateForAPI(now);
      } else {
        // Specific year
        const startDate = new Date(yearNum, 0, 1); // January 1st
        const endDate = new Date(yearNum, 11, 31); // December 31st
        filter.startDate = formatDateForAPI(startDate);
        filter.endDate = formatDateForAPI(endDate);
      }
    }
    dispatch(fetchClientOrders(token, filter));
  };

  const handleYearChange = (event) => {
    const year = event.target.value;
    setSelectedYear(year);
    applyFilter(year);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-MX', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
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

  const getStatusBadgeClass = (status) => {
    if (!status || typeof status !== 'string') return 'bg-secondary';
    switch (status.toLowerCase()) {
      case 'pendiente de pago':
        return 'bg-warning';
      case 'entregado':
        return 'bg-success';
      case 'en proceso':
        return 'bg-info';
      case 'cancelado':
        return 'bg-danger';
      default:
        return 'bg-secondary';
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4, bgcolor: 'white', minHeight: '100vh' }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" sx={{ color: '#0F1111', fontWeight: 'bold', mb: 1 }}>
          Tus pedidos
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Revisa y administra tus pedidos anteriores
        </Typography>
      </Box>

      {/* Filters */}
      <Card sx={{ mb: 12, bgcolor: '#f8f9fa' }}>
        <CardContent sx={{ p: 3 }}>
          <Grid container spacing={12} alignItems="flex-end">
            <Grid item xs={12} md={12}>
              <FormControl fullWidth>
                <InputLabel>Filtrar por período</InputLabel>
                <Select
                  value={selectedYear}
                  label="Filtrar por período"
                  onChange={handleYearChange}
                  sx={{
                    bgcolor: 'white',
                    minWidth: '250px',
                    '& .MuiOutlinedInput-notchedOutline': {
                      borderColor: '#d5d9d9',
                    },
                    '&:hover .MuiOutlinedInput-notchedOutline': {
                      borderColor: '#007185',
                    },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                      borderColor: '#007185',
                    }
                  }}
                >
                  <MenuItem value="">Todos los pedidos</MenuItem>
                  <MenuItem value="last3months">últimos 3 meses</MenuItem>
                  {yearOptions.map(year => (
                    <MenuItem key={year} value={year.toString()}>{year}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
          </Grid>
        </CardContent>
      </Card>

      {/* Orders List */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
          <CircularProgress sx={{ color: '#ffd814' }} />
          <Typography variant="body1" sx={{ ml: 2, color: 'text.secondary' }}>
            Cargando tus pedidos...
          </Typography>
        </Box>
      ) : orders && orders.length > 0 ? (
        <Box>
          {orders.map(order => (
            <Card key={order.id} sx={{ mb: 3, border: '1px solid #d5d9d9' }}>
              <CardContent sx={{ p: 4 }}>
                {/* Order Header */}
                <Grid container alignItems="flex-start" justifyContent="space-between" sx={{ mb: 3 }}>
                  <Grid item>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Typography variant="body2" color="text.secondary" sx={{ mr: 1 }}>
                        PEDIDO REALIZADO
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 'bold', color: '#0F1111' }}>
                        {formatDate(order.creationDate)}
                      </Typography>
                    </Box>
                    <Typography variant="body2" color="text.secondary">
                      Pedido # {order.id}
                    </Typography>
                  </Grid>
                  <Grid item sx={{ textAlign: 'right' }}>
                    <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#0F1111', mb: 1 }}>
                      {formatPrice(order.total)}
                    </Typography>
                    <Chip
                      label={getStatusText(order)}
                      size="small"
                      sx={{
                        bgcolor: getStatusBadgeClass(getStatusText(order)) === 'bg-warning' ? '#fff3cd' :
                                getStatusBadgeClass(getStatusText(order)) === 'bg-success' ? '#d1e7dd' :
                                getStatusBadgeClass(getStatusText(order)) === 'bg-info' ? '#cff4fc' :
                                getStatusBadgeClass(getStatusText(order)) === 'bg-danger' ? '#f8d7da' : '#e2e3e5',
                        color: getStatusBadgeClass(getStatusText(order)) === 'bg-warning' ? '#664d03' :
                               getStatusBadgeClass(getStatusText(order)) === 'bg-success' ? '#0f5132' :
                               getStatusBadgeClass(getStatusText(order)) === 'bg-info' ? '#055160' :
                               getStatusBadgeClass(getStatusText(order)) === 'bg-danger' ? '#842029' : '#41464b'
                      }}
                    />
                  </Grid>
                </Grid>

                {/* Order Items */}
                <Box>
                  {order.purchaseOrderItems && order.purchaseOrderItems.map((item, index) => {
                    const { finalPrice, originalPrice, hasDiscount } = resolveDisplayPricing(item);
                    return (
                    <Box key={index} sx={{ display: 'flex', mb: 3, pb: 3, borderBottom: index < order.purchaseOrderItems.length - 1 ? '1px solid #e7e7e7' : 'none' }}>
                      <Avatar
                        src={
                          item.productVariationSnapshot?.attachmentId ?
                            `${API_BASE_URL}/attachments/${item.productVariationSnapshot.attachmentId}/image` :
                            item.productSnapshot?.attachmentId ?
                              `${API_BASE_URL}/attachments/${item.productSnapshot.attachmentId}/image` :
                              '/placeholder-product.jpg'
                        }
                        alt={
                          item.productVariationSnapshot?.name ||
                          item.productSnapshot?.name ||
                          'Producto'
                        }
                        variant="rounded"
                        sx={{ width: 80, height: 80, mr: 3, border: '1px solid #d5d9d9', cursor: 'pointer' }}
                        onClick={() => navigate(`/client/orders/${order.id}`)}
                      />
                      <Box sx={{ flexGrow: 1 }}>
                        <Typography
                          variant="subtitle1"
                          sx={{ fontWeight: 'bold', color: '#0F1111', mb: 1, cursor: 'pointer' }}
                          onClick={() => navigate(`/client/orders/${order.id}`)}
                        >
                          {item.productVariationSnapshot?.name || item.productSnapshot?.name || 'Producto'}
                        </Typography>
                        {item.productVariationSnapshot?.combination && (
                          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                            {item.productVariationSnapshot.combination}
                          </Typography>
                        )}
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                          Cantidad: {item.quantity}
                        </Typography>
                        <Box>
                          {hasDiscount ? (
                            <>
                              <Typography
                                component="span"
                                sx={{
                                  textDecoration: 'line-through',
                                  color: 'text.secondary',
                                  mr: 1,
                                  fontSize: '0.875rem'
                                }}
                              >
                                {formatPrice(originalPrice)}
                              </Typography>
                              <Typography
                                component="span"
                                sx={{ fontWeight: 'bold', color: '#0F1111' }}
                              >
                                {formatPrice(finalPrice)}
                              </Typography>
                            </>
                          ) : (
                            <Typography sx={{ fontWeight: 'bold', color: '#0F1111' }}>
                              {formatPrice(finalPrice)}
                            </Typography>
                          )}
                        </Box>
                      </Box>
                    </Box>
                    );
                  })}
                </Box>

                {/* Order Actions */}
                <Box sx={{ mt: 3 }}>
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={() => navigate(`/client/orders/${order.id}`)}
                    sx={{
                      borderColor: '#007185',
                      color: '#007185',
                      mr: 2,
                      '&:hover': { borderColor: '#007185', bgcolor: 'rgba(0, 113, 133, 0.04)' }
                    }}
                  >
                    Ver detalles del pedido
                  </Button>
                  <Button
                    variant="outlined"
                    size="small"
                    sx={{
                      borderColor: '#d5d9d9',
                      color: '#0F1111',
                      '&:hover': { borderColor: '#d5d9d9', bgcolor: 'rgba(0, 0, 0, 0.04)' }
                    }}
                  >
                    Seguir envío
                  </Button>
                </Box>
              </CardContent>
            </Card>
          ))}
        </Box>
      ) : (
        <Box sx={{ textAlign: 'center', py: 5 }}>
          <Box sx={{ mb: 4 }}>
            <svg width="80" height="80" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M20 7L12 13L4 7" stroke="#d5d9d9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <rect x="2" y="3" width="20" height="18" rx="2" stroke="#d5d9d9" strokeWidth="2"/>
            </svg>
          </Box>
          <Typography variant="h5" sx={{ color: '#0F1111', mb: 2 }}>
            No has realizado ningún pedido
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
            Cuando hagas tu primera compra, aparecerá aquí
          </Typography>
          <Button
            variant="contained"
            onClick={() => navigate('/client')}
            sx={{
              bgcolor: '#ffd814',
              color: 'black',
              fontWeight: 'bold',
              px: 4,
              '&:hover': { bgcolor: '#fcd200' }
            }}
          >
            Empezar a comprar
          </Button>
        </Box>
      )}
    </Container>
  );
};

export default ClientOrders;
