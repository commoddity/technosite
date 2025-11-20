import { createDirectus, rest, readItems, readItem } from '@directus/sdk';

// Chapter collection schema
export interface Chapter {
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
    translations?: ChapterTranslation[];
}

export interface ChapterTranslation {
    id: number;
    chapters_id: number;
    languages_code: string;
    title: string;
    slug: string;
    content: string;
}

interface DirectusSchema {
    chapters: Chapter[];
}

const DIRECTUS_URL = import.meta.env.PUBLIC_DIRECTUS_URL || 'http://localhost:8055';
const directus = createDirectus<DirectusSchema>(DIRECTUS_URL).with(rest());

/**
 * Fetch all chapters, sorted by order
 * Returns empty array if collection doesn't exist or has no items
 */
export async function getChapters(): Promise<Chapter[]> {
    try {
        const chapters = await directus.request(
            readItems('chapters', {
                sort: ['order'],
                fields: ['*', 'header_image.id', 'header_image.filename_disk'],
            })
        );
        return chapters || [];
    } catch (error: any) {
        // If collection doesn't exist yet, that's okay - return empty array
        if (error?.extensions?.code === 'FORBIDDEN' || error?.status === 403) {
            console.warn('Chapters collection not found or not accessible. This is normal for a fresh installation.');
            return [];
        }
        // Log other errors but don't crash
        console.error('Error fetching chapters:', error?.message || error);
        return [];
    }
}

/**
 * Fetch a single chapter by slug
 */
export async function getChapterBySlug(slug: string): Promise<Chapter | null> {
    try {
        const chapters = await directus.request(
            readItems('chapters', {
                filter: { slug: { _eq: slug } },
                limit: 1,
                fields: ['*', 'header_image.id', 'header_image.filename_disk'],
            })
        );
        return chapters[0] || null;
    } catch (error) {
        console.error(`Error fetching chapter with slug ${slug}:`, error);
        return null;
    }
}

/**
 * Fetch a single chapter by ID
 */
export async function getChapterById(id: number): Promise<Chapter | null> {
    try {
        const chapter = await directus.request(
            readItem('chapters', id, {
                fields: ['*'],
            })
        );
        return chapter;
    } catch (error) {
        console.error(`Error fetching chapter with id ${id}:`, error);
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
 * Get all chapter slugs for static path generation
 */
export async function getChapterSlugs(): Promise<string[]> {
    try {
        const chapters = await directus.request(
            readItems('chapters', {
                fields: ['slug'],
            })
        );
        return chapters.map((chapter) => chapter.slug);
    } catch (error) {
        console.error('Error fetching chapter slugs:', error);
        return [];
    }
}
