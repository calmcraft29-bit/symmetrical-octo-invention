const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  startTimer,
  stopTimer,
  getTask
} = require('../controllers/taskController');

// @route   GET /api/tasks
// @desc    Get all tasks for user
// @access  Private
router.get('/', auth, getTasks);

// @route   POST /api/tasks
// @desc    Create new task
// @access  Private
router.post('/', auth, createTask);

// @route   GET /api/tasks/:id
// @desc    Get single task
// @access  Private
router.get('/:id', auth, getTask);

// @route   PUT /api/tasks/:id
// @desc    Update task
// @access  Private
router.put('/:id', auth, updateTask);

// @route   DELETE /api/tasks/:id
// @desc    Delete task
// @access  Private
router.delete('/:id', auth, deleteTask);

// @route   POST /api/tasks/:id/start-timer
// @desc    Start timer for task
// @access  Private
router.post('/:id/start-timer', auth, startTimer);

// @route   POST /api/tasks/:id/stop-timer
// @desc    Stop timer for task
// @access  Private
router.post('/:id/stop-timer', auth, stopTimer);

module.exports = router;
