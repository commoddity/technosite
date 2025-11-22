import FeaturedBanner from './FeaturedBanner.astro';
import type { Post, Resource } from '../lib/directus';

const mockPost: Post = {
    id: 1,
    status: 'published',
    sort: 1,
    date_created: new Date().toISOString(),
    date_updated: new Date().toISOString(),
    title: 'Building Scalable Web Applications',
    slug: 'scalable-web-apps',
    content: '<p>Learn the essential principles and practices for building web applications that can scale to serve millions of users. This comprehensive guide covers architecture patterns, database optimization, caching strategies, and deployment practices used by leading tech companies. Perfect for developers who want to level up their skills and understand how enterprise-grade systems are built.</p>',
    order: 1,
    header_image: null,
    translations: [],
};

const mockResource: Resource = {
    id: 1,
    status: 'published',
    sort: 1,
    date_created: new Date().toISOString(),
    date_updated: new Date().toISOString(),
    title: 'The Ultimate Guide to TypeScript',
    slug: 'ultimate-typescript-guide',
    description: '<p>A comprehensive resource covering TypeScript from beginner basics to advanced patterns. Learn how to leverage TypeScript to write safer, more maintainable code with better tooling support and caught errors at compile time.</p>',
    resource_type: 'documentation',
    summary: 'Master TypeScript with our complete guide covering all language features and best practices.',
    featured_image: null,
    video_embed_url: null,
    external_url: 'https://www.typescriptlang.org/docs/',
    author: 'TypeScript Team',
    publication_date: new Date().toISOString(),
    tags: 'typescript, javascript, programming',
    featured: true,
};

export default {
    component: FeaturedBanner,
};

export const FeaturedPost = {
    args: {
        item: mockPost,
        label: 'Featured Article',
        imageSize: 'medium',
    },
};

export const FeaturedResource = {
    args: {
        item: mockResource,
        label: 'Featured Resource',
        imageSize: 'medium',
    },
};

export const SmallImage = {
    args: {
        item: mockPost,
        label: 'Latest Post',
        imageSize: 'small',
    },
};

export const LargeImage = {
    args: {
        item: mockPost,
        label: 'Recommended Reading',
        imageSize: 'large',
    },
};

export const CustomLabel = {
    args: {
        item: mockResource,
        label: 'Popular Resource',
        imageSize: 'medium',
    },
};

