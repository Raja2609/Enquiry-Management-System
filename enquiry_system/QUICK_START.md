# Enquiry Management System - Quick Start Guide

## Installation Steps

### 1. Install Dependencies
```bash
cd backend
pip install -r requirements.txt
```

### 2. Run the Server
```bash
python run.py
```

Server will start at: http://localhost:5000

### 3. Access the System

**Enquiry Form (Public):**
- http://localhost:5000/frontend/enquiry.html

**Admin Dashboard:**
- http://localhost:5000/frontend/dashboard.html
- Login: admin / admin123

## File Structure

```
enquiry_system/
├── backend/
│   ├── app/
│   │   ├── __init__.py (Flask app setup)
│   │   ├── models.py (Database models)
│   │   ├── auth.py (Authentication)
│   │   └── enquiries.py (Enquiry management)
│   ├── config.py (Configuration)
│   ├── run.py (Start server)
│   └── requirements.txt (Dependencies)
├── frontend/
│   ├── login.html
│   ├── enquiry.html
│   ├── dashboard.html
│   └── assets/
│       ├── css/style.css
│       └── js/
│           ├── api.js
│           ├── auth.js
│           ├── enquiry-form.js
│           └── dashboard.js
└── README.md
```

## Features Implemented

✅ Customer Enquiry Form with validation
✅ Admin Dashboard with analytics
✅ Enquiry Management (CRUD operations)
✅ Follow-up Reminder System
✅ User Authentication & Authorization
✅ Role-based Access (Admin/Staff)
✅ Search & Filter functionality
✅ Data Export (CSV & Excel)
✅ Responsive Design
✅ Audit Logging
✅ Toast Notifications
✅ Session Management

## Key Endpoints

### Authentication
- POST /api/auth/login
- POST /api/auth/logout
- GET /api/auth/profile

### Enquiries
- POST /api/enquiries/ (Create)
- GET /api/enquiries/ (List with filters)
- GET /api/enquiries/{id} (Get details)
- PUT /api/enquiries/{id} (Update)
- DELETE /api/enquiries/{id} (Delete)

### Reminders
- POST /api/enquiries/{id}/reminder (Set reminder)
- GET /api/enquiries/reminders/today (Today's reminders)
- GET /api/enquiries/reminders/pending (All pending)
- PUT /api/enquiries/reminders/{id}/complete
- PUT /api/enquiries/reminders/{id}/snooze

### Analytics & Export
- GET /api/enquiries/analytics
- GET /api/enquiries/export/csv
- GET /api/enquiries/export/excel

## Database Schema

### Users Table
- id, username, email, password_hash, role, is_active, created_at, last_login

### Enquiries Table
- id, customer_name, mobile_number, email, enquiry_source, product_service, notes, status
- created_at, last_contact_date, followup_date, followup_completed, created_by, assigned_to

### Reminders Table
- id, enquiry_id, reminder_date, reminder_type, is_notified, is_completed, notes, created_at, notified_at

### Audit Logs Table
- id, enquiry_id, user_id, action, field_name, old_value, new_value, timestamp

## Testing the System

### 1. Create an Enquiry
- Navigate to enquiry.html
- Fill in customer details
- Submit

### 2. Login to Dashboard
- Go to dashboard.html
- Username: admin
- Password: admin123

### 3. View Enquiries
- Click "All Enquiries"
- Search, filter, sort as needed

### 4. Set Reminders
- Click "View" on any enquiry
- Click "Set Reminder"
- Choose date, time, and type

### 5. Check Today's Reminders
- Click "Today's Reminders"
- Mark completed or snooze

### 6. Export Data
- Click "Export" button
- Choose CSV or Excel format

## Security

- Passwords hashed with Werkzeug
- Session-based authentication
- CORS configured
- API endpoint protection
- Audit logging enabled

## Customization

### Change Database
Edit `config.py`:
```python
SQLALCHEMY_DATABASE_URI = 'postgresql://user:pass@localhost/enquiry'
```

### Change Port
```bash
PORT=8000 python run.py
```

### Add New Enquiry Sources
Edit the enquiry form HTML and update the database model.

## Troubleshooting

**Port 5000 already in use:**
```bash
PORT=8000 python run.py
```

**Module not found:**
```bash
pip install -r requirements.txt
```

**Database locked:**
Delete `enquiry_system.db` and restart

## Next Steps

1. Customize branding and colors
2. Add email notifications
3. Integrate SMS reminders
4. Add more analytics reports
5. Deploy to production server
6. Set up SSL/HTTPS
7. Configure backup strategy

---
Ready to use! Start with running `python run.py` in the backend directory.
