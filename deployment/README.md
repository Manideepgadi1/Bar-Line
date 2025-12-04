# Barline Project - Quick Deployment Summary

## What's Ready

✅ **Deployment Files Created:**
- `deployment/barline.service` - Systemd service for backend on port 8002
- `deployment/nginx-barline-location.conf` - Nginx config for /barline/ path
- `deployment/deploy.sh` - Automated deployment script
- `deployment/DEPLOYMENT.md` - Complete step-by-step guide

✅ **Code Updated:**
- Frontend API URLs now use `/barline/api` in production
- Vite configured with base path `/barline/`
- Mobile-friendly chart optimizations included

## Quick Start (3 Steps)

### 1. Build Locally (Windows)
```powershell
cd D:\Bar-Line
npm run build
```

### 2. Transfer to VPS
```powershell
# Create package
Compress-Archive -Path backend,dist,deployment -DestinationPath barline-deploy.zip

# Transfer
scp barline-deploy.zip root@82.25.105.18:/tmp/
```

### 3. Deploy on VPS
```bash
ssh root@82.25.105.18
cd /tmp
unzip barline-deploy.zip -d /var/www/barline
cd /var/www/barline
chmod +x deployment/deploy.sh
sudo ./deployment/deploy.sh

# Manually add Nginx config from deployment/nginx-barline-location.conf
sudo nano /etc/nginx/sites-available/combined
sudo nginx -t && sudo systemctl reload nginx
```

## Access
- **URL:** http://82.25.105.18/barline/
- **Backend:** http://82.25.105.18/barline/api/
- **Port:** 8002 (internal)

## Configuration Details

**VPS Setup:**
- Project Dir: `/var/www/barline/`
- Service: `barline.service` (systemd)
- Logs: `/var/log/barline/`
- User: `www-data`

**Won't Affect:**
- `/charts/` on port 8001 ✓
- `/heatmap/` with `/api/` on port 8000 ✓
- Root redirect to `/charts/` ✓

## Key Features Deployed

✅ 4-year forward profit calculation
✅ Responsive mobile-optimized charts
✅ Production-ready API configuration
✅ Static asset caching
✅ Automatic service restart on failure

See `deployment/DEPLOYMENT.md` for complete instructions.
