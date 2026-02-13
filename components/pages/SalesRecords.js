import React, { useState, useEffect } from 'react';
import { PageContainer, PageHeader, Card } from '../Layout';
import { salesAPI } from '../../api';
import '../../styles/SalesRecords.css';

export default function SalesRecords() {
  const [records, setRecords] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(false);
  const [filterDate, setFilterDate] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, [filterDate]);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      let recordsRes;
      if (filterDate) {
        const startDate = filterDate + 'T00:00:00';
        const endDate = filterDate + 'T23:59:59';
        recordsRes = await salesAPI.getByDateRange(startDate, endDate);
      } else {
        recordsRes = await salesAPI.listRecords();
      }
      
      const statsRes = await salesAPI.getStats();
      
      setRecords(recordsRes.data);
      setStats(statsRes.data);
    } catch (err) {
      console.error('Error loading data:', err);
      setError('Failed to load sales records');
    } finally {
      setLoading(false);
    }
  };

  const calculateTotalRevenue = () => {
    return records.reduce((sum, record) => sum + record.totalAmount, 0);
  };

  const calculateTotalQuantity = () => {
    return records.reduce((sum, record) => sum + record.quantitySold, 0);
  };

  if (loading) return <PageContainer><p>Loading...</p></PageContainer>;

  return (
    <PageContainer>
      <PageHeader title="Sales Records" subtitle="Track all spare parts sales transactions" />

      {error && <div className="alert alert-danger">{error}</div>}

      {/* Overall Statistics */}
      <div className="stats-grid">
        <Card className="stat-card">
          <div className="stat-value">{stats.totalSalesRecords || 0}</div>
          <div className="stat-label">Total Sales Transactions</div>
        </Card>
        <Card className="stat-card">
          <div className="stat-value">₹{(stats.totalSalesAmount || 0).toFixed(2)}</div>
          <div className="stat-label">Total Sales Revenue</div>
        </Card>
        <Card className="stat-card">
          <div className="stat-value">{stats.totalQuantitySold || 0}</div>
          <div className="stat-label">Total Quantity Sold</div>
        </Card>
      </div>

      {/* Filter and Data Section */}
      <Card>
        <div className="filter-section">
          <label>Filter by Date:</label>
          <input 
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
          />
          {filterDate && (
            <button 
              className="btn btn-secondary"
              onClick={() => setFilterDate('')}
            >
              Clear Filter
            </button>
          )}
        </div>

        {filterDate && (
          <div className="filter-stats">
            <p><strong>For {new Date(filterDate).toLocaleDateString()}:</strong></p>
            <p>Revenue: ₹{calculateTotalRevenue().toFixed(2)}</p>
            <p>Quantity Sold: {calculateTotalQuantity()} units</p>
          </div>
        )}

        <h2>Sales Transactions</h2>
        {records.length === 0 ? (
          <p>No sales records found.</p>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Record ID</th>
                  <th>Spare Part</th>
                  <th>Quantity Sold</th>
                  <th>Unit Price</th>
                  <th>Total Amount</th>
                  <th>Date Sold</th>
                  <th>Invoice ID</th>
                </tr>
              </thead>
              <tbody>
                {records.map(record => (
                  <tr key={record._id}>
                    <td><code>{record.recordID}</code></td>
                    <td>{record.sparePartName}</td>
                    <td>{record.quantitySold}</td>
                    <td>₹{record.unitPrice.toFixed(2)}</td>
                    <td><strong>₹{record.totalAmount.toFixed(2)}</strong></td>
                    <td>{new Date(record.dateSold).toLocaleDateString()}</td>
                    <td>{record.invoiceID || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Top Selling Parts */}
      {stats.topSellingParts && stats.topSellingParts.length > 0 && (
        <Card style={{ marginTop: '20px' }}>
          <h2>Top Selling Parts</h2>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Part Name</th>
                  <th>Total Quantity</th>
                  <th>Total Revenue</th>
                </tr>
              </thead>
              <tbody>
                {stats.topSellingParts.map((part, idx) => (
                  <tr key={part._id}>
                    <td>{idx + 1}</td>
                    <td>{part.partDetails[0]?.name || 'Unknown'}</td>
                    <td>{part.totalQty}</td>
                    <td>₹{part.totalAmount.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </PageContainer>
  );
}
