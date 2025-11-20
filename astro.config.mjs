import { defineConfig } from 'astro/config';

export default defineConfig({
    // Static site generation (no adapter needed)
    output: 'static',
    // TODO: Replace with your production site URL or use environment variable
    site: import.meta.env.PUBLIC_SITE_URL || undefined,
    vite: {
        define: {
            'import.meta.env.PUBLIC_DIRECTUS_URL': JSON.stringify(
                process.env.PUBLIC_DIRECTUS_URL || 'http://localhost:8055'
            ),
        },
    },
});
