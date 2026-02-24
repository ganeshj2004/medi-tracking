import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Table, Tabs, Tab, Button, Modal, Form, Alert, Badge } from 'react-bootstrap';
import { 
  getOrders, createOrder, getTransfers, verifyQRCode, receiveTransfer, 
  getStock, createSale, getSales, getDistributors, getDistributorsWithStock, getMedicines, getHistory 
} from '../../services/pharmacyService';
import QRScanner from '../../components/QRScanner';
import './Dashboard.css';

const PharmacyDashboard = () => {
  const [activeTab, setActiveTab] = useState('stock');
  const [orders, setOrders] = useState([]);
  const [transfers, setTransfers] = useState([]);
  const [stock, setStock] = useState([]);
  const [sales, setSales] = useState([]);
  const [, setDistributors] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [showSaleModal, setShowSaleModal] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [showReceiveScanModal, setShowReceiveScanModal] = useState(false);
  const [receiveTransferId, setReceiveTransferId] = useState(null);
  const [history, setHistory] = useState([]);
  
  const [orderForm, setOrderForm] = useState({ medicineId: '', quantity: '', toUserId: '' });
  const [filteredDistributors, setFilteredDistributors] = useState([]);
  const [saleForm, setSaleForm] = useState({ batchId: '', quantity: '' });
  const [qrResult, setQrResult] = useState(null);

  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');
      
      if (activeTab === 'orders') {
        const res = await getOrders();
        setOrders(res.data);
      } else if (activeTab === 'transfers') {
        const res = await getTransfers();
        setTransfers(res.data);
      } else if (activeTab === 'stock') {
        const res = await getStock();
        setStock(res.data);
        if (showSaleModal) {
          setMedicines([]);
        }
      } else if (activeTab === 'sales') {
        const res = await getSales();
        setSales(res.data);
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

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    try {
      setError('');
      await createOrder(orderForm);
      setSuccess('Order created successfully');
      setShowOrderModal(false);
      setOrderForm({ medicineId: '', quantity: '', toUserId: '' });
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create order');
    }
  };


  const openReceiveScan = (transferId) => {
    setReceiveTransferId(transferId);
    setShowReceiveScanModal(true);
    setError('');
  };

  const handleReceiveTransfer = async (transferId, scannedData) => {
    try {
      setError('');
      await receiveTransfer(transferId, scannedData);
      setSuccess('Transfer received successfully. QR verified.');
      setShowReceiveScanModal(false);
      setReceiveTransferId(null);
      loadData();
    } catch (err) {
      setError(err.response?.data?.message?.includes('mismatch') ? 'QR code mismatch. You may raise a complaint.' : (err.response?.data?.message || 'Failed to receive transfer'));
    }
  };

  const handleCreateSale = async (e) => {
    e.preventDefault();
    try {
      setError('');
      await createSale(saleForm);
      setSuccess('Sale completed successfully');
      setShowSaleModal(false);
      setSaleForm({ batchId: '', quantity: '' });
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to complete sale');
    }
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h2 className="dashboard-title">Pharmacy Dashboard</h2>
        <p className="dashboard-subtitle">Welcome back, {user?.username}!</p>
      </div>

      {error && (
        <Row className="mt-3">
          <Col>
            <Alert variant="danger" dismissible onClose={() => setError('')}>
              {error}
            </Alert>
          </Col>
        </Row>
      )}

      {success && (
        <Row className="mt-3">
          <Col>
            <Alert variant="success" dismissible onClose={() => setSuccess('')}>
              {success}
            </Alert>
          </Col>
        </Row>
      )}

      <Row className="mt-4">
        <Col>
          <Card>
            <Card.Body>
              <Tabs activeKey={activeTab} onSelect={(k) => setActiveTab(k)}>
                <Tab eventKey="stock" title="Stock">
                  <div className="mt-3">
                    <Button onClick={() => {
                      setShowSaleModal(true);
                      loadData();
                    }} className="mb-3">
                      Sell Medicine
                    </Button>
                    <Table striped bordered hover>
                      <thead>
                        <tr>
                          <th>Batch #</th>
                          <th>Medicine</th>
                          <th>Quantity</th>
                          <th>Available</th>
                          <th>Expiry Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {stock.map((item) => (
                          <tr key={item.id}>
                            <td>{item.batch_number}</td>
                            <td>{item.medicine_name}</td>
                            <td>{item.quantity}</td>
                            <td>{item.available_quantity}</td>
                            <td className={new Date(item.expiry_date) < new Date() ? 'text-danger fw-bold' : ''}>
                              {new Date(item.expiry_date).toLocaleDateString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </div>
                </Tab>

                <Tab eventKey="orders" title="Orders">
                  <div className="mt-3">
                    <Button onClick={async () => {
                      setShowOrderModal(true);
                      try {
                        const [distRes, medRes] = await Promise.all([getDistributors(), getMedicines()]);
                        setDistributors(distRes.data || []);
                        setMedicines(medRes.data || []);
                      } catch (err) {
                        setError(err.response?.data?.message || 'Failed to load data');
                      }
                    }} className="mb-3">
                      Place Order to Distributor
                    </Button>
                    <Table striped bordered hover>
                      <thead>
                        <tr>
                          <th>Order #</th>
                          <th>Medicine</th>
                          <th>Quantity</th>
                          <th>To</th>
                          <th>Status</th>
                          <th>Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.length === 0 ? (
                          <tr>
                            <td colSpan="6" className="text-center text-muted py-4">
                              No orders found
                            </td>
                          </tr>
                        ) : (
                          orders.map((order) => (
                            <tr key={order.id}>
                              <td><strong>{order.order_number}</strong></td>
                              <td>{order.medicine_name}</td>
                              <td>{order.quantity}</td>
                              <td><span className="text-success">{order.to_username}</span></td>
                              <td>
                                <Badge bg={
                                  order.status === 'RECEIVED' ? 'success' :
                                  order.status === 'DISPATCHED' ? 'info' :
                                  order.status === 'CANCELLED' ? 'danger' :
                                  'warning'
                                }>
                                  {order.status}
                                </Badge>
                              </td>
                              <td>{new Date(order.created_at).toLocaleDateString()}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </Table>
                  </div>
                </Tab>

                <Tab eventKey="transfers" title="Transfers">
                  <div className="mt-3">
                    <Table striped bordered hover>
                      <thead>
                        <tr>
                          <th>Transfer #</th>
                          <th>Batch</th>
                          <th>Medicine</th>
                          <th>Quantity</th>
                          <th>From</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {transfers.map((transfer) => (
                          <tr key={transfer.id}>
                            <td>{transfer.transfer_number}</td>
                            <td>{transfer.batch_number}</td>
                            <td>{transfer.medicine_name}</td>
                            <td>{transfer.quantity}</td>
                            <td>{transfer.from_username}</td>
                            <td><Badge bg={transfer.status === 'RECEIVED' ? 'success' : 'warning'}>{transfer.status}</Badge></td>
                            <td>
                              {transfer.status === 'IN_TRANSIT' && transfer.to_user_id === user.id && (
                                <Button size="sm" onClick={() => openReceiveScan(transfer.id)}>
                                  Receive
                                </Button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </div>
                </Tab>

                <Tab eventKey="sales" title="Sales">
                  <div className="mt-3">
                    <Table striped bordered hover>
                      <thead>
                        <tr>
                          <th>Sale Date</th>
                          <th>Batch #</th>
                          <th>Medicine</th>
                          <th>Quantity</th>
                          <th>Expiry Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {sales.map((sale) => (
                          <tr key={sale.id}>
                            <td>{new Date(sale.sale_date).toLocaleString()}</td>
                            <td>{sale.batch_number}</td>
                            <td>{sale.medicine_name}</td>
                            <td>{sale.quantity}</td>
                            <td>{new Date(sale.expiry_date).toLocaleDateString()}</td>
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
                            <tr key={(ev.order_number || ev.transfer_number) + idx}>
                              <td>{new Date(ev.event_date).toLocaleString()}</td>
                              <td><Badge bg="info">{ev.event_type?.replace(/_/g, ' ')}</Badge></td>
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
              </Tabs>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Order Modal */}
      <Modal show={showOrderModal} onHide={() => setShowOrderModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Place Order to Distributor</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleCreateOrder}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Medicine</Form.Label>
              <Form.Select
                value={orderForm.medicineId}
                onChange={async (e) => {
                  const medId = e.target.value;
                  setOrderForm({ ...orderForm, medicineId: medId, toUserId: '' });
                  setFilteredDistributors([]);
                  if (medId) {
                    try {
                      const res = await getDistributorsWithStock(medId);
                      setFilteredDistributors(res.data || []);
                    } catch (err) {
                      setError('Failed to load distributors with stock');
                    }
                  }
                }}
                required
              >
                <option value="">Select Medicine First</option>
                {medicines.map((med) => (
                  <option key={med.id} value={med.id}>{med.name}</option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Distributor (with stock)</Form.Label>
              <Form.Select
                value={orderForm.toUserId}
                onChange={(e) => setOrderForm({ ...orderForm, toUserId: e.target.value })}
                required
                disabled={!orderForm.medicineId || filteredDistributors.length === 0}
              >
                <option value="">
                  {!orderForm.medicineId 
                    ? 'Select medicine first' 
                    : filteredDistributors.length === 0 
                    ? 'No distributors with stock for this medicine'
                    : 'Select Distributor'}
                </option>
                {filteredDistributors.map((dist) => (
                  <option key={dist.id} value={dist.id}>
                    {dist.username} {dist.district && dist.state ? `📍 ${dist.district}, ${dist.state}` : ''} | Stock: {dist.total_stock || 0} units
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Quantity</Form.Label>
              <Form.Control
                type="number"
                value={orderForm.quantity}
                onChange={(e) => setOrderForm({ ...orderForm, quantity: e.target.value })}
                required
                min="1"
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowOrderModal(false)}>Cancel</Button>
            <Button variant="primary" type="submit">Create Order</Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Sale Modal */}
      <Modal show={showSaleModal} onHide={() => setShowSaleModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Sell Medicine</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleCreateSale}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Batch</Form.Label>
              <Form.Select
                value={saleForm.batchId}
                onChange={(e) => setSaleForm({ ...saleForm, batchId: e.target.value })}
                required
              >
                <option value="">Select Batch</option>
                {stock.map((item) => (
                  <option key={item.batch_id} value={item.batch_id}>
                    {item.batch_number} - {item.medicine_name} (Available: {item.available_quantity})
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Quantity</Form.Label>
              <Form.Control
                type="number"
                value={saleForm.quantity}
                onChange={(e) => setSaleForm({ ...saleForm, quantity: e.target.value })}
                required
                min="1"
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowSaleModal(false)}>Cancel</Button>
            <Button variant="primary" type="submit">Complete Sale</Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* QR Verification Modal */}
      <Modal show={showQRModal} onHide={() => {
        setShowQRModal(false);
        setQrResult(null);
      }} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Verify QR Code</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <QRScanner
            onScanSuccess={async (scannedData) => {
              try {
                const res = await verifyQRCode(scannedData);
                setQrResult(res.data);
                setSuccess('QR code verified successfully');
              } catch (err) {
                setError(err.response?.data?.message || 'QR verification failed');
                setQrResult(null);
              }
            }}
            onClose={() => {
              setShowQRModal(false);
              setQrResult(null);
            }}
          />
          {qrResult && (
            <Alert variant="success" className="mt-3">
              <strong>Verified!</strong><br />
              Batch: {qrResult.batch_number}<br />
              Medicine: {qrResult.medicine_name}<br />
              Expiry: {new Date(qrResult.expiry_date).toLocaleDateString()}
            </Alert>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => {
            setShowQRModal(false);
            setQrResult(null);
          }}>Close</Button>
        </Modal.Footer>
      </Modal>

      {/* Receive – Scan QR to verify and receive */}
      <Modal show={showReceiveScanModal} onHide={() => { setShowReceiveScanModal(false); setReceiveTransferId(null); }} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Scan consignment QR to receive</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p className="text-muted small">Scan the QR code on the consignment. If it matches, status will change to Received.</p>
          <QRScanner
            onScanSuccess={async (scannedData) => {
              if (receiveTransferId) await handleReceiveTransfer(receiveTransferId, scannedData);
            }}
            onClose={() => { setShowReceiveScanModal(false); setReceiveTransferId(null); }}
          />
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default PharmacyDashboard;
