const Health = require('../models/Health');

// Get health records for user
const getHealthRecords = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    let records = await Health.findByUserId(req.userId);

    // Filter by date range if provided
    if (startDate && endDate) {
      records = records.filter(record => 
        record.date >= startDate && record.date <= endDate
      );
    }

    // Sort by date (newest first)
    records.sort((a, b) => new Date(b.date) - new Date(a.date));

    res.json({
      records,
      total: records.length
    });
  } catch (error) {
    console.error('Get health records error:', error);
    res.status(500).json({ 
      message: 'Server error while fetching health records' 
    });
  }
};

// Get health record by date
const getHealthRecordByDate = async (req, res) => {
  try {
    const { date } = req.params;
    const record = await Health.findByUserIdAndDate(req.userId, date);

    if (!record) {
      return res.status(404).json({ 
        message: 'Health record not found for this date' 
      });
    }

    res.json({ record });
  } catch (error) {
    console.error('Get health record by date error:', error);
    res.status(500).json({ 
      message: 'Server error while fetching health record' 
    });
  }
};

// Create or update health record
const createOrUpdateHealthRecord = async (req, res) => {
  try {
    const { date, steps, waterIntake, sleepHours } = req.body;
    const recordDate = date || new Date().toISOString().split('T')[0];

    // Check if record exists for this date
    let existingRecord = await Health.findByUserIdAndDate(req.userId, recordDate);

    if (existingRecord) {
      // Update existing record
      const updatedRecord = await Health.findByIdAndUpdate(existingRecord.id, {
        steps: steps !== undefined ? steps : existingRecord.steps,
        waterIntake: waterIntake !== undefined ? waterIntake : existingRecord.waterIntake,
        sleepHours: sleepHours !== undefined ? sleepHours : existingRecord.sleepHours
      });

      res.json({
        message: 'Health record updated successfully',
        record: updatedRecord
      });
    } else {
      // Create new record
      const record = await Health.create({
        userId: req.userId,
        date: recordDate,
        steps: steps || 0,
        waterIntake: waterIntake || 0,
        sleepHours: sleepHours || 0
      });

      res.status(201).json({
        message: 'Health record created successfully',
        record
      });
    }
  } catch (error) {
    console.error('Create/Update health record error:', error);
    res.status(500).json({ 
      message: 'Server error while saving health record' 
    });
  }
};

// Delete health record
const deleteHealthRecord = async (req, res) => {
  try {
    const record = await Health.findById(req.params.id);
    
    if (!record) {
      return res.status(404).json({ 
        message: 'Health record not found' 
      });
    }

    // Check if record belongs to user
    if (record.userId !== req.userId) {
      return res.status(403).json({ 
        message: 'Access denied' 
      });
    }

    await Health.findByIdAndDelete(req.params.id);

    res.json({ 
      message: 'Health record deleted successfully' 
    });
  } catch (error) {
    console.error('Delete health record error:', error);
    res.status(500).json({ 
      message: 'Server error while deleting health record' 
    });
  }
};

// Get health statistics
const getHealthStats = async (req, res) => {
  try {
    const records = await Health.findByUserId(req.userId);
    
    if (records.length === 0) {
      return res.json({
        stats: {
          totalRecords: 0,
          averageSteps: 0,
          averageWaterIntake: 0,
          averageSleepHours: 0,
          weeklyData: []
        }
      });
    }

    // Calculate averages
    const totalSteps = records.reduce((sum, record) => sum + record.steps, 0);
    const totalWater = records.reduce((sum, record) => sum + record.waterIntake, 0);
    const totalSleep = records.reduce((sum, record) => sum + record.sleepHours, 0);

    // Get last 7 days data
    const last7Days = records
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 7)
      .reverse();

    const stats = {
      totalRecords: records.length,
      averageSteps: Math.round(totalSteps / records.length),
      averageWaterIntake: Math.round((totalWater / records.length) * 10) / 10,
      averageSleepHours: Math.round((totalSleep / records.length) * 10) / 10,
      weeklyData: last7Days
    };

    res.json({ stats });
  } catch (error) {
    console.error('Get health stats error:', error);
    res.status(500).json({ 
      message: 'Server error while fetching health statistics' 
    });
  }
};

module.exports = {
  getHealthRecords,
  getHealthRecordByDate,
  createOrUpdateHealthRecord,
  deleteHealthRecord,
  getHealthStats
};

