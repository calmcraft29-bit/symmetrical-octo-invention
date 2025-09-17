const express = require('express');
const router = express.Router();
const { auth, checkPlan } = require('../middleware/auth');
const {
  getClients,
  createClient,
  updateClient,
  deleteClient,
  getClient
} = require('../controllers/clientController');

// @route   GET /api/clients
// @desc    Get all clients for user
// @access  Private
router.get('/', auth, getClients);

// @route   POST /api/clients
// @desc    Create new client
// @access  Private
router.post('/', auth, checkPlan, createClient);

// @route   GET /api/clients/:id
// @desc    Get single client
// @access  Private
router.get('/:id', auth, getClient);

// @route   PUT /api/clients/:id
// @desc    Update client
// @access  Private
router.put('/:id', auth, updateClient);

// @route   DELETE /api/clients/:id
// @desc    Delete client
// @access  Private
router.delete('/:id', auth, deleteClient);

module.exports = router;
