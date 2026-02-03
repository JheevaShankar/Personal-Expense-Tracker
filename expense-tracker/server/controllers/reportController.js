const Expense = require('../models/Expense');
const Income = require('../models/Income');

// @desc    Get financial report
// @route   GET /api/reports
// @access  Private
exports.getReport = async (req, res) => {
  try {
    const { type = 'monthly', month, year } = req.query;
    
    let startDate, endDate;
    const now = new Date();

    if (type === 'weekly') {
      // Last 7 days
      startDate = new Date(now.setDate(now.getDate() - 7));
      endDate = new Date();
    } else if (type === 'monthly') {
      // Current or specified month
      const reportMonth = month ? parseInt(month) - 1 : now.getMonth();
      const reportYear = year ? parseInt(year) : now.getFullYear();
      startDate = new Date(reportYear, reportMonth, 1);
      endDate = new Date(reportYear, reportMonth + 1, 0, 23, 59, 59);
    } else {
      // Yearly
      const reportYear = year ? parseInt(year) : now.getFullYear();
      startDate = new Date(reportYear, 0, 1);
      endDate = new Date(reportYear, 11, 31, 23, 59, 59);
    }

    // Total expenses
    const expenseData = await Expense.aggregate([
      {
        $match: {
          user: req.user._id,
          date: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      }
    ]);

    // Total income
    const incomeData = await Income.aggregate([
      {
        $match: {
          user: req.user._id,
          date: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      }
    ]);

    // Category-wise expenses
    const categoryExpenses = await Expense.aggregate([
      {
        $match: {
          user: req.user._id,
          date: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { total: -1 }
      }
    ]);

    // Daily breakdown
    const dailyBreakdown = await Expense.aggregate([
      {
        $match: {
          user: req.user._id,
          date: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
          expenses: { $sum: '$amount' }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);

    const totalExpenses = expenseData[0]?.total || 0;
    const totalIncome = incomeData[0]?.total || 0;
    const balance = totalIncome - totalExpenses;
    const savingsRate = totalIncome > 0 ? ((balance / totalIncome) * 100).toFixed(2) : 0;

    res.status(200).json({
      success: true,
      data: {
        summary: {
          totalIncome,
          totalExpenses,
          balance,
          savingsRate,
          expenseCount: expenseData[0]?.count || 0,
          incomeCount: incomeData[0]?.count || 0
        },
        categoryExpenses,
        dailyBreakdown,
        period: {
          type,
          startDate,
          endDate
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get trend analysis
// @route   GET /api/reports/trends
// @access  Private
exports.getTrends = async (req, res) => {
  try {
    const { months = 6 } = req.query;
    const monthsToAnalyze = parseInt(months);

    const trends = [];
    const now = new Date();

    for (let i = monthsToAnalyze - 1; i >= 0; i--) {
      const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const startDate = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
      const endDate = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0, 23, 59, 59);

      const expenseTotal = await Expense.aggregate([
        {
          $match: {
            user: req.user._id,
            date: { $gte: startDate, $lte: endDate }
          }
        },
        {
          $group: {
            _id: null,
            total: { $sum: '$amount' }
          }
        }
      ]);

      const incomeTotal = await Income.aggregate([
        {
          $match: {
            user: req.user._id,
            date: { $gte: startDate, $lte: endDate }
          }
        },
        {
          $group: {
            _id: null,
            total: { $sum: '$amount' }
          }
        }
      ]);

      trends.push({
        month: monthDate.toLocaleString('default', { month: 'short', year: 'numeric' }),
        expenses: expenseTotal[0]?.total || 0,
        income: incomeTotal[0]?.total || 0,
        balance: (incomeTotal[0]?.total || 0) - (expenseTotal[0]?.total || 0)
      });
    }

    res.status(200).json({
      success: true,
      data: trends
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
