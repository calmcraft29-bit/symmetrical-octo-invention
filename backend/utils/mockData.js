// Mock data store for demo purposes
let mockUsers = [
  {
    _id: '1',
    name: 'Demo Freelancer',
    email: 'demo@freelancer.com',
    password: '$2b$10$/SBQbejLW0WlL53UbsRFEeAyxg8TDVlaQt2LyFCpN.TDH7hDJ54.G', // password123
    plan: 'free',
    hourlyRate: 75,
    isClient: false,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: '2',
    name: 'Demo Client',
    email: 'demo@client.com',
    password: '$2b$10$/SBQbejLW0WlL53UbsRFEeAyxg8TDVlaQt2LyFCpN.TDH7hDJ54.G', // password123
    plan: 'free',
    hourlyRate: 0,
    isClient: true,
    createdBy: '1',
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

let mockClients = [
  {
    _id: '1',
    name: 'Demo Client',
    email: 'demo@client.com',
    notes: 'This is a demo client for testing purposes',
    userId: '1',
    clientUserId: '2',
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

let mockProjects = [
  {
    _id: '1',
    name: 'Website Redesign',
    description: 'Complete redesign of company website',
    status: 'active',
    startDate: new Date('2024-01-01'),
    endDate: new Date('2024-03-01'),
    clientId: '1',
    userId: '1',
    totalHours: 45.5,
    rate: 75,
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

let mockTasks = [
  {
    _id: '1',
    name: 'Design Homepage',
    status: 'done',
    assignedTo: '1',
    projectId: '1',
    timeSpent: 480, // 8 hours in minutes
    startTime: new Date('2024-01-01'),
    endTime: new Date('2024-01-02'),
    isTimerRunning: false,
    description: 'Create homepage design mockups',
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: '2',
    name: 'Implement Frontend',
    status: 'in-progress',
    assignedTo: '1',
    projectId: '1',
    timeSpent: 720, // 12 hours in minutes
    startTime: new Date('2024-01-03'),
    isTimerRunning: false,
    description: 'Convert designs to HTML/CSS/JS',
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

let mockInvoices = [
  {
    _id: '1',
    invoiceNumber: 'INV-0001',
    clientId: '1',
    projectId: '1',
    userId: '1',
    tasks: [
      {
        taskId: '1',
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
    notes: 'Homepage design work completed',
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

module.exports = {
  mockUsers,
  mockClients,
  mockProjects,
  mockTasks,
  mockInvoices
};
