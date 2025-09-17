import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, 
  FolderOpen, 
  CheckSquare, 
  Clock, 
  DollarSign,
  TrendingUp,
  Plus
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const Dashboard: React.FC = () => {
  // Mock data for demo
  const mockStats = {
    totalClients: 8,
    activeProjects: 5,
    totalTasks: 23,
    totalHoursLogged: 156.5,
    totalRevenue: 12450,
    pendingRevenue: 3200
  };

  const mockRecentActivities = {
    projects: [
      { _id: '1', name: 'E-commerce Website', status: 'active', clientId: { name: 'Tech Corp' }, updatedAt: new Date() },
      { _id: '2', name: 'Mobile App Design', status: 'in-progress', clientId: { name: 'StartupXYZ' }, updatedAt: new Date() },
      { _id: '3', name: 'Brand Identity', status: 'completed', clientId: { name: 'Creative Agency' }, updatedAt: new Date() },
      { _id: '4', name: 'Website Redesign', status: 'active', clientId: { name: 'Local Business' }, updatedAt: new Date() },
      { _id: '5', name: 'Logo Design', status: 'completed', clientId: { name: 'Restaurant Chain' }, updatedAt: new Date() }
    ],
    tasks: [
      { _id: '1', name: 'Homepage Design', status: 'completed', timeSpent: 480, updatedAt: new Date() },
      { _id: '2', name: 'User Authentication', status: 'in-progress', timeSpent: 240, updatedAt: new Date() },
      { _id: '3', name: 'Database Setup', status: 'completed', timeSpent: 180, updatedAt: new Date() },
      { _id: '4', name: 'API Integration', status: 'pending', timeSpent: 0, updatedAt: new Date() },
      { _id: '5', name: 'Testing & QA', status: 'in-progress', timeSpent: 120, updatedAt: new Date() }
    ],
    invoices: [
      { _id: '1', invoiceNumber: 'INV-2024-001', totalAmount: 2500, status: 'paid', updatedAt: new Date() },
      { _id: '2', invoiceNumber: 'INV-2024-002', totalAmount: 1800, status: 'unpaid', updatedAt: new Date() },
      { _id: '3', invoiceNumber: 'INV-2024-003', totalAmount: 3200, status: 'paid', updatedAt: new Date() },
      { _id: '4', invoiceNumber: 'INV-2024-004', totalAmount: 1500, status: 'unpaid', updatedAt: new Date() },
      { _id: '5', invoiceNumber: 'INV-2024-005', totalAmount: 2200, status: 'paid', updatedAt: new Date() }
    ]
  };

  const mockChartData = {
    monthlyRevenue: [
      { month: '1/2024', revenue: 3200, invoices: 4 },
      { month: '2/2024', revenue: 4100, invoices: 5 },
      { month: '3/2024', revenue: 2800, invoices: 3 },
      { month: '4/2024', revenue: 5200, invoices: 6 },
      { month: '5/2024', revenue: 3900, invoices: 4 },
      { month: '6/2024', revenue: 4600, invoices: 5 }
    ],
    projectStatus: [
      { name: 'Active', value: 5 },
      { name: 'Completed', value: 12 },
      { name: 'On Hold', value: 2 },
      { name: 'Cancelled', value: 1 }
    ]
  };

  const statCards = [
    {
      title: 'Total Clients',
      value: mockStats.totalClients,
      icon: Users,
      color: 'bg-blue-500',
      link: '/clients'
    },
    {
      title: 'Active Projects',
      value: mockStats.activeProjects,
      icon: FolderOpen,
      color: 'bg-green-500',
      link: '/projects'
    },
    {
      title: 'Total Tasks',
      value: mockStats.totalTasks,
      icon: CheckSquare,
      color: 'bg-purple-500',
      link: '/tasks'
    },
    {
      title: 'Hours Logged',
      value: `${mockStats.totalHoursLogged}h`,
      icon: Clock,
      color: 'bg-orange-500',
      link: '/tasks'
    },
    {
      title: 'Total Revenue',
      value: `$${mockStats.totalRevenue.toLocaleString()}`,
      icon: DollarSign,
      color: 'bg-emerald-500',
      link: '/invoices'
    },
    {
      title: 'Pending Revenue',
      value: `$${mockStats.pendingRevenue.toLocaleString()}`,
      icon: TrendingUp,
      color: 'bg-red-500',
      link: '/invoices'
    }
  ];

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central">
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">Welcome back! Here's what's happening with your projects.</p>
        </div>
        <div className="flex gap-3">
          <Link to="/clients" className="btn btn-secondary btn-sm">
            <Plus className="h-4 w-4" />
            Add Client
          </Link>
          <Link to="/projects" className="btn btn-primary btn-sm">
            <Plus className="h-4 w-4" />
            New Project
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Link
              key={index}
              to={stat.link}
              className="card hover:shadow-lg transition-shadow cursor-pointer"
            >
              <div className="flex items-center">
                <div className={`p-3 rounded-lg ${stat.color}`}>
                  <Icon className="h-6 w-6 text-white" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Revenue Chart */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Monthly Revenue</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={mockChartData.monthlyRevenue}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(value) => [`$${value}`, 'Revenue']} />
              <Bar dataKey="revenue" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Project Status Chart */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Project Status</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={mockChartData.projectStatus}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={renderCustomizedLabel}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {mockChartData.projectStatus.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Projects */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Recent Projects</h3>
            <Link to="/projects" className="text-sm text-blue-600 hover:text-blue-800">
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {mockRecentActivities.projects.slice(0, 5).map((project) => (
              <div key={project._id} className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">{project.name}</p>
                  <p className="text-xs text-gray-500">{project.clientId.name}</p>
                </div>
                <span className={`status-badge status-${project.status === 'in-progress' ? 'pending' : project.status}`}>
                  {project.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Tasks */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Recent Tasks</h3>
            <Link to="/tasks" className="text-sm text-blue-600 hover:text-blue-800">
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {mockRecentActivities.tasks.slice(0, 5).map((task) => (
              <div key={task._id} className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">{task.name}</p>
                  <p className="text-xs text-gray-500">
                    {Math.floor(task.timeSpent / 60)}h {task.timeSpent % 60}m logged
                  </p>
                </div>
                <span className={`status-badge status-${task.status === 'in-progress' ? 'pending' : task.status}`}>
                  {task.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Invoices */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Recent Invoices</h3>
            <Link to="/invoices" className="text-sm text-blue-600 hover:text-blue-800">
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {mockRecentActivities.invoices.slice(0, 5).map((invoice) => (
              <div key={invoice._id} className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">{invoice.invoiceNumber}</p>
                  <p className="text-xs text-gray-500">${invoice.totalAmount.toLocaleString()}</p>
                </div>
                <span className={`status-badge status-${invoice.status === 'unpaid' ? 'pending' : 'paid'}`}>
                  {invoice.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
