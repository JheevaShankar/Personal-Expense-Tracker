const Budget = require('../models/Budget');
const Expense = require('../models/Expense');

// @desc    Get all budgets
// @route   GET /api/budgets
// @access  Private
exports.getBudgets = async (req, res) => {
  try {
    const { period, month, year } = req.query;
    
    let query = { user: req.user._id };

    if (period) query.period = period;
    if (month) query.month = parseInt(month);
    if (year) query.year = parseInt(year);

    const budgets = await Budget.find(query).sort({ category: 1 });

    res.status(200).json({
      success: true,
      count: budgets.length,
      data: budgets
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Create or update budget
// @route   POST /api/budgets
// @access  Private
exports.setBudget = async (req, res) => {
  try {
    const { category, amount, period, month, year } = req.body;

    const budgetData = {
      user: req.user._id,
      category,
      amount,
      period: period || 'monthly',
      month: month || new Date().getMonth() + 1,
      year: year || new Date().getFullYear()
    };

    // Check if budget exists
    const existingBudget = await Budget.findOne({
      user: req.user._id,
      category,
      period: budgetData.period,
      month: budgetData.month,
      year: budgetData.year
    });

    let budget;
    if (existingBudget) {
      budget = await Budget.findByIdAndUpdate(
        existingBudget._id,
        { amount },
        { new: true, runValidators: true }
      );
    } else {
      budget = await Budget.create(budgetData);
    }

    res.status(200).json({
      success: true,
      data: budget
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete budget
// @route   DELETE /api/budgets/:id
// @access  Private
exports.deleteBudget = async (req, res) => {
  try {
    const budget = await Budget.findById(req.params.id);

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: 'Budget not found'
      });
    }

    if (budget.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    await budget.deleteOne();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get budget vs actual spending
// @route   GET /api/budgets/comparison
// @access  Private
exports.getBudgetComparison = async (req, res) => {
  try {
    const { month, year } = req.query;
    const currentMonth = month ? parseInt(month) : new Date().getMonth() + 1;
    const currentYear = year ? parseInt(year) : new Date().getFullYear();

    // Get all budgets for the period
    const budgets = await Budget.find({
      user: req.user._id,
      month: currentMonth,
      year: currentYear,
      period: 'monthly'
    });

    // Calculate start and end dates
    const startDate = new Date(currentYear, currentMonth - 1, 1);
    const endDate = new Date(currentYear, currentMonth, 0, 23, 59, 59);

    // Get actual expenses by category
    const expenses = await Expense.aggregate([
      {
        $match: {
          user: req.user._id,
          date: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: '$category',
          spent: { $sum: '$amount' }
        }
      }
    ]);

    // Create expense map
    const expenseMap = {};
    expenses.forEach(exp => {
      expenseMap[exp._id] = exp.spent;
    });

    // Compare budgets with actual spending
    const comparison = budgets.map(budget => {
      const spent = expenseMap[budget.category] || 0;
      const remaining = budget.amount - spent;
      const percentageUsed = budget.amount > 0 ? (spent / budget.amount) * 100 : 0;

      return {
        category: budget.category,
        budgeted: budget.amount,
        spent,
        remaining,
        percentageUsed: Math.round(percentageUsed),
        status: remaining >= 0 ? 'within' : 'exceeded'
      };
    });

    res.status(200).json({
      success: true,
      data: comparison,
      period: { month: currentMonth, year: currentYear }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
