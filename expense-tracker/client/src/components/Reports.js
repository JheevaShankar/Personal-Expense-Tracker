import React, { useState, useEffect } from 'react';
import { reportAPI } from '../services/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';

const Reports = () => {
  const [report, setReport] = useState(null);
  const [trends, setTrends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reportType, setReportType] = useState('monthly');
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  useEffect(() => {
    fetchReport();
    fetchTrends();
  }, [reportType, selectedMonth, selectedYear]);

  const fetchReport = async () => {
    try {
      setLoading(true);
      const params = { type: reportType };
      if (reportType === 'monthly') {
        params.month = selectedMonth;
        params.year = selectedYear;
      } else if (reportType === 'yearly') {
        params.year = selectedYear;
      }

      const response = await reportAPI.get(params);
      setReport(response.data.data);
    } catch (error) {
      console.error('Error fetching report:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTrends = async () => {
    try {
      const response = await reportAPI.getTrends({ months: 6 });
      setTrends(response.data.data);
    } catch (error) {
      console.error('Error fetching trends:', error);
    }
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

  if (loading) {
    return <div className="loading">Loading reports...</div>;
  }

  return (
    <div className="container">
      <div className="card">
        <div className="card-header">
          <h2>Financial Reports</h2>
        </div>

        <div className="filters">
          <div className="filter-group">
            <label>Report Type</label>
            <select 
              value={reportType} 
              onChange={(e) => setReportType(e.target.value)}
              className="form-control"
            >
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </select>
          </div>

          {reportType === 'monthly' && (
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
          )}

          {(reportType === 'monthly' || reportType === 'yearly') && (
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
          )}
        </div>

        {report && (
          <>
            <div className="dashboard-stats">
              <div className="stat-card income">
                <h3>Total Income</h3>
                <div className="amount">{formatCurrency(report.summary.totalIncome)}</div>
                <p className="text-muted">{report.summary.incomeCount} transactions</p>
              </div>

              <div className="stat-card expense">
                <h3>Total Expenses</h3>
                <div className="amount">{formatCurrency(report.summary.totalExpenses)}</div>
                <p className="text-muted">{report.summary.expenseCount} transactions</p>
              </div>

              <div className="stat-card balance">
                <h3>Balance</h3>
                <div className="amount">{formatCurrency(report.summary.balance)}</div>
                <p className="text-muted">Savings Rate: {report.summary.savingsRate}%</p>
              </div>
            </div>

            {report.categoryExpenses.length > 0 && (
              <div className="mb-3">
                <h3 className="mb-2">Expenses by Category</h3>
                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>Category</th>
                        <th>Amount</th>
                        <th>Transactions</th>
                        <th>Percentage</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.categoryExpenses.map((cat, index) => {
                        const percentage = ((cat.total / report.summary.totalExpenses) * 100).toFixed(1);
                        return (
                          <tr key={index}>
                            <td>
                              <span className="category-badge">{cat._id}</span>
                            </td>
                            <td className="text-danger">{formatCurrency(cat.total)}</td>
                            <td>{cat.count}</td>
                            <td>{percentage}%</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {report.dailyBreakdown.length > 0 && (
              <div className="mb-3">
                <h3 className="mb-2">Daily Breakdown</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={report.dailyBreakdown}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="_id" />
                    <YAxis />
                    <Tooltip formatter={(value) => formatCurrency(value)} />
                    <Legend />
                    <Bar dataKey="expenses" fill="#ef4444" name="Expenses" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </>
        )}

        {trends.length > 0 && (
          <div>
            <h3 className="mb-2">6-Month Trend Analysis</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={trends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Legend />
                <Line type="monotone" dataKey="income" stroke="#10b981" strokeWidth={2} name="Income" />
                <Line type="monotone" dataKey="expenses" stroke="#ef4444" strokeWidth={2} name="Expenses" />
                <Line type="monotone" dataKey="balance" stroke="#667eea" strokeWidth={2} name="Balance" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {report && report.categoryExpenses.length === 0 && (
          <div className="empty-state">
            <div className="empty-state-icon">📊</div>
            <p>No data available for this period</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reports;
