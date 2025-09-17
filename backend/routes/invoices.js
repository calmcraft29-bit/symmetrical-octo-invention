const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const {
  getInvoices,
  createInvoice,
  updateInvoiceStatus,
  generateInvoicePDF,
  getInvoice,
  deleteInvoice
} = require('../controllers/invoiceController');

// @route   GET /api/invoices
// @desc    Get all invoices for user
// @access  Private
router.get('/', auth, getInvoices);

// @route   POST /api/invoices
// @desc    Create new invoice
// @access  Private
router.post('/', auth, createInvoice);

// @route   GET /api/invoices/:id
// @desc    Get single invoice
// @access  Private
router.get('/:id', auth, getInvoice);

// @route   PUT /api/invoices/:id/status
// @desc    Update invoice status
// @access  Private
router.put('/:id/status', auth, updateInvoiceStatus);

// @route   GET /api/invoices/:id/pdf
// @desc    Generate and download invoice PDF
// @access  Private
router.get('/:id/pdf', auth, generateInvoicePDF);

// @route   DELETE /api/invoices/:id
// @desc    Delete invoice
// @access  Private
router.delete('/:id', auth, deleteInvoice);

module.exports = router;
