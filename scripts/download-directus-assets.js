#!/usr/bin/env node

/**
 * Download Directus assets at build time for true static site generation
 * 
 * This is the idiomatic approach for Directus + SSG:
 * - Fetch all content from Directus at build time
 * - Download referenced images locally
 * - Serve everything as static assets
 * - No runtime dependency on Directus
 * 
 * Benefits:
 * - Better performance (no external requests)
 * - Better security (Directus not exposed)
 * - True static site (works offline)
 */

import { createDirectus, rest, readItems } from '@directus/sdk';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import https from 'https';
import http from 'http';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration
const DIRECTUS_URL = process.env.PUBLIC_DIRECTUS_URL || 'http://localhost:8055';
const OUTPUT_DIR = path.join(__dirname, '../public/directus-assets');

console.log('📥 Downloading Directus assets...');
console.log(`   Directus URL: ${DIRECTUS_URL}`);
console.log(`   Output directory: ${OUTPUT_DIR}`);

// Ensure output directory exists with correct permissions
if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true, mode: 0o755 });
    console.log(`   Created directory: ${OUTPUT_DIR}`);
} else {
    // Ensure directory has correct permissions
    try {
        fs.chmodSync(OUTPUT_DIR, 0o755);
    } catch (err) {
        // Ignore permission errors
    }
}

// Initialize Directus client
const directus = createDirectus(DIRECTUS_URL).with(rest());

/**
 * Download a file from URL to local path
 */
function downloadFile(url, filepath) {
    return new Promise((resolve, reject) => {
        const protocol = url.startsWith('https') ? https : http;
        const file = fs.createWriteStream(filepath);

        protocol.get(url, (response) => {
            if (response.statusCode !== 200) {
                reject(new Error(`Failed to download ${url}: ${response.statusCode}`));
                return;
            }

            response.pipe(file);
            file.on('finish', () => {
                file.close();
                resolve();
            });
        }).on('error', (err) => {
            fs.unlink(filepath, () => { }); // Delete the file on error
            reject(err);
        });
    });
}

/**
 * Extract asset IDs from HTML content (just the UUID, no file extension or query params)
 */
function extractAssetIds(content) {
    if (!content) return [];

    // Match Directus asset URLs in various formats
    // Extracts just the UUID part (e.g., "3d969641-d2b7-4b5d-8803-09e9e6ad7bc3")
    const regex = /(?:assets|directus-assets)\/([a-f0-9-]+)/g;
    const matches = [...content.matchAll(regex)];
    return matches.map(m => m[1]).filter((id, index, self) => self.indexOf(id) === index);
}

/**
 * Get asset ID from different field structures
 */
function getAssetId(field) {
    if (!field) return null;
    if (typeof field === 'string') return field;
    if (field.id) return field.id;
    if (field.directus_files_id?.id) return field.directus_files_id.id;
    if (typeof field.directus_files_id === 'string') return field.directus_files_id;
    return null;
}

async function main() {
    try {
        // Fetch all chapters with their content
        console.log('📚 Fetching chapters from Directus...');
        const chapters = await directus.request(
            readItems('chapters', {
                fields: ['*', 'header_image.id', 'header_image.filename_disk'],
            })
        );

        console.log(`   Found ${chapters.length} chapters`);

        // Collect all asset IDs
        const assetIds = new Set();

        for (const chapter of chapters) {
            // Header images
            const headerId = getAssetId(chapter.header_image);
            if (headerId) {
                assetIds.add(headerId);
            }

            // Images in content HTML
            if (chapter.content) {
                const contentAssets = extractAssetIds(chapter.content);
                contentAssets.forEach(id => assetIds.add(id));
            }
        }

        console.log(`   Found ${assetIds.size} unique assets to download`);

        // Download each asset
        let downloaded = 0;
        let skipped = 0;

        for (const assetId of assetIds) {
            // Download the original file from Directus (no transformations)
            const assetUrl = `${DIRECTUS_URL}/assets/${assetId}`;

            // First, get the file metadata to determine the extension
            const metadataUrl = `${DIRECTUS_URL}/assets/${assetId}?download`;

            try {
                // Download with original filename/extension
                // Directus will provide the correct content-type header
                const outputPath = path.join(OUTPUT_DIR, assetId);

                // Check if already exists
                if (fs.existsSync(outputPath)) {
                    // Ensure existing file has correct permissions
                    try {
                        fs.chmodSync(outputPath, 0o644);
                    } catch (err) {
                        // Ignore permission errors on existing files
                    }
                    console.log(`   ⏭️  Skipped (exists): ${assetId}`);
                    skipped++;
                    continue;
                }

                await downloadFile(assetUrl, outputPath);
                // Ensure file is readable by all (required for Astro build process)
                fs.chmodSync(outputPath, 0o644);
                console.log(`   ✅ Downloaded: ${assetId}`);
                downloaded++;
            } catch (error) {
                console.error(`   ❌ Failed to download ${assetId}:`, error.message);
            }
        }

        console.log('');
        console.log(`✅ Download complete!`);
        console.log(`   Downloaded: ${downloaded} files`);
        console.log(`   Skipped: ${skipped} files`);
        console.log(`   Total: ${assetIds.size} assets`);

    } catch (error) {
        console.error('❌ Error downloading assets:', error);
        process.exit(1);
    }
}

main();

