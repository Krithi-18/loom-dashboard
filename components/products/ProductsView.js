import React, { useState, useEffect } from 'react';
import { partsAPI } from '../../api';
import './ProductsView.css';

export default function ProductsView() {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [showDetails, setShowDetails] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const response = await partsAPI.list('');
      const parts = response.data.parts || [];
      setProducts(parts);
      setFilteredProducts(parts);

      // Extract unique categories
      const uniqueCategories = [...new Set(parts.map(p => p.category))];
      setCategories(uniqueCategories.filter(Boolean));
    } catch (error) {
      console.error('Error loading products:', error);
      setMessage('Error loading products');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);
    filterProducts(term, categoryFilter);
  };

  const handleCategoryFilter = (e) => {
    const category = e.target.value;
    setCategoryFilter(category);
    filterProducts(searchTerm, category);
  };

  const filterProducts = (search, category) => {
    let filtered = products;

    if (search) {
      filtered = filtered.filter(p =>
        p.name?.toLowerCase().includes(search) ||
        p.sparePartCode?.toLowerCase().includes(search) ||
        p.description?.toLowerCase().includes(search)
      );
    }

    if (category) {
      filtered = filtered.filter(p => p.category === category);
    }

    setFilteredProducts(filtered);
  };

  const handleViewDetails = (product) => {
    setSelectedProduct(product);
    setShowDetails(true);
  };

  const handleCloseDetails = () => {
    setShowDetails(false);
    setSelectedProduct(null);
  };

  const getStockStatus = (quantity) => {
    if (quantity === 0) return 'out-of-stock';
    if (quantity < 10) return 'low-stock';
    return 'in-stock';
  };

  if (loading) return <div className="loading">Loading products...</div>;

  return (
    <div className="products-view-container">
      <div className="products-header">
        <h1>Products Catalog (For Manufacturing)</h1>
        <p>Available spare parts that can be manufactured</p>
      </div>

      {message && (
        <div className={`message ${message.includes('Error') ? 'error' : 'success'}`}>
          {message}
        </div>
      )}

      {/* Filters */}
      <div className="filters-bar">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search by name or code..."
            value={searchTerm}
            onChange={handleSearch}
          />
        </div>

        <div className="category-filter">
          <select value={categoryFilter} onChange={handleCategoryFilter}>
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-info">
          Showing {filteredProducts.length} of {products.length} products
        </div>
      </div>

      {/* Products Grid */}
      <div className="products-grid">
        {filteredProducts.length === 0 ? (
          <div className="no-products">
            <p>No products found</p>
            <p className="text-muted">Try adjusting your search criteria</p>
          </div>
        ) : (
          filteredProducts.map((product) => (
            <div key={product._id} className="product-card">
              <div className="product-header">
                <h3>{product.name}</h3>
                <span className={`stock-badge ${getStockStatus(product.quantity)}`}>
                  {product.quantity} units
                </span>
              </div>

              <div className="product-details">
                <div className="detail-row">
                  <span className="label">Code:</span>
                  <span className="value">{product.sparePartCode}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Category:</span>
                  <span className="value">{product.category}</span>
                </div>
                {product.unitCost && (
                  <div className="detail-row">
                    <span className="label">Cost:</span>
                    <span className="value">₹{product.unitCost.toFixed(2)}</span>
                  </div>
                )}
                {product.sellingPrice && (
                  <div className="detail-row">
                    <span className="label">Price:</span>
                    <span className="value">₹{product.sellingPrice.toFixed(2)}</span>
                  </div>
                )}
              </div>

              {product.description && (
                <div className="product-description">
                  {product.description}
                </div>
              )}

              <button
                onClick={() => handleViewDetails(product)}
                className="view-details-btn"
              >
                View Details
              </button>
            </div>
          ))
        )}
      </div>

      {/* Product Details Modal */}
      {showDetails && selectedProduct && (
        <div className="modal-overlay" onClick={handleCloseDetails}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-btn" onClick={handleCloseDetails}>×</button>

            <h2>{selectedProduct.name}</h2>

            <div className="details-grid">
              <div className="detail-section">
                <h3>Basic Information</h3>
                <div className="detail-item">
                  <span className="label">Spare Part Code:</span>
                  <span className="value">{selectedProduct.sparePartCode}</span>
                </div>
                <div className="detail-item">
                  <span className="label">Category:</span>
                  <span className="value">{selectedProduct.category}</span>
                </div>
                <div className="detail-item">
                  <span className="label">Description:</span>
                  <span className="value">{selectedProduct.description || 'N/A'}</span>
                </div>
              </div>

              <div className="detail-section">
                <h3>Inventory</h3>
                <div className="detail-item">
                  <span className="label">Current Stock:</span>
                  <span className={`value status-${getStockStatus(selectedProduct.quantity)}`}>
                    {selectedProduct.quantity} units
                  </span>
                </div>
                <div className="detail-item">
                  <span className="label">Reorder Level:</span>
                  <span className="value">{selectedProduct.reorderLevel || '0'} units</span>
                </div>
              </div>

              <div className="detail-section">
                <h3>Financial</h3>
                {selectedProduct.unitCost && (
                  <div className="detail-item">
                    <span className="label">Unit Cost:</span>
                    <span className="value">₹{selectedProduct.unitCost.toFixed(2)}</span>
                  </div>
                )}
                {selectedProduct.sellingPrice && (
                  <div className="detail-item">
                    <span className="label">Selling Price:</span>
                    <span className="value">₹{selectedProduct.sellingPrice.toFixed(2)}</span>
                  </div>
                )}
                {selectedProduct.unitCost && selectedProduct.sellingPrice && (
                  <div className="detail-item">
                    <span className="label">Profit Margin:</span>
                    <span className="value">
                      ₹{(selectedProduct.sellingPrice - selectedProduct.unitCost).toFixed(2)}
                      ({(((selectedProduct.sellingPrice - selectedProduct.unitCost) / selectedProduct.unitCost) * 100).toFixed(1)}%)
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="modal-actions">
              <a
                href={`/manufacturer/production/new?product=${selectedProduct._id}`}
                className="action-btn manufacture"
              >
                Create Manufacturing Plan
              </a>
              <button onClick={handleCloseDetails} className="action-btn secondary">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
