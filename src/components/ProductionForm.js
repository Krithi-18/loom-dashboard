import React, { useState, useEffect } from 'react';
import { productionAPI } from '../api';
import '../styles/ProductionForm.css';

const ProductionForm = () => {
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [quantity, setQuantity] = useState('');
  const [notes, setNotes] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const response = await productionAPI.availableProducts();
      if (response.products) {
        setProducts(response.products);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      setErrorMessage('Failed to load products');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!selectedProduct || !quantity) {
      setErrorMessage('Please select a product and enter quantity');
      return;
    }

    setLoading(true);
    try {
      const response = await productionAPI.start({
        productId: selectedProduct,
        quantityToProduce: parseInt(quantity),
        notes
      });

      setSuccessMessage('Production started successfully');
      setSelectedProduct('');
      setQuantity('');
      setNotes('');
    } catch (error) {
      setErrorMessage(error.response?.data?.message || 'Failed to start production');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="production-form-container">
      <h2>Start Production</h2>
      
      {errorMessage && <div className="alert alert-danger">{errorMessage}</div>}
      {successMessage && <div className="alert alert-success">{successMessage}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Product</label>
          <select
            value={selectedProduct}
            onChange={(e) => setSelectedProduct(e.target.value)}
            disabled={products.length === 0}
          >
            <option value="">Select a product</option>
            {products.map((product) => (
              <option key={product._id} value={product._id}>
                {product.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Quantity to Produce</label>
          <input
            type="number"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            min="1"
            placeholder="Enter quantity"
          />
        </div>

        <div className="form-group">
          <label>Notes</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional notes"
            rows="4"
          />
        </div>

        <button type="submit" disabled={loading} className="btn btn-primary">
          {loading ? 'Starting...' : 'Start Production'}
        </button>
      </form>
    </div>
  );
};

export default ProductionForm;