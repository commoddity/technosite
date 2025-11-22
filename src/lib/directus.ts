// ============================================================================
// Directus Data Fetching Layer (Astro Integration)
// ============================================================================
// This file contains helper functions for fetching content from Directus.
// All helpers use the centralized Directus client from directus/client/
//
// Separation of concerns:
// - directus/ folder: CMS configuration, client, schemas
// - src/lib/ folder: Astro-specific data fetching helpers
// ============================================================================

import { directus, readItems, readItem, isDirectusError, getAssetUrl } from '../../directus/client';

// ============================================================================
// TypeScript Interfaces
// ============================================================================

/**
 * Post collection schema.
 * This matches the posts collection defined in directus/schemas/content-types.ts
 */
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

// ============================================================================
// Data Fetching Functions
// ============================================================================

/**
 * Fetch all posts, sorted by order.
 * Returns empty array if collection doesn't exist or has no items.
 * 
 * @returns Array of posts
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
        // Use SDK's isDirectusError for proper error detection
        if (isDirectusError(error)) {
            if (error.message?.includes('FORBIDDEN') || error.message?.includes('403')) {
                console.warn('Posts collection not found or not accessible. This is normal for a fresh installation.');
                return [];
            }
            console.error('Directus API error fetching posts:', error?.message || error);
        } else {
            // Non-Directus error (e.g., network issue, parsing error)
            console.error('Error fetching posts:', error?.message || error);
        }
        return [];
    }
}

/**
 * Fetch a single post by slug.
 * 
 * @param slug - URL-friendly identifier (e.g., "my-first-post")
 * @returns Post object or null if not found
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
        if (isDirectusError(error)) {
            console.error(`Directus API error fetching post with slug ${slug}:`, error);
        } else {
            console.error(`Error fetching post with slug ${slug}:`, error);
        }
        return null;
    }
}

/**
 * Fetch a single post by ID.
 * 
 * @param id - Numeric post ID
 * @returns Post object or null if not found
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
        if (isDirectusError(error)) {
            console.error(`Directus API error fetching post with id ${id}:`, error);
        } else {
            console.error(`Error fetching post with id ${id}:`, error);
        }
        return null;
    }
}

/**
 * Get all post slugs for static path generation.
 * Used by Astro's getStaticPaths() for SSG.
 * 
 * @returns Array of slugs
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
        if (isDirectusError(error)) {
            console.error('Directus API error fetching post slugs:', error);
        } else {
            console.error('Error fetching post slugs:', error);
        }
        return [];
    }
}

// ============================================================================
// Re-exports
// ============================================================================

// Re-export asset URL helper for convenience
export { getAssetUrl };
