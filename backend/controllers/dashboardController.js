const User = require('../models/User');
const Client = require('../models/Client');
const Project = require('../models/Project');
const Task = require('../models/Task');
const Invoice = require('../models/Invoice');
const { mockUsers, mockClients, mockProjects, mockTasks, mockInvoices } = require('../utils/mockData');

// @desc    Get dashboard statistics
// @route   GET /api/dashboard/stats
// @access  Private
const getStats = async (req, res) => {
  try {
    const userId = req.user.id;

    if (global.useMockData) {
      // Use mock data
      const userClients = mockClients.filter(client => client.userId === userId);
      const userProjects = mockProjects.filter(project => project.userId === userId);
      const userTasks = mockTasks.filter(task => task.assignedTo === userId);
      const userInvoices = mockInvoices.filter(invoice => invoice.userId === userId);

      const totalClients = userClients.length;
      const totalProjects = userProjects.length;
      const activeProjects = userProjects.filter(project => project.status === 'active').length;
      const totalTasks = userTasks.length;

      // Calculate total hours logged
      const totalMinutes = userTasks.reduce((sum, task) => sum + (task.timeSpent || 0), 0);
      const totalHoursLogged = Math.round((totalMinutes / 60) * 10) / 10;

      // Calculate revenue
      const totalRevenue = userInvoices
        .filter(inv => inv.status === 'paid')
        .reduce((sum, inv) => sum + inv.totalAmount, 0);
      
      const pendingRevenue = userInvoices
        .filter(inv => inv.status === 'unpaid')
        .reduce((sum, inv) => sum + inv.totalAmount, 0);

      // Get recent activities
      const recentProjects = userProjects
        .map(project => ({
          ...project,
          clientId: userClients.find(client => client._id === project.clientId) || { name: 'Unknown Client' }
        }))
        .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
        .slice(0, 5);

      const recentTasks = userTasks
        .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
        .slice(0, 5);

      const recentInvoices = userInvoices
        .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
        .slice(0, 5);

      // Mock chart data
      const monthlyRevenue = [
        { _id: { year: 2024, month: 1 }, totalRevenue: 1200, invoiceCount: 2 },
        { _id: { year: 2024, month: 2 }, totalRevenue: 1800, invoiceCount: 3 },
        { _id: { year: 2024, month: 3 }, totalRevenue: 2400, invoiceCount: 4 }
      ];

      const projectStatus = [
        { _id: 'active', count: activeProjects },
        { _id: 'completed', count: userProjects.filter(p => p.status === 'completed').length },
        { _id: 'on-hold', count: userProjects.filter(p => p.status === 'on-hold').length }
      ].filter(item => item.count > 0);

      const stats = {
        totalClients,
        totalProjects,
        activeProjects,
        totalTasks,
        totalHoursLogged,
        totalRevenue: Math.round(totalRevenue * 100) / 100,
        pendingRevenue: Math.round(pendingRevenue * 100) / 100
      };

      const recentActivities = {
        projects: recentProjects,
        tasks: recentTasks,
        invoices: recentInvoices
      };

      const chartData = {
        monthlyRevenue,
        projectStatus
      };

      res.json({
        stats,
        recentActivities,
        chartData
      });
    } else {
      // Use real MongoDB data
      const [
        totalClients,
        totalProjects,
        activeProjects,
        totalTasks,
        totalInvoices,
        paidInvoices
      ] = await Promise.all([
        Client.countDocuments({ userId }),
        Project.countDocuments({ userId }),
        Project.countDocuments({ userId, status: 'active' }),
        Task.countDocuments({ assignedTo: userId }),
        Invoice.countDocuments({ userId }),
        Invoice.countDocuments({ userId, status: 'paid' })
      ]);

      // Calculate total hours logged
      const tasks = await Task.find({ assignedTo: userId });
      const totalMinutes = tasks.reduce((sum, task) => sum + (task.timeSpent || 0), 0);
      const totalHoursLogged = Math.round((totalMinutes / 60) * 10) / 10;

      // Calculate revenue
      const invoices = await Invoice.find({ userId });
      const totalRevenue = invoices
        .filter(inv => inv.status === 'paid')
        .reduce((sum, inv) => sum + inv.totalAmount, 0);
      
      const pendingRevenue = invoices
        .filter(inv => inv.status === 'unpaid')
        .reduce((sum, inv) => sum + inv.totalAmount, 0);

      // Get recent activities
      const [recentProjects, recentTasks, recentInvoices] = await Promise.all([
        Project.find({ userId })
          .populate('clientId', 'name')
          .sort({ updatedAt: -1 })
          .limit(5),
        Task.find({ assignedTo: userId })
          .sort({ updatedAt: -1 })
          .limit(5),
        Invoice.find({ userId })
          .sort({ updatedAt: -1 })
          .limit(5)
      ]);

      // Get chart data - Monthly revenue
      const monthlyRevenue = await Invoice.aggregate([
        { $match: { userId: req.user._id, status: 'paid' } },
        {
          $group: {
            _id: {
              year: { $year: '$issueDate' },
              month: { $month: '$issueDate' }
            },
            totalRevenue: { $sum: '$totalAmount' },
            invoiceCount: { $sum: 1 }
          }
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
        { $limit: 12 }
      ]);

      // Get project status distribution
      const projectStatus = await Project.aggregate([
        { $match: { userId: req.user._id } },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 }
          }
        }
      ]);

      const stats = {
        totalClients,
        totalProjects,
        activeProjects,
        totalTasks,
        totalHoursLogged,
        totalRevenue: Math.round(totalRevenue * 100) / 100,
        pendingRevenue: Math.round(pendingRevenue * 100) / 100
      };

      const recentActivities = {
        projects: recentProjects,
        tasks: recentTasks,
        invoices: recentInvoices
      };

      const chartData = {
        monthlyRevenue,
        projectStatus
      };

      res.json({
        stats,
        recentActivities,
        chartData
      });
    }
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getStats
};
