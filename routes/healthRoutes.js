const express = require('express');
const { 
  getHealthRecords, 
  getHealthRecordByDate, 
  createOrUpdateHealthRecord, 
  deleteHealthRecord, 
  getHealthStats 
} = require('../controllers/healthController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// All health routes are protected
router.use(authMiddleware);

router.get('/', getHealthRecords);
router.get('/stats', getHealthStats);
router.get('/date/:date', getHealthRecordByDate);
router.post('/', createOrUpdateHealthRecord);
router.delete('/:id', deleteHealthRecord);

module.exports = router;

