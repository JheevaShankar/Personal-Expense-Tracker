const express = require('express');
const router = express.Router();
const { getReport, getTrends } = require('../controllers/reportController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/', getReport);
router.get('/trends', getTrends);

module.exports = router;
