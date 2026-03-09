import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPaymentMethods, updatePaymentMethod } from '../../actions/paymentActions';
import { Card, CardContent, Typography, Switch, FormControlLabel, Box, Grid, Button } from '@mui/material';
import { API_BASE_URL } from '../../constants';
import PaymentMethodForm from './PaymentMethodForm';

const PaymentMethodsAdmin = () => {
  const dispatch = useDispatch();
  const { paymentMethods } = useSelector(state => state.payments);
  const { token } = useSelector(state => state.user);
  const [selectedMethod, setSelectedMethod] = useState(null);
  const [formOpen, setFormOpen] = useState(false);

  useEffect(() => {
    if (token) {
      dispatch(fetchPaymentMethods(token));
    }
  }, [dispatch, token]);

  const handleToggleActive = async (method) => {
    const newValue = !method.isActive;
    const updatedData = { ...method, isActive: newValue };
    // Optimistic update
    dispatch({ type: 'UPDATE_PAYMENT_METHOD', payload: updatedData });
    try {
      await dispatch(updatePaymentMethod(method.id, updatedData, token));
    } catch (error) {
      // Revert on error
      dispatch({ type: 'UPDATE_PAYMENT_METHOD', payload: method });
      console.error('Error updating payment method:', error);
    }
  };

  const handleToggleSandbox = async (method) => {
    const newValue = !method.isSandbox;
    const updatedData = { ...method, isSandbox: newValue };
    // Optimistic update
    dispatch({ type: 'UPDATE_PAYMENT_METHOD', payload: updatedData });
    try {
      await dispatch(updatePaymentMethod(method.id, updatedData, token));
    } catch (error) {
      // Revert on error
      dispatch({ type: 'UPDATE_PAYMENT_METHOD', payload: method });
      console.error('Error updating payment method:', error);
    }
  };

  const handleConfigure = (method) => {
    setSelectedMethod(method);
    setFormOpen(true);
  };

  const handleCloseForm = () => {
    setFormOpen(false);
    setSelectedMethod(null);
  };

  return (
    <div>
      <h2 className="mb-4">Configuración de Métodos de Pago</h2>
      <Grid container spacing={3}>
        {paymentMethods.map(method => (
          <Grid item xs={12} sm={6} md={4} key={method.id}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" mb={2}>
                  <img
                    src={`${API_BASE_URL}/assets/payment-methods-icons/${method.name}.png`}
                    alt={method.displayName}
                    style={{ width: 40, height: 40, marginRight: 16 }}
                    onError={(e) => { e.target.style.display = 'none'; }}
                  />
                  <Typography variant="h6">{method.displayName}</Typography>
                </Box>
                <Typography variant="body2" color="textSecondary" mb={2}>
                  {method.description}
                </Typography>
                <Typography variant="body2" mb={1}>
                  Tipo: {method.type}
                </Typography>
                <FormControlLabel
                  control={
                    <Switch
                      checked={method.isActive}
                      onChange={() => handleToggleActive(method)}
                      color="primary"
                    />
                  }
                  label="Activo"
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={method.isSandbox}
                      onChange={() => handleToggleSandbox(method)}
                      color="secondary"
                    />
                  }
                  label="Sandbox"
                />
                <Box mt={2}>
                  <Button
                    variant="outlined"
                    fullWidth
                    onClick={() => handleConfigure(method)}
                  >
                    Configurar
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
      <PaymentMethodForm
        open={formOpen}
        onClose={handleCloseForm}
        paymentMethodId={selectedMethod?.id}
        token={token}
      />
    </div>
  );
};

export default PaymentMethodsAdmin;