import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  TextField,
  Switch,
  FormControlLabel,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  IconButton,
  Chip,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  FormGroup,
  Checkbox,
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { fetchForm, updateFormField, createFormField, deleteFormField, createFormFieldOption, updateFormFieldOption, deleteFormFieldOption } from '../../actions/formActions';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { SortableContext, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';

const ContactFormAdmin = () => {
  const dispatch = useDispatch();
  const { form } = useSelector(state => state.forms);
  const { token } = useSelector(state => state.user);
  const [editingField, setEditingField] = useState(null);
  const [fieldDialogOpen, setFieldDialogOpen] = useState(false);
  const [optionDialogOpen, setOptionDialogOpen] = useState(false);
  const [selectedField, setSelectedField] = useState(null);
  const [fieldForm, setFieldForm] = useState({
    etiqueta: '',
    tipo: 'text',
    placeholder: '',
    requerido: false,
    orden: 1,
    layoutSpan: 'full',
    visible: true,
  });
  const [optionForm, setOptionForm] = useState({
    etiqueta: '',
    valor: '',
    orden: 1,
    activo: true,
  });
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewData, setPreviewData] = useState({});

  useEffect(() => {
    if (token) {
      dispatch(fetchForm('checkout_contact_form', token));
    }
  }, [dispatch, token]);

  const handleFieldEdit = (field) => {
    setEditingField(field);
    setFieldForm({
      etiqueta: field.etiqueta,
      tipo: field.tipo,
      placeholder: field.placeholder || '',
      requerido: field.requerido,
      orden: field.orden,
      layoutSpan: field.layoutSpan,
      visible: field.visible,
    });
    setFieldDialogOpen(true);
  };

  const handleFieldCreate = () => {
    setEditingField(null);
    setFieldForm({
      etiqueta: '',
      tipo: 'text',
      placeholder: '',
      requerido: false,
      orden: form?.campoFormularios?.length + 1 || 1,
      layoutSpan: 'full',
      visible: true,
    });
    setFieldDialogOpen(true);
  };

  const handleFieldSave = async () => {
    if (editingField) {
      await dispatch(updateFormField(editingField.id, { ...fieldForm }, token));
    } else {
      await dispatch(createFormField(form.id, { ...fieldForm }, token));
    }
    // Refresh form data after creating or updating a field
    dispatch(fetchForm('checkout_contact_form', token));
    setFieldDialogOpen(false);
    setEditingField(null);
  };

  const handleFieldDelete = async (fieldId) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este campo?')) {
      await dispatch(deleteFormField(fieldId, token));
      // Refresh form data after deleting a field
      dispatch(fetchForm('checkout_contact_form', token));
    }
  };

  const handleOptionCreate = (field) => {
    setSelectedField(field);
    setOptionForm({
      etiqueta: '',
      valor: '',
      orden: field.opcionCampos?.length + 1 || 1,
      activo: true,
    });
    setOptionDialogOpen(true);
  };

  const handleOptionEdit = (field, option) => {
    setSelectedField(field);
    setEditingField(option);
    setOptionForm({
      etiqueta: option.etiqueta,
      valor: option.valor,
      orden: option.orden,
      activo: option.activo,
    });
    setOptionDialogOpen(true);
  };

  const handleOptionSave = async () => {
    if (editingField && selectedField) {
      await dispatch(updateFormFieldOption(editingField.id, { ...optionForm }, token));
    } else if (selectedField) {
      await dispatch(createFormFieldOption(selectedField.id, { ...optionForm }, token));
    }
    setOptionDialogOpen(false);
    setEditingField(null);
    // Refresh form data after option changes
    dispatch(fetchForm('checkout_contact_form', token));
  };

  const handleOptionDelete = async (optionId) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar esta opción?')) {
      await dispatch(deleteFormFieldOption(optionId, token));
      // Refresh form data after deleting an option
      dispatch(fetchForm('checkout_contact_form', token));
    }
  };

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = async (event) => {
    const { active, over } = event;

    if (active.id !== over.id) {
      const oldIndex = form.campoFormularios.findIndex((item) => item.id === active.id);
      const newIndex = form.campoFormularios.findIndex((item) => item.id === over.id);

      const newItems = arrayMove(form.campoFormularios, oldIndex, newIndex);

      // Update order numbers
      const updatedItems = newItems.map((item, index) => ({
        ...item,
        orden: index + 1,
      }));

      // Update each field with new order
      for (const item of updatedItems) {
        const originalItem = form.campoFormularios.find(f => f.id === item.id);
        if (item.orden !== originalItem?.orden) {
          await dispatch(updateFormField(item.id, { orden: item.orden }, token));
        }
      }

      // Refresh form data
      dispatch(fetchForm('checkout_contact_form', token));
    }
  };

  const SortableItem = ({ field, index }) => {
    const {
      attributes,
      listeners,
      setNodeRef,
      transform,
      transition,
    } = useSortable({ id: field.id });

    const style = {
      transform: CSS.Transform.toString(transform),
      transition,
    };

    return (
      <Box ref={setNodeRef} style={style} sx={{ mb: 2 }}>
        <Accordion>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Box display="flex" alignItems="center" width="100%">
              <Box {...attributes} {...listeners} sx={{ mr: 1, cursor: 'grab' }}>
                <DragIndicatorIcon />
              </Box>
              <Typography variant="h6" sx={{ flexGrow: 1 }}>
                {field.etiqueta}
              </Typography>
              <Chip
                label={renderFieldType(field.tipo)}
                size="small"
                sx={{ mr: 1 }}
              />
              <Chip
                label={field.layoutSpan === 'half' ? 'Mitad' : 'Completo'}
                size="small"
                color={field.layoutSpan === 'half' ? 'primary' : 'secondary'}
                sx={{ mr: 1 }}
              />
              {field.requerido && (
                <Chip label="Requerido" size="small" color="error" sx={{ mr: 1 }} />
              )}
              {!field.visible && (
                <Chip label="Oculto" size="small" color="warning" />
              )}
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            <Box mb={2}>
              <Typography variant="body2" color="textSecondary">
                Tipo: {renderFieldType(field.tipo)} | Orden: {field.orden}
              </Typography>
              {field.placeholder && (
                <Typography variant="body2" color="textSecondary">
                  Placeholder: {field.placeholder}
                </Typography>
              )}
            </Box>

            {(field.tipo === 'select' || field.tipo === 'checkbox') && (
              <Box mb={2}>
                <Typography variant="h6" mb={1}>Opciones:</Typography>
                <List dense>
                  {field.opcionCampos?.map((option) => (
                    <ListItem key={option.id}>
                      <ListItemText
                        primary={option.etiqueta}
                        secondary={`Valor: ${option.valor}`}
                      />
                      <ListItemSecondaryAction>
                        <IconButton
                          edge="end"
                          onClick={() => handleOptionEdit(field, option)}
                        >
                          <EditIcon />
                        </IconButton>
                        <IconButton
                          edge="end"
                          onClick={() => handleOptionDelete(option.id)}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </ListItemSecondaryAction>
                    </ListItem>
                  ))}
                </List>
                <Button
                  size="small"
                  startIcon={<AddIcon />}
                  onClick={() => handleOptionCreate(field)}
                >
                  Agregar Opción
                </Button>
              </Box>
            )}

            <Box>
              <Button
                size="small"
                startIcon={<EditIcon />}
                onClick={() => handleFieldEdit(field)}
                sx={{ mr: 1 }}
              >
                Editar Campo
              </Button>
              <Button
                size="small"
                startIcon={<DeleteIcon />}
                color="error"
                onClick={() => handleFieldDelete(field.id)}
              >
                Eliminar Campo
              </Button>
            </Box>
          </AccordionDetails>
        </Accordion>
      </Box>
    );
  };

  const renderFieldType = (tipo) => {
    const types = {
      text: 'Texto',
      email: 'Email',
      textarea: 'Área de texto',
      select: 'Selección',
      checkbox: 'Casilla de verificación',
    };
    return types[tipo] || tipo;
  };

  if (!form) {
    return <Typography>Cargando formulario...</Typography>;
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">{form.nombre}</Typography>
        <Box>
          <Button
            variant="outlined"
            startIcon={<VisibilityIcon />}
            onClick={() => setPreviewOpen(true)}
            sx={{ mr: 1 }}
          >
            Vista Previa
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleFieldCreate}
          >
            Agregar Campo
          </Button>
        </Box>
      </Box>

      <Typography variant="body1" mb={3}>
        {form.descripcion}
      </Typography>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={form.campoFormularios?.map(field => field.id) || []}
          strategy={verticalListSortingStrategy}
        >
          {form.campoFormularios
            ?.sort((a, b) => a.orden - b.orden)
            .map((field, index) => (
              <SortableItem key={field.id} field={field} index={index} />
            ))}
        </SortableContext>
      </DndContext>

      {/* Field Dialog */}
      <Dialog open={fieldDialogOpen} onClose={() => setFieldDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingField ? 'Editar Campo' : 'Crear Campo'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Etiqueta"
                value={fieldForm.etiqueta}
                onChange={(e) => setFieldForm({ ...fieldForm, etiqueta: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Tipo</InputLabel>
                <Select
                  value={fieldForm.tipo}
                  label="Tipo"
                  onChange={(e) => setFieldForm({ ...fieldForm, tipo: e.target.value })}
                >
                  <MenuItem value="text">Texto</MenuItem>
                  <MenuItem value="email">Email</MenuItem>
                  <MenuItem value="textarea">Área de texto</MenuItem>
                  <MenuItem value="select">Selección</MenuItem>
                  <MenuItem value="checkbox">Casilla de verificación</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Placeholder"
                value={fieldForm.placeholder}
                onChange={(e) => setFieldForm({ ...fieldForm, placeholder: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="number"
                label="Orden"
                value={fieldForm.orden}
                onChange={(e) => setFieldForm({ ...fieldForm, orden: parseInt(e.target.value) })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Ancho</InputLabel>
                <Select
                  value={fieldForm.layoutSpan}
                  label="Ancho"
                  onChange={(e) => setFieldForm({ ...fieldForm, layoutSpan: e.target.value })}
                >
                  <MenuItem value="half">Mitad</MenuItem>
                  <MenuItem value="full">Completo</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControlLabel
                control={
                  <Switch
                    checked={fieldForm.requerido}
                    onChange={(e) => setFieldForm({ ...fieldForm, requerido: e.target.checked })}
                  />
                }
                label="Requerido"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControlLabel
                control={
                  <Switch
                    checked={fieldForm.visible}
                    onChange={(e) => setFieldForm({ ...fieldForm, visible: e.target.checked })}
                  />
                }
                label="Visible"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setFieldDialogOpen(false)}>Cancelar</Button>
          <Button onClick={handleFieldSave} variant="contained">
            {editingField ? 'Actualizar' : 'Crear'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Option Dialog */}
      <Dialog open={optionDialogOpen} onClose={() => setOptionDialogOpen(false)}>
        <DialogTitle>
          {editingField ? 'Editar Opción' : 'Crear Opción'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Etiqueta"
                value={optionForm.etiqueta}
                onChange={(e) => setOptionForm({ ...optionForm, etiqueta: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Valor"
                value={optionForm.valor}
                onChange={(e) => setOptionForm({ ...optionForm, valor: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                type="number"
                label="Orden"
                value={optionForm.orden}
                onChange={(e) => setOptionForm({ ...optionForm, orden: parseInt(e.target.value) })}
              />
            </Grid>
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={optionForm.activo}
                    onChange={(e) => setOptionForm({ ...optionForm, activo: e.target.checked })}
                  />
                }
                label="Activo"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOptionDialogOpen(false)}>Cancelar</Button>
          <Button onClick={handleOptionSave} variant="contained">
            {editingField ? 'Actualizar' : 'Crear'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog open={previewOpen} onClose={() => setPreviewOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          Vista Previa - {form?.nombre}
        </DialogTitle>
        <DialogContent>
          <Box component="form" sx={{ mt: 2 }}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
              {form?.campoFormularios
                ?.sort((a, b) => a.orden - b.orden)
                .filter(field => field.visible)
                .map((field) => (
                  <Box
                    key={field.id}
                    sx={{
                      flex: field.layoutSpan === 'half' ? '1 1 calc(50% - 16px)' : '1 1 100%',
                      minWidth: '280px',
                    }}
                  >
                    {field.tipo === 'text' && (
                      <TextField
                        fullWidth
                        label={field.etiqueta}
                        placeholder={field.placeholder}
                        required={field.requerido}
                        type="text"
                      />
                    )}
                    {field.tipo === 'email' && (
                      <TextField
                        fullWidth
                        label={field.etiqueta}
                        placeholder={field.placeholder}
                        required={field.requerido}
                        type="email"
                      />
                    )}
                    {field.tipo === 'textarea' && (
                      <TextField
                        fullWidth
                        label={field.etiqueta}
                        placeholder={field.placeholder}
                        required={field.requerido}
                        multiline
                        rows={3}
                      />
                    )}
                    {field.tipo === 'select' && (
                      <FormControl fullWidth required={field.requerido}>
                        <InputLabel>{field.etiqueta}</InputLabel>
                        <Select label={field.etiqueta}>
                          {field.opcionCampos?.map((option) => (
                            <MenuItem key={option.id} value={option.valor}>
                              {option.etiqueta}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    )}
                    {field.tipo === 'checkbox' && (
                      <FormGroup>
                        {field.opcionCampos?.map((option) => (
                          <FormControlLabel
                            key={option.id}
                            control={<Checkbox />}
                            label={option.etiqueta}
                          />
                        ))}
                      </FormGroup>
                    )}
                  </Box>
                ))}
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPreviewOpen(false)}>Cerrar</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ContactFormAdmin;