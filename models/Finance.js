// Mock Finance model for development
// In production, this would use Mongoose with MongoDB

class Finance {
  constructor(financeData) {
    this.id = financeData.id || Date.now().toString() + Math.random().toString(36).substr(2, 9);
    this.userId = financeData.userId;
    this.type = financeData.type; // 'income' or 'expense'
    this.amount = financeData.amount;
    this.category = financeData.category;
    this.description = financeData.description || '';
    this.date = financeData.date || new Date().toISOString().split('T')[0]; // YYYY-MM-DD format
    this.createdAt = financeData.createdAt || new Date();
    this.updatedAt = financeData.updatedAt || new Date();
  }

  static financeRecords = []; // In-memory storage for development

  static async findByUserId(userId) {
    return this.financeRecords.filter(record => record.userId === userId);
  }

  static async findById(id) {
    return this.financeRecords.find(record => record.id === id);
  }

  static async create(financeData) {
    const finance = new Finance(financeData);
    this.financeRecords.push(finance);
    return finance;
  }

  static async findByIdAndUpdate(id, updateData) {
    const recordIndex = this.financeRecords.findIndex(record => record.id === id);
    if (recordIndex !== -1) {
      this.financeRecords[recordIndex] = { 
        ...this.financeRecords[recordIndex], 
        ...updateData, 
        updatedAt: new Date() 
      };
      return this.financeRecords[recordIndex];
    }
    return null;
  }

  static async findByIdAndDelete(id) {
    const recordIndex = this.financeRecords.findIndex(record => record.id === id);
    if (recordIndex !== -1) {
      const deletedRecord = this.financeRecords[recordIndex];
      this.financeRecords.splice(recordIndex, 1);
      return deletedRecord;
    }
    return null;
  }

  static async findByUserIdAndDateRange(userId, startDate, endDate) {
    return this.financeRecords.filter(record => 
      record.userId === userId && 
      record.date >= startDate && 
      record.date <= endDate
    );
  }

  async save() {
    this.updatedAt = new Date();
    const index = Finance.financeRecords.findIndex(record => record.id === this.id);
    if (index !== -1) {
      Finance.financeRecords[index] = this;
    }
    return this;
  }
}

module.exports = Finance;

