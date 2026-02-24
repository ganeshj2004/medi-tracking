import api from './api';

export const getDashboardStats = async () => {
  const response = await api.get('/admin/dashboard');
  return response.data;
};

export const getAllUsers = async (roleId = null) => {
  const params = roleId ? { roleId } : {};
  const response = await api.get('/admin/users', { params });
  return response.data;
};

export const getUserById = async (id) => {
  const response = await api.get(`/admin/users/${id}`);
  return response.data;
};

export const createUser = async (userData) => {
  const response = await api.post('/admin/users', userData);
  return response.data;
};

export const activateUser = async (id) => {
  const response = await api.put(`/admin/users/${id}/activate`);
  return response.data;
};

export const deactivateUser = async (id) => {
  const response = await api.put(`/admin/users/${id}/deactivate`);
  return response.data;
};

export const getRoles = async () => {
  const response = await api.get('/admin/roles');
  return response.data;
};
