import BlogCard from './BlogCard.astro';
import type { Post } from '../../lib/directus';

const mockPost: Post = {
    id: 1,
    status: 'published',
    sort: 1,
    date_created: new Date().toISOString(),
    date_updated: new Date().toISOString(),
    title: 'Getting Started with Modern Web Development',
    slug: 'getting-started-modern-web-dev',
    content: '<p>Learn the fundamentals of modern web development including HTML, CSS, JavaScript, and popular frameworks. This comprehensive guide covers best practices, tools, and workflows to help you build professional web applications. Discover how to structure your projects, optimize performance, and deploy to production with confidence.</p>',
    order: 1,
    header_image: null,
    translations: [],
};

const mockPostWithImage: Post = {
    ...mockPost,
    id: 2,
    title: 'Advanced TypeScript Patterns',
    slug: 'advanced-typescript-patterns',
    order: 2,
    header_image: {
        id: 'image-123',
        filename_disk: 'typescript-header.jpg',
    },
};

export default {
    component: BlogCard,
};

export const Default = {
    args: {
        post: mockPost,
        showExcerpt: true,
        showImage: false,
    },
};

export const WithImage = {
    args: {
        post: mockPostWithImage,
        showExcerpt: true,
        showImage: true,
    },
};

export const NoExcerpt = {
    args: {
        post: mockPost,
        showExcerpt: false,
        showImage: false,
    },
};

export const LongContent = {
    args: {
        post: {
            ...mockPost,
            id: 3,
            title: 'The Complete Guide to Building Scalable Applications',
            slug: 'scalable-applications-guide',
            content: `<p>This comprehensive guide explores the principles and practices needed to build applications that can scale to millions of users. We'll cover architecture patterns, database optimization, caching strategies, load balancing, and microservices. You'll learn how to design systems that are not just functional but also resilient, maintainable, and cost-effective. Topics include horizontal and vertical scaling, database replication, API design, monitoring and alerting systems, and continuous deployment practices. Perfect for developers looking to level up their skills and understand how large-scale systems are built and maintained.</p>`,
            order: 3,
        },
        showExcerpt: true,
        showImage: false,
    },
};

