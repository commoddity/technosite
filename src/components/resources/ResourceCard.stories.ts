import ResourceCard from './ResourceCard.astro';
import type { Resource } from '../../lib/directus';

const mockResource: Resource = {
    id: 1,
    status: 'published',
    sort: 1,
    date_created: new Date().toISOString(),
    date_updated: new Date().toISOString(),
    title: 'Modern JavaScript: A Comprehensive Guide',
    slug: 'modern-javascript-guide',
    description: '<p>A detailed article exploring modern JavaScript features, best practices, and patterns for contemporary development.</p>',
    resource_type: 'blog_post',
    summary: 'Learn the essentials of modern JavaScript including ES6+ features, async programming, and functional paradigms.',
    featured_image: null,
    video_embed_url: null,
    external_url: 'https://example.com/modern-javascript',
    author: 'Jane Developer',
    publication_date: new Date().toISOString(),
    tags: 'javascript, web-development, programming',
    featured: true,
};

const mockVideoResource: Resource = {
    ...mockResource,
    id: 2,
    title: 'React Patterns Explained',
    slug: 'react-patterns-video',
    resource_type: 'youtube_episode',
    external_url: null,
    video_embed_url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    author: 'Tech Channel',
    summary: 'A video walkthrough of essential React patterns and best practices for building modern applications.',
};

const mockPodcastResource: Resource = {
    ...mockResource,
    id: 3,
    title: 'The Future of Web Development',
    slug: 'web-dev-future-podcast',
    resource_type: 'audio_podcast',
    external_url: 'https://example.com/podcasts/web-dev-future',
    video_embed_url: null,
    author: 'Developer Podcast',
    summary: 'Discussion with industry experts about emerging technologies and trends shaping web development.',
};

export default {
    component: ResourceCard,
};

export const Default = {
    args: {
        resource: mockResource,
        showSummary: true,
        showImage: false,
    },
};

export const WithoutSummary = {
    args: {
        resource: mockResource,
        showSummary: false,
        showImage: false,
    },
};

export const Video = {
    args: {
        resource: mockVideoResource,
        showSummary: true,
        showImage: false,
    },
};

export const Podcast = {
    args: {
        resource: mockPodcastResource,
        showSummary: true,
        showImage: false,
    },
};

export const DocumentationResource = {
    args: {
        resource: {
            ...mockResource,
            id: 4,
            resource_type: 'documentation',
            title: 'TypeScript Official Documentation',
            slug: 'typescript-docs',
            external_url: 'https://www.typescriptlang.org/docs/',
            author: 'TypeScript Team',
        },
        showSummary: true,
        showImage: false,
    },
};

