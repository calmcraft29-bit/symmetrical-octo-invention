# Freelancer Project Management SaaS

A comprehensive project management system designed specifically for freelancers to manage clients, projects, tasks, and time tracking with precision.

## 🚀 Features

### Core Functionality
- **Dashboard**: Overview with statistics, charts, and recent activities
- **Client Management**: Full CRUD operations for client information
- **Project Management**: Track projects with status, dates, and client associations
- **Task Management**: Advanced task tracking with Kanban board and list views
- **Time Tracking**: Precise start/stop timer with session history and accumulated time

### Advanced Features
- **Real-time Timer**: Live timer updates with session tracking
- **Project Time Aggregation**: Total time calculation across all project tasks
- **Session History**: Complete history of all work sessions with start/end times
- **Responsive Design**: Professional UI that works on all devices
- **Search & Filtering**: Advanced filtering by status, project, and search terms

## 🛠️ Tech Stack

### Frontend
- **React 19.1.1** with TypeScript
- **React Router** for navigation
- **Recharts** for analytics visualization
- **Lucide React** for icons
- **Custom CSS** with professional styling

### Backend
- **Node.js** with Express.js
- **MongoDB Atlas** with Mongoose ODM
- **JWT Authentication** with bcrypt
- **Stripe Integration** for subscriptions
- **PDF Generation** with pdf-lib

## 📦 Project Structure

```
freelancer-saas/
├── frontend/                 # React frontend application
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/          # Main application pages
│   │   ├── styles/         # CSS styling
│   │   └── App.tsx         # Main application component
│   └── package.json
├── backend/                 # Node.js backend API
│   ├── models/             # MongoDB data models
│   ├── routes/             # API route handlers
│   ├── middleware/         # Authentication & validation
│   └── server.js           # Express server setup
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB Atlas account
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/calmcraft29-bit/symmetrical-octo-invention.git
   cd symmetrical-octo-invention
   ```

2. **Install Backend Dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Install Frontend Dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Environment Setup**
   
   Create `.env` file in the backend directory:
   ```env
   PORT=5000
   MONGODB_URI=your_mongodb_atlas_connection_string
   JWT_SECRET=your_jwt_secret_key
   STRIPE_SECRET_KEY=your_stripe_secret_key
   ```

5. **Start the Application**
   
   Backend (Terminal 1):
   ```bash
   cd backend
   npm start
   ```
   
   Frontend (Terminal 2):
   ```bash
   cd frontend
   npm start
   ```

6. **Access the Application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## 📊 Demo Data

The application comes with comprehensive demo data including:
- **5 Demo Clients**: Tech Corp Solutions, StartupXYZ, Creative Agency Pro, etc.
- **6 Demo Projects**: E-commerce Website, Mobile App Design, Brand Identity Package, etc.
- **8 Demo Tasks**: With various time tracking states and session histories

## ⏱️ Timer System

### Enhanced Time Tracking Features
- **Precise Start/Stop**: Records exact timestamps for accurate time calculation
- **Session Management**: Each work session is tracked separately
- **Accumulated Time**: Total time across all sessions per task and project
- **Real-time Updates**: Live timer display with second-by-second updates
- **Single Active Timer**: Only one task can have a running timer at a time

### Timer Workflow
1. **Start Timer**: Records start timestamp, changes status to "In Progress"
2. **Stop Timer**: Records end timestamp, calculates duration (End - Start)
3. **Session Storage**: Saves session to task's time history
4. **Time Aggregation**: Updates total accumulated time

## 🎨 UI/UX Features

- **Professional Design**: Clean, modern interface with consistent styling
- **Responsive Layout**: Works seamlessly on desktop, tablet, and mobile
- **Interactive Charts**: Revenue and project status visualizations
- **Status Management**: Color-coded status indicators throughout
- **Search & Filter**: Advanced filtering capabilities across all modules

## 🔐 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt for secure password storage
- **Protected Routes**: Route-level authentication protection
- **Input Validation**: Comprehensive data validation

## 📈 Analytics & Reporting

- **Dashboard Statistics**: Client count, active projects, total tasks, logged hours, revenue
- **Monthly Revenue Chart**: Visual representation of income trends
- **Project Status Distribution**: Pie chart showing project status breakdown
- **Time Tracking Reports**: Detailed time logs per project and task

## 🚀 Deployment

The application is configured for easy deployment with:
- Environment variable configuration
- Production build scripts
- MongoDB Atlas cloud database
- Scalable architecture

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

**CalmCraft**
- Email: calmcraft29@gmail.com
- GitHub: [@calmcraft29-bit](https://github.com/calmcraft29-bit)

## 🙏 Acknowledgments

- React team for the amazing framework
- MongoDB for the flexible database solution
- All the open-source contributors who made this project possible

---

**Built with ❤️ for freelancers who want to manage their projects efficiently**
