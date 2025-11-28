import FloatingMenuPreview from './FloatingMenu.preview.astro';
import type { FloatingMenuProps } from './floatingMenu';
import type { Post } from '@/lib/directus';

/**
 * FloatingMenu Story
 * 
 * Tests FloatingMenu component with various positions, post lists, and states.
 * Uses Philip K. Dick book titles for mock data.
 * 
 * Note: Uses FloatingMenu.preview.astro wrapper to contain the Sheet component
 * within Astrobook's viewport (transform: translateZ(0) creates a containing block
 * for fixed positioning).
 * 
 * Customize appearance by editing:
 * - .floating-menu: glass morphism effect
 * - .floating-menu-item: menu item styling
 * - .floating-menu-item.current: active post highlighting with border and colored bar
 * - Use CSS variables from theme.scss for colors, spacing, and typography
 */

// Philip K. Dick book titles for mock data
const philipKDickBooks: string[] = [
    'Do Androids Dream of Electric Sheep?',
    'The Man in the High Castle',
    'A Scanner Darkly',
    'Ubik',
    'Flow My Tears, The Policeman Said',
    'The Three Stigmata of Palmer Eldritch',
    'VALIS',
    'Minority Report',
    'The Penultimate Truth',
    'Martian Time-Slip',
    'Now Wait for Last Year',
    'The Simulacra',
    'Dr. Bloodmoney, or How We Got Along After the Bomb',
    'We Can Build You',
    'Clans of the Alphane Moon',
    'The Zap Gun',
    'Counter-Clock World',
    'The Crack in Space',
    'Our Friends from Frolix 8',
    'A Maze of Death',
    'Radio Free Albemuth',
    'The Divine Invasion',
    'The Transmigration of Timothy Archer',
];

// Helper function to create mock Post from book title
function createMockPost(title: string, index: number): Post {
    const slug = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');

    const date = new Date();
    date.setDate(date.getDate() - index * 7); // Spread posts over time

    return {
        id: index + 1,
        status: 'published',
        sort: index + 1,
        date_created: date.toISOString(),
        date_updated: date.toISOString(),
        title,
        slug,
        content: `<p>This is a mock post about ${title}.</p>`,
        order: index + 1,
        author: 'Philip K. Dick',
    };
}

// Create mock posts
const mockPosts: Post[] = philipKDickBooks.slice(0, 8).map((title, index) =>
    createMockPost(title, index)
);

const mockPostsMany: Post[] = philipKDickBooks.map((title, index) =>
    createMockPost(title, index)
);

const mockPostsEmpty: Post[] = [];

const mockPostsWithCurrent: Post[] = philipKDickBooks.slice(0, 8).map((title, index) =>
    createMockPost(title, index)
);
const currentSlug = mockPostsWithCurrent[3].slug; // "ubik"

export default {
    component: FloatingMenuPreview,
};

/**
 * Default: Basic menu with mock posts, right position
 * Tests basic functionality with standard post list
 */
export const Default = {
    args: {
        posts: mockPosts,
        position: 'right' as const,
        id: 'floating-menu-default',
        defaultOpen: true,
        triggerText: 'Toggle Menu',
    },
};

/**
 * LeftPosition: Menu sliding from left
 * Tests left-side positioning
 */
export const LeftPosition = {
    args: {
        posts: mockPosts,
        position: 'left' as const,
        id: 'floating-menu-left',
        defaultOpen: true,
        triggerText: 'Toggle Menu (Left)',
    },
};

/**
 * TopPosition: Menu sliding from top
 * Tests top positioning
 */
export const TopPosition = {
    args: {
        posts: mockPosts,
        position: 'top' as const,
        id: 'floating-menu-top',
        defaultOpen: true,
        triggerText: 'Toggle Menu (Top)',
    },
};

/**
 * BottomPosition: Menu sliding from bottom
 * Tests bottom positioning
 */
export const BottomPosition = {
    args: {
        posts: mockPosts,
        position: 'bottom' as const,
        id: 'floating-menu-bottom',
        defaultOpen: true,
        triggerText: 'Toggle Menu (Bottom)',
    },
};

/**
 * WithCurrentPost: Menu with active post highlighted
 * Tests current post highlighting with minimal border and colored bar
 */
export const WithCurrentPost = {
    args: {
        posts: mockPostsWithCurrent,
        position: 'right' as const,
        currentSlug,
        id: 'floating-menu-current',
        defaultOpen: true,
        triggerText: 'Toggle Menu (Current Highlighted)',
    },
};

/**
 * ManyPosts: Menu with 20+ posts to test scrolling
 * Tests scrolling behavior with many items
 */
export const ManyPosts = {
    args: {
        posts: mockPostsMany,
        position: 'right' as const,
        id: 'floating-menu-many',
        defaultOpen: true,
        triggerText: 'Toggle Menu (Many Posts)',
    },
};

/**
 * EmptyPosts: Empty state with no posts
 * Tests empty state handling
 */
export const EmptyPosts = {
    args: {
        posts: mockPostsEmpty,
        position: 'right' as const,
        id: 'floating-menu-empty',
        defaultOpen: true,
        triggerText: 'Toggle Menu (Empty)',
    },
};

