const Task = require('../models/Task');
const Project = require('../models/Project');

const getTasks = async (req, res) => {
  try {
    const { projectId, status } = req.query;
    let query = { assignedTo: req.user._id };

    if (projectId) {
      // Verify project belongs to user
      const project = await Project.findOne({ _id: projectId, userId: req.user._id });
      if (!project) {
        return res.status(404).json({ message: 'Project not found' });
      }
      query.projectId = projectId;
    }

    if (status) query.status = status;

    const tasks = await Task.find(query)
      .populate('projectId', 'name')
      .sort({ createdAt: -1 });

    res.json(tasks);
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const createTask = async (req, res) => {
  try {
    const { name, projectId, description } = req.body;

    // Verify project belongs to user
    const project = await Project.findOne({ _id: projectId, userId: req.user._id });
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const task = new Task({
      name,
      projectId,
      assignedTo: req.user._id,
      description
    });

    await task.save();
    await task.populate('projectId', 'name');

    res.status(201).json({
      message: 'Task created successfully',
      task
    });
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, status, description } = req.body;

    const task = await Task.findOne({ _id: id, assignedTo: req.user._id });
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    task.name = name || task.name;
    task.status = status || task.status;
    task.description = description || task.description;

    await task.save();
    await task.populate('projectId', 'name');

    res.json({
      message: 'Task updated successfully',
      task
    });
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;

    const task = await Task.findOne({ _id: id, assignedTo: req.user._id });
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    await Task.findByIdAndDelete(id);

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const startTimer = async (req, res) => {
  try {
    const { id } = req.params;

    const task = await Task.findOne({ _id: id, assignedTo: req.user._id });
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (task.isTimerRunning) {
      return res.status(400).json({ message: 'Timer is already running' });
    }

    // Stop any other running timers for this user
    await Task.updateMany(
      { assignedTo: req.user._id, isTimerRunning: true },
      { 
        $set: { 
          isTimerRunning: false,
          timerStartedAt: null
        }
      }
    );

    task.isTimerRunning = true;
    task.timerStartedAt = new Date();
    task.status = 'in-progress';

    await task.save();

    res.json({
      message: 'Timer started successfully',
      task
    });
  } catch (error) {
    console.error('Start timer error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const stopTimer = async (req, res) => {
  try {
    const { id } = req.params;

    const task = await Task.findOne({ _id: id, assignedTo: req.user._id });
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (!task.isTimerRunning) {
      return res.status(400).json({ message: 'Timer is not running' });
    }

    const timeSpentInSession = Math.floor((new Date() - task.timerStartedAt) / 1000 / 60); // in minutes
    task.timeSpent += timeSpentInSession;
    task.isTimerRunning = false;
    task.timerStartedAt = null;
    task.endTime = new Date();

    if (!task.startTime) {
      task.startTime = task.createdAt;
    }

    await task.save();

    res.json({
      message: 'Timer stopped successfully',
      task,
      sessionTime: timeSpentInSession
    });
  } catch (error) {
    console.error('Stop timer error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getTask = async (req, res) => {
  try {
    const { id } = req.params;

    const task = await Task.findOne({ _id: id, assignedTo: req.user._id })
      .populate('projectId', 'name');
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json(task);
  } catch (error) {
    console.error('Get task error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  startTimer,
  stopTimer,
  getTask
};
