// Mock Health model for development
// In production, this would use Mongoose with MongoDB

class Health {
  constructor(healthData) {
    this.id = healthData.id || Date.now().toString() + Math.random().toString(36).substr(2, 9);
    this.userId = healthData.userId;
    this.date = healthData.date || new Date().toISOString().split('T')[0]; // YYYY-MM-DD format
    this.steps = healthData.steps || 0;
    this.waterIntake = healthData.waterIntake || 0; // in liters
    this.sleepHours = healthData.sleepHours || 0;
    this.createdAt = healthData.createdAt || new Date();
    this.updatedAt = healthData.updatedAt || new Date();
  }

  static healthRecords = []; // In-memory storage for development

  static async findByUserId(userId) {
    return this.healthRecords.filter(record => record.userId === userId);
  }

  static async findByUserIdAndDate(userId, date) {
    return this.healthRecords.find(record => 
      record.userId === userId && record.date === date
    );
  }

  static async findById(id) {
    return this.healthRecords.find(record => record.id === id);
  }

  static async create(healthData) {
    const health = new Health(healthData);
    this.healthRecords.push(health);
    return health;
  }

  static async findByIdAndUpdate(id, updateData) {
    const recordIndex = this.healthRecords.findIndex(record => record.id === id);
    if (recordIndex !== -1) {
      this.healthRecords[recordIndex] = { 
        ...this.healthRecords[recordIndex], 
        ...updateData, 
        updatedAt: new Date() 
      };
      return this.healthRecords[recordIndex];
    }
    return null;
  }

  static async findByIdAndDelete(id) {
    const recordIndex = this.healthRecords.findIndex(record => record.id === id);
    if (recordIndex !== -1) {
      const deletedRecord = this.healthRecords[recordIndex];
      this.healthRecords.splice(recordIndex, 1);
      return deletedRecord;
    }
    return null;
  }

  async save() {
    this.updatedAt = new Date();
    const index = Health.healthRecords.findIndex(record => record.id === this.id);
    if (index !== -1) {
      Health.healthRecords[index] = this;
    }
    return this;
  }
}

module.exports = Health;

