import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import PrivateRoute from '../utils/PrivateRoute';
import Layout from '../components/Layout';
import Login from '../pages/Login';
import AdminDashboard from '../pages/Admin/Dashboard';
import UserManagement from '../pages/Admin/UserManagement';
import ManufacturerDashboard from '../pages/Manufacturer/Dashboard';
import DistributorDashboard from '../pages/Distributor/Dashboard';
import PharmacyDashboard from '../pages/Pharmacy/Dashboard';
import Profile from '../pages/Profile';
import Home from '../pages/Home';
import { isAuthenticated, getCurrentUser } from '../services/authService';

const DashboardRedirect = () => {
  const user = getCurrentUser();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  switch (user.role) {
    case 'admin':
      return <Navigate to="/app/admin/dashboard" replace />;
    case 'manufacturer':
      return <Navigate to="/app/manufacturer/dashboard" replace />;
    case 'distributor':
      return <Navigate to="/app/distributor/dashboard" replace />;
    case 'pharmacy':
      return <Navigate to="/app/pharmacy/dashboard" replace />;
    default:
      return <Navigate to="/login" replace />;
  }
};

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public home before login.
          If already authenticated, immediately send user to their dashboard (no landing page). */}
      <Route
        path="/"
        element={isAuthenticated() ? <Navigate to="/app/dashboard" replace /> : <Home />}
      />

      <Route
        path="/login"
        element={
          isAuthenticated() ? <Navigate to="/app/dashboard" replace /> : <Login />
        }
      />

      {/* Authenticated app under /app */}
      <Route
        path="/app"
        element={
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        }
      >
        <Route index element={<DashboardRedirect />} />
        <Route path="dashboard" element={<DashboardRedirect />} />
        <Route
          path="admin/dashboard"
          element={
            <PrivateRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </PrivateRoute>
          }
        />
        <Route
          path="admin/users"
          element={
            <PrivateRoute allowedRoles={['admin']}>
              <UserManagement />
            </PrivateRoute>
          }
        />
        <Route
          path="manufacturer/dashboard"
          element={
            <PrivateRoute allowedRoles={['manufacturer']}>
              <ManufacturerDashboard />
            </PrivateRoute>
          }
        />
        <Route
          path="distributor/dashboard"
          element={
            <PrivateRoute allowedRoles={['distributor']}>
              <DistributorDashboard />
            </PrivateRoute>
          }
        />
        <Route
          path="pharmacy/dashboard"
          element={
            <PrivateRoute allowedRoles={['pharmacy']}>
              <PharmacyDashboard />
            </PrivateRoute>
          }
        />
        <Route path="profile" element={<Profile />} />
      </Route>

      {/* Fallback */}
      <Route
        path="*"
        element={
          <Navigate
            to={isAuthenticated() ? '/app/dashboard' : '/'}
            replace
          />
        }
      />
    </Routes>
  );
};

export default AppRoutes;
