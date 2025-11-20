#!/bin/sh
set -e  # Exit immediately if a command exits with a non-zero status
set -u  # Treat unset variables as an error

# Detect environment mode
MODE="${DEPLOY_MODE:-development}"

if [ "$MODE" = "production" ]; then
  echo "🚀 Starting Nginx (Production Mode)..."
else
  echo "🚀 Starting Nginx (Development Mode)..."
fi

# Create configuration directory
mkdir -p /etc/nginx/auth || {
  echo "❌ Failed to create /etc/nginx/auth directory"
  exit 1
}

# Generate authentication config based on NGINX_AUTH variable
NGINX_AUTH="${NGINX_AUTH:-false}"

if [ "$NGINX_AUTH" = "true" ]; then
  echo "🔒 Basic authentication enabled"
  
  # Verify .htpasswd file exists
  if [ ! -f /etc/nginx/auth/.htpasswd ]; then
    echo "❌ NGINX_AUTH is true but .htpasswd file not found at /etc/nginx/auth/.htpasswd"
    exit 1
  fi
  
  cat > /etc/nginx/auth/auth_config.conf << EOF
# Auth is enabled
auth_basic "Restricted Access";
auth_basic_user_file /etc/nginx/auth/.htpasswd;
EOF
else
  echo "🔓 Basic authentication disabled"
  cat > /etc/nginx/auth/auth_config.conf << EOF
# Auth is disabled
auth_basic off;
EOF
fi

# Substitute environment variables in nginx config
envsubst '${DOMAIN_NAME}' < /etc/nginx/conf.d/default.conf.template > /etc/nginx/conf.d/default.conf || {
  echo "❌ Failed to substitute environment variables in nginx config"
  exit 1
}

# Ensure Nginx log directory exists
mkdir -p /var/log/nginx || {
  echo "❌ Failed to create /var/log/nginx directory"
  exit 1
}

# Test nginx configuration
nginx -t || {
  echo "❌ Nginx configuration test failed"
  exit 1
}

echo "✅ Nginx configuration ready"

if [ "$MODE" = "production" ]; then
  if [ "$NGINX_AUTH" = "true" ]; then
    echo "🔒 Site: https://${DOMAIN_NAME} (authentication required)"
  else
    echo "📍 Site: https://${DOMAIN_NAME}"
  fi
  
  # Start fail2ban (if available)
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

# Execute the main command (nginx)
exec "$@"

