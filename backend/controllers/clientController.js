const Client = require('../models/Client');
const User = require('../models/User');

const getClients = async (req, res) => {
  try {
    const { search } = req.query;
    let query = { userId: req.user._id };

    if (search) {
      query.$text = { $search: search };
    }

    const clients = await Client.find(query).sort({ createdAt: -1 });
    res.json(clients);
  } catch (error) {
    console.error('Get clients error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const createClient = async (req, res) => {
  try {
    const { name, email, notes } = req.body;

    // Check plan limits
    const clientCount = await Client.countDocuments({ userId: req.user._id });
    if (clientCount >= req.planLimits.maxClients) {
      return res.status(403).json({ 
        message: 'Client limit reached. Upgrade to paid plan for unlimited clients.' 
      });
    }

    // Create client user account
    const clientUser = new User({
      name,
      email,
      password: 'temp123', // Temporary password - client should change this
      isClient: true,
      createdBy: req.user._id
    });

    await clientUser.save();

    const client = new Client({
      name,
      email,
      notes,
      userId: req.user._id,
      clientUserId: clientUser._id
    });

    await client.save();

    res.status(201).json({
      message: 'Client created successfully',
      client,
      clientCredentials: {
        email,
        temporaryPassword: 'temp123',
        message: 'Please ask your client to change this password on first login'
      }
    });
  } catch (error) {
    console.error('Create client error:', error);
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Client with this email already exists' });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

const updateClient = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, notes } = req.body;

    const client = await Client.findOne({ _id: id, userId: req.user._id });
    if (!client) {
      return res.status(404).json({ message: 'Client not found' });
    }

    client.name = name || client.name;
    client.email = email || client.email;
    client.notes = notes || client.notes;

    await client.save();

    // Update client user account if email changed
    if (email && client.clientUserId) {
      await User.findByIdAndUpdate(client.clientUserId, { 
        name: name || client.name,
        email: email 
      });
    }

    res.json({
      message: 'Client updated successfully',
      client
    });
  } catch (error) {
    console.error('Update client error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const deleteClient = async (req, res) => {
  try {
    const { id } = req.params;

    const client = await Client.findOne({ _id: id, userId: req.user._id });
    if (!client) {
      return res.status(404).json({ message: 'Client not found' });
    }

    // Delete client user account
    if (client.clientUserId) {
      await User.findByIdAndDelete(client.clientUserId);
    }

    await Client.findByIdAndDelete(id);

    res.json({ message: 'Client deleted successfully' });
  } catch (error) {
    console.error('Delete client error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getClient = async (req, res) => {
  try {
    const { id } = req.params;

    const client = await Client.findOne({ _id: id, userId: req.user._id });
    if (!client) {
      return res.status(404).json({ message: 'Client not found' });
    }

    res.json(client);
  } catch (error) {
    console.error('Get client error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getClients,
  createClient,
  updateClient,
  deleteClient,
  getClient
};
