import React, { useState, useEffect, useRef } from 'react';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Play,
  Pause,
  Square,
  Clock,
  User,
  Filter,
  X,
  Calendar,
  LayoutGrid,
  List,
  Timer
} from 'lucide-react';

interface Project {
  _id: string;
  name: string;
}

interface TimeSession {
  startTime: string;
  endTime: string | null;
  duration: number; // in minutes
}

interface Task {
  _id: string;
  name: string;
  status: 'pending' | 'in-progress' | 'done';
  assignedTo: string;
  timeSpent: number; // total accumulated time in minutes
  timeSessions: TimeSession[]; // array of all time sessions
  currentSessionStart: string | null; // current active session start time
  projectId: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
  isTimerRunning?: boolean;
}

const Tasks: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [filteredTasks, setFilteredTasks] = useState<Task[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [projectFilter, setProjectFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    status: 'pending' as 'pending' | 'in-progress' | 'done',
    assignedTo: 'Demo User',
    projectId: ''
  });
  const [loading, setLoading] = useState(false);
  const [runningTaskId, setRunningTaskId] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const clockRef = useRef<NodeJS.Timeout | null>(null);

  // Mock projects data
  const mockProjects: Project[] = [
    { _id: '1', name: 'E-commerce Website' },
    { _id: '2', name: 'Mobile App Design' },
    { _id: '3', name: 'Brand Identity Package' },
    { _id: '4', name: 'Website Redesign' },
    { _id: '5', name: 'Marketing Campaign' },
    { _id: '6', name: 'API Development' }
  ];

  // Mock tasks data with enhanced time tracking
  const mockTasks: Task[] = [
    {
      _id: '1',
      name: 'Homepage Design',
      status: 'done',
      assignedTo: 'Demo User',
      timeSpent: 480, // 8 hours total
      timeSessions: [
        { startTime: '2024-03-15T09:00:00Z', endTime: '2024-03-15T12:00:00Z', duration: 180 },
        { startTime: '2024-03-15T13:00:00Z', endTime: '2024-03-15T17:00:00Z', duration: 240 },
        { startTime: '2024-03-15T18:00:00Z', endTime: '2024-03-15T19:00:00Z', duration: 60 }
      ],
      currentSessionStart: null,
      projectId: '1',
      userId: 'demo-user',
      createdAt: '2024-03-15T09:00:00Z',
      updatedAt: '2024-03-15T19:00:00Z'
    },
    {
      _id: '2',
      name: 'User Authentication',
      status: 'in-progress',
      assignedTo: 'Demo User',
      timeSpent: 240, // 4 hours total
      timeSessions: [
        { startTime: '2024-03-16T10:00:00Z', endTime: '2024-03-16T12:00:00Z', duration: 120 },
        { startTime: '2024-03-16T14:00:00Z', endTime: '2024-03-16T16:00:00Z', duration: 120 }
      ],
      currentSessionStart: null,
      projectId: '1',
      userId: 'demo-user',
      createdAt: '2024-03-16T10:00:00Z',
      updatedAt: '2024-03-16T16:00:00Z'
    },
    {
      _id: '3',
      name: 'Database Setup',
      status: 'done',
      assignedTo: 'Demo User',
      timeSpent: 180, // 3 hours total
      timeSessions: [
        { startTime: '2024-03-14T14:00:00Z', endTime: '2024-03-14T17:00:00Z', duration: 180 }
      ],
      currentSessionStart: null,
      projectId: '1',
      userId: 'demo-user',
      createdAt: '2024-03-14T14:00:00Z',
      updatedAt: '2024-03-14T17:00:00Z'
    },
    {
      _id: '4',
      name: 'API Integration',
      status: 'pending',
      assignedTo: 'Demo User',
      timeSpent: 0,
      timeSessions: [],
      currentSessionStart: null,
      projectId: '1',
      userId: 'demo-user',
      createdAt: '2024-03-16T16:00:00Z',
      updatedAt: '2024-03-16T16:00:00Z'
    },
    {
      _id: '5',
      name: 'UI/UX Wireframes',
      status: 'in-progress',
      assignedTo: 'Demo User',
      timeSpent: 360, // 6 hours total
      timeSessions: [
        { startTime: '2024-03-15T11:00:00Z', endTime: '2024-03-15T15:00:00Z', duration: 240 },
        { startTime: '2024-03-16T10:00:00Z', endTime: '2024-03-16T12:00:00Z', duration: 120 }
      ],
      currentSessionStart: null,
      projectId: '2',
      userId: 'demo-user',
      createdAt: '2024-03-15T11:00:00Z',
      updatedAt: '2024-03-16T12:00:00Z'
    },
    {
      _id: '6',
      name: 'Logo Design',
      status: 'done',
      assignedTo: 'Demo User',
      timeSpent: 300, // 5 hours total
      timeSessions: [
        { startTime: '2024-03-10T09:00:00Z', endTime: '2024-03-10T14:00:00Z', duration: 300 }
      ],
      currentSessionStart: null,
      projectId: '3',
      userId: 'demo-user',
      createdAt: '2024-03-10T09:00:00Z',
      updatedAt: '2024-03-10T14:00:00Z'
    },
    {
      _id: '7',
      name: 'Content Strategy',
      status: 'pending',
      assignedTo: 'Demo User',
      timeSpent: 0,
      timeSessions: [],
      currentSessionStart: null,
      projectId: '4',
      userId: 'demo-user',
      createdAt: '2024-03-16T18:00:00Z',
      updatedAt: '2024-03-16T18:00:00Z'
    },
    {
      _id: '8',
      name: 'Testing & QA',
      status: 'in-progress',
      assignedTo: 'Demo User',
      timeSpent: 120, // 2 hours total
      timeSessions: [
        { startTime: '2024-03-16T15:00:00Z', endTime: '2024-03-16T17:00:00Z', duration: 120 }
      ],
      currentSessionStart: null,
      projectId: '1',
      userId: 'demo-user',
      createdAt: '2024-03-16T15:00:00Z',
      updatedAt: '2024-03-16T17:00:00Z'
    }
  ];

  useEffect(() => {
    // Load mock data
    setProjects(mockProjects);
    setTasks(mockTasks);
    setFilteredTasks(mockTasks);
  }, []);

  useEffect(() => {
    // Update current time every second for live timer display
    clockRef.current = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => {
      if (clockRef.current) {
        clearInterval(clockRef.current);
      }
    };
  }, []);

  useEffect(() => {
    // Filter tasks based on search term, status, and project
    let filtered = tasks.filter(task => {
      const matchesSearch = task.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
      const matchesProject = projectFilter === 'all' || task.projectId === projectFilter;
      
      return matchesSearch && matchesStatus && matchesProject;
    });
    
    setFilteredTasks(filtered);
  }, [searchTerm, statusFilter, projectFilter, tasks]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (editingTask) {
        // Update existing task
        const updatedTask = {
          ...editingTask,
          ...formData,
          updatedAt: new Date().toISOString()
        };
        setTasks(tasks.map(task => 
          task._id === editingTask._id ? updatedTask : task
        ));
      } else {
        // Add new task
        const newTask: Task = {
          _id: Date.now().toString(),
          ...formData,
          timeSpent: 0,
          timeSessions: [],
          currentSessionStart: null,
          userId: 'demo-user',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        setTasks([newTask, ...tasks]);
      }

      // Reset form and close modal
      setFormData({
        name: '',
        status: 'pending',
        assignedTo: 'Demo User',
        projectId: ''
      });
      setEditingTask(null);
      setIsModalOpen(false);
    } catch (error) {
      console.error('Error saving task:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setFormData({
      name: task.name,
      status: task.status,
      assignedTo: task.assignedTo,
      projectId: task.projectId
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (taskId: string) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      // Stop timer if this task is running
      if (runningTaskId === taskId) {
        handleStopTimer(taskId);
      }
      setTasks(tasks.filter(task => task._id !== taskId));
    }
  };

  const handleStartTimer = (taskId: string) => {
    // Stop any currently running timer
    if (runningTaskId && runningTaskId !== taskId) {
      handleStopTimer(runningTaskId);
    }
    
    const startTime = new Date().toISOString();
    setRunningTaskId(taskId);
    
    setTasks(tasks.map(task => 
      task._id === taskId 
        ? { 
            ...task, 
            status: 'in-progress',
            currentSessionStart: startTime,
            isTimerRunning: true,
            updatedAt: new Date().toISOString()
          }
        : { ...task, isTimerRunning: false }
    ));
  };

  const handleStopTimer = (taskId: string) => {
    const endTime = new Date().toISOString();
    
    setTasks(tasks.map(task => {
      if (task._id === taskId && task.currentSessionStart) {
        // Calculate session duration in minutes
        const sessionDuration = Math.round(
          (new Date(endTime).getTime() - new Date(task.currentSessionStart).getTime()) / (1000 * 60)
        );
        
        // Create new session record
        const newSession: TimeSession = {
          startTime: task.currentSessionStart,
          endTime: endTime,
          duration: sessionDuration
        };
        
        return {
          ...task,
          timeSpent: task.timeSpent + sessionDuration,
          timeSessions: [...task.timeSessions, newSession],
          currentSessionStart: null,
          isTimerRunning: false,
          updatedAt: endTime
        };
      }
      return task;
    }));
    
    setRunningTaskId(null);
  };

  const handleStatusChange = (taskId: string, newStatus: 'pending' | 'in-progress' | 'done') => {
    // If changing to done and timer is running, stop timer first
    if (newStatus === 'done' && runningTaskId === taskId) {
      handleStopTimer(taskId);
    }
    
    setTasks(tasks.map(task => 
      task._id === taskId 
        ? { 
            ...task, 
            status: newStatus,
            updatedAt: new Date().toISOString()
          }
        : task
    ));
  };

  const resetForm = () => {
    setFormData({
      name: '',
      status: 'pending',
      assignedTo: 'Demo User',
      projectId: ''
    });
    setEditingTask(null);
    setIsModalOpen(false);
  };

  const getProjectName = (projectId: string) => {
    const project = projects.find(p => p._id === projectId);
    return project ? project.name : 'Unknown Project';
  };

  const getProjectTotalTime = (projectId: string) => {
    const projectTasks = tasks.filter(task => task.projectId === projectId);
    const totalMinutes = projectTasks.reduce((sum, task) => {
      let taskTime = task.timeSpent;
      // Add current session time if timer is running
      if (task.isTimerRunning && task.currentSessionStart) {
        const currentSessionTime = Math.round(
          (currentTime.getTime() - new Date(task.currentSessionStart).getTime()) / (1000 * 60)
        );
        taskTime += currentSessionTime;
      }
      return sum + taskTime;
    }, 0);
    return formatTime(totalMinutes);
  };

  const getCurrentSessionTime = (task: Task) => {
    if (!task.currentSessionStart) return 0;
    return Math.round(
      (currentTime.getTime() - new Date(task.currentSessionStart).getTime()) / (1000 * 60)
    );
  };

  const getTotalTaskTime = (task: Task) => {
    let totalTime = task.timeSpent;
    if (task.isTimerRunning && task.currentSessionStart) {
      totalTime += getCurrentSessionTime(task);
    }
    return totalTime;
  };

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-gray-100 text-gray-800';
      case 'in-progress':
        return 'bg-yellow-100 text-yellow-800';
      case 'done':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const TaskCard = ({ task }: { task: Task }) => {
    const totalTime = getTotalTaskTime(task);
    const currentSession = getCurrentSessionTime(task);
    
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow">
        <div className="flex items-start justify-between mb-3">
          <h4 className="font-medium text-gray-900 text-sm">{task.name}</h4>
          <div className="flex items-center gap-1">
            <button
              onClick={() => handleEdit(task)}
              className="p-1 text-gray-400 hover:text-blue-600 rounded"
            >
              <Edit className="h-3 w-3" />
            </button>
            <button
              onClick={() => handleDelete(task._id)}
              className="p-1 text-gray-400 hover:text-red-600 rounded"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        </div>
        
        <div className="space-y-2 mb-3">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <User className="h-3 w-3" />
            {task.assignedTo}
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Clock className="h-3 w-3" />
            <span className="font-medium">{formatTime(totalTime)}</span>
            {task.isTimerRunning && (
              <span className="text-green-600 font-medium">
                (+{formatTime(currentSession)} running)
              </span>
            )}
          </div>
          <div className="text-xs text-gray-500">
            {getProjectName(task.projectId)}
          </div>
          {task.timeSessions.length > 0 && (
            <div className="text-xs text-gray-400">
              {task.timeSessions.length} session{task.timeSessions.length !== 1 ? 's' : ''}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
            {task.status.charAt(0).toUpperCase() + task.status.slice(1).replace('-', ' ')}
          </span>
          
          <div className="flex items-center gap-1">
            {task.isTimerRunning ? (
              <button
                onClick={() => handleStopTimer(task._id)}
                className="p-1 text-red-600 hover:bg-red-50 rounded flex items-center gap-1"
                title="Stop Timer"
              >
                <Square className="h-3 w-3" />
                <span className="text-xs">Stop</span>
              </button>
            ) : (
              <button
                onClick={() => handleStartTimer(task._id)}
                className="p-1 text-green-600 hover:bg-green-50 rounded flex items-center gap-1"
                title="Start Timer"
                disabled={task.status === 'done'}
              >
                <Play className="h-3 w-3" />
                <span className="text-xs">Start</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  const KanbanView = () => {
    const columns = [
      { id: 'pending', title: 'Pending', tasks: filteredTasks.filter(t => t.status === 'pending') },
      { id: 'in-progress', title: 'In Progress', tasks: filteredTasks.filter(t => t.status === 'in-progress') },
      { id: 'done', title: 'Done', tasks: filteredTasks.filter(t => t.status === 'done') }
    ];

    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {columns.map(column => (
          <div key={column.id} className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">{column.title}</h3>
              <span className="bg-gray-200 text-gray-700 text-xs px-2 py-1 rounded-full">
                {column.tasks.length}
              </span>
            </div>
            <div className="space-y-3">
              {column.tasks.map(task => (
                <div key={task._id}>
                  <TaskCard task={task} />
                  {task.status !== 'done' && (
                    <div className="mt-2 flex gap-1">
                      {task.status !== 'pending' && (
                        <button
                          onClick={() => handleStatusChange(task._id, 'pending')}
                          className="text-xs px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded"
                        >
                          ← Pending
                        </button>
                      )}
                      {task.status !== 'in-progress' && (
                        <button
                          onClick={() => handleStatusChange(task._id, 'in-progress')}
                          className="text-xs px-2 py-1 bg-yellow-100 hover:bg-yellow-200 rounded"
                        >
                          In Progress
                        </button>
                      )}
                      {task.status !== 'done' && (
                        <button
                          onClick={() => handleStatusChange(task._id, 'done')}
                          className="text-xs px-2 py-1 bg-green-100 hover:bg-green-200 rounded"
                        >
                          Done →
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const ListView = () => (
    <div className="space-y-3">
      {filteredTasks.map(task => {
        const totalTime = getTotalTaskTime(task);
        const currentSession = getCurrentSessionTime(task);
        
        return (
          <div key={task._id} className="card">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 flex-1">
                <div className="flex items-center gap-2">
                  {task.isTimerRunning ? (
                    <button
                      onClick={() => handleStopTimer(task._id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg flex items-center gap-1"
                      title="Stop Timer"
                    >
                      <Square className="h-4 w-4" />
                      <span className="text-sm">Stop</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => handleStartTimer(task._id)}
                      className="p-2 text-green-600 hover:bg-green-50 rounded-lg flex items-center gap-1"
                      title="Start Timer"
                      disabled={task.status === 'done'}
                    >
                      <Play className="h-4 w-4" />
                      <span className="text-sm">Start</span>
                    </button>
                  )}
                </div>
                
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900">{task.name}</h4>
                  <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                    <span>{getProjectName(task.projectId)}</span>
                    <span>{task.assignedTo}</span>
                    <span className="font-medium">{formatTime(totalTime)}</span>
                    {task.isTimerRunning && (
                      <span className="text-green-600 font-medium">
                        (+{formatTime(currentSession)} running)
                      </span>
                    )}
                    <span>{task.timeSessions.length} session{task.timeSessions.length !== 1 ? 's' : ''}</span>
                  </div>
                </div>
                
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(task.status)}`}>
                  {task.status.charAt(0).toUpperCase() + task.status.slice(1).replace('-', ' ')}
                </span>
              </div>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleEdit(task)}
                  className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                >
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleDelete(task._id)}
                  className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tasks</h1>
          <p className="text-gray-600">Manage your tasks and track time spent with precision.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('kanban')}
              className={`p-2 rounded-md transition-colors ${
                viewMode === 'kanban' ? 'bg-white shadow-sm' : 'text-gray-600'
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-md transition-colors ${
                viewMode === 'list' ? 'bg-white shadow-sm' : 'text-gray-600'
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="btn btn-primary"
          >
            <Plus className="h-4 w-4" />
            New Task
          </button>
        </div>
      </div>

      {/* Project Time Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {projects.map(project => {
          const projectTasks = tasks.filter(task => task.projectId === project._id);
          if (projectTasks.length === 0) return null;
          
          return (
            <div key={project._id} className="bg-blue-50 rounded-lg p-4 border border-blue-200">
              <div className="flex items-center gap-2 mb-2">
                <Timer className="h-4 w-4 text-blue-600" />
                <h3 className="font-medium text-blue-900">{project.name}</h3>
              </div>
              <div className="text-sm text-blue-700">
                <div>Total Time: <span className="font-semibold">{getProjectTotalTime(project._id)}</span></div>
                <div>Tasks: {projectTasks.length} ({projectTasks.filter(t => t.status === 'done').length} completed)</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input pl-10 w-full"
          />
        </div>
        
        <div className="flex gap-4">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input min-w-[140px]"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="done">Done</option>
          </select>
          
          <select
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            className="input min-w-[160px]"
          >
            <option value="all">All Projects</option>
            {projects.map(project => (
              <option key={project._id} value={project._id}>
                {project.name}
              </option>
            ))}
          </select>
        </div>
        
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-gray-400" />
          <span className="text-sm text-gray-600">
            {filteredTasks.length} of {tasks.length} tasks
          </span>
        </div>
      </div>

      {/* Running Timer Alert */}
      {runningTaskId && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <Clock className="h-4 w-4 text-green-600" />
            </div>
            <div className="flex-1">
              <span className="text-green-800 font-medium">
                Timer running for: {tasks.find(t => t._id === runningTaskId)?.name}
              </span>
              <div className="text-sm text-green-700 mt-1">
                Current session: {formatTime(getCurrentSessionTime(tasks.find(t => t._id === runningTaskId)!))}
              </div>
            </div>
            <button
              onClick={() => handleStopTimer(runningTaskId)}
              className="btn btn-sm bg-green-600 text-white hover:bg-green-700"
            >
              <Square className="h-3 w-3 mr-1" />
              Stop Timer
            </button>
          </div>
        </div>
      )}

      {/* Tasks View */}
      {viewMode === 'kanban' ? <KanbanView /> : <ListView />}

      {/* Empty State */}
      {filteredTasks.length === 0 && (
        <div className="text-center py-12">
          <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {searchTerm || statusFilter !== 'all' || projectFilter !== 'all' 
              ? 'No tasks found' 
              : 'No tasks yet'
            }
          </h3>
          <p className="text-gray-600 mb-6">
            {searchTerm || statusFilter !== 'all' || projectFilter !== 'all'
              ? 'Try adjusting your search terms or filters.'
              : 'Get started by creating your first task.'
            }
          </p>
          {!searchTerm && statusFilter === 'all' && projectFilter === 'all' && (
            <button
              onClick={() => setIsModalOpen(true)}
              className="btn btn-primary"
            >
              <Plus className="h-4 w-4" />
              Create Your First Task
            </button>
          )}
        </div>
      )}

      {/* Add/Edit Task Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">
                {editingTask ? 'Edit Task' : 'Create New Task'}
              </h2>
              <button
                onClick={resetForm}
                className="p-2 text-gray-400 hover:text-gray-600 rounded-lg"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                  Task Name *
                </label>
                <input
                  type="text"
                  id="name"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="input w-full"
                  placeholder="Enter task name"
                />
              </div>

              <div>
                <label htmlFor="projectId" className="block text-sm font-medium text-gray-700 mb-1">
                  Project *
                </label>
                <select
                  id="projectId"
                  required
                  value={formData.projectId}
                  onChange={(e) => setFormData({ ...formData, projectId: e.target.value })}
                  className="input w-full"
                >
                  <option value="">Select a project</option>
                  {projects.map(project => (
                    <option key={project._id} value={project._id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
                  Status *
                </label>
                <select
                  id="status"
                  required
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as 'pending' | 'in-progress' | 'done' })}
                  className="input w-full"
                >
                  <option value="pending">Pending</option>
                  <option value="in-progress">In Progress</option>
                  <option value="done">Done</option>
                </select>
              </div>

              <div>
                <label htmlFor="assignedTo" className="block text-sm font-medium text-gray-700 mb-1">
                  Assigned To *
                </label>
                <input
                  type="text"
                  id="assignedTo"
                  required
                  value={formData.assignedTo}
                  onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
                  className="input w-full"
                  placeholder="Enter assignee name"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={resetForm}
                  className="btn btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn btn-primary flex-1"
                >
                  {loading ? 'Saving...' : (editingTask ? 'Update Task' : 'Create Task')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tasks;
