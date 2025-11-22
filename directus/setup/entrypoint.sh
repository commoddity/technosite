#!/bin/sh
# ========================================
# Directus Collection Setup Script
# ========================================
# Purpose: Dynamically create/update Directus collections from JSON schema
# This script is called by deploy/shared/entrypoint-directus.sh
#
# What it does:
#   1. Load content type schemas from JSON
#   2. For each schema:
#      - Check if collection exists
#      - Create collection with all fields if missing
#      - Add missing fields if collection exists (incremental update)
#   3. Setup public permissions for all collections
#   4. Setup Flow to monitor all collections for auto-rebuilds
#
# Note: This script is idempotent (safe to run multiple times)
# ========================================

set -e  # Exit immediately if a command exits with a non-zero status
set -u  # Treat unset variables as an error

echo "🔧 Starting Directus collection setup from schema..."

# Verify TOKEN is provided
if [ -z "${TOKEN:-}" ]; then
  echo "❌ TOKEN environment variable required"
  exit 1
fi

# Load schemas from JSON
SCHEMAS_FILE="/app/directus/schemas/content-types.json"
if [ ! -f "$SCHEMAS_FILE" ]; then
  echo "❌ Schema file not found: $SCHEMAS_FILE"
  exit 1
fi

echo "📋 Loading schemas from: $SCHEMAS_FILE"

# ========================================
# Dynamic Collection Setup (from JSON)
# ========================================
node -e "
  const http = require('http');
  const fs = require('fs');
  
  // Load schemas
  const schemasFile = '/app/directus/schemas/content-types.json';
  const schemas = JSON.parse(fs.readFileSync(schemasFile, 'utf-8'));
  const token = '${TOKEN}';
  
  // HTTP request helper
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
  
  // Check if collection exists
  async function collectionExists(collectionName) {
    try {
      const response = await httpRequest('/collections/' + collectionName, 'GET', {}, token);
      return response.data && response.data.collection === collectionName;
    } catch (error) {
      return false;
    }
  }
  
  // Get existing fields for a collection
  async function getExistingFields(collectionName) {
    try {
      const response = await httpRequest('/fields/' + collectionName, 'GET', {}, token);
      return response.data ? response.data.map(f => f.field) : [];
    } catch (error) {
      return [];
    }
  }
  
  // Create collection
  async function createCollection(schema) {
    const collectionName = schema.directusSchema.collection.collection;
    console.log('📦 Creating collection: ' + collectionName);
    
    try {
      await httpRequest('/collections', 'POST', schema.directusSchema.collection, token);
      console.log('✅ Created collection: ' + collectionName);
      return true;
    } catch (error) {
      console.error('❌ Failed to create collection ' + collectionName + ':', error.message);
      return false;
    }
  }
  
  // Create field
  async function createField(collectionName, fieldDef) {
    try {
      await httpRequest('/fields/' + collectionName, 'POST', fieldDef, token);
      console.log('  ✅ Created field: ' + fieldDef.field);
      return true;
    } catch (error) {
      console.error('  ❌ Failed to create field ' + fieldDef.field + ':', error.message);
      return false;
    }
  }
  
  // Create relation
  async function createRelation(relationDef) {
    try {
      await httpRequest('/relations', 'POST', relationDef, token);
      console.log('  ✅ Created relation for: ' + relationDef.field);
      return true;
    } catch (error) {
      // Relations might already exist, that's okay
      return false;
    }
  }
  
  // Setup permissions for a collection
  async function setupPermissions(collectionName, fields) {
    try {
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
        console.log('  ✅ Created public policy');
      }
      
      // Create read permission for collection
      await httpRequest('/permissions', 'POST', {
        policy: publicPolicyId,
        collection: collectionName,
        action: 'read',
        permissions: {},
        fields: fields
      }, token);
      console.log('  ✅ Configured permissions for: ' + collectionName);
      
      // Ensure files permission exists (for image fields)
      await httpRequest('/permissions', 'POST', {
        policy: publicPolicyId,
        collection: 'directus_files',
        action: 'read',
        permissions: {},
        fields: ['*']
      }, token);
      
      // Assign policy to public role
      await httpRequest('/access', 'POST', {
        policy: publicPolicyId,
        role: null
      }, token);
      
      return true;
    } catch (error) {
      // Permissions might already exist, that's okay
      return false;
    }
  }
  
  // Main setup function
  async function setup() {
    const contentTypeNames = Object.keys(schemas);
    console.log('📦 Found ' + contentTypeNames.length + ' content type(s): ' + contentTypeNames.join(', '));
    
    for (const contentTypeName of contentTypeNames) {
      const schema = schemas[contentTypeName];
      const collectionName = schema.directusSchema.collection.collection;
      
      console.log('\\n🔍 Processing: ' + collectionName);
      
      // Check if collection exists
      const exists = await collectionExists(collectionName);
      
      if (!exists) {
        // Create new collection
        console.log('  📦 Collection does not exist, creating...');
        const created = await createCollection(schema);
        if (!created) continue;
        
        // Create all fields
        console.log('  📋 Creating fields...');
        for (const fieldDef of schema.directusSchema.fields) {
          await createField(collectionName, fieldDef);
          
          // Create relation if defined
          if (fieldDef.relation) {
            await createRelation(fieldDef.relation);
          }
        }
        
        // Setup permissions
        console.log('  🔓 Configuring permissions...');
        await setupPermissions(collectionName, schema.directusSchema.permissions.fields);
        
      } else {
        // Collection exists, check for missing fields
        console.log('  ℹ️  Collection exists, checking for missing fields...');
        const existingFields = await getExistingFields(collectionName);
        const schemaFields = schema.directusSchema.fields.map(f => f.field);
        const missingFields = schemaFields.filter(f => !existingFields.includes(f));
        
        if (missingFields.length > 0) {
          console.log('  📋 Adding ' + missingFields.length + ' missing field(s): ' + missingFields.join(', '));
          for (const fieldDef of schema.directusSchema.fields) {
            if (missingFields.includes(fieldDef.field)) {
              await createField(collectionName, fieldDef);
              
              // Create relation if defined
              if (fieldDef.relation) {
                await createRelation(fieldDef.relation);
              }
            }
          }
        } else {
          console.log('  ✅ All fields exist, no updates needed');
        }
      }
    }
    
    console.log('\\n✅ Directus collection setup complete!');
    console.log('   Collections created/updated: ' + contentTypeNames.join(', '));
  }
  
  setup().catch(err => {
    console.error('❌ Collection setup failed:', err.message);
    process.exit(1);
  });
" || {
  echo "❌ Collection setup failed"
  exit 1
}

# ========================================
# Setup Flow for Automatic Rebuilds
# ========================================
echo ""
echo "🔧 Setting up Flow for automatic rebuilds..."

# Create temporary Node.js script for Flow setup
cat > /tmp/setup-flow.js << 'FLOWSCRIPT'
const http = require('http');
const fs = require('fs');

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
  
  // Load schemas to get list of collections
  const schemas = JSON.parse(fs.readFileSync('/app/directus/schemas/content-types.json', 'utf-8'));
  const collections = Object.values(schemas).map(s => s.directusSchema.collection.collection);
  
  console.log('📦 Monitoring collections: ' + collections.join(', '));
  
  // Create the Flow
  const flowRes = await httpRequest('/flows', 'POST', {
    name: 'Auto Rebuild Site',
    status: 'active',
    trigger: 'event',
    accountability: 'all',
    options: {
      type: 'action',
      scope: ['items.create', 'items.update', 'items.delete'],
      collections: collections  // Dynamically monitor all registered collections
    }
  }, token);
  
  if (flowRes.errors) {
    console.log('⚠️  Flow creation failed:', flowRes.errors[0].message);
    console.log('   Manual rebuilds: yarn dev:rebuild');
    return;
  }
  
  const flowId = flowRes.data.id;
  console.log('✅ Created Flow:', flowId);
  
  // Create the Webhook operation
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
        event: '{{ \$trigger }}',
        collection: '{{ \$trigger.payload.collection }}',
        key: '{{ \$trigger.payload.key }}'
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
  
  // Link the operation to the Flow
  const updateFlowRes = await httpRequest('/flows/' + flowId, 'PATCH', {
    operation: operationId
  }, token);
  
  if (updateFlowRes.errors) {
    console.log('⚠️  Failed to link operation to Flow:', updateFlowRes.errors[0].message);
    console.log('   Manual rebuilds: yarn dev:rebuild');
  } else {
    console.log('✅ Linked operation to Flow');
    console.log('✅ Automatic rebuilds configured!');
  }
}

setupFlow().catch(err => {
  console.log('⚠️  Flow setup failed:', err.message);
  console.log('   Manual rebuilds: yarn dev:rebuild');
});
FLOWSCRIPT

FLOW_TOKEN="$TOKEN" WEBHOOK_SECRET="${WEBHOOK_SECRET:-}" WEBHOOK_URL="${WEBHOOK_URL:-}" node /tmp/setup-flow.js 2>/dev/null || {
  echo "⚠️  Flow setup failed (non-critical, continuing...)"
  echo "   Manual rebuilds available: yarn dev:rebuild"
}
rm -f /tmp/setup-flow.js

echo ""
echo "✅ Directus setup script complete!"

