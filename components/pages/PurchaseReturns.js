import React, { useState, useEffect } from 'react';
import { PageContainer, PageHeader, Card } from '../Layout';
import { purchaseReturnsAPI, purchasesAPI, suppliersAPI, partsAPI } from '../../api';
import '../../styles/PurchaseReturns.css';

export default function PurchaseReturns() {
  const [returns, setReturns] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [purchases, setPurchases] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [parts, setParts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedPurchase, setSelectedPurchase] = useState(null);

  const returnTypes = ['Defective', 'Expired', 'Unsold', 'Damaged', 'Wrong Item', 'Other'];

  const [form, setForm] = useState({
    purchaseId: '',
    purchaseReference: '',
    supplierId: '',
    supplierName: '',
    items: [{ part: '', partName: '', quantity: 0, unitPrice: 0, returnReason: '' }],
    returnDate: new Date().toISOString().split('T')[0],
    returnType: 'Other',
    notes: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [returnsRes, purchasesRes, suppliersRes, partsRes] = await Promise.all([
        purchaseReturnsAPI.list(),
        purchasesAPI.list(),
        suppliersAPI.list(),
        partsAPI.list('')
      ]);
      setReturns(returnsRes.data);
      setPurchases(purchasesRes.data);
      setSuppliers(suppliersRes.data);
      setParts(partsRes.data);
    } catch (err) {
      console.error('Error loading data:', err);
      alert('Error loading data');
    } finally {
      setLoading(false);
    }
  };

  const handlePurchaseSelect = async (purchaseId) => {
    const purchase = purchases.find(p => p._id === purchaseId);
    if (!purchase) return;

    setSelectedPurchase(purchase);
    
    // Pre-fill form with purchase data
    const purchaseItems = purchase.items.map(item => {
      const part = parts.find(p => p._id === item.part);
      return {
        part: item.part,
        partName: part?.name || '',
        quantity: 0, // User will enter return quantity
        unitPrice: item.price || 0,
        returnReason: '',
        maxQuantity: item.quantity // Store original quantity for validation
      };
    });

    const supplier = suppliers.find(s => s._id === purchase.supplier);

    setForm({
      ...form,
      purchaseId: purchase._id,
      purchaseReference: `PURCH-${purchase._id.slice(-6)}`,
      supplierId: purchase.supplier || '',
      supplierName: supplier?.name || '',
      items: purchaseItems
    });
  };

  const handleItemChange = (idx, field, value) => {
    const newItems = [...form.items];
    
    if (field === 'quantity') {
      const maxQty = newItems[idx].maxQuantity || 9999;
      if (Number(value) > maxQty) {
        alert(`Return quantity cannot exceed original quantity of ${maxQty}`);
        return;
      }

      // Check current stock
      const part = parts.find(p => p._id === newItems[idx].part);
      if (part && Number(value) > part.currentStock) {
        alert(`Insufficient stock. Available: ${part.currentStock}`);
        return;
      }
    }
    
    newItems[idx][field] = field === 'quantity' || field === 'unitPrice' ? Number(value) : value;
    setForm({ ...form, items: newItems });
  };

  const addItem = () => {
    setForm({
      ...form,
      items: [...form.items, { part: '', partName: '', quantity: 0, unitPrice: 0, returnReason: '' }]
    });
  };

  const removeItem = (idx) => {
    setForm({ ...form, items: form.items.filter((_, i) => i !== idx) });
  };

  const handlePartSelect = (idx, partId) => {
    const part = parts.find(p => p._id === partId);
    if (!part) return;

    const newItems = [...form.items];
    newItems[idx] = {
      ...newItems[idx],
      part: partId,
      partName: part.name,
      unitPrice: part.purchasePrice || 0
    };
    setForm({ ...form, items: newItems });
  };

  const handleSupplierSelect = (supplierId) => {
    const supplier = suppliers.find(s => s._id === supplierId);
    setForm({
      ...form,
      supplierId: supplierId,
      supplierName: supplier?.name || ''
    });
  };

  const validateReturnForm = () => {
    const validItems = form.items.filter(it => it.part && it.quantity > 0);
    if (validItems.length === 0) {
      alert('Add at least one item with valid part and quantity');
      return false;
    }

    // Check stock availability
    for (const item of validItems) {
      const part = parts.find(p => p._id === item.part);
      if (!part) {
        alert(`Part not found: ${item.partName}`);
        return false;
      }
      
      if (item.quantity > part.currentStock) {
        alert(`Insufficient stock for ${part.name}. Available: ${part.currentStock}, Requested: ${item.quantity}`);
        return false;
      }

      if (item.maxQuantity && item.quantity > item.maxQuantity) {
        alert(`Return quantity exceeds original purchase quantity for ${item.partName}`);
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateReturnForm()) return;

    try {
      const validItems = form.items.filter(it => it.part && it.quantity > 0);
      const returnData = {
        purchaseId: form.purchaseId || null,
        purchaseReference: form.purchaseReference,
        supplierId: form.supplierId || null,
        supplierName: form.supplierName,
        items: validItems,
        returnDate: form.returnDate,
        returnType: form.returnType,
        notes: form.notes
      };

      await purchaseReturnsAPI.create(returnData);
      alert('Purchase return created successfully');
      resetForm();
      loadData();
    } catch (err) {
      console.error('Error creating purchase return:', err);
      alert(err.response?.data?.message || 'Error creating purchase return');
    }
  };

  const handleApprove = async (returnId) => {
    if (!window.confirm('Approve this return? Stock will be decreased.')) return;
    
    try {
      await purchaseReturnsAPI.approve(returnId);
      alert('Purchase return approved and stock decreased');
      loadData();
    } catch (err) {
      console.error('Error approving return:', err);
      alert(err.response?.data?.message || 'Error approving return');
    }
  };

  const handleReject = async (returnId) => {
    const notes = prompt('Enter rejection reason:');
    if (!notes) return;
    
    try {
      await purchaseReturnsAPI.reject(returnId, notes);
      alert('Purchase return rejected');
      loadData();
    } catch (err) {
      console.error('Error rejecting return:', err);
      alert(err.response?.data?.message || 'Error rejecting return');
    }
  };

  const handleDelete = async (returnId) => {
    if (!window.confirm('Delete this return?')) return;
    
    try {
      await purchaseReturnsAPI.delete(returnId);
      alert('Purchase return deleted');
      loadData();
    } catch (err) {
      console.error('Error deleting return:', err);
      alert(err.response?.data?.message || 'Error deleting return');
    }
  };

  const resetForm = () => {
    setForm({
      purchaseId: '',
      purchaseReference: '',
      supplierId: '',
      supplierName: '',
      items: [{ part: '', partName: '', quantity: 0, unitPrice: 0, returnReason: '' }],
      returnDate: new Date().toISOString().split('T')[0],
      returnType: 'Other',
      notes: ''
    });
    setSelectedPurchase(null);
    setShowForm(false);
  };

  const getStatusBadge = (status) => {
    const badges = {
      Pending: 'status-pending',
      Approved: 'status-approved',
      Completed: 'status-completed',
      Rejected: 'status-rejected'
    };
    return badges[status] || 'status-pending';
  };

  const getReturnTypeBadge = (type) => {
    const colors = {
      Defective: 'type-defective',
      Expired: 'type-expired',
      Unsold: 'type-unsold',
      Damaged: 'type-damaged',
      'Wrong Item': 'type-wrong',
      Other: 'type-other'
    };
    return colors[type] || 'type-other';
  };

  if (loading) return <PageContainer><p>Loading...</p></PageContainer>;

  return (
    <PageContainer>
      <PageHeader 
        title="Purchase Returns" 
        subtitle="Return products to suppliers (unsold, expired, or defective items)"
      />

      <div className="purchase-returns-header">
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Create Purchase Return'}
        </button>
      </div>

      {showForm && (
        <Card className="purchase-return-form">
          <h3>Create Purchase Return to Supplier</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Return Date</label>
                <input
                  type="date"
                  value={form.returnDate}
                  onChange={(e) => setForm({ ...form, returnDate: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Return Type</label>
                <select
                  value={form.returnType}
                  onChange={(e) => setForm({ ...form, returnType: e.target.value })}
                  required
                >
                  {returnTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Select Purchase (Optional)</label>
                <select
                  value={form.purchaseId}
                  onChange={(e) => handlePurchaseSelect(e.target.value)}
                >
                  <option value="">-- Select Purchase --</option>
                  {purchases.map(purch => {
                    const supplier = suppliers.find(s => s._id === purch.supplier);
                    return (
                      <option key={purch._id} value={purch._id}>
                        {supplier?.name || 'Unknown'} - {new Date(purch.purchaseDate).toLocaleDateString()} - {purch.items?.length || 0} items
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Supplier</label>
                <select
                  value={form.supplierId}
                  onChange={(e) => handleSupplierSelect(e.target.value)}
                  disabled={form.purchaseId}
                >
                  <option value="">-- Select Supplier --</option>
                  {suppliers.map(sup => (
                    <option key={sup._id} value={sup._id}>
                      {sup.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Purchase Reference</label>
                <input
                  type="text"
                  value={form.purchaseReference}
                  onChange={(e) => setForm({ ...form, purchaseReference: e.target.value })}
                  placeholder="Manual reference if no purchase selected"
                />
              </div>
            </div>

            <h4>Return Items</h4>
            {form.items.map((item, idx) => {
              const part = parts.find(p => p._id === item.part);
              const availableStock = part?.currentStock || 0;
              
              return (
                <div key={idx} className="item-row">
                  <div className="form-group">
                    <label>Part</label>
                    <select
                      value={item.part}
                      onChange={(e) => handlePartSelect(idx, e.target.value)}
                      required
                      disabled={form.purchaseId}
                    >
                      <option value="">-- Select Part --</option>
                      {parts.map(part => (
                        <option key={part._id} value={part._id}>
                          {part.partNumber} - {part.name} (Stock: {part.currentStock})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label>
                      Quantity 
                      {item.maxQuantity ? ` (Max: ${item.maxQuantity})` : ''}
                      {availableStock ? ` [Stock: ${availableStock}]` : ''}
                    </label>
                    <input
                      type="number"
                      value={item.quantity}
                      onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                      min="0"
                      max={Math.min(item.maxQuantity || 9999, availableStock)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Unit Price</label>
                    <input
                      type="number"
                      value={item.unitPrice}
                      onChange={(e) => handleItemChange(idx, 'unitPrice', e.target.value)}
                      min="0"
                      step="0.01"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Return Reason</label>
                    <input
                      type="text"
                      value={item.returnReason}
                      onChange={(e) => handleItemChange(idx, 'returnReason', e.target.value)}
                      placeholder="Reason for return"
                    />
                  </div>

                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => removeItem(idx)}
                    disabled={form.items.length === 1}
                  >
                    Remove
                  </button>
                </div>
              );
            })}

            {!form.purchaseId && (
              <button type="button" className="btn btn-secondary btn-sm" onClick={addItem}>
                + Add Item
              </button>
            )}

            <div className="form-group" style={{ marginTop: '20px' }}>
              <label>Notes</label>
              <textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                rows="3"
                placeholder="Additional notes about the return..."
              />
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary">Create Purchase Return</button>
              <button type="button" className="btn btn-secondary" onClick={resetForm}>Cancel</button>
            </div>
          </form>
        </Card>
      )}

      <Card>
        <h3>Purchase Returns List</h3>
        {returns.length === 0 ? (
          <p>No purchase returns found</p>
        ) : (
          <div className="purchase-returns-list">
            {returns.map(ret => (
              <div key={ret._id} className="purchase-return-card">
                <div className="return-header-info">
                  <div>
                    <h4>{ret.returnNumber}</h4>
                    <span className={`type-badge ${getReturnTypeBadge(ret.returnType)}`}>
                      {ret.returnType}
                    </span>
                  </div>
                  <span className={`status-badge ${getStatusBadge(ret.status)}`}>
                    {ret.status}
                  </span>
                </div>

                <div className="return-details">
                  <p><strong>Date:</strong> {new Date(ret.returnDate).toLocaleDateString()}</p>
                  <p><strong>Purchase Ref:</strong> {ret.purchaseReference || 'N/A'}</p>
                  <p><strong>Supplier:</strong> {ret.supplierName || 'N/A'}</p>
                  <p><strong>Total Amount:</strong> ₹{ret.totalAmount?.toFixed(2)}</p>
                  <p><strong>Items:</strong> {ret.items?.length || 0}</p>
                  {ret.notes && <p><strong>Notes:</strong> {ret.notes}</p>}
                </div>

                <div className="return-items-summary">
                  <strong>Items:</strong>
                  <ul>
                    {ret.items?.map((item, idx) => (
                      <li key={idx}>
                        {item.partName || item.partNumber} - Qty: {item.quantity} - ₹{item.unitPrice}
                        {item.returnReason && ` (${item.returnReason})`}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="return-actions">
                  {ret.status === 'Pending' && (
                    <>
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => handleApprove(ret._id)}
                      >
                        Approve & Decrease Stock
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleReject(ret._id)}
                      >
                        Reject
                      </button>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleDelete(ret._id)}
                      >
                        Delete
                      </button>
                    </>
                  )}
                  {ret.status === 'Completed' && (
                    <span className="status-text">✓ Stock Decreased</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </PageContainer>
  );
}
