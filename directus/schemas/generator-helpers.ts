/**
 * Generator Helpers - Utility functions for schema generation
 * Programmatically generates standard fields and applies transformations
 */

import type { DirectusFieldDefinition } from './content-types';

/**
 * Generates a standard slug field definition
 * Ensures all slug fields are consistent: unique, max 255 chars, input interface
 * 
 * @param slugFieldName - Name of the slug field (default: 'slug')
 * @returns Complete slug field definition ready to include in schema
 */
export function generateSlugField(slugFieldName: string = 'slug'): DirectusFieldDefinition {
    return {
        field: slugFieldName,
        type: 'string',
        meta: {
            interface: 'input',
            required: true,
            note: "URL-friendly identifier (e.g., 'my-resource-name'). Auto-generated from title if not set.",
            translations: [{ language: 'en-US', translation: 'Slug' }],
        },
        schema: {
            is_nullable: false,
            is_unique: true, // CRITICAL: prevents duplicate URLs
            max_length: 255,
        },
    };
}

/**
 * Checks if a field array already has a slug field
 * 
 * @param fields - Array of field definitions
 * @param slugFieldName - Name to look for (default: 'slug')
 * @returns true if slug field exists, false otherwise
 */
export function hasSlugField(
    fields: DirectusFieldDefinition[],
    slugFieldName: string = 'slug'
): boolean {
    return fields.some((f) => f.field === slugFieldName);
}

/**
 * Injects slug field into fields array if missing
 * Used during schema generation to auto-add slug to all content types
 * 
 * @param fields - Array of field definitions to modify (mutates array)
 * @param slugFieldName - Name for the slug field (default: 'slug')
 * @returns Updated fields array (same reference, mutated)
 */
export function ensureSlugField(
    fields: DirectusFieldDefinition[],
    slugFieldName: string = 'slug'
): DirectusFieldDefinition[] {
    if (!hasSlugField(fields, slugFieldName)) {
        fields.push(generateSlugField(slugFieldName));
    }
    return fields;
}

/**
 * Injects slug field into all content type schemas
 * Called during generation to ensure every content type has a properly configured slug
 * 
 * @param schemas - Object containing all content type schemas
 * @returns Schemas object with slug fields ensured (mutates input)
 */
export function ensureAllSlugs(
    schemas: Record<
        string,
        {
            config: { fields?: Record<string, string> };
            directusSchema: { fields: DirectusFieldDefinition[] };
        }
    >
): typeof schemas {
    for (const [name, schema] of Object.entries(schemas)) {
        try {
            // Ensure slug field exists in fields array
            ensureSlugField(schema.directusSchema.fields);

            // Ensure config maps to slug (create fields object if missing)
            if (!schema.config.fields) {
                schema.config.fields = {};
            }
            if (!schema.config.fields.slug) {
                schema.config.fields.slug = 'slug';
            }
        } catch (error) {
            console.warn(
                `⚠️  Warning: Could not ensure slug field for "${name}": ${error instanceof Error ? error.message : String(error)}`
            );
        }
    }
    return schemas;
}

