const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['active', 'completed'],
    default: 'active'
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Client',
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  totalHours: {
    type: Number,
    default: 0
  },
  rate: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Index for filtering
projectSchema.index({ status: 1, clientId: 1, userId: 1 });

module.exports = mongoose.model('Project', projectSchema);
