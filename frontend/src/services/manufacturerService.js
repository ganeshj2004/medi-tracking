import api from './api';

export const registerMedicine = async (data) => {
  const response = await api.post('/manufacturer/medicines', data);
  return response.data;
};

export const getMedicines = async () => {
  const response = await api.get('/manufacturer/medicines');
  return response.data;
};

export const createBatch = async (data) => {
  const response = await api.post('/manufacturer/batches', data);
  return response.data;
};

export const getBatches = async () => {
  const response = await api.get('/manufacturer/batches');
  return response.data;
};

export const getOrders = async () => {
  const response = await api.get('/manufacturer/orders');
  return response.data;
};

export const dispatchOrder = async (orderId, batchId) => {
  const response = await api.put(`/manufacturer/orders/${orderId}/dispatch`, { batchId });
  return response.data;
};

export const getHistory = async () => {
  const response = await api.get('/manufacturer/history');
  return response.data;
};
