# Deployment Guide - Enquiry Management System

## Table of Contents
1. [Local Development](#local-development)
2. [Production Deployment](#production-deployment)
3. [Configuration](#configuration)
4. [Database](#database)
5. [Troubleshooting](#troubleshooting)

---

## Local Development

### Prerequisites
- Python 3.8 or higher
- pip (Python package manager)
- Git (optional)

### Quick Setup (Windows)
1. Run the setup script:
   ```bash
   setup.bat
   ```

### Quick Setup (Mac/Linux)
1. Run the setup script:
   ```bash
   chmod +x setup.sh
   ./setup.sh
   ```

### Manual Setup
1. Navigate to backend directory:
   ```bash
   cd backend
   ```

2. Create virtual environment:
   ```bash
   python -m venv venv
   ```

3. Activate virtual environment:
   ```bash
   # Windows
   venv\Scripts\activate
   
   # Mac/Linux
   source venv/bin/activate
   ```

4. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

5. Create .env file:
   ```bash
   copy .env.example .env  # Windows
   cp .env.example .env    # Mac/Linux
   ```

6. Run the server:
   ```bash
   python run.py
   ```

Server will be available at: `http://localhost:5000`

### Access the Application
- **Home:** http://localhost:5000/frontend/index.html
- **Enquiry Form:** http://localhost:5000/frontend/enquiry.html
- **Admin Dashboard:** http://localhost:5000/frontend/dashboard.html
- **Login:** http://localhost:5000/frontend/login.html

---

## Production Deployment

### Pre-Production Checklist
- [ ] Update `SECRET_KEY` in config.py
- [ ] Change admin password
- [ ] Set `DEBUG = False` in config.py
- [ ] Configure CORS origins
- [ ] Set up SSL/TLS certificate
- [ ] Configure database backup strategy
- [ ] Set up logging
- [ ] Review security settings
- [ ] Test all functionality

### Using Gunicorn (Recommended)

1. Install Gunicorn:
   ```bash
   pip install gunicorn
   ```

2. Run with Gunicorn:
   ```bash
   gunicorn --workers 4 --bind 0.0.0.0:5000 run:app
   ```

3. For production with multiple workers:
   ```bash
   gunicorn --workers 8 --worker-class sync --bind 0.0.0.0:5000 --timeout 120 run:app
   ```

### Using Nginx (Reverse Proxy)

1. Install Nginx:
   ```bash
   # Ubuntu/Debian
   sudo apt-get install nginx
   
   # Mac
   brew install nginx
   ```

2. Create Nginx config (`/etc/nginx/sites-available/enquiry`):
   ```nginx
   upstream enquiry_app {
       server 127.0.0.1:5000;
   }

   server {
       listen 80;
       server_name your-domain.com;

       location / {
           proxy_pass http://enquiry_app;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
       }

       location /static/ {
           alias /path/to/enquiry_system/frontend/assets/;
       }
   }
   ```

3. Enable the site:
   ```bash
   sudo ln -s /etc/nginx/sites-available/enquiry /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo service nginx restart
   ```

### Docker Deployment

1. Create `Dockerfile`:
   ```dockerfile
   FROM python:3.10-slim
   
   WORKDIR /app
   
   COPY requirements.txt .
   RUN pip install -r requirements.txt
   
   COPY . .
   
   EXPOSE 5000
   CMD ["gunicorn", "--bind", "0.0.0.0:5000", "backend.run:app"]
   ```

2. Create `docker-compose.yml`:
   ```yaml
   version: '3.8'
   
   services:
     enquiry-app:
       build: .
       ports:
         - "5000:5000"
       environment:
         - FLASK_ENV=production
         - SECRET_KEY=your-secret-key
       volumes:
         - ./backend:/app/backend
   ```

3. Run with Docker:
   ```bash
   docker-compose up
   ```

### SSL/TLS with Let's Encrypt

1. Install Certbot:
   ```bash
   sudo apt-get install certbot python3-certbot-nginx
   ```

2. Get certificate:
   ```bash
   sudo certbot certonly --nginx -d your-domain.com
   ```

3. Update Nginx config:
   ```nginx
   server {
       listen 443 ssl http2;
       server_name your-domain.com;
       
       ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
       ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;
       
       # ... rest of config
   }
   
   # Redirect HTTP to HTTPS
   server {
       listen 80;
       server_name your-domain.com;
       return 301 https://$server_name$request_uri;
   }
   ```

---

## Configuration

### Environment Variables

Create `.env` file in the `backend` directory:
```bash
FLASK_ENV=production          # development or production
SECRET_KEY=your-secure-key    # CHANGE THIS!
PORT=5000                     # Server port
DEBUG=False                   # Disable debug in production
```

### Database Configuration

#### SQLite (Default)
Already configured. Database file: `enquiry_system.db`

#### PostgreSQL
1. Update `config.py`:
   ```python
   SQLALCHEMY_DATABASE_URI = 'postgresql://user:password@localhost/enquiry_db'
   ```

2. Install psycopg2:
   ```bash
   pip install psycopg2-binary
   ```

#### MySQL
1. Update `config.py`:
   ```python
   SQLALCHEMY_DATABASE_URI = 'mysql+pymysql://user:password@localhost/enquiry_db'
   ```

2. Install PyMySQL:
   ```bash
   pip install PyMySQL
   ```

### CORS Configuration

Edit `config.py`:
```python
CORS_ORIGINS = [
    "http://localhost:5000",
    "https://your-domain.com",
    "https://www.your-domain.com"
]
```

### Session Configuration

Edit `config.py`:
```python
PERMANENT_SESSION_LIFETIME = timedelta(days=7)  # Session duration
SESSION_REFRESH_EACH_REQUEST = True              # Refresh on each request
```

---

## Database

### Backup Strategy

1. **Automated Backup (Linux/Mac):**
   ```bash
   # Add to crontab (daily backup at 2 AM)
   0 2 * * * cp /path/to/enquiry_system.db /path/to/backups/enquiry_$(date +\%Y\%m\%d).db
   ```

2. **Manual Backup:**
   ```bash
   cp backend/enquiry_system.db backups/enquiry_system_backup.db
   ```

### Database Maintenance

1. **Vacuum (SQLite):**
   ```bash
   sqlite3 backend/enquiry_system.db "VACUUM;"
   ```

2. **Reset Database:**
   ```bash
   rm backend/enquiry_system.db
   python backend/run.py  # Creates fresh database
   ```

### Restore from Backup

```bash
cp backups/enquiry_system_backup.db backend/enquiry_system.db
```

---

## Monitoring

### Log Files

1. **Application Logs:**
   ```bash
   # Using Gunicorn with logging
   gunicorn --access-logfile /var/log/enquiry/access.log \
            --error-logfile /var/log/enquiry/error.log \
            --bind 0.0.0.0:5000 run:app
   ```

2. **Systemd Journal:**
   ```bash
   journalctl -u enquiry-app -f  # Follow logs
   ```

### Health Check

```bash
curl http://localhost:5000/health
# Response: {"status": "healthy"}
```

### Performance Monitoring

Use tools like:
- **New Relic** - APM monitoring
- **DataDog** - Infrastructure monitoring
- **Sentry** - Error tracking

---

## Troubleshooting

### Issue: "Port 5000 already in use"

**Solution:**
```bash
# Find process using port 5000
lsof -i :5000  # Mac/Linux
netstat -ano | findstr :5000  # Windows

# Kill the process
kill -9 <PID>  # Mac/Linux
taskkill /PID <PID> /F  # Windows

# Or use different port
PORT=8000 python run.py
```

### Issue: "Module not found"

**Solution:**
```bash
# Ensure virtual environment is activated
source venv/bin/activate  # Mac/Linux
venv\Scripts\activate      # Windows

# Reinstall dependencies
pip install -r requirements.txt
```

### Issue: "Database locked"

**Solution:**
```bash
# Delete corrupted database
rm backend/enquiry_system.db

# Restart application
python run.py
```

### Issue: "Can't connect to database"

**Solution:**
1. Check database file exists: `backend/enquiry_system.db`
2. Check database permissions: `chmod 644 backend/enquiry_system.db`
3. Check config.py database URI
4. Restart application

### Issue: "CORS errors in browser"

**Solution:**
1. Check CORS_ORIGINS in config.py
2. Ensure your domain is included
3. Check browser console for exact error
4. Restart Flask server

### Issue: "Memory usage keeps increasing"

**Solution:**
1. Check for memory leaks in code
2. Limit Gunicorn worker lifetime:
   ```bash
   gunicorn --worker-class sync --max-requests 1000 \
            --max-requests-jitter 100 run:app
   ```
3. Monitor with: `top` (Linux/Mac) or Task Manager (Windows)

---

## Performance Optimization

### Frontend
- Minify CSS/JavaScript
- Enable browser caching
- Use CDN for static files
- Compress images

### Backend
- Use connection pooling
- Enable query caching
- Use indexes on frequently queried columns
- Monitor slow queries

### Database
```sql
-- Create indexes for common queries
CREATE INDEX idx_enquiry_created_at ON enquiries(created_at DESC);
CREATE INDEX idx_enquiry_mobile ON enquiries(mobile_number);
CREATE INDEX idx_reminder_date ON reminders(reminder_date);
CREATE INDEX idx_reminder_completed ON reminders(is_completed);
```

---

## Security Hardening

1. **HTTPS Only:**
   - Install SSL certificate
   - Redirect HTTP to HTTPS
   - Set HSTS header

2. **Headers Security:**
   ```nginx
   add_header X-Frame-Options "SAMEORIGIN" always;
   add_header X-Content-Type-Options "nosniff" always;
   add_header X-XSS-Protection "1; mode=block" always;
   add_header Referrer-Policy "strict-origin-when-cross-origin" always;
   ```

3. **Password Policy:**
   - Enforce strong passwords
   - Implement password expiration
   - Enable 2FA (future enhancement)

4. **Rate Limiting:**
   ```python
   from flask_limiter import Limiter
   limiter = Limiter(app, key_func=lambda: request.remote_addr)
   
   @app.route('/api/auth/login')
   @limiter.limit("5 per minute")
   def login():
       pass
   ```

---

## Support & Maintenance

### Regular Tasks
- [ ] Check for security updates
- [ ] Monitor database size
- [ ] Review access logs
- [ ] Update dependencies (monthly)
- [ ] Test backup restoration
- [ ] Review audit logs

### Update Procedure
```bash
# Backup first
cp backend/enquiry_system.db backups/backup_$(date +%Y%m%d).db

# Update dependencies
pip install -r requirements.txt --upgrade

# Test locally
python run.py

# Deploy to production
```

---

## Additional Resources

- Flask Documentation: https://flask.palletsprojects.com/
- SQLAlchemy Documentation: https://docs.sqlalchemy.org/
- Gunicorn Documentation: https://docs.gunicorn.org/
- Nginx Documentation: https://nginx.org/en/docs/

---

**Last Updated:** January 2026
**Version:** 1.0.0
