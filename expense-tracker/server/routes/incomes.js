const express = require('express');
const router = express.Router();
const {
  getIncomes,
  getIncome,
  createIncome,
  updateIncome,
  deleteIncome,
  getIncomeSummary
} = require('../controllers/incomeController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.route('/')
  .get(getIncomes)
  .post(createIncome);

router.get('/analytics/summary', getIncomeSummary);

router.route('/:id')
  .get(getIncome)
  .put(updateIncome)
  .delete(deleteIncome);

module.exports = router;
