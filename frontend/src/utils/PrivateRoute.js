import React from 'react';
import { Navigate } from 'react-router-dom';
import { isAuthenticated } from '../services/authService';

const getRoleDashboard = (role) => {
  switch (role) {
    case 'admin': return '/admin/dashboard';
    case 'manufacturer': return '/manufacturer/dashboard';
    case 'distributor': return '/distributor/dashboard';
    case 'pharmacy': return '/pharmacy/dashboard';
    default: return '/dashboard';
  }
};

const PrivateRoute = ({ children, allowedRoles = [] }) => {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  const user = JSON.parse(localStorage.getItem('user'));
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to={getRoleDashboard(user.role)} replace />;
  }

  return children;
};

export default PrivateRoute;
