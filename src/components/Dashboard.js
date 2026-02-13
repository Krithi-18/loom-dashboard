import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="dashboard-container">
      <nav className="navbar">
        <div className="navbar-brand">Gowtham Looms</div>
        <button onClick={handleLogout} className="btn btn-logout">
          Logout
        </button>
      </nav>
      
      <div className="dashboard-content">
        <h1>Welcome, {user?.name}!</h1>
        <p>You are now logged in to Gowtham Looms Dashboard.</p>
        <div className="dashboard-card">
          <h3>Account Information</h3>
          <p><strong>Name:</strong> {user?.name}</p>
          <p><strong>Email:</strong> {user?.email}</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
