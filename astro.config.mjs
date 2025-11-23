import { defineConfig } from 'astro/config';
import astrobook from 'astrobook';
import { webcore } from 'webcoreui/integration';

export default defineConfig({
    // Static site generation (no adapter needed)
    output: 'static',
    // TODO: Replace with your production site URL or use environment variable
    site: import.meta.env.PUBLIC_SITE_URL || undefined,
    integrations: [
        // WebCore UI integration
        webcore(),
        // Enable Astrobook only in development
        process.env.NODE_ENV === 'development'
            ? astrobook({
                subpath: '/playground', // Access at http://localhost:4321/playground
                directory: 'src/components', // Scan components directory
                css: ['./src/styles/global.scss'], // Include centralized Sass
                title: 'TechnoSite Component Playground',
            })
            : null,
    ],
    vite: {
        resolve: {
            alias: {
                '@blocks': '/src/blocks',
                '@templates': '/src/templates',
                '@components': '/src/components',
                '@img': '/public/img',
            },
        },
        define: {
            'import.meta.env.PUBLIC_DIRECTUS_URL': JSON.stringify(
                process.env.PUBLIC_DIRECTUS_URL || 'http://localhost:8055'
            ),
        },
    },
});
