// Mock Task model for development
// In production, this would use Mongoose with MongoDB

class Task {
  constructor(taskData) {
    this.id = taskData.id || Date.now().toString() + Math.random().toString(36).substr(2, 9);
    this.userId = taskData.userId;
    this.title = taskData.title;
    this.description = taskData.description || '';
    this.dueDate = taskData.dueDate;
    this.priority = taskData.priority || 'medium'; // low, medium, high
    this.status = taskData.status || 'pending'; // pending, in-progress, completed
    this.createdAt = taskData.createdAt || new Date();
    this.updatedAt = taskData.updatedAt || new Date();
  }

  static tasks = []; // In-memory storage for development

  static async findByUserId(userId) {
    return this.tasks.filter(task => task.userId === userId);
  }

  static async findById(id) {
    return this.tasks.find(task => task.id === id);
  }

  static async create(taskData) {
    const task = new Task(taskData);
    this.tasks.push(task);
    return task;
  }

  static async findByIdAndUpdate(id, updateData) {
    const taskIndex = this.tasks.findIndex(task => task.id === id);
    if (taskIndex !== -1) {
      this.tasks[taskIndex] = { ...this.tasks[taskIndex], ...updateData, updatedAt: new Date() };
      return this.tasks[taskIndex];
    }
    return null;
  }

  static async findByIdAndDelete(id) {
    const taskIndex = this.tasks.findIndex(task => task.id === id);
    if (taskIndex !== -1) {
      const deletedTask = this.tasks[taskIndex];
      this.tasks.splice(taskIndex, 1);
      return deletedTask;
    }
    return null;
  }

  async save() {
    this.updatedAt = new Date();
    const index = Task.tasks.findIndex(task => task.id === this.id);
    if (index !== -1) {
      Task.tasks[index] = this;
    }
    return this;
  }
}

module.exports = Task;

