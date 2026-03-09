import React, { useState, useEffect, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { setProducts, deleteProduct } from '../../actions/productActions';
import api from '../../services/api';

const ProductAdmin = () => {
  const dispatch = useDispatch();
  const { products } = useSelector(state => state.products);
  const [showModal, setShowModal] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);

  const fetchProducts = useCallback(async () => {
    try {
      const data = await api.get('/products');
      dispatch(setProducts(data));
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  }, [dispatch]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleDelete = (id) => {
    setProductToDelete(id);
    setShowModal(true);
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/products/${productToDelete}`);
      dispatch(deleteProduct(productToDelete));
      setShowModal(false);
      setProductToDelete(null);
    } catch (error) {
      console.error('Error deleting product:', error);
      setShowModal(false);
      setProductToDelete(null);
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setProductToDelete(null);
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="mb-0">Gestión de Productos</h2>
        <Link to="/admin/products/create" className="btn btn-primary">
          Agregar Producto
        </Link>
      </div>
      <table className="table table-striped">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>Precio</th>
            <th>Stock</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {products.map(product => (
            <tr key={product.id}>
              <td>{product.id}</td>
              <td>{product.name}</td>
              <td>${product.price}</td>
              <td>{product.stock}</td>
              <td>
                <Link to={`/admin/products/${product.id}/edit`} className="btn btn-sm me-2" title="Edit">
                  <i className="bi bi-pencil text-info"></i>
                </Link>
                <Link to={`/admin/products/${product.id}/gallery`} className="btn btn-sm me-2" title="Gallery">
                  <i className="bi bi-images text-primary"></i>
                </Link>
                <button className="btn btn-sm" onClick={() => handleDelete(product.id)} title="Delete">
                  <i className="bi bi-trash text-danger"></i>
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Bootstrap Modal for Delete Confirmation */}
      <div className={`modal fade ${showModal ? 'show' : ''}`} style={{ display: showModal ? 'block' : 'none' }} tabIndex="-1">
        <div className="modal-dialog">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Confirmar Eliminación</h5>
              <button type="button" className="btn-close" onClick={closeModal}></button>
            </div>
            <div className="modal-body">
              <p>¿Estás seguro de que quieres eliminar este producto?</p>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={closeModal}>Cancelar</button>
              <button type="button" className="btn btn-danger" onClick={confirmDelete}>Eliminar</button>
            </div>
          </div>
        </div>
      </div>
      {showModal && <div className="modal-backdrop fade show" onClick={closeModal}></div>}

    </div>
  );
};

export default ProductAdmin;