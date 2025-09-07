const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');

const app = express();

// Middleware
app.use(cors({
  origin: '*',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from React build
app.use(express.static(path.join(__dirname, '../ai-life-manager-frontend/dist')));

// In-memory storage for demo
let users = [];
let tasks = [];
let healthRecords = [];
let financeRecords = [];

// JWT secret
const JWT_SECRET = 'ai_life_manager_jwt_secret_key_2024_super_secure';

// Helper functions
const generateToken = (userId) => {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '24h' });
};

const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Access denied. No token provided.' });
  }

  const token = authHeader.substring(7);
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid token.' });
  }
};

// Health check
app.get('/api/health-check', (req, res) => {
  res.json({ 
    message: 'AI Life Manager Backend is running!', 
    timestamp: new Date().toISOString() 
  });
});

// Auth routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    
    if (!username || !email || !password) {
      return res.status(400).json({ message: 'Please provide username, email, and password' });
    }

    const existingUser = users.find(user => user.email === email);
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = {
      id: Date.now().toString(),
      username,
      email,
      password: hashedPassword,
      createdAt: new Date()
    };

    users.push(user);
    const token = generateToken(user.id);

    res.status(201).json({
      message: 'User registered successfully',
      user: { id: user.id, username: user.username, email: user.email },
      accessToken: token,
      refreshToken: token
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error during registration' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    const user = users.find(user => user.email === email);
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(user.id);

    res.json({
      message: 'Login successful',
      user: { id: user.id, username: user.username, email: user.email },
      accessToken: token,
      refreshToken: token
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error during login' });
  }
});

app.get('/api/auth/profile', verifyToken, (req, res) => {
  const user = users.find(user => user.id === req.userId);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }
  res.json({
    user: { id: user.id, username: user.username, email: user.email }
  });
});

// Tasks routes
app.get('/api/tasks', verifyToken, (req, res) => {
  const userTasks = tasks.filter(task => task.userId === req.userId);
  res.json({ tasks: userTasks, total: userTasks.length });
});

app.post('/api/tasks', verifyToken, (req, res) => {
  const { title, description, dueDate, priority } = req.body;
  const task = {
    id: Date.now().toString(),
    userId: req.userId,
    title,
    description: description || '',
    dueDate,
    priority: priority || 'medium',
    status: 'pending',
    createdAt: new Date(),
    updatedAt: new Date()
  };
  tasks.push(task);
  res.status(201).json({ message: 'Task created successfully', task });
});

app.get('/api/tasks/stats', verifyToken, (req, res) => {
  const userTasks = tasks.filter(task => task.userId === req.userId);
  const stats = {
    total: userTasks.length,
    pending: userTasks.filter(task => task.status === 'pending').length,
    inProgress: userTasks.filter(task => task.status === 'in-progress').length,
    completed: userTasks.filter(task => task.status === 'completed').length,
    overdue: userTasks.filter(task => 
      task.status !== 'completed' && new Date(task.dueDate) < new Date()
    ).length
  };
  res.json({ stats });
});

// Health routes
app.get('/api/health', verifyToken, (req, res) => {
  const userRecords = healthRecords.filter(record => record.userId === req.userId);
  res.json({ records: userRecords, total: userRecords.length });
});

app.post('/api/health', verifyToken, (req, res) => {
  const { date, steps, waterIntake, sleepHours } = req.body;
  const record = {
    id: Date.now().toString(),
    userId: req.userId,
    date: date || new Date().toISOString().split('T')[0],
    steps: steps || 0,
    waterIntake: waterIntake || 0,
    sleepHours: sleepHours || 0,
    createdAt: new Date()
  };
  healthRecords.push(record);
  res.status(201).json({ message: 'Health record created successfully', record });
});

app.get('/api/health/stats', verifyToken, (req, res) => {
  const userRecords = healthRecords.filter(record => record.userId === req.userId);
  if (userRecords.length === 0) {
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

  const totalSteps = userRecords.reduce((sum, record) => sum + record.steps, 0);
  const totalWater = userRecords.reduce((sum, record) => sum + record.waterIntake, 0);
  const totalSleep = userRecords.reduce((sum, record) => sum + record.sleepHours, 0);

  const stats = {
    totalRecords: userRecords.length,
    averageSteps: Math.round(totalSteps / userRecords.length),
    averageWaterIntake: Math.round((totalWater / userRecords.length) * 10) / 10,
    averageSleepHours: Math.round((totalSleep / userRecords.length) * 10) / 10,
    weeklyData: userRecords.slice(-7)
  };

  res.json({ stats });
});

// Finance routes
app.get('/api/finance', verifyToken, (req, res) => {
  const userRecords = financeRecords.filter(record => record.userId === req.userId);
  res.json({ records: userRecords, total: userRecords.length });
});

app.post('/api/finance', verifyToken, (req, res) => {
  const { type, amount, category, description, date } = req.body;
  const record = {
    id: Date.now().toString(),
    userId: req.userId,
    type,
    amount: parseFloat(amount),
    category,
    description: description || '',
    date: date || new Date().toISOString().split('T')[0],
    createdAt: new Date()
  };
  financeRecords.push(record);
  res.status(201).json({ message: 'Finance record created successfully', record });
});

app.get('/api/finance/stats', verifyToken, (req, res) => {
  const userRecords = financeRecords.filter(record => record.userId === req.userId);
  
  const totalIncome = userRecords
    .filter(record => record.type === 'income')
    .reduce((sum, record) => sum + record.amount, 0);

  const totalExpenses = userRecords
    .filter(record => record.type === 'expense')
    .reduce((sum, record) => sum + record.amount, 0);

  const expensesByCategory = {};
  userRecords
    .filter(record => record.type === 'expense')
    .forEach(record => {
      expensesByCategory[record.category] = 
        (expensesByCategory[record.category] || 0) + record.amount;
    });

  const stats = {
    period: new Date().toISOString().slice(0, 7),
    totalIncome: Math.round(totalIncome * 100) / 100,
    totalExpenses: Math.round(totalExpenses * 100) / 100,
    balance: Math.round((totalIncome - totalExpenses) * 100) / 100,
    expensesByCategory,
    totalRecords: userRecords.length
  };

  res.json({ stats });
});

// Notifications routes
app.get('/api/notifications', verifyToken, (req, res) => {
  const notifications = [
    {
      id: '1',
      type: 'task',
      title: 'Welcome!',
      message: 'Welcome to AI Life Manager. Start by adding your first task!',
      read: false,
      createdAt: new Date()
    }
  ];
  res.json({ notifications, unreadCount: 1 });
});

app.post('/api/notifications/ai-chat', verifyToken, (req, res) => {
  const responses = [
    "Hello! I'm here to help you manage your daily life. What would you like to know?",
    "I can help you track your tasks, health metrics, and finances. What's on your mind?",
    "Great question! Based on your activity, I'd suggest focusing on completing your pending tasks.",
    "Your health tracking is looking good! Keep up the great work with your daily metrics.",
    "I notice you're staying on top of your finances. That's excellent financial discipline!"
  ];
  
  const randomResponse = responses[Math.floor(Math.random() * responses.length)];
  res.json({ message: randomResponse, timestamp: new Date().toISOString() });
});

// Catch all handler for React routes
app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ message: 'API endpoint not found' });
  }
  res.sendFile(path.join(__dirname, '../ai-life-manager-frontend/dist/index.html'));
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Environment: production`);
});

module.exports = app;

