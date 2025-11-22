import ResourceGrid from './ResourceGrid.astro';
import type { Resource } from '../../lib/directus';

const mockResources: Resource[] = [
    {
        id: 1,
        status: 'published',
        sort: 1,
        date_created: new Date().toISOString(),
        date_updated: new Date().toISOString(),
        title: 'React Hooks: A Complete Guide',
        slug: 'react-hooks-guide',
        description: '<p>Comprehensive guide to using React Hooks for state management and side effects in functional components.</p>',
        resource_type: 'blog_post',
        summary: 'Master React Hooks with practical examples and best practices.',
        featured_image: null,
        video_embed_url: null,
        external_url: 'https://react.dev/reference/react/hooks',
        author: 'React Team',
        publication_date: new Date().toISOString(),
        tags: 'react, javascript, hooks',
        featured: true,
    },
    {
        id: 2,
        status: 'published',
        sort: 2,
        date_created: new Date(Date.now() - 86400000).toISOString(),
        date_updated: new Date(Date.now() - 86400000).toISOString(),
        title: 'TypeScript Deep Dive',
        slug: 'typescript-deepdive',
        description: '<p>Learn advanced TypeScript concepts and patterns for building robust applications.</p>',
        resource_type: 'documentation',
        summary: 'Explore advanced TypeScript features and best practices.',
        featured_image: null,
        video_embed_url: null,
        external_url: 'https://www.typescriptlang.org/docs/handbook/',
        author: 'TypeScript Team',
        publication_date: new Date(Date.now() - 86400000).toISOString(),
        tags: 'typescript, javascript, programming',
        featured: false,
    },
    {
        id: 3,
        status: 'published',
        sort: 3,
        date_created: new Date(Date.now() - 172800000).toISOString(),
        date_updated: new Date(Date.now() - 172800000).toISOString(),
        title: 'Web Performance Optimization',
        slug: 'web-perf-optimization',
        description: '<p>Techniques and strategies for optimizing web application performance and user experience.</p>',
        resource_type: 'youtube_episode',
        summary: 'Video tutorial on web performance optimization techniques.',
        featured_image: null,
        video_embed_url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        external_url: null,
        author: 'Dev Channel',
        publication_date: new Date(Date.now() - 172800000).toISOString(),
        tags: 'performance, optimization, web',
        featured: true,
    },
];

export default {
    component: ResourceGrid,
};

export const Default = {
    args: {
        resources: mockResources,
        showSummary: true,
        showImage: false,
    },
};

export const WithoutSummaries = {
    args: {
        resources: mockResources,
        showSummary: false,
        showImage: false,
    },
};

export const Empty = {
    args: {
        resources: [],
        showSummary: true,
        showImage: false,
    },
};

export const SingleResource = {
    args: {
        resources: [mockResources[0]],
        showSummary: true,
        showImage: false,
    },
};

export const ManyResources = {
    args: {
        resources: Array.from({ length: 9 }, (_, i) => ({
            ...mockResources[i % mockResources.length],
            id: i + 1,
            sort: i + 1,
            slug: `resource-${i + 1}`,
        })),
        showSummary: true,
        showImage: false,
    },
};

