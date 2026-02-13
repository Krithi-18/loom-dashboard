import React, { useState, useEffect } from 'react';
import { PageContainer, PageHeader, Card } from '../Layout';
import { partsAPI } from '../../api';
import useSearchParts from '../../hooks/useSearchParts';
import Modal from '../common/Modal';
import '../../styles/Inventory.css';

export default function Inventory() {
  const [parts, setParts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const { query, setQuery, results, loading: searching } = useSearchParts();

  const [form, setForm] = useState({
    name: '', partNumber: '', machineType: 'Other', brand: '', category: '',
    unit: 'Nos', hsn: '', gstPercent: 18, purchasePrice: 0, sellingPrice: 0,
    openingStock: 0, currentStock: 0, minStockLevel: 0, rackLocation: ''
  });

  useEffect(() => {
    loadParts();
  }, []);

  const loadParts = async () => {
    setLoading(true);
    try {
      const res = await partsAPI.list('');
      setParts(res.data);
    } catch (err) {
      console.error('Error loading parts:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: name.includes('Price') || name.includes('Stock') || name.includes('Percent') ? Number(value) : value });
  };

  const validatePartForm = () => {
    if (!form.name || form.name.trim() === '') {
      alert('Part name is required');
      return false;
    }
    // ... basic validtion
    return true;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validatePartForm()) return;

    try {
      if (editingId) {
        await partsAPI.update(editingId, form);
        alert('Part updated');
      } else {
        await partsAPI.create(form);
        alert('Part created');
      }
      setShowForm(false);
      setEditingId(null);
      setForm({
        name: '', partNumber: '', machineType: 'Other', brand: '', category: '',
        unit: 'Nos', hsn: '', gstPercent: 18, purchasePrice: 0, sellingPrice: 0,
        openingStock: 0, currentStock: 0, minStockLevel: 0, rackLocation: ''
      });
      loadParts();
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving part');
    }
  };

  const handleEdit = (part) => {
    setForm(part);
    setEditingId(part._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this part?')) return;
    try {
      await partsAPI.delete(id);
      alert('Part deleted');
      loadParts();
    } catch (err) {
      alert('Error deleting part');
    }
  };

  const displayData = query.trim() ? results : parts;

  return (
    <PageContainer>
      <PageHeader title="Inventory Management" subtitle="Manage spare parts" />

      <div className="inventory-header">
        <input
          type="text"
          placeholder="Search by name, part number, or machine type..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="search-input"
        />
        <button className="btn btn-primary" onClick={() => {
          setShowForm(true);
          setEditingId(null);
          setForm({
            name: '', partNumber: '', machineType: 'Other', brand: '', category: '',
            unit: 'Nos', hsn: '', gstPercent: 18, purchasePrice: 0, sellingPrice: 0,
            openingStock: 0, currentStock: 0, minStockLevel: 0, rackLocation: ''
          });
        }}>+ Add Part</button>
      </div>

      {loading ? (
        <p>Loading parts...</p>
      ) : displayData.length === 0 ? (
        <p>No parts found</p>
      ) : (
        <div className="table-container">
          <table className="inventory-table">
            <thead>
              <tr>
                <th>Part Name</th>
                <th>SP ID (Part No)</th>
                <th>Machine Type</th>
                <th>Brand</th>
                <th>Stock Level</th>
                <th>Unit Price</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {displayData.map((part) => {
                const isLowStock = (part.currentStock || 0) <= part.minStockLevel;
                return (
                  <tr key={part._id} className={isLowStock ? 'low-stock-row' : ''}>
                    <td><strong>{part.name}</strong></td>
                    <td>{part.partNumber}</td>
                    <td>{part.machineType}</td>
                    <td>{part.brand || '-'}</td>
                    <td>
                      <span className={`stock-tag ${isLowStock ? 'low' : 'ok'}`}>
                        {part.currentStock} {part.unit}
                      </span>
                      {isLowStock && <span style={{ marginLeft: '8px', fontSize: '10px', color: '#dc2626' }}>⚠ Low</span>}
                    </td>
                    <td>₹{part.sellingPrice?.toFixed(2)}</td>
                    <td>
                      <button className="action-btn edit-btn" onClick={() => handleEdit(part)}>EDIT</button>
                      <button className="action-btn delete-btn" onClick={() => handleDelete(part._id)}>DELETE</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal for Add/Edit Part */}
      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title={editingId ? 'Edit Part' : 'Add New Part'} maxWidth="800px">
        <form onSubmit={handleSave} className="parts-form">
          <div className="form-row">
            <div className="form-group">
              <label>Part Name *</label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                placeholder="Enter part name"
              />
            </div>
            <div className="form-group">
              <label>Part Number (Unique) *</label>
              <input
                type="text"
                name="partNumber"
                value={form.partNumber}
                onChange={handleChange}
                disabled={!!editingId}
                required
                placeholder="Unique part number"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Machine Type</label>
              <select name="machineType" value={form.machineType} onChange={handleChange}>
                <option>Power Loom</option>
                <option>Auto Loom</option>
                <option>Rapier</option>
                <option>Airjet</option>
                <option>Other</option>
              </select>
            </div>
            <div className="form-group">
              <label>Brand/Manufacturer</label>
              <input type="text" name="brand" value={form.brand} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Category</label>
              <input type="text" name="category" value={form.category} onChange={handleChange} placeholder="e.g., Gear, Bearing" />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Unit</label>
              <select name="unit" value={form.unit} onChange={handleChange}>
                <option>Nos</option>
                <option>Set</option>
                <option>Pair</option>
              </select>
            </div>
            <div className="form-group">
              <label>HSN Code</label>
              <input
                type="text"
                name="hsn"
                value={form.hsn}
                onChange={handleChange}
                maxLength="8"
                placeholder="HSN"
              />
            </div>
            <div className="form-group">
              <label>GST %</label>
              <input
                type="number"
                name="gstPercent"
                value={form.gstPercent}
                onChange={handleChange}
                min="0"
                max="100"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Purchase Price (₹)</label>
              <input
                type="number"
                name="purchasePrice"
                value={form.purchasePrice}
                onChange={handleChange}
                min="0"
              />
            </div>
            <div className="form-group">
              <label>Selling Price (₹)</label>
              <input
                type="number"
                name="sellingPrice"
                value={form.sellingPrice}
                onChange={handleChange}
                min="0"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Opening Stock</label>
              <input
                type="number"
                name="openingStock"
                value={form.openingStock}
                onChange={handleChange}
                min="0"
              />
            </div>
            <div className="form-group">
              <label>Current Stock</label>
              <input
                type="number"
                name="currentStock"
                value={form.currentStock}
                onChange={handleChange}
                min="0"
              />
            </div>
            <div className="form-group">
              <label>Min Stock Level</label>
              <input
                type="number"
                name="minStockLevel"
                value={form.minStockLevel}
                onChange={handleChange}
                min="0"
              />
            </div>
            <div className="form-group">
              <label>Rack Location</label>
              <input
                type="text"
                name="rackLocation"
                value={form.rackLocation}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-actions" style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <button type="submit" className="btn btn-primary">Save</button>
            <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        </form>
      </Modal>

    </PageContainer>
  );
}
