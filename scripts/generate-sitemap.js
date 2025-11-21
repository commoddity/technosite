import { readdirSync, statSync, existsSync } from 'fs';
import { writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// TODO: Replace with your production site URL or use environment variable
const SITE_URL = process.env.PUBLIC_SITE_URL || 'https://your-site.com';
const DIST_DIR = join(__dirname, '../dist');
const POSTS_DIR = join(DIST_DIR, 'posts');
const SITEMAP_FILE = 'sitemap.xml';

/**
 * Extract post slugs from built HTML files
 * Similar approach to generate-pdf.js
 */
function extractPostsFromBuiltSite() {
    console.log('📖 Extracting post list from built HTML...');

    if (!existsSync(POSTS_DIR)) {
        throw new Error(`Posts directory not found: ${POSTS_DIR}`);
    }

    // Get all post directories
    const postDirs = readdirSync(POSTS_DIR, { withFileTypes: true })
        .filter(dirent => dirent.isDirectory())
        .map(dirent => dirent.name);

    // Get modification times for each post
    const posts = postDirs.map(slug => {
        const postPath = join(POSTS_DIR, slug, 'index.html');
        let lastmod = new Date().toISOString();

        if (existsSync(postPath)) {
            const stats = statSync(postPath);
            lastmod = stats.mtime.toISOString();
        }

        return { slug, lastmod };
    });

    console.log(`✅ Found ${posts.length} posts`);
    return posts;
}

async function generateSitemap() {
    try {
        console.log('🗺️  Generating sitemap.xml...');

        // Extract posts from built site (same approach as PDF script)
        const posts = extractPostsFromBuiltSite();
        const lastmod = new Date().toISOString();

        // Build sitemap XML
        const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
    <!-- Homepage -->
    <url>
        <loc>${SITE_URL}/</loc>
        <lastmod>${lastmod}</lastmod>
        <changefreq>weekly</changefreq>
        <priority>1.0</priority>
    </url>
    ${posts.map((post) => `
    <url>
        <loc>${SITE_URL}/posts/${post.slug}</loc>
        <lastmod>${post.lastmod}</lastmod>
        <changefreq>monthly</changefreq>
        <priority>0.8</priority>
    </url>`).join('')}
</urlset>`.trim();

        // Write sitemap to dist directory
        const outputPath = join(DIST_DIR, SITEMAP_FILE);
        writeFileSync(outputPath, sitemap, 'utf-8');

        console.log(`✅ Sitemap generated: ${outputPath}`);
        console.log(`   - Homepage: 1 URL`);
        console.log(`   - Posts: ${posts.length} URLs`);
        console.log(`   - Total: ${posts.length + 1} URLs`);
    } catch (error) {
        console.error('❌ Error generating sitemap:', error);
        process.exit(1);
    }
}

generateSitemap();

