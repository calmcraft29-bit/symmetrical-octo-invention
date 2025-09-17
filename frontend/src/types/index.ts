export interface User {
  id: string;
  name: string;
  email: string;
  plan: 'free' | 'paid';
  hourlyRate: number;
  isClient?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Client {
  _id: string;
  name: string;
  email: string;
  notes: string;
  userId: string;
  clientUserId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  _id: string;
  name: string;
  description: string;
  status: 'active' | 'completed';
  startDate: string;
  endDate: string;
  clientId: Client | string;
  userId: string;
  totalHours: number;
  rate: number;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  _id: string;
  name: string;
  status: 'pending' | 'in-progress' | 'done';
  assignedTo: string;
  projectId: Project | string;
  timeSpent: number; // in minutes
  startTime?: string;
  endTime?: string;
  isTimerRunning: boolean;
  timerStartedAt?: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface InvoiceTask {
  taskId: string;
  name: string;
  hours: number;
  rate: number;
  total: number;
}

export interface Invoice {
  _id: string;
  invoiceNumber: string;
  clientId: Client | string;
  projectId: Project | string;
  userId: string;
  tasks: InvoiceTask[];
  totalHours: number;
  hourlyRate: number;
  totalAmount: number;
  status: 'unpaid' | 'paid';
  issueDate: string;
  dueDate: string;
  paidDate?: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalProjects: number;
  activeProjects: number;
  totalClients: number;
  totalTasks: number;
  completedTasks: number;
  totalHoursLogged: number;
  totalInvoices: number;
  paidInvoices: number;
  pendingInvoices: number;
  totalRevenue: number;
  pendingRevenue: number;
}

export interface RecentActivities {
  projects: Project[];
  tasks: Task[];
  invoices: Invoice[];
}

export interface ChartData {
  monthlyRevenue: Array<{
    _id: { year: number; month: number };
    totalRevenue: number;
    invoiceCount: number;
  }>;
  projectStatus: Array<{
    _id: string;
    count: number;
  }>;
  taskStatus: Array<{
    _id: string;
    count: number;
  }>;
}

export interface DashboardData {
  stats: DashboardStats;
  recentActivities: RecentActivities;
  chartData: ChartData;
}

export interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
  updateUser: (userData: Partial<User>) => void;
}

export interface ApiResponse<T> {
  message: string;
  data?: T;
  error?: string;
}

export interface PlanLimits {
  maxClients: number;
  maxProjects: number;
}

export interface SubscriptionStatus {
  plan: 'free' | 'paid';
  status: string;
  subscription?: {
    id: string;
    status: string;
    current_period_end: number;
    cancel_at_period_end: boolean;
  };
}
