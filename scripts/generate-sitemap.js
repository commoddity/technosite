import { readdirSync, statSync, existsSync } from 'fs';
import { writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// TODO: Replace with your production site URL or use environment variable
const SITE_URL = process.env.PUBLIC_SITE_URL || 'https://your-site.com';
const DIST_DIR = join(__dirname, '../dist');
const CHAPTERS_DIR = join(DIST_DIR, 'chapters');
const SITEMAP_FILE = 'sitemap.xml';

/**
 * Extract chapter slugs from built HTML files
 * Similar approach to generate-pdf.js
 */
function extractChaptersFromBuiltSite() {
    console.log('📖 Extracting chapter list from built HTML...');

    if (!existsSync(CHAPTERS_DIR)) {
        throw new Error(`Chapters directory not found: ${CHAPTERS_DIR}`);
    }

    // Get all chapter directories
    const chapterDirs = readdirSync(CHAPTERS_DIR, { withFileTypes: true })
        .filter(dirent => dirent.isDirectory())
        .map(dirent => dirent.name);

    // Get modification times for each chapter
    const chapters = chapterDirs.map(slug => {
        const chapterPath = join(CHAPTERS_DIR, slug, 'index.html');
        let lastmod = new Date().toISOString();

        if (existsSync(chapterPath)) {
            const stats = statSync(chapterPath);
            lastmod = stats.mtime.toISOString();
        }

        return { slug, lastmod };
    });

    console.log(`✅ Found ${chapters.length} chapters`);
    return chapters;
}

async function generateSitemap() {
    try {
        console.log('🗺️  Generating sitemap.xml...');

        // Extract chapters from built site (same approach as PDF script)
        const chapters = extractChaptersFromBuiltSite();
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
    ${chapters.map((chapter) => `
    <url>
        <loc>${SITE_URL}/chapters/${chapter.slug}</loc>
        <lastmod>${chapter.lastmod}</lastmod>
        <changefreq>monthly</changefreq>
        <priority>0.8</priority>
    </url>`).join('')}
</urlset>`.trim();

        // Write sitemap to dist directory
        const outputPath = join(DIST_DIR, SITEMAP_FILE);
        writeFileSync(outputPath, sitemap, 'utf-8');

        console.log(`✅ Sitemap generated: ${outputPath}`);
        console.log(`   - Homepage: 1 URL`);
        console.log(`   - Chapters: ${chapters.length} URLs`);
        console.log(`   - Total: ${chapters.length + 1} URLs`);
    } catch (error) {
        console.error('❌ Error generating sitemap:', error);
        process.exit(1);
    }
}

generateSitemap();

