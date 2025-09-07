const Task = require('../models/Task');

// Get all tasks for user
const getTasks = async (req, res) => {
  try {
    const { status, priority, search } = req.query;
    let tasks = await Task.findByUserId(req.userId);

    // Filter by status
    if (status) {
      tasks = tasks.filter(task => task.status === status);
    }

    // Filter by priority
    if (priority) {
      tasks = tasks.filter(task => task.priority === priority);
    }

    // Search in title and description
    if (search) {
      const searchLower = search.toLowerCase();
      tasks = tasks.filter(task => 
        task.title.toLowerCase().includes(searchLower) ||
        task.description.toLowerCase().includes(searchLower)
      );
    }

    // Sort by due date
    tasks.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

    res.json({
      tasks,
      total: tasks.length
    });
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ 
      message: 'Server error while fetching tasks' 
    });
  }
};

// Get single task
const getTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    
    if (!task) {
      return res.status(404).json({ 
        message: 'Task not found' 
      });
    }

    // Check if task belongs to user
    if (task.userId !== req.userId) {
      return res.status(403).json({ 
        message: 'Access denied' 
      });
    }

    res.json({ task });
  } catch (error) {
    console.error('Get task error:', error);
    res.status(500).json({ 
      message: 'Server error while fetching task' 
    });
  }
};

// Create new task
const createTask = async (req, res) => {
  try {
    const { title, description, dueDate, priority } = req.body;

    // Validation
    if (!title || !dueDate) {
      return res.status(400).json({ 
        message: 'Title and due date are required' 
      });
    }

    const task = await Task.create({
      userId: req.userId,
      title,
      description,
      dueDate,
      priority: priority || 'medium'
    });

    res.status(201).json({
      message: 'Task created successfully',
      task
    });
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ 
      message: 'Server error while creating task' 
    });
  }
};

// Update task
const updateTask = async (req, res) => {
  try {
    const { title, description, dueDate, priority, status } = req.body;
    
    const task = await Task.findById(req.params.id);
    
    if (!task) {
      return res.status(404).json({ 
        message: 'Task not found' 
      });
    }

    // Check if task belongs to user
    if (task.userId !== req.userId) {
      return res.status(403).json({ 
        message: 'Access denied' 
      });
    }

    const updatedTask = await Task.findByIdAndUpdate(req.params.id, {
      title: title || task.title,
      description: description !== undefined ? description : task.description,
      dueDate: dueDate || task.dueDate,
      priority: priority || task.priority,
      status: status || task.status
    });

    res.json({
      message: 'Task updated successfully',
      task: updatedTask
    });
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ 
      message: 'Server error while updating task' 
    });
  }
};

// Delete task
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    
    if (!task) {
      return res.status(404).json({ 
        message: 'Task not found' 
      });
    }

    // Check if task belongs to user
    if (task.userId !== req.userId) {
      return res.status(403).json({ 
        message: 'Access denied' 
      });
    }

    await Task.findByIdAndDelete(req.params.id);

    res.json({ 
      message: 'Task deleted successfully' 
    });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ 
      message: 'Server error while deleting task' 
    });
  }
};

// Get task statistics
const getTaskStats = async (req, res) => {
  try {
    const tasks = await Task.findByUserId(req.userId);
    
    const stats = {
      total: tasks.length,
      pending: tasks.filter(task => task.status === 'pending').length,
      inProgress: tasks.filter(task => task.status === 'in-progress').length,
      completed: tasks.filter(task => task.status === 'completed').length,
      overdue: tasks.filter(task => 
        task.status !== 'completed' && 
        new Date(task.dueDate) < new Date()
      ).length,
      byPriority: {
        high: tasks.filter(task => task.priority === 'high').length,
        medium: tasks.filter(task => task.priority === 'medium').length,
        low: tasks.filter(task => task.priority === 'low').length
      }
    };

    res.json({ stats });
  } catch (error) {
    console.error('Get task stats error:', error);
    res.status(500).json({ 
      message: 'Server error while fetching task statistics' 
    });
  }
};

module.exports = {
  getTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
  getTaskStats
};

