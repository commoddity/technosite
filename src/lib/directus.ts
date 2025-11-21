import { createDirectus, rest, readItems, readItem } from '@directus/sdk';

// Post collection schema
export interface Post {
    id: number;
    status?: 'published' | 'draft' | 'archived';
    sort: number | null;
    date_created: string;
    date_updated: string;
    title: string;
    slug: string;
    content: string;
    order: number;
    header_image?: string | { id: string; filename_disk?: string } | null;
    translations?: PostTranslation[];
}

export interface PostTranslation {
    id: number;
    posts_id: number;
    languages_code: string;
    title: string;
    slug: string;
    content: string;
}

interface DirectusSchema {
    posts: Post[];
}

const DIRECTUS_URL = import.meta.env.PUBLIC_DIRECTUS_URL || 'http://localhost:8055';
const directus = createDirectus<DirectusSchema>(DIRECTUS_URL).with(rest());

/**
 * Fetch all posts, sorted by order
 * Returns empty array if collection doesn't exist or has no items
 */
export async function getPosts(): Promise<Post[]> {
    try {
        const posts = await directus.request(
            readItems('posts', {
                sort: ['order'],
                fields: ['*', 'header_image.id', 'header_image.filename_disk'],
            })
        );
        return posts || [];
    } catch (error: any) {
        // If collection doesn't exist yet, that's okay - return empty array
        if (error?.extensions?.code === 'FORBIDDEN' || error?.status === 403) {
            console.warn('Posts collection not found or not accessible. This is normal for a fresh installation.');
            return [];
        }
        // Log other errors but don't crash
        console.error('Error fetching posts:', error?.message || error);
        return [];
    }
}

/**
 * Fetch a single post by slug
 */
export async function getPostBySlug(slug: string): Promise<Post | null> {
    try {
        const posts = await directus.request(
            readItems('posts', {
                filter: { slug: { _eq: slug } },
                limit: 1,
                fields: ['*', 'header_image.id', 'header_image.filename_disk'],
            })
        );
        return posts[0] || null;
    } catch (error) {
        console.error(`Error fetching post with slug ${slug}:`, error);
        return null;
    }
}

/**
 * Fetch a single post by ID
 */
export async function getPostById(id: number): Promise<Post | null> {
    try {
        const post = await directus.request(
            readItem('posts', id, {
                fields: ['*'],
            })
        );
        return post;
    } catch (error) {
        console.error(`Error fetching post with id ${id}:`, error);
        return null;
    }
}

/**
 * Get the Directus assets URL for uploaded files
 * Strategy:
 * - Build time: Returns Directus URL so images can be downloaded
 * - Dev server: Returns full Directus URL for live previews
 * - Production static site: Returns relative path to downloaded images in /directus-assets/
 */
export function getAssetUrl(fileId: string): string {
    const isDevServer = import.meta.env.DEV === true;

    if (isDevServer) {
        // Development server: use full Directus URL for live preview
        return `${DIRECTUS_URL}/assets/${fileId}`;
    }

    // Build time and production: use local path
    // Images will be downloaded at build time to public/directus-assets/
    return `/directus-assets/${fileId}`;
}

/**
 * Get all post slugs for static path generation
 */
export async function getPostSlugs(): Promise<string[]> {
    try {
        const posts = await directus.request(
            readItems('posts', {
                fields: ['slug'],
            })
        );
        return posts.map((post) => post.slug);
    } catch (error) {
        console.error('Error fetching post slugs:', error);
        return [];
    }
}
