import React, { useState, useEffect } from 'react';
import { budgetAPI } from '../services/api';

const CATEGORIES = [
  'Food & Dining',
  'Transportation',
  'Shopping',
  'Entertainment',
  'Bills & Utilities',
  'Healthcare',
  'Education',
  'Travel',
  'Groceries',
  'Personal Care',
  'Other',
  'Total'
];

const Budgets = () => {
  const [budgets, setBudgets] = useState([]);
  const [comparison, setComparison] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [formData, setFormData] = useState({
    category: 'Food & Dining',
    amount: '',
    period: 'monthly'
  });

  useEffect(() => {
    fetchBudgets();
    fetchComparison();
  }, [selectedMonth, selectedYear]);

  const fetchBudgets = async () => {
    try {
      const response = await budgetAPI.getAll({
        period: 'monthly',
        month: selectedMonth,
        year: selectedYear
      });
      setBudgets(response.data.data);
    } catch (error) {
      console.error('Error fetching budgets:', error);
    }
  };

  const fetchComparison = async () => {
    try {
      setLoading(true);
      const response = await budgetAPI.getComparison({
        month: selectedMonth,
        year: selectedYear
      });
      setComparison(response.data.data);
    } catch (error) {
      console.error('Error fetching comparison:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFormChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await budgetAPI.set({
        ...formData,
        month: selectedMonth,
        year: selectedYear
      });
      setShowModal(false);
      resetForm();
      fetchBudgets();
      fetchComparison();
    } catch (error) {
      console.error('Error setting budget:', error);
      alert(error.response?.data?.message || 'Error setting budget');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this budget?')) {
      try {
        await budgetAPI.delete(id);
        fetchBudgets();
        fetchComparison();
      } catch (error) {
        console.error('Error deleting budget:', error);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      category: 'Food & Dining',
      amount: '',
      period: 'monthly'
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  return (
    <div className="container">
      <div className="card">
        <div className="card-header">
          <h2>Budget Management</h2>
          <button 
            className="btn btn-success"
            onClick={() => {
              resetForm();
              setShowModal(true);
            }}
          >
            + Set Budget
          </button>
        </div>

        <div className="filters">
          <div className="filter-group">
            <label>Month</label>
            <select 
              value={selectedMonth} 
              onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
              className="form-control"
            >
              {months.map((month, index) => (
                <option key={index} value={index + 1}>{month}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Year</label>
            <select 
              value={selectedYear} 
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
              className="form-control"
            >
              {[2024, 2025, 2026].map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="loading">Loading budgets...</div>
        ) : comparison.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">💰</div>
            <p>No budgets set for this period. Start by setting your first budget!</p>
          </div>
        ) : (
          <div>
            <h3 className="mb-2">Budget vs Actual Spending</h3>
            {comparison.map((item, index) => (
              <div key={index} className="budget-item">
                <div className="budget-header">
                  <div>
                    <strong>{item.category}</strong>
                    <div className="text-muted" style={{ fontSize: '0.9rem' }}>
                      Spent: {formatCurrency(item.spent)} / Budgeted: {formatCurrency(item.budgeted)}
                    </div>
                  </div>
                  <div className={item.status === 'exceeded' ? 'text-danger' : 'text-success'}>
                    {item.percentageUsed}% used
                  </div>
                </div>
                <div className="progress-bar">
                  <div 
                    className={`progress-fill ${item.status === 'exceeded' ? 'exceeded' : ''}`}
                    style={{ width: `${Math.min(item.percentageUsed, 100)}%` }}
                  />
                </div>
                <div className="flex justify-between mt-1">
                  <span className={item.remaining >= 0 ? 'text-success' : 'text-danger'}>
                    {item.remaining >= 0 ? 'Remaining' : 'Exceeded by'}: {formatCurrency(Math.abs(item.remaining))}
                  </span>
                </div>
              </div>
            ))}

            <h3 className="mb-2 mt-3">Set Budgets</h3>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Amount</th>
                    <th>Period</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {budgets.map(budget => (
                    <tr key={budget._id}>
                      <td>{budget.category}</td>
                      <td>{formatCurrency(budget.amount)}</td>
                      <td className="category-badge">{budget.period}</td>
                      <td>
                        <button 
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(budget._id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Set Budget</h2>
              <button className="close-btn" onClick={() => setShowModal(false)}>×</button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Category *</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleFormChange}
                  className="form-control"
                  required
                >
                  {CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Budget Amount *</label>
                <input
                  type="number"
                  name="amount"
                  value={formData.amount}
                  onChange={handleFormChange}
                  className="form-control"
                  min="0"
                  step="0.01"
                  required
                />
              </div>

              <div className="form-group">
                <label>Period *</label>
                <select
                  name="period"
                  value={formData.period}
                  onChange={handleFormChange}
                  className="form-control"
                  required
                >
                  <option value="monthly">Monthly</option>
                  <option value="weekly">Weekly</option>
                </select>
              </div>

              <div className="form-group">
                <p className="text-muted">
                  Setting budget for {months[selectedMonth - 1]} {selectedYear}
                </p>
              </div>

              <div className="flex gap-2">
                <button type="submit" className="btn btn-success">
                  Set Budget
                </button>
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Budgets;
