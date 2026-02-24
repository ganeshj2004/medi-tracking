import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Home.css';


const Home = () => {
  const navigate = useNavigate();
  const year = new Date().getFullYear();

  const handleGetStarted = () => navigate('/login');
  const handleSignIn = () => navigate('/login');

  return (
    <div className="home-root">
      <header className="home-header">
        <div className="home-logo">
          <div className="home-logo-mark">medi</div>
          <div className="home-logo-text">
            <span className="home-logo-title">MediTrack</span>
            <span className="home-logo-tagline">QR-based Supply Chain</span>
          </div>
        </div>
        <div className="home-header-actions">
          <button className="home-link-button" onClick={handleSignIn}>Sign in</button>
          <button className="home-primary-button" onClick={handleGetStarted}>Get started</button>
        </div>
      </header>

      <main className="home-main">
        <section className="home-hero">
          <div className="home-hero-left">
            <span className="home-pill">QR-based Tracking System</span>
            <h1 className="home-title">
              Medicine Distribution
              <span className="home-title-accent"> Tracking</span> Made Simple
            </h1>
            <p className="home-subtitle">
              Track medicines from manufacturer to pharmacy with live visibility, expiry monitoring,
              and complete QR‑based audit trails. Designed for college projects, ready for real-world flows.
            </p>
            <div className="home-hero-actions">
              <button className="home-primary-button" onClick={handleGetStarted}>
                Get started
              </button>
              <button className="home-secondary-button" onClick={handleSignIn}>
                Sign in
              </button>
            </div>
            <div className="home-hero-metadata">
              <span>Role-based dashboards</span>
              <span>QR verify & receive</span>
              <span>MySQL + Node + React</span>
            </div>
          </div>

          <div className="home-hero-right">
            <div className="home-hero-card">
              <p className="home-hero-card-label">Complete Supply Chain Visibility</p>
              <div className="home-hero-grid">
                <div className="home-hero-tile">
                  <div className="home-hero-icon manufacturer">M</div>
                  <h3>Manufacturer</h3>
                  <p>Register medicines, create batches, generate secure QR codes.</p>
                </div>
                <div className="home-hero-tile">
                  <div className="home-hero-icon distributor">D</div>
                  <h3>Distributor</h3>
                  <p>Approve orders, dispatch consignments, manage live stock.</p>
                </div>
                <div className="home-hero-tile">
                  <div className="home-hero-icon pharmacy">P</div>
                  <h3>Pharmacy</h3>
                  <p>Receive via QR scan, track expiries, record sales.</p>
                </div>
                <div className="home-hero-tile">
                  <div className="home-hero-icon admin">A</div>
                  <h3>Admin</h3>
                  <p>Manage users, roles, and audit logs in one place.</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <footer className="home-footer">
        <span>© {year} MediTrack. Built for medicine distribution tracking with QR codes.</span>
      </footer>
    </div>
  );
};

export default Home;

