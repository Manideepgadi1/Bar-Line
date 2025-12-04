#!/bin/bash
# Barline Deployment Script for VPS at 82.25.105.18
# Run this script ON THE VPS as root or with sudo

set -e

echo "🚀 Starting Barline deployment..."

# Configuration
PROJECT_DIR="/var/www/barline"
VENV_DIR="$PROJECT_DIR/.venv"
LOG_DIR="/var/log/barline"
NGINX_CONFIG="/etc/nginx/sites-available/combined"
SERVICE_NAME="barline"

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Step 1: Create project directories
echo -e "${YELLOW}📁 Creating project directories...${NC}"
mkdir -p $PROJECT_DIR
mkdir -p $PROJECT_DIR/backend
mkdir -p $PROJECT_DIR/dist
mkdir -p $LOG_DIR
chown -R www-data:www-data $PROJECT_DIR
chown -R www-data:www-data $LOG_DIR

# Step 2: Check Python version
echo -e "${YELLOW}🐍 Checking Python version...${NC}"
PYTHON_CMD=""
if command -v python3.12 &> /dev/null; then
    PYTHON_CMD="python3.12"
elif command -v python3.11 &> /dev/null; then
    PYTHON_CMD="python3.11"
elif command -v python3.10 &> /dev/null; then
    PYTHON_CMD="python3.10"
elif command -v python3.9 &> /dev/null; then
    PYTHON_CMD="python3.9"
elif command -v python3 &> /dev/null; then
    PYTHON_CMD="python3"
else
    echo -e "${RED}Python 3.9+ not found. Installing...${NC}"
    apt update
    apt install -y python3 python3-venv python3-pip
    PYTHON_CMD="python3"
fi
echo -e "${GREEN}Using: $PYTHON_CMD${NC}"

# Step 3: Create virtual environment
echo -e "${YELLOW}📦 Creating virtual environment...${NC}"
if [ ! -d "$VENV_DIR" ]; then
    $PYTHON_CMD -m venv $VENV_DIR
    chown -R www-data:www-data $VENV_DIR
fi

# Step 4: Install Python dependencies
echo -e "${YELLOW}📥 Installing Python dependencies...${NC}"
$VENV_DIR/bin/pip install --upgrade pip
$VENV_DIR/bin/pip install fastapi uvicorn sqlalchemy psycopg2-binary python-dateutil

# Step 5: Copy systemd service file
echo -e "${YELLOW}⚙️  Installing systemd service...${NC}"
if [ -f "$PROJECT_DIR/deployment/barline.service" ]; then
    cp $PROJECT_DIR/deployment/barline.service /etc/systemd/system/
    systemctl daemon-reload
    echo -e "${GREEN}✓ Service file installed${NC}"
else
    echo -e "${RED}⚠️  Service file not found at $PROJECT_DIR/deployment/barline.service${NC}"
fi

# Step 6: Update Nginx configuration
echo -e "${YELLOW}🌐 Updating Nginx configuration...${NC}"
if [ -f "$PROJECT_DIR/deployment/nginx-barline-location.conf" ]; then
    echo -e "${YELLOW}Manual step required:${NC}"
    echo "Add the content from $PROJECT_DIR/deployment/nginx-barline-location.conf"
    echo "to $NGINX_CONFIG after the /charts/ location block"
    echo "Then run: nginx -t && systemctl reload nginx"
else
    echo -e "${RED}⚠️  Nginx config snippet not found${NC}"
fi

# Step 7: Set permissions
echo -e "${YELLOW}🔒 Setting permissions...${NC}"
chown -R www-data:www-data $PROJECT_DIR
chmod -R 755 $PROJECT_DIR
chmod -R 755 $LOG_DIR

# Step 8: Start service
echo -e "${YELLOW}🚀 Starting barline service...${NC}"
systemctl enable $SERVICE_NAME
systemctl restart $SERVICE_NAME

# Step 9: Check service status
echo -e "${YELLOW}📊 Checking service status...${NC}"
sleep 2
if systemctl is-active --quiet $SERVICE_NAME; then
    echo -e "${GREEN}✓ Barline service is running!${NC}"
    systemctl status $SERVICE_NAME --no-pager -l
else
    echo -e "${RED}✗ Service failed to start. Check logs:${NC}"
    journalctl -u $SERVICE_NAME --no-pager -n 50
    exit 1
fi

echo ""
echo -e "${GREEN}✅ Deployment complete!${NC}"
echo ""
echo "Next steps:"
echo "1. Manually add Nginx location blocks from deployment/nginx-barline-location.conf"
echo "2. Test Nginx config: nginx -t"
echo "3. Reload Nginx: systemctl reload nginx"
echo "4. Access at: http://82.25.105.18/barline/"
echo ""
echo "Useful commands:"
echo "  systemctl status barline      # Check service status"
echo "  journalctl -u barline -f      # View live logs"
echo "  systemctl restart barline     # Restart service"
