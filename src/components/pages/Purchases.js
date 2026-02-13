import React, { useState, useEffect } from 'react';
import { PageContainer, PageHeader, Card } from '../Layout';
import { purchasesAPI, suppliersAPI, partsAPI } from '../../api';
import '../../styles/Purchases.css';

export default function Purchases() {
  const [purchases, setPurchases] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [suppliers, setSuppliers] = useState([]);
  const [parts, setParts] = useState([]);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    supplier: '',
    supplierInvoiceNumber: '',
    purchaseDate: new Date().toISOString().split('T')[0],
    items: [{ part: '', quantity: 0, purchasePrice: 0, gstPercent: 0 }]
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [purchRes, suppRes, partsRes] = await Promise.all([
        purchasesAPI.list(),
        suppliersAPI.list(),
        partsAPI.list('')
      ]);
      setPurchases(purchRes.data);
      setSuppliers(suppRes.data);
      setParts(partsRes.data);
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleItemChange = (idx, field, value) => {
    const newItems = [...form.items];
    newItems[idx][field] = field === 'part' ? value : Number(value);
    setForm({ ...form, items: newItems });
  };

  const addItem = () => {
    setForm({
      ...form,
      items: [...form.items, { part: '', quantity: 0, purchasePrice: 0, gstPercent: 0 }]
    });
  };

  const removeItem = (idx) => {
    setForm({
      ...form,
      items: form.items.filter((_, i) => i !== idx)
    });
  };

  const validatePurchaseForm = () => {
    const validItems = form.items.filter(it => it.part && it.quantity > 0);
    if (validItems.length === 0) {
      alert('Add at least one item with valid part and quantity');
      return false;
    }
    
    for (let i = 0; i < form.items.length; i++) {
      const item = form.items[i];
      if (item.part) {
        if (item.quantity <= 0) {
          alert(`Item ${i + 1}: Quantity must be greater than 0`);
          return false;
        }
        if (item.purchasePrice < 0) {
          alert(`Item ${i + 1}: Purchase price cannot be negative`);
          return false;
        }
        if (item.gstPercent < 0 || item.gstPercent > 100) {
          alert(`Item ${i + 1}: GST % must be between 0 and 100`);
          return false;
        }
      }
    }
    
    return true;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    
    if (!validatePurchaseForm()) {
      return;
    }

    try {
      const purchase = await purchasesAPI.create(form);
      alert('Purchase recorded and stock updated');
      setPurchases([purchase.data, ...purchases]);
      setShowForm(false);
      setForm({
        supplier: '',
        supplierInvoiceNumber: '',
        purchaseDate: new Date().toISOString().split('T')[0],
        items: [{ part: '', quantity: 0, purchasePrice: 0, gstPercent: 0 }]
      });
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving purchase');
    }
  };

  if (loading) return <PageContainer><p>Loading...</p></PageContainer>;

  return (
    <PageContainer>
      <PageHeader title="Purchase & Stock Inward" subtitle="Record supplier purchases" />

      <div className="purchases-header">
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>+ Record Purchase</button>
      </div>

      {showForm && (
        <Card className="form-card">
          <h3>New Purchase</h3>
          <form onSubmit={handleSave} className="purchase-form">
            <div className="form-row">
              <div className="form-group">
                <label>Supplier</label>
                <select value={form.supplier} onChange={(e) => setForm({ ...form, supplier: e.target.value })}>
                  <option value="">-- Select Supplier --</option>
                  {suppliers.map(s => (
                    <option key={s._id} value={s._id}>{s.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Supplier Invoice #</label>
                <input
                  type="text"
                  value={form.supplierInvoiceNumber}
                  onChange={(e) => setForm({ ...form, supplierInvoiceNumber: e.target.value })}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Purchase Date</label>
                <input
                  type="date"
                  value={form.purchaseDate}
                  onChange={(e) => setForm({ ...form, purchaseDate: e.target.value })}
                />
              </div>
            </div>

            <div className="form-section">
              <h4>Items to Purchase</h4>
              {form.items.map((item, idx) => (
                <div key={idx} className="form-row item-row">
                  <div className="form-group">
                    <label>Part</label>
                    <select value={item.part} onChange={(e) => handleItemChange(idx, 'part', e.target.value)}>
                      <option value="">-- Select --</option>
                      {parts.map(p => (
                        <option key={p._id} value={p._id}>{p.partNumber} - {p.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Qty</label>
                    <input 
                      type="number" 
                      value={item.quantity} 
                      onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                      min="1"
                      step="1"
                      placeholder="1"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Purchase Price</label>
                    <input 
                      type="number" 
                      step="0.01" 
                      value={item.purchasePrice} 
                      onChange={(e) => handleItemChange(idx, 'purchasePrice', e.target.value)}
                      min="0"
                      placeholder="0.00"
                    />
                  </div>
                  <div className="form-group">
                    <label>GST%</label>
                    <input 
                      type="number" 
                      step="0.01" 
                      value={item.gstPercent} 
                      onChange={(e) => handleItemChange(idx, 'gstPercent', e.target.value)}
                      min="0"
                      max="100"
                      placeholder="0"
                    />
                  </div>
                  <button type="button" className="btn btn-sm btn-danger" onClick={() => removeItem(idx)}>Remove</button>
                </div>
              ))}
              <button type="button" className="btn btn-secondary" onClick={addItem}>+ Add Item</button>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary">Record Purchase</button>
              <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </Card>
      )}

      <h3>Recent Purchases</h3>
      {purchases.length === 0 ? (
        <p>No purchases recorded</p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Date</th>
                <th>Supplier</th>
                <th>Items</th>
                <th>Total Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {purchases.slice(0, 10).map(purch => (
                <tr key={purch._id}>
                  <td>{purch.supplierInvoiceNumber || 'N/A'}</td>
                  <td>{new Date(purch.purchaseDate).toLocaleDateString()}</td>
                  <td>{purch.supplier?.name || 'Unknown'}</td>
                  <td>{purch.items?.length || 0}</td>
                  <td>₹{(purch.grandTotal || 0).toFixed(2)}</td>
                  <td>
                    <span className={`status-badge ${purch.isReturn ? 'status-return' : 'status-inbound'}`}>
                      {purch.isReturn ? 'Return' : 'Inbound'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </PageContainer>
  );
}
