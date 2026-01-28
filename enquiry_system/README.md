# Enquiry Management System

A comprehensive, responsive, and secure web-based Enquiry Management System for small businesses to capture, manage, and track customer enquiries and schedule call follow-up reminders.

## Features

### 1. Enquiry Form (Frontend)
- Customer Name (required)
- Mobile Number (required, validated)
- Email (optional)
- Enquiry Source (Walk-in, Phone, WhatsApp, Website, Reference)
- Product/Service Interested
- Notes/Remarks
- Auto-save enquiry date & time
- Input validation

### 2. Enquiry Management Panel
- View all enquiries in a table
- Search by name or mobile number
- Filter by:
  - Status (New, Contacted, Follow-up, Converted, Lost)
  - Date range
  - Enquiry source
- Sort by newest, oldest, or pending follow-ups
- Responsive table with pagination

### 3. Call Reminder System
- Set follow-up date & time for each enquiry
- Today's Follow-ups section
- Pending reminders tracking
- Options:
  - Mark as completed
  - Reschedule/Snooze reminder
- Browser notifications support

### 4. Dashboard Analytics
- Total enquiries count
- Pending follow-ups count
- Today's call reminders count
- Conversion statistics
- Enquiries by source breakdown
- Status distribution

### 5. Call & Contact Actions
- Click-to-call button (tel: link)
- WhatsApp follow-up button (wa.me: link)
- Auto-update last contact date
- Contact history tracking

### 6. Data Management
- Secure SQLite database
- Role-based access (Admin, Staff)
- Persistent data storage
- Export to Excel (.xlsx)
- Export to CSV
- Audit log for updates

### 7. Authentication & Security
- Login system with role-based access
- Encrypted passwords (Werkzeug security)
- Secure API endpoints with Flask-Login
- Session management with configurable lifetime
- User management (Admin only)

### 8. UI/UX Features
- Fully responsive design (mobile, tablet, desktop)
- Clean, professional dashboard
- Fast loading pages
- Intuitive navigation
- Toast notifications
- Modal dialogs
- Responsive sidebar navigation

## Project Structure

```
enquiry_system/
├── backend/
│   ├── app/
│   │   ├── __init__.py          # Flask app factory
│   │   ├── models.py            # Database models
│   │   ├── auth.py              # Authentication routes
│   │   └── enquiries.py         # Enquiry routes
│   ├── config.py                # Configuration
│   ├── run.py                   # Run server
│   └── requirements.txt         # Python dependencies
├── frontend/
│   ├── login.html               # Login page
│   ├── enquiry.html             # Enquiry form page
│   ├── dashboard.html           # Admin dashboard
│   ├── assets/
│   │   ├── css/
│   │   │   └── style.css        # Main stylesheet
│   │   └── js/
│   │       ├── api.js           # API utilities
│   │       ├── auth.js          # Auth logic
│   │       ├── enquiry-form.js  # Form logic
│   │       └── dashboard.js     # Dashboard logic
└── README.md                    # This file
```

## Installation & Setup

### Prerequisites
- Python 3.8+
- pip (Python package manager)

### Backend Setup

1. **Navigate to the backend directory:**
   ```bash
   cd backend
   ```

2. **Create a virtual environment (recommended):**
   ```bash
   python -m venv venv
   ```
   
   On Windows:
   ```bash
   venv\Scripts\activate
   ```
   
   On macOS/Linux:
   ```bash
   source venv/bin/activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Run the Flask server:**
   ```bash
   python run.py
   ```
   
   The server will start at `http://localhost:5000`

### Frontend Setup

1. **Open a web browser and navigate to:**
   - Enquiry Form: `http://localhost:5000/frontend/enquiry.html`
   - Login: `http://localhost:5000/frontend/login.html`
   - Dashboard: `http://localhost:5000/frontend/dashboard.html`

   Or if serving files separately:
   - Use a simple HTTP server in the `frontend` directory
   - Example: `python -m http.server 8000`

## Default Credentials

For the demo, use these credentials:
- **Username:** `admin`
- **Password:** `admin123`

> **Important:** Change these credentials in production!

## Database

The system uses SQLite for data persistence:
- Database file: `enquiry_system.db` (created automatically)
- Location: Backend root directory

### Tables
- `users` - User accounts and roles
- `enquiries` - Customer enquiries
- `reminders` - Follow-up reminders
- `audit_logs` - Change tracking

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/profile` - Get current user
- `GET /api/auth/check-session` - Check session status
- `POST /api/auth/register` - Create user (Admin only)
- `GET /api/auth/users` - List users (Admin only)
- `PUT /api/auth/users/<id>` - Update user (Admin only)
- `DELETE /api/auth/users/<id>` - Delete user (Admin only)

### Enquiries
- `POST /api/enquiries/` - Create enquiry
- `GET /api/enquiries/` - List enquiries
- `GET /api/enquiries/<id>` - Get enquiry details
- `PUT /api/enquiries/<id>` - Update enquiry
- `DELETE /api/enquiries/<id>` - Delete enquiry (Admin only)

### Reminders
- `POST /api/enquiries/<id>/reminder` - Set reminder
- `GET /api/enquiries/reminders/today` - Get today's reminders
- `GET /api/enquiries/reminders/pending` - Get pending reminders
- `PUT /api/enquiries/reminders/<id>/complete` - Mark as completed
- `PUT /api/enquiries/reminders/<id>/snooze` - Snooze reminder

### Analytics & Export
- `GET /api/enquiries/analytics` - Get dashboard analytics
- `GET /api/enquiries/export/csv` - Export to CSV
- `GET /api/enquiries/export/excel` - Export to Excel

## Configuration

Edit `backend/config.py` to configure:
- Database URI
- Secret key
- Session lifetime
- CORS origins
- Debug mode

### Environment Variables
```bash
export FLASK_ENV=development  # or production
export SECRET_KEY=your-secret-key
export PORT=5000
export DEBUG=True
```

## Usage

### For Customers
1. Navigate to the Enquiry Form page
2. Fill in all required fields (Name, Mobile, Product/Service, Source)
3. Optionally add email and notes
4. Click "Submit Enquiry"
5. System will confirm submission

### For Admin/Staff
1. Login with credentials
2. Access Dashboard for overview and analytics
3. View All Enquiries to manage customer data
4. Set follow-up reminders for each enquiry
5. Check Today's Reminders for daily follow-ups
6. Export enquiry data as needed
7. Manage users (Admin only)

## Security Features

1. **Password Security**
   - Encrypted password hashing using Werkzeug
   - Passwords never stored in plain text

2. **Session Management**
   - Configurable session lifetime
   - Session refresh support
   - Logout functionality

3. **Access Control**
   - Role-based access (Admin/Staff)
   - Protected API endpoints
   - User authentication required

4. **CORS**
   - Configured for security
   - Origin validation

5. **Audit Logging**
   - Tracks all enquiry changes
   - Records user actions
   - Timestamp tracking

## Responsive Design

The system is fully responsive with breakpoints for:
- **Desktop:** ≥1024px - Full layout with sidebar
- **Tablet:** 768px - 1023px - Collapsible sidebar
- **Mobile:** <768px - Hamburger menu, single column layout

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Performance Optimization

- Lightweight CSS and JavaScript
- Efficient database queries with pagination
- API response compression
- Client-side caching where applicable
- Lazy loading of data

## Troubleshooting

### Server won't start
- Check if port 5000 is available
- Verify Python version (3.8+)
- Check for missing dependencies: `pip install -r requirements.txt`

### Database errors
- Delete `enquiry_system.db` to reset
- Check database file permissions
- Verify SQLite installation

### API errors
- Check CORS configuration
- Verify correct API endpoints
- Check browser console for errors
- Ensure backend server is running

### Login issues
- Verify admin credentials
- Clear browser cache/cookies
- Check session settings in config
- Verify SECRET_KEY configuration

## Future Enhancements

- SMS reminders integration
- Email reminders with SMTP
- Advanced reporting and analytics
- Customer portal
- API rate limiting
- Two-factor authentication
- File attachments for enquiries
- Custom fields and workflows
- Integration with CRM systems

## License

This project is provided as-is for business use.

## Support

For issues or questions, refer to the documentation or contact your system administrator.

## Development Notes

- Backend: Flask with SQLAlchemy ORM
- Frontend: Vanilla JavaScript (no framework)
- Database: SQLite
- Authentication: Flask-Login
- API Style: RESTful

---

**Version:** 1.0.0
**Last Updated:** January 2026
