import React, { useState, useEffect } from 'react';
import { PageContainer, PageHeader, Card } from '../Layout';
import { partsAPI, salesAPI } from '../../api';
import '../../styles/SpareParts.css';

export default function SpareParts() {
  const [parts, setParts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [selectedPart, setSelectedPart] = useState(null);
  const [quantity, setQuantity] = useState('');
  const [notes, setNotes] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    loadSpareParts();
  }, []);

  const loadSpareParts = async () => {
    setLoading(true);
    try {
      const res = await partsAPI.list('');
      setParts(res.data);
    } catch (err) {
      console.error('Error loading spare parts:', err);
      setError('Failed to load spare parts');
    } finally {
      setLoading(false);
    }
  };

  const handlePartSelect = (e) => {
    const partId = e.target.value;
    const part = parts.find(p => p._id === partId);
    setSelectedPart(part);
    setQuantity('');
  };

  const validateForm = () => {
    if (!selectedPart) {
      setError('Please select a spare part');
      return false;
    }
    if (!quantity || Number(quantity) <= 0) {
      setError('Quantity must be a positive number');
      return false;
    }
    if (selectedPart.currentStock < Number(quantity)) {
      setError(`Insufficient stock. Available: ${selectedPart.currentStock}, Requested: ${quantity}`);
      return false;
    }
    return true;
  };

  const handleRecordSale = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (!validateForm()) return;

    try {
      const salesData = {
        sparePartID: selectedPart._id,
        quantitySold: Number(quantity),
        unitPrice: selectedPart.sellingPrice,
        notes: notes || undefined
      };
      const res = await salesAPI.recordSale(salesData);
      setSuccessMessage(`✓ Sales record created! Remaining stock: ${res.data.remainingStock}`);

      // Reset form
      setSelectedPart(null);
      setQuantity('');
      setNotes('');
      setShowForm(false);

      // Reload parts to show updated stock
      await loadSpareParts();

      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      console.error('Error recording sale:', err);
      setError(err.response?.data?.message || 'Failed to record sale');
    }
  };

  const getStockStatus = (part) => {
    const percentageUsed = ((part.openingStock - part.currentStock) / part.openingStock) * 100;
    if (part.currentStock <= part.minStockLevel) {
      return <span className="stock-status critical">Low Stock</span>;
    }
    return <span className="stock-status good">In Stock</span>;
  };

  if (loading) return <PageContainer><p>Loading...</p></PageContainer>;

  return (
    <PageContainer>
      <PageHeader title="Spare Parts Management" subtitle="Manage spare parts inventory and track usage" />

      {error && <div className="alert alert-danger">{error}</div>}
      {successMessage && <div className="alert alert-success">{successMessage}</div>}

      <div style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
        <button 
          className="btn btn-success"
          onClick={() => {
            setShowForm(!showForm);
            setSelectedPart(null);
            setQuantity('');
            setNotes('');
            setError('');
          }}
        >
          {showForm ? 'Cancel' : 'Record Sales'}
        </button>
      </div>

      {showForm && (
        <Card className="form-card">
          <h3>Record Spare Part Sales</h3>
          <form onSubmit={handleRecordSale}>
            <div className="form-group">
              <label>Select Spare Part *</label>
              <select value={selectedPart?._id || ''} onChange={handlePartSelect} required>
                <option value="">-- Choose a spare part --</option>
                {parts.map(part => (
                  <option key={part._id} value={part._id}>
                    {part.name} (Stock: {part.currentStock})
                  </option>
                ))}
              </select>
            </div>

            {selectedPart && (
              <>
                <div className="part-info">
                  <div><strong>Part Number:</strong> {selectedPart.partNumber}</div>
                  <div><strong>Category:</strong> {selectedPart.category || 'N/A'}</div>
                  <div><strong>Current Stock:</strong> {selectedPart.currentStock} {selectedPart.unit}</div>
                  <div><strong>Unit Price:</strong> ₹{selectedPart.purchasePrice.toFixed(2)}</div>
                  <div><strong>Selling Price:</strong> ₹{selectedPart.sellingPrice.toFixed(2)}</div>
                </div>

                <div className="form-group">
                  <label>Quantity *</label>
                  <input 
                    type="number" 
                    value={quantity} 
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="Enter quantity"
                    min="1"
                    max={selectedPart.currentStock}
                    required
                  />
                  <small>Available: {selectedPart.currentStock} {selectedPart.unit}</small>
                </div>

                <div className="form-group">
                  <label>Notes</label>
                  <textarea 
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Add any notes (optional)"
                    rows="3"
                  ></textarea>
                </div>

                <button type="submit" className="btn btn-success">
                  Record Sale
                </button>
              </>
            )}
          </form>
        </Card>
      )}

      <div className="parts-grid">
        <h2>Available Spare Parts</h2>
        {parts.length === 0 ? (
          <p>No spare parts available. Add some in the Inventory section.</p>
        ) : (
          <div className="parts-table-wrapper">
            <table className="parts-table">
              <thead>
                <tr>
                  <th>Part Name</th>
                  <th>Part Number</th>
                  <th>Category</th>
                  <th>Current Stock</th>
                  <th>Unit Price</th>
                  <th>Selling Price</th>
                  <th>Status</th>
                  <th>Last Updated</th>
                </tr>
              </thead>
              <tbody>
                {parts.map(part => (
                  <tr key={part._id}>
                    <td>{part.name}</td>
                    <td><code>{part.partNumber}</code></td>
                    <td>{part.category || '-'}</td>
                    <td><strong>{part.currentStock}</strong> {part.unit}</td>
                    <td>₹{part.purchasePrice.toFixed(2)}</td>
                    <td>₹{part.sellingPrice.toFixed(2)}</td>
                    <td>{getStockStatus(part)}</td>
                    <td>{new Date(part.updatedAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </PageContainer>
  );
}
