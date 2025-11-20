#!/usr/bin/env bash
set -e

# Parse command line arguments
PASSWORD_ARG=""
if [ "$1" = "-p" ] || [ "$1" = "--password" ]; then
    PASSWORD_ARG="$2"
    shift 2
fi

# Load environment variables from current directory
if [ -f .env ]; then
  export $(cat .env | grep -v '^#' | xargs)
fi

# Try loading production .env if available
if [ -f deploy/production/.env ]; then
  export $(cat deploy/production/.env | grep -v '^#' | xargs)
fi

DIRECTUS_URL="${DIRECTUS_URL:-${PUBLIC_DIRECTUS_URL:-http://localhost:8055}}"
ADMIN_EMAIL="${ADMIN_EMAIL:-admin@example.com}"

# Use provided password, or from env (no default)
if [ -n "$PASSWORD_ARG" ]; then
  ADMIN_PASSWORD="$PASSWORD_ARG"
elif [ -z "$ADMIN_PASSWORD" ]; then
  echo "❌ Error: ADMIN_PASSWORD is required"
  echo ""
  echo "Provide it via:"
  echo "  - Command line: $0 -p PASSWORD"
  echo "  - Environment: export ADMIN_PASSWORD=yourpassword"
  echo "  - Production .env: ensure deploy/production/.env has ADMIN_PASSWORD set"
  exit 1
fi

echo "🚀 Setting up Directus chapters collection..."
echo "📍 Directus URL: ${DIRECTUS_URL}"
echo "📧 Admin Email: ${ADMIN_EMAIL}"
echo ""

# Usage message
usage() {
  echo "Usage: $0 [-p|--password PASSWORD]"
  echo ""
  echo "Options:"
  echo "  -p, --password PASSWORD    Use provided password (overrides .env)"
  echo ""
  echo "Password can be provided via:"
  echo "  1. Command line flag: -p PASSWORD"
  echo "  2. Production .env: deploy/production/.env (ADMIN_PASSWORD)"
  echo "  3. Local .env: .env (ADMIN_PASSWORD)"
  echo "  4. Environment variable: ADMIN_PASSWORD"
  exit 1
}

# Check for help flag
if [ "$1" = "-h" ] || [ "$1" = "--help" ]; then
  usage
fi

# Login and get access token
echo "📝 Logging in as admin..."
LOGIN_RESPONSE=$(curl -s "${DIRECTUS_URL}/auth/login" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"${ADMIN_EMAIL}\",\"password\":\"${ADMIN_PASSWORD}\"}")

TOKEN=$(echo "$LOGIN_RESPONSE" | grep -o '"access_token":"[^"]*' | cut -d'"' -f4)

# Alternative: use jq if available
if command -v jq >/dev/null 2>&1; then
  TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.data.access_token // empty')
fi

if [ -z "$TOKEN" ]; then
  echo "❌ Login failed. Check credentials or wait for Directus to be ready."
  exit 1
fi

echo "✅ Logged in successfully"
echo ""

# Create chapters collection
echo "📦 Creating chapters collection..."
curl -s -X POST "${DIRECTUS_URL}/collections" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "collection": "chapters",
    "meta": {
      "icon": "book",
      "note": "Chapter content for the site",
      "display_template": "{{title}}",
      "hidden": false,
      "singleton": false,
      "translations": [{"language": "en-US", "translation": "Chapters"}]
    },
    "schema": {
      "name": "chapters"
    }
  }' > /dev/null

echo "✅ Created chapters collection"

# Create fields
echo ""
echo "📋 Creating fields..."

# Title field
curl -s -X POST "${DIRECTUS_URL}/fields/chapters" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "field": "title",
    "type": "string",
    "meta": {
      "interface": "input",
      "required": true,
      "translations": [{"language": "en-US", "translation": "Title"}]
    },
    "schema": {
      "is_nullable": false
    }
  }' > /dev/null

echo "✅ Created title field"

# Slug field
curl -s -X POST "${DIRECTUS_URL}/fields/chapters" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "field": "slug",
    "type": "string",
    "meta": {
      "interface": "input",
      "required": true,
      "note": "URL-friendly identifier",
      "translations": [{"language": "en-US", "translation": "Slug"}]
    },
    "schema": {
      "is_nullable": false,
      "is_unique": true
    }
  }' > /dev/null

echo "✅ Created slug field"

# Content field - WYSIWYG editor
curl -s -X POST "${DIRECTUS_URL}/fields/chapters" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "field": "content",
    "type": "text",
    "meta": {
      "interface": "input-rich-text-html",
      "options": {
        "toolbar": ["bold", "italic", "underline", "strikethrough", "h2", "h3", "h4", "h5", "h6", "bulletList", "orderedList", "blockquote", "code", "codeBlock", "link", "image", "horizontalRule"],
        "bubble": ["bold", "italic", "underline"]
      },
      "required": true,
      "translations": [{"language": "en-US", "translation": "Content"}]
    }
  }' > /dev/null

echo "✅ Created content field"

# Optional header image field - single image for banner/header
curl -s -X POST "${DIRECTUS_URL}/fields/chapters" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "field": "header_image",
    "type": "uuid",
    "meta": {
      "interface": "file-image",
      "required": false,
      "note": "Optional banner image displayed at top of chapter",
      "special": ["file"],
      "translations": [{"language": "en-US", "translation": "Header Image"}]
    },
    "schema": {
      "foreign_key_table": "directus_files",
      "foreign_key_column": "id"
    }
  }' > /dev/null

echo "✅ Created header_image field"

# Create relationship for header_image
curl -s -X POST "${DIRECTUS_URL}/relations" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "collection": "chapters",
    "field": "header_image",
    "related_collection": "directus_files",
    "schema": {
      "on_delete": "SET NULL"
    }
  }' > /dev/null 2>&1

echo "✅ Created header_image relationship"

# Order field
curl -s -X POST "${DIRECTUS_URL}/fields/chapters" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "field": "order",
    "type": "integer",
    "meta": {
      "interface": "input",
      "required": true,
      "note": "Display order for chapters",
      "translations": [{"language": "en-US", "translation": "Order"}]
    },
    "schema": {
      "is_nullable": false,
      "default_value": 0
    }
  }' > /dev/null

echo "✅ Created order field"

# Setup public permissions
echo ""
echo "🔓 Configuring public permissions..."

# Get or create a public access policy
PUBLIC_POLICY_ID=$(curl -s "${DIRECTUS_URL}/policies?filter[name][_eq]=Public" -H "Authorization: Bearer ${TOKEN}" | jq -r '.data[0].id // empty')

if [ -z "$PUBLIC_POLICY_ID" ]; then
  echo "   Creating public policy..."
  PUBLIC_POLICY_ID=$(curl -s -X POST "${DIRECTUS_URL}/policies" \
    -H "Authorization: Bearer ${TOKEN}" \
    -H "Content-Type: application/json" \
    -d '{
      "name": "Public",
      "icon": "public",
      "description": "Public access policy",
      "admin_access": false,
      "app_access": false
    }' | jq -r '.data.id')
  echo "✅ Created public policy (ID: $PUBLIC_POLICY_ID)"
else
  echo "✅ Using existing public policy (ID: $PUBLIC_POLICY_ID)"
fi

# Chapters collection - read access (including header_image)
curl -s -X POST "${DIRECTUS_URL}/permissions" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d "{
    \"policy\": \"$PUBLIC_POLICY_ID\",
    \"collection\": \"chapters\",
    \"action\": \"read\",
    \"permissions\": {},
    \"fields\": [\"*\", \"header_image.*\"]
  }" > /dev/null

echo "✅ Configured chapters read permissions"

# Directus files - read access
curl -s -X POST "${DIRECTUS_URL}/permissions" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d "{
    \"policy\": \"$PUBLIC_POLICY_ID\",
    \"collection\": \"directus_files\",
    \"action\": \"read\",
    \"permissions\": {},
    \"fields\": [\"*\"]
  }" > /dev/null

echo "✅ Configured files read permissions"

# Assign public policy to public role
echo "   Assigning policy to public role..."
curl -s -X POST "${DIRECTUS_URL}/access" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d "{
    \"policy\": \"$PUBLIC_POLICY_ID\",
    \"role\": null
  }" > /dev/null

echo "✅ Configured public access"

echo ""
echo "✅ Setup complete!"
echo ""
echo "📍 Directus Admin: ${DIRECTUS_URL}/admin"
echo "🔐 Email: ${ADMIN_EMAIL}"
echo ""
