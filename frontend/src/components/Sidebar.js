import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Nav, Button } from 'react-bootstrap';
import { logout, getCurrentUser } from '../services/authService';
import './Sidebar.css';

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = getCurrentUser();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const handleLogout = () => {
    logout();
    window.location.href = '/HOME';
  };

  const getDashboardPath = () => {
    switch (user?.role) {
      case 'admin':
        return '/app/admin/dashboard';
      case 'manufacturer':
        return '/app/manufacturer/dashboard';
      case 'distributor':
        return '/app/distributor/dashboard';
      case 'pharmacy':
        return '/app/pharmacy/dashboard';
      default:
        return '/app/dashboard';
    }
  };

  const getRoleDisplayName = () => {
    switch (user?.role) {
      case 'admin':
        return 'Administrator';
      case 'manufacturer':
        return 'Manufacturer';
      case 'distributor':
        return 'Distributor';
      case 'pharmacy':
        return 'Pharmacy';
      default:
        return 'User';
    }
  };

  const menuItems = [
    {
      path: getDashboardPath(),
      label: 'Dashboard',
      icon: '📊'
    },
    ...(user?.role === 'admin' ? [{
      path: '/app/admin/users',
      label: 'User Management',
      icon: '👥'
    }] : []),
    { path: '/app/profile', label: 'Profile', icon: '👤' }
  ];

  return (
    <div className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        <div className="sidebar-brand">
          {!isCollapsed && <span className="brand-icon">💊</span>}
          {!isCollapsed && <span className="brand-text">MediTrack</span>}
        </div>
        <Button
          variant="link"
          className="sidebar-toggle"
          onClick={() => setIsCollapsed(!isCollapsed)}
        >
          {isCollapsed ? '☰' : '✕'}
        </Button>
      </div>

      <div className="sidebar-user-info">
        {!isCollapsed && (
          <>
            <div className="user-avatar">{user?.username?.charAt(0).toUpperCase()}</div>
            <div className="user-details">
              <div className="user-name">{user?.username}</div>
              <div className="user-role">{getRoleDisplayName()}</div>
            </div>
          </>
        )}
      </div>

      <Nav className="sidebar-nav flex-column">
        {menuItems.map((item) => (
          <Nav.Item key={item.path}>
            <Nav.Link
              className={location.pathname === item.path ? 'active' : ''}
              onClick={() => navigate(item.path)}
            >
              <span className="nav-icon">{item.icon}</span>
              {!isCollapsed && <span className="nav-label">{item.label}</span>}
            </Nav.Link>
          </Nav.Item>
        ))}
      </Nav>

      <div className="sidebar-footer">
        <Button
          variant="outline-danger"
          className="logout-btn"
          onClick={handleLogout}
          block
        >
          {!isCollapsed && <span>🚪 Logout</span>}
          {isCollapsed && <span>🚪</span>}
        </Button>
      </div>
    </div>
  );
};

export default Sidebar;
