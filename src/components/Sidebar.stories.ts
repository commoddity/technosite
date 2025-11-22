import Sidebar from './Sidebar.astro';
import SidebarOpenDecorator from './decorators/SidebarOpenDecorator.astro';
import type { Post } from '../lib/directus';

// Mock post data for stories - matches Post interface exactly
const mockPosts: Post[] = [
    {
        id: 1,
        slug: 'introduction',
        title: 'Introduction to TechnoSite',
        order: 1,
        sort: 1,
        content: 'Getting started with the project.',
        date_created: '2024-01-01T00:00:00Z',
        date_updated: '2024-01-01T00:00:00Z',
        status: 'published',
    },
    {
        id: 2,
        slug: 'getting-started',
        title: 'Getting Started Guide',
        order: 2,
        sort: 2,
        content: 'Step-by-step guide to get started.',
        date_created: '2024-01-02T00:00:00Z',
        date_updated: '2024-01-02T00:00:00Z',
        status: 'published',
    },
    {
        id: 3,
        slug: 'advanced-topics',
        title: 'Advanced Topics',
        order: 3,
        sort: 3,
        content: 'Deep dive into advanced features.',
        date_created: '2024-01-03T00:00:00Z',
        date_updated: '2024-01-03T00:00:00Z',
        status: 'published',
    },
];

export default {
    component: Sidebar,
};

/**
 * Default: Shows sidebar with 3 posts, no selection highlighted
 */
export const Default = {
    args: {
        posts: mockPosts,
        currentSlug: undefined,
    },
    decorators: [
        { component: SidebarOpenDecorator },
    ],
};

/**
 * WithCurrentPost: Shows sidebar with one post highlighted as current
 */
export const WithCurrentPost = {
    args: {
        posts: mockPosts,
        currentSlug: 'getting-started',
    },
    decorators: [
        { component: SidebarOpenDecorator },
    ],
};

/**
 * Empty: Edge case - sidebar with no posts
 * Note: Sidebar will show with SearchInput and "Table of Contents" heading, but empty post list
 */
export const Empty = {
    args: {
        posts: [],
        currentSlug: undefined,
    },
    decorators: [
        { component: SidebarOpenDecorator },
    ],
};

/**
 * ManyPosts: Performance test with 20 posts to test scrolling
 */
export const ManyPosts = {
    args: {
        posts: Array.from({ length: 20 }, (_, i) => ({
            id: i + 1,
            slug: `post-${i + 1}`,
            title: `Post ${i + 1}: Understanding Component Architecture and Best Practices`,
            order: i + 1,
            sort: i + 1,
            content: `Content for post ${i + 1}`,
            date_created: '2024-01-01T00:00:00Z',
            date_updated: '2024-01-01T00:00:00Z',
            status: 'published' as const,
        })),
        currentSlug: 'post-10',
    },
    decorators: [
        { component: SidebarOpenDecorator },
    ],
};

