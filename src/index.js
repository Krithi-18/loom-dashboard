import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/index.css';
import './styles/Layout.css';
import './styles/Dashboard.css';
import './styles/Inventory.css';
import './styles/Billing.css';
import './styles/Purchases.css';
import './styles/Customers.css';
import './styles/Settings.css';
import './styles/Reports.css';
import './styles/Employees.css';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
