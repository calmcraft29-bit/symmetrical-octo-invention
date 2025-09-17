const express = require('express');
const router = express.Router();
const { auth, checkPlan } = require('../middleware/auth');
const {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
  getProject
} = require('../controllers/projectController');

// @route   GET /api/projects
// @desc    Get all projects for user
// @access  Private
router.get('/', auth, getProjects);

// @route   POST /api/projects
// @desc    Create new project
// @access  Private
router.post('/', auth, checkPlan, createProject);

// @route   GET /api/projects/:id
// @desc    Get single project
// @access  Private
router.get('/:id', auth, getProject);

// @route   PUT /api/projects/:id
// @desc    Update project
// @access  Private
router.put('/:id', auth, updateProject);

// @route   DELETE /api/projects/:id
// @desc    Delete project
// @access  Private
router.delete('/:id', auth, deleteProject);

module.exports = router;
