#!/usr/bin/env node
/**
 * Generates JSON schema from TypeScript content-types.ts
 * Run: yarn schemas:generate
 * Output: directus/schemas/content-types.json
 */

const fs = require('fs');
const path = require('path');

async function generate() {
  try {
    // Use dynamic import for ES module TypeScript file
    const { contentTypeSchemas } = await import('./content-types.ts');

    // Validate structure
    if (!contentTypeSchemas || typeof contentTypeSchemas !== 'object') {
      throw new Error('contentTypeSchemas export not found or invalid');
    }

    // Output path
    const outputPath = path.join(__dirname, 'content-types.json');

    // Write JSON with pretty formatting
    fs.writeFileSync(
      outputPath,
      JSON.stringify(contentTypeSchemas, null, 2),
      'utf-8'
    );

    const contentTypes = Object.keys(contentTypeSchemas);
    console.log('✅ Generated content-types.json');
    console.log(`   Location: ${outputPath}`);
    console.log(`   Content types (${contentTypes.length}): ${contentTypes.join(', ')}`);

  } catch (error) {
    console.error('❌ Schema generation failed:', error.message);
    process.exit(1);
  }
}

generate();
