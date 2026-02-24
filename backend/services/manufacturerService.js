const manufacturerRepository = require('../repositories/manufacturerRepository');
const db = require('../config/database');

const registerMedicine = async (data) => {
  try {
    const id = await manufacturerRepository.createMedicine(data);
    const medicines = await manufacturerRepository.getMedicinesByManufacturer(data.manufacturerId);
    return medicines.find(m => m.id === id);
  } catch (error) {
    throw error;
  }
};

const getMedicines = async (manufacturerId) => {
  try {
    return await manufacturerRepository.getMedicinesByManufacturer(manufacturerId);
  } catch (error) {
    throw error;
  }
};

const createBatch = async (data) => {
  try {
    const id = await manufacturerRepository.createBatch({
      ...data,
      qrCodeData: ''
    });
    const qrPayload = JSON.stringify({
      batchId: id,
      batchNumber: data.batchNumber,
      medicineId: data.medicineId,
      manufacturingDate: data.manufacturingDate,
      expiryDate: data.expiryDate,
      status: 'CREATED'
    });
    await db.execute('UPDATE batches SET qr_code_data = ? WHERE id = ?', [qrPayload, id]);
    return await manufacturerRepository.getBatchById(id, data.manufacturerId);
  } catch (error) {
    throw error;
  }
};

const getBatches = async (manufacturerId) => {
  try {
    return await manufacturerRepository.getBatchesByManufacturer(manufacturerId);
  } catch (error) {
    throw error;
  }
};

const getOrders = async (manufacturerId) => {
  try {
    return await manufacturerRepository.getOrdersToManufacturer(manufacturerId);
  } catch (error) {
    throw error;
  }
};

const buildTransferQrPayload = (order, batch, transferNumber, fromPlace, toPlace) => {
  return JSON.stringify({
    order_number: order.order_number,
    transfer_number: transferNumber,
    medicine_name: batch.medicine_name,
    batch_number: batch.batch_number,
    manufacturing_date: batch.manufacturing_date,
    expiry_date: batch.expiry_date,
    quantity: order.quantity,
    from_place: fromPlace,
    to_place: toPlace,
    from_user_id: order.to_user_id,
    to_user_id: order.from_user_id,
    batch_id: batch.id,
    order_id: order.id
  });
};

const dispatchOrder = async (orderId, batchId, manufacturerId) => {
  try {
    const order = await manufacturerRepository.getOrderById(orderId, manufacturerId);
    if (!order) throw new Error('Order not found');
    if (order.status !== 'PENDING' && order.status !== 'APPROVED') throw new Error('Order cannot be dispatched');

    const batch = await manufacturerRepository.getBatchById(batchId, manufacturerId);
    if (!batch) throw new Error('Batch not found');
    if (batch.medicine_id !== order.medicine_id) throw new Error('Batch medicine does not match order');
    if (batch.status !== 'CREATED') throw new Error('Batch already dispatched or used');
    if (batch.quantity < order.quantity) throw new Error('Insufficient batch quantity');

    const transferNumber = `TRF-${Date.now()}-${manufacturerId}`;
    const users = await manufacturerRepository.getUsersByIds([manufacturerId, order.from_user_id]);
    const fromUser = users.find((u) => u.id === manufacturerId) || {};
    const toUser = users.find((u) => u.id === order.from_user_id) || {};
    const fromPlace = [fromUser.username, fromUser.district, fromUser.state].filter(Boolean).join(', ');
    const toPlace = [toUser.username, toUser.district, toUser.state].filter(Boolean).join(', ');

    const transferQrPayload = buildTransferQrPayload(order, batch, transferNumber, fromPlace, toPlace);

    const transferId = await manufacturerRepository.createTransfer({
      transferNumber,
      batchId,
      orderId,
      quantity: order.quantity,
      fromUserId: manufacturerId,
      toUserId: order.from_user_id,
      transferQrPayload
    });
    await manufacturerRepository.updateOrderStatus(orderId, 'DISPATCHED', manufacturerId);
    const remainingQuantity = batch.quantity - order.quantity;
    await manufacturerRepository.updateBatchQuantityAndStatus(batchId, remainingQuantity);

    const transfer = await manufacturerRepository.getTransferById(transferId);
    return { order: await manufacturerRepository.getOrderById(orderId, manufacturerId), transfer };
  } catch (error) {
    throw error;
  }
};

const getHistory = async (manufacturerId) => {
  try {
    return await manufacturerRepository.getHistory(manufacturerId);
  } catch (error) {
    throw error;
  }
};

module.exports = {
  registerMedicine,
  getMedicines,
  createBatch,
  getBatches,
  getOrders,
  dispatchOrder,
  getHistory
};
