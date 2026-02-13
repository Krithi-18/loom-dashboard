import React, { useEffect, useState, useRef } from 'react';
import { PageContainer, PageHeader, Card } from '../Layout';
import AttendanceModule from '../modules/AttendanceModule';
import { employeesAPI } from '../../api';
import '../../styles/Employees.css';

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const attendanceCardRef = useRef(null);
  const [form, setForm] = useState({
    name: '',
    role: '',
    email: '',
    phone: '',
    salary: 0,
    joinDate: new Date().toISOString().split('T')[0],
    status: 'Active'
  });

  useEffect(() => {
    loadEmployees();
  }, []);

  const loadEmployees = async () => {
    setLoading(true);
    try {
      const res = await employeesAPI.list();
      setEmployees(res.data);
      if (selectedEmployee) {
        const refreshed = res.data.find(e => e._id === selectedEmployee._id);
        setSelectedEmployee(refreshed || null);
      }
    } catch (err) {
      console.error('Error loading employees:', err);
      alert('Unable to load employees');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: name === 'salary' ? Number(value) : value });
  };

  const validateForm = () => {
    if (!form.name || form.name.trim().length < 2) {
      alert('Name must be at least 2 characters');
      return false;
    }
    if (form.salary < 0) {
      alert('Salary cannot be negative');
      return false;
    }
    if (form.phone && !/^[0-9]{10}$/.test(form.phone)) {
      alert('Phone must be exactly 10 digits');
      return false;
    }
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      alert('Invalid email format');
      return false;
    }
    return true;
  };

  const resetForm = () => {
    setForm({
      name: '',
      role: '',
      email: '',
      phone: '',
      salary: 0,
      joinDate: new Date().toISOString().split('T')[0],
      status: 'Active'
    });
    setEditingId(null);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      if (editingId) {
        await employeesAPI.update(editingId, form);
        alert('Employee updated');
      } else {
        await employeesAPI.create(form);
        alert('Employee created');
      }
      setShowForm(false);
      resetForm();
      loadEmployees();
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving employee');
    }
  };

  const handleEdit = (emp) => {
    setForm({
      name: emp.name || '',
      role: emp.role || '',
      email: emp.email || '',
      phone: emp.phone || '',
      salary: emp.salary || 0,
      joinDate: emp.joinDate ? emp.joinDate.split('T')[0] : new Date().toISOString().split('T')[0],
      status: emp.status || 'Active'
    });
    setEditingId(emp._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this employee?')) return;
    try {
      await employeesAPI.remove(id);
      if (selectedEmployee?._id === id) setSelectedEmployee(null);
      loadEmployees();
    } catch (err) {
      alert('Error deleting employee');
    }
  };

  const handleAttendanceClick = (emp) => {
    setSelectedEmployee(emp);
    // Use a small delay to ensure the DOM has rendered the attendance card
    setTimeout(() => {
      const element = attendanceCardRef.current;
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 150);
  };

  /**
   * Handle attendance update from AttendanceModule
   * Refreshes employee data from database
   */
  const handleAttendanceUpdate = async (updatedEmployee) => {
    // Update selected employee with fresh data from database
    setSelectedEmployee(updatedEmployee);
    // Refresh all employees list to keep in sync
    loadEmployees();
  };

  const attendanceOptions = ['Present', 'Absent', 'Leave', 'Half Day'];

  return (
    <PageContainer>
      <PageHeader title="Employees" subtitle="Manage staff, salary, and attendance" />

      <div className="employees-header">
        <button className="btn btn-primary" onClick={() => { setShowForm(true); resetForm(); }}>+ Add Employee</button>
      </div>

      {showForm && (
        <Card className="form-card">
          <h3>{editingId ? 'Edit Employee' : 'New Employee'}</h3>
          <form onSubmit={handleSave} className="employee-form">
            <div className="form-row">
              <div className="form-group">
                <label>Name *</label>
                <input name="name" value={form.name} onChange={handleChange} required minLength="2" maxLength="120" placeholder="Employee name" />
              </div>
              <div className="form-group">
                <label>Role / Department</label>
                <input name="role" value={form.role} onChange={handleChange} maxLength="120" placeholder="e.g., Accountant" />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Email</label>
                <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="name@example.com" />
              </div>
              <div className="form-group">
                <label>Phone</label>
                <input name="phone" value={form.phone} onChange={handleChange} pattern="[0-9]{10}" maxLength="10" placeholder="10-digit phone" />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Monthly Salary (₹)</label>
                <input type="number" name="salary" value={form.salary} onChange={handleChange} min="0" step="0.01" placeholder="0.00" />
              </div>
              <div className="form-group">
                <label>Join Date</label>
                <input type="date" name="joinDate" value={form.joinDate} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>Status</label>
                <select name="status" value={form.status} onChange={handleChange}>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary">Save</button>
              <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </Card>
      )}

      {loading ? (
        <p>Loading...</p>
      ) : employees.length === 0 ? (
        <p>No employees yet</p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Role</th>
                <th>Contact</th>
                <th>Salary</th>
                <th>Join Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.map(emp => (
                <tr key={emp._id} className={emp.status === 'Inactive' ? 'inactive-row' : ''}>
                  <td><strong>{emp.name}</strong></td>
                  <td>{emp.role || '—'}</td>
                  <td>
                    <div style={{ fontSize: '13px' }}>
                      <div>{emp.phone || '—'}</div>
                      <div style={{ color: 'var(--text-light)' }}>{emp.email || '—'}</div>
                    </div>
                  </td>
                  <td><strong>₹{(emp.salary || 0).toFixed(2)}</strong></td>
                  <td>{emp.joinDate ? new Date(emp.joinDate).toLocaleDateString() : '—'}</td>
                  <td>
                    <span className={`status-badge ${emp.status === 'Active' ? 'status-active' : 'status-inactive'}`}>
                      {emp.status}
                    </span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button className="btn-action btn-attendance" onClick={() => handleAttendanceClick(emp)} title="View Attendance">
                        Attendance
                      </button>
                      <button className="btn-action btn-edit" onClick={() => handleEdit(emp)} title="Edit Employee">
                        Edit
                      </button>
                      <button className="btn-action btn-delete" onClick={() => handleDelete(emp._id)} title="Delete Employee">
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedEmployee && (
        <>
          <div ref={attendanceCardRef}>
            <AttendanceModule
              selectedEmployee={selectedEmployee}
              onClose={() => setSelectedEmployee(null)}
              onAttendanceUpdate={handleAttendanceUpdate}
            />
          </div>
        </>
      )}
    </PageContainer>
  );
}
