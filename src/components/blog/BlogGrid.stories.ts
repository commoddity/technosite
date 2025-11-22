import BlogGrid from './BlogGrid.astro';
import type { Post } from '../../lib/directus';

const mockPosts: Post[] = [
    {
        id: 1,
        status: 'published',
        sort: 1,
        date_created: new Date().toISOString(),
        date_updated: new Date().toISOString(),
        title: 'Getting Started with React Hooks',
        slug: 'react-hooks-intro',
        content: '<p>Learn how to use React Hooks to manage state and side effects in functional components. This guide covers useState, useEffect, and custom hooks with practical examples.</p>',
        order: 1,
        header_image: null,
        translations: [],
    },
    {
        id: 2,
        status: 'published',
        sort: 2,
        date_created: new Date(Date.now() - 86400000).toISOString(),
        date_updated: new Date(Date.now() - 86400000).toISOString(),
        title: 'CSS Grid Layout Mastery',
        slug: 'css-grid-mastery',
        content: '<p>Master CSS Grid for creating complex, responsive layouts with ease. Learn about grid containers, items, and advanced techniques for modern web design.</p>',
        order: 2,
        header_image: null,
        translations: [],
    },
    {
        id: 3,
        status: 'published',
        sort: 3,
        date_created: new Date(Date.now() - 172800000).toISOString(),
        date_updated: new Date(Date.now() - 172800000).toISOString(),
        title: 'JavaScript Async/Await Guide',
        slug: 'async-await-guide',
        content: '<p>Understand async/await syntax and how it simplifies working with Promises. Learn best practices for error handling and managing asynchronous operations.</p>',
        order: 3,
        header_image: null,
        translations: [],
    },
];

export default {
    component: BlogGrid,
};

export const Default = {
    args: {
        posts: mockPosts,
        showExcerpt: true,
        showImage: false,
    },
};

export const WithExcerpts = {
    args: {
        posts: mockPosts,
        showExcerpt: true,
        showImage: false,
    },
};

export const WithoutExcerpts = {
    args: {
        posts: mockPosts,
        showExcerpt: false,
        showImage: false,
    },
};

export const Empty = {
    args: {
        posts: [],
        showExcerpt: true,
        showImage: false,
    },
};

export const SinglePost = {
    args: {
        posts: [mockPosts[0]],
        showExcerpt: true,
        showImage: false,
    },
};

export const ManyPosts = {
    args: {
        posts: Array.from({ length: 12 }, (_, i) => ({
            ...mockPosts[i % mockPosts.length],
            id: i + 1,
            order: i + 1,
            slug: `post-${i + 1}`,
        })),
        showExcerpt: true,
        showImage: false,
    },
};

