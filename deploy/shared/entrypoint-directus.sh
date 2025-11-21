#!/bin/sh
# ========================================
# Directus Entrypoint Script
# ========================================
# Purpose: Bootstrap Directus, setup schema, and configure automatic rebuilds
# This script runs on every container start but is idempotent (safe to run multiple times)
#
# What it does:
#   1. Bootstrap Directus database (if empty)
#   2. Wait for Directus to be ready
#   3. Check if schema setup is needed (only on fresh DB)
#   4. Create collections, fields, and permissions (if needed)
#   5. Setup Flow for automatic rebuilds (if needed)
#   6. Start Directus server
#
# Note: Uses Node.js for HTTP requests (curl/jq not available in Directus container)

set -e  # Exit immediately if a command exits with a non-zero status
set -u  # Treat unset variables as an error

echo "🚀 Starting Directus..."

# ========================================
# Step 1: Bootstrap Directus Database
# ========================================
# Bootstrap creates initial database schema if database is empty
# This will fail if database is already initialized, which is fine (idempotent)
echo "🔍 Checking if Directus needs bootstrap..."
node /directus/cli.js bootstrap || {
  EXIT_CODE=$?
  if [ $EXIT_CODE -eq 0 ]; then
    echo "✅ Directus database bootstrap completed"
  else
    echo "ℹ️  Database already initialized or bootstrap completed"
  fi
}

# ========================================
# Step 2: Start Directus Server
# ========================================
# Start Directus in background so we can run setup scripts
echo "▶️  Starting Directus server..."
node /directus/cli.js start &

DIRECTUS_PID=$!

# Ensure we kill Directus if this script exits unexpectedly
# This prevents orphaned processes
trap "kill $DIRECTUS_PID 2>/dev/null || true" EXIT

# ========================================
# Step 3: Wait for Directus to be Ready
# ========================================
# Poll health endpoint until Directus is ready
# Allow up to 4 minutes (120 iterations * 2 seconds) for initial bootstrap
echo "⏳ Waiting for Directus to be ready..."
for i in $(seq 1 120); do
  # Use Node.js to check health (curl/jq not available in container)
  if node -e "require('http').get('http://localhost:8055/server/health',(r)=>{process.exit(r.statusCode===200?0:1)}).on('error',()=>process.exit(1));" 2>/dev/null; then
    echo "✅ Directus is ready"
    break
  fi
  if [ $i -eq 120 ]; then
    echo "❌ Directus did not become ready in time"
    kill $DIRECTUS_PID 2>/dev/null || true
    exit 1  # This will fail the container startup
  fi
  sleep 2
done

# ========================================
# Step 4: Check if Schema Setup is Needed
# ========================================
# Only run setup on fresh database (idempotent check)
# Checks if 'chapters' collection exists (indicates setup already done)
echo "🔍 Checking if Directus schema needs setup..."

# Get admin authentication token
# Required for API calls to create collections, fields, permissions
TOKEN=$(node -e "
  const http = require('http');
  const postData = JSON.stringify({
    email: '${ADMIN_EMAIL}',
    password: '${ADMIN_PASSWORD}'
  });
  const req = http.request({
    hostname: 'localhost',
    port: 8055,
    path: '/auth/login',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData)
    }
  }, (res) => {
    let data = '';
    res.on('data', d => data += d);
    res.on('end', () => {
      try {
        const json = JSON.parse(data);
        if (json.data && json.data.access_token) {
          process.stdout.write(json.data.access_token);
        }
      } catch (e) {}
    });
  });
  req.on('error', () => {});
  req.write(postData);
  req.end();
" 2>/dev/null)

if [ -z "$TOKEN" ]; then
  echo "❌ Failed to get admin token for setup check"
  exit 1
fi

# Check if chapters collection exists (indicates setup already done)
COLLECTION_CHECK=$(node -e "
  require('http').get({
    hostname: 'localhost',
    port: 8055,
    path: '/collections/chapters',
    headers: { 'Authorization': 'Bearer ${TOKEN}' }
  }, (r) => {
    let data = '';
    r.on('data', d => data += d);
    r.on('end', () => process.stdout.write(data));
  }).on('error', () => process.stdout.write(''));
" 2>/dev/null || echo "")

if echo "$COLLECTION_CHECK" | grep -q '"collection":"chapters"'; then
  echo "ℹ️  Chapters collection already exists. Skipping all setup."
else
  echo "🔧 Setting up fresh Directus instance..."
  
  # ========================================
  # Step 5: Create Schema (Collections, Fields, Permissions)
  # ========================================
  # This only runs on fresh database (idempotent)
  # Creates:
  #   - chapters collection
  #   - Fields: title, slug, content, header_image, order
  #   - Public read permissions
  #   - File read permissions
  node -e "
    const http = require('http');
    
    function httpRequest(path, method, data, token) {
      return new Promise((resolve, reject) => {
        const postData = JSON.stringify(data);
        const req = http.request({
          hostname: 'localhost',
          port: 8055,
          path: path,
          method: method,
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + token,
            'Content-Length': Buffer.byteLength(postData)
          }
        }, (res) => {
          let body = '';
          res.on('data', d => body += d);
          res.on('end', () => {
            try {
              resolve(JSON.parse(body));
            } catch (e) {
              resolve({});
            }
          });
        });
        req.on('error', reject);
        req.write(postData);
        req.end();
      });
    }

    async function setup() {
      const token = '${TOKEN}';
      
      // Create chapters collection
      console.log('📦 Creating chapters collection...');
      await httpRequest('/collections', 'POST', {
        collection: 'chapters',
        meta: {
          icon: 'book',
          note: 'Chapter content for the site',
          display_template: '{{title}}',
          hidden: false,
          singleton: false,
          translations: [{language: 'en-US', translation: 'Chapters'}]
        },
        schema: { name: 'chapters' }
      }, token);
      console.log('✅ Created chapters collection');

      // Create fields
      console.log('📋 Creating fields...');
      
      // Title field
      await httpRequest('/fields/chapters', 'POST', {
        field: 'title',
        type: 'string',
        meta: {
          interface: 'input',
          required: true,
          translations: [{language: 'en-US', translation: 'Title'}]
        },
        schema: { is_nullable: false }
      }, token);
      console.log('✅ Created title field');

      // Slug field
      await httpRequest('/fields/chapters', 'POST', {
        field: 'slug',
        type: 'string',
        meta: {
          interface: 'input',
          required: true,
          note: 'URL-friendly identifier',
          translations: [{language: 'en-US', translation: 'Slug'}]
        },
        schema: { is_nullable: false, is_unique: true }
      }, token);
      console.log('✅ Created slug field');

      // Content field
      await httpRequest('/fields/chapters', 'POST', {
        field: 'content',
        type: 'text',
        meta: {
          interface: 'input-rich-text-html',
          options: {
            toolbar: ['bold', 'italic', 'underline', 'strikethrough', 'h2', 'h3', 'h4', 'h5', 'h6', 'bulletList', 'orderedList', 'blockquote', 'code', 'codeBlock', 'link', 'image', 'horizontalRule'],
            bubble: ['bold', 'italic', 'underline']
          },
          required: true,
          translations: [{language: 'en-US', translation: 'Content'}]
        }
      }, token);
      console.log('✅ Created content field');

      // Header image field
      await httpRequest('/fields/chapters', 'POST', {
        field: 'header_image',
        type: 'uuid',
        meta: {
          interface: 'file-image',
          required: false,
          note: 'Optional banner image displayed at top of chapter',
          special: ['file'],
          translations: [{language: 'en-US', translation: 'Header Image'}]
        },
        schema: {
          foreign_key_table: 'directus_files',
          foreign_key_column: 'id'
        }
      }, token);
      console.log('✅ Created header_image field');

      // Create relationship for header_image
      await httpRequest('/relations', 'POST', {
        collection: 'chapters',
        field: 'header_image',
        related_collection: 'directus_files',
        schema: { on_delete: 'SET NULL' }
      }, token);
      console.log('✅ Created header_image relationship');

      // Order field
      await httpRequest('/fields/chapters', 'POST', {
        field: 'order',
        type: 'integer',
        meta: {
          interface: 'input',
          required: true,
          note: 'Display order for chapters',
          translations: [{language: 'en-US', translation: 'Order'}]
        },
        schema: { is_nullable: false, default_value: 0 }
      }, token);
      console.log('✅ Created order field');

      // Setup public permissions
      console.log('🔓 Configuring public permissions...');
      
      // Get or create public policy
      const policiesRes = await httpRequest('/policies?filter[name][_eq]=Public', 'GET', {}, token);
      let publicPolicyId = policiesRes.data && policiesRes.data[0] ? policiesRes.data[0].id : null;
      
      if (!publicPolicyId) {
        const policyRes = await httpRequest('/policies', 'POST', {
          name: 'Public',
          icon: 'public',
          description: 'Public access policy',
          admin_access: false,
          app_access: false
        }, token);
        publicPolicyId = policyRes.data.id;
        console.log('✅ Created public policy');
      } else {
        console.log('✅ Using existing public policy');
      }

      // Chapters read permission
      await httpRequest('/permissions', 'POST', {
        policy: publicPolicyId,
        collection: 'chapters',
        action: 'read',
        permissions: {},
        fields: ['*', 'header_image.*']
      }, token);
      console.log('✅ Configured chapters read permissions');

      // Files read permission
      await httpRequest('/permissions', 'POST', {
        policy: publicPolicyId,
        collection: 'directus_files',
        action: 'read',
        permissions: {},
        fields: ['*']
      }, token);
      console.log('✅ Configured files read permissions');

      // Assign policy to public role
      await httpRequest('/access', 'POST', {
        policy: publicPolicyId,
        role: null
      }, token);
      console.log('✅ Configured public access');
      
      console.log('✅ Directus schema setup complete!');
    }

    setup().catch(err => {
      console.error('❌ Schema setup failed:', err.message);
      process.exit(1);
    });
  " || {
    echo "❌ Schema setup failed"
    exit 1
  }

  # ========================================
  # Step 6: Setup Flow for Automatic Rebuilds
  # ========================================
  # Creates Directus Flow that triggers webhook on content changes
  # Flow listens for: items.create, items.update, items.delete on 'chapters' collection
  # Webhook operation sends POST to webhook-rebuild service
  echo "🔧 Setting up Flow for automatic rebuilds..."
  echo "🔗 Creating Flow with Event Hook and Webhook operation..."
  
  # Create temporary Node.js script to avoid shell escaping issues
  # Heredoc with 'FLOWSCRIPT' delimiter prevents variable expansion
  cat > /tmp/setup-flow.js << 'FLOWSCRIPT'
const http = require('http');

function httpRequest(path, method, data, token) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify(data);
    const req = http.request({
      hostname: 'localhost',
      port: 8055,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + token,
        'Content-Length': Buffer.byteLength(postData)
      }
    }, (res) => {
      let body = '';
      res.on('data', d => body += d);
      res.on('end', () => {
        try {
          resolve(JSON.parse(body));
        } catch (e) {
          resolve({});
        }
      });
    });
    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

async function setupFlow() {
  const token = process.env.FLOW_TOKEN;
  const webhookSecret = process.env.WEBHOOK_SECRET;
  const webhookUrl = process.env.WEBHOOK_URL || 'http://webhook-rebuild-dev:3001/webhook/rebuild';
  
  // Create the Flow
  const flowRes = await httpRequest('/flows', 'POST', {
    name: 'Auto Rebuild Site',
    status: 'active',
    trigger: 'event',
    accountability: 'all',
    options: {
      type: 'action',
      scope: ['items.create', 'items.update', 'items.delete'],
      collections: ['chapters']
    }
  }, token);
  
  if (flowRes.errors) {
    console.log('⚠️  Flow creation failed:', flowRes.errors[0].message);
    console.log('   Manual rebuilds: yarn dev:rebuild');
    return;
  }
  
  const flowId = flowRes.data.id;
  console.log('✅ Created Flow:', flowId);
  
  // Create the Webhook operation (Request type sends HTTP requests)
  const operationRes = await httpRequest('/operations', 'POST', {
    key: 'trigger_rebuild',
    flow: flowId,
    name: 'Trigger Rebuild',
    type: 'request',
    position_x: 19,
    position_y: 1,
    options: {
      url: webhookUrl,
      method: 'POST',
      body: JSON.stringify({
        event: '{{ $trigger }}',
        collection: '{{ $trigger.payload.collection }}',
        key: '{{ $trigger.payload.key }}'
      }),
      headers: [
        {
          header: 'Content-Type',
          value: 'application/json'
        },
        {
          header: 'X-Directus-Signature',
          value: webhookSecret
        }
      ]
    }
  }, token);
  
  if (operationRes.errors) {
    console.log('⚠️  Operation creation failed:', operationRes.errors[0].message);
    console.log('   Manual rebuilds: yarn dev:rebuild');
    return;
  }
  
  const operationId = operationRes.data.id;
  console.log('✅ Created Webhook operation:', operationId);
  
  // CRITICAL: Link the operation to the Flow by updating the Flow's operation field
  const updateFlowRes = await httpRequest('/flows/' + flowId, 'PATCH', {
    operation: operationId
  }, token);
  
  if (updateFlowRes.errors) {
    console.log('⚠️  Failed to link operation to Flow:', updateFlowRes.errors[0].message);
    console.log('   Manual rebuilds: yarn dev:rebuild');
  } else {
    console.log('✅ Linked operation to Flow');
    console.log('✅ Automatic rebuilds configured via Flows!');
  }
}

setupFlow().catch(err => {
  console.log('⚠️  Flow setup failed:', err.message);
  console.log('   Manual rebuilds: yarn dev:rebuild');
});
FLOWSCRIPT

  FLOW_TOKEN="$TOKEN" WEBHOOK_SECRET="$WEBHOOK_SECRET" WEBHOOK_URL="$WEBHOOK_URL" node /tmp/setup-flow.js 2>/dev/null || {
    echo "⚠️  Flow setup failed (non-critical, continuing...)"
    echo "   Manual rebuilds available: yarn dev:rebuild"
  }
  rm -f /tmp/setup-flow.js
  
  echo "✅ Fresh Directus setup complete!"
fi

# ========================================
# Step 7: Run Directus Server
# ========================================
# Remove trap (we want Directus to run normally now)
# Wait for Directus process (blocks until Directus exits)
trap - EXIT
wait $DIRECTUS_PID
EXIT_CODE=$?

# If Directus exits unexpectedly, fail the container
# This ensures Docker restarts the container if Directus crashes
if [ $EXIT_CODE -ne 0 ]; then
  echo "❌ Directus exited with code $EXIT_CODE"
  exit $EXIT_CODE
fi

