// Mock User model for development
// In production, this would use Mongoose with MongoDB

class User {
  constructor(userData) {
    this.id = userData.id || Date.now().toString();
    this.username = userData.username;
    this.email = userData.email;
    this.password = userData.password;
    this.createdAt = userData.createdAt || new Date();
    this.refreshToken = userData.refreshToken || null;
  }

  static users = []; // In-memory storage for development

  static async findByEmail(email) {
    return this.users.find(user => user.email === email);
  }

  static async findById(id) {
    return this.users.find(user => user.id === id);
  }

  static async create(userData) {
    const user = new User(userData);
    this.users.push(user);
    return user;
  }

  async save() {
    const index = User.users.findIndex(user => user.id === this.id);
    if (index !== -1) {
      User.users[index] = this;
    }
    return this;
  }

  toJSON() {
    const { password, refreshToken, ...userWithoutSensitiveData } = this;
    return userWithoutSensitiveData;
  }
}

module.exports = User;

