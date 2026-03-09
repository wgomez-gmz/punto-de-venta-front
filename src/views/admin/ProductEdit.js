import React, { useState, useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { updateProduct } from '../../actions/productActions';
import { fetchCategories } from '../../actions/categoryActions';
import { getProductById } from '../../services/apiFunctions';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { TextField } from '@mui/material';
import dayjs from 'dayjs';

const ProductEdit = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();
  const { token } = useSelector(state => state.user);
  const { categories } = useSelector(state => state.categories);
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    discountedPrice: '',
    discountStartDate: '',
    discountEndDate: '',
    sku: '',
    gtin: '',
    categories: [],
    stock: '',
    shortDescription: '',
    completeDescription: '',
  });
  const [activeTab, setActiveTab] = useState('general');
  const [showDiscountDates, setShowDiscountDates] = useState(false);
  const [attributes, setAttributes] = useState([]);
  const [variations, setVariations] = useState([]);
  const [editingVariation, setEditingVariation] = useState(null);
  const [showVariationDiscountDates, setShowVariationDiscountDates] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editorModes, setEditorModes] = useState({
    shortDescription: 'visual',
    completeDescription: 'visual',
  });
  const visualRefs = useRef({
    shortDescription: null,
    completeDescription: null,
  });
  const htmlRefs = useRef({
    shortDescription: null,
    completeDescription: null,
  });
  const [editorContents, setEditorContents] = useState({
    shortDescription: '',
    completeDescription: '',
  });

  useEffect(() => {
    if (categories.length === 0) {
      dispatch(fetchCategories(token));
    }
  }, [dispatch, token, categories.length]);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const product = await getProductById(id, token);
        setFormData({
          name: product.name || '',
          price: product.price ? product.price.toString() : '',
          discountedPrice: product.discountedPrice ? product.discountedPrice.toString() : '',
          discountStartDate: product.discountStartDate || '',
          discountEndDate: product.discountEndDate || '',
          sku: product.sku || '',
          gtin: product.gtin || '',
          categories: product.categories || [],
          stock: product.stock ? product.stock.toString() : '',
          shortDescription: product.shortDescription || '',
          completeDescription: product.completeDescription || '',
        });
        setShowDiscountDates(product.discountScheduled || false);
        setAttributes(product.attributes || []);
        setVariations(product.variations || []);
        setEditorContents({
          shortDescription: product.shortDescription || '',
          completeDescription: product.completeDescription || '',
        });
      } catch (error) {
        console.error('Error fetching product:', error);
      }
    };
    if (id) {
      fetchProduct();
    }
  }, [id, token]);

  useEffect(() => {
    if (editorModes.shortDescription === 'visual' && visualRefs.current.shortDescription) {
      visualRefs.current.shortDescription.innerHTML = formData.shortDescription;
    }
    if (editorModes.shortDescription === 'html' && htmlRefs.current.shortDescription) {
      htmlRefs.current.shortDescription.value = formData.shortDescription;
    }
  }, [editorModes.shortDescription, formData.shortDescription]);

  useEffect(() => {
    if (editorModes.completeDescription === 'visual' && visualRefs.current.completeDescription) {
      visualRefs.current.completeDescription.innerHTML = formData.completeDescription;
    }
    if (editorModes.completeDescription === 'html' && htmlRefs.current.completeDescription) {
      htmlRefs.current.completeDescription.value = formData.completeDescription;
    }
  }, [editorModes.completeDescription, formData.completeDescription]);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Removed handleEditorChange as we update formData only on mode switch or submit

  const toggleEditorMode = (field) => {
    const newMode = editorModes[field] === 'visual' ? 'html' : 'visual';
    setEditorModes(prev => ({
      ...prev,
      [field]: newMode
    }));
    if (newMode === 'html') {
      // Switching to HTML, update formData from visual
      setFormData(prev => ({ ...prev, [field]: visualRefs.current[field].innerHTML }));
      // value will be set by useEffect
    } else {
      // Switching to visual, update formData from html
      setFormData(prev => ({ ...prev, [field]: htmlRefs.current[field].value }));
      // sync to visual content
      const content = formData[field] || '';
      setEditorContents(prev => ({ ...prev, [field]: content }));
    }
  };

  const executeCommand = (command, value = null) => {
    document.execCommand(command, false, value);
  };

  const addAttribute = () => {
    setAttributes([...attributes, { name: '', visible: false, value: '', usedInVariations: false }]);
  };

  const updateAttribute = (index, field, value) => {
    const newAttributes = [...attributes];
    newAttributes[index][field] = value;
    setAttributes(newAttributes);
  };

  const removeAttribute = (index) => {
    setAttributes(attributes.filter((_, i) => i !== index));
  };

  const cartesian = (...arrays) => arrays.reduce((acc, curr) => acc.flatMap(a => curr.map(b => [...a, b])), [[]]);

  const generateVariations = () => {
    const attrValues = attributes
      .filter(attr => attr.usedInVariations && attr.value.trim() !== '')
      .map(attr => attr.value.split(',').map(v => `${attr.name}: ${v.trim()}`));
    if (attrValues.length === 0) return;
    const combos = cartesian(...attrValues);
    const newVariations = combos.map(combo => ({
      combination: combo.join(' + '),
      stock: 0,
      sku: '',
      price: '',
      discountedPrice: '',
      discountStartDate: '',
      discountEndDate: ''
    }));
    setVariations(newVariations);
  };

  const removeVariation = (index) => {
    setVariations(variations.filter((_, i) => i !== index));
  };

  const updateVariation = (index, field, value) => {
    const newVariations = [...variations];
    newVariations[index][field] = value;
    setVariations(newVariations);
  };

  const renderHtmlEditor = (field, label) => {
    const isVisual = editorModes[field] === 'visual';
    return (
      <div className="mb-3">
        <label className="form-label">{label}</label>
        <div className="mb-2 d-flex gap-1">
          <button
            type="button"
            className={`btn btn-sm ${isVisual ? 'btn-primary' : 'btn-outline-secondary'}`}
            onClick={() => toggleEditorMode(field)}
          >
            {isVisual ? 'Visual' : 'HTML'}
          </button>
          {isVisual && (
            <>
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => executeCommand('bold')} title="Negrita">
                <strong>B</strong>
              </button>
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => executeCommand('italic')} title="Cursiva">
                <em>I</em>
              </button>
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => executeCommand('underline')} title="Subrayado">
                <u>U</u>
              </button>
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => executeCommand('insertUnorderedList')} title="Lista con Viñetas">
                • Lista
              </button>
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => executeCommand('insertOrderedList')} title="Lista Numerada">
                1. Lista
              </button>
            </>
          )}
        </div>
        {isVisual ? (
          <div
            ref={el => visualRefs.current[field] = el}
            contentEditable
            suppressContentEditableWarning={true}
            className="form-control"
            style={{ minHeight: '150px', border: '1px solid #ced4da', borderRadius: '0.375rem', padding: '0.375rem 0.75rem', direction: 'ltr', textAlign: 'left' }}
          />
        ) : (
          <textarea
            ref={el => htmlRefs.current[field] = el}
            className="form-control"
            rows="6"
            style={{ direction: 'ltr', textAlign: 'left' }}
          />
        )}
      </div>
    );
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Update formData with current editor content
      const currentShortDescription = editorModes.shortDescription === 'visual' ? visualRefs.current.shortDescription.innerHTML : htmlRefs.current.shortDescription.value;
      const currentCompleteDescription = editorModes.completeDescription === 'visual' ? visualRefs.current.completeDescription.innerHTML : htmlRefs.current.completeDescription.value;
      const updatedFormData = {
        ...formData,
        shortDescription: currentShortDescription,
        completeDescription: currentCompleteDescription,
      };
      const productData = {
        ...updatedFormData,
        price: parseFloat(updatedFormData.price),
        discountedPrice: updatedFormData.discountedPrice ? parseFloat(updatedFormData.discountedPrice) : 0,
        discountStartDate: updatedFormData.discountStartDate || '',
        discountEndDate: updatedFormData.discountEndDate || '',
        discountScheduled: showDiscountDates,
        sku: updatedFormData.sku || '',
        gtin: updatedFormData.gtin || '',
        attributes: attributes,
        variations: variations.map(v => ({
          ...v,
          discountScheduled: !!(v.discountStartDate && v.discountEndDate),
          discountStartDate: v.discountStartDate || '',
          discountEndDate: v.discountEndDate || '',
          sku: v.sku || '',
          price: v.price ? parseFloat(v.price) : 0,
          discountedPrice: v.discountedPrice ? parseFloat(v.discountedPrice) : 0,
          stock: v.stock ? parseInt(v.stock) : 0
        })),
        categories: updatedFormData.categories,
        stock: parseInt(updatedFormData.stock),
      };
      await dispatch(updateProduct(id, productData, token));
      navigate('/admin/products');
    } catch (error) {
      console.error('Error updating product:', error);
    }
  };


  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <div className="container mt-5">
      <div className="d-flex align-items-center mb-3">
        <Link to="/admin/products" className="btn btn-link p-0 me-2">
          <i className="bi bi-arrow-left fs-4"></i>
        </Link>
        <h2 className="mb-0">Editar Producto</h2>
      </div>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label">Nombre</label>
          <input
            type="text"
            className="form-control"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            required
          />
        </div>
        {renderHtmlEditor('completeDescription', 'Descripción Completa')}
        <div className="row mt-4">
          <div className="col-md-3">
            <nav>
              <div className="nav nav-pills flex-column" role="tablist">
                <button
                  type="button"
                  className={`nav-link ${activeTab === 'general' ? 'active' : ''}`}
                  onClick={() => setActiveTab('general')}
                >
                  General
                </button>
                <button
                  type="button"
                  className={`nav-link ${activeTab === 'inventario' ? 'active' : ''}`}
                  onClick={() => setActiveTab('inventario')}
                >
                  Inventario
                </button>
                <button
                  type="button"
                  className={`nav-link ${activeTab === 'atributos' ? 'active' : ''}`}
                  onClick={() => setActiveTab('atributos')}
                >
                  Atributos
                </button>
                <button
                  type="button"
                  className={`nav-link ${activeTab === 'categorias' ? 'active' : ''}`}
                  onClick={() => setActiveTab('categorias')}
                >
                  Categorias
                </button>
                <button
                  type="button"
                  className={`nav-link ${activeTab === 'variaciones' ? 'active' : ''}`}
                  onClick={() => setActiveTab('variaciones')}
                >
                  Variaciones
                </button>
              </div>
            </nav>
          </div>
          <div className="col-md-9">
            <div className="tab-content">
              {activeTab === 'general' && (
                <div className="tab-pane active">
                  <div className="mb-3">
                    <label className="form-label">Precio</label>
                    <input
                      type="number"
                      step="0.01"
                      className="form-control"
                      name="price"
                      value={formData.price}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Precio Rebajado</label>
                    <input
                      type="number"
                      step="0.01"
                      className="form-control"
                      name="discountedPrice"
                      value={formData.discountedPrice}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="mb-3">
                    <span
                      style={{ cursor: 'pointer', color: 'blue', textDecoration: 'underline' }}
                      onClick={() => setShowDiscountDates(!showDiscountDates)}
                    >
                      Programar
                    </span>
                    {showDiscountDates && (
                      <div className="mt-2 p-3 ">
                        <div className="mb-3">
                          <DatePicker
                            label="Fecha Desde"
                            format="DD/MM/YYYY"
                            value={formData.discountStartDate ? dayjs(formData.discountStartDate, 'DD/MM/YYYY') : null}
                            onChange={(newValue) => {
                              setFormData({ ...formData, discountStartDate: newValue ? newValue.format('DD/MM/YYYY') : '' });
                            }}
                            renderInput={(params) => <TextField {...params} fullWidth />}
                          />
                        </div>
                        <div className="mb-3">
                          <DatePicker
                            label="Fecha Hasta"
                            format="DD/MM/YYYY"
                            value={formData.discountEndDate ? dayjs(formData.discountEndDate, 'DD/MM/YYYY') : null}
                            onChange={(newValue) => {
                              setFormData({ ...formData, discountEndDate: newValue ? newValue.format('DD/MM/YYYY') : '' });
                            }}
                            renderInput={(params) => <TextField {...params} fullWidth />}
                          />
                        </div>
                        <span
                          style={{ cursor: 'pointer', color: 'red', textDecoration: 'underline' }}
                          onClick={() => {
                            setShowDiscountDates(false);
                            setFormData(prev => ({ ...prev, discountStartDate: '', discountEndDate: '' }));
                          }}
                        >
                          Cancelar
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}
              {activeTab === 'inventario' && (
                <div className="tab-pane active">
                  <div className="mb-3">
                    <label className="form-label">SKU</label>
                    <input
                      type="text"
                      className="form-control"
                      name="sku"
                      value={formData.sku}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">GTIN, UPC, EAN, or ISBN</label>
                    <input
                      type="text"
                      className="form-control"
                      name="gtin"
                      value={formData.gtin}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Stock</label>
                    <input
                      type="number"
                      className="form-control"
                      name="stock"
                      value={formData.stock}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>
              )}
              {activeTab === 'atributos' && (
                <div className="tab-pane active">
                  <button type="button" className="btn btn-secondary mb-3" onClick={addAttribute}>
                    Añadir Nuevo
                  </button>
                  {attributes.map((attr, index) => (
                    <div key={attr.id || index} className="mb-3 border p-3 rounded">
                      <div className="row">
                        <div className="col-md-4">
                          <div className="mb-2">
                            <label className="form-label">Nombre</label>
                            <input
                              type="text"
                              className="form-control"
                              value={attr.name}
                              onChange={(e) => updateAttribute(index, 'name', e.target.value)}
                            />
                          </div>
                          <div className="form-check mb-2">
                            <input
                              type="checkbox"
                              className="form-check-input"
                              id={`edit-attr-visible-${index}`}
                              checked={attr.visible}
                              onChange={(e) => updateAttribute(index, 'visible', e.target.checked)}
                            />
                            <label className="form-check-label" htmlFor={`edit-attr-visible-${index}`}>
                              Visible en la página de productos
                            </label>
                          </div>
                          <div className="form-check">
                            <input
                              type="checkbox"
                              className="form-check-input"
                              id={`edit-attr-variations-${index}`}
                              checked={attr.usedInVariations}
                              onChange={(e) => updateAttribute(index, 'usedInVariations', e.target.checked)}
                            />
                            <label className="form-check-label" htmlFor={`edit-attr-variations-${index}`}>
                              Usado en variaciones
                            </label>
                          </div>
                        </div>
                        <div className="col-md-7">
                          <label className="form-label">Valor(es):</label>
                          <textarea
                            className="form-control"
                            rows="3"
                            value={attr.value}
                            placeholder={attr.usedInVariations ? 'Introduce las opciones entre las que podrán elegir los clientes, por ejemplo, "Azul" o "Talla L". Utiliza "," para separar las distintas opciones.' : 'Introduce un texto descriptivo. Utiliza «,» para separar los distintos valores.'}
                            onChange={(e) => updateAttribute(index, 'value', e.target.value)}
                          />
                        </div>
                        <div className="col-md-1 d-flex align-items-center">
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => removeAttribute(index)}
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {activeTab === 'categorias' && (
                <div className="tab-pane active">
                  <div className="mb-3">
                    <label className="form-label">Categorías</label>
                    <div>
                      {categories.map(category => (
                        <div key={category.id} className="form-check">
                          <input
                            type="checkbox"
                            className="form-check-input"
                            id={`edit-category-${category.id}`}
                            checked={formData.categories.includes(category.id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setFormData(prev => ({ ...prev, categories: [...prev.categories, category.id] }));
                              } else {
                                setFormData(prev => ({ ...prev, categories: prev.categories.filter(id => id !== category.id) }));
                              }
                            }}
                          />
                          <label className="form-check-label" htmlFor={`edit-category-${category.id}`}>
                            {category.name}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
              {activeTab === 'variaciones' && (
                <div className="tab-pane active">
                  <button type="button" className="btn btn-primary mb-3" onClick={generateVariations}>
                    Generar Combinaciones
                  </button>
                  {variations.length > 0 && (
                    <div>
                      <table className="table table-striped">
                        <thead>
                          <tr>
                            <th>Combinación</th>
                            <th>Stock</th>
                            <th>Acciones</th>
                          </tr>
                        </thead>
                        <tbody>
                          {variations.map((variation, index) => (
                            <tr key={variation.id || index}>
                              <td>{variation.combination}</td>
                              <td>{variation.stock}</td>
                              <td>
                                <i
                                  className="bi bi-pencil me-3"
                                  style={{ cursor: 'pointer', color: 'blue', fontSize: '1.2em' }}
                                  onClick={() => {
                                    setEditingVariation(index);
                                    setShowVariationDiscountDates(variations[index].discountScheduled || false);
                                    setShowEditModal(true);
                                  }}
                                  title="Editar"
                                ></i>
                                <i
                                  className="bi bi-trash"
                                  style={{ cursor: 'pointer', color: 'red', fontSize: '1.2em' }}
                                  onClick={() => removeVariation(index)}
                                  title="Eliminar"
                                ></i>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
        {renderHtmlEditor('shortDescription', 'Descripción Corta')}
        <button type="submit" className="btn btn-primary mt-3">Actualizar Producto</button>
      </form>

      {/* Modal for editing variation */}
      <div className={`modal ${showEditModal ? 'show' : ''}`} style={{ display: showEditModal ? 'block' : 'none' }} tabIndex="-1">
        <div className="modal-dialog modal-lg">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Editar Combinación: {editingVariation !== null ? variations[editingVariation].combination : ''}</h5>
              <button type="button" className="btn-close" onClick={() => setShowEditModal(false)}></button>
            </div>
            <div className="modal-body">
              {editingVariation !== null && (
                <div className="row">
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label">Precio</label>
                      <input
                        type="number"
                        step="0.01"
                        className="form-control"
                        value={variations[editingVariation].price}
                        onChange={(e) => updateVariation(editingVariation, 'price', e.target.value)}
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Stock</label>
                      <input
                        type="number"
                        className="form-control"
                        value={variations[editingVariation].stock}
                        onChange={(e) => updateVariation(editingVariation, 'stock', parseInt(e.target.value) || 0)}
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">SKU</label>
                      <input
                        type="text"
                        className="form-control"
                        value={variations[editingVariation].sku}
                        onChange={(e) => updateVariation(editingVariation, 'sku', e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label">Precio Rebajado</label>
                      <input
                        type="number"
                        step="0.01"
                        className="form-control"
                        value={variations[editingVariation].discountedPrice}
                        onChange={(e) => updateVariation(editingVariation, 'discountedPrice', e.target.value)}
                      />
                    </div>
                    <div className="mb-3">
                      <span
                        style={{ cursor: 'pointer', color: 'blue', textDecoration: 'underline' }}
                        onClick={() => setShowVariationDiscountDates(!showVariationDiscountDates)}
                      >
                        Programar
                      </span>
                      {showVariationDiscountDates && (
                        <div className="mt-2">
                          <div className="mb-3">
                            <DatePicker
                              label="Fecha Desde"
                              format="DD/MM/YYYY"
                              value={variations[editingVariation].discountStartDate ? dayjs(variations[editingVariation].discountStartDate, 'DD/MM/YYYY') : null}
                              onChange={(newValue) => updateVariation(editingVariation, 'discountStartDate', newValue ? newValue.format('DD/MM/YYYY') : '')}
                              renderInput={(params) => <TextField {...params} fullWidth />}
                            />
                          </div>
                          <div className="mb-3">
                            <DatePicker
                              label="Fecha Hasta"
                              format="DD/MM/YYYY"
                              value={variations[editingVariation].discountEndDate ? dayjs(variations[editingVariation].discountEndDate, 'DD/MM/YYYY') : null}
                              onChange={(newValue) => updateVariation(editingVariation, 'discountEndDate', newValue ? newValue.format('DD/MM/YYYY') : '')}
                              renderInput={(params) => <TextField {...params} fullWidth />}
                            />
                          </div>
                          <span
                            style={{ cursor: 'pointer', color: 'red', textDecoration: 'underline' }}
                            onClick={() => {
                              setShowVariationDiscountDates(false);
                              updateVariation(editingVariation, 'discountStartDate', '');
                              updateVariation(editingVariation, 'discountEndDate', '');
                            }}
                          >
                            Cancelar
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setShowEditModal(false)}>Cerrar</button>
            </div>
          </div>
        </div>
      </div>
      {showEditModal && <div className="modal-backdrop show"></div>}
      </div>
    </LocalizationProvider>
  );
};

export default ProductEdit;