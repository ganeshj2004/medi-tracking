import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Navbar as BootstrapNavbar, Nav, Button } from 'react-bootstrap';
import { logout, getCurrentUser } from '../services/authService';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = getCurrentUser();

  const handleLogout = () => {
    logout();
    window.location.href = '/';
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

  return (
    <BootstrapNavbar bg="primary" variant="dark" expand="lg">
      <BootstrapNavbar.Brand 
        style={{ cursor: 'pointer' }} 
        onClick={() => navigate(getDashboardPath())}
      >
        Medicine Tracking System
      </BootstrapNavbar.Brand>
      <BootstrapNavbar.Toggle aria-controls="basic-navbar-nav" />
      <BootstrapNavbar.Collapse id="basic-navbar-nav">
        <Nav className="me-auto">
          <Nav.Link
            active={location.pathname === getDashboardPath()}
            onClick={() => navigate(getDashboardPath())}
            style={{ cursor: 'pointer' }}
          >
            Dashboard
          </Nav.Link>
          {user?.role === 'admin' && (
            <Nav.Link
              active={location.pathname === '/admin/users'}
              onClick={() => navigate('/admin/users')}
              style={{ cursor: 'pointer' }}
            >
              User Management
            </Nav.Link>
          )}
        </Nav>
        <Nav className="ms-auto">
          <Nav.Item className="d-flex align-items-center me-3">
            <span className="text-white">Welcome, {user?.username} ({user?.role})</span>
          </Nav.Item>
          <Button variant="outline-light" onClick={handleLogout}>
            Logout
          </Button>
        </Nav>
      </BootstrapNavbar.Collapse>
    </BootstrapNavbar>
  );
};

export default Navbar;
