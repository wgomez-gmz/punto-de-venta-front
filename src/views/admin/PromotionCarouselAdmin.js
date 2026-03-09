import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { TextField, Button, Select, MenuItem, FormControl, InputLabel, Box, Pagination, Card, CardContent, CardMedia, Typography, Grid, Chip, IconButton } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import api from '../../services/api';
import { API_BASE_URL } from '../../constants';

const PromotionCarouselAdmin = () => {
  const [carousels, setCarousels] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [filters, setFilters] = useState({
    title: '',
    status: 'all',
    startDate: '',
    endDate: '',
  });
  const [images, setImages] = useState({});
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [carouselToDelete, setCarouselToDelete] = useState(null);

  const fetchCarousels = useCallback(async () => {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...filters,
      });
      const response = await api.get(`/promotion-carousel?${params}`);
      setCarousels(response.data);
      setTotal(response.total);

      // Set image URLs directly
      const imageMap = {};
      response.data.forEach((item) => {
        if (item.attachmentId) {
          imageMap[item.id] = `${API_BASE_URL}/attachments/${item.attachmentId}/image`;
        } else {
          imageMap[item.id] = null;
        }
      });
      setImages(imageMap);
    } catch (error) {
      console.error('Error fetching carousels:', error);
    }
  }, [page, limit, filters]);

  useEffect(() => {
    fetchCarousels();
  }, [fetchCarousels]);


  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    setPage(1); // Reset to first page on filter change
  };

  const handlePageChange = (event, value) => {
    setPage(value);
  };

  const handleDelete = (id) => {
    setCarouselToDelete(id);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/promotion-carousel/${carouselToDelete}`);
      setShowDeleteModal(false);
      setCarouselToDelete(null);
      fetchCarousels();
    } catch (error) {
      console.error('Error deleting carousel:', error);
      setShowDeleteModal(false);
      setCarouselToDelete(null);
    }
  };

  const closeDeleteModal = () => {
    setShowDeleteModal(false);
    setCarouselToDelete(null);
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Gestión de Carrusel de Promociones</Typography>
        <Button variant="contained" component={Link} to="/admin/carousel/create">
          Agregar Promoción
        </Button>
      </Box>

      {/* Filters */}
      <Box display="flex" gap={2} mb={3} flexWrap="wrap">
        <TextField
          label="Título"
          name="title"
          value={filters.title}
          onChange={handleFilterChange}
          size="small"
        />
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel>Estado</InputLabel>
          <Select
            name="status"
            value={filters.status}
            onChange={handleFilterChange}
            label="Estado"
          >
            <MenuItem value="all">Todos</MenuItem>
            <MenuItem value="active">Activo</MenuItem>
            <MenuItem value="inactive">Inactivo</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {/* Carousel Grid */}
      <Grid container spacing={3}>
        {carousels.map(carousel => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={carousel.id}>
            <Card sx={{ minHeight: 350, display: 'flex', flexDirection: 'column' }}>
              <CardMedia
                component="img"
                height="140"
                image={images[carousel.id] || 'https://via.placeholder.com/300'}
                alt={carousel.title}
              />
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  {carousel.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" mb={1}>
                  {carousel.description}
                </Typography>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                  <Chip
                    label={carousel.enabled ? 'Habilitado' : 'Deshabilitado'}
                    color={carousel.enabled ? 'success' : 'default'}
                    size="small"
                  />
                  <Box>
                    <Typography variant="body2">Inicio: {carousel.startDate ? new Date(carousel.startDate).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '-') : 'N/A'}</Typography>
                    <Typography variant="body2">Fin: {carousel.endDate ? new Date(carousel.endDate).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '-') : 'N/A'}</Typography>
                  </Box>
                </Box>
                <Box display="flex" gap={1}>
                  <IconButton size="small" component={Link} to={`/admin/carousel/${carousel.id}/edit`} color="primary">
                    <EditIcon />
                  </IconButton>
                  <IconButton size="small" color="error" onClick={() => handleDelete(carousel.id)}>
                    <DeleteIcon />
                  </IconButton>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Pagination */}
      <Box display="flex" justifyContent="center" mt={3}>
        <Pagination
          count={Math.ceil(total / limit)}
          page={page}
          onChange={handlePageChange}
          color="primary"
        />
      </Box>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="modal show d-block" tabIndex="-1">
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Confirmar Eliminación</h5>
                <button type="button" className="btn-close" onClick={() => closeDeleteModal()}></button>
              </div>
              <div className="modal-body">
                <p>¿Estás seguro de que quieres eliminar esta promoción?</p>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={closeDeleteModal}>Cancelar</button>
                <button type="button" className="btn btn-danger" onClick={confirmDelete}>Eliminar</button>
              </div>
            </div>
          </div>
        </div>
      )}
      {showDeleteModal && <div className="modal-backdrop fade show" onClick={closeDeleteModal}></div>}
    </Box>
  );
};

export default PromotionCarouselAdmin;