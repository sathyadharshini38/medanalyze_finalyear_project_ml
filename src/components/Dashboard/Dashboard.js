// src/components/Dashboard/Dashboard.js
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { patientsAPI, predictionsAPI, handleApiError } from '../../utils/api';
import { toast } from 'react-toastify';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalPatients: 0,
    totalPredictions: 0,
    recentPatients: [],
    recentPredictions: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [patientsResponse, predictionsResponse] = await Promise.all([
        patientsAPI.getAll(1, 5),
        predictionsAPI.getAll('', 1, 5)
      ]);

      setStats({
        totalPatients: patientsResponse.data.total || 0,
        totalPredictions: predictionsResponse.data.pagination?.total || 0,
        recentPatients: patientsResponse.data.patients || [],
        recentPredictions: predictionsResponse.data.predictions || []
      });
    } catch (error) {
      toast.error(handleApiError(error));
    } finally {
      setLoading(false);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div className="welcome-section">
          <h1>{getGreeting()},  {user?.firstName}!</h1>
          <p>Here's what's happening with your patients today.</p>
        </div>
        <div className="quick-actions">
          <Link to="/patients/new" className="action-btn primary">
            + Add Patient
          </Link>
          <Link to="/predictions/new" className="action-btn secondary">
             New Prediction
          </Link>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon"></div>
          <div className="stat-content">
            <h3>{stats.totalPatients}</h3>
            <p>Total Patients</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon"></div>
          <div className="stat-content">
            <h3>{stats.totalPredictions}</h3>
            <p>Predictions Made</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon"></div>
          <div className="stat-content">
            <h3>95%</h3>
            <p>Model Accuracy</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon"></div>
          <div className="stat-content">
            <h3>24/7</h3>
            <p>System Uptime</p>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="content-section">
          <div className="section-header">
            <h2>Recent Patients</h2>
            <Link to="/patients" className="view-all-link">View All</Link>
          </div>
          <div className="patients-list">
            {stats.recentPatients.length > 0 ? (
              stats.recentPatients.map((patient) => (
                <div key={patient._id} className="patient-card">
                  <div className="patient-info">
                    <h4>{patient.firstName} {patient.lastName}</h4>
                    <p>ID: {patient.patientId}</p>
                    <p>Gender: {patient.gender}</p>
                    <p>Added: {new Date(patient.createdAt).toLocaleDateString()}</p>
                  </div>
                  <Link 
                    to={`/patients/${patient._id}`} 
                    className="view-patient-btn"
                  >
                    View Details
                  </Link>
                </div>
              ))
            ) : (
              <div className="empty-state">
                <p>No patients found. <Link to="/patients/new">Add your first patient</Link></p>
              </div>
            )}
          </div>
        </div>

        <div className="content-section">
          <div className="section-header">
            <h2>Recent Predictions</h2>
            <Link to="/predictions" className="view-all-link">View All</Link>
          </div>
          <div className="predictions-list">
            {stats.recentPredictions.length > 0 ? (
              stats.recentPredictions.map((prediction) => (
                <div key={prediction._id} className="prediction-card">
                  <div className="prediction-info">
                    <h4>{prediction.patientId?.firstName} {prediction.patientId?.lastName}</h4>
                    <p>Model: {prediction.modelUsed}</p>
                    <p>Confidence: {(prediction.mlResult?.confidence ? (prediction.mlResult.confidence * 100).toFixed(1) : 0)}%</p>
                    <p>Date: {new Date(prediction.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className={`prediction-result ${prediction.mlresult?.toLowerCase()}`}>
                    {prediction.mlResult?.riskLevel || 'Pending'}
                  </div>
                </div>
              ))
            ) : (
              <div className="empty-state">
                <p>No predictions yet. <Link to="/predictions/new">Make your first prediction</Link></p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;