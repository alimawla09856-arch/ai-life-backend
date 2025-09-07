const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// All notification routes are protected
router.use(authMiddleware);

// Get all notifications for user
router.get('/', async (req, res) => {
  try {
    // Mock notifications - in production this would come from database
    const notifications = [
      {
        id: '1',
        type: 'task',
        title: 'Task Due Soon',
        message: 'You have a task due in 2 hours',
        read: false,
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000) // 2 hours ago
      },
      {
        id: '2',
        type: 'health',
        title: 'Daily Goal Reminder',
        message: 'Don\'t forget to log your daily health metrics',
        read: false,
        createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000) // 4 hours ago
      },
      {
        id: '3',
        type: 'finance',
        title: 'Budget Alert',
        message: 'You\'ve spent 80% of your monthly budget',
        read: true,
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000) // 1 day ago
      }
    ];

    res.json({
      notifications,
      unreadCount: notifications.filter(n => !n.read).length
    });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ 
      message: 'Server error while fetching notifications' 
    });
  }
});

// Mark notification as read
router.put('/:id/read', async (req, res) => {
  try {
    // Mock implementation - in production this would update database
    res.json({ 
      message: 'Notification marked as read' 
    });
  } catch (error) {
    console.error('Mark notification as read error:', error);
    res.status(500).json({ 
      message: 'Server error while updating notification' 
    });
  }
});

// Mark all notifications as read
router.put('/read-all', async (req, res) => {
  try {
    // Mock implementation - in production this would update database
    res.json({ 
      message: 'All notifications marked as read' 
    });
  } catch (error) {
    console.error('Mark all notifications as read error:', error);
    res.status(500).json({ 
      message: 'Server error while updating notifications' 
    });
  }
});

// AI Chat endpoint (mock implementation)
router.post('/ai-chat', async (req, res) => {
  try {
    const { message } = req.body;

    // Mock AI responses
    const responses = [
      "I understand you're looking for help with your life management. What specific area would you like to focus on?",
      "Based on your recent activity, I notice you have some pending tasks. Would you like me to help prioritize them?",
      "Your health metrics show good progress this week. Keep up the great work!",
      "I can help you analyze your spending patterns. Would you like a budget recommendation?",
      "It looks like you're staying productive. Remember to take breaks and maintain work-life balance."
    ];

    const randomResponse = responses[Math.floor(Math.random() * responses.length)];

    res.json({
      message: randomResponse,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('AI Chat error:', error);
    res.status(500).json({ 
      message: 'Server error while processing AI chat' 
    });
  }
});

module.exports = router;

