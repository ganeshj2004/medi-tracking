-- Medicine Tracking System Database Schema
-- Create database
CREATE DATABASE IF NOT EXISTS medicotracking;
USE medicotracking;

-- Roles table
CREATE TABLE IF NOT EXISTS roles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    role_name VARCHAR(50) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default roles
INSERT INTO roles (role_name) VALUES 
('admin'),
('manufacturer'),
('distributor'),
('pharmacy')
ON DUPLICATE KEY UPDATE role_name=role_name;

-- Users table (role-specific: manufacturer=branch_*, distributor=service_*, pharmacy=pharmacy_*)
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role_id INT NOT NULL,
    pharmacy_name VARCHAR(255),
    pharmacy_id VARCHAR(100),
    address TEXT,
    branch VARCHAR(255),
    district VARCHAR(100),
    state VARCHAR(100),
    licence_no VARCHAR(100),
    pincode VARCHAR(20),
    branch_name VARCHAR(255),
    branch_id VARCHAR(100),
    service_name VARCHAR(255),
    service_id VARCHAR(100),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (role_id) REFERENCES roles(id),
    INDEX idx_username (username),
    INDEX idx_email (email),
    INDEX idx_role (role_id),
    INDEX idx_district (district),
    INDEX idx_state (state)
);

-- Create default admin user (password: admin123)
-- IMPORTANT: Run the generateAdminHash.js script first to get the proper password hash
-- Then update the password in the INSERT statement below
-- Example hash: $2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy
INSERT INTO users (username, email, password, role_id, is_active) VALUES 
('admin', 'admin@meditrack.com', 'PLACEHOLDER_HASH_REPLACE_WITH_GENERATED_HASH', 1, TRUE)
ON DUPLICATE KEY UPDATE username=username;

-- After running generateAdminHash.js, update the password:
-- UPDATE users SET password = 'GENERATED_HASH_HERE' WHERE username = 'admin';

-- Medicines table (master data)
CREATE TABLE IF NOT EXISTS medicines (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    manufacturer_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (manufacturer_id) REFERENCES users(id),
    INDEX idx_manufacturer (manufacturer_id)
);

-- Batches table (medicine batches with QR codes)
CREATE TABLE IF NOT EXISTS batches (
    id INT PRIMARY KEY AUTO_INCREMENT,
    medicine_id INT NOT NULL,
    batch_number VARCHAR(100) UNIQUE NOT NULL,
    manufacturing_date DATE NOT NULL,
    expiry_date DATE NOT NULL,
    quantity INT NOT NULL,
    qr_code_data TEXT,
    status ENUM('CREATED', 'DISPATCHED', 'RECEIVED', 'SOLD') DEFAULT 'CREATED',
    manufacturer_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (medicine_id) REFERENCES medicines(id),
    FOREIGN KEY (manufacturer_id) REFERENCES users(id),
    INDEX idx_batch_number (batch_number),
    INDEX idx_status (status),
    INDEX idx_expiry (expiry_date)
);

-- Orders table (orders from distributor to manufacturer, pharmacy to distributor)
CREATE TABLE IF NOT EXISTS orders (
    id INT PRIMARY KEY AUTO_INCREMENT,
    order_number VARCHAR(100) UNIQUE NOT NULL,
    medicine_id INT NOT NULL,
    quantity INT NOT NULL,
    status ENUM('PENDING', 'APPROVED', 'DISPATCHED', 'RECEIVED', 'CANCELLED') DEFAULT 'PENDING',
    from_user_id INT NOT NULL,
    to_user_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (medicine_id) REFERENCES medicines(id),
    FOREIGN KEY (from_user_id) REFERENCES users(id),
    FOREIGN KEY (to_user_id) REFERENCES users(id),
    INDEX idx_order_number (order_number),
    INDEX idx_status (status),
    INDEX idx_from_user (from_user_id),
    INDEX idx_to_user (to_user_id)
);

-- Transfers table (transfers between entities, with order_id linking to orders and transfer_qr_payload used for QR verification)
CREATE TABLE IF NOT EXISTS transfers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    transfer_number VARCHAR(100) UNIQUE NOT NULL,
    batch_id INT NOT NULL,
    order_id INT NULL,
    transfer_qr_payload TEXT NULL,
    quantity INT NOT NULL,
    status ENUM('PENDING', 'IN_TRANSIT', 'RECEIVED', 'REJECTED') DEFAULT 'PENDING',
    from_user_id INT NOT NULL,
    to_user_id INT NOT NULL,
    qr_verified BOOLEAN DEFAULT FALSE,
    verified_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (batch_id) REFERENCES batches(id),
    FOREIGN KEY (from_user_id) REFERENCES users(id),
    FOREIGN KEY (to_user_id) REFERENCES users(id),
    INDEX idx_transfer_number (transfer_number),
    INDEX idx_order_id (order_id),
    INDEX idx_status (status),
    INDEX idx_from_user (from_user_id),
    INDEX idx_to_user (to_user_id)
);

-- Stock table (stock at distributor and pharmacy)
CREATE TABLE IF NOT EXISTS stock (
    id INT PRIMARY KEY AUTO_INCREMENT,
    batch_id INT NOT NULL,
    user_id INT NOT NULL,
    quantity INT NOT NULL,
    available_quantity INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (batch_id) REFERENCES batches(id),
    FOREIGN KEY (user_id) REFERENCES users(id),
    UNIQUE KEY unique_batch_user (batch_id, user_id),
    INDEX idx_user (user_id)
);

-- Sales table (sales at pharmacy)
CREATE TABLE IF NOT EXISTS sales (
    id INT PRIMARY KEY AUTO_INCREMENT,
    batch_id INT NOT NULL,
    pharmacy_id INT NOT NULL,
    quantity INT NOT NULL,
    sale_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (batch_id) REFERENCES batches(id),
    FOREIGN KEY (pharmacy_id) REFERENCES users(id),
    INDEX idx_pharmacy (pharmacy_id),
    INDEX idx_sale_date (sale_date)
);

-- Audit logs table (QR scans, transfers, sales)
CREATE TABLE IF NOT EXISTS audit_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    action_type ENUM('QR_SCAN', 'TRANSFER', 'SALE', 'ORDER', 'USER_ACTION') NOT NULL,
    batch_id INT,
    user_id INT NOT NULL,
    description TEXT,
    metadata JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (batch_id) REFERENCES batches(id),
    FOREIGN KEY (user_id) REFERENCES users(id),
    INDEX idx_action_type (action_type),
    INDEX idx_user (user_id),
    INDEX idx_created_at (created_at)
);

-- ================================
-- DEFAULT USERS (NON-ADMIN)
-- Password for all users: admin123
-- Password hash will be updated later if needed
-- ================================

INSERT INTO users (
    username, email, password, role_id,
    branch_name, branch_id,
    service_name, service_id,
    pharmacy_name, pharmacy_id,
    address, district, state, pincode,
    licence_no, is_active
) VALUES

-- Manufacturer
(
    'manufacturer1',
    'manufacturer1@meditrack.com',
    'PLACEHOLDER_HASH',
    (SELECT id FROM roles WHERE role_name = 'manufacturer'),
    'Chennai Manufacturing Unit',
    'MFG001',
    NULL, NULL,
    NULL, NULL,
    'Industrial Estate, Chennai',
    'Chennai',
    'Tamil Nadu',
    '600001',
    NULL,
    TRUE
),

-- Distributor
(
    'distributor1',
    'distributor1@meditrack.com',
    'PLACEHOLDER_HASH',
    (SELECT id FROM roles WHERE role_name = 'distributor'),
    NULL, NULL,
    'South Zone Distribution',
    'DST001',
    NULL, NULL,
    'Warehouse Road, Madurai',
    'Madurai',
    'Tamil Nadu',
    '625001',
    NULL,
    TRUE
),

-- Pharmacy
(
    'pharmacy1',
    'pharmacy1@meditrack.com',
    'PLACEHOLDER_HASH',
    (SELECT id FROM roles WHERE role_name = 'pharmacy'),
    NULL, NULL,
    NULL, NULL,
    'Apollo Pharmacy',
    'PH001',
    'Main Bazaar Street',
    'Madurai',
    'Tamil Nadu',
    '625020',
    'TNPHARM12345',
    TRUE
)
ON DUPLICATE KEY UPDATE username=username;

-- ================================
-- DEFAULT MEDICINES
-- ================================

INSERT INTO medicines (name, description, manufacturer_id) VALUES
(
    'Paracetamol 500mg',
    'Used to treat fever and mild to moderate pain',
    (SELECT id FROM users WHERE username = 'manufacturer1')
),
(
    'Amoxicillin 250mg',
    'Antibiotic used for bacterial infections',
    (SELECT id FROM users WHERE username = 'manufacturer1')
),
(
    'Cetrizine 10mg',
    'Used to relieve allergy symptoms',
    (SELECT id FROM users WHERE username = 'manufacturer1')
)
ON DUPLICATE KEY UPDATE name=name;