import React, { useState, useEffect, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { setOrders, updateOrder, deleteOrder } from '../../actions/orderActions';
import { getAdminPurchaseOrders, getPurchaseOrderStatuses, updatePurchaseOrderStatus } from '../../services/apiFunctions';
import {
  Container,
  Typography,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Pagination,
  Grid,
  CircularProgress,
  Alert
} from '@mui/material';
import { Search, FilterList } from '@mui/icons-material';

const OrderAdmin = () => {
  const dispatch = useDispatch();
  const { orders } = useSelector(state => state.orders);
  const { token } = useSelector(state => state.user);
  const [showModal, setShowModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [status, setStatus] = useState('');
  const [clientName, setClientName] = useState('');
  const [orderStatuses, setOrderStatuses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Filters
  const [orderNumberFilter, setOrderNumberFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [limit, setLimit] = useState(10);
  const [offset, setOffset] = useState(0);
  const [totalOrders, setTotalOrders] = useState(0);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const filters = {};
      if (orderNumberFilter) {
        filters.orderNumber = orderNumberFilter;
      }
      if (statusFilter) {
        filters.currentStatusId = parseInt(statusFilter);
      }
      filters.limit = limit;
      filters.offset = offset;

      const response = await getAdminPurchaseOrders(token, filters);
      dispatch(setOrders(response.data || []));
      setTotalOrders(response.count || 0);
    } catch (error) {
      console.error('Error fetching orders:', error);
      setError('Error al cargar las órdenes');
    } finally {
      setLoading(false);
    }
  }, [dispatch, token, orderNumberFilter, statusFilter, limit, offset]);

  useEffect(() => {
    if (token) {
      fetchOrders();
    }
  }, [fetchOrders, token]);

  useEffect(() => {
    if (token) {
      fetchOrderStatuses();
    }
  }, [token]);

  const fetchOrderStatuses = useCallback(async () => {
    try {
      const response = await getPurchaseOrderStatuses(token);
      console.log('Order statuses response:', response);
      console.log('Order statuses data:', response.data);
      // The API returns the array directly, not in a data property
      setOrderStatuses(response || []);
      console.log('Order statuses set to:', response || []);
    } catch (error) {
      console.error('Error fetching order statuses:', error);
    }
  }, [token]);

  const handleStatusChange = async () => {
    try {
      // Find the selected status ID from the orderStatuses array
      const selectedStatus = orderStatuses.find(statusOption => statusOption.name === status);
      if (!selectedStatus) {
        setError('Estado seleccionado no válido');
        return;
      }

      await updatePurchaseOrderStatus({
        purchaseOrderId: selectedOrder.id,
        purchaseOrderStatusId: selectedStatus.id
      }, token);

      setShowModal(false);
      fetchOrders(); // Refresh the list
      setError(null); // Clear any previous errors
    } catch (error) {
      console.error('Error updating order:', error);
      setError('Error al actualizar el estado de la orden');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar esta orden?')) {
      try {
        // Assuming there's a delete API function
        // await deletePurchaseOrder(id, token);
        // dispatch(deleteOrder(id));
        fetchOrders(); // Refresh the list
      } catch (error) {
        console.error('Error deleting order:', error);
        setError('Error al eliminar la orden');
      }
    }
  };

  const openStatusModal = (order) => {
    setSelectedOrder(order);
    setStatus(getStatusText(order));
    setClientName(order.users?.email || 'N/A');
    setShowModal(true);
  };

  const handlePageChange = (event, page) => {
    setOffset((page - 1) * limit);
  };

  const handleLimitChange = (event) => {
    setLimit(event.target.value);
    setOffset(0);
  };

  const handleFilterChange = () => {
    setOffset(0);
    fetchOrders();
  };

  const handleStatusFilterChange = (event) => {
    setStatusFilter(event.target.value);
    setOffset(0);
    fetchOrders();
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
    if (order.currentStatus && order.currentStatus.name) {
      return order.currentStatus.name;
    }
    return 'Sin estado';
  };

  const getStatusColor = (status) => {
    if (typeof status === 'string') {
      switch (status.toLowerCase()) {
        case 'pendiente de pago':
          return 'warning';
        case 'entregado':
          return 'success';
        case 'en proceso':
          return 'info';
        case 'cancelado':
          return 'error';
        default:
          return 'default';
      }
    }
    return 'default';
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold', color: '#0F1111' }}>
        Gestión de Órdenes
      </Typography>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
            <FilterList sx={{ mr: 1 }} />
            Filtros
          </Typography>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={3}>
              <FormControl fullWidth sx={{ minWidth: 200 }}>
                <InputLabel>Estado de Orden</InputLabel>
                <Select
                  value={statusFilter}
                  label="Estado de Orden"
                  onChange={handleStatusFilterChange}
                  MenuProps={{
                    PaperProps: {
                      style: {
                        maxHeight: 200,
                      },
                    },
                  }}
                >
                  <MenuItem value="">Todos los Estados</MenuItem>
                  {orderStatuses.map(statusOption => (
                    <MenuItem key={statusOption.id} value={statusOption.id.toString()}>
                      {statusOption.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="Número de Orden"
                value={orderNumberFilter}
                onChange={(e) => setOrderNumberFilter(e.target.value)}
                InputProps={{
                  startAdornment: <Search sx={{ mr: 1, color: 'action.active' }} />
                }}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Límite</InputLabel>
                <Select
                  value={limit}
                  label="Límite"
                  onChange={handleLimitChange}
                >
                  <MenuItem value={5}>5</MenuItem>
                  <MenuItem value={10}>10</MenuItem>
                  <MenuItem value={25}>25</MenuItem>
                  <MenuItem value={50}>50</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={3}>
              <Button
                variant="contained"
                onClick={handleFilterChange}
                fullWidth
                sx={{ height: '56px' }}
              >
                Aplicar Filtros
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Orders Table */}
      <Card>
        <CardContent>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
              <CircularProgress />
              <Typography variant="body1" sx={{ ml: 2 }}>
                Cargando órdenes...
              </Typography>
            </Box>
          ) : (
            <>
              <TableContainer component={Paper} elevation={0}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>ID</TableCell>
                      <TableCell>Cliente</TableCell>
                      <TableCell>Total</TableCell>
                      <TableCell>Estado</TableCell>
                      <TableCell>Fecha</TableCell>
                      <TableCell>Acciones</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {orders && orders.length > 0 ? (
                      orders.map(order => (
                        <TableRow key={order.id} hover>
                          <TableCell>{order.id}</TableCell>
                          <TableCell>{order.users?.email || 'N/A'}</TableCell>
                          <TableCell>{formatPrice(order.total)}</TableCell>
                          <TableCell>
                            <Chip
                              label={getStatusText(order)}
                              color={getStatusColor(getStatusText(order))}
                              size="small"
                            />
                          </TableCell>
                          <TableCell>{formatDate(order.creationDate)}</TableCell>
                          <TableCell>
                            <Button
                              variant="outlined"
                              size="small"
                              onClick={() => openStatusModal(order)}
                              sx={{ mr: 1 }}
                            >
                              Actualizar Estado
                            </Button>
                            <Button
                              variant="outlined"
                              color="error"
                              size="small"
                              onClick={() => handleDelete(order.id)}
                            >
                              Eliminar
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={6} align="center">
                          <Typography variant="body1" color="text.secondary">
                            No se encontraron órdenes
                          </Typography>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>

              {/* Pagination */}
              {totalOrders > limit && (
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
                  <Pagination
                    count={Math.ceil(totalOrders / limit)}
                    page={Math.floor(offset / limit) + 1}
                    onChange={handlePageChange}
                    color="primary"
                  />
                </Box>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Status Update Modal */}
      <Dialog open={showModal} onClose={() => setShowModal(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Actualizar Estado de la Orden</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Orden #{selectedOrder?.id} - Cliente: {clientName}
          </Typography>
          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel>Estado</InputLabel>
            <Select
              value={status}
              label="Estado"
              onChange={(e) => setStatus(e.target.value)}
            >
              {orderStatuses.length > 0 ? (
                orderStatuses.map(statusOption => (
                  <MenuItem key={statusOption.id} value={statusOption.name}>
                    {statusOption.name}
                  </MenuItem>
                ))
              ) : (
                <MenuItem disabled>No hay estados disponibles</MenuItem>
              )}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowModal(false)}>Cancelar</Button>
          <Button onClick={handleStatusChange} variant="contained">
            Actualizar
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default OrderAdmin;