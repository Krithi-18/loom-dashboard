import React, { useState, useEffect } from 'react';
import { PageContainer, PageHeader, Card } from '../Layout';
import { returnsAPI, invoicesAPI, customersAPI, partsAPI } from '../../api';
import '../../styles/Returns.css';

export default function Returns() {
  const [returns, setReturns] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [invoices, setInvoices] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [parts, setParts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  const [form, setForm] = useState({
    invoiceId: '',
    invoiceNumber: '',
    customerId: '',
    customerName: '',
    items: [{ part: '', partName: '', quantity: 0, unitPrice: 0, returnReason: '' }],
    returnDate: new Date().toISOString().split('T')[0],
    notes: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [returnsRes, invoicesRes, customersRes, partsRes] = await Promise.all([
        returnsAPI.list(),
        invoicesAPI.list(),
        customersAPI.list(),
        partsAPI.list('')
      ]);
      setReturns(returnsRes.data);
      setInvoices(invoicesRes.data);
      setCustomers(customersRes.data);
      setParts(partsRes.data);
    } catch (err) {
      console.error('Error loading data:', err);
      alert('Error loading data');
    } finally {
      setLoading(false);
    }
  };

  const handleInvoiceSelect = async (invoiceId) => {
    const invoice = invoices.find(inv => inv._id === invoiceId);
    if (!invoice) return;

    setSelectedInvoice(invoice);
    
    // Pre-fill form with invoice data
    const invoiceItems = invoice.items.map(item => ({
      part: item.part,
      partName: parts.find(p => p._id === item.part)?.name || '',
      quantity: 0, // User will enter return quantity
      unitPrice: item.unitPrice,
      returnReason: '',
      maxQuantity: item.quantity // Store original quantity for validation
    }));

    setForm({
      ...form,
      invoiceId: invoice._id,
      invoiceNumber: invoice.invoiceNumber,
      customerId: invoice.customer || '',
      customerName: invoice.customerSnapshot?.name || '',
      items: invoiceItems
    });
  };

  const handleItemChange = (idx, field, value) => {
    const newItems = [...form.items];
    
    if (field === 'quantity') {
      const maxQty = newItems[idx].maxQuantity || 999;
      if (Number(value) > maxQty) {
        alert(`Return quantity cannot exceed original quantity of ${maxQty}`);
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
      unitPrice: part.sellingPrice || 0
    };
    setForm({ ...form, items: newItems });
  };

  const validateReturnForm = () => {
    const validItems = form.items.filter(it => it.part && it.quantity > 0);
    if (validItems.length === 0) {
      alert('Add at least one item with valid part and quantity');
      return false;
    }

    for (const item of validItems) {
      if (item.maxQuantity && item.quantity > item.maxQuantity) {
        alert(`Return quantity exceeds original invoice quantity for ${item.partName}`);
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
        invoiceId: form.invoiceId || null,
        invoiceNumber: form.invoiceNumber,
        customerId: form.customerId || null,
        customerName: form.customerName,
        items: validItems,
        returnDate: form.returnDate,
        notes: form.notes
      };

      await returnsAPI.create(returnData);
      alert('Sales return created successfully');
      resetForm();
      loadData();
    } catch (err) {
      console.error('Error creating return:', err);
      alert(err.response?.data?.message || 'Error creating return');
    }
  };

  const handleApprove = async (returnId) => {
    if (!window.confirm('Approve this return? Stock will be restored.')) return;
    
    try {
      await returnsAPI.approve(returnId);
      alert('Return approved and stock restored');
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
      await returnsAPI.reject(returnId, notes);
      alert('Return rejected');
      loadData();
    } catch (err) {
      console.error('Error rejecting return:', err);
      alert(err.response?.data?.message || 'Error rejecting return');
    }
  };

  const handleDelete = async (returnId) => {
    if (!window.confirm('Delete this return?')) return;
    
    try {
      await returnsAPI.delete(returnId);
      alert('Return deleted');
      loadData();
    } catch (err) {
      console.error('Error deleting return:', err);
      alert(err.response?.data?.message || 'Error deleting return');
    }
  };

  const resetForm = () => {
    setForm({
      invoiceId: '',
      invoiceNumber: '',
      customerId: '',
      customerName: '',
      items: [{ part: '', partName: '', quantity: 0, unitPrice: 0, returnReason: '' }],
      returnDate: new Date().toISOString().split('T')[0],
      notes: ''
    });
    setSelectedInvoice(null);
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

  if (loading) return <PageContainer><p>Loading...</p></PageContainer>;

  return (
    <PageContainer>
      <PageHeader 
        title="Sales Returns" 
        subtitle="Manage product returns from customers"
      />

      <div className="returns-header">
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Create Return'}
        </button>
      </div>

      {showForm && (
        <Card className="return-form">
          <h3>Create Sales Return</h3>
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
                <label>Select Invoice (Optional)</label>
                <select
                  value={form.invoiceId}
                  onChange={(e) => handleInvoiceSelect(e.target.value)}
                >
                  <option value="">-- Select Invoice --</option>
                  {invoices.map(inv => (
                    <option key={inv._id} value={inv._id}>
                      {inv.invoiceNumber} - {inv.customerSnapshot?.name || 'Walk-in'} - ₹{inv.grandTotal}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Invoice Number</label>
                <input
                  type="text"
                  value={form.invoiceNumber}
                  onChange={(e) => setForm({ ...form, invoiceNumber: e.target.value })}
                  placeholder="Manual entry if no invoice selected"
                />
              </div>

              <div className="form-group">
                <label>Customer Name</label>
                <input
                  type="text"
                  value={form.customerName}
                  onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                  placeholder="Enter customer name"
                />
              </div>
            </div>

            <h4>Return Items</h4>
            {form.items.map((item, idx) => (
              <div key={idx} className="item-row">
                <div className="form-group">
                  <label>Part</label>
                  <select
                    value={item.part}
                    onChange={(e) => handlePartSelect(idx, e.target.value)}
                    required
                    disabled={form.invoiceId} // Disable if invoice selected
                  >
                    <option value="">-- Select Part --</option>
                    {parts.map(part => (
                      <option key={part._id} value={part._id}>
                        {part.partNumber} - {part.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Quantity {item.maxQuantity ? `(Max: ${item.maxQuantity})` : ''}</label>
                  <input
                    type="number"
                    value={item.quantity}
                    onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                    min="0"
                    max={item.maxQuantity || 9999}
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
                    placeholder="Defective, Unused, etc."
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
            ))}

            {!form.invoiceId && (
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
              <button type="submit" className="btn btn-primary">Create Return</button>
              <button type="button" className="btn btn-secondary" onClick={resetForm}>Cancel</button>
            </div>
          </form>
        </Card>
      )}

      <Card>
        <h3>Returns List</h3>
        {returns.length === 0 ? (
          <p>No returns found</p>
        ) : (
          <div className="returns-list">
            {returns.map(ret => (
              <div key={ret._id} className="return-card">
                <div className="return-header-info">
                  <h4>{ret.returnNumber}</h4>
                  <span className={`status-badge ${getStatusBadge(ret.status)}`}>
                    {ret.status}
                  </span>
                </div>

                <div className="return-details">
                  <p><strong>Date:</strong> {new Date(ret.returnDate).toLocaleDateString()}</p>
                  <p><strong>Invoice:</strong> {ret.invoiceNumber || 'N/A'}</p>
                  <p><strong>Customer:</strong> {ret.customerName || 'N/A'}</p>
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
                        Approve & Restore Stock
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
                    <span className="status-text">✓ Stock Restored</span>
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
