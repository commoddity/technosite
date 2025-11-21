#!/bin/sh
# ========================================
# Nginx Entrypoint Script
# ========================================
# Purpose: Configure and start Nginx with environment-specific settings
# This script runs on every container start
#
# What it does:
#   1. Detect environment mode (development|production)
#   2. Generate authentication config based on NGINX_AUTH variable
#   3. Substitute environment variables in nginx config template
#   4. Validate nginx configuration
#   5. Start fail2ban (production only)
#   6. Start nginx server
#
# Environment Variables:
#   - DEPLOY_MODE: development|production (controls behavior)
#   - NGINX_AUTH: true|false (enables/disables basic auth)
#   - DOMAIN_NAME: Domain name for site (used in config)

set -e  # Exit immediately if a command exits with a non-zero status
set -u  # Treat unset variables as an error

# Detect environment mode (defaults to development)
MODE="${DEPLOY_MODE:-development}"

if [ "$MODE" = "production" ]; then
  echo "🚀 Starting Nginx (Production Mode)..."
else
  echo "🚀 Starting Nginx (Development Mode)..."
fi

# ========================================
# Step 1: Create Auth Configuration Directory
# ========================================
mkdir -p /etc/nginx/auth || {
  echo "❌ Failed to create /etc/nginx/auth directory"
  exit 1
}

# ========================================
# Step 2: Generate Authentication Config
# ========================================
# Generate auth_config.conf based on NGINX_AUTH environment variable
# This file is included in nginx.conf to enable/disable basic auth
NGINX_AUTH="${NGINX_AUTH:-false}"

if [ "$NGINX_AUTH" = "true" ]; then
  echo "🔒 Basic authentication enabled"
  
  # Verify .htpasswd file exists (required for auth)
  # .htpasswd is mounted from docker-compose.yml
  if [ ! -f /etc/nginx/auth/.htpasswd ]; then
    echo "❌ NGINX_AUTH is true but .htpasswd file not found at /etc/nginx/auth/.htpasswd"
    exit 1
  fi
  
  # Generate auth config (enables basic authentication)
  cat > /etc/nginx/auth/auth_config.conf << EOF
# Auth is enabled
auth_basic "Restricted Access";
auth_basic_user_file /etc/nginx/auth/.htpasswd;
EOF
else
  echo "🔓 Basic authentication disabled"
  # Generate auth config (disables basic authentication)
  cat > /etc/nginx/auth/auth_config.conf << EOF
# Auth is disabled
auth_basic off;
EOF
fi

# ========================================
# Step 3: Process Nginx Config Template
# ========================================
# Substitute environment variables in nginx config template
# Template file: /etc/nginx/conf.d/default.conf.template (mounted from docker-compose)
# Output file: /etc/nginx/conf.d/default.conf (used by nginx)
# Variables substituted: ${DOMAIN_NAME}
envsubst '${DOMAIN_NAME}' < /etc/nginx/conf.d/default.conf.template > /etc/nginx/conf.d/default.conf || {
  echo "❌ Failed to substitute environment variables in nginx config"
  exit 1
}

# ========================================
# Step 4: Create Log Directory
# ========================================
mkdir -p /var/log/nginx || {
  echo "❌ Failed to create /var/log/nginx directory"
  exit 1
}

# ========================================
# Step 5: Validate Nginx Configuration
# ========================================
# Test nginx config syntax before starting server
# Prevents container from starting with invalid config
nginx -t || {
  echo "❌ Nginx configuration test failed"
  exit 1
}

echo "✅ Nginx configuration ready"

# ========================================
# Step 6: Display Site Information
# ========================================
if [ "$MODE" = "production" ]; then
  if [ "$NGINX_AUTH" = "true" ]; then
    echo "🔒 Site: https://${DOMAIN_NAME} (authentication required)"
  else
    echo "📍 Site: https://${DOMAIN_NAME}"
  fi
  
  # ========================================
  # Step 7: Start fail2ban (Production Only)
  # ========================================
  # fail2ban monitors logs and bans IPs after repeated failed attempts
  # Only available in production builds (installed in Dockerfile)
  if command -v fail2ban-server >/dev/null 2>&1; then
    echo "🛡️  Starting fail2ban..."
    fail2ban-server -b || {
      echo "❌ Failed to start fail2ban"
      exit 1
    }
  else
    echo "⚠️  fail2ban not found, skipping"
  fi
else
  if [ "$NGINX_AUTH" = "true" ]; then
    echo "🔒 Site: http://${DOMAIN_NAME} (authentication required)"
  else
    echo "📍 Site: http://${DOMAIN_NAME}"
  fi
fi

# ========================================
# Step 8: Start Nginx Server
# ========================================
# Execute the main command (nginx)
# This replaces the shell process with nginx (PID 1)
exec "$@"

