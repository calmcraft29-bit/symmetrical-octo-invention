const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const User = require('../models/User');

const createSubscription = async (req, res) => {
  try {
    const { priceId } = req.body;
    const user = await User.findById(req.user._id);

    let customerId = user.stripeCustomerId;

    // Create customer if doesn't exist
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.name,
      });
      customerId = customer.id;
      user.stripeCustomerId = customerId;
      await user.save();
    }

    // Create subscription
    const subscription = await stripe.subscriptions.create({
      customer: customerId,
      items: [{ price: priceId }],
      payment_behavior: 'default_incomplete',
      expand: ['latest_invoice.payment_intent'],
    });

    res.json({
      subscriptionId: subscription.id,
      clientSecret: subscription.latest_invoice.payment_intent.client_secret,
    });
  } catch (error) {
    console.error('Create subscription error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const cancelSubscription = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    if (!user.subscriptionId) {
      return res.status(400).json({ message: 'No active subscription found' });
    }

    await stripe.subscriptions.del(user.subscriptionId);

    user.plan = 'free';
    user.subscriptionId = null;
    user.subscriptionStatus = 'canceled';
    await user.save();

    res.json({ message: 'Subscription canceled successfully' });
  } catch (error) {
    console.error('Cancel subscription error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getSubscriptionStatus = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    if (!user.subscriptionId) {
      return res.json({
        plan: 'free',
        status: 'inactive',
        subscription: null
      });
    }

    const subscription = await stripe.subscriptions.retrieve(user.subscriptionId);

    res.json({
      plan: user.plan,
      status: subscription.status,
      subscription: {
        id: subscription.id,
        status: subscription.status,
        current_period_end: subscription.current_period_end,
        cancel_at_period_end: subscription.cancel_at_period_end
      }
    });
  } catch (error) {
    console.error('Get subscription status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const handleWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    switch (event.type) {
      case 'customer.subscription.created':
      case 'customer.subscription.updated':
        const subscription = event.data.object;
        const customer = await stripe.customers.retrieve(subscription.customer);
        
        const user = await User.findOne({ email: customer.email });
        if (user) {
          user.subscriptionId = subscription.id;
          user.subscriptionStatus = subscription.status;
          user.plan = subscription.status === 'active' ? 'paid' : 'free';
          await user.save();
        }
        break;

      case 'customer.subscription.deleted':
        const deletedSubscription = event.data.object;
        const deletedCustomer = await stripe.customers.retrieve(deletedSubscription.customer);
        
        const canceledUser = await User.findOne({ email: deletedCustomer.email });
        if (canceledUser) {
          canceledUser.subscriptionId = null;
          canceledUser.subscriptionStatus = 'canceled';
          canceledUser.plan = 'free';
          await canceledUser.save();
        }
        break;

      case 'invoice.payment_succeeded':
        const invoice = event.data.object;
        const paidCustomer = await stripe.customers.retrieve(invoice.customer);
        
        const paidUser = await User.findOne({ email: paidCustomer.email });
        if (paidUser) {
          paidUser.plan = 'paid';
          paidUser.subscriptionStatus = 'active';
          await paidUser.save();
        }
        break;

      case 'invoice.payment_failed':
        const failedInvoice = event.data.object;
        const failedCustomer = await stripe.customers.retrieve(failedInvoice.customer);
        
        const failedUser = await User.findOne({ email: failedCustomer.email });
        if (failedUser) {
          failedUser.subscriptionStatus = 'past_due';
          await failedUser.save();
        }
        break;

      default:
        console.log(`Unhandled event type ${event.type}`);
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Webhook handler error:', error);
    res.status(500).json({ message: 'Webhook handler error' });
  }
};

const createPaymentIntent = async (req, res) => {
  try {
    const { amount } = req.body;
    
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amount * 100, // Convert to cents
      currency: 'usd',
      customer: req.user.stripeCustomerId,
    });

    res.json({
      clientSecret: paymentIntent.client_secret,
    });
  } catch (error) {
    console.error('Create payment intent error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  createSubscription,
  cancelSubscription,
  getSubscriptionStatus,
  handleWebhook,
  createPaymentIntent
};
