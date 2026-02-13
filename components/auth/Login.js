import React, { useState, useContext, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { manufacturerAuthAPI, authAPI } from '../../api';
import './Auth.css';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    loginType: 'user' // 'user' or 'manufacturer'
  });
  
  const { email, password, loginType } = formData;
  const { login, isAuthenticated, error, clearErrors } = useAuth();
  const [msg, setMsg] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateForm = () => {
    const errors = {};
    
    if (!email.trim()) {
      errors.email = loginType === 'user' ? 'Email is required' : 'Manufacturer ID or Email is required';
    } else if (loginType === 'user' && !validateEmail(email)) {
      errors.email = 'Please enter a valid email address';
    }
    
    if (!password) {
      errors.password = 'Password is required';
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }

    if (error) {
      setMsg(error);
      clearErrors();
    }
  }, [isAuthenticated, error, navigate, clearErrors]);

  const onChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    
    // Clear validation error for this field when user starts typing
    if (validationErrors[name]) {
      setValidationErrors({ ...validationErrors, [name]: '' });
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setMsg('');
    
    // Validate form
    if (!validateForm()) {
      return;
    }
    
    setIsLoading(true);
    
    try {
      if (loginType === 'manufacturer') {
        // Login as manufacturer
        const response = await manufacturerAuthAPI.login(email, password);
        localStorage.setItem('manufacturerToken', response.data.token);
        localStorage.setItem('manufacturer', JSON.stringify(response.data.manufacturer));
        navigate('/manufacturer/dashboard');
      } else {
        // Login as regular user
        const { success, error } = await login({ email, password });
        if (success) {
          navigate('/dashboard');
        } else {
          setMsg(error || 'Login failed');
        }
      }
    } catch (error) {
      console.error('Login error:', error);
      setMsg(error.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2 className="auth-title">Gowtham Looms</h2>
        <h3 className="auth-subtitle">Login to Your Account</h3>
        
        {msg && <div className="alert alert-danger">{msg}</div>}
        
        {/* Login Type Selector */}
        <div className="login-type-selector">
          <div className="login-type-buttons">
            <button
              type="button"
              className={`login-type-btn ${loginType === 'user' ? 'active' : ''}`}
              onClick={() => {
                setFormData({ ...formData, loginType: 'user' });
                setValidationErrors({});
                setMsg('');
              }}
            >
              User Login
            </button>
            <button
              type="button"
              className={`login-type-btn ${loginType === 'manufacturer' ? 'active' : ''}`}
              onClick={() => {
                setFormData({ ...formData, loginType: 'manufacturer' });
                setValidationErrors({});
                setMsg('');
              }}
            >
              Manufacturer Login
            </button>
          </div>
        </div>
        
        <form onSubmit={onSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="email">
              {loginType === 'user' ? 'Email Address' : 'Manufacturer ID'}
            </label>
            <input
              type="text"
              name="email"
              value={email}
              onChange={onChange}
              className={`form-control ${validationErrors.email ? 'is-invalid' : ''}`}
              placeholder={loginType === 'user' ? 'Enter your email' : 'Enter Manufacturer ID'}
              autoComplete={loginType === 'user' ? 'email' : 'username'}
              disabled={isLoading}
            />
            {validationErrors.email && (
              <div className="invalid-feedback">{validationErrors.email}</div>
            )}
          </div>
          
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              name="password"
              value={password}
              onChange={onChange}
              className={`form-control ${validationErrors.password ? 'is-invalid' : ''}`}
              placeholder="Enter your password"
              autoComplete="current-password"
              disabled={isLoading}
            />
            {validationErrors.password && (
              <div className="invalid-feedback">{validationErrors.password}</div>
            )}
          </div>
          
          <button 
            type="submit" 
            className="btn btn-primary btn-block"
            disabled={isLoading}
          >
            {isLoading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        
        <div className="auth-footer">
          Contact administrator to create an account.
        </div>
      </div>
    </div>
  );
};

export default Login;
