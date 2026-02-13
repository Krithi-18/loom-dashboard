import React, { useState, useEffect } from 'react';
import { PageContainer, PageHeader, Card } from '../Layout';
import { reportsAPI } from '../../api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import '../../styles/Reports.css';

export default function Reports() {
  const [activeTab, setActiveTab] = useState('sales');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadReportData(activeTab);
  }, [activeTab]);

  const loadReportData = async (tab) => {
    setLoading(true);
    try {
      let res;
      if (tab === 'daily') {
        res = await reportsAPI.dailySales();
      } else if (tab === 'monthly') {
        res = await reportsAPI.monthlySales();
      } else if (tab === 'parts') {
        res = await reportsAPI.partsSales();
      } else if (tab === 'current') {
        res = await reportsAPI.currentStock();
      } else if (tab === 'low') {
        res = await reportsAPI.lowStock();
      }
      setData(res.data || []);
    } catch (err) {
      console.error('Error loading report:', err);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'daily', label: 'Daily Sales' },
    { id: 'monthly', label: 'Monthly Sales' },
    { id: 'parts', label: 'Part-wise Sales' },
    { id: 'current', label: 'Current Stock' },
    { id: 'low', label: 'Low Stock' }
  ];

  return (
    <PageContainer>
      <PageHeader title="Reports" subtitle="Sales, Inventory, and GST reports" />

      <Card className="tabs-card">
        <div className="tabs">
          {tabs.map(tab => (
            <button
              key={tab.id}
              className={`tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <p>Loading...</p>
        ) : data.length === 0 ? (
          <p>No data available</p>
        ) : (
          <div className="report-data">            {/* Chart Section - Show for Daily and Monthly Sales */}
            {(activeTab === 'daily' || activeTab === 'monthly') && (
              <div className="chart-container">
                <h3>{activeTab === 'daily' ? 'Daily Sales Trend' : 'Monthly Sales Trend'}</h3>
                <ResponsiveContainer width="100%" height={350}>
                  <LineChart data={data.map(row => ({
                    name: row._id,
                    sales: row.total || 0
                  }))}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                    <XAxis 
                      dataKey="name" 
                      angle={-45} 
                      textAnchor="end" 
                      height={80}
                      stroke="#666"
                      style={{ fontSize: '12px' }}
                    />
                    <YAxis 
                      stroke="#666"
                      style={{ fontSize: '12px' }}
                      tickFormatter={(value) => `₹${(value/1000).toFixed(0)}k`}
                    />
                    <Tooltip 
                      formatter={(value) => `₹${value.toFixed(2)}`}
                      contentStyle={{ 
                        backgroundColor: '#fff', 
                        border: '1px solid #ccc',
                        borderRadius: '8px',
                        padding: '10px'
                      }}
                    />
                    <Legend wrapperStyle={{ paddingTop: '20px' }} />
                    <Line 
                      type="monotone" 
                      dataKey="sales" 
                      stroke="#4682B4" 
                      strokeWidth={3}
                      dot={{ fill: '#4682B4', r: 5 }}
                      activeDot={{ r: 7 }}
                      name="Sales Amount"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Table Section */}            <table className="report-table">
              <thead>
                <tr>
                  {activeTab === 'daily' && (
                    <>
                      <th>Date</th>
                      <th>Sales Amount</th>
                    </>
                  )}
                  {activeTab === 'monthly' && (
                    <>
                      <th>Month</th>
                      <th>Sales Amount</th>
                    </>
                  )}
                  {activeTab === 'parts' && (
                    <>
                      <th>Part Number</th>
                      <th>Part Name</th>
                      <th>Quantity Sold</th>
                      <th>Total Amount</th>
                    </>
                  )}
                  {activeTab === 'current' && (
                    <>
                      <th>Part Name</th>
                      <th>Part Number</th>
                      <th>Current Stock</th>
                      <th>Min Level</th>
                    </>
                  )}
                  {activeTab === 'low' && (
                    <>
                      <th>Part Name</th>
                      <th>Part Number</th>
                      <th>Current Stock</th>
                      <th>Min Level</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody>
                {data.map((row, idx) => (
                  <tr key={idx}>
                    {activeTab === 'daily' && (
                      <>
                        <td>{row._id}</td>
                        <td>₹{row.total?.toFixed(2) || 0}</td>
                      </>
                    )}
                    {activeTab === 'monthly' && (
                      <>
                        <td>{row._id}</td>
                        <td>₹{row.total?.toFixed(2) || 0}</td>
                      </>
                    )}
                    {activeTab === 'parts' && (
                      <>
                        <td>{row.partNumber}</td>
                        <td>{row.name}</td>
                        <td>{row.qty}</td>
                        <td>₹{row.total?.toFixed(2) || 0}</td>
                      </>
                    )}
                    {activeTab === 'current' && (
                      <>
                        <td>{row.name}</td>
                        <td>{row.partNumber}</td>
                        <td>{row.currentStock}</td>
                        <td>{row.minStockLevel}</td>
                      </>
                    )}
                    {activeTab === 'low' && (
                      <>
                        <td>{row.name}</td>
                        <td>{row.partNumber}</td>
                        <td>{row.currentStock}</td>
                        <td>{row.minStockLevel}</td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </PageContainer>
  );
}
