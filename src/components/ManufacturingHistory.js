import React, { useState, useEffect } from 'react';
import { manufacturingHistoryAPI } from '../api';
import './ManufacturingHistory.css';

export default function ManufacturingHistory() {
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    status: ''
  });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [viewType, setViewType] = useState('history'); // 'history' or 'stats'

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [historyRes, statsRes] = await Promise.all([
        manufacturingHistoryAPI.list(),
        manufacturingHistoryAPI.getStats()
      ]);

      setHistory(historyRes.data.history || []);
      setStats(statsRes.data.stats);
    } catch (error) {
      console.error('Error loading data:', error);
      setMessage('Error loading manufacturing history');
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = async () => {
    try {
      setLoading(true);
      let response;

      if (filters.startDate && filters.endDate) {
        response = await manufacturingHistoryAPI.getByDateRange(
          filters.startDate,
          filters.endDate
        );
      } else {
        response = await manufacturingHistoryAPI.list();
      }

      let filtered = response.data.history || [];

      if (filters.status) {
        filtered = filtered.filter(item => item.status === filters.status);
      }

      setHistory(filtered);
    } catch (error) {
      console.error('Error filtering:', error);
      setMessage('Error filtering data');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFilters({ startDate: '', endDate: '', status: '' });
    loadData();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'status-completed';
      case 'in-production':
        return 'status-in-progress';
      case 'pending':
        return 'status-pending';
      case 'cancelled':
        return 'status-cancelled';
      default:
        return '';
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString() + ' ' + new Date(date).toLocaleTimeString();
  };

  if (loading && viewType === 'history') return <div className="loading">Loading...</div>;

  return (
    <div className="manufacturing-history-container">
      <div className="history-header">
        <h1>Manufacturing History & Analytics</h1>
        <div className="view-toggle">
          <button
            className={`toggle-btn ${viewType === 'history' ? 'active' : ''}`}
            onClick={() => setViewType('history')}
          >
            History
          </button>
          <button
            className={`toggle-btn ${viewType === 'stats' ? 'active' : ''}`}
            onClick={() => { setViewType('stats'); }}
          >
            Statistics
          </button>
        </div>
      </div>

      {message && (
        <div className={`message ${message.includes('Error') ? 'error' : 'success'}`}>
          {message}
        </div>
      )}

      {viewType === 'history' ? (
        <>
          {/* Filters */}
          <div className="filters-section">
            <h3>Filter History</h3>
            <div className="filters">
              <div className="filter-group">
                <label>Start Date</label>
                <input
                  type="date"
                  value={filters.startDate}
                  onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                />
              </div>

              <div className="filter-group">
                <label>End Date</label>
                <input
                  type="date"
                  value={filters.endDate}
                  onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                />
              </div>

              <div className="filter-group">
                <label>Status</label>
                <select
                  value={filters.status}
                  onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                >
                  <option value="">All Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="in-production">In Production</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div className="filter-actions">
                <button onClick={handleFilter} className="filter-btn">
                  Apply Filter
                </button>
                <button onClick={handleReset} className="reset-btn">
                  Reset
                </button>
              </div>
            </div>
          </div>

          {/* History Table */}
          <div className="history-table-section">
            <h3>Production Records ({history.length})</h3>
            {history.length === 0 ? (
              <p className="no-data">No production records found</p>
            ) : (
              <div className="table-wrapper">
                <table className="history-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Product</th>
                      <th>Manufacturer</th>
                      <th>Quantity</th>
                      <th>Produced</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((record) => (
                      <tr key={record._id}>
                        <td className="date-cell">
                          {formatDate(record.createdAt)}
                        </td>
                        <td>
                          <div className="product-info">
                            <strong>{record.productId?.name}</strong>
                            <small>{record.productId?.sparePartCode}</small>
                          </div>
                        </td>
                        <td>{record.manufacturerId?.name}</td>
                        <td>{record.quantityToProduce} units</td>
                        <td>{record.quantityProduced || 0} units</td>
                        <td>
                          <span className={`status-badge ${getStatusColor(record.status)}`}>
                            {record.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      ) : (
        <>
          {/* Statistics View */}
          {stats && (
            <div className="stats-section">
              <h3>Manufacturing Statistics</h3>
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-value">{stats.totalProductions}</div>
                  <div className="stat-label">Total Productions</div>
                </div>

                <div className="stat-card completed">
                  <div className="stat-value">{stats.completedProductions}</div>
                  <div className="stat-label">Completed</div>
                </div>

                <div className="stat-card in-progress">
                  <div className="stat-value">{stats.inProgressProductions}</div>
                  <div className="stat-label">In Progress</div>
                </div>

                <div className="stat-card pending">
                  <div className="stat-value">{stats.pendingProductions}</div>
                  <div className="stat-label">Pending</div>
                </div>

                <div className="stat-card cancelled">
                  <div className="stat-value">{stats.cancelledProductions}</div>
                  <div className="stat-label">Cancelled</div>
                </div>

                <div className="stat-card highlight">
                  <div className="stat-value">{stats.totalQuantityProduced}</div>
                  <div className="stat-label">Total Quantity Produced</div>
                </div>

                <div className="stat-card rate">
                  <div className="stat-value">{stats.completionRate}</div>
                  <div className="stat-label">Completion Rate</div>
                </div>
              </div>

              {/* Status Breakdown */}
              <div className="breakdown-section">
                <h3>Status Breakdown</h3>
                <div className="breakdown-bars">
                  <div className="breakdown-item">
                    <div className="breakdown-label">Completed</div>
                    <div className="breakdown-bar">
                      <div 
                        className="breakdown-fill completed"
                        style={{
                          width: `${stats.totalProductions > 0 ? (stats.completedProductions / stats.totalProductions) * 100 : 0}%`
                        }}
                      ></div>
                    </div>
                    <div className="breakdown-value">{stats.completedProductions}/{stats.totalProductions}</div>
                  </div>

                  <div className="breakdown-item">
                    <div className="breakdown-label">In Progress</div>
                    <div className="breakdown-bar">
                      <div 
                        className="breakdown-fill in-progress"
                        style={{
                          width: `${stats.totalProductions > 0 ? (stats.inProgressProductions / stats.totalProductions) * 100 : 0}%`
                        }}
                      ></div>
                    </div>
                    <div className="breakdown-value">{stats.inProgressProductions}/{stats.totalProductions}</div>
                  </div>

                  <div className="breakdown-item">
                    <div className="breakdown-label">Pending</div>
                    <div className="breakdown-bar">
                      <div 
                        className="breakdown-fill pending"
                        style={{
                          width: `${stats.totalProductions > 0 ? (stats.pendingProductions / stats.totalProductions) * 100 : 0}%`
                        }}
                      ></div>
                    </div>
                    <div className="breakdown-value">{stats.pendingProductions}/{stats.totalProductions}</div>
                  </div>

                  <div className="breakdown-item">
                    <div className="breakdown-label">Cancelled</div>
                    <div className="breakdown-bar">
                      <div 
                        className="breakdown-fill cancelled"
                        style={{
                          width: `${stats.totalProductions > 0 ? (stats.cancelledProductions / stats.totalProductions) * 100 : 0}%`
                        }}
                      ></div>
                    </div>
                    <div className="breakdown-value">{stats.cancelledProductions}/{stats.totalProductions}</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
