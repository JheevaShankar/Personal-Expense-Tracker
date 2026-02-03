import React, { useState, useEffect } from 'react';
import { expenseAPI, incomeAPI } from '../services/api';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalIncome: 0,
    totalExpenses: 0,
    balance: 0
  });
  const [expenseAnalytics, setExpenseAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('month');

  const COLORS = ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#fa709a', '#fee140', '#30cfd0', '#a8edea'];

  useEffect(() => {
    fetchDashboardData();
  }, [period]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      const [expenseRes, incomeRes] = await Promise.all([
        expenseAPI.getAnalytics(period),
        incomeAPI.getSummary(period)
      ]);

      const totalExpenses = expenseRes.data.data.totalExpenses || 0;
      const totalIncome = incomeRes.data.data.totalIncome || 0;

      setStats({
        totalIncome,
        totalExpenses,
        balance: totalIncome - totalExpenses
      });

      setExpenseAnalytics(expenseRes.data.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard">
      <div className="container">
        <div className="dashboard-header">
          <h1>Dashboard</h1>
          <div className="filters">
            <div className="filter-group">
              <label>Period</label>
              <select value={period} onChange={(e) => setPeriod(e.target.value)} className="form-control">
                <option value="week">Last 7 Days</option>
                <option value="month">Last Month</option>
                <option value="year">Last Year</option>
              </select>
            </div>
          </div>
        </div>

        <div className="dashboard-stats">
          <div className="stat-card income">
            <h3>Total Income</h3>
            <div className="amount">{formatCurrency(stats.totalIncome)}</div>
          </div>

          <div className="stat-card expense">
            <h3>Total Expenses</h3>
            <div className="amount">{formatCurrency(stats.totalExpenses)}</div>
          </div>

          <div className="stat-card balance">
            <h3>Balance</h3>
            <div className="amount">{formatCurrency(stats.balance)}</div>
          </div>
        </div>

        {expenseAnalytics && expenseAnalytics.categoryData.length > 0 && (
          <div className="card">
            <div className="card-header">
              <h2>Expense by Category</h2>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={expenseAnalytics.categoryData.map(item => ({
                    name: item._id,
                    value: item.total
                  }))}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => `${entry.name}: ${formatCurrency(entry.value)}`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {expenseAnalytics.categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatCurrency(value)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {expenseAnalytics && expenseAnalytics.dailyData.length > 0 && (
          <div className="card">
            <div className="card-header">
              <h2>Daily Expenses</h2>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={expenseAnalytics.dailyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="_id" />
                <YAxis />
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Legend />
                <Bar dataKey="total" fill="#667eea" name="Expenses" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {(!expenseAnalytics || expenseAnalytics.categoryData.length === 0) && (
          <div className="empty-state">
            <div className="empty-state-icon">📊</div>
            <p>No expense data available for this period</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
