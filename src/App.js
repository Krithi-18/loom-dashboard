import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, NavLink } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import PrivateRoute from './components/routing/PrivateRoute';
import { TopNav } from './components/Layout';

import Login from './components/auth/Login';
import Dashboard from './components/pages/Dashboard';
import Inventory from './components/pages/Inventory';
import Billing from './components/pages/Billing';
import Purchases from './components/pages/Purchases';
import Customers from './components/pages/Customers';
import Reports from './components/pages/Reports';
import Settings from './components/pages/Settings';
import Employees from './components/pages/Employees';
import Returns from './components/pages/Returns';
import PurchaseReturns from './components/pages/PurchaseReturns';
import SpareParts from './components/pages/SpareParts';
import SalesRecords from './components/pages/SalesRecords';

// Manufacturer components
import ManufacturerLogin from './components/manufacturer/ManufacturerLogin';
import ManufacturerDashboard from './components/manufacturer/ManufacturerDashboard';
import ManufacturingHistory from './components/ManufacturingHistory';

function AppContent() {
  const { logout } = useAuth();

  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <div className="App">
        <Routes>
          <Route path="/login" element={<Login />} />

          {/* Manufacturer routes */}
          <Route path="/manufacturer/login" element={<ManufacturerLogin />} />
          <Route path="/manufacturer/dashboard" element={<ManufacturerDashboard />} />

          <Route
            path="/*"
            element={
              <PrivateRoute>
                <>
                  <TopNav user={{}} onLogout={logout} />
                  <div className="layout-wrapper">
                    <nav className="sidebar-nav">
                      <NavLink to="/dashboard" className="nav-link" end>Dashboard</NavLink>
                      <NavLink to="/inventory" className="nav-link">Inventory</NavLink>
                      <NavLink to="/billing" className="nav-link">Billing</NavLink>
                      <NavLink to="/billing" state={{ createInvoice: true }} className="nav-link create-invoice-btn" style={{ color: '#ec4899', fontWeight: 'bold' }}>+ Create Invoice</NavLink>
                      <NavLink to="/purchases" className="nav-link">Purchases</NavLink>
                      <NavLink to="/returns" className="nav-link">Sales Returns</NavLink>
                      <NavLink to="/purchase-returns" className="nav-link">Purchase Returns</NavLink>
                      <NavLink to="/customers" className="nav-link">Customers</NavLink>
                      <NavLink to="/employees" className="nav-link">Employees</NavLink>
                    </nav>
                    <div className="main-content">
                      <Routes>
                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/inventory" element={<Inventory />} />
                        <Route path="/spare-parts" element={<SpareParts />} />
                        <Route path="/sales-records" element={<SalesRecords />} />
                        <Route path="/manufacturing-history" element={<ManufacturingHistory />} />
                        <Route path="/billing" element={<Billing />} />
                        <Route path="/purchases" element={<Purchases />} />
                        <Route path="/customers" element={<Customers />} />
                        <Route path="/employees" element={<Employees />} />
                        <Route path="/returns" element={<Returns />} />
                        <Route path="/purchase-returns" element={<PurchaseReturns />} />
                        <Route path="/reports" element={<Reports />} />
                        <Route path="/settings" element={<Settings />} />
                        <Route path="/" element={<Navigate to="/dashboard" />} />
                      </Routes>
                    </div>
                  </div>
                </>
              </PrivateRoute>
            }
          />
        </Routes>
      </div>
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
