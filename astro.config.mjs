import { defineConfig } from 'astro/config';
import astrobook from 'astrobook';

export default defineConfig({
    // Static site generation (no adapter needed)
    output: 'static',
    // TODO: Replace with your production site URL or use environment variable
    site: import.meta.env.PUBLIC_SITE_URL || undefined,
    integrations: [
        // Enable Astrobook only in development
        process.env.NODE_ENV === 'development'
            ? astrobook({
                subpath: '/playground', // Access at http://localhost:4321/playground
                directory: 'src/components', // Scan components directory
                css: ['./src/styles/global.css'], // Include centralized CSS
                title: 'TechnoSite Component Playground',
            })
            : null,
    ],
    vite: {
        define: {
            'import.meta.env.PUBLIC_DIRECTUS_URL': JSON.stringify(
                process.env.PUBLIC_DIRECTUS_URL || 'http://localhost:8055'
            ),
        },
    },
});
