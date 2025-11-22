#!/usr/bin/env node
/**
 * Generates JSON schema from TypeScript content-types.ts
 * Automatically ensures all content types have properly configured slug fields
 * Run: yarn schemas:generate
 * Output: directus/schemas/content-types.json
 */

const fs = require('fs');
const path = require('path');

async function generate() {
  try {
    // Use dynamic import for ES modules
    const { contentTypeSchemas } = await import('./content-types.ts');
    const { ensureAllSlugs } = await import('./generator-helpers.ts');

    // Validate structure
    if (!contentTypeSchemas || typeof contentTypeSchemas !== 'object') {
      throw new Error('contentTypeSchemas export not found or invalid');
    }

    // Auto-inject slug fields into all content types
    // This ensures even if a content type was defined without a slug,
    // it will automatically get one with correct configuration
    ensureAllSlugs(contentTypeSchemas);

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
    console.log(`   Note: Slug fields auto-injected and validated for all content types`);

  } catch (error) {
    console.error('❌ Schema generation failed:', error.message);
    process.exit(1);
  }
}

generate();
