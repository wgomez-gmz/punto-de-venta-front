import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { updateProduct } from '../../actions/productActions';
import { getProductImages, updateProductImages, addProductImages, deleteProductImage } from '../../services/apiFunctions';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3000';

const SortableItem = ({ id, image, onToggleDisable, onDelete, deleting }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    setActivatorNodeRef,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} className="position-relative mb-3">
      <img
        src={image.url}
        alt={`Product ${id}`}
        className={`${!image.enabled ? 'opacity-50' : ''}`}
        style={{ width: '100%', height: '200px', objectFit: 'cover' }}
      />
      <button
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        type="button"
        className="btn btn-sm btn-light position-absolute"
        style={{ top: '5px', left: '5px', zIndex: 10 }}
        title="Drag to reorder"
      >
        <i className="bi bi-grip-vertical"></i>
      </button>
      <div className="position-absolute d-flex gap-1" style={{ top: '5px', right: '5px', zIndex: 10 }}>
        <button
          type="button"
          className="btn btn-sm"
          onClick={() => onToggleDisable(id)}
          title={image.enabled ? 'Disable' : 'Enable'}
        >
          <i className={`bi ${image.enabled ? 'bi-eye text-warning' : 'bi-eye-slash text-success'}`}></i>
        </button>
        <button
          type="button"
          className="btn btn-sm"
          onClick={() => onDelete(id)}
          title="Delete"
          disabled={deleting}
        >
          <i className="bi bi-trash text-danger"></i>
        </button>
      </div>
    </div>
  );
};

const ProductGallery = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();
  const { token } = useSelector(state => state.user);
  const [images, setImages] = useState([]);
  const [pendingFiles, setPendingFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [imageToDelete, setImageToDelete] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    const fetchImages = async () => {
      try {
        const imagesData = await getProductImages(id, token);
        const productImages = (imagesData || []).map((img) => ({
          id: img.id,
          attachmentId: img.attachmentId,
          url: `${API_BASE_URL}${img.attachment.url}`,
          enabled: img.enabled !== null ? img.enabled : true,
          order: img.order || 0,
          type: 'existing',
        })).sort((a, b) => a.order - b.order);
        setImages(productImages);
      } catch (error) {
        console.error('Error fetching images:', error);
      } finally {
        setLoading(false);
      }
    };
    if (id) {
      fetchImages();
    }
  }, [id, token]);

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setPendingFiles(files);
  };

  const handleUploadPending = async () => {
    if (pendingFiles.length === 0) return;
    const base64Images = await Promise.all(pendingFiles.map(convertToBase64));
    await addProductImages(id, { images: base64Images }, token);
    // Refetch images to update the grid
    const imagesData = await getProductImages(id, token);
    const productImages = (imagesData || []).map((img) => ({
      id: img.id,
      attachmentId: img.attachmentId,
      url: `${API_BASE_URL}${img.attachment.url}`,
      enabled: img.enabled !== null ? img.enabled : true,
      order: img.order || 0,
      type: 'existing',
    })).sort((a, b) => a.order - b.order);
    setImages(productImages);
    setPendingFiles([]);
  };

  const handleToggleDisable = (imageId) => {
    setImages(prev => prev.map(img =>
      img.id === imageId ? { ...img, enabled: !img.enabled } : img
    ));
  };

  const handleDelete = (imageId) => {
    setImageToDelete(imageId);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!imageToDelete || deleting) return;
    setDeleting(true);
    setDeleteModalOpen(false);
    try {
      await deleteProductImage(id, imageToDelete, token);
      setImages(prev => prev.filter(img => img.id !== imageToDelete));
    } catch (error) {
      console.error('Error deleting image:', error);
    } finally {
      setDeleting(false);
      setImageToDelete(null);
    }
  };

  const cancelDelete = () => {
    setDeleteModalOpen(false);
    setImageToDelete(null);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;

    if (active.id !== over.id) {
      setImages((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);

        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = error => reject(error);
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // Prepare the images array for update
      const imagesData = images.map((img, index) => ({
        attachmentId: img.attachmentId,
        order: index,
        enabled: img.enabled,
        isMain: index === 0,
      }));

      await updateProductImages(id, imagesData, token);
      navigate('/admin/products');
    } catch (error) {
      console.error('Error saving gallery:', error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div>Cargando...</div>;

  return (
    <div className="container mt-5">
      <div className="d-flex align-items-center mb-3">
        <Link to="/admin/products" className="btn btn-link p-0 me-2">
          <i className="bi bi-arrow-left fs-4"></i>
        </Link>
        <h2 className="mb-0">Galería de Producto</h2>
      </div>
      <div className="mb-3">
        <label className="form-label">Seleccionar Imágenes para Subir</label>
        <div className="d-flex gap-2">
          <input
            id="file-input"
            type="file"
            hidden
            multiple
            accept="image/*"
            onChange={handleImageChange}
          />
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={() => document.getElementById('file-input').click()}
          >
            Seleccionar Archivos
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleUploadPending}
            disabled={pendingFiles.length === 0}
          >
            Subir
          </button>
        </div>
        {pendingFiles.length > 0 && (
          <div className="mt-2">
            <small className="text-muted">Archivos seleccionados: {pendingFiles.map(f => f.name).join(', ')}</small>
          </div>
        )}
      </div>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={images.map(img => img.id)} strategy={verticalListSortingStrategy}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
            {images.map((image) => (
              <SortableItem
                key={image.id}
                id={image.id}
                image={image}
                onToggleDisable={handleToggleDisable}
                onDelete={handleDelete}
                deleting={deleting}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
      <button
        className="btn btn-primary mt-3"
        onClick={handleSave}
        disabled={saving}
      >
        {saving ? 'Guardando...' : 'Guardar Galería'}
      </button>

      {/* Delete Confirmation Modal */}
      <div className={`modal fade ${deleteModalOpen ? 'show' : ''}`} style={{ display: deleteModalOpen ? 'block' : 'none' }} tabIndex="-1">
        <div className="modal-dialog">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Confirmar Eliminación</h5>
              <button type="button" className="btn-close" onClick={cancelDelete}></button>
            </div>
            <div className="modal-body">
              <p>¿Está seguro de que desea eliminar esta imagen? Esta acción no se puede deshacer.</p>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={cancelDelete}>Cancelar</button>
              <button type="button" className="btn btn-danger" onClick={confirmDelete}>Eliminar</button>
            </div>
          </div>
        </div>
      </div>
      {deleteModalOpen && <div className="modal-backdrop fade show"></div>}
    </div>
  );
};

export default ProductGallery;
