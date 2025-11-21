#!/bin/bash
# ========================================
# Environment File Generator
# ========================================
# Purpose: Generate .env files for development or production environments
# Usage: ./generate-env.sh [development|production]
#
# What it does:
#   1. Validates environment mode argument
#   2. Generates secure random keys (KEY, SECRET, WEBHOOK_SECRET)
#   3. Prompts for user input (admin email, database name, etc.)
#   4. Creates .env file with all configuration
#   5. Sets restrictive permissions (600 = read/write owner only)
#
# Security:
#   - Generates cryptographically secure random keys
#   - Sets .env file permissions to 600 (owner read/write only)
#   - Never commits .env to version control

set -e

# ========================================
# Step 1: Validate Arguments
# ========================================
# Detect environment from argument
if [ -n "$1" ]; then
    ENV_MODE="$1"
else
    echo "❌ Error: Environment argument required!"
    echo "Usage: ./generate-env.sh [development|production]"
    exit 1
fi

# Validate environment mode (must be development or production)
if [ "$ENV_MODE" != "development" ] && [ "$ENV_MODE" != "production" ]; then
    echo "❌ Error: Invalid environment mode '$ENV_MODE'"
    echo "Usage: ./generate-env.sh [development|production]"
    exit 1
fi

# Determine target directory for .env file
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TARGET_DIR="${SCRIPT_DIR}/../${ENV_MODE}"

if [ ! -d "$TARGET_DIR" ]; then
    echo "❌ Error: Target directory does not exist: $TARGET_DIR"
    exit 1
fi

# Change to target directory to create .env there
cd "$TARGET_DIR"
ENV_FILE=".env"
echo "ENV_FILE: $ENV_FILE"

if [ "$ENV_MODE" = "development" ]; then
    echo "🔧 Generating DEVELOPMENT environment file..."
else
    echo "🔧 Generating PRODUCTION environment file..."
fi
echo ""

# Check if .env already exists
if [ -f "$ENV_FILE" ]; then
    if [ "$ENV_MODE" = "development" ]; then
        read -p "⚠️  .env file already exists. Overwrite? (y/N): " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            echo "❌ Cancelled"
            exit 1
        fi
    else
        echo "❌ Error: ${ENV_FILE} already exists!"
        echo ""
        echo "To regenerate, first remove the existing file:"
        echo "   rm ${ENV_FILE}"
        echo ""
        echo "Then run this script again."
        exit 1
    fi
fi

# ========================================
# Step 2: Generate Secure Random Keys
# ========================================
# Generate cryptographically secure random keys using OpenSSL
# These are used for:
#   - KEY: Directus encryption key
#   - SECRET: Directus secret key
#   - WEBHOOK_SECRET: Webhook signature verification
echo "🔑 Generating secure random keys..."
KEY=$(openssl rand -base64 32)
SECRET=$(openssl rand -base64 32)
WEBHOOK_SECRET=$(openssl rand -base64 32)

if [ "$ENV_MODE" = "development" ]; then
    # Development: Simple defaults
    DB_DATABASE="directus_dev"
    DB_USER="directus"
    DB_PASSWORD=$(openssl rand -base64 16)
    
    echo ""
    read -p "Admin email (default: admin@localhost): " ADMIN_EMAIL
    ADMIN_EMAIL=${ADMIN_EMAIL:-admin@localhost}
    
    read -p "Admin password (default: random): " ADMIN_PASSWORD
    if [ -z "$ADMIN_PASSWORD" ]; then
        ADMIN_PASSWORD=$(openssl rand -base64 12)
        echo "📝 Generated admin password: $ADMIN_PASSWORD"
    fi
    
    PUBLIC_DIRECTUS_URL="http://directus:8055"
    DOMAIN_NAME="localhost"
    WEBHOOK_PORT="3001"
    NGINX_AUTH="false"
    
else
    # Production: Require user input (domain/auth handled by ingress)
    DB_PASSWORD=$(openssl rand -base64 24 | tr -d "=+/" | cut -c1-16)
    ADMIN_PASSWORD=$(openssl rand -base64 24 | tr -d "=+/" | cut -c1-16)
    
    echo ""
    read -p "Enter admin email: " ADMIN_EMAIL
    if [ -z "$ADMIN_EMAIL" ]; then
        echo "❌ Admin email is required!"
        exit 1
    fi
    
    echo ""
    read -p "Enter database name [directus]: " DB_DATABASE
    DB_DATABASE=${DB_DATABASE:-directus}
    
    echo ""
    read -p "Enter database user [directus]: " DB_USER
    DB_USER=${DB_USER:-directus}
    
    PUBLIC_DIRECTUS_URL="http://directus:8055"
    WEBHOOK_PORT="3001"
    
    echo ""
    echo "ℹ️  Note: Domain and authentication settings are configured in the ingress layer"
    echo "   See: ../ingress/.env for domain and auth configuration"
fi

echo ""
echo "✅ Generating .env file..."

# Write .env file
if [ "$ENV_MODE" = "development" ]; then
    cat > "${ENV_FILE}" << EOF
# Development Environment Configuration
# Generated on $(date)

# Directus Keys (randomly generated)
KEY=${KEY}
SECRET=${SECRET}

# Admin Credentials
ADMIN_EMAIL=${ADMIN_EMAIL}
ADMIN_PASSWORD=${ADMIN_PASSWORD}

# Database Configuration
DB_DATABASE=${DB_DATABASE}
DB_USER=${DB_USER}
DB_PASSWORD=${DB_PASSWORD}

# Directus Public URL (internal Docker network)
PUBLIC_DIRECTUS_URL=${PUBLIC_DIRECTUS_URL}

# Domain (localhost for development)
DOMAIN_NAME=${DOMAIN_NAME}

# Webhook Configuration
WEBHOOK_SECRET=${WEBHOOK_SECRET}
WEBHOOK_PORT=${WEBHOOK_PORT}

# Nginx Basic Auth (set to true to test basic auth, default: false)
# If enabled, use credentials: dev / devpass123
NGINX_AUTH=${NGINX_AUTH}
EOF
else
    cat > "${ENV_FILE}" << EOF
# Production Environment Configuration
# Generated on $(date)
# 
# Note: Domain and authentication are configured in the ingress layer
# See: ../ingress/.env for domain and auth settings

# Directus Internal URL (REQUIRED: used by Astro build)
PUBLIC_DIRECTUS_URL=${PUBLIC_DIRECTUS_URL}

# Directus Security Keys (REQUIRED: automatically generated)
KEY=${KEY}
SECRET=${SECRET}

# Admin Credentials (REQUIRED)
ADMIN_EMAIL=${ADMIN_EMAIL}
ADMIN_PASSWORD=${ADMIN_PASSWORD}

# Database Configuration (REQUIRED)
DB_DATABASE=${DB_DATABASE}
DB_USER=${DB_USER}
DB_PASSWORD=${DB_PASSWORD}

# Webhook Configuration
WEBHOOK_SECRET=${WEBHOOK_SECRET}
WEBHOOK_PORT=${WEBHOOK_PORT}
EOF
fi

# ========================================
# Step 3: Set Restrictive Permissions
# ========================================
# Set .env file permissions to 600 (read/write for owner only)
# This prevents other users on the system from reading secrets
chmod 600 "${ENV_FILE}" || {
    echo "⚠️  Warning: Could not set restrictive permissions on .env file"
    echo "   Please run manually: chmod 600 ${ENV_FILE}"
}

echo "✅ Environment file created: ${ENV_FILE}"
echo "✅ Permissions set: 600 (read/write owner only)"
echo ""
echo "📋 Summary:"
echo "   - Environment: ${ENV_MODE}"
echo "   - Admin Email: ${ADMIN_EMAIL}"
echo "   - Admin Password: ${ADMIN_PASSWORD}"
echo "   - Database: ${DB_DATABASE}"
echo "   - Database User: ${DB_USER}"
echo "   - Directus URL: ${PUBLIC_DIRECTUS_URL}"

if [ "$ENV_MODE" = "development" ]; then
    echo "   - Webhook Secret: ${WEBHOOK_SECRET}"
    echo "   - Site URL: http://localhost"
    echo "   - Directus Admin: http://localhost:8055"
    echo "   - Basic Auth: disabled (set NGINX_AUTH=true in .env to enable)"
    echo "   - Basic Auth Credentials: dev / devpass123"
    echo ""
    echo "🚀 Ready! Run 'yarn dev:up-build' to start the development environment"
else
    echo "   - DB Password: ${DB_PASSWORD}"
    echo ""
    echo "⚠️  IMPORTANT:"
    echo "   - Save these credentials in a secure password manager!"
    echo "   - Never commit .env to version control"
    echo "   - Domain and authentication are configured in: ../ingress/.env"
    echo ""
    echo "🚀 Next steps:"
    echo "   1. Review the generated .env file"
    echo "   2. Configure ingress .env file (domain and auth settings)"
    echo "   3. Build static sites: cd ../../scripts && ./build-sites.sh"
    echo "   4. Start services: cd ../../scripts && ./start-all.sh"
fi

echo ""

