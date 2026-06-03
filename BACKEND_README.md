# UI Payment Portal - Backend Developer Guide

## Project Overview
This is a React frontend application for the University of Ibadan Identity Products Payment Portal. Students and staff can purchase lanyards and ID cards through Remita payment integration.

## Current Status
✅ **Frontend Complete** - All UI components, routing, state management, and user flows are implemented  
⏳ **Backend Pending** - API integration points are ready and documented  
⏳ **Remita Integration Pending** - Payment flow structure is in place

## Technology Stack

### Frontend (Complete)
- **Framework:** React 18 with Vite
- **Routing:** React Router v6
- **State Management:** React Context API
- **Excel Processing:** xlsx library (SheetJS)
- **Styling:** Custom CSS with UI design system
- **Storage:** localStorage (temporary, should be moved to backend)

### Backend (Your Work)
You need to implement a REST API that handles:
- User verification
- Admin authentication
- Payment processing with Remita
- Data persistence (replace localStorage)
- File uploads and document management

## Project Structure

```
ui-payment-portal/
├── src/
│   ├── api/                    # API client modules (YOUR integration points)
│   │   ├── config.js          # API base URL configuration
│   │   ├── httpClient.js      # HTTP request wrapper
│   │   ├── paymentApi.js      # Remita payment functions
│   │   └── verificationApi.js # User verification functions
│   │
│   ├── context/
│   │   └── AuthContext.jsx    # Global state (move to backend)
│   │
│   ├── components/            # Reusable React components
│   ├── pages/                 # Page components
│   └── styles.css            # Global styles
│
├── REMITA_INTEGRATION_GUIDE.md  # Detailed Remita payment guide
├── DEBUGGING_INSTRUCTIONS.md     # Excel upload debugging
└── BACKEND_README.md            # This file
```

## API Integration Points

### 1. Verification API (`src/api/verificationApi.js`)

#### Upload Verification Files
```javascript
POST /api/verification/upload
Content-Type: multipart/form-data

Request Body:
- files: Excel files (.xlsx, .xls, .csv)

Response:
{
  "students": {
    "matricNumber": {
      "matricNumber": "123456",
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "08012345678",
      "department": "Computer Science"
    }
  },
  "staffs": {
    "pfNumber": {
      "pfNumber": "PF123",
      "name": "Jane Smith",
      "email": "jane@example.com",
      "phone": "08098765432",
      "department": "ICT",
      "designation": "Lecturer"
    }
  }
}
```

#### Verify User Identity
```javascript
POST /api/verification/verify
Content-Type: application/json

Request Body:
{
  "role": "student" | "staff",
  "idValue": "123456" | "PF123"
}

Response:
{
  "ok": true,
  "profile": {
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "08012345678",
    // ... other user fields
  }
}
```

#### Admin Login
```javascript
POST /api/admin/login
Content-Type: application/json

Request Body:
{
  "username": "superadmin",
  "password": "admin123"
}

Response:
{
  "ok": true,
  "token": "jwt-token-here",
  "admin": {
    "id": 1,
    "username": "superadmin",
    "role": "Super Admin",
    "permissions": ["all"]
  }
}
```

### 2. Payment API (`src/api/paymentApi.js`)

See `REMITA_INTEGRATION_GUIDE.md` for complete Remita integration details.

#### Initialize Payment
```javascript
POST /api/payment/initialize
Content-Type: application/json

Request Body:
{
  "amount": 2500,
  "email": "user@example.com",
  "name": "John Doe",
  "phone": "08012345678",
  "idNumber": "123456",
  "userType": "student" | "staff",
  "productType": "lanyard" | "id_card",
  "description": "UI Student Lanyard - 123456",
  "cardMode": "new" | "renewal" | null,
  "pickupPoint": "Student Affairs Division"
}

Response:
{
  "success": true,
  "rrr": "220123456789",
  "paymentUrl": "https://remitademo.net/remita/ecomm/finalize.spa",
  "message": "Payment initialized successfully"
}
```

#### Verify Payment
```javascript
GET /api/payment/verify/:rrr

Response:
{
  "success": true,
  "status": "success" | "pending" | "failed",
  "message": "Payment verified successfully",
  "transaction": {
    "rrr": "220123456789",
    "amount": 2500,
    "status": "success",
    "paidAt": "2026-06-03T10:30:00Z"
  }
}
```

## Database Schema

### Users Table
```sql
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_type ENUM('student', 'staff') NOT NULL,
  id_number VARCHAR(50) UNIQUE NOT NULL, -- Matric or PF number
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(20),
  department VARCHAR(255),
  designation VARCHAR(255), -- For staff only
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### Admins Table
```sql
CREATE TABLE admins (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL,
  permissions JSON, -- ["upload", "sales", "confirm-pickup", etc.]
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_login TIMESTAMP NULL
);
```

### Products Table
```sql
CREATE TABLE products (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  category ENUM('student', 'staff', 'both') NOT NULL,
  description TEXT,
  available BOOLEAN DEFAULT TRUE,
  is_custom BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Transactions Table
```sql
CREATE TABLE transactions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  product_id INT NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  rrr VARCHAR(50) UNIQUE NOT NULL,
  payment_status ENUM('pending', 'success', 'failed') DEFAULT 'pending',
  product_type VARCHAR(50),
  card_mode VARCHAR(20), -- 'new' or 'renewal' for ID cards
  pickup_point VARCHAR(255),
  pickup_confirmed BOOLEAN DEFAULT FALSE,
  pickup_confirmed_at TIMESTAMP NULL,
  pickup_confirmed_by INT NULL, -- Admin ID
  documents_uploaded BOOLEAN DEFAULT FALSE,
  documents_approved BOOLEAN DEFAULT FALSE,
  documents_approved_at TIMESTAMP NULL,
  documents_approved_by INT NULL, -- Admin ID
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (product_id) REFERENCES products(id),
  FOREIGN KEY (pickup_confirmed_by) REFERENCES admins(id),
  FOREIGN KEY (documents_approved_by) REFERENCES admins(id)
);
```

### Pickup Points Table
```sql
CREATE TABLE pickup_points (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) UNIQUE NOT NULL,
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Documents Table
```sql
CREATE TABLE documents (
  id INT PRIMARY KEY AUTO_INCREMENT,
  transaction_id INT NOT NULL,
  document_type VARCHAR(50), -- 'passport', 'id_card', etc.
  file_path VARCHAR(500) NOT NULL,
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (transaction_id) REFERENCES transactions(id) ON DELETE CASCADE
);
```

## Environment Variables

Create a `.env` file in your backend project:

```env
# Server Configuration
PORT=5000
NODE_ENV=production

# Database
DB_HOST=localhost
DB_PORT=3306
DB_NAME=ui_payment_portal
DB_USER=root
DB_PASSWORD=your_password

# JWT Secret
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d

# Remita Configuration
REMITA_MERCHANT_ID=your_merchant_id
REMITA_API_KEY=your_api_key
REMITA_SERVICE_TYPE_ID=your_service_type_id
REMITA_BASE_URL=https://remitademo.net/remita  # Use demo for testing
# REMITA_BASE_URL=https://login.remita.net/remita  # Use this for production

# File Upload
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=5242880  # 5MB in bytes

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:5173
```

## Frontend Configuration

Update `src/api/config.js` to point to your backend:

```javascript
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
```

Create `.env` in frontend root:
```env
VITE_API_BASE_URL=http://localhost:5000
```

## Excel Column Mapping

The frontend expects these column names in uploaded Excel files (case-insensitive, flexible matching):

### Student Columns
- **Matric Number:** "matric", "matric_number", "matric no", "matricno", "student id"
- **Name:** "name", "full_name", "fullname", "student name"
- **Email:** "email", "email_address", "e-mail", "mail"
- **Phone:** "phone", "phone_number", "mobile", "tel", "contact"
- **Department:** "department", "faculty", "unit"

### Staff Columns
- **PF Number:** "pf", "pf_number", "pf no", "pfno", "pf number", "staff id", "employee id"
- **Name:** "name", "full_name", "fullname", "staff name"
- **Email:** "email", "email_address", "e-mail", "mail"
- **Phone:** "phone", "phone_number", "mobile", "tel", "contact"
- **Department:** "department", "faculty", "unit"
- **Designation:** "designation", "title", "position", "rank"

## Current Data Storage (To Be Migrated)

Currently using localStorage for:
- Verification data (students/staff from Excel)
- Verified user session
- Admin session
- Custom products
- Admin list with permissions

**Your Task:** Move all this to database with proper persistence and security.

## Security Considerations

### Must Implement
1. **Password Hashing:** Use bcrypt for admin passwords (currently stored plain text)
2. **JWT Authentication:** Implement token-based auth for admin sessions
3. **Input Validation:** Sanitize all inputs to prevent SQL injection
4. **File Upload Security:** 
   - Validate file types (only .xlsx, .xls, .csv)
   - Scan for malware
   - Limit file size (5MB recommended)
5. **CORS Configuration:** Only allow requests from frontend URL
6. **Rate Limiting:** Prevent abuse of payment and verification endpoints
7. **HTTPS:** Use SSL/TLS in production

## Testing Checklist

### User Flow Testing
- [ ] Upload Excel file with student/staff data
- [ ] Verify student with matric number
- [ ] Verify staff with PF number
- [ ] Purchase student lanyard
- [ ] Purchase staff lanyard
- [ ] Purchase staff ID card (new)
- [ ] Purchase staff ID card (renewal)
- [ ] Complete Remita payment
- [ ] Verify payment status

### Admin Flow Testing
- [ ] Admin login
- [ ] Create new admin with permissions
- [ ] Upload Excel records
- [ ] Set/update prices
- [ ] Add/remove pickup points
- [ ] View sales reports
- [ ] Confirm pickups
- [ ] Review and approve documents
- [ ] Generate reports (CSV export)
- [ ] Manage product availability

## API Response Standards

Use consistent response format:

### Success Response
```json
{
  "success": true,
  "data": { /* response data */ },
  "message": "Operation completed successfully"
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid matric number format",
    "details": { /* additional error info */ }
  }
}
```

### HTTP Status Codes
- 200: Success
- 201: Created
- 400: Bad Request (validation errors)
- 401: Unauthorized (invalid credentials)
- 403: Forbidden (insufficient permissions)
- 404: Not Found
- 500: Internal Server Error

## Development Workflow

1. **Setup Backend Project**
   - Initialize Node.js/Express (or your preferred framework)
   - Setup database connection
   - Configure environment variables

2. **Implement Authentication**
   - Admin login endpoint
   - JWT token generation
   - Auth middleware for protected routes

3. **Implement Verification System**
   - Excel upload and parsing
   - Store users in database
   - Identity verification endpoint

4. **Implement Payment Integration**
   - Follow `REMITA_INTEGRATION_GUIDE.md`
   - Test with Remita demo environment first
   - Implement payment webhook for status updates

5. **Implement Admin Features**
   - Product management
   - Price management
   - Pickup point management
   - Admin user management with permissions
   - Sales reports and analytics

6. **Test Integration**
   - Start frontend: `npm run dev`
   - Start backend on port 5000
   - Test all user flows end-to-end

## Deployment Checklist

### Backend
- [ ] Set all environment variables
- [ ] Use production Remita URL
- [ ] Enable HTTPS
- [ ] Configure CORS for production frontend URL
- [ ] Setup database backups
- [ ] Enable error logging
- [ ] Setup monitoring (uptime, performance)

### Frontend
- [ ] Update `VITE_API_BASE_URL` to production backend URL
- [ ] Build production bundle: `npm run build`
- [ ] Deploy `dist/` folder to web server
- [ ] Configure web server for React Router (handle client-side routing)

## Support and Questions

If you need clarification on any functionality:
1. Review `REMITA_INTEGRATION_GUIDE.md` for payment specifics
2. Check `DEBUGGING_INSTRUCTIONS.md` for Excel upload issues
3. Inspect the frontend code for expected data formats
4. Test the frontend locally to understand user flows

## Key Frontend Files to Review

- `src/context/AuthContext.jsx` - All state management logic
- `src/api/verificationApi.js` - Verification API contract
- `src/api/paymentApi.js` - Payment API contract
- `src/pages/VerifyPage.jsx` - User verification flow
- `src/pages/StudentPurchasePage.jsx` - Student purchase flow
- `src/pages/StaffPurchasePage.jsx` - Staff purchase flow
- `src/pages/SuperAdminPage.jsx` - Complete admin dashboard

## Notes

- Frontend is production-ready and fully functional with mock data
- All UI components work correctly and are styled
- Focus on implementing secure, scalable backend APIs
- Test thoroughly with Remita demo before going live
- Ensure proper error handling and user feedback
- Document any additional endpoints you add

Good luck with the backend implementation! 🚀
