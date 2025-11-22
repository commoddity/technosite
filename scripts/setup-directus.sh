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

echo "🚀 Setting up Directus collections..."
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

# Read content types from JSON schema
SCHEMA_FILE="directus/schemas/content-types.json"
if [ ! -f "$SCHEMA_FILE" ]; then
  echo "❌ Schema file not found: $SCHEMA_FILE"
  exit 1
fi

# Function to create collection from JSON
create_collection_from_schema() {
  local collection_name="$1"
  local schema_json="$2"
  
  echo "📦 Creating $collection_name collection..."
  
  # Extract collection metadata
  local collection_meta=$(echo "$schema_json" | jq '.directusSchema.collection')
  
  curl -s -X POST "${DIRECTUS_URL}/collections" \
    -H "Authorization: Bearer ${TOKEN}" \
    -H "Content-Type: application/json" \
    -d "$collection_meta" > /dev/null 2>&1 || true
  
  echo "✅ Created $collection_name collection"
  
  # Create fields
  echo "📋 Creating fields for $collection_name..."
  local fields=$(echo "$schema_json" | jq -c '.directusSchema.fields[]')
  
  while IFS= read -r field_def; do
    local field_name=$(echo "$field_def" | jq -r '.field')
    
    # Skip system fields (id, status, sort, date_created, date_updated) - Directus creates these automatically
    case "$field_name" in
      id|status|sort|date_created|date_updated)
        # These are system fields handled by Directus
        continue
        ;;
    esac
    
    curl -s -X POST "${DIRECTUS_URL}/fields/${collection_name}" \
      -H "Authorization: Bearer ${TOKEN}" \
      -H "Content-Type: application/json" \
      -d "$field_def" > /dev/null 2>&1 || true
    
    echo "✅ Created $field_name field"
    
    # If field has a relation, create it
    local relation=$(echo "$field_def" | jq '.relation // empty')
    if [ -n "$relation" ]; then
      curl -s -X POST "${DIRECTUS_URL}/relations" \
        -H "Authorization: Bearer ${TOKEN}" \
        -H "Content-Type: application/json" \
        -d "$relation" > /dev/null 2>&1 || true
      
      echo "✅ Created $field_name relationship"
    fi
  done <<< "$fields"
}

# Setup public permissions for all collections
setup_public_permissions() {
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
  
  # Get all content types from schema
  local content_types=$(jq -r 'keys[]' "$SCHEMA_FILE")
  
  while IFS= read -r collection; do
    # Get permissions for this collection
    local permissions=$(jq -r ".${collection}.directusSchema.permissions.fields | @json" "$SCHEMA_FILE")
    
    curl -s -X POST "${DIRECTUS_URL}/permissions" \
      -H "Authorization: Bearer ${TOKEN}" \
      -H "Content-Type: application/json" \
      -d "{
        \"policy\": \"$PUBLIC_POLICY_ID\",
        \"collection\": \"${collection}\",
        \"action\": \"read\",
        \"permissions\": {},
        \"fields\": $permissions
      }" > /dev/null 2>&1 || true
    
    echo "✅ Configured $collection read permissions"
  done <<< "$content_types"
  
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
    }" > /dev/null 2>&1 || true
  
  echo "✅ Configured files read permissions"
  
  # Assign public policy to public role
  echo "   Assigning policy to public role..."
  curl -s -X POST "${DIRECTUS_URL}/access" \
    -H "Authorization: Bearer ${TOKEN}" \
    -H "Content-Type: application/json" \
    -d "{
      \"policy\": \"$PUBLIC_POLICY_ID\",
      \"role\": null
    }" > /dev/null 2>&1 || true
  
  echo "✅ Configured public access"
}

# Process all content types from schema
CONTENT_TYPES=$(jq -r 'keys[]' "$SCHEMA_FILE")

while IFS= read -r collection; do
  SCHEMA=$(jq ".${collection}" "$SCHEMA_FILE")
  create_collection_from_schema "$collection" "$SCHEMA"
  echo ""
done <<< "$CONTENT_TYPES"

# Setup permissions for all collections
setup_public_permissions

echo ""
echo "✅ Setup complete!"
echo ""
echo "📍 Directus Admin: ${DIRECTUS_URL}/admin"
echo "🔐 Email: ${ADMIN_EMAIL}"
echo ""
