// src/components/Home/Home.js
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Home.css';

const Home = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="home">
      <div className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">MEDANALYZE</h1>
          <h2 className="hero-subtitle">Advanced Medical Analysis Platform</h2>
          <p className="hero-description">
            Empowering healthcare professionals with AI-powered medical predictions 
            and patient analysis tools. Join our platform to revolutionize patient care.
          </p>
          
          <div className="hero-features">
            <div className="feature">
              <div className="feature-icon"></div>
              <h3>AI Predictions</h3>
              <p>Advanced machine learning models for medical diagnosis</p>
            </div>
            <div className="feature">
              <div className="feature-icon"></div>
              <h3>Patient Management</h3>
              <p>Comprehensive patient records and history tracking</p>
            </div>
            <div className="feature">
              <div className="feature-icon"></div>
              <h3>Analytics Dashboard</h3>
              <p>Real-time insights and performance metrics</p>
            </div>
          </div>
        </div>
      </div>

      <div className="info-section">
        <div className="info-content">
          <h3>Why Choose MedAnalyze?</h3>
          <div className="benefits">
            <div className="benefit">
              <h4> High Accuracy</h4>
              <p>95% model accuracy with continuous learning</p>
            </div>
            <div className="benefit">
              <h4> Fast Results</h4>
              <p>Instant analysis and predictions</p>
            </div>
            <div className="benefit">
              <h4> Secure & Compliant</h4>
              <p>HIPAA compliant with end-to-end encryption</p>
            </div>
            <div className="benefit">
              <h4>User-Friendly</h4>
              <p>Intuitive interface designed for healthcare professionals</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;