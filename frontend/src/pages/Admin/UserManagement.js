import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Modal, Form, Alert, Badge } from 'react-bootstrap';
import { getAllUsers, createUser, activateUser, deactivateUser, getRoles } from '../../services/adminService';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showModal, setShowModal] = useState(false);
  const initialFormState = {
    username: '',
    email: '',
    password: '',
    roleId: '',
    pharmacyName: '',
    pharmacyId: '',
    licenceNo: '',
    address: '',
    district: '',
    state: '',
    pincode: '',
    branchName: '',
    branchId: '',
    serviceName: '',
    serviceId: ''
  };
  const [formData, setFormData] = useState(initialFormState);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [usersRes, rolesRes] = await Promise.all([
        getAllUsers(),
        getRoles()
      ]);
      setUsers(usersRes.data);
      setRoles(rolesRes.data);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      setSuccess('');
      const payload = {
        username: formData.username,
        email: formData.email,
        password: formData.password,
        roleId: parseInt(formData.roleId, 10)
      };
      if (formData.roleId === '2') {
        payload.branchName = formData.branchName || null;
        payload.branchId = formData.branchId || null;
        payload.licenceNo = formData.licenceNo || null;
        payload.address = formData.address || null;
        payload.district = formData.district || null;
        payload.state = formData.state || null;
        payload.pincode = formData.pincode || null;
      } else if (formData.roleId === '3') {
        payload.serviceName = formData.serviceName || null;
        payload.serviceId = formData.serviceId || null;
        payload.licenceNo = formData.licenceNo || null;
        payload.address = formData.address || null;
        payload.district = formData.district || null;
        payload.state = formData.state || null;
        payload.pincode = formData.pincode || null;
      } else if (formData.roleId === '4') {
        payload.pharmacyName = formData.pharmacyName || null;
        payload.pharmacyId = formData.pharmacyId || null;
        payload.licenceNo = formData.licenceNo || null;
        payload.address = formData.address || null;
        payload.district = formData.district || null;
        payload.state = formData.state || null;
        payload.pincode = formData.pincode || null;
      }
      await createUser(payload);
      setSuccess('User created successfully');
      setShowModal(false);
      setFormData(initialFormState);
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create user');
    }
  };

  const handleActivate = async (id) => {
    try {
      await activateUser(id);
      setSuccess('User activated successfully');
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to activate user');
    }
  };

  const handleDeactivate = async (id) => {
    try {
      await deactivateUser(id);
      setSuccess('User deactivated successfully');
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to deactivate user');
    }
  };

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
          <div className="d-flex justify-content-between align-items-center">
            <h2>User Management</h2>
            <Button onClick={() => setShowModal(true)}>Create User</Button>
          </div>
        </Col>
      </Row>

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
              <Table striped bordered hover>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id}>
                      <td>{user.id}</td>
                      <td>{user.username}</td>
                      <td>{user.email}</td>
                      <td>
                        <Badge bg="secondary">{user.role_name}</Badge>
                      </td>
                      <td>
                        {user.is_active ? (
                          <Badge bg="success">Active</Badge>
                        ) : (
                          <Badge bg="danger">Inactive</Badge>
                        )}
                      </td>
                      <td>{new Date(user.created_at).toLocaleDateString()}</td>
                      <td>
                        {user.is_active ? (
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => handleDeactivate(user.id)}
                          >
                            Deactivate
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="success"
                            onClick={() => handleActivate(user.id)}
                          >
                            Activate
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Create New User</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Username</Form.Label>
              <Form.Control
                type="text"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Password</Form.Label>
              <Form.Control
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Role</Form.Label>
              <Form.Select
                value={formData.roleId}
                onChange={(e) => setFormData({ ...formData, roleId: e.target.value })}
                required
              >
                <option value="">Select Role</option>
                {roles.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.role_name}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>

            {/* Manufacturer: role_id 2 */}
            {formData.roleId === '2' && (
              <>
                <hr className="my-3" />
                <h6 className="text-muted mb-3">Manufacturer details</h6>
                <Form.Group className="mb-3">
                  <Form.Label>Branch Name</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.branchName}
                    onChange={(e) => setFormData({ ...formData, branchName: e.target.value })}
                    placeholder="e.g. Main Manufacturing Unit"
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Branch ID</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.branchId}
                    onChange={(e) => setFormData({ ...formData, branchId: e.target.value })}
                    placeholder="e.g. BR-MFG-001"
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Licence No</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.licenceNo}
                    onChange={(e) => setFormData({ ...formData, licenceNo: e.target.value })}
                    placeholder="Manufacturing licence number"
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Address</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={2}
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="Full address"
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>District</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.district}
                    onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                    placeholder="e.g. Mumbai"
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>State</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    placeholder="e.g. Maharashtra"
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Pincode</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.pincode}
                    onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                    placeholder="e.g. 400001"
                    maxLength={10}
                  />
                </Form.Group>
              </>
            )}

            {/* Distributor: role_id 3 */}
            {formData.roleId === '3' && (
              <>
                <hr className="my-3" />
                <h6 className="text-muted mb-3">Distributor details</h6>
                <Form.Group className="mb-3">
                  <Form.Label>Service Name</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.serviceName}
                    onChange={(e) => setFormData({ ...formData, serviceName: e.target.value })}
                    placeholder="e.g. MedSupply Distribution"
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Service ID</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.serviceId}
                    onChange={(e) => setFormData({ ...formData, serviceId: e.target.value })}
                    placeholder="e.g. SVC-DIST-001"
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Licence No</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.licenceNo}
                    onChange={(e) => setFormData({ ...formData, licenceNo: e.target.value })}
                    placeholder="Distribution licence number"
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Address</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={2}
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="Full address"
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>District</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.district}
                    onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                    placeholder="e.g. Mumbai"
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>State</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    placeholder="e.g. Maharashtra"
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Pincode</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.pincode}
                    onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                    placeholder="e.g. 400001"
                    maxLength={10}
                  />
                </Form.Group>
              </>
            )}

            {/* Pharmacy: role_id 4 */}
            {formData.roleId === '4' && (
              <>
                <hr className="my-3" />
                <h6 className="text-muted mb-3">Pharmacy details</h6>
                <Form.Group className="mb-3">
                  <Form.Label>Pharmacy Name</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.pharmacyName}
                    onChange={(e) => setFormData({ ...formData, pharmacyName: e.target.value })}
                    placeholder="e.g. City Pharmacy"
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Pharmacy ID</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.pharmacyId}
                    onChange={(e) => setFormData({ ...formData, pharmacyId: e.target.value })}
                    placeholder="e.g. PH-001"
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Licence No</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.licenceNo}
                    onChange={(e) => setFormData({ ...formData, licenceNo: e.target.value })}
                    placeholder="Pharmacy licence number"
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Address</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={2}
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="Full address"
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>District</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.district}
                    onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                    placeholder="e.g. Mumbai"
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>State</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    placeholder="e.g. Maharashtra"
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Pincode</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.pincode}
                    onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                    placeholder="e.g. 400001"
                    maxLength={10}
                  />
                </Form.Group>
              </>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Create User
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default UserManagement;
