const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const {
  createSubscription,
  cancelSubscription,
  getSubscriptionStatus,
  handleWebhook,
  createPaymentIntent
} = require('../controllers/subscriptionController');

// @route   POST /api/subscription/create
// @desc    Create subscription
// @access  Private
router.post('/create', auth, createSubscription);

// @route   POST /api/subscription/cancel
// @desc    Cancel subscription
// @access  Private
router.post('/cancel', auth, cancelSubscription);

// @route   GET /api/subscription/status
// @desc    Get subscription status
// @access  Private
router.get('/status', auth, getSubscriptionStatus);

// @route   POST /api/subscription/create-payment-intent
// @desc    Create payment intent
// @access  Private
router.post('/create-payment-intent', auth, createPaymentIntent);

// @route   POST /api/subscription/webhook
// @desc    Handle Stripe webhooks
// @access  Public
router.post('/webhook', express.raw({type: 'application/json'}), handleWebhook);

module.exports = router;
