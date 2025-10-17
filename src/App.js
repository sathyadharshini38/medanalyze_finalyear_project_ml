// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Home from './components/Home/Home';
import Dashboard from './components/Dashboard/Dashboard';
import PatientList from './components/Patients/PatientList';
import PatientForm from './components/Patients/PatientForm';
import PatientDetails from './components/Patients/PatientDetails';
import PredictionForm from './components/Predictions/PredictionForm';
import PredictionHistory from './components/Predictions/PredictionHistory';
import Navbar from './components/Layout/Navbar';
import ProtectedRoute from './components/Auth/ProtectedRoute';
import PredictionVisualization from './components/Predictions/PredictionVisualization';
import { AuthProvider } from './context/AuthContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Navbar />
          <div className="main-content">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } />
              <Route path="/patients" element={
                <ProtectedRoute>
                  <PatientList />
                </ProtectedRoute>
              } />
              <Route path="/patients/new" element={
                <ProtectedRoute>
                  <PatientForm />
                </ProtectedRoute>
              } />
              <Route path="/patients/:id" element={
                <ProtectedRoute>
                  <PatientDetails />
                </ProtectedRoute>
              } />
              <Route path="/patients/:id/edit" element={
                <ProtectedRoute>
                  <PatientForm />
                </ProtectedRoute>
              } />
              <Route path="/predictions" element={
                <ProtectedRoute>
                  <PredictionHistory />
                </ProtectedRoute>
              } />
              <Route path="/predictions/new" element={
                <ProtectedRoute>
                  <PredictionForm />
                </ProtectedRoute>
              } />
              <Route path="/predictions/:id/visualization" element={
                <ProtectedRoute>
                  <PredictionVisualization />
                </ProtectedRoute>
                } />

              {/* ✅ Wildcard route to catch undefined paths */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>

          <ToastContainer
            position="top-right"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
          />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
