import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Badge, Alert } from 'react-bootstrap';
import { getDashboardStats } from '../../services/adminService';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const response = await getDashboardStats();
      setStats(response.data);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  const user = JSON.parse(localStorage.getItem('user'));

  if (loading) {
    return (
      <Container className="mt-4">
        <div className="text-center">Loading...</div>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      <Row>
        <Col>
          <h2>Admin Dashboard</h2>
          <p className="text-muted">Welcome, {user?.username}!</p>
        </Col>
      </Row>

      {error && (
        <Row className="mt-3">
          <Col>
            <Alert variant="danger">{error}</Alert>
          </Col>
        </Row>
      )}

      {stats && (
        <>
          <Row className="mt-4">
            <Col md={3}>
              <Card className="text-center">
                <Card.Body>
                  <Card.Title>Orders</Card.Title>
                  <h3>{Object.values(stats.orders).reduce((a, b) => a + b, 0)}</h3>
                  <small className="text-muted">
                    Pending: {stats.orders.PENDING || 0} | 
                    Dispatched: {stats.orders.DISPATCHED || 0}
                  </small>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3}>
              <Card className="text-center">
                <Card.Body>
                  <Card.Title>Transfers</Card.Title>
                  <h3>{Object.values(stats.transfers).reduce((a, b) => a + b, 0)}</h3>
                  <small className="text-muted">
                    In Transit: {stats.transfers.IN_TRANSIT || 0} | 
                    Received: {stats.transfers.RECEIVED || 0}
                  </small>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3}>
              <Card className="text-center">
                <Card.Body>
                  <Card.Title>Total Stock</Card.Title>
                  <h3>{stats.totalStock || 0}</h3>
                  <small className="text-muted">Units available</small>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3}>
              <Card className="text-center border-warning">
                <Card.Body>
                  <Card.Title>Expiring Soon</Card.Title>
                  <h3 className="text-warning">{stats.expiringBatches || 0}</h3>
                  <small className="text-muted">Within 30 days</small>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          <Row className="mt-4">
            <Col md={12}>
              <Card>
                <Card.Header>
                  <h5>Recent Activity Logs</h5>
                </Card.Header>
                <Card.Body>
                  <Table striped bordered hover size="sm">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>User</th>
                        <th>Action</th>
                        <th>Batch</th>
                        <th>Description</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.recentLogs && stats.recentLogs.length > 0 ? (
                        stats.recentLogs.map((log) => (
                          <tr key={log.id}>
                            <td>{new Date(log.created_at).toLocaleString()}</td>
                            <td>{log.username}</td>
                            <td>
                              <Badge bg="info">{log.action_type}</Badge>
                            </td>
                            <td>{log.batch_number || '-'}</td>
                            <td>{log.description || '-'}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="5" className="text-center">No logs found</td>
                        </tr>
                      )}
                    </tbody>
                  </Table>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </>
      )}
    </Container>
  );
};

export default AdminDashboard;
