# 🚀 Barline Deployment Guide for VPS 82.25.105.18

## Overview
Deploy Barline project to `/var/www/barline/` with access at `http://82.25.105.18/barline/`

**Configuration:**
- VPS IP: 82.25.105.18
- URL Path: /barline/
- Backend Port: 8002
- Project Directory: /var/www/barline/
- Service Name: barline

**Existing Projects (DO NOT TOUCH):**
- `/charts/` → port 8001
- `/heatmap/` → static + /api/ on port 8000
- Root `/` → redirects to /charts/

---

## 📋 Prerequisites on VPS

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install required packages
sudo apt install -y python3.11 python3.11-venv python3-pip nginx git

# Verify installations
python3 --version  # Should be 3.10+
nginx -v
```

---

## 📦 Step 1: Build Frontend Locally (On Windows)

**On your local machine (Windows):**

```powershell
# Navigate to project
cd D:\Bar-Line

# Install dependencies (if not done)
npm install

# Build for production
npm run build

# Verify dist folder was created
ls dist
```

The `dist/` folder will contain your production-ready frontend files.

---

## 📤 Step 2: Transfer Files to VPS

**Option A: Using SCP (from Windows PowerShell):**

```powershell
# Create a deployment package
Compress-Archive -Path backend,dist,deployment -DestinationPath barline-deploy.zip

# Transfer to VPS (replace with your SSH key or use password)
scp barline-deploy.zip root@82.25.105.18:/tmp/

# SSH into VPS
ssh root@82.25.105.18
```

**Option B: Using Git (if your repo is on GitHub/GitLab):**

```bash
# On VPS
cd /var/www
sudo git clone <your-repo-url> barline
cd barline
```

---

## 🔧 Step 3: Setup on VPS

**SSH into your VPS:**

```bash
ssh root@82.25.105.18
```

**Extract and setup files:**

```bash
# If you used SCP method
cd /tmp
unzip barline-deploy.zip -d /var/www/barline

# Or if files already in /var/www/barline
cd /var/www/barline

# Make deployment script executable
chmod +x deployment/deploy.sh

# Run deployment script (as root or with sudo)
sudo ./deployment/deploy.sh
```

The script will:
- Create necessary directories
- Set up Python virtual environment
- Install dependencies
- Install systemd service
- Set correct permissions
- Start the service

---

## 🌐 Step 4: Configure Nginx

**Edit your existing Nginx config:**

```bash
sudo nano /etc/nginx/sites-available/combined
```

**Add the following locations AFTER `/charts/` block and BEFORE catch-all `/`:**

```nginx
    # Barline Frontend - Serve static files
    location /barline/ {
        alias /var/www/barline/dist/;
        try_files $uri $uri/ /barline/index.html;
        
        # Cache static assets
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
            alias /var/www/barline/dist/;
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }

    # Barline API - Proxy to FastAPI backend on port 8002
    location /barline/api/ {
        proxy_pass http://127.0.0.1:8002/api/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 300s;
        proxy_connect_timeout 75s;
    }
```

**Full Nginx config order should be:**

```nginx
server {
    listen 80;
    server_name 82.25.105.18;

    # Root redirect to /charts/
    location = / {
        return 301 /charts/;
    }

    # Charts project (existing - don't touch)
    location /charts/ {
        proxy_pass http://127.0.0.1:8001/;
        # ... existing config ...
    }

    # Heatmap API (existing - don't touch)
    location /api/ {
        proxy_pass http://127.0.0.1:8000/api/;
        # ... existing config ...
    }

    # Heatmap frontend (existing - don't touch)
    location /heatmap/ {
        alias /var/www/heatmap/;
        # ... existing config ...
    }

    # NEW: Barline project
    location /barline/ {
        alias /var/www/barline/dist/;
        try_files $uri $uri/ /barline/index.html;
    }

    location /barline/api/ {
        proxy_pass http://127.0.0.1:8002/api/;
        # ... config from above ...
    }

    # Catch-all for heatmap (existing - keep at end)
    location / {
        root /var/www/heatmap;
        # ... existing config ...
    }
}
```

**Test and reload Nginx:**

```bash
# Test configuration
sudo nginx -t

# If test passes, reload Nginx
sudo systemctl reload nginx
```

---

## ✅ Step 5: Verify Deployment

**Check backend service:**

```bash
# Check service status
sudo systemctl status barline

# View live logs
sudo journalctl -u barline -f

# Test API directly
curl http://127.0.0.1:8002/api/indices
```

**Test from browser:**

1. Open: `http://82.25.105.18/barline/`
2. Select an index (e.g., "N50")
3. Chart should load with data

**Check logs if issues:**

```bash
# Backend logs
sudo tail -f /var/log/barline/access.log
sudo tail -f /var/log/barline/error.log

# Systemd logs
sudo journalctl -u barline --no-pager -n 100

# Nginx logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

---

## 🔄 Updating the Application

**To update after code changes:**

```bash
# On local Windows machine - rebuild frontend
cd D:\Bar-Line
npm run build

# Transfer new dist folder to VPS
scp -r dist root@82.25.105.18:/var/www/barline/

# On VPS - restart backend if needed
sudo systemctl restart barline
```

**To update backend only:**

```bash
# Transfer backend files
scp -r backend root@82.25.105.18:/var/www/barline/

# On VPS - restart service
sudo systemctl restart barline
```

---

## 🛠️ Useful Commands

```bash
# Service management
sudo systemctl start barline       # Start service
sudo systemctl stop barline        # Stop service
sudo systemctl restart barline     # Restart service
sudo systemctl status barline      # Check status
sudo systemctl enable barline      # Enable on boot
sudo systemctl disable barline     # Disable on boot

# View logs
sudo journalctl -u barline -f                    # Live logs
sudo journalctl -u barline --since "1 hour ago"  # Recent logs
sudo journalctl -u barline --no-pager -n 50      # Last 50 lines

# Check ports
sudo netstat -tlnp | grep :8002    # Check if port 8002 is listening
curl http://127.0.0.1:8002/health  # Health check endpoint

# Nginx
sudo nginx -t                      # Test config
sudo systemctl reload nginx        # Reload config
sudo systemctl restart nginx       # Restart nginx
```

---

## 🐛 Troubleshooting

### Issue: Service won't start

```bash
# Check detailed logs
sudo journalctl -u barline -n 100 --no-pager

# Check if port is already in use
sudo netstat -tlnp | grep :8002

# Verify Python environment
source /var/www/barline/.venv/bin/activate
python -c "import fastapi; print(fastapi.__version__)"
```

### Issue: 404 Not Found at /barline/

- Check Nginx config: `sudo nginx -t`
- Verify dist folder exists: `ls -la /var/www/barline/dist/`
- Check Nginx error log: `sudo tail -f /var/log/nginx/error.log`

### Issue: API calls fail

- Check if backend is running: `sudo systemctl status barline`
- Test API directly: `curl http://127.0.0.1:8002/api/indices`
- Check firewall: `sudo ufw status`
- Verify Nginx proxy config

### Issue: Database errors

- Check if database file exists: `ls -la /var/www/barline/backend/financial_dashboard.db`
- Verify permissions: `sudo chown -R www-data:www-data /var/www/barline/`

---

## 📝 Files Created

```
deployment/
├── barline.service              # Systemd service file
├── nginx-barline-location.conf  # Nginx configuration snippet
├── deploy.sh                    # Automated deployment script
└── DEPLOYMENT.md                # This file
```

---

## 🎯 Quick Deploy Checklist

- [ ] Build frontend locally: `npm run build`
- [ ] Transfer files to VPS
- [ ] Run deployment script: `sudo ./deployment/deploy.sh`
- [ ] Add Nginx location blocks to `/etc/nginx/sites-available/combined`
- [ ] Test Nginx config: `sudo nginx -t`
- [ ] Reload Nginx: `sudo systemctl reload nginx`
- [ ] Verify service is running: `sudo systemctl status barline`
- [ ] Test in browser: `http://82.25.105.18/barline/`

---

## 📞 Support

If you encounter issues:
1. Check service logs: `sudo journalctl -u barline -f`
2. Check Nginx logs: `sudo tail -f /var/log/nginx/error.log`
3. Verify all files are in place
4. Ensure permissions are correct: `sudo chown -R www-data:www-data /var/www/barline/`
