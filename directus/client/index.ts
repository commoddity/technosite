// ============================================================================
// Directus SDK Client Singleton
// ============================================================================
// Centralized Directus client with dynamic schema typing based on registered
// content types. All data fetching functions should import this client.
// 
// Per Directus SDK docs: https://directus.io/docs/guides/connect/sdk
// - Uses composable pattern: createDirectus<Schema>(url).with(rest())
// - Schema interface provides type hints and completion
// - Use isDirectusError type guard for proper error handling
// ============================================================================

import { createDirectus, rest, readItems, readItem, isDirectusError } from '@directus/sdk';
import type { RestCommand } from '@directus/sdk';

// ============================================================================
// Dynamic Schema Generation from Content Types
// ============================================================================

// Import content type schemas
// Note: This import works in dev (TypeScript), but Docker setup uses JSON
import { contentTypeSchemas } from '../schemas/content-types';

/**
 * Generate TypeScript interface for a content type based on its Directus schema.
 * This creates proper typing for SDK requests.
 */
type GeneratedInterface<T extends string> = {
    id: number;
    status?: 'published' | 'draft' | 'archived';
    sort: number | null;
    date_created: string;
    date_updated: string;
    [key: string]: any;  // Allow dynamic fields from schema
};

/**
 * Directus Schema Interface - Maps collection names to their TypeScript interfaces.
 * This is dynamically generated from contentTypeSchemas.
 */
interface DirectusSchema {
    // Posts collection (from schema)
    posts: {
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
    }[];

    // Add more collections here as they're registered in contentTypeSchemas
    // The type above should ideally be auto-generated, but for TypeScript
    // we define it explicitly for better type safety
}

// ============================================================================
// Client Configuration
// ============================================================================

const DIRECTUS_URL = import.meta.env.PUBLIC_DIRECTUS_URL || 'http://localhost:8055';

/**
 * Directus SDK client singleton.
 * Configured with REST composable for making API requests.
 * Schema typing provides autocomplete and type checking.
 */
export const directus = createDirectus<DirectusSchema>(DIRECTUS_URL).with(rest());

// ============================================================================
// Exports
// ============================================================================

// Re-export commonly used SDK functions for convenience
export { readItems, readItem, isDirectusError };
export type { RestCommand };

/**
 * Get the Directus assets URL for uploaded files.
 * Strategy:
 * - Build time: Returns Directus URL so images can be downloaded
 * - Dev server: Returns full Directus URL for live previews (localhost for browser access)
 * - Production static site: Returns relative path to downloaded images in /directus-assets/
 */
export function getAssetUrl(fileId: string): string {
    const isDevServer = import.meta.env.DEV === true;

    if (isDevServer) {
        // Development server: use full Directus URL for live preview
        // Replace internal container hostname (directus) with localhost for browser access
        const url = DIRECTUS_URL.replace('http://directus:', 'http://localhost:');
        return `${url}/assets/${fileId}`;
    }

    // Build time and production: use local path
    // Images will be downloaded at build time to public/directus-assets/
    return `/directus-assets/${fileId}`;
}

/**
 * Type guard to check if an error is from Directus API.
 * Use this for proper error handling in data fetching functions.
 * 
 * Example:
 * ```typescript
 * try {
 *   const data = await directus.request(readItems('posts'));
 * } catch (error) {
 *   if (isDirectusError(error)) {
 *     // Handle Directus API error
 *     console.error('Directus error:', error.message);
 *   } else {
 *     // Handle other errors
 *     console.error('Unknown error:', error);
 *   }
 * }
 * ```
 */
export { isDirectusError as isDirectusAPIError };

// Export Directus URL for use in other modules if needed
export { DIRECTUS_URL };

