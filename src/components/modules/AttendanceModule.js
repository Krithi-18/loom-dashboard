import React, { useState, useRef } from 'react';
import { Card } from '../Layout';
import { employeesAPI } from '../../api';
import '../../styles/AttendanceModule.css';

/**
 * AttendanceModule - Sub-module for managing employee attendance
 * Handles attendance form, submission, and history display
 * Database connectivity: Uses employeesAPI.addAttendance for backend sync
 */
export default function AttendanceModule({ selectedEmployee, onClose, onAttendanceUpdate }) {
  const attendanceCardRef = useRef(null);
  const [attendanceForm, setAttendanceForm] = useState({
    date: new Date().toISOString().split('T')[0],
    status: 'Present',
    note: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  const attendanceOptions = ['Present', 'Absent', 'Leave', 'Half Day'];

  /**
   * Handle attendance form submission
   * Validates form, saves to database, and updates parent component
   */
  const handleAttendanceSubmit = async (e) => {
    e.preventDefault();
    if (!selectedEmployee) return;

    setLoading(true);
    setError(null);
    setSuccessMessage(null);

    try {
      // Validate form data
      if (!attendanceForm.date) {
        throw new Error('Date is required');
      }
      if (!attendanceForm.status) {
        throw new Error('Status is required');
      }

      // Call API to save attendance to database
      const response = await employeesAPI.addAttendance(
        selectedEmployee._id,
        attendanceForm
      );

      // Clear form
      setAttendanceForm({
        date: new Date().toISOString().split('T')[0],
        status: 'Present',
        note: ''
      });

      setSuccessMessage('Attendance saved successfully to database!');
      
      // Notify parent component of update with saved data
      if (onAttendanceUpdate) {
        // Use response.data.data if structured, otherwise response.data
        const updatedEmployee = response.data.data || response.data;
        onAttendanceUpdate(updatedEmployee);
      }

      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Error saving attendance';
      setError(errorMessage);
      console.error('Attendance submission error:', err);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Format attendance date for display
   */
  const formatDate = (dateString) => {
    try {
      return new Date(dateString).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    } catch {
      return dateString;
    }
  };

  /**
   * Get status badge color
   */
  const getStatusColor = (status) => {
    switch (status) {
      case 'Present':
        return 'status-present';
      case 'Absent':
        return 'status-absent';
      case 'Leave':
        return 'status-leave';
      case 'Half Day':
        return 'status-half-day';
      default:
        return '';
    }
  };

  if (!selectedEmployee) return null;

  return (
    <Card className="attendance-card" ref={attendanceCardRef}>
      {/* Header Section */}
      <div className="attendance-header">
        <div className="attendance-header-info">
          <h3>{selectedEmployee.name}</h3>
          <p className="muted">Attendance & Records</p>
        </div>
        <button 
          className="btn btn-secondary btn-close" 
          onClick={onClose}
          title="Close attendance panel"
        >
          ✕ Close
        </button>
      </div>

      {/* Alert Messages */}
      {error && (
        <div className="alert alert-danger" role="alert">
          <strong>Error:</strong> {error}
        </div>
      )}
      {successMessage && (
        <div className="alert alert-success" role="alert">
          <strong>Success:</strong> {successMessage}
        </div>
      )}

      {/* Attendance Form Section */}
      <div className="attendance-form-section">
        <h4>Record Attendance</h4>
        <form className="attendance-form" onSubmit={handleAttendanceSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="att-date">Date</label>
              <input
                id="att-date"
                type="date"
                value={attendanceForm.date}
                onChange={(e) => setAttendanceForm({ ...attendanceForm, date: e.target.value })}
                required
                disabled={loading}
              />
            </div>
            <div className="form-group">
              <label htmlFor="att-status">Status</label>
              <select
                id="att-status"
                value={attendanceForm.status}
                onChange={(e) => setAttendanceForm({ ...attendanceForm, status: e.target.value })}
                required
                disabled={loading}
              >
                {attendanceOptions.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
            <div className="form-group flex-1">
              <label htmlFor="att-note">Note (Optional)</label>
              <input
                id="att-note"
                type="text"
                value={attendanceForm.note}
                onChange={(e) => setAttendanceForm({ ...attendanceForm, note: e.target.value })}
                placeholder="Add optional note"
                disabled={loading}
              />
            </div>
          </div>
          <div className="form-actions">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? 'Saving...' : 'Save Attendance'}
            </button>
          </div>
        </form>
      </div>

      {/* Attendance History Section */}
      <div className="attendance-history-section">
        <h4>Attendance History</h4>
        {selectedEmployee.attendance && selectedEmployee.attendance.length > 0 ? (
          <div className="attendance-table-wrapper">
            <table className="attendance-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Note</th>
                </tr>
              </thead>
              <tbody>
                {selectedEmployee.attendance
                  .slice()
                  .sort((a, b) => new Date(b.date) - new Date(a.date))
                  .map((att, idx) => (
                    <tr key={att._id || `att-${idx}`}>
                      <td className="date-cell">
                        {formatDate(att.date)}
                      </td>
                      <td className="status-cell">
                        <span className={`status-badge ${getStatusColor(att.status)}`}>
                          {att.status}
                        </span>
                      </td>
                      <td className="note-cell">
                        {att.note || '—'}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="no-records">No attendance records yet</p>
        )}
      </div>
    </Card>
  );
}
