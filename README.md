# Medicine Tracking System

A college-level software project for tracking medicines using QR codes with role-based access control.

## Tech Stack

- **Frontend**: React + Bootstrap
- **Backend**: Node.js (Express)
- **Database**: MySQL

## Project Structure

```
medi_track/
├── backend/
│   ├── controllers/
│   ├── services/
│   ├── repositories/
│   ├── routes/
│   ├── config/
│   ├── middleware/
│   ├── app.js
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   │   ├── Admin/
│   │   │   ├── Manufacturer/
│   │   │   ├── Distributor/
│   │   │   └── Pharmacy/
│   │   ├── services/
│   │   ├── routes/
│   │   ├── utils/
│   │   ├── App.js
│   │   └── index.js
│   └── public/
└── database/
    └── schema.sql
```

## Setup Instructions

### 1. Database Setup

**Option A: Using Setup Script (Recommended)**

1. Install MySQL if not already installed
2. First, install backend dependencies (required for setup script):
   ```bash
   cd backend
   npm install
   cd ..
   ```
3. Create `.env` file in backend directory with database credentials:
   ```bash
   cd backend
   cp .env.example .env
   # Edit .env with your MySQL credentials
   cd ..
   ```
4. Run the automated setup script:
   ```bash
   node database/setup.js
   ```
   This will create the database, tables, and set up the admin user automatically.

**Existing database (add role-specific user fields)**  
If you already have the database and want to support manufacturer/distributor/pharmacy details on user creation, run once from project root:
   ```bash
   node database/migrate_user_columns.js
   ```
   (Requires `backend/.env` with DB credentials. Safe to run multiple times.)

**QR code verification for dispatch/receive**  
For consignment QR generation and scan-to-receive, add the transfer payload column (run once from project root):
   ```bash
   node database/migrate_transfer_qr_payload.js
   ```

**Option B: Manual Setup**

1. Install MySQL if not already installed
2. Run the SQL script to create database and tables:
   ```bash
   mysql -u root -p < database/schema.sql
   ```
3. Generate admin password hash:
   ```bash
   cd backend
   npm install
   node ../database/generateAdminHash.js
   ```
4. Update the password in the database using the generated hash

### 2. Backend Setup

1. Navigate to backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create `.env` file (copy from `.env.example`):
   ```bash
   cp .env.example .env
   ```

4. Update `.env` with your database credentials:
   ```
   PORT=5000
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=medi_track
   JWT_SECRET=your_secret_key_change_in_production
   JWT_EXPIRES_IN=24h
   ```

5. Start the server:
   ```bash
   npm start
   ```
   Or for development with auto-reload:
   ```bash
   npm run dev
   ```

### 3. Frontend Setup

1. Navigate to frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

4. The app will open at `http://localhost:3000`

**Note:** When running the frontend you may see "Failed to parse source map" warnings from the `html5-qrcode` package. These are harmless (the package ships source map paths that don't exist in the published build) and do not affect app behavior. The backend must be running on port 5000 for API calls and proxy to work.

## Default Credentials

- **Username**: admin
- **Password**: admin123

(Note: If you used the setup script, the password is already configured. Otherwise, you need to update the password hash manually)

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login

## Features Implemented

✅ Role-based login system
✅ JWT authentication
✅ Role-based routing
✅ Password hashing
✅ Clean architecture (Controller → Service → Repository)

## Next Steps

- Admin module (user management)
- Manufacturer module (medicine registration, batch creation, QR generation)
- Distributor module (orders, transfers, QR verification)
- Pharmacy module (orders, sales, QR verification)
