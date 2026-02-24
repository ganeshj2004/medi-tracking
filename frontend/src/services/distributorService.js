import api from './api';

export const createOrder = async (orderData) => {
  const response = await api.post('/distributor/orders', orderData);
  return response.data;
};

export const getOrders = async (type = 'all') => {
  const response = await api.get('/distributor/orders', { params: { type } });
  return response.data;
};

export const getTransfers = async (type = 'all') => {
  const response = await api.get('/distributor/transfers', { params: { type } });
  return response.data;
};

export const verifyQRCode = async (qrData) => {
  const response = await api.post('/distributor/transfers/verify-qr', { qrData });
  return response.data;
};

export const receiveTransfer = async (transferId, scannedData = null) => {
  const response = await api.put(`/distributor/transfers/${transferId}/receive`, scannedData != null ? { scannedData } : {});
  return response.data;
};

export const getStock = async () => {
  const response = await api.get('/distributor/stock');
  return response.data;
};

export const createTransfer = async (transferData) => {
  const response = await api.post('/distributor/transfers', transferData);
  return response.data;
};

export const getManufacturers = async () => {
  const response = await api.get('/distributor/manufacturers');
  return response.data;
};

export const getManufacturersWithStock = async (medicineId) => {
  const response = await api.get('/distributor/manufacturers/with-stock', { params: { medicineId } });
  return response.data;
};

export const getMedicines = async () => {
  const response = await api.get('/distributor/medicines');
  return response.data;
};

export const getPharmacies = async () => {
  const response = await api.get('/distributor/pharmacies');
  return response.data;
};

export const getPharmacyOrders = async () => {
  const response = await api.get('/distributor/pharmacy-orders');
  return response.data;
};

export const dispatchPharmacyOrder = async (orderId) => {
  const response = await api.put(`/distributor/pharmacy-orders/${orderId}/dispatch`);
  return response.data;
};

export const getHistory = async () => {
  const response = await api.get('/distributor/history');
  return response.data;
};
