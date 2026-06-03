# Remita Payment Integration Guide for Backend Developer

This document outlines the payment integration structure for the UI Identity Products Portal. The frontend has been prepared for Remita payment integration.

## Frontend Implementation Status

✅ **Completed:**
- Payment API service layer created (`src/api/paymentApi.js`)
- Student purchase page updated with Remita payment flow
- Staff purchase page updated with Remita payment flow
- Full user information display from Excel data
- Email and phone collection before payment
- Payment reference (RRR) handling
- Mock payment flow for development/testing

## Backend API Endpoints Needed

### 1. Initialize Payment
**Endpoint:** `POST /api/payment/initialize`

**Request Body:**
```json
{
  "amount": 2500,
  "email": "student@example.com",
  "name": "John Doe",
  "phone": "08012345678",
  "idNumber": "220123",
  "userType": "student",
  "productType": "lanyard",
  "cardMode": "new",
  "description": "UI Student Lanyard - 220123",
  "pickupPoint": "Student Affairs Division"
}
```

**Expected Response:**
```json
{
  "success": true,
  "rrr": "270007777777",
  "paymentUrl": "https://remitademo.net/remita/ecomm/init.reg",
  "message": "Payment initialized successfully"
}
```

**Remita Integration Steps:**
1. Generate RRR using Remita API
2. Store payment record in database with status "pending"
3. Return RRR and payment URL to frontend
4. Frontend will redirect user to Remita payment page

---

### 2. Verify Payment
**Endpoint:** `GET /api/payment/verify/:rrr`

**Expected Response:**
```json
{
  "success": true,
  "status": "completed",
  "amount": 2500,
  "transactionId": "TXN123456",
  "message": "Payment successful"
}
```

**Status Values:**
- `pending` - Payment not yet made
- `completed` - Payment successful
- `failed` - Payment failed
- `cancelled` - Payment cancelled by user

---

### 3. Payment History (Optional)
**Endpoint:** `GET /api/payment/history/:idNumber`

**Expected Response:**
```json
{
  "success": true,
  "payments": [
    {
      "id": 1,
      "rrr": "270007777777",
      "amount": 2500,
      "productType": "lanyard",
      "status": "completed",
      "date": "2026-06-03T10:30:00Z"
    }
  ]
}
```

---

### 4. Submit Payment Details
**Endpoint:** `POST /api/payment/submit`

**Request Body:**
```json
{
  "rrr": "270007777777",
  "idNumber": "220123",
  "userType": "student",
  "productType": "lanyard",
  "pickupPoint": "Student Affairs Division",
  "email": "student@example.com",
  "phone": "08012345678"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Payment details submitted successfully"
}
```

---

## Remita Configuration Requirements

### Credentials Needed:
1. **Merchant ID** - Your Remita merchant identifier
2. **API Key** - Remita API key
3. **Service Type ID** - Service type identifier
4. **API Hash** - For request signing

### Remita API Documentation:
- Production: https://remita.net
- Demo/Test: https://remitademo.net
- Documentation: https://www.remita.net/developers/

---

## Payment Flow

### Student/Staff Purchase Flow:
```
1. User verifies identity (matric/PF number)
   ↓
2. User sees full profile information from Excel
   ↓
3. User enters email and phone number
   ↓
4. User clicks "Proceed to Pay with Remita"
   ↓
5. Frontend calls /api/payment/initialize
   ↓
6. Backend generates RRR via Remita API
   ↓
7. Backend returns RRR and payment URL
   ↓
8. Frontend redirects to Remita payment page
   ↓
9. User completes payment on Remita
   ↓
10. Remita redirects back with transaction status
    ↓
11. Frontend calls /api/payment/verify/:rrr
    ↓
12. Backend verifies with Remita and updates database
    ↓
13. User sees payment confirmation
```

---

## Database Schema Suggestion

### payments table:
```sql
CREATE TABLE payments (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  rrr VARCHAR(50) UNIQUE NOT NULL,
  id_number VARCHAR(50) NOT NULL,
  user_type ENUM('student', 'staff') NOT NULL,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  product_type VARCHAR(50) NOT NULL,
  card_mode VARCHAR(20),
  amount DECIMAL(10, 2) NOT NULL,
  pickup_point VARCHAR(255),
  status ENUM('pending', 'completed', 'failed', 'cancelled') DEFAULT 'pending',
  transaction_id VARCHAR(100),
  remita_response TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  payment_date TIMESTAMP NULL,
  
  INDEX idx_id_number (id_number),
  INDEX idx_rrr (rrr),
  INDEX idx_status (status)
);
```

---

## Environment Variables

Add these to your `.env` file:

```env
# Remita Configuration
REMITA_MERCHANT_ID=your_merchant_id
REMITA_API_KEY=your_api_key
REMITA_SERVICE_TYPE_ID=your_service_type_id
REMITA_API_HASH=your_api_hash
REMITA_BASE_URL=https://remitademo.net  # Use production URL in production
REMITA_CALLBACK_URL=https://yourdomain.com/api/payment/callback

# Application URLs
FRONTEND_URL=http://localhost:5174
PAYMENT_SUCCESS_URL=http://localhost:5174/payment/success
PAYMENT_FAILED_URL=http://localhost:5174/payment/failed
```

---

## Security Considerations

1. **Validate all payment data** before sending to Remita
2. **Verify payment status** with Remita before marking as completed
3. **Store transaction logs** for audit purposes
4. **Use HTTPS** for all API communications
5. **Implement rate limiting** on payment endpoints
6. **Validate webhook/callback signatures** from Remita
7. **Never expose API keys** in frontend code

---

## Testing

### Test Mode:
Use Remita demo environment for testing:
- Base URL: `https://remitademo.net`
- Test cards and credentials provided by Remita documentation

### Production Mode:
- Switch to production base URL
- Use actual merchant credentials
- Test with small amounts first

---

## Frontend Files Modified

1. `src/api/paymentApi.js` - Payment API service
2. `src/pages/StudentPurchasePage.jsx` - Student payment flow
3. `src/pages/StaffPurchasePage.jsx` - Staff payment flow

---

## Next Steps for Backend Developer

1. ✅ Set up Remita merchant account
2. ✅ Implement `/api/payment/initialize` endpoint
3. ✅ Implement `/api/payment/verify/:rrr` endpoint
4. ✅ Set up webhook/callback for Remita payment status
5. ✅ Create database tables for payment tracking
6. ✅ Test payment flow in demo environment
7. ✅ Deploy to production
8. ✅ Update frontend `.env` with actual API base URL

---

## Support Contacts

- **Frontend Developer:** [Your Contact]
- **Remita Support:** support@remita.net
- **Remita Documentation:** https://www.remita.net/developers/

---

## Notes

- The frontend is currently using mock responses for development
- All payment functions are ready for backend API integration
- User information is pulled from uploaded Excel files
- Payment button will redirect to Remita when backend API is ready
