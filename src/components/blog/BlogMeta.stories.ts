import BlogMeta from './BlogMeta.astro';
import type { Post } from '../../lib/directus';

const mockPost: Post = {
    id: 1,
    status: 'published',
    sort: 1,
    date_created: '2025-01-15T09:30:00.000Z',
    date_updated: '2025-01-15T09:30:00.000Z',
    title: 'Building Scalable Web Applications',
    slug: 'scalable-web-apps',
    content: `<p>Creating scalable web applications requires careful planning and thoughtful architecture decisions. In this comprehensive guide, we'll explore the key principles and patterns that successful companies use to build systems that can handle millions of users. We'll dive deep into horizontal scaling, database optimization, caching strategies, and microservices architecture. You'll learn about load balancing, containerization, and deployment pipelines. By the end of this guide, you'll have a solid understanding of how to design and implement scalable systems from the ground up. This article covers best practices used by leading tech companies and includes practical examples and code snippets that you can apply to your own projects immediately.</p>`,
    order: 1,
    header_image: null,
    translations: [],
};

export default {
    component: BlogMeta,
};

export const Default = {
    args: {
        post: mockPost,
        showAuthor: true,
        showTags: false,
        showReadTime: true,
    },
};

export const FullMeta = {
    args: {
        post: mockPost,
        showAuthor: true,
        showTags: true,
        showReadTime: true,
    },
};

export const OnlyDate = {
    args: {
        post: mockPost,
        showAuthor: false,
        showTags: false,
        showReadTime: false,
    },
};

export const WithReadTime = {
    args: {
        post: mockPost,
        showAuthor: true,
        showTags: false,
        showReadTime: true,
    },
};

export const Draft = {
    args: {
        post: {
            ...mockPost,
            status: 'draft',
        },
        showAuthor: true,
        showTags: false,
        showReadTime: true,
    },
};

