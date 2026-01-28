# Easy Deployment Guide - Go Live in 5 Minutes

## Choose Your Platform

### 🚀 **Option 1: Render.com (Recommended for Beginners)**

**Cost:** Free tier available, $7/month paid  
**Pros:** Easiest, free SSL, auto-deploys from GitHub, great free tier  
**Setup Time:** ~5 minutes

#### Steps:

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/enquiry-system.git
   git push -u origin main
   ```

2. **Create Render Account**
   - Go to https://render.com
   - Sign up with GitHub

3. **Deploy**
   - Click "New +" → "Web Service"
   - Connect your GitHub repo
   - Set Name: `enquiry-system`
   - Environment: `Python 3`
   - Build Command: `pip install -r requirements-prod.txt`
   - Start Command: `gunicorn --workers 4 --bind 0.0.0.0:$PORT run:app`
   - Click "Deploy"

4. **Configure Environment Variables** (in Render dashboard)
   - Go to Environment
   - Add these variables:
     ```
     FLASK_ENV = production
     SECRET_KEY = [Generate random: import secrets; secrets.token_hex(32)]
     DEBUG = False
     ```

5. **Your site is LIVE!** 🎉
   - URL: `https://enquiry-system.onrender.com` (or your custom domain)

---

### 🌐 **Option 2: Railway.app**

**Cost:** Free $5/month credit  
**Pros:** Very simple, good free tier  
**Setup Time:** ~5 minutes

#### Steps:

1. Push to GitHub (same as above)

2. Go to https://railway.app
   - Sign up with GitHub
   - Create new project
   - Select "Deploy from GitHub repo"
   - Choose your enquiry-system repo

3. Add Environment Variables
   - Go to Variables tab
   - Add same as Render above

4. Railway auto-deploys! 🚀

---

### ☁️ **Option 3: PythonAnywhere (Great for Learning)**

**Cost:** Free tier available, $5/month paid  
**Pros:** Python-focused, very beginner-friendly  
**Setup Time:** ~10 minutes

#### Steps:

1. Go to https://www.pythonanywhere.com
2. Create account (free tier)
3. Upload your files
4. Create new web app → Flask
5. Configure:
   - Source code: your uploaded directory
   - Working directory: same
   - WSGI file points to your Flask app
6. Reload web app
7. Your URL appears at top: `yourname.pythonanywhere.com`

---

### 💻 **Option 4: DigitalOcean (Best Control, ~$5/month)**

**Cost:** $5/month  
**Pros:** Full server control, professional  
**Setup Time:** ~30 minutes

#### Steps:

1. Create DigitalOcean account: https://www.digitalocean.com
2. Create Droplet:
   - Ubuntu 22.04
   - Basic plan ($5/month)
   - Add your SSH key
3. SSH into your droplet:
   ```bash
   ssh root@YOUR_DROPLET_IP
   ```
4. Run setup script:
   ```bash
   apt update && apt upgrade
   apt install python3-pip python3-venv nginx supervisor
   ```
5. Clone your repo:
   ```bash
   git clone your-repo-url /var/www/enquiry-system
   cd /var/www/enquiry-system
   ```
6. Setup app:
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   pip install -r requirements-prod.txt
   ```
7. Configure Nginx (see Nginx section below)
8. Configure Supervisor (see Supervisor section below)

---

## 🔧 Production Configuration Updates

### Update Your Config for HTTPS

Edit `backend/config.py`:

```python
class ProductionConfig(Config):
    """Production configuration"""
    DEBUG = False
    TESTING = False
    
    # Security
    SESSION_COOKIE_SECURE = True  # Only send over HTTPS
    SESSION_COOKIE_HTTPONLY = True
    SESSION_COOKIE_SAMESITE = 'Strict'
    
    # Update CORS for your domain
    CORS_ORIGINS = [
        "https://yourdomain.com",
        "https://www.yourdomain.com"
    ]
```

### Create Production .env File

Create `.env` file in root:
```
FLASK_ENV=production
SECRET_KEY=your-random-secret-key-here
DEBUG=False
PORT=5000
```

Generate a secure SECRET_KEY:
```python
import secrets
print(secrets.token_hex(32))
```

---

## 🌍 Connect Your Own Domain

### Using Render
1. Go to Settings
2. Custom Domain
3. Add your domain
4. Follow DNS setup instructions
5. Free auto SSL certificate! 🔒

### Using DigitalOcean
1. Buy domain (Namecheap, GoDaddy, etc.)
2. Point nameservers to DigitalOcean
3. Add DNS records in DigitalOcean dashboard
4. Setup SSL with Let's Encrypt (free)

---

## 📱 Access from Any Device

Your app will be accessible:
- ✅ From any computer on internet
- ✅ From any phone/tablet
- ✅ On WiFi or mobile data
- ✅ Across countries

Just share the URL!

---

## 🔐 Security Checklist

Before going live:

- [ ] Change SECRET_KEY from default
- [ ] Set DEBUG=False
- [ ] Set SESSION_COOKIE_SECURE=True
- [ ] Enable HTTPS (all options above provide this)
- [ ] Change admin password
- [ ] Update CORS_ORIGINS to your domain
- [ ] Setup database backups
- [ ] Enable CSRF protection

---

## 🐛 Troubleshooting

### App won't start
```
Check logs in your platform's dashboard
Common: Missing SECRET_KEY or database issues
```

### "Connection refused"
```
Firewall issue. Make sure port 5000 (or 80/443) is open
```

### CORS errors
```
Update CORS_ORIGINS in config.py with your domain
```

### Static files not loading
```
Add to run.py:
from flask import Flask
app = Flask(__name__, static_folder='../frontend', static_url_path='/frontend')
```

---

## 📞 Quick Support

- **Render Help:** https://render.com/docs
- **Railway Help:** https://railway.app/support
- **PythonAnywhere Help:** https://help.pythonanywhere.com
- **DigitalOcean Help:** https://docs.digitalocean.com

**Recommended:** Start with **Render.com** - most beginner-friendly! 🎯
