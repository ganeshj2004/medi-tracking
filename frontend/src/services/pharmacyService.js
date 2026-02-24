import api from './api';

export const createOrder = async (orderData) => {
  const response = await api.post('/pharmacy/orders', orderData);
  return response.data;
};

export const getOrders = async (type = 'all') => {
  const response = await api.get('/pharmacy/orders', { params: { type } });
  return response.data;
};

export const getTransfers = async (type = 'all') => {
  const response = await api.get('/pharmacy/transfers', { params: { type } });
  return response.data;
};

export const verifyQRCode = async (qrData) => {
  const response = await api.post('/pharmacy/transfers/verify-qr', { qrData });
  return response.data;
};

export const receiveTransfer = async (transferId, scannedData = null) => {
  const response = await api.put(`/pharmacy/transfers/${transferId}/receive`, scannedData != null ? { scannedData } : {});
  return response.data;
};

export const getStock = async () => {
  const response = await api.get('/pharmacy/stock');
  return response.data;
};

export const createSale = async (saleData) => {
  const response = await api.post('/pharmacy/sales', saleData);
  return response.data;
};

export const getSales = async () => {
  const response = await api.get('/pharmacy/sales');
  return response.data;
};

export const getDistributors = async () => {
  const response = await api.get('/pharmacy/distributors');
  return response.data;
};

export const getDistributorsWithStock = async (medicineId) => {
  const response = await api.get('/pharmacy/distributors/with-stock', { params: { medicineId } });
  return response.data;
};

export const getMedicines = async () => {
  const response = await api.get('/pharmacy/medicines');
  return response.data;
};

export const getHistory = async () => {
  const response = await api.get('/pharmacy/history');
  return response.data;
};
