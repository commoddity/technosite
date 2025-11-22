// ============================================================================
// Content Type Helpers
// ============================================================================
// Runtime helpers for accessing content type configurations.
// Used by application code to work with registered content types.
// ============================================================================

import { contentTypeSchemas, type ContentTypeConfig as SchemaContentTypeConfig } from '../schemas/content-types';

// ============================================================================
// Type Definitions
// ============================================================================

/**
 * Runtime content type configuration interface.
 * Simplified version without Directus schema details.
 */
export interface ContentTypeConfig<T = any> {
    name: string;
    collection: string;
    routePrefix: string;
    displayName: string;
    fields: {
        title: string;
        slug: string;
        content: string;
        order?: string;
        image?: string;
        dateCreated?: string;
    };
    schema: T;
}

// ============================================================================
// Content Type Registry
// ============================================================================

/**
 * Array of all registered content types (extracted from schemas).
 * Use this for iteration, routing, or dynamic behavior.
 */
export const contentTypes: ContentTypeConfig[] = Object.values(contentTypeSchemas).map(schema => ({
    ...schema.config,
    schema: {} as any  // Schema not needed at runtime
}));

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Get content type configuration by name or collection name.
 * 
 * @param nameOrCollection - Content type name or collection name
 * @returns Content type configuration or undefined if not found
 * 
 * @example
 * ```typescript
 * const postsConfig = getContentTypeConfig('posts');
 * console.log(postsConfig.routePrefix); // "/posts"
 * console.log(postsConfig.fields.title); // "title"
 * ```
 */
export function getContentTypeConfig(nameOrCollection: string): ContentTypeConfig | undefined {
    return contentTypes.find(ct => ct.name === nameOrCollection || ct.collection === nameOrCollection);
}

/**
 * Get all registered content type names.
 * 
 * @returns Array of content type names
 * 
 * @example
 * ```typescript
 * const names = getContentTypeNames();
 * console.log(names); // ["posts", "products", "events"]
 * ```
 */
export function getContentTypeNames(): string[] {
    return contentTypes.map(ct => ct.name);
}

/**
 * Get all registered collection names.
 * 
 * @returns Array of collection names
 * 
 * @example
 * ```typescript
 * const collections = getCollectionNames();
 * console.log(collections); // ["posts", "products", "events"]
 * ```
 */
export function getCollectionNames(): string[] {
    return contentTypes.map(ct => ct.collection);
}

/**
 * Check if a content type is registered.
 * 
 * @param nameOrCollection - Content type name or collection name
 * @returns True if content type exists
 * 
 * @example
 * ```typescript
 * if (hasContentType('posts')) {
 *   console.log('Posts content type is registered');
 * }
 * ```
 */
export function hasContentType(nameOrCollection: string): boolean {
    return contentTypes.some(ct => ct.name === nameOrCollection || ct.collection === nameOrCollection);
}

// ============================================================================
// Re-exports
// ============================================================================

// Re-export schemas for advanced use cases (e.g., Directus setup script)
export { contentTypeSchemas };

