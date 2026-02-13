import React, { useState, useEffect } from 'react';
import { PageContainer, PageHeader, Card } from '../Layout';
import { settingsAPI, suppliersAPI } from '../../api';
import '../../styles/Settings.css';

export default function Settings() {
  const [settings, setSettings] = useState({
    businessName: 'Gowtham Looms',
    address: '',
    mobileNumber: '',
    gstin: '',
    invoicePrefix: 'GL-INV-',
    financialYear: '',
    logoUrl: ''
  });
  const [suppliers, setSuppliers] = useState([]);
  const [showSupplierForm, setShowSupplierForm] = useState(false);
  const [editingSupplierId, setEditingSupplierId] = useState(null);
  const [loading, setLoading] = useState(false);

  const [supplierForm, setSupplierForm] = useState({
    name: '', mobile: '', address: '', gstin: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [settRes, suppRes] = await Promise.all([
        settingsAPI.get(),
        suppliersAPI.list()
      ]);
      setSettings(settRes.data || {
        businessName: 'Gowtham Looms',
        address: '',
        mobileNumber: '',
        gstin: '',
        invoicePrefix: 'GL-INV-',
        financialYear: '',
        logoUrl: ''
      });
      setSuppliers(suppRes.data);
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSettingsChange = (e) => {
    const { name, value } = e.target;
    setSettings({ ...settings, [name]: value });
  };

  const validateSettings = () => {
    if (!settings.businessName || settings.businessName.trim() === '') {
      alert('Business name is required');
      return false;
    }
    if (settings.mobileNumber && !/^[0-9]{10}$/.test(settings.mobileNumber)) {
      alert('Mobile number must be exactly 10 digits');
      return false;
    }
    if (settings.gstin && settings.gstin.length > 0) {
      if (settings.gstin.length !== 15) {
        alert('GSTIN must be exactly 15 characters');
        return false;
      }
      if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(settings.gstin)) {
        alert('Invalid GSTIN format. Expected: 33AAAAA1234A1Z5');
        return false;
      }
    }
    return true;
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    
    if (!validateSettings()) {
      return;
    }
    
    try {
      await settingsAPI.update(settings);
      alert('Settings saved');
    } catch (err) {
      alert('Error saving settings');
    }
  };

  const handleSupplierChange = (e) => {
    const { name, value } = e.target;
    setSupplierForm({ ...supplierForm, [name]: value });
  };

  const validateSupplier = () => {
    if (!supplierForm.name || supplierForm.name.trim() === '') {
      alert('Supplier name is required');
      return false;
    }
    if (supplierForm.name.length < 2) {
      alert('Supplier name must be at least 2 characters');
      return false;
    }
    if (supplierForm.mobile && !/^[0-9]{10}$/.test(supplierForm.mobile)) {
      alert('Mobile number must be exactly 10 digits');
      return false;
    }
    if (supplierForm.gstin && supplierForm.gstin.length > 0) {
      if (supplierForm.gstin.length !== 15) {
        alert('GSTIN must be exactly 15 characters');
        return false;
      }
      if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(supplierForm.gstin)) {
        alert('Invalid GSTIN format');
        return false;
      }
    }
    return true;
  };

  const handleSaveSupplier = async (e) => {
    e.preventDefault();
    
    if (!validateSupplier()) {
      return;
    }

    try {
      if (editingSupplierId) {
        await suppliersAPI.update(editingSupplierId, supplierForm);
        alert('Supplier updated');
      } else {
        await suppliersAPI.create(supplierForm);
        alert('Supplier created');
      }
      setShowSupplierForm(false);
      setEditingSupplierId(null);
      setSupplierForm({ name: '', mobile: '', address: '', gstin: '' });
      loadData();
    } catch (err) {
      alert('Error saving supplier');
    }
  };

  const handleEditSupplier = (supplier) => {
    setSupplierForm(supplier);
    setEditingSupplierId(supplier._id);
    setShowSupplierForm(true);
  };

  const handleDeleteSupplier = async (id) => {
    if (!window.confirm('Delete this supplier?')) return;
    try {
      await suppliersAPI.delete(id);
      alert('Supplier deleted');
      loadData();
    } catch (err) {
      alert('Error deleting supplier');
    }
  };

  if (loading) return <PageContainer><p>Loading...</p></PageContainer>;

  return (
    <PageContainer>
      <PageHeader title="Settings" subtitle="Configure business and suppliers" />

      <Card>
        <h3>Business Settings</h3>
        <form onSubmit={handleSaveSettings} className="settings-form">
          <div className="form-row">
            <div className="form-group">
              <label>Business Name *</label>
              <input 
                type="text" 
                name="businessName" 
                value={settings.businessName} 
                onChange={handleSettingsChange}
                required
                minLength="2"
                maxLength="200"
                placeholder="Your business name"
              />
            </div>
            <div className="form-group">
              <label>Mobile Number</label>
              <input 
                type="text" 
                name="mobileNumber" 
                value={settings.mobileNumber} 
                onChange={handleSettingsChange}
                pattern="[0-9]{10}"
                maxLength="10"
                placeholder="10-digit mobile"
                title="Enter exactly 10 digits"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Address</label>
              <textarea 
                name="address" 
                value={settings.address} 
                onChange={handleSettingsChange} 
                rows="2"
                maxLength="500"
                placeholder="Complete business address"
              ></textarea>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>GSTIN</label>
              <input 
                type="text" 
                name="gstin" 
                value={settings.gstin} 
                onChange={handleSettingsChange}
                maxLength="15"
                placeholder="33AAAAA1234A1Z5"
                title="15-character GSTIN"
                style={{textTransform: 'uppercase'}}
              />
            </div>
            <div className="form-group">
              <label>Invoice Prefix</label>
              <input 
                type="text" 
                name="invoicePrefix" 
                value={settings.invoicePrefix} 
                onChange={handleSettingsChange}
                maxLength="20"
                placeholder="GL-INV-"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Financial Year</label>
              <input 
                type="text" 
                name="financialYear" 
                value={settings.financialYear} 
                onChange={handleSettingsChange} 
                placeholder="e.g., 2024-2025"
                maxLength="20"
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary">Save Settings</button>
          </div>
        </form>
      </Card>

      <Card style={{ marginTop: '30px' }}>
        <h3>Supplier Master</h3>
        <button className="btn btn-primary" onClick={() => { setShowSupplierForm(!showSupplierForm); setEditingSupplierId(null); setSupplierForm({ name: '', mobile: '', address: '', gstin: '' }); }}>+ Add Supplier</button>

        {showSupplierForm && (
          <form onSubmit={handleSaveSupplier} className="supplier-form" style={{ marginTop: '20px' }}>
            <div className="form-row">
              <div className="form-group">
                <label>Supplier Name *</label>
                <input 
                  type="text" 
                  name="name" 
                  value={supplierForm.name} 
                  onChange={handleSupplierChange} 
                  required
                  minLength="2"
                  maxLength="100"
                  placeholder="Supplier name"
                />
              </div>
              <div className="form-group">
                <label>Mobile</label>
                <input 
                  type="text" 
                  name="mobile" 
                  value={supplierForm.mobile} 
                  onChange={handleSupplierChange}
                  pattern="[0-9]{10}"
                  maxLength="10"
                  placeholder="10-digit mobile"
                  title="Enter exactly 10 digits"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Address</label>
                <textarea 
                  name="address" 
                  value={supplierForm.address} 
                  onChange={handleSupplierChange} 
                  rows="2"
                  maxLength="500"
                  placeholder="Supplier address"
                ></textarea>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>GSTIN (Optional)</label>
                <input 
                  type="text" 
                  name="gstin" 
                  value={supplierForm.gstin} 
                  onChange={handleSupplierChange}
                  maxLength="15"
                  placeholder="33AAAAA1234A1Z5"
                  style={{textTransform: 'uppercase'}}
                />
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary">Save Supplier</button>
              <button type="button" className="btn btn-secondary" onClick={() => setShowSupplierForm(false)}>Cancel</button>
            </div>
          </form>
        )}

        <div className="suppliers-list" style={{ marginTop: '20px' }}>
          {suppliers.length === 0 ? (
            <p>No suppliers yet</p>
          ) : (
            suppliers.map(supp => (
              <Card key={supp._id} className="supplier-card">
                <h4>{supp.name}</h4>
                <p><strong>Mobile:</strong> {supp.mobile}</p>
                <p><strong>Address:</strong> {supp.address}</p>
                <p><strong>GSTIN:</strong> {supp.gstin}</p>
                <div className="card-actions">
                  <button className="btn btn-sm btn-primary" onClick={() => handleEditSupplier(supp)}>Edit</button>
                  <button className="btn btn-sm btn-danger" onClick={() => handleDeleteSupplier(supp._id)}>Delete</button>
                </div>
              </Card>
            ))
          )}
        </div>
      </Card>
    </PageContainer>
  );
}
