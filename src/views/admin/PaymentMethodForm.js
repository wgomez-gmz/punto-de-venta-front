import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  Typography,
  Box,
  CircularProgress,
} from '@mui/material';
import { useDispatch } from 'react-redux';
import { getPaymentMethodForm, updatePaymentMethodForm } from '../../services/apiFunctions';

const PaymentMethodForm = ({ open, onClose, paymentMethodId, token }) => {
  const [formData, setFormData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open && paymentMethodId) {
      fetchForm();
    }
  }, [open, paymentMethodId]);

  const fetchForm = async () => {
    setLoading(true);
    try {
      const data = await getPaymentMethodForm(paymentMethodId, token);
      setFormData(data);
    } catch (error) {
      console.error('Error fetching form:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFieldChange = (fieldId, value) => {
    setFormData(prev => ({
      ...prev,
      fields: prev.fields.map(field =>
        field.id === fieldId ? { ...field, value } : field
      ),
    }));
  };

  const handleSubmit = async () => {
    setSaving(true);
    try {
      const dataToSend = {
        isSandbox: formData.isSandbox,
        fields: formData.fields.map(field => ({
          id: field.id,
          value: field.value,
        })),
      };
      await updatePaymentMethodForm(paymentMethodId, dataToSend, token);
      onClose();
    } catch (error) {
      console.error('Error saving form:', error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        Configurar {formData?.paymentMethodName || 'Método de Pago'}
      </DialogTitle>
      <DialogContent>
        {loading ? (
          <Box display="flex" justifyContent="center" p={3}>
            <CircularProgress />
          </Box>
        ) : formData ? (
          <Box>
            <Typography variant="body1" mb={2}>
              Modo: {formData.isSandbox ? 'Sandbox' : 'Producción'}
            </Typography>
            <Grid container spacing={2}>
              {formData.fields.map(field => (
                <Grid item xs={12} sm={6} key={field.id}>
                  <TextField
                    fullWidth
                    label={field.name}
                    type={field.type === 'string' ? 'text' : field.type}
                    value={field.value}
                    onChange={(e) => handleFieldChange(field.id, e.target.value)}
                    variant="outlined"
                  />
                </Grid>
              ))}
            </Grid>
          </Box>
        ) : (
          <Typography>Error al cargar el formulario</Typography>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={saving}>
          Cancelar
        </Button>
        <Button onClick={handleSubmit} variant="contained" disabled={saving}>
          {saving ? <CircularProgress size={20} /> : 'Guardar'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default PaymentMethodForm;