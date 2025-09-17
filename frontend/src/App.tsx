import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Clients from './pages/Clients';
import Projects from './pages/Projects';
import Tasks from './pages/Tasks';
import Login from './pages/Login';
import Register from './pages/Register';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            {/* Redirect root to dashboard directly */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            
            {/* Dashboard route without authentication */}
            <Route path="/dashboard" element={
              <Layout>
                <Dashboard />
              </Layout>
            } />
            
            {/* Clients route */}
            <Route path="/clients" element={
              <Layout>
                <Clients />
              </Layout>
            } />
            
            {/* Projects route */}
            <Route path="/projects" element={
              <Layout>
                <Projects />
              </Layout>
            } />
            
            {/* Tasks route */}
            <Route path="/tasks" element={
              <Layout>
                <Tasks />
              </Layout>
            } />
            
            {/* Keep login/register routes for future use */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            {/* Redirect any other route to dashboard */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
          <Toaster position="top-right" />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
