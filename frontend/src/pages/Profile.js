import React, { useState, useEffect } from 'react';
import { Container, Spinner, Alert } from 'react-bootstrap';
import { getProfile } from '../services/authService';
import './Profile.css';

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        setError('');
        const res = await getProfile();
        setProfile(res?.data || res);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const field = (label, value, alwaysShow = false) => {
    const hasValue = value != null && value !== '';
    const display = hasValue ? String(value) : (alwaysShow ? '—' : null);
    if (display === null) return null;
    return (
      <div key={label} className="profile-field">
        <span className="profile-label">{label}</span>
        <span className={`profile-value ${!hasValue ? 'empty' : ''}`}>{display}</span>
      </div>
    );
  };

  const roleDisplay = (r) => {
    const map = { manufacturer: 'Manufacturer', distributor: 'Distributor', pharmacy: 'Pharmacy', admin: 'Administrator' };
    return map[r] || r;
  };

  if (loading) {
    return (
      <Container className="py-4 profile-page">
        <div className="profile-loading">
          <Spinner animation="border" variant="primary" />
        </div>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="py-4 profile-page">
        <Alert variant="danger" className="profile-error">{error}</Alert>
      </Container>
    );
  }

  if (!profile) return null;

  const role = profile.role_name || profile.role;
  const roleLabels = [];
  if (role === 'manufacturer') {
    roleLabels.push(['Branch name', profile.branch_name], ['Branch ID', profile.branch_id]);
  } else if (role === 'distributor') {
    roleLabels.push(['Service name', profile.service_name], ['Service ID', profile.service_id]);
  } else if (role === 'pharmacy') {
    roleLabels.push(['Pharmacy name', profile.pharmacy_name], ['Pharmacy ID', profile.pharmacy_id]);
  }

  const initial = (profile.username || 'U').charAt(0).toUpperCase();

  return (
    <Container className="py-4 profile-page">
      <h1 className="page-title">Profile</h1>

      <div className="profile-hero">
        <div className="profile-hero-avatar">{initial}</div>
        <div className="profile-hero-name">{profile.username}</div>
        <div className="profile-hero-role">{roleDisplay(role)}</div>
      </div>

      <div className="profile-section">
        <div className="profile-section-title">Account</div>
        <div className="profile-section-body">
          {field('Username', profile.username, true)}
          {field('Email', profile.email, true)}
          {field('Role', roleDisplay(role), true)}
        </div>
      </div>

      <div className="profile-section">
        <div className="profile-section-title">Details</div>
        <div className="profile-section-body">
          {roleLabels.map(([lbl, val]) => field(lbl, val, true))}
          {field('Licence no', profile.licence_no, true)}
          {field('Address', profile.address, true)}
          {field('Branch', profile.branch, true)}
          {field('District', profile.district, true)}
          {field('State', profile.state, true)}
          {field('Pincode', profile.pincode, true)}
          {field('Member since', profile.created_at ? new Date(profile.created_at).toLocaleDateString() : null, true)}
        </div>
      </div>
    </Container>
  );
};

export default Profile;
