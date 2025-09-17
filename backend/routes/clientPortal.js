const express = require('express');
const router = express.Router();
const { clientAuth } = require('../middleware/auth');
const {
  getClientProjects,
  getClientInvoices,
  getClientInvoice,
  downloadClientInvoice,
  getClientDashboard
} = require('../controllers/clientPortalController');

// @route   GET /api/client-portal/dashboard
// @desc    Get client dashboard stats
// @access  Private (Client)
router.get('/dashboard', clientAuth, getClientDashboard);

// @route   GET /api/client-portal/projects
// @desc    Get client projects
// @access  Private (Client)
router.get('/projects', clientAuth, getClientProjects);

// @route   GET /api/client-portal/invoices
// @desc    Get client invoices
// @access  Private (Client)
router.get('/invoices', clientAuth, getClientInvoices);

// @route   GET /api/client-portal/invoices/:id
// @desc    Get single client invoice
// @access  Private (Client)
router.get('/invoices/:id', clientAuth, getClientInvoice);

// @route   GET /api/client-portal/invoices/:id/download
// @desc    Download client invoice PDF
// @access  Private (Client)
router.get('/invoices/:id/download', clientAuth, downloadClientInvoice);

module.exports = router;
