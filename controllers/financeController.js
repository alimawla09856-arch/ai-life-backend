const Finance = require('../models/Finance');

// Get finance records for user
const getFinanceRecords = async (req, res) => {
  try {
    const { type, category, startDate, endDate } = req.query;
    let records = await Finance.findByUserId(req.userId);

    // Filter by type (income/expense)
    if (type) {
      records = records.filter(record => record.type === type);
    }

    // Filter by category
    if (category) {
      records = records.filter(record => record.category === category);
    }

    // Filter by date range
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
    console.error('Get finance records error:', error);
    res.status(500).json({ 
      message: 'Server error while fetching finance records' 
    });
  }
};

// Get single finance record
const getFinanceRecord = async (req, res) => {
  try {
    const record = await Finance.findById(req.params.id);
    
    if (!record) {
      return res.status(404).json({ 
        message: 'Finance record not found' 
      });
    }

    // Check if record belongs to user
    if (record.userId !== req.userId) {
      return res.status(403).json({ 
        message: 'Access denied' 
      });
    }

    res.json({ record });
  } catch (error) {
    console.error('Get finance record error:', error);
    res.status(500).json({ 
      message: 'Server error while fetching finance record' 
    });
  }
};

// Create new finance record
const createFinanceRecord = async (req, res) => {
  try {
    const { type, amount, category, description, date } = req.body;

    // Validation
    if (!type || !amount || !category) {
      return res.status(400).json({ 
        message: 'Type, amount, and category are required' 
      });
    }

    if (!['income', 'expense'].includes(type)) {
      return res.status(400).json({ 
        message: 'Type must be either "income" or "expense"' 
      });
    }

    if (amount <= 0) {
      return res.status(400).json({ 
        message: 'Amount must be greater than 0' 
      });
    }

    const record = await Finance.create({
      userId: req.userId,
      type,
      amount: parseFloat(amount),
      category,
      description: description || '',
      date: date || new Date().toISOString().split('T')[0]
    });

    res.status(201).json({
      message: 'Finance record created successfully',
      record
    });
  } catch (error) {
    console.error('Create finance record error:', error);
    res.status(500).json({ 
      message: 'Server error while creating finance record' 
    });
  }
};

// Update finance record
const updateFinanceRecord = async (req, res) => {
  try {
    const { type, amount, category, description, date } = req.body;
    
    const record = await Finance.findById(req.params.id);
    
    if (!record) {
      return res.status(404).json({ 
        message: 'Finance record not found' 
      });
    }

    // Check if record belongs to user
    if (record.userId !== req.userId) {
      return res.status(403).json({ 
        message: 'Access denied' 
      });
    }

    // Validation for type if provided
    if (type && !['income', 'expense'].includes(type)) {
      return res.status(400).json({ 
        message: 'Type must be either "income" or "expense"' 
      });
    }

    // Validation for amount if provided
    if (amount !== undefined && amount <= 0) {
      return res.status(400).json({ 
        message: 'Amount must be greater than 0' 
      });
    }

    const updatedRecord = await Finance.findByIdAndUpdate(req.params.id, {
      type: type || record.type,
      amount: amount !== undefined ? parseFloat(amount) : record.amount,
      category: category || record.category,
      description: description !== undefined ? description : record.description,
      date: date || record.date
    });

    res.json({
      message: 'Finance record updated successfully',
      record: updatedRecord
    });
  } catch (error) {
    console.error('Update finance record error:', error);
    res.status(500).json({ 
      message: 'Server error while updating finance record' 
    });
  }
};

// Delete finance record
const deleteFinanceRecord = async (req, res) => {
  try {
    const record = await Finance.findById(req.params.id);
    
    if (!record) {
      return res.status(404).json({ 
        message: 'Finance record not found' 
      });
    }

    // Check if record belongs to user
    if (record.userId !== req.userId) {
      return res.status(403).json({ 
        message: 'Access denied' 
      });
    }

    await Finance.findByIdAndDelete(req.params.id);

    res.json({ 
      message: 'Finance record deleted successfully' 
    });
  } catch (error) {
    console.error('Delete finance record error:', error);
    res.status(500).json({ 
      message: 'Server error while deleting finance record' 
    });
  }
};

// Get finance statistics
const getFinanceStats = async (req, res) => {
  try {
    const { month, year } = req.query;
    const currentDate = new Date();
    const targetMonth = month || (currentDate.getMonth() + 1);
    const targetYear = year || currentDate.getFullYear();

    // Get records for the specified month/year
    const startDate = `${targetYear}-${targetMonth.toString().padStart(2, '0')}-01`;
    const endDate = `${targetYear}-${targetMonth.toString().padStart(2, '0')}-31`;
    
    const records = await Finance.findByUserIdAndDateRange(req.userId, startDate, endDate);

    // Calculate totals
    const totalIncome = records
      .filter(record => record.type === 'income')
      .reduce((sum, record) => sum + record.amount, 0);

    const totalExpenses = records
      .filter(record => record.type === 'expense')
      .reduce((sum, record) => sum + record.amount, 0);

    // Group by category
    const expensesByCategory = {};
    const incomeByCategory = {};

    records.forEach(record => {
      if (record.type === 'expense') {
        expensesByCategory[record.category] = 
          (expensesByCategory[record.category] || 0) + record.amount;
      } else {
        incomeByCategory[record.category] = 
          (incomeByCategory[record.category] || 0) + record.amount;
      }
    });

    const stats = {
      period: `${targetYear}-${targetMonth.toString().padStart(2, '0')}`,
      totalIncome: Math.round(totalIncome * 100) / 100,
      totalExpenses: Math.round(totalExpenses * 100) / 100,
      balance: Math.round((totalIncome - totalExpenses) * 100) / 100,
      expensesByCategory,
      incomeByCategory,
      totalRecords: records.length
    };

    res.json({ stats });
  } catch (error) {
    console.error('Get finance stats error:', error);
    res.status(500).json({ 
      message: 'Server error while fetching finance statistics' 
    });
  }
};

module.exports = {
  getFinanceRecords,
  getFinanceRecord,
  createFinanceRecord,
  updateFinanceRecord,
  deleteFinanceRecord,
  getFinanceStats
};

