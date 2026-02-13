import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { manufacturerAuthAPI } from '../../api';
import '../../components/auth/Auth.css';

export default function ManufacturerLogin() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    manufacturerId: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await manufacturerAuthAPI.login(
        formData.manufacturerId,
        formData.password
      );

      // Store token and manufacturer info
      localStorage.setItem('manufacturerToken', response.data.token);
      localStorage.setItem('manufacturer', JSON.stringify(response.data.manufacturer));

      // Redirect to manufacturer dashboard
      navigate('/manufacturer/dashboard');
    } catch (err) {
      console.error('Login error:', err);
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h1>Manufacturer Login</h1>
          <p>Production Management System</p>
        </div>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="manufacturerId">Manufacturer ID</label>
            <input
              type="text"
              id="manufacturerId"
              name="manufacturerId"
              value={formData.manufacturerId}
              onChange={handleChange}
              required
              placeholder="Enter your manufacturer ID"
              autoComplete="username"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              placeholder="Enter your password"
              autoComplete="current-password"
            />
          </div>

          <button 
            type="submit" 
            className="auth-button"
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="auth-footer">
          <p>Contact admin for access issues</p>
          <a href="/login" className="auth-link">Admin Login</a>
        </div>
      </div>
    </div>
  );
}
