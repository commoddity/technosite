# Public Assets

This directory contains public assets for your site. Replace the placeholder files with your own branded assets.

## Required Assets

### Favicons
Replace these files with your site's favicon in multiple formats:
- `favicon.ico` - ICO format for older browsers
- `favicon-96x96.png` - PNG fallback (96x96 pixels)
- `favicon.svg` - SVG format for modern browsers
- `apple-touch-icon.png` - Apple touch icon (180x180 pixels recommended)

### Web App Manifest Icons
Replace these for PWA support:
- `web-app-manifest-192x192.png` - 192x192 pixels
- `web-app-manifest-512x512.png` - 512x512 pixels

### Site Thumbnail
- `thumbnail.png` - Used for Open Graph and social media previews (1200x630 pixels recommended)

### Icons
The `icons/` directory contains UI icons:
- `logo.svg` - Site logo (used in sidebar toggle)
- `close.svg` - Close button icon
- `download.svg` - Download button icon
- `search.svg` - Search icon

Replace these with your own icons or keep the generic ones if they work for your design.

## Fonts

The `fonts/` directory contains Arial MT font files. You can:
1. Keep these as default fonts
2. Replace with your own font files
3. Configure custom fonts via Directus (see Phase 4.5 in PLAN.md)

## Notes

- All image assets should be optimized for web use
- SVG files should be optimized and accessible
- Favicon files are referenced in `src/layouts/BaseLayout.astro`
- The site.webmanifest file also needs to be updated with your site name (see `public/site.webmanifest`)

