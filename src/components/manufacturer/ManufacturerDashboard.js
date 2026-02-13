import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { manufacturingAPI } from '../../api';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import './Manufacturing.css';

export default function ManufacturerDashboard() {
  const navigate = useNavigate();
  const [manufacturer, setManufacturer] = useState(null);
  const [productions, setProductions] = useState([]);
  const [machines, setMachines] = useState([]);
  const [spareParts, setSpareParts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    checkAuth();
    loadData();
  }, []);

  const checkAuth = () => {
    const token = localStorage.getItem('manufacturerToken');
    if (!token) {
      navigate('/manufacturer/login');
      return;
    }
    const storedManufacturer = localStorage.getItem('manufacturer');
    if (storedManufacturer) {
      setManufacturer(JSON.parse(storedManufacturer));
    }
  };

  const loadData = async () => {
    try {
      setLoading(true);
      const [prodRes, machRes, partsRes] = await Promise.all([
        manufacturingAPI.getProductions(),
        manufacturingAPI.getMachines(),
        manufacturingAPI.getSpareParts()
      ]);
      setProductions(prodRes.data.productions || []);
      setMachines(machRes.data.machines || []);
      setSpareParts(partsRes.data.spareParts || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('manufacturerToken');
    localStorage.removeItem('manufacturer');
    navigate('/manufacturer/login');
  };

  const inProductionCount = productions.filter(p => p.status === 'IN PRODUCTION').length;
  const completedCount = productions.filter(p => p.status === 'COMPLETED').length;

  if (loading) {
    return <div className="loading-container"><div className="spinner"></div><p>Loading...</p></div>;
  }

  return (
    <div className="manufacturing-container">
      <header className="manufacturing-header">
        <div className="header-left">
          <h1><i className="fa-solid fa-industry"></i> Manufacturing System</h1>
          <p>Welcome, <strong>{manufacturer?.name || 'Manufacturer'}</strong></p>
        </div>
        <button onClick={handleLogout} className="logout-btn">
          <i className="fa-solid fa-sign-out-alt"></i> Logout
        </button>
      </header>

      <nav className="manufacturing-nav">
        <button
          className={`nav-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          <i className="fa-solid fa-chart-line"></i> Dashboard
        </button>
        <button
          className={`nav-btn ${activeTab === 'create' ? 'active' : ''}`}
          onClick={() => setActiveTab('create')}
        >
          <i className="fa-solid fa-plus"></i> New Production
        </button>
        <button
          className={`nav-btn ${activeTab === 'consume' ? 'active' : ''}`}
          onClick={() => setActiveTab('consume')}
        >
          <i className="fa-solid fa-wrench"></i> Consume Parts
        </button>
        <button
          className={`nav-btn ${activeTab === 'productions' ? 'active' : ''}`}
          onClick={() => setActiveTab('productions')}
        >
          <i className="fa-solid fa-clipboard-list"></i> Productions
        </button>
        <button
          className={`nav-btn ${activeTab === 'machines' ? 'active' : ''}`}
          onClick={() => setActiveTab('machines')}
        >
          <i className="fa-solid fa-cogs"></i> Machines
        </button>
      </nav>

      <main className="manufacturing-content">
        {activeTab === 'dashboard' && (
          <DashboardView
            inProductionCount={inProductionCount}
            completedCount={completedCount}
            totalMachines={machines.length}
            recentProductions={productions.slice(0, 5)}
            spareParts={spareParts}
            onNavigate={setActiveTab}
            productions={productions}
          />
        )}
        {activeTab === 'create' && (
          <CreateProductionForm onSuccess={() => { loadData(); setActiveTab('productions'); }} />
        )}
        {activeTab === 'consume' && (
          <ConsumePartsForm onSuccess={loadData} />
        )}
        {activeTab === 'productions' && (
          <ProductionsList
            productions={productions}
            onRefresh={loadData}
            onViewDetails={(prod) => setActiveTab(`details-${prod.productionId}`)}
          />
        )}
        {activeTab === 'machines' && (
          <MachinesList machines={machines} onRefresh={loadData} />
        )}
        {activeTab.startsWith('details-') && (
          <ProductionDetails
            productionId={activeTab.replace('details-', '')}
            onBack={() => setActiveTab('productions')}
            onComplete={() => { loadData(); setActiveTab('productions'); }}
          />
        )}
      </main>
    </div>
  );
}

// Dashboard View Component
function DashboardView({ inProductionCount, completedCount, totalMachines, recentProductions, spareParts, productions, onNavigate }) {
  // Aggregate data for charts
  const productData = productions.reduce((acc, curr) => {
    const existing = acc.find(item => item.name === curr.productName);
    if (existing) {
      existing.quantity += (curr.quantityManufactured || 0);
    } else {
      acc.push({ name: curr.productName, quantity: curr.quantityManufactured || 0 });
    }
    return acc;
  }, []).sort((a, b) => b.quantity - a.quantity).slice(0, 5); // Start with top 5

  const statusData = [
    { name: 'In Production', value: inProductionCount, color: '#f59e0b' },
    { name: 'Completed', value: completedCount, color: '#10b981' }
  ];

  // Identiy low stock parts (threshold < 20 or minStockLevel)
  const lowStockParts = (spareParts || []).filter(part => part.currentStock <= (part.minStockLevel || 20));

  return (
    <div className="dashboard-view">
      {/* Key Metrics */}
      <div className="stats-grid">
        <div className="stat-card in-production" onClick={() => onNavigate('productions')}>
          <div className="stat-icon"><i className="fa-solid fa-spinner fa-spin"></i></div>
          <div className="stat-content">
            <div className="stat-value">{inProductionCount}</div>
            <div className="stat-label">In Production</div>
          </div>
        </div>
        <div className="stat-card completed" onClick={() => onNavigate('productions')}>
          <div className="stat-icon"><i className="fa-solid fa-check-circle"></i></div>
          <div className="stat-content">
            <div className="stat-value">{completedCount}</div>
            <div className="stat-label">Completed</div>
          </div>
        </div>
        <div className="stat-card machines" onClick={() => onNavigate('machines')}>
          <div className="stat-icon"><i className="fa-solid fa-cogs"></i></div>
          <div className="stat-content">
            <div className="stat-value">{totalMachines}</div>
            <div className="stat-label">Total Machines</div>
          </div>
        </div>
        <div className="stat-card low-stock" style={{ borderColor: '#ef4444' }}>
          <div className="stat-icon" style={{ color: '#ef4444', backgroundColor: '#fef2f2', borderColor: '#fca5a5' }}>
            <i className="fa-solid fa-exclamation-triangle"></i>
          </div>
          <div className="stat-content">
            <div className="stat-value">{lowStockParts.length}</div>
            <div className="stat-label">Low Stock Alerts</div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="charts-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '24px', marginBottom: '32px' }}>

        {/* Production Trends */}
        <div className="chart-card" style={{ background: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #e5e7eb', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <h3 style={{ marginBottom: '20px', color: '#1f2937', fontSize: '18px' }}><i className="fa-solid fa-chart-bar"></i> Top Manufactured Products</h3>
          <div style={{ height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={productData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                  cursor={{ fill: '#f3f4f6' }}
                />
                <Bar dataKey="quantity" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Quantity Produced" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Order Status Distribution */}
        <div className="chart-card" style={{ background: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #e5e7eb', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <h3 style={{ marginBottom: '20px', color: '#1f2937', fontSize: '18px' }}><i className="fa-solid fa-chart-pie"></i> Production Status Overview</h3>
          <div style={{ height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="dashboard-bottom-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '24px' }}>

        {/* Low Stock Alerts Table */}
        <div className="recent-section" style={{ marginTop: 0 }}>
          <h3 style={{ color: '#dc2626' }}><i className="fa-solid fa-triangle-exclamation"></i> Low Stock Alerts</h3>
          {lowStockParts.length > 0 ? (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Part Name</th>
                  <th>Current Stock</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {lowStockParts.slice(0, 5).map(part => (
                  <tr key={part._id}>
                    <td><strong>{part.name}</strong></td>
                    <td style={{ color: '#dc2626', fontWeight: 'bold' }}>{part.currentStock} {part.unit}</td>
                    <td><span className="status-badge pending">Low Stock</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="no-data" style={{ background: '#f0fdf4', color: '#166534', border: '1px solid #bbf7d0' }}>
              <i className="fa-solid fa-check-circle"></i> All spare parts are well stocked.
            </div>
          )}
          {lowStockParts.length > 5 && (
            <div style={{ textAlign: 'center', marginTop: '12px' }}>
              <button className="text-btn" onClick={() => onNavigate('consume')} style={{ color: '#3b82f6', background: 'none', border: 'none', cursor: 'pointer' }}>View All Low Stock Items</button>
            </div>
          )}
        </div>

        {/* Recent Productions (Existing) */}
        <div className="recent-section" style={{ marginTop: 0 }}>
          <h3><i className="fa-solid fa-clock-rotate-left"></i> Recent Productions</h3>
          {recentProductions.length > 0 ? (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Production ID</th>
                  <th>Product</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {recentProductions.map(prod => (
                  <tr key={prod._id}>
                    <td><strong>{prod.productionId}</strong></td>
                    <td>{prod.productName}</td>
                    <td>
                      <span className={`status-badge ${prod.status.toLowerCase().replace(' ', '-')}`}>
                        {prod.status}
                      </span>
                    </td>
                    <td>{new Date(prod.manufacturingStartDate).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="no-data">No productions yet. Start your first production!</p>
          )}
        </div>
      </div>

      {/* Quick Actions (Moved to bottom or side if preferred, currently keeping it optional or removing to save space? Let's keep it but simplified) */}
      <div className="quick-actions" style={{ marginTop: '24px' }}>
        <h3>Quick Actions</h3>
        <div className="action-buttons">
          <button className="action-btn primary" onClick={() => onNavigate('create')}>
            <i className="fa-solid fa-plus-circle"></i> Start New Production
          </button>
          <button className="action-btn" onClick={() => onNavigate('consume')}>
            <i className="fa-solid fa-wrench"></i> Consume Spare Parts
          </button>
          <button className="action-btn" onClick={() => onNavigate('machines')}>
            <i className="fa-solid fa-list-check"></i> View Inventory
          </button>
        </div>
      </div>
    </div>
  );
}

// Create Production Form Component
function CreateProductionForm({ onSuccess }) {
  const [formData, setFormData] = useState({
    productName: '',
    productCategory: '',
    quantityToManufacture: 1,
    manufacturingStartDate: new Date().toISOString().split('T')[0],
    expectedCompletionDate: '',
    productionDepartment: '',
    createdBy: '',
    remarks: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await manufacturingAPI.createProduction(formData);
      alert(`Production created successfully!\nProduction ID: ${response.data.production.productionId}`);
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create production');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-container">
      <h2><i className="fa-solid fa-plus-circle"></i> Create New Production Order</h2>
      <p className="form-subtitle">Fill in the details to start a new manufacturing production</p>

      {error && <div className="error-message">{error}</div>}

      <form onSubmit={handleSubmit} className="production-form">
        <div className="form-row">
          <div className="form-group">
            <label>Product Name *</label>
            <input
              type="text"
              name="productName"
              value={formData.productName}
              onChange={handleChange}
              placeholder="Enter product name"
              required
            />
          </div>
          <div className="form-group">
            <label>Product Category *</label>
            <input
              type="text"
              name="productCategory"
              value={formData.productCategory}
              onChange={handleChange}
              placeholder="e.g., Power Loom, Auto Loom"
              required
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Quantity to Manufacture *</label>
            <input
              type="number"
              name="quantityToManufacture"
              value={formData.quantityToManufacture}
              onChange={handleChange}
              min="1"
              required
            />
          </div>
          <div className="form-group">
            <label>Production Department *</label>
            <input
              type="text"
              name="productionDepartment"
              value={formData.productionDepartment}
              onChange={handleChange}
              placeholder="e.g., Assembly Line 1"
              required
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Manufacturing Start Date *</label>
            <input
              type="date"
              name="manufacturingStartDate"
              value={formData.manufacturingStartDate}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Expected Completion Date *</label>
            <input
              type="date"
              name="expectedCompletionDate"
              value={formData.expectedCompletionDate}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label>Created By (Operator/Supervisor) *</label>
          <input
            type="text"
            name="createdBy"
            value={formData.createdBy}
            onChange={handleChange}
            placeholder="Enter name of person creating this order"
            required
          />
        </div>

        <div className="form-group">
          <label>Remarks (Optional)</label>
          <textarea
            name="remarks"
            value={formData.remarks}
            onChange={handleChange}
            placeholder="Any additional notes..."
            rows="3"
          />
        </div>

        <button type="submit" className="submit-btn" disabled={loading}>
          {loading ? 'Creating...' : <span><i className="fa-solid fa-rocket"></i> Create Production Order</span>}
        </button>
      </form>
    </div>
  );
}

// Consume Parts Form Component
function ConsumePartsForm({ onSuccess }) {
  const [productionId, setProductionId] = useState('');
  const [activeProductions, setActiveProductions] = useState([]);
  const [production, setProduction] = useState(null);
  const [spareParts, setSpareParts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPart, setSelectedPart] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [consumedBy, setConsumedBy] = useState('');
  const [consumptions, setConsumptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Load active productions on mount
  useEffect(() => {
    loadActiveProductions();
  }, []);

  const loadActiveProductions = async () => {
    try {
      const response = await manufacturingAPI.getProductions();
      // Filter only those 'IN PRODUCTION'
      const active = (response.data.productions || []).filter(p => p.status === 'IN PRODUCTION');
      setActiveProductions(active);
    } catch (err) {
      console.error('Error loading active productions', err);
    }
  };

  const fetchProduction = async (id) => {
    if (!id) {
      setProduction(null);
      return;
    }
    setError('');
    setLoading(true);
    try {
      const response = await manufacturingAPI.getProduction(id);
      setProduction(response.data.production);
      setConsumptions(response.data.consumedParts || []);
      loadSpareParts();
    } catch (err) {
      setError(err.response?.data?.message || 'Production ID not found');
      setProduction(null);
    } finally {
      setLoading(false);
    }
  };

  const handleProductionChange = (e) => {
    const newId = e.target.value;
    setProductionId(newId);
    if (newId) {
      fetchProduction(newId);
    } else {
      setProduction(null);
    }
  };

  const loadSpareParts = async () => {
    try {
      const response = await manufacturingAPI.getSpareParts(searchTerm);
      setSpareParts(response.data.spareParts || []);
    } catch (err) {
      console.error('Error loading spare parts:', err);
    }
  };

  useEffect(() => {
    if (production) {
      loadSpareParts();
    }
  }, [searchTerm, production]);

  const handleConsume = async () => {
    if (!selectedPart || !quantity || !consumedBy) {
      setError('Please fill all fields');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await manufacturingAPI.consumeSparePart({
        productionId: production.productionId, // Ensure we use the loaded production's ID
        sparePartId: selectedPart._id,
        quantityConsumed: Number(quantity),
        consumedBy
      });

      alert('Spare part consumed successfully!');
      setSelectedPart(null);
      setQuantity(1);
      fetchProduction(productionId); // Refresh details
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to consume spare part');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-container">
      <h2><i className="fa-solid fa-wrench"></i> Consume Spare Parts</h2>

      {/* Production ID Selection */}
      <div className="lookup-section">
        <div className="form-group">
          <label>Select Active Production Order *</label>
          <select
            value={productionId}
            onChange={handleProductionChange}
            disabled={loading}
          >
            <option value="">-- Select Production Order --</option>
            {activeProductions.map(prod => (
              <option key={prod.productionId} value={prod.productionId}>
                {prod.productionId} - {prod.productName} ({prod.productionDepartment})
              </option>
            ))}
          </select>
          {activeProductions.length === 0 && (
            <small>No active production orders found. Create one first.</small>
          )}
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      {production && (
        <>
          {/* Production Details */}
          <div className="production-info-card">
            <h3><i className="fa-solid fa-info-circle"></i> Production Details</h3>
            <div className="info-grid">
              <div><strong>Production ID:</strong> {production.productionId}</div>
              <div><strong>Product:</strong> {production.productName}</div>
              <div><strong>Category:</strong> {production.productCategory}</div>
              <div><strong>Quantity:</strong> {production.quantityToManufacture}</div>
              <div><strong>Status:</strong>
                <span className={`status-badge ${production.status.toLowerCase().replace(' ', '-')}`}>
                  {production.status}
                </span>
              </div>
              <div><strong>Department:</strong> {production.productionDepartment}</div>
            </div>
          </div>

          {production.status === 'IN PRODUCTION' && (
            <>
              {/* Spare Parts Selection */}
              <div className="spare-parts-section">
                <h3><i className="fa-solid fa-search"></i> Select Spare Part to Consume</h3>
                <input
                  type="text"
                  placeholder="Search spare parts..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input"
                />

                <div className="parts-list">
                  {spareParts.map(part => (
                    <div
                      key={part._id}
                      className={`part-item ${selectedPart?._id === part._id ? 'selected' : ''}`}
                      onClick={() => setSelectedPart(part)}
                    >
                      <div className="part-info">
                        <strong>{part.name}</strong>
                      </div>
                      <div className="part-stock">
                        Stock: <strong>{part.currentStock}</strong> {part.unit}
                      </div>
                    </div>
                  ))}
                </div>

                {selectedPart && (
                  <div className="consume-form">
                    <h4>Consuming: {selectedPart.name}</h4>
                    <div className="form-row">
                      <div className="form-group">
                        <label>Quantity to Consume *</label>
                        <input
                          type="number"
                          value={quantity}
                          onChange={(e) => setQuantity(e.target.value)}
                          min="1"
                          max={selectedPart.currentStock}
                        />
                        <small>Available: {selectedPart.currentStock}</small>
                      </div>
                      <div className="form-group">
                        <label>Consumed By *</label>
                        <input
                          type="text"
                          value={consumedBy}
                          onChange={(e) => setConsumedBy(e.target.value)}
                          placeholder="Operator name"
                        />
                      </div>
                    </div>
                    <button onClick={handleConsume} className="submit-btn" disabled={loading}>
                      {loading ? 'Processing...' : <span><i className="fa-solid fa-check"></i> Confirm Consumption</span>}
                    </button>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Consumption History */}
          {consumptions.length > 0 && (
            <div className="consumption-history">
              <h3><i className="fa-solid fa-history"></i> Consumption History</h3>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Part Name</th>
                    <th>Part Number</th>
                    <th>Qty Consumed</th>
                    <th>Consumed By</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {consumptions.map(c => (
                    <tr key={c._id}>
                      <td>{c.sparePartName}</td>
                      <td>{c.sparePartNumber}</td>
                      <td>{c.quantityConsumed}</td>
                      <td>{c.consumedBy}</td>
                      <td>{new Date(c.consumptionDate).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}

// Productions List Component
function ProductionsList({ productions, onRefresh, onViewDetails }) {
  const [filter, setFilter] = useState('all');

  const filteredProductions = productions.filter(p => {
    if (filter === 'all') return true;
    return p.status === filter;
  });

  return (
    <div className="list-container">
      <div className="list-header">
        <h2><i className="fa-solid fa-list-ul"></i> Production Orders</h2>
        <div className="filter-buttons">
          <button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>All</button>
          <button className={filter === 'IN PRODUCTION' ? 'active' : ''} onClick={() => setFilter('IN PRODUCTION')}>In Production</button>
          <button className={filter === 'COMPLETED' ? 'active' : ''} onClick={() => setFilter('COMPLETED')}>Completed</button>
        </div>
      </div>

      <table className="data-table">
        <thead>
          <tr>
            <th>Production ID</th>
            <th>Product Name</th>
            <th>Category</th>
            <th>Quantity</th>
            <th>Status</th>
            <th>Start Date</th>
            <th>Created By</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredProductions.map(prod => (
            <tr key={prod._id}>
              <td><strong>{prod.productionId}</strong></td>
              <td>{prod.productName}</td>
              <td>{prod.productCategory}</td>
              <td>{prod.quantityManufactured}/{prod.quantityToManufacture}</td>
              <td>
                <span className={`status-badge ${prod.status.toLowerCase().replace(' ', '-')}`}>
                  {prod.status}
                </span>
              </td>
              <td>{new Date(prod.manufacturingStartDate).toLocaleDateString()}</td>
              <td>{prod.createdBy}</td>
              <td>
                <button className="action-btn small" onClick={() => onViewDetails(prod)}>
                  <i className="fa-regular fa-eye"></i> View
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {filteredProductions.length === 0 && (
        <p className="no-data">No productions found.</p>
      )}
    </div>
  );
}

// Machines List Component
function MachinesList({ machines, onRefresh }) {
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return isNaN(date.getTime()) ? 'N/A' : date.toLocaleDateString();
  };

  return (
    <div className="list-container">
      <div className="list-header">
        <h2><i className="fa-solid fa-cogs"></i> Completed Machines Inventory</h2>
        <button className="refresh-btn" onClick={onRefresh}>
          <i className="fa-solid fa-sync"></i> Refresh
        </button>
      </div>

      <table className="data-table">
        <thead>
          <tr>
            <th>Serial Number</th>
            <th>Product Name</th>
            <th>Quality Status</th>
            <th>Manufactured Date</th>
            <th>Storage Location</th>
          </tr>
        </thead>
        <tbody>
          {machines.map(machine => (
            <tr key={machine._id}>
              <td><strong>{machine.serialNumber}</strong></td>
              <td>{machine.machineName || machine.productName}</td>
              <td>
                <span className={`quality-badge ${machine.qualityStatus?.toLowerCase() || 'pending'}`}>
                  {machine.qualityStatus}
                </span>
              </td>
              <td>{formatDate(machine.completionDate || machine.manufacturedDate)}</td>
              <td>{machine.storageLocation || '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {machines.length === 0 && (
        <p className="no-data">No completed machines in inventory yet.</p>
      )}
    </div>
  );
}

// Production Details Component
function ProductionDetails({ productionId, onBack, onComplete }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [completeForm, setCompleteForm] = useState({
    quantityManufactured: 0,
    completedBy: '',
    storageLocation: '',
    qualityRemarks: ''
  });

  useEffect(() => {
    loadDetails();
  }, [productionId]);

  const loadDetails = async () => {
    try {
      const response = await manufacturingAPI.getProductionSummary(productionId);
      setData(response.data);
      setCompleteForm(prev => ({
        ...prev,
        quantityManufactured: response.data.production.quantityToManufacture
      }));
    } catch (error) {
      console.error('Error loading details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async () => {
    try {
      await manufacturingAPI.completeProduction(productionId, completeForm);
      alert('Production completed successfully!');
      onComplete();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to complete production');
    }
  };

  if (loading) return <div className="loading"><i className="fa-solid fa-spinner fa-spin"></i> Loading...</div>;
  if (!data) return <div className="error">Production not found</div>;

  const { production, consumedParts, summary } = data;

  return (
    <div className="details-container">
      <button className="back-btn" onClick={onBack}><i className="fa-solid fa-arrow-left"></i> Back to Productions</button>

      <div className="details-header">
        <h2>Production: {production.productionId}</h2>
        <span className={`status-badge large ${production.status.toLowerCase().replace(' ', '-')}`}>
          {production.status}
        </span>
      </div>

      <div className="details-grid">
        <div className="detail-card">
          <h3><i className="fa-solid fa-box"></i> Product Information</h3>
          <div className="detail-row"><label>Product Name:</label><span>{production.productName}</span></div>
          <div className="detail-row"><label>Category:</label><span>{production.productCategory}</span></div>
          <div className="detail-row"><label>Quantity:</label><span>{production.quantityManufactured} / {production.quantityToManufacture}</span></div>
          <div className="detail-row"><label>Department:</label><span>{production.productionDepartment}</span></div>
        </div>

        <div className="detail-card">
          <h3><i className="fa-solid fa-calendar-alt"></i> Timeline</h3>
          <div className="detail-row"><label>Start Date:</label><span>{new Date(production.manufacturingStartDate).toLocaleDateString()}</span></div>
          <div className="detail-row"><label>Expected Completion:</label><span>{new Date(production.expectedCompletionDate).toLocaleDateString()}</span></div>
          {production.actualCompletionDate && (
            <div className="detail-row"><label>Actual Completion:</label><span>{new Date(production.actualCompletionDate).toLocaleDateString()}</span></div>
          )}
          <div className="detail-row"><label>Created By:</label><span>{production.createdBy}</span></div>
        </div>
      </div>

      <div className="consumed-parts-section">
        <h3><i className="fa-solid fa-tools"></i> Spare Parts Consumed ({summary.totalPartsUsed} parts, {summary.totalQuantityConsumed} total units)</h3>
        {consumedParts.length > 0 ? (
          <table className="data-table">
            <thead>
              <tr>
                <th>Part Name</th>
                <th>Part Number</th>
                <th>Quantity</th>
                <th>Consumed By</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {consumedParts.map(c => (
                <tr key={c._id}>
                  <td>{c.sparePartName}</td>
                  <td>{c.sparePartNumber}</td>
                  <td>{c.quantityConsumed}</td>
                  <td>{c.consumedBy}</td>
                  <td>{new Date(c.consumptionDate).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="no-data">No spare parts consumed yet.</p>
        )}
      </div>

      {production.status === 'IN PRODUCTION' && (
        <div className="complete-action">
          <button className="complete-btn" onClick={() => setShowCompleteModal(true)}>
            <i className="fa-solid fa-check-circle"></i> Mark Production as Complete
          </button>
        </div>
      )}

      {showCompleteModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3><i className="fa-solid fa-clipboard-check"></i> Complete Production</h3>
            <div className="form-group">
              <label>Quantity Manufactured</label>
              <input
                type="number"
                value={completeForm.quantityManufactured}
                onChange={(e) => setCompleteForm(prev => ({ ...prev, quantityManufactured: e.target.value }))}
                max={production.quantityToManufacture}
              />
            </div>
            <div className="form-group">
              <label>Completed By *</label>
              <input
                type="text"
                value={completeForm.completedBy}
                onChange={(e) => setCompleteForm(prev => ({ ...prev, completedBy: e.target.value }))}
                placeholder="Name of person completing"
                required
              />
            </div>
            <div className="form-group">
              <label>Storage Location</label>
              <input
                type="text"
                value={completeForm.storageLocation}
                onChange={(e) => setCompleteForm(prev => ({ ...prev, storageLocation: e.target.value }))}
                placeholder="Where to store the completed product"
              />
            </div>
            <div className="form-group">
              <label>Quality Remarks</label>
              <textarea
                value={completeForm.qualityRemarks}
                onChange={(e) => setCompleteForm(prev => ({ ...prev, qualityRemarks: e.target.value }))}
                placeholder="Any quality notes..."
              />
            </div>
            <div className="modal-actions">
              <button className="cancel-btn" onClick={() => setShowCompleteModal(false)}>Cancel</button>
              <button className="confirm-btn" onClick={handleComplete}>Complete Production</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
