const express = require('express');
const { 
  getFinanceRecords, 
  getFinanceRecord, 
  createFinanceRecord, 
  updateFinanceRecord, 
  deleteFinanceRecord, 
  getFinanceStats 
} = require('../controllers/financeController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// All finance routes are protected
router.use(authMiddleware);

router.get('/', getFinanceRecords);
router.get('/stats', getFinanceStats);
router.get('/:id', getFinanceRecord);
router.post('/', createFinanceRecord);
router.put('/:id', updateFinanceRecord);
router.delete('/:id', deleteFinanceRecord);

module.exports = router;

