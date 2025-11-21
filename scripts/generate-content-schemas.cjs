#!/usr/bin/env node
/**
 * Generates JSON schema from TypeScript content-type-schemas.ts
 * Run: yarn generate-schemas
 * Output: scripts/content-type-schemas.json
 */

const fs = require('fs');
const path = require('path');

// Register ts-node to handle TypeScript imports (dev dependency)
require('ts-node').register({
  transpileOnly: true,  // Faster, skip type checking
  compilerOptions: {
    module: 'commonjs'  // Compatible with Node.js require()
  }
});

try {
  // Import the TypeScript schema file
  const { contentTypeSchemas } = require('./content-type-schemas.ts');
  
  // Validate structure
  if (!contentTypeSchemas || typeof contentTypeSchemas !== 'object') {
    throw new Error('contentTypeSchemas export not found or invalid');
  }
  
  // Output path
  const outputPath = path.join(__dirname, 'content-type-schemas.json');
  
  // Write JSON with pretty formatting
  fs.writeFileSync(
    outputPath,
    JSON.stringify(contentTypeSchemas, null, 2),
    'utf-8'
  );
  
  const contentTypes = Object.keys(contentTypeSchemas);
  console.log('✅ Generated content-type-schemas.json');
  console.log(`   Location: ${outputPath}`);
  console.log(`   Content types (${contentTypes.length}): ${contentTypes.join(', ')}`);
  
} catch (error) {
  console.error('❌ Schema generation failed:', error.message);
  process.exit(1);
}

