import React, { useState, useEffect } from 'react';
import { PageContainer, PageHeader, Card } from '../Layout';
import { customersAPI } from '../../api';
import '../../styles/Customers.css';

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const [form, setForm] = useState({
    name: '', mobile: '', address: '', gstin: ''
  });

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    setLoading(true);
    try {
      const res = await customersAPI.list();
      setCustomers(res.data);
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const validateForm = () => {
    if (!form.name || form.name.trim() === '') {
      alert('Name is required');
      return false;
    }
    if (form.name.length < 2) {
      alert('Name must be at least 2 characters');
      return false;
    }
    if (form.mobile && !/^[0-9]{10}$/.test(form.mobile)) {
      alert('Mobile number must be exactly 10 digits');
      return false;
    }
    if (form.gstin && form.gstin.length > 0 && form.gstin.length !== 15) {
      alert('GSTIN must be exactly 15 characters (e.g., 33AAAAA1234A1Z5)');
      return false;
    }
    if (form.gstin && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(form.gstin)) {
      alert('Invalid GSTIN format. Expected format: 33AAAAA1234A1Z5');
      return false;
    }
    return true;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      if (editingId) {
        await customersAPI.update(editingId, form);
        alert('Customer updated');
      } else {
        await customersAPI.create(form);
        alert('Customer created');
      }
      setShowForm(false);
      setEditingId(null);
      setForm({ name: '', mobile: '', address: '', gstin: '' });
      loadCustomers();
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving customer');
    }
  };

  const handleEdit = (customer) => {
    setForm(customer);
    setEditingId(customer._id);
    setShowForm(true);
  };

  const handleViewInvoices = async (customerId) => {
    try {
      const res = await customersAPI.invoices(customerId);
      const cust = customers.find(c => c._id === customerId);
      setSelectedCustomer({ ...cust, invoices: res.data });
    } catch (err) {
      alert('Error loading invoices');
    }
  };

  if (loading) return <PageContainer><p>Loading...</p></PageContainer>;

  return (
    <PageContainer>
      <PageHeader title="Customer Management" subtitle="Manage customers" />

      <div className="customers-header">
        <button className="btn btn-primary" onClick={() => { setShowForm(true); setEditingId(null); setForm({ name: '', mobile: '', address: '', gstin: '' }); }}>+ Add Customer</button>
      </div>

      {showForm && (
        <Card className="form-card">
          <h3>{editingId ? 'Edit Customer' : 'New Customer'}</h3>
          <form onSubmit={handleSave} className="customer-form">
            <div className="form-row">
              <div className="form-group">
                <label>Name *</label>
                <input 
                  type="text" 
                  name="name" 
                  value={form.name} 
                  onChange={handleChange} 
                  required 
                  minLength="2"
                  maxLength="100"
                  placeholder="Customer name"
                />
              </div>
              <div className="form-group">
                <label>Mobile</label>
                <input 
                  type="text" 
                  name="mobile" 
                  value={form.mobile} 
                  onChange={handleChange}
                  pattern="[0-9]{10}"
                  maxLength="10"
                  placeholder="10-digit mobile number"
                  title="Enter exactly 10 digits"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Address</label>
                <textarea 
                  name="address" 
                  value={form.address} 
                  onChange={handleChange} 
                  rows="2"
                  maxLength="500"
                  placeholder="Complete address"
                ></textarea>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>GSTIN (Optional)</label>
                <input 
                  type="text" 
                  name="gstin" 
                  value={form.gstin} 
                  onChange={handleChange}
                  maxLength="15"
                  placeholder="33AAAAA1234A1Z5"
                  title="15-character GSTIN (e.g., 33AAAAA1234A1Z5)"
                  style={{textTransform: 'uppercase'}}
                />
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary">Save</button>
              <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </Card>
      )}

      {selectedCustomer && (
        <Card className="customer-detail">
          <button className="btn btn-secondary" onClick={() => setSelectedCustomer(null)}>← Back</button>
          <h3>{selectedCustomer.name}</h3>
          <p><strong>Mobile:</strong> {selectedCustomer.mobile}</p>
          <p><strong>Address:</strong> {selectedCustomer.address}</p>
          <p><strong>GSTIN:</strong> {selectedCustomer.gstin}</p>

          <h4 style={{ marginTop: '20px' }}>Invoice History</h4>
          {selectedCustomer.invoices?.length === 0 ? (
            <p>No invoices</p>
          ) : (
            <div className="invoices-list">
              {selectedCustomer.invoices?.map(inv => (
                <div key={inv._id} className="invoice-item">
                  <strong>{inv.invoiceNumber}</strong> - {new Date(inv.invoiceDate).toLocaleDateString()} - ₹{inv.grandTotal?.toFixed(2) || 0}
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      <h3>All Customers</h3>
      {customers.length === 0 ? (
        <p>No customers yet</p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Mobile</th>
                <th>Address</th>
                <th>GSTIN</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.map(cust => (
                <tr key={cust._id}>
                  <td><strong>{cust.name}</strong></td>
                  <td>{cust.mobile}</td>
                  <td>{cust.address}</td>
                  <td>{cust.gstin}</td>
                  <td>
                    <button className="btn btn-sm btn-primary" onClick={() => handleEdit(cust)} style={{ marginRight: '8px' }}>Edit</button>
                    <button className="btn btn-sm btn-secondary" onClick={() => handleViewInvoices(cust._id)}>Invoices</button>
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
