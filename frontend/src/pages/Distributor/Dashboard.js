import React, { useState, useEffect } from "react";
import {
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
  Badge,
} from "react-bootstrap";
import {
  getOrders,
  createOrder,
  getTransfers,
  verifyQRCode,
  receiveTransfer,
  getStock,
  createTransfer,
  getManufacturers,
  getManufacturersWithStock,
  getMedicines,
  getPharmacies,
  getPharmacyOrders,
  dispatchPharmacyOrder,
  getHistory,
} from "../../services/distributorService";
import QRScanner from "../../components/QRScanner";
import QRCodeDisplay from "../../components/QRCodeDisplay";
import { QRCodeCanvas } from "qrcode.react";
import "./Dashboard.css";

const DistributorDashboard = () => {
  const [activeTab, setActiveTab] = useState("orders");
  const [orders, setOrders] = useState([]);
  const [transfers, setTransfers] = useState([]);
  const [stock, setStock] = useState([]);
  const [, setManufacturers] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [pharmacies, setPharmacies] = useState([]);
  const [, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showOrderModal, setShowOrderModal] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [showPharmacyOrdersModal, setShowPharmacyOrdersModal] = useState(false);
  const [pharmacyOrders, setPharmacyOrders] = useState([]);
  const [showReceiveScanModal, setShowReceiveScanModal] = useState(false);
  const [receiveTransferId, setReceiveTransferId] = useState(null);
  const [showQRPharmacyModal, setShowQRPharmacyModal] = useState(false);
  const [lastDispatchedTransfer, setLastDispatchedTransfer] = useState(null);
  const [history, setHistory] = useState([]);

  const [orderForm, setOrderForm] = useState({
    medicineId: "",
    quantity: "",
    toUserId: "",
  });
  const [filteredManufacturers, setFilteredManufacturers] = useState([]);
  const [transferForm, setTransferForm] = useState({
    batchId: "",
    quantity: "",
    toUserId: "",
  });
  const [qrResult, setQrResult] = useState(null);

  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      if (activeTab === "orders") {
        const res = await getOrders();
        setOrders(res.data);
      } else if (activeTab === "transfers") {
        const res = await getTransfers();
        setTransfers(res.data);
      } else if (activeTab === "stock") {
        const res = await getStock();
        setStock(res.data);
      } else if (activeTab === "pharmacyOrders") {
        const res = await getPharmacyOrders();
        setPharmacyOrders(res.data || []);
      } else if (activeTab === "history") {
        const res = await getHistory();
        setHistory(res.data || []);
      }

      // Load data when modals open
      if (showOrderModal) {
        try {
          const [manRes, medRes] = await Promise.all([
            getManufacturers(),
            getMedicines(),
          ]);
          setManufacturers(manRes.data || []);
          setMedicines(medRes.data || []);
        } catch (err) {
          console.error("Failed to load order modal data:", err);
        }
      }

      if (showTransferModal) {
        const [pharmRes] = await Promise.all([getPharmacies()]);
        setPharmacies(pharmRes.data);
        if (activeTab === "stock") {
          const stockRes = await getStock();
          setStock(stockRes.data);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    try {
      setError("");
      await createOrder(orderForm);
      setSuccess("Order created successfully");
      setShowOrderModal(false);
      setOrderForm({ medicineId: "", quantity: "", toUserId: "" });
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create order");
    }
  };

  const openReceiveScan = (transferId) => {
    setReceiveTransferId(transferId);
    setShowReceiveScanModal(true);
    setError("");
  };

  const handleReceiveTransfer = async (transferId, scannedData) => {
    try {
      setError("");
      await receiveTransfer(transferId, scannedData);
      setSuccess("Transfer received successfully. QR verified.");
      setShowReceiveScanModal(false);
      setReceiveTransferId(null);
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to receive transfer");
      if (err.response?.data?.message?.includes("mismatch")) {
        setError("QR code mismatch. You may raise a complaint.");
      }
    }
  };

  const downloadCanvasById = (canvasId, filenameBase = "qr-code") => {
    const canvas = document.getElementById(canvasId);
    if (!canvas) {
      console.error("Canvas not found:", canvasId);
      return;
    }

    const link = document.createElement("a");
    link.download = `${filenameBase}.png`;
    link.href = canvas.toDataURL("image/png", 1.0);
    link.click();
  };

  const handleCreateTransfer = async (e) => {
    e.preventDefault();
    try {
      setError("");
      await createTransfer(transferForm);
      setSuccess("Transfer created successfully");
      setShowTransferModal(false);
      setTransferForm({ batchId: "", quantity: "", toUserId: "" });
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create transfer");
    }
  };

  const loadPharmacyOrders = async () => {
    try {
      const res = await getPharmacyOrders();
      setPharmacyOrders(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load pharmacy orders");
    }
  };

  const handleOpenPharmacyOrders = async () => {
    setShowPharmacyOrdersModal(true);
    await loadPharmacyOrders();
  };

  const handleDispatchPharmacyOrder = async (orderId) => {
    try {
      setError("");
      const result = await dispatchPharmacyOrder(orderId);
      setSuccess("Pharmacy order dispatched successfully");
      if (result?.data?.transfer?.transfer_qr_payload) {
        setLastDispatchedTransfer(result.data.transfer);
        setShowQRPharmacyModal(true);
      }
      await loadPharmacyOrders();
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to dispatch pharmacy order",
      );
    }
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h2 className="dashboard-title">Distributor Dashboard</h2>
        <p className="dashboard-subtitle">Welcome back, {user?.username}!</p>
      </div>

      {error && (
        <Row className="mt-3">
          <Col>
            <Alert variant="danger" dismissible onClose={() => setError("")}>
              {error}
            </Alert>
          </Col>
        </Row>
      )}

      {success && (
        <Row className="mt-3">
          <Col>
            <Alert variant="success" dismissible onClose={() => setSuccess("")}>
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
                <Tab eventKey="orders" title="Orders">
                  <div className="mt-3">
                    <Button
                      onClick={async () => {
                        setShowOrderModal(true);
                        try {
                          const [manRes, medRes] = await Promise.all([
                            getManufacturers(),
                            getMedicines(),
                          ]);
                          setManufacturers(manRes.data || []);
                          setMedicines(medRes.data || []);
                        } catch (err) {
                          setError(
                            err.response?.data?.message ||
                              "Failed to load data",
                          );
                        }
                      }}
                      className="mb-3"
                    >
                      Place Order to Manufacturer
                    </Button>
                    <Table striped bordered hover>
                      <thead>
                        <tr>
                          <th>Order #</th>
                          <th>Medicine</th>
                          <th>Quantity</th>
                          <th>From</th>
                          <th>To</th>
                          <th>Status</th>
                          <th>Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.length === 0 ? (
                          <tr>
                            <td
                              colSpan="7"
                              className="text-center text-muted py-4"
                            >
                              No orders found
                            </td>
                          </tr>
                        ) : (
                          orders.map((order) => {
                            const isReceiving = order.to_user_id === user.id;
                            return (
                              <tr key={order.id}>
                                <td>
                                  <strong>{order.order_number}</strong>
                                </td>
                                <td>{order.medicine_name}</td>
                                <td>{order.quantity}</td>
                                <td>
                                  {isReceiving ? (
                                    <span className="text-primary">
                                      {order.from_username}
                                    </span>
                                  ) : (
                                    "-"
                                  )}
                                </td>
                                <td>
                                  {!isReceiving ? (
                                    <span className="text-success">
                                      {order.to_username}
                                    </span>
                                  ) : (
                                    "-"
                                  )}
                                </td>
                                <td>
                                  <Badge
                                    bg={
                                      order.status === "RECEIVED"
                                        ? "success"
                                        : order.status === "DISPATCHED"
                                          ? "info"
                                          : order.status === "CANCELLED"
                                            ? "danger"
                                            : "warning"
                                    }
                                  >
                                    {order.status}
                                  </Badge>
                                </td>
                                <td>
                                  {new Date(
                                    order.created_at,
                                  ).toLocaleDateString()}
                                </td>
                              </tr>
                            );
                          })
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
                          <th>From/To</th>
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
                            <td>
                              {transfer.from_username} → {transfer.to_username}
                            </td>
                            <td>
                              <Badge
                                bg={
                                  transfer.status === "RECEIVED"
                                    ? "success"
                                    : "warning"
                                }
                              >
                                {transfer.status}
                              </Badge>
                            </td>
                            <td>
                              {transfer.status === "IN_TRANSIT" &&
                                transfer.to_user_id === user.id && (
                                  <Button
                                    size="sm"
                                    onClick={() => openReceiveScan(transfer.id)}
                                  >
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

                <Tab eventKey="pharmacyOrders" title="Pharmacy Orders">
                  <div className="mt-3">
                    <Table striped bordered hover>
                      <thead>
                        <tr>
                          <th>Order #</th>
                          <th>Pharmacy</th>
                          <th>Medicine</th>
                          <th>Quantity</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pharmacyOrders.length === 0 ? (
                          <tr>
                            <td
                              colSpan="6"
                              className="text-center text-muted py-4"
                            >
                              No pharmacy order requests
                            </td>
                          </tr>
                        ) : (
                          pharmacyOrders.map((order) => (
                            <tr key={order.id}>
                              <td>
                                <strong>{order.order_number}</strong>
                              </td>
                              <td>
                                {order.pharmacy_name || order.pharmacy_username}
                              </td>
                              <td>{order.medicine_name}</td>
                              <td>{order.quantity}</td>
                              <td>
                                <Badge bg="warning">{order.status}</Badge>
                              </td>
                              <td>
                                <Button
                                  size="sm"
                                  variant="primary"
                                  onClick={() =>
                                    handleDispatchPharmacyOrder(order.id)
                                  }
                                >
                                  Dispatch
                                </Button>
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
                            <td
                              className={
                                new Date(item.expiry_date) < new Date()
                                  ? "text-danger"
                                  : ""
                              }
                            >
                              {new Date(item.expiry_date).toLocaleDateString()}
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
                          <tr>
                            <td colSpan="7" className="text-center text-muted">
                              No history yet.
                            </td>
                          </tr>
                        ) : (
                          history.map((ev, idx) => (
                            <tr
                              key={
                                (ev.order_number || ev.transfer_number) + idx
                              }
                            >
                              <td>
                                {new Date(ev.event_date).toLocaleString()}
                              </td>
                              <td>
                                <Badge bg="info">
                                  {ev.event_type?.replace(/_/g, " ")}
                                </Badge>
                              </td>
                              <td>{ev.order_number || ev.transfer_number}</td>
                              <td>{ev.medicine_name}</td>
                              <td>{ev.quantity}</td>
                              <td>{ev.from_username || ev.to_username}</td>
                              <td>
                                <Badge bg="secondary">{ev.status}</Badge>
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

      {/* Order Modal */}
      <Modal show={showOrderModal} onHide={() => setShowOrderModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Place Order to Manufacturer</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleCreateOrder}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Medicine</Form.Label>
              <Form.Select
                value={orderForm.medicineId}
                onChange={async (e) => {
                  const medId = e.target.value;
                  setOrderForm({
                    ...orderForm,
                    medicineId: medId,
                    toUserId: "",
                  });
                  setFilteredManufacturers([]);
                  if (medId) {
                    try {
                      const res = await getManufacturersWithStock(medId);
                      setFilteredManufacturers(res.data || []);
                    } catch (err) {
                      setError("Failed to load manufacturers with stock");
                    }
                  }
                }}
                required
              >
                <option value="">Select Medicine First</option>
                {medicines.map((med) => (
                  <option key={med.id} value={med.id}>
                    {med.name}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Manufacturer (with stock)</Form.Label>
              <Form.Select
                value={orderForm.toUserId}
                onChange={(e) =>
                  setOrderForm({ ...orderForm, toUserId: e.target.value })
                }
                required
                disabled={
                  !orderForm.medicineId || filteredManufacturers.length === 0
                }
              >
                <option value="">
                  {!orderForm.medicineId
                    ? "Select medicine first"
                    : filteredManufacturers.length === 0
                      ? "No manufacturers with stock for this medicine"
                      : "Select Manufacturer"}
                </option>
                {filteredManufacturers.map((man) => (
                  <option key={man.id} value={man.id}>
                    {man.username}{" "}
                    {man.district && man.state
                      ? `📍 ${man.district}, ${man.state}`
                      : ""}{" "}
                    | Stock: {man.total_stock || 0} units
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Quantity</Form.Label>
              <Form.Control
                type="number"
                value={orderForm.quantity}
                onChange={(e) =>
                  setOrderForm({ ...orderForm, quantity: e.target.value })
                }
                required
                min="1"
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="secondary"
              onClick={() => setShowOrderModal(false)}
            >
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Create Order
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* QR Verification Modal */}
      <Modal
        show={showQRModal}
        onHide={() => {
          setShowQRModal(false);
          setQrResult(null);
        }}
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>Verify QR Code</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <QRScanner
            onScanSuccess={async (scannedData) => {
              try {
                const res = await verifyQRCode(scannedData);
                setQrResult(res.data);
                setSuccess("QR code verified successfully");
              } catch (err) {
                setError(
                  err.response?.data?.message || "QR verification failed",
                );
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
              <strong>Verified!</strong>
              <br />
              Batch: {qrResult.batch_number}
              <br />
              Medicine: {qrResult.medicine_name}
              <br />
              Expiry: {new Date(qrResult.expiry_date).toLocaleDateString()}
            </Alert>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => {
              setShowQRModal(false);
              setQrResult(null);
            }}
          >
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Transfer Modal */}
      <Modal
        show={showTransferModal}
        onHide={() => setShowTransferModal(false)}
      >
        <Modal.Header closeButton>
          <Modal.Title>Dispatch to Pharmacy</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleCreateTransfer}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Batch</Form.Label>
              <Form.Select
                value={transferForm.batchId}
                onChange={(e) =>
                  setTransferForm({ ...transferForm, batchId: e.target.value })
                }
                required
              >
                <option value="">Select Batch</option>
                {stock.map((item) => (
                  <option key={item.batch_id} value={item.batch_id}>
                    {item.batch_number} - {item.medicine_name} (Available:{" "}
                    {item.available_quantity})
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Pharmacy</Form.Label>
              <Form.Select
                value={transferForm.toUserId}
                onChange={(e) =>
                  setTransferForm({ ...transferForm, toUserId: e.target.value })
                }
                required
              >
                <option value="">Select Pharmacy</option>
                {pharmacies.map((pharm) => (
                  <option key={pharm.id} value={pharm.id}>
                    {pharm.pharmacy_name || pharm.username}{" "}
                    {pharm.district && pharm.state
                      ? `📍 ${pharm.district}, ${pharm.state}`
                      : ""}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Quantity</Form.Label>
              <Form.Control
                type="number"
                value={transferForm.quantity}
                onChange={(e) =>
                  setTransferForm({ ...transferForm, quantity: e.target.value })
                }
                required
                min="1"
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="secondary"
              onClick={() => setShowTransferModal(false)}
            >
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Create Transfer
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Pharmacy Orders Modal (kept for backward compatibility; use Pharmacy Orders tab instead) */}
      <Modal
        show={showPharmacyOrdersModal}
        onHide={() => setShowPharmacyOrdersModal(false)}
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>Pharmacy Order Requests</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p className="text-muted small mb-0">
            Open the <strong>Pharmacy Orders</strong> tab to manage requests.
          </p>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setShowPharmacyOrdersModal(false)}
          >
            Cancel
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Receive – Scan QR to verify and receive */}
      <Modal
        show={showReceiveScanModal}
        onHide={() => {
          setShowReceiveScanModal(false);
          setReceiveTransferId(null);
        }}
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>Scan consignment QR to receive</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p className="text-muted small">
            Scan the QR code on the consignment. If it matches, status will
            change to Received.
          </p>
          <QRScanner
            onScanSuccess={async (scannedData) => {
              if (receiveTransferId)
                await handleReceiveTransfer(receiveTransferId, scannedData);
            }}
            onClose={() => {
              setShowReceiveScanModal(false);
              setReceiveTransferId(null);
            }}
          />
        </Modal.Body>
      </Modal>

      {/* QR Code after pharmacy order dispatch */}
      <Modal
        show={showQRPharmacyModal}
        onHide={() => {
          setShowQRPharmacyModal(false);
          setLastDispatchedTransfer(null);
        }}
      >
        <Modal.Header closeButton>
          <Modal.Title>Consignment QR Code</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p className="text-muted small">
            Pharmacy must scan this QR when receiving.
          </p>
          {lastDispatchedTransfer?.transfer_qr_payload && (
            <>
              {/* QR SECTION */}
              <div className="text-center mb-3">
                <QRCodeDisplay
                  payload={lastDispatchedTransfer.transfer_qr_payload}
                  size={220}
                  title="Scan to verify"
                />
              </div>

              {/* Hidden High Quality QR (DO NOT TOUCH – needed for download) */}
              <div style={{ position: "absolute", left: -9999, top: -9999 }}>
                <QRCodeCanvas
                  id={`qr-pharmacy-download-${lastDispatchedTransfer.id}`}
                  value={
                    typeof lastDispatchedTransfer.transfer_qr_payload ===
                    "string"
                      ? lastDispatchedTransfer.transfer_qr_payload
                      : JSON.stringify(
                          lastDispatchedTransfer.transfer_qr_payload,
                        )
                  }
                  size={260}
                  level="M"
                />
              </div>

              {/* DETAILS SECTION */}
              {(() => {
                try {
                  const d =
                    typeof lastDispatchedTransfer.transfer_qr_payload ===
                    "string"
                      ? JSON.parse(lastDispatchedTransfer.transfer_qr_payload)
                      : lastDispatchedTransfer.transfer_qr_payload;

                  return (
                    <div className="mt-3 small">
                      <strong>Details:</strong>
                      <ul className="mb-0 mt-2">
                        <li>Order: {d.order_number}</li>
                        <li>Transfer: {d.transfer_number}</li>
                        <li>Medicine: {d.medicine_name}</li>
                        <li>Batch: {d.batch_number}</li>
                        <li>Mfg: {d.manufacturing_date}</li>
                        <li>Exp: {d.expiry_date}</li>
                        <li>Qty: {d.quantity}</li>
                        <li>From: {d.from_place}</li>
                        <li>To: {d.to_place}</li>
                      </ul>
                    </div>
                  );
                } catch {
                  return null;
                }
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
                `qr-pharmacy-download-${lastDispatchedTransfer.id}`,
                lastDispatchedTransfer.transfer_number || "qr-code",
              )
            }
          >
            Download QR
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              setShowQRPharmacyModal(false);
              setLastDispatchedTransfer(null);
            }}
          >
            Cancel
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default DistributorDashboard;
