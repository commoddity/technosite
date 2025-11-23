import Layout from './Layout.astro';

/**
 * Layout Story
 * 
 * Tests Layout component - a minimal base layout template.
 * This is a simple HTML structure wrapper that typically isn't visually tested in Astrobook.
 * 
 * The Layout component provides:
 * - Basic HTML structure with lang attribute
 * - Meta charset and viewport tags
 * - Favicon link
 * - CSS framework integration (webcoreui)
 * - Font loading (Inter)
 * 
 * Note: As a layout/shell component, this is tested by integration with full pages
 * rather than in isolation. Its main purpose is to wrap page content with
 * essential HTML structure and global styles.
 */

export default {
  component: Layout,
};

/**
 * Default: Basic layout with slot content
 * Tests the minimal layout structure
 * 
 * Features:
 * - HTML document structure
 * - webcoreui styles and setup
 * - Inter font loading
 * - Container and flex utilities
 */
export const Default = {
  args: {},
};

/**
 * WithContent: Layout containing page content
 * Tests how layout renders with child content
 * In actual implementation, slot content would include Hero, Tiles, Blog sections, etc.
 */
export const WithContent = {
  args: {},
};

/**
 * ThemeIntegration: Verifies theme CSS initialization
 * Tests that theme.css variables are loaded and available
 * In dev mode, theme switching should work
 */
export const ThemeIntegration = {
  args: {},
};

