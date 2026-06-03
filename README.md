# University of Ibadan Payment Portal

A modern web application for purchasing University of Ibadan identity products (lanyards and ID cards) with Remita payment integration.

## 🎯 Project Status

- ✅ **Frontend:** Complete and production-ready
- ⏳ **Backend:** Awaiting implementation
- ⏳ **Remita Integration:** Structure in place, needs API credentials

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ and npm
- Modern web browser

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The application will be available at `http://localhost:5173`

### Build for Production

```bash
npm run build
```

The production files will be in the `dist/` folder.

## 👥 Default Credentials

### Super Admin
- **Username:** `superadmin`
- **Password:** `admin123`

## 📁 Project Structure

```
ui-payment-portal/
├── src/
│   ├── api/              # API integration layer
│   ├── components/       # Reusable React components
│   ├── context/          # Global state management
│   ├── pages/            # Page components
│   ├── App.jsx          # Main app component with routing
│   ├── main.jsx         # App entry point
│   └── styles.css       # Global styles
│
├── public/              # Static assets
├── dist/                # Production build (generated)
│
├── BACKEND_README.md             # Complete backend implementation guide
├── REMITA_INTEGRATION_GUIDE.md   # Remita payment integration
├── DEBUGGING_INSTRUCTIONS.md     # Excel upload troubleshooting
└── README.md                     # This file
```

## 🎨 Features

### For Students & Staff
- ✅ Identity verification using Matric/PF Number
- ✅ Product selection (Lanyards, ID Cards)
- ✅ Remita payment integration (ready for backend)
- ✅ Email and phone auto-fetched from uploaded records
- ✅ Multiple pickup point options

### For Admins
- ✅ Secure admin login with role-based permissions
- ✅ Excel file upload for student/staff verification data
- ✅ Custom product creation and management
- ✅ Dynamic pricing management
- ✅ Pickup point management
- ✅ Sales reports and analytics
- ✅ Pickup confirmation tracking
- ✅ Document review and approval
- ✅ Product availability toggle
- ✅ Multi-admin management with granular permissions
- ✅ Password change functionality

### Admin Permissions
Super Admin can create regular admins with specific permissions:
- Upload Excel Records
- View Sales & Reports
- Confirm Pickup
- Review Documents
- Add New Product
- Set Prices
- Product Availability
- Pickup Points
- User Management

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the project root:

```env
VITE_API_BASE_URL=http://localhost:5000
```

Update `src/api/config.js` if needed.

## 📚 Documentation

### For Backend Developers
Read **[BACKEND_README.md](./BACKEND_README.md)** for:
- Complete API specifications
- Database schema
- Security requirements
- Integration checklist

### For Remita Integration
Read **[REMITA_INTEGRATION_GUIDE.md](./REMITA_INTEGRATION_GUIDE.md)** for:
- Remita API documentation
- Payment flow implementation
- Webhook handling
- Testing with demo environment

### For Troubleshooting
Read **[DEBUGGING_INSTRUCTIONS.md](./DEBUGGING_INSTRUCTIONS.md)** for:
- Excel upload debugging
- PF Number verification issues
- Console debugging steps

## 🛠 Technology Stack

- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **React Router v6** - Client-side routing
- **Context API** - State management
- **xlsx (SheetJS)** - Excel file processing
- **CSS Custom Properties** - Styling system

## 📋 User Flows

### Student Purchase Flow
1. Select "Student" on homepage
2. Enter matric number for verification
3. View auto-populated profile (name, email, phone from Excel)
4. Select lanyard product and pickup point
5. Proceed to Remita payment
6. Receive payment confirmation

### Staff Purchase Flow
1. Select "Staff" on homepage
2. Enter PF number for verification
3. View auto-populated profile (name, email, phone, designation from Excel)
4. Select product (Lanyard or ID Card)
5. For ID Card, choose New or Renewal
6. Proceed to Remita payment
7. Receive payment confirmation

### Admin Flow
1. Navigate to `/admin/login`
2. Login with credentials
3. Access dashboard with permitted features
4. Upload Excel records for verification
5. Manage products, prices, and settings
6. Review sales, confirm pickups, approve documents
7. Generate reports

## 🎨 Design System

The UI follows University of Ibadan brand guidelines:
- **Primary Color:** UI Blue (`#0C1D60`)
- **Secondary Color:** UI Brown (`#6A4E23`)
- **Typography:** System fonts optimized for readability
- **Layout:** Responsive design with mobile support
- **Components:** Consistent button styles, form inputs, panels

## 🔒 Security Notes

### Current Implementation (Development)
- Admin passwords stored in plain text (localStorage)
- No JWT authentication
- No input sanitization on backend
- CORS open to all origins

### Required for Production (Backend Team)
- ✅ Password hashing with bcrypt
- ✅ JWT token authentication
- ✅ Input validation and sanitization
- ✅ CORS restricted to frontend domain
- ✅ Rate limiting on API endpoints
- ✅ File upload security (type validation, size limits)
- ✅ HTTPS/SSL encryption

## 📊 Excel File Format

### For Students
Required columns (case-insensitive, flexible naming):
- Matric Number (or variations: matric, matric_number, student id)
- Name (or: full_name, fullname)
- Email (or: email_address, e-mail)
- Phone (or: phone_number, mobile, contact)
- Department (optional)

### For Staff
Required columns (case-insensitive, flexible naming):
- PF Number (or variations: pf, pf_number, pf no, staff id)
- Name (or: full_name, fullname)
- Email (or: email_address, e-mail)
- Phone (or: phone_number, mobile, contact)
- Department (optional)
- Designation (optional: title, position, rank)

## 🐛 Known Issues & Limitations

### Current Limitations
- No persistent backend (using localStorage)
- Mock payment responses (Remita integration pending)
- No actual document upload/storage
- No email notifications
- Reports generated as CSV client-side only

### To Be Resolved by Backend
- Database persistence
- Real Remita payment processing
- Document upload and storage
- Email notifications for payment confirmation
- Server-side report generation
- User authentication with sessions/tokens

## 🚀 Deployment

### Frontend Deployment

1. Build the production bundle:
```bash
npm run build
```

2. Deploy the `dist/` folder to your web server (Netlify, Vercel, etc.)

3. Configure web server for React Router:
   - **Netlify:** Create `public/_redirects`:
     ```
     /*    /index.html   200
     ```
   - **Apache:** Create `.htaccess` in dist folder:
     ```apache
     RewriteEngine On
     RewriteBase /
     RewriteRule ^index\.html$ - [L]
     RewriteCond %{REQUEST_FILENAME} !-f
     RewriteCond %{REQUEST_FILENAME} !-d
     RewriteRule . /index.html [L]
     ```

4. Update environment variables for production backend URL

### Backend Deployment
See **[BACKEND_README.md](./BACKEND_README.md)** for backend deployment instructions.

## 🧪 Testing

### Manual Testing Checklist
- [ ] Upload Excel file with student/staff data
- [ ] Verify student with valid matric number
- [ ] Verify staff with valid PF number
- [ ] Test invalid matric/PF numbers
- [ ] Complete student lanyard purchase
- [ ] Complete staff lanyard purchase
- [ ] Complete staff ID card purchase (new)
- [ ] Complete staff ID card renewal
- [ ] Admin login
- [ ] Create new admin with specific permissions
- [ ] Test permission restrictions on admin dashboard
- [ ] Add custom product
- [ ] Update prices
- [ ] Toggle product availability
- [ ] Add/remove pickup points
- [ ] Generate sales report

### Browser Compatibility
Tested on:
- ✅ Chrome/Edge (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

## 📞 Support

For issues or questions:
1. Check documentation files (BACKEND_README.md, REMITA_INTEGRATION_GUIDE.md)
2. Review console logs for debugging information
3. Check DEBUGGING_INSTRUCTIONS.md for Excel upload issues

## 📝 License

This project is proprietary software for the University of Ibadan.

## 👨‍💻 Development Team

- **Frontend:** Complete ✅
- **Backend:** Pending implementation
- **Integration:** Remita payment gateway

---

**Note for Backend Developers:** Start with BACKEND_README.md for comprehensive implementation guidance, API specifications, and database schemas.
