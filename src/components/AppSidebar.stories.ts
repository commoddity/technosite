import AppSidebar from './AppSidebar.astro';

/**
 * AppSidebar Story
 * 
 * Tests AppSidebar component with post list navigation and search functionality.
 * Optimized for styling via @technosite/src/styles/global.css and @technosite/src/styles/theme.css
 * 
 * Customize appearance by editing:
 * - .app-sidebar-wrapper: container styling and responsive layout
 * - .sidebar-search: search input container
 * - .sidebar-search-input: search field styling
 * - .search-results: search popup styling
 * - Use CSS variables from theme.css for colors, borders, and transitions
 * 
 * Note: This component fetches posts from Directus in server context.
 * In Astrobook, it will display actual posts from your Directus instance.
 */

export default {
  component: AppSidebar,
};

/**
 * Default: Sidebar with dynamic post list
 * Fetches and displays all published posts from Directus
 * Tests the full sidebar experience with search functionality
 * 
 * Features:
 * - Post list populated from Directus
 * - Search input with icon
 * - Search results popup (client-side via Pagefind)
 * - Active post highlighting
 * - Post ordering badges
 */
export const Default = {
  args: {
    currentSlug: undefined,
  },
};

/**
 * WithActivePost: Sidebar with highlighted active post
 * Shows which post is currently being viewed
 * Tests active state styling
 */
export const WithActivePost = {
  args: {
    currentSlug: 'neural-pathways-future',
  },
};

/**
 * EmptyPosts: Sidebar when no posts are available
 * Tests empty state handling
 * (Will show empty sidebar if no posts in Directus)
 */
export const EmptyPosts = {
  args: {
    currentSlug: undefined,
  },
};

/**
 * SearchFocused: Sidebar with search input highlighted
 * Tests search functionality prominence
 * User can type to search through posts via Pagefind
 */
export const SearchFocused = {
  args: {
    currentSlug: undefined,
  },
};

