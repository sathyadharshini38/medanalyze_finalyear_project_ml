// src/components/Layout/Navbar.js
import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import Login from '../Auth/Login';
import Register from '../Auth/Register';
import './Navbar.css';
import logo from '../../assets/logo.png';



const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const { user, logout, isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  const isActive = (path) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const handleAuthSuccess = () => {
    setShowLogin(false);
    setShowRegister(false);
  };

  return (
    <>
      <nav className="navbar">
        <div className="nav-container">
          <Link to={isAuthenticated ? "/dashboard" : "/"} className="nav-logo">
  <img
    src={logo}
    alt="Medanalyze Logo"
    className="nav-logo-img"
    style={{ height: '40px', marginRight: '10px' }} // Adjust styling as needed
  />
  <span className="logo-text">MEDANALYZE</span>
</Link>


          {isAuthenticated && (
            <div className={`nav-menu ${isMenuOpen ? 'active' : ''}`}>
              <Link
                to="/dashboard"
                className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}
                onClick={() => setIsMenuOpen(false)}
              >
                <span className="nav-icon"></span>
                Dashboard
              </Link>

              <Link
                to="/patients"
                className={`nav-link ${isActive('/patients') ? 'active' : ''}`}
                onClick={() => setIsMenuOpen(false)}
              >
                <span className="nav-icon"></span>
                Patients
              </Link>

              <Link
                to="/predictions"
                className={`nav-link ${isActive('/predictions') ? 'active' : ''}`}
                onClick={() => setIsMenuOpen(false)}
              >
                <span className="nav-icon"></span>
                Predictions
              </Link>
            </div>
          )}

          <div className="nav-auth">
            {isAuthenticated ? (
              <>
                <div className="user-info">
                  <span className="user-name">
                     {user?.firstName} {user?.lastName}
                  </span>
                  
                </div>
                <button onClick={handleLogout} className="logout-btn">
                  Logout
                </button>
              </>
            ) : (
              <div className="auth-buttons">
                <button 
                  onClick={() => setShowLogin(true)} 
                  className="auth-btn login-btn"
                >
                  Login
                </button>
                <button 
                  onClick={() => setShowRegister(true)} 
                  className="auth-btn register-btn"
                >
                  Register
                </button>
              </div>
            )}
          </div>

          {isAuthenticated && (
            <div
              className={`nav-toggle ${isMenuOpen ? 'active' : ''}`}
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              <span className="bar"></span>
              <span className="bar"></span>
              <span className="bar"></span>
            </div>
          )}
        </div>
      </nav>

      {/* Login Modal */}
      {showLogin && (
        <div className="modal-overlay" onClick={() => setShowLogin(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <button 
              className="modal-close" 
              onClick={() => setShowLogin(false)}
            >
              ×
            </button>
            <Login onSuccess={handleAuthSuccess} isModal={true} />
          </div>
        </div>
      )}

      {/* Register Modal */}
      {showRegister && (
        <div className="modal-overlay" onClick={() => setShowRegister(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <button 
              className="modal-close" 
              onClick={() => setShowRegister(false)}
            >
              ×
            </button>
            <Register onSuccess={handleAuthSuccess} isModal={true} />
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;