const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('../models/User');
const Client = require('../models/Client');
const Project = require('../models/Project');
const Task = require('../models/Task');
const Invoice = require('../models/Invoice');

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB Atlas');

    // Clear existing data
    await User.deleteMany({});
    await Client.deleteMany({});
    await Project.deleteMany({});
    await Task.deleteMany({});
    await Invoice.deleteMany({});
    console.log('Cleared existing data');

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    // Create demo freelancer user
    const freelancerUser = await User.create({
      name: 'Demo Freelancer',
      email: 'demo@freelancer.com',
      password: hashedPassword,
      plan: 'free',
      hourlyRate: 75,
      isClient: false
    });
    console.log('Created demo freelancer user');

    // Create demo client user
    const clientUser = await User.create({
      name: 'Demo Client',
      email: 'demo@client.com',
      password: hashedPassword,
      plan: 'free',
      hourlyRate: 0,
      isClient: true,
      createdBy: freelancerUser._id
    });
    console.log('Created demo client user');

    // Create demo client
    const client = await Client.create({
      name: 'Demo Client',
      email: 'demo@client.com',
      notes: 'This is a demo client for testing purposes',
      userId: freelancerUser._id,
      clientUserId: clientUser._id
    });
    console.log('Created demo client');

    // Create demo project
    const project = await Project.create({
      name: 'Website Redesign',
      description: 'Complete redesign of company website',
      status: 'active',
      startDate: new Date('2024-01-01'),
      endDate: new Date('2024-03-01'),
      clientId: client._id,
      userId: freelancerUser._id,
      totalHours: 45.5,
      rate: 75
    });
    console.log('Created demo project');

    // Create demo tasks
    const task1 = await Task.create({
      name: 'Design Homepage',
      status: 'done',
      assignedTo: freelancerUser._id,
      projectId: project._id,
      timeSpent: 480, // 8 hours in minutes
      startTime: new Date('2024-01-01'),
      endTime: new Date('2024-01-02'),
      isTimerRunning: false,
      description: 'Create homepage design mockups'
    });

    const task2 = await Task.create({
      name: 'Implement Frontend',
      status: 'in-progress',
      assignedTo: freelancerUser._id,
      projectId: project._id,
      timeSpent: 720, // 12 hours in minutes
      startTime: new Date('2024-01-03'),
      isTimerRunning: false,
      description: 'Convert designs to HTML/CSS/JS'
    });
    console.log('Created demo tasks');

    // Create demo invoice
    await Invoice.create({
      invoiceNumber: 'INV-0001',
      clientId: client._id,
      projectId: project._id,
      userId: freelancerUser._id,
      tasks: [
        {
          taskId: task1._id,
          name: 'Design Homepage',
          hours: 8,
          rate: 75,
          total: 600
        }
      ],
      totalHours: 8,
      hourlyRate: 75,
      totalAmount: 600,
      status: 'unpaid',
      issueDate: new Date(),
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      notes: 'Homepage design work completed'
    });
    console.log('Created demo invoice');

    console.log('Database seeded successfully!');
    console.log('Demo credentials:');
    console.log('Freelancer: demo@freelancer.com / password123');
    console.log('Client: demo@client.com / password123');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
