import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  const isActive = (path) => location.pathname === path ? 'active' : '';

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Logo */}
        <Link to="/" className="navbar-brand" onClick={() => setMenuOpen(false)}>
          <span className="brand-icon">🚂</span>
          <span className="brand-text">TrainBook</span>
        </Link>

        {/* Hamburger */}
        <button
          className={`hamburger ${menuOpen ? 'open' : ''}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <span></span><span></span><span></span>
        </button>

        {/* Nav Links */}
        <div className={`navbar-menu ${menuOpen ? 'open' : ''}`}>
          <Link to="/" className={`nav-link ${isActive('/')}`} onClick={() => setMenuOpen(false)}>
            🏠 Home
          </Link>
          <Link to="/trains/search" className={`nav-link ${isActive('/trains/search')}`} onClick={() => setMenuOpen(false)}>
            🔍 Search Trains
          </Link>
          <Link to="/pnr-status" className={`nav-link ${isActive('/pnr-status')}`} onClick={() => setMenuOpen(false)}>
            📋 PNR Status
          </Link>

          {isAuthenticated() && (
            <Link to="/booking-history" className={`nav-link ${isActive('/booking-history')}`} onClick={() => setMenuOpen(false)}>
              🎫 My Bookings
            </Link>
          )}

          {isAdmin() && (
            <Link to="/admin" className={`nav-link admin-link ${isActive('/admin')}`} onClick={() => setMenuOpen(false)}>
              ⚙️ Admin
            </Link>
          )}

          <div className="navbar-auth">
            {isAuthenticated() ? (
              <div className="user-menu">
                <div className="user-avatar">
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                <div className="user-dropdown">
                  <div className="user-info">
                    <span className="user-name">{user?.name}</span>
                    <span className="user-email">{user?.email}</span>
                    <span className={`user-role ${user?.role?.toLowerCase()}`}>{user?.role}</span>
                  </div>
                  <div className="dropdown-divider"></div>
                  <Link to="/booking-history" className="dropdown-item" onClick={() => setMenuOpen(false)}>
                    🎫 My Bookings
                  </Link>
                  <button className="dropdown-item logout-btn" onClick={handleLogout}>
                    🚪 Logout
                  </button>
                </div>
              </div>
            ) : (
              <div className="auth-buttons">
                <Link to="/login" className="btn btn-outline-white" onClick={() => setMenuOpen(false)}>
                  Login
                </Link>
                <Link to="/register" className="btn btn-white" onClick={() => setMenuOpen(false)}>
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
