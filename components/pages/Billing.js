import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { PageContainer, PageHeader, Card } from '../Layout';
import { customersAPI, invoicesAPI, partsAPI, settingsAPI } from '../../api';
import { generatePDF } from '../../utils/export';
import InvoiceView from '../Invoice/InvoiceView';
import Modal from '../common/Modal';
import '../../styles/Billing.css';

export default function Billing() {
  const location = useLocation();
  const [invoices, setInvoices] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [viewInvoice, setViewInvoice] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [parts, setParts] = useState([]);
  const [businessSettings, setBusinessSettings] = useState({});
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    customerId: '',
    customerSnapshot: { name: '', mobile: '', address: '', gstin: '' },
    items: [{ part: '', quantity: 0, unitPrice: 0, discount: 0, gstPercent: 18 }],
    invoiceDate: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    loadData();
    if (location.state?.createInvoice) {
      setShowForm(true);
    }
  }, [location.state]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [custRes, partsRes, settRes, invRes] = await Promise.all([
        customersAPI.list(),
        partsAPI.list(''),
        settingsAPI.get(),
        invoicesAPI.list()
      ]);
      setCustomers(custRes.data);
      setParts(partsRes.data);
      setBusinessSettings(settRes.data);
      setInvoices(invRes.data);
    } catch (err) {
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCustomerSelect = (custId) => {
    const cust = customers.find(c => c._id === custId);
    setForm({
      ...form,
      customerId: custId,
      customerSnapshot: cust ? { name: cust.name, mobile: cust.mobile, address: cust.address, gstin: cust.gstin } : form.customerSnapshot
    });
  };

  const handleCustomerSnapshot = (e) => {
    const { name, value } = e.target;
    setForm({
      ...form,
      customerSnapshot: { ...form.customerSnapshot, [name]: value }
    });
  };

  const handlePartSelect = (idx, partId) => {
    const part = parts.find(p => p._id === partId);
    const newItems = [...form.items];
    newItems[idx] = {
      ...newItems[idx],
      part: partId,
      unitPrice: part?.sellingPrice || 0,
      gstPercent: part?.gstPercent || 18
    };
    setForm({ ...form, items: newItems });
  };

  const handleItemChange = (idx, field, value) => {
    const newItems = [...form.items];
    newItems[idx][field] = field.includes('Price') || field.includes('Quantity') || field.includes('Discount') || field.includes('Percent') ? Number(value) : value;
    setForm({ ...form, items: newItems });
  };

  const addItem = () => {
    setForm({
      ...form,
      items: [...form.items, { part: '', quantity: 0, unitPrice: 0, discount: 0, gstPercent: 18 }]
    });
  };

  const removeItem = (idx) => {
    setForm({
      ...form,
      items: form.items.filter((_, i) => i !== idx)
    });
  };

  const validateBillingForm = () => {
    const validItems = form.items.filter(it => it.part && it.quantity > 0);
    if (validItems.length === 0) {
      alert('Add at least one item with valid part and quantity');
      return false;
    }
    return true;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validateBillingForm()) return;

    try {
      const invoice = await invoicesAPI.create(form);
      alert('Invoice created');
      setInvoices([invoice.data, ...invoices]);
      setShowForm(false);
      setForm({
        customerId: '',
        customerSnapshot: { name: '', mobile: '', address: '', gstin: '' },
        items: [{ part: '', quantity: 0, unitPrice: 0, discount: 0, gstPercent: 18 }],
        invoiceDate: new Date().toISOString().split('T')[0]
      });
    } catch (err) {
      alert(err.response?.data?.message || 'Error creating invoice');
    }
  };

  const handlePrint = (invoice) => {
    generatePDF(invoice, businessSettings);
  };

  if (loading) return <PageContainer><p>Loading...</p></PageContainer>;

  return (
    <PageContainer>
      <PageHeader title="Billing / Sales Invoices" subtitle="Manage invoices" />

      {/* Note: Create Invoice button is in Sidebar, but if we wanted one here too we could add it. */}

      <h3>Recent Invoices</h3>
      {invoices.length === 0 ? (
        <p>No invoices yet</p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Date</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total Amount</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {invoices.slice(0, 10).map(inv => (
                <tr key={inv._id}>
                  <td><strong>{inv.invoiceNumber}</strong></td>
                  <td>{new Date(inv.invoiceDate).toLocaleDateString()}</td>
                  <td>{inv.customerSnapshot?.name || 'Walk-in'}</td>
                  <td>{inv.items?.length || 0}</td>
                  <td><strong>₹{inv.grandTotal?.toFixed(2) || 0}</strong></td>
                  <td>
                    <button className="btn btn-sm btn-primary" onClick={() => setViewInvoice(inv)} style={{ marginRight: '5px' }}>View</button>
                    <button className="btn btn-sm btn-secondary" onClick={() => handlePrint(inv)}>PDF</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create Invoice Modal */}
      <Modal
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        title="New Invoice"
        maxWidth="1000px" // Wider modal for complex form
      >
        <form onSubmit={handleSave} className="billing-form">
          <div className="form-row">
            <div className="form-group">
              <label>Invoice Date</label>
              <input
                type="date"
                value={form.invoiceDate}
                onChange={(e) => setForm({ ...form, invoiceDate: e.target.value })}
              />
            </div>
          </div>

          <div className="form-section">
            <h4>Customer Details</h4>
            <div className="form-row">
              <div className="form-group">
                <label>Select Customer</label>
                <select value={form.customerId} onChange={(e) => handleCustomerSelect(e.target.value)}>
                  <option value="">-- Walk-in / New Customer --</option>
                  {customers.map(c => (
                    <option key={c._id} value={c._id}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Name</label>
                <input
                  type="text"
                  name="name"
                  value={form.customerSnapshot.name}
                  onChange={handleCustomerSnapshot}
                  maxLength="100"
                  placeholder="Customer name"
                />
              </div>
              <div className="form-group">
                <label>Mobile</label>
                <input
                  type="text"
                  name="mobile"
                  value={form.customerSnapshot.mobile}
                  onChange={handleCustomerSnapshot}
                  pattern="[0-9]{10}"
                  maxLength="10"
                  placeholder="10-digit mobile"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Address</label>
                <input
                  type="text"
                  name="address"
                  value={form.customerSnapshot.address}
                  onChange={handleCustomerSnapshot}
                  maxLength="500"
                  placeholder="Customer address"
                />
              </div>
              <div className="form-group">
                <label>GSTIN (Optional)</label>
                <input
                  type="text"
                  name="gstin"
                  value={form.customerSnapshot.gstin}
                  onChange={handleCustomerSnapshot}
                  maxLength="15"
                  placeholder="GSTIN"
                  style={{ textTransform: 'uppercase' }}
                />
              </div>
            </div>
          </div>

          <div className="form-section">
            <h4>Invoice Items</h4>
            {form.items.map((item, idx) => (
              <div key={idx} className="form-row item-row">
                <div className="form-group">
                  <label>Part</label>
                  <select value={item.part} onChange={(e) => handlePartSelect(idx, e.target.value)}>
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
                  />
                </div>
                <div className="form-group">
                  <label>Price</label>
                  <input
                    type="number"
                    step="0.01"
                    value={item.unitPrice}
                    onChange={(e) => handleItemChange(idx, 'unitPrice', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>GST%</label>
                  <input
                    type="number"
                    value={item.gstPercent}
                    onChange={(e) => handleItemChange(idx, 'gstPercent', e.target.value)}
                  />
                </div>
                <button type="button" className="btn btn-sm btn-danger" onClick={() => removeItem(idx)}>X</button>
              </div>
            ))}
            <div style={{ marginTop: '10px' }}>
              <button type="button" className="btn btn-secondary" onClick={addItem}>+ Add Item</button>
            </div>
          </div>

          <div className="form-actions" style={{ marginTop: '20px' }}>
            <button type="submit" className="btn btn-primary" style={{ marginRight: '10px' }}>Create Invoice</button>
            <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        </form>
      </Modal>

      {/* View Invoice Modal */}
      {viewInvoice && (
        <Modal
          isOpen={!!viewInvoice}
          onClose={() => setViewInvoice(null)}
          title={`Invoice #${viewInvoice.invoiceNumber}`}
          maxWidth="800px"
        >
          <InvoiceView
            invoice={viewInvoice}
            businessSettings={businessSettings}
            onClose={() => setViewInvoice(null)}
            inModal={true}
          />
        </Modal>
      )}

    </PageContainer>
  );
}
