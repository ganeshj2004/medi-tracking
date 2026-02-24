import React, { useState, useEffect } from 'react';
import {
  Container,
  Row,
  Col,
  Card,
  Table,
  Tabs,
  Tab,
  Button,
  Modal,
  Form,
  Alert,
  Badge
} from 'react-bootstrap';
import {
  getMedicines,
  registerMedicine,
  getBatches,
  createBatch,
  getOrders,
  dispatchOrder,
  getHistory
} from '../../services/manufacturerService';
import QRCodeDisplay from '../../components/QRCodeDisplay';
import { QRCodeCanvas } from 'qrcode.react';

const ManufacturerDashboard = () => {
  const [activeTab, setActiveTab] = useState('medicines');
  const [medicines, setMedicines] = useState([]);
  const [batches, setBatches] = useState([]);
  const [orders, setOrders] = useState([]);
  const [, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [showMedicineModal, setShowMedicineModal] = useState(false);
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [showDispatchModal, setShowDispatchModal] = useState(false);

  const [medicineForm, setMedicineForm] = useState({ name: '', description: '' });
  const [batchForm, setBatchForm] = useState({
    medicineId: '',
    batchNumber: '',
    manufacturingDate: '',
    expiryDate: '',
    quantity: ''
  });
  const [dispatchOrderId, setDispatchOrderId] = useState(null);
  const [dispatchBatchId, setDispatchBatchId] = useState('');
  const [showQRModal, setShowQRModal] = useState(false);
  const [lastDispatchedTransfer, setLastDispatchedTransfer] = useState(null);
  const [history, setHistory] = useState([]);

  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');
      if (activeTab === 'medicines') {
        const res = await getMedicines();
        setMedicines(res.data);
      } else if (activeTab === 'batches' || activeTab === 'stock') {
        const res = await getBatches();
        setBatches(res.data);
        if (showBatchModal) {
          const medRes = await getMedicines();
          setMedicines(medRes.data);
        }
      } else if (activeTab === 'orders') {
        const [ordersRes, batchesRes] = await Promise.all([getOrders(), getBatches()]);
        setOrders(ordersRes.data);
        setBatches(batchesRes.data);
      } else if (activeTab === 'history') {
        const res = await getHistory();
        setHistory(res.data || []);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterMedicine = async (e) => {
    e.preventDefault();
    try {
      setError('');
      await registerMedicine(medicineForm);
      setSuccess('Medicine registered successfully');
      setShowMedicineModal(false);
      setMedicineForm({ name: '', description: '' });
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to register medicine');
    }
  };

  const handleCreateBatch = async (e) => {
    e.preventDefault();
    try {
      setError('');
      await createBatch({
        ...batchForm,
        quantity: parseInt(batchForm.quantity, 10)
      });
      setSuccess('Batch created with QR code');
      setShowBatchModal(false);
      setBatchForm({
        medicineId: '',
        batchNumber: '',
        manufacturingDate: '',
        expiryDate: '',
        quantity: ''
      });
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create batch');
    }
  };

  const handleDispatch = async (e) => {
    e.preventDefault();
    if (!dispatchOrderId || !dispatchBatchId) return;
    try {
      setError('');
      const result = await dispatchOrder(dispatchOrderId, parseInt(dispatchBatchId, 10));
      setSuccess('Order dispatched successfully');
      setShowDispatchModal(false);
      setDispatchOrderId(null);
      setDispatchBatchId('');
      if (result?.data?.transfer?.transfer_qr_payload) {
        setLastDispatchedTransfer(result.data.transfer);
        setShowQRModal(true);
      }
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to dispatch order');
    }
  };

  const openDispatchModal = (order) => {
    setDispatchOrderId(order.id);
    setDispatchBatchId('');
    setShowDispatchModal(true);
  };

  const currentOrder = orders.find((o) => o.id === dispatchOrderId);

  const downloadCanvasById = (canvasId, filenameBase = 'qr-code') => {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const pngUrl = canvas.toDataURL('image/png').replace('image/png', 'image/octet-stream');
    const link = document.createElement('a');
    link.href = pngUrl;
    link.download = `${filenameBase}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Container className="mt-4">
      <Row>
        <Col>
          <h2>Manufacturer Dashboard</h2>
          <p className="text-muted">Welcome, {user?.username}!</p>
        </Col>
      </Row>

      {error && (
        <Alert variant="danger" dismissible onClose={() => setError('')} className="mt-3">
          {error}
        </Alert>
      )}
      {success && (
        <Alert variant="success" dismissible onClose={() => setSuccess('')} className="mt-3">
          {success}
        </Alert>
      )}

      <Row className="mt-4">
        <Col>
          <Card>
            <Card.Body>
              <Tabs activeKey={activeTab} onSelect={(k) => setActiveTab(k)}>
                <Tab eventKey="medicines" title="Medicines">
                  <div className="mt-3">
                    <Button
                      className="mb-3"
                      onClick={() => {
                        setShowMedicineModal(true);
                      }}
                    >
                      Register Medicine
                    </Button>
                    <Table striped bordered hover>
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Name</th>
                          <th>Description</th>
                          <th>Created</th>
                        </tr>
                      </thead>
                      <tbody>
                        {medicines.length === 0 ? (
                          <tr>
                            <td colSpan="4" className="text-center">
                              No medicines. Register one above.
                            </td>
                          </tr>
                        ) : (
                          medicines.map((m) => (
                            <tr key={m.id}>
                              <td>{m.id}</td>
                              <td>{m.name}</td>
                              <td>{m.description || '-'}</td>
                              <td>{new Date(m.created_at).toLocaleDateString()}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </Table>
                  </div>
                </Tab>

                <Tab eventKey="batches" title="Batches">
                  <div className="mt-3">
                    <Button
                      className="mb-3"
                      onClick={() => {
                        setShowBatchModal(true);
                        loadData();
                      }}
                    >
                      Create Batch (with QR)
                    </Button>
                    <Table striped bordered hover>
                      <thead>
                        <tr>
                          <th>Batch #</th>
                          <th>Medicine</th>
                          <th>Mfg Date</th>
                          <th>Expiry</th>
                          <th>Quantity</th>
                          <th>Status</th>
                          <th>QR Data</th>
                        </tr>
                      </thead>
                      <tbody>
                        {batches.length === 0 ? (
                          <tr>
                            <td colSpan="7" className="text-center">
                              No batches. Create one above.
                            </td>
                          </tr>
                        ) : (
                          batches.map((b) => (
                            <tr key={b.id}>
                              <td>{b.batch_number}</td>
                              <td>{b.medicine_name}</td>
                              <td>{new Date(b.manufacturing_date).toLocaleDateString()}</td>
                              <td>{new Date(b.expiry_date).toLocaleDateString()}</td>
                              <td>{b.quantity}</td>
                              <td>
                                <Badge bg={b.status === 'CREATED' ? 'success' : 'secondary'}>{b.status}</Badge>
                              </td>
                              <td>
                                <small className="text-muted" title={b.qr_code_data}>
                                  {b.qr_code_data ? 'Yes' : '-'}
                                </small>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </Table>
                  </div>
                </Tab>

                <Tab eventKey="stock" title="Stock">
                  <div className="mt-3">
                    <Table striped bordered hover>
                      <thead>
                        <tr>
                          <th>Batch #</th>
                          <th>Medicine</th>
                          <th>Quantity</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {batches
                          .filter((b) => b.status === 'CREATED')
                          .map((b) => (
                            <tr key={b.id}>
                              <td>{b.batch_number}</td>
                              <td>{b.medicine_name}</td>
                              <td>{b.quantity}</td>
                              <td>
                                <Badge bg="success">Available</Badge>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </Table>
                  </div>
                </Tab>

                <Tab eventKey="history" title="History">
                  <div className="mt-3">
                    <Table striped bordered hover>
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Type</th>
                          <th>Order # / Transfer #</th>
                          <th>Medicine</th>
                          <th>Quantity</th>
                          <th>From / To</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {history.length === 0 ? (
                          <tr><td colSpan="7" className="text-center text-muted">No history yet.</td></tr>
                        ) : (
                          history.map((ev, idx) => (
                            <tr key={ev.event_type + (ev.order_number || ev.transfer_number) + idx}>
                              <td>{new Date(ev.event_date).toLocaleString()}</td>
                              <td><Badge bg="info">{ev.event_type?.replace('_', ' ')}</Badge></td>
                              <td>{ev.order_number || ev.transfer_number}</td>
                              <td>{ev.medicine_name}</td>
                              <td>{ev.quantity}</td>
                              <td>{ev.from_username || ev.to_username}</td>
                              <td><Badge bg="secondary">{ev.status}</Badge></td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </Table>
                  </div>
                </Tab>

                <Tab eventKey="orders" title="Distributor Orders">
                  <div className="mt-3">
                    <Table striped bordered hover>
                      <thead>
                        <tr>
                          <th>Order #</th>
                          <th>Medicine</th>
                          <th>Quantity</th>
                          <th>From (Distributor)</th>
                          <th>Status</th>
                          <th>Date</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.length === 0 ? (
                          <tr>
                            <td colSpan="7" className="text-center">
                              No orders yet.
                            </td>
                          </tr>
                        ) : (
                          orders.map((o) => (
                            <tr key={o.id}>
                              <td>{o.order_number}</td>
                              <td>{o.medicine_name}</td>
                              <td>{o.quantity}</td>
                              <td>{o.from_username}</td>
                              <td>
                                <Badge bg={o.status === 'DISPATCHED' ? 'success' : 'warning'}>{o.status}</Badge>
                              </td>
                              <td>{new Date(o.created_at).toLocaleDateString()}</td>
                              <td>
                                {(o.status === 'PENDING' || o.status === 'APPROVED') && (
                                  <Button size="sm" onClick={() => openDispatchModal(o)}>
                                    Dispatch
                                  </Button>
                                )}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </Table>
                  </div>
                </Tab>
              </Tabs>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Register Medicine Modal */}
      <Modal show={showMedicineModal} onHide={() => setShowMedicineModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Register Medicine</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleRegisterMedicine}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Medicine Name</Form.Label>
              <Form.Control
                type="text"
                value={medicineForm.name}
                onChange={(e) => setMedicineForm({ ...medicineForm, name: e.target.value })}
                required
                placeholder="e.g. Paracetamol 500mg"
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Description (optional)</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                value={medicineForm.description}
                onChange={(e) => setMedicineForm({ ...medicineForm, description: e.target.value })}
                placeholder="Short description"
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowMedicineModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Register
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Create Batch Modal */}
      <Modal show={showBatchModal} onHide={() => setShowBatchModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Create Batch (QR generated)</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleCreateBatch}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Medicine</Form.Label>
              <Form.Select
                value={batchForm.medicineId}
                onChange={(e) => setBatchForm({ ...batchForm, medicineId: e.target.value })}
                required
              >
                <option value="">Select Medicine</option>
                {medicines.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Batch Number</Form.Label>
              <Form.Control
                type="text"
                value={batchForm.batchNumber}
                onChange={(e) => setBatchForm({ ...batchForm, batchNumber: e.target.value })}
                required
                placeholder="e.g. BATCH-2025-001"
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Manufacturing Date</Form.Label>
              <Form.Control
                type="date"
                value={batchForm.manufacturingDate}
                onChange={(e) => setBatchForm({ ...batchForm, manufacturingDate: e.target.value })}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Expiry Date</Form.Label>
              <Form.Control
                type="date"
                value={batchForm.expiryDate}
                onChange={(e) => setBatchForm({ ...batchForm, expiryDate: e.target.value })}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Quantity</Form.Label>
              <Form.Control
                type="number"
                min="1"
                value={batchForm.quantity}
                onChange={(e) => setBatchForm({ ...batchForm, quantity: e.target.value })}
                required
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowBatchModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Create Batch
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Dispatch Order Modal */}
      <Modal show={showDispatchModal} onHide={() => setShowDispatchModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Dispatch Order</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleDispatch}>
          <Modal.Body>
            {currentOrder && (
              <p>
                Order: <strong>{currentOrder.order_number}</strong> – {currentOrder.medicine_name}, Qty:{' '}
                {currentOrder.quantity}
              </p>
            )}
            <Form.Group className="mb-3">
              <Form.Label>Select Batch (same medicine, status CREATED)</Form.Label>
              <Form.Select
                value={dispatchBatchId}
                onChange={(e) => setDispatchBatchId(e.target.value)}
                required
              >
                <option value="">Select Batch</option>
                {currentOrder &&
                  batches
                    .filter(
                      (b) =>
                        b.medicine_id === currentOrder.medicine_id &&
                        b.status === 'CREATED' &&
                        b.quantity >= currentOrder.quantity
                    )
                    .map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.batch_number} – Qty: {b.quantity} – Exp: {new Date(b.expiry_date).toLocaleDateString()}
                      </option>
                    ))}
              </Form.Select>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowDispatchModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Dispatch
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* QR Code Modal - show after dispatch */}
      <Modal show={showQRModal} onHide={() => { setShowQRModal(false); setLastDispatchedTransfer(null); }}>
        <Modal.Header closeButton>
          <Modal.Title>Consignment QR Code</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p className="text-muted small">Receiver must scan this QR when verifying the consignment.</p>
          {lastDispatchedTransfer && (
            <>
              <div className="text-center mb-2">
                <QRCodeDisplay
                  payload={lastDispatchedTransfer.transfer_qr_payload}
                  size={220}
                  title="Scan to verify"
                />
                {/* hidden canvas to enable high-quality download */}
                <div style={{ position: 'absolute', left: -9999, top: -9999 }}>
                  <QRCodeCanvas
                    id={`qr-manufacturer-download-${lastDispatchedTransfer.id}`}
                    value={
                      typeof lastDispatchedTransfer.transfer_qr_payload === 'string'
                        ? lastDispatchedTransfer.transfer_qr_payload
                        : JSON.stringify(lastDispatchedTransfer.transfer_qr_payload)
                    }
                    size={260}
                    level="M"
                  />
                </div>
              </div>
              {(() => {
                try {
                  const d = lastDispatchedTransfer.transfer_qr_payload && JSON.parse(lastDispatchedTransfer.transfer_qr_payload);
                  return d ? (
                    <div className="mt-3 small text-start">
                      <strong>Details:</strong>
                      <ul className="mb-0 mt-1">
                        <li>Order: {d.order_number} | Transfer: {d.transfer_number}</li>
                        <li>Medicine: {d.medicine_name} | Batch: {d.batch_number}</li>
                        <li>Mfg: {d.manufacturing_date} | Exp: {d.expiry_date}</li>
                        <li>Qty: {d.quantity}</li>
                        <li>From: {d.from_place}</li>
                        <li>To: {d.to_place}</li>
                      </ul>
                    </div>
                  ) : null;
                } catch { return null; }
              })()}
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="outline-primary"
            onClick={() =>
              lastDispatchedTransfer &&
              downloadCanvasById(
                `qr-manufacturer-download-${lastDispatchedTransfer.id}`,
                lastDispatchedTransfer.transfer_number || 'qr-code'
              )
            }
          >
            Download QR
          </Button>
          <Button
            variant="secondary"
            onClick={() => { setShowQRModal(false); setLastDispatchedTransfer(null); }}
          >
            Cancel
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default ManufacturerDashboard;
