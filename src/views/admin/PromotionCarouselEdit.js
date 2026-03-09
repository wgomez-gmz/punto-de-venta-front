import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { TextField, Button, Container, Paper, Typography, Box, Checkbox, FormControlLabel } from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs from 'dayjs';
import api from '../../services/api';

const PromotionCarouselEdit = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [formData, setFormData] = useState({
    image: '',
    title: '',
    description: '',
    enabled: true,
    startDate: '',
    endDate: '',
    order: 0,
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCarousel = async () => {
      try {
        const data = await api.get(`/promotion-carousel/${id}`);
        setFormData({
          image: data.image || '',
          title: data.title || '',
          description: data.description || '',
          enabled: data.enabled || false,
          startDate: data.startDate || '',
          endDate: data.endDate || '',
          order: data.order || 0,
        });
      } catch (error) {
        console.error('Error fetching carousel:', error);
      } finally {
        setLoading(false);
      }
    };
    if (id) {
      fetchCarousel();
    }
  }, [id]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === 'checkbox' ? checked : value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setFormData({ ...formData, image: reader.result.split(',')[1] }); // Base64 without prefix
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});

    try {
      const dataToSend = {
        ...formData,
        startDate: formData.startDate ? dayjs(formData.startDate).format('YYYY-MM-DD') : null,
        endDate: formData.endDate ? dayjs(formData.endDate).format('YYYY-MM-DD') : null,
      };
      await api.put(`/promotion-carousel/${id}`, dataToSend);
      navigate('/admin/carousel');
    } catch (error) {
      console.error('Error updating carousel:', error);
      setErrors({ general: 'Error al actualizar la promoción.' });
    }
  };

  if (loading) {
    return <div>Cargando...</div>;
  }

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Container component="main" maxWidth="md">
        <Paper elevation={3} sx={{ padding: 4, marginTop: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <Link to="/admin/carousel" style={{ textDecoration: 'none', color: 'inherit' }}>
              <Button variant="outlined" sx={{ mr: 2 }}>
                ← Volver
              </Button>
            </Link>
            <Typography component="h1" variant="h4">
              Editar Promoción de Carrusel
            </Typography>
          </Box>
          {errors.general && (
            <Typography color="error" sx={{ mb: 2 }}>
              {errors.general}
            </Typography>
          )}
          <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1 }}>
            <TextField
              margin="normal"
              fullWidth
              id="title"
              label="Título"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
            />
            <TextField
              margin="normal"
              fullWidth
              id="description"
              label="Descripción"
              name="description"
              multiline
              rows={3}
              value={formData.description}
              onChange={handleInputChange}
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={formData.enabled}
                  onChange={handleInputChange}
                  name="enabled"
                />
              }
              label="Habilitado"
            />
            <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
              <DatePicker
                label="Fecha de Inicio"
                format="DD/MM/YYYY"
                value={formData.startDate ? dayjs(formData.startDate) : null}
                onChange={(newValue) => {
                  setFormData({ ...formData, startDate: newValue ? newValue.format('YYYY-MM-DD') : '' });
                }}
                renderInput={(params) => <TextField {...params} fullWidth />}
              />
              <DatePicker
                label="Fecha de Fin"
                format="DD/MM/YYYY"
                value={formData.endDate ? dayjs(formData.endDate) : null}
                onChange={(newValue) => {
                  setFormData({ ...formData, endDate: newValue ? newValue.format('YYYY-MM-DD') : '' });
                }}
                renderInput={(params) => <TextField {...params} fullWidth />}
              />
            </Box>
            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{ mt: 3, mb: 2 }}
            >
              Actualizar Promoción
            </Button>
          </Box>
        </Paper>
      </Container>
    </LocalizationProvider>
  );
};

export default PromotionCarouselEdit;