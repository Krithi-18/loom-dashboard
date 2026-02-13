import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { reportsAPI, salesAPI } from '../../api';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  AreaChart, Area
} from 'recharts';
import '../../styles/Dashboard.css';

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    todaySales: 0,
    monthlySales: 0,
    totalParts: 0,
    lowStockCount: 0
  });
  const [loading, setLoading] = useState(true);
  const [showLowStockModal, setShowLowStockModal] = useState(false);
  const [lowStockItems, setLowStockItems] = useState([]);
  const [loadingLowStock, setLoadingLowStock] = useState(false);
  const [showTotalPartsModal, setShowTotalPartsModal] = useState(false);
  const [totalPartsItems, setTotalPartsItems] = useState([]);
  const [loadingTotalParts, setLoadingTotalParts] = useState(false);
  const [showMonthlySalesModal, setShowMonthlySalesModal] = useState(false);
  const [monthlySalesItems, setMonthlySalesItems] = useState([]);
  const [loadingMonthlySales, setLoadingMonthlySales] = useState(false);
  const [showTodaySalesModal, setShowTodaySalesModal] = useState(false);
  const [todaySalesItems, setTodaySalesItems] = useState([]);
  const [loadingTodaySales, setLoadingTodaySales] = useState(false);

  // Chart Data
  const [salesTrend, setSalesTrend] = useState([]);
  const [topProducts, setTopProducts] = useState([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const currentMonth = new Date().toISOString().substring(0, 7);

      const [
        dailyRes,
        monthlyRes,
        currentStockRes,
        lowStockRes,
        partsRes
      ] = await Promise.all([
        reportsAPI.dailySales(),
        reportsAPI.monthlySales(),
        reportsAPI.currentStock(),
        reportsAPI.lowStock(),
        reportsAPI.partsSales()
      ]);

      const todayData = dailyRes.data.find(d => d._id === today) || { total: 0 };
      const monthData = monthlyRes.data.find(m => m._id === currentMonth) || { total: 0 };

      setStats({
        todaySales: todayData.total,
        monthlySales: monthData.total,
        totalParts: currentStockRes.data?.length || 0,
        lowStockCount: lowStockRes.data?.length || 0
      });
      setLowStockItems(lowStockRes.data || []);
      setTotalPartsItems(currentStockRes.data || []);
      setMonthlySalesItems(monthlyRes.data || []);

      // Process Sales Trend (Last 6 months or all months if less)
      const months = monthlyRes.data.slice(-6).map(m => ({
        name: new Date(`${m._id}-01`).toLocaleString('defult', { month: 'short' }),
        total: m.total
      }));
      setSalesTrend(months);

      // Process Top Products
      const products = (partsRes.data || [])
        .sort((a, b) => b.qty - a.qty) // Sort by quantity sold
        .slice(0, 5); // Top 5
      setTopProducts(products);
    } catch (err) {
      console.error('Error loading dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const handleLowStockClick = async () => {
    setShowLowStockModal(true);
    setLoadingLowStock(true);
    try {
      const response = await reportsAPI.lowStock();
      setLowStockItems(response.data || []);
    } catch (err) {
      console.error('Error loading low stock items:', err);
      setLowStockItems([]);
    } finally {
      setLoadingLowStock(false);
    }
  };

  const handleTotalPartsClick = async () => {
    setShowTotalPartsModal(true);
    setLoadingTotalParts(true);
    try {
      const response = await reportsAPI.currentStock();
      setTotalPartsItems(response.data || []);
    } catch (err) {
      console.error('Error loading total spare parts:', err);
      setTotalPartsItems([]);
    } finally {
      setLoadingTotalParts(false);
    }
  };

  const handleMonthlySalesClick = async () => {
    setShowMonthlySalesModal(true);
    setLoadingMonthlySales(true);
    try {
      const response = await reportsAPI.monthlySales();
      setMonthlySalesItems(response.data || []);
    } catch (err) {
      console.error('Error loading monthly sales:', err);
      setMonthlySalesItems([]);
    } finally {
      setLoadingMonthlySales(false);
    }
  };

  const handleTodaySalesClick = async () => {
    setShowTodaySalesModal(true);
    setLoadingTodaySales(true);
    try {
      const today = new Date().toISOString().split('T')[0];
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowStr = tomorrow.toISOString().split('T')[0];
      const response = await salesAPI.getByDateRange(today, tomorrowStr);
      setTodaySalesItems(response.data || []);
    } catch (err) {
      console.error('Error loading today sales:', err);
      setTodaySalesItems([]);
    } finally {
      setLoadingTodaySales(false);
    }
  };

  const formatMonthLabel = (monthId) => {
    if (!monthId) return 'N/A';
    const date = new Date(`${monthId}-01T00:00:00`);
    if (Number.isNaN(date.getTime())) return monthId;
    return date.toLocaleString('en-IN', { month: 'short', year: 'numeric' });
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="manufacturer-container">
      <div className="manufacturer-header">
        <div className="header-content">
          <h1>User Dashboard</h1>
          <p>Welcome, User</p>
        </div>
        <button onClick={handleLogout} className="logout-btn">Logout</button>
      </div>

      <div className="dashboard-stats">
        <div className="stat-card" onClick={handleTodaySalesClick}>
          <div className="stat-value">₹{stats.todaySales?.toFixed(2) || 0}</div>
          <div className="stat-label">Today's Sales</div>
        </div>

        <div className="stat-card" onClick={handleMonthlySalesClick}>
          <div className="stat-value">₹{stats.monthlySales?.toFixed(2) || 0}</div>
          <div className="stat-label">Monthly Sales</div>
        </div>

        <div className="stat-card" onClick={handleTotalPartsClick}>
          <div className="stat-value">{stats.totalParts}</div>
          <div className="stat-label">Total Spare Parts</div>
        </div>

        <div className="stat-card alert-card" onClick={handleLowStockClick}>
          <div className="stat-value">{stats.lowStockCount}</div>
          <div className="stat-label">Low Stock Items</div>
        </div>
      </div>

      <div className="dashboard-charts" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '20px', margin: '20px 20px 0' }}>
        {/* Sales Trend Chart */}
        <div className="chart-card" style={{ background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <h3 style={{ marginBottom: '15px', color: '#1f2937' }}>Sales Trend (Last 6 Months)</h3>
          <div style={{ height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesTrend}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#8884d8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="total" stroke="#8884d8" fillOpacity={1} fill="url(#colorSales)" name="Total Sales (₹)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Selling Products Chart */}
        <div className="chart-card" style={{ background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <h3 style={{ marginBottom: '15px', color: '#1f2937' }}>Top 5 Selling Products</h3>
          <div style={{ height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topProducts} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={100} />
                <Tooltip />
                <Legend />
                <Bar dataKey="qty" fill="#82ca9d" name="Quantity Sold" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="full-width" style={{ background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)' }}>
          <h3>Quick Links</h3>
          <div className="quick-links">
            <a href="/inventory" className="quick-link-btn">Add/Manage Parts</a>
            <a href="/spare-parts" className="quick-link-btn">Spare Parts</a>
            <a href="/sales-records" className="quick-link-btn">Sales Records</a>
            <a href="/billing" className="quick-link-btn">Billing</a>
            <a href="/purchases" className="quick-link-btn">Record Purchase</a>
            <a href="/reports" className="quick-link-btn">View Reports</a>
          </div>
        </div>
      </div>

      {showLowStockModal && (
        <div className="modal-overlay" onClick={() => setShowLowStockModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Low Stock Items</h2>
            {loadingLowStock ? (
              <p>Loading low stock items...</p>
            ) : lowStockItems.length === 0 ? (
              <p className="no-data">No low stock items</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table>
                  <thead>
                    <tr>
                      <th>Part Name</th>
                      <th>Part Number</th>
                      <th style={{ textAlign: 'right' }}>Current Stock</th>
                      <th style={{ textAlign: 'right' }}>Min Stock</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lowStockItems.map((item) => (
                      <tr key={item._id}>
                        <td>{item.name || 'N/A'}</td>
                        <td>{item.partNumber || 'N/A'}</td>
                        <td style={{ textAlign: 'right' }}>{item.currentStock ?? 0}</td>
                        <td style={{ textAlign: 'right' }}>{item.minStockLevel ?? 0}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setShowLowStockModal(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {showTotalPartsModal && (
        <div className="modal-overlay" onClick={() => setShowTotalPartsModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Total Spare Parts</h2>
            {loadingTotalParts ? (
              <p>Loading spare parts...</p>
            ) : totalPartsItems.length === 0 ? (
              <p className="no-data">No spare parts found</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table>
                  <thead>
                    <tr>
                      <th>Part Name</th>
                      <th>Part Number</th>
                      <th style={{ textAlign: 'right' }}>Current Stock</th>
                      <th style={{ textAlign: 'right' }}>Min Stock</th>
                    </tr>
                  </thead>
                  <tbody>
                    {totalPartsItems.map((item) => (
                      <tr key={item._id}>
                        <td>{item.name || 'N/A'}</td>
                        <td>{item.partNumber || 'N/A'}</td>
                        <td style={{ textAlign: 'right' }}>{item.currentStock ?? 0}</td>
                        <td style={{ textAlign: 'right' }}>{item.minStockLevel ?? 0}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setShowTotalPartsModal(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {showMonthlySalesModal && (
        <div className="modal-overlay" onClick={() => setShowMonthlySalesModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Monthly Sales</h2>
            {loadingMonthlySales ? (
              <p>Loading monthly sales...</p>
            ) : monthlySalesItems.length === 0 ? (
              <p className="no-data">No monthly sales found</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table>
                  <thead>
                    <tr>
                      <th>Month</th>
                      <th style={{ textAlign: 'right' }}>Total Sales</th>
                    </tr>
                  </thead>
                  <tbody>
                    {monthlySalesItems.map((item) => (
                      <tr key={item._id}>
                        <td>{formatMonthLabel(item._id)}</td>
                        <td style={{ textAlign: 'right' }}>₹{(item.total || 0).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setShowMonthlySalesModal(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {showTodaySalesModal && (
        <div className="modal-overlay" onClick={() => setShowTodaySalesModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Today's Sales</h2>
            {loadingTodaySales ? (
              <p>Loading today's sales...</p>
            ) : todaySalesItems.length === 0 ? (
              <p className="no-data">No sales recorded today</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table>
                  <thead>
                    <tr>
                      <th>Time</th>
                      <th>Part Name</th>
                      <th style={{ textAlign: 'right' }}>Quantity</th>
                      <th style={{ textAlign: 'right' }}>Unit Price</th>
                      <th style={{ textAlign: 'right' }}>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {todaySalesItems.map((item) => (
                      <tr key={item._id}>
                        <td>{new Date(item.dateSold || item.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</td>
                        <td>{item.sparePartName || item.sparePartID?.name || 'N/A'}</td>
                        <td style={{ textAlign: 'right' }}>{item.quantitySold ?? 0}</td>
                        <td style={{ textAlign: 'right' }}>₹{(item.unitPrice || 0).toFixed(2)}</td>
                        <td style={{ textAlign: 'right' }}>₹{(item.totalAmount || 0).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setShowTodaySalesModal(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
