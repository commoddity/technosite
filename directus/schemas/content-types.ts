// ============================================================================
// Directus Content Type Schema Definitions
// ============================================================================
// This file defines all content types (collections) that will be automatically
// created in Directus. Edit this file to add new content types, then run:
// yarn schemas:generate
//
// The generated JSON file is used by the Docker setup script to create
// collections, fields, and permissions in Directus.
// ============================================================================

// ============================================================================
// TypeScript Interfaces - Complete Directus Field & Collection Definitions
// ============================================================================

/**
 * Complete definition for a Directus field with all available properties.
 * Based on Directus API field schema.
 */
export interface DirectusFieldDefinition {
    field: string;  // Field name (e.g., "title", "slug", "content")
    type: string;   // Directus type: string, text, integer, uuid, json, timestamp, boolean, etc.
    meta: {
        interface: string;  // CMS interface: input, input-rich-text-html, file-image, select-dropdown, datetime, toggle, etc.
        required?: boolean;
        readonly?: boolean;
        hidden?: boolean;
        note?: string;  // Help text shown to CMS users
        special?: string[];  // Special behaviors: ["file"], ["uuid"], ["date-created"], ["date-updated"], ["cast-json"]
        translations?: Array<{ language: string; translation: string }>;  // UI translations
        options?: Record<string, any>;  // Interface-specific options (e.g., toolbar for rich text)
        display?: string;  // Display template
        display_options?: Record<string, any>;
        width?: 'half' | 'half-left' | 'half-right' | 'full';  // Form field width
        sort?: number;  // Display order in form
        group?: string;  // Group field into sections
    };
    schema: {
        is_nullable?: boolean;
        is_unique?: boolean;
        is_primary_key?: boolean;
        has_auto_increment?: boolean;
        default_value?: any;
        max_length?: number;
        numeric_precision?: number;
        numeric_scale?: number;
        foreign_key_table?: string;  // For relations (e.g., "directus_files")
        foreign_key_column?: string;  // For relations (e.g., "id")
    };
    relation?: {
        collection: string;  // Source collection
        field: string;  // Source field
        related_collection: string;  // Target collection
        meta?: {
            one_field?: string;
            sort_field?: string;
            one_deselect_action?: 'nullify' | 'delete';
        };
        schema: {
            on_delete: 'NO ACTION' | 'SET NULL' | 'CASCADE' | 'SET DEFAULT' | 'RESTRICT';
            on_update?: 'NO ACTION' | 'SET NULL' | 'CASCADE' | 'SET DEFAULT' | 'RESTRICT';
        };
    };
}

/**
 * Complete definition for a Directus collection with fields and permissions.
 */
export interface DirectusCollectionDefinition {
    collection: {
        collection: string;  // Collection name (table name)
        meta: {
            icon: string;  // Material icon name (e.g., "article", "shopping_cart", "event")
            note: string;  // Description shown in CMS
            display_template: string;  // How items are displayed in lists (e.g., "{{title}}")
            hidden: boolean;  // Hide from navigation
            singleton: boolean;  // Single item collection (e.g., site settings)
            translations: Array<{ language: string; translation: string }>;
        };
        schema: { name: string };  // Database table name
    };
    fields: DirectusFieldDefinition[];  // All fields in the collection
    permissions: {
        fields: string[];  // Fields accessible publicly (e.g., ["*", "header_image.*"])
    };
}

/**
 * Application-level configuration for a content type.
 * Maps collection fields to semantic names used in the app.
 */
export interface ContentTypeConfig {
    name: string;  // Content type name (e.g., "posts", "products")
    collection: string;  // Directus collection name (usually same as name)
    routePrefix: string;  // URL prefix for routes (e.g., "/posts", "/products")
    displayName: string;  // Human-readable name (e.g., "Posts", "Products")
    fields: {
        title: string;  // Field name for title/name
        slug: string;  // Field name for URL slug
        content: string;  // Field name for main content
        order?: string;  // Field name for sort order (optional)
        image?: string;  // Field name for featured image (optional)
        dateCreated?: string;  // Field name for creation date (optional)
    };
}

/**
 * Complete content type schema combining config and Directus schema.
 */
export interface ContentTypeSchema {
    config: ContentTypeConfig;
    directusSchema: DirectusCollectionDefinition;
}

// ============================================================================
// Content Type Schemas - Add New Content Types Here
// ============================================================================

/**
 * Registry of all content types.
 * Each key is the content type name, value is the complete schema.
 * 
 * To add a new content type:
 * 1. Copy the "posts" definition below
 * 2. Rename and customize for your content type
 * 3. Run: yarn schemas:generate
 * 4. Restart Docker services: yarn dev:clean && yarn start
 */
export const contentTypeSchemas: Record<string, ContentTypeSchema> = {
    // ============================================================================
    // POSTS Content Type
    // ============================================================================
    posts: {
        // Application-level configuration
        config: {
            name: "posts",
            collection: "posts",
            routePrefix: "/posts",
            displayName: "Posts",
            fields: {
                title: "title",
                slug: "slug",
                content: "content",
                order: "order",
                image: "header_image",
                dateCreated: "date_created"
            }
        },

        // Directus collection schema
        directusSchema: {
            // Collection metadata
            collection: {
                collection: "posts",
                meta: {
                    icon: "article",  // Material icon
                    note: "Post content for the site",
                    display_template: "{{title}}",  // Show title in lists
                    hidden: false,
                    singleton: false,  // Allow multiple posts
                    translations: [{ language: "en-US", translation: "Posts" }]
                },
                schema: { name: "posts" }
            },

            // All fields in the collection
            fields: [
                // ====================================================================
                // SYSTEM FIELDS (Required for all content types)
                // ====================================================================

                // ID field (primary key, auto-increment)
                {
                    field: "id",
                    type: "integer",
                    meta: {
                        interface: "input",
                        readonly: true,
                        hidden: true,
                        special: ["uuid"]
                    },
                    schema: {
                        is_primary_key: true,
                        has_auto_increment: true,
                        is_nullable: false
                    }
                },

                // Status field (draft, published, archived)
                {
                    field: "status",
                    type: "string",
                    meta: {
                        interface: "select-dropdown",
                        options: {
                            choices: [
                                { text: "Published", value: "published" },
                                { text: "Draft", value: "draft" },
                                { text: "Archived", value: "archived" }
                            ]
                        },
                        width: "half"
                    },
                    schema: {
                        default_value: "draft",
                        is_nullable: false
                    }
                },

                // Sort field (for manual ordering in CMS)
                {
                    field: "sort",
                    type: "integer",
                    meta: {
                        interface: "input",
                        hidden: true
                    },
                    schema: {
                        is_nullable: true
                    }
                },

                // Date created (auto-managed by Directus)
                {
                    field: "date_created",
                    type: "timestamp",
                    meta: {
                        interface: "datetime",
                        readonly: true,
                        hidden: true,
                        special: ["date-created"]
                    },
                    schema: {
                        is_nullable: true
                    }
                },

                // Date updated (auto-managed by Directus)
                {
                    field: "date_updated",
                    type: "timestamp",
                    meta: {
                        interface: "datetime",
                        readonly: true,
                        hidden: true,
                        special: ["date-updated"]
                    },
                    schema: {
                        is_nullable: true
                    }
                },

                // ====================================================================
                // CONTENT FIELDS (Customize these for your content type)
                // ====================================================================

                // Title field
                {
                    field: "title",
                    type: "string",
                    meta: {
                        interface: "input",
                        required: true,
                        translations: [{ language: "en-US", translation: "Title" }]
                    },
                    schema: {
                        is_nullable: false,
                        max_length: 255
                    }
                },

                // Slug field (URL-friendly identifier)
                {
                    field: "slug",
                    type: "string",
                    meta: {
                        interface: "input",
                        required: true,
                        note: "URL-friendly identifier (e.g., 'my-first-post')",
                        translations: [{ language: "en-US", translation: "Slug" }]
                    },
                    schema: {
                        is_nullable: false,
                        is_unique: true,
                        max_length: 255
                    }
                },

                // Content field (rich text)
                {
                    field: "content",
                    type: "text",
                    meta: {
                        interface: "input-rich-text-html",
                        options: {
                            toolbar: [
                                "bold",
                                "italic",
                                "underline",
                                "h2",
                                "h3",
                                "h4",
                                "bulletList",
                                "orderedList",
                                "blockquote",
                                "code",
                                "link",
                                "image"
                            ]
                        },
                        required: true,
                        translations: [{ language: "en-US", translation: "Content" }]
                    },
                    schema: {
                        is_nullable: false
                    }
                },

                // Header image field (file relation)
                {
                    field: "header_image",
                    type: "uuid",
                    meta: {
                        interface: "file-image",
                        required: false,
                        note: "Optional banner image displayed at top of post",
                        special: ["file"],  // Indicates this is a file field
                        translations: [{ language: "en-US", translation: "Header Image" }]
                    },
                    schema: {
                        is_nullable: true,
                        foreign_key_table: "directus_files",
                        foreign_key_column: "id"
                    },
                    // Relation definition (required for file/image fields)
                    relation: {
                        collection: "posts",
                        field: "header_image",
                        related_collection: "directus_files",
                        schema: {
                            on_delete: "SET NULL"  // If file is deleted, set field to null
                        }
                    }
                },

                // Order field (for sorting posts)
                {
                    field: "order",
                    type: "integer",
                    meta: {
                        interface: "input",
                        required: true,
                        note: "Display order (lower numbers appear first)",
                        translations: [{ language: "en-US", translation: "Order" }]
                    },
                    schema: {
                        is_nullable: false,
                        default_value: 0
                    }
                }
            ],

            // Public permissions (allow unauthenticated access to read posts)
            permissions: {
                fields: ["*", "header_image.*"]  // All post fields + image file details
            }
        }
    },

    // ============================================================================
    // RESOURCES Content Type
    // ============================================================================
    resources: {
        // Application-level configuration
        config: {
            name: "resources",
            collection: "resources",
            routePrefix: "/resources",
            displayName: "Resources",
            fields: {
                title: "title",
                slug: "slug",
                content: "description",
                order: "sort",
                image: "featured_image",
                dateCreated: "date_created"
            }
        },

        // Directus collection schema
        directusSchema: {
            // Collection metadata
            collection: {
                collection: "resources",
                meta: {
                    icon: "library_books",  // Material icon for educational resources
                    note: "Educational resources for readers (articles, publications, videos, podcasts, etc.)",
                    display_template: "{{title}}",  // Show title in lists
                    hidden: false,
                    singleton: false,  // Allow multiple resources
                    translations: [{ language: "en-US", translation: "Resources" }]
                },
                schema: { name: "resources" }
            },

            // All fields in the collection
            fields: [
                // ====================================================================
                // SYSTEM FIELDS (Required for all content types)
                // ====================================================================

                // ID field (primary key, auto-increment)
                {
                    field: "id",
                    type: "integer",
                    meta: {
                        interface: "input",
                        readonly: true,
                        hidden: true,
                        special: ["uuid"]
                    },
                    schema: {
                        is_primary_key: true,
                        has_auto_increment: true,
                        is_nullable: false
                    }
                },

                // Status field (draft, published, archived)
                {
                    field: "status",
                    type: "string",
                    meta: {
                        interface: "select-dropdown",
                        options: {
                            choices: [
                                { text: "Published", value: "published" },
                                { text: "Draft", value: "draft" },
                                { text: "Archived", value: "archived" }
                            ]
                        },
                        width: "half"
                    },
                    schema: {
                        default_value: "draft",
                        is_nullable: false
                    }
                },

                // Sort field (for manual ordering in CMS)
                {
                    field: "sort",
                    type: "integer",
                    meta: {
                        interface: "input",
                        hidden: true
                    },
                    schema: {
                        is_nullable: true
                    }
                },

                // Date created (auto-managed by Directus)
                {
                    field: "date_created",
                    type: "timestamp",
                    meta: {
                        interface: "datetime",
                        readonly: true,
                        hidden: true,
                        special: ["date-created"]
                    },
                    schema: {
                        is_nullable: true
                    }
                },

                // Date updated (auto-managed by Directus)
                {
                    field: "date_updated",
                    type: "timestamp",
                    meta: {
                        interface: "datetime",
                        readonly: true,
                        hidden: true,
                        special: ["date-updated"]
                    },
                    schema: {
                        is_nullable: true
                    }
                },

                // ====================================================================
                // CONTENT FIELDS
                // ====================================================================

                // Title field
                {
                    field: "title",
                    type: "string",
                    meta: {
                        interface: "input",
                        required: true,
                        translations: [{ language: "en-US", translation: "Title" }]
                    },
                    schema: {
                        is_nullable: false,
                        max_length: 255
                    }
                },

                // Slug field (URL-friendly identifier)
                {
                    field: "slug",
                    type: "string",
                    meta: {
                        interface: "input",
                        required: true,
                        note: "URL-friendly identifier (e.g., 'introduction-to-typescript')",
                        translations: [{ language: "en-US", translation: "Slug" }]
                    },
                    schema: {
                        is_nullable: false,
                        is_unique: true,
                        max_length: 255
                    }
                },

                // Resource type (dropdown)
                {
                    field: "resource_type",
                    type: "string",
                    meta: {
                        interface: "select-dropdown",
                        required: true,
                        options: {
                            choices: [
                                { text: "News Article", value: "news_article" },
                                { text: "News Site", value: "news_site" },
                                { text: "Scholarly Publication", value: "scholarly_publication" },
                                { text: "Blog", value: "blog" },
                                { text: "Blog Post", value: "blog_post" },
                                { text: "YouTube Channel", value: "youtube_channel" },
                                { text: "YouTube Episode", value: "youtube_episode" },
                                { text: "Audio Podcast", value: "audio_podcast" },
                                { text: "Video Course", value: "video_course" },
                                { text: "Documentation", value: "documentation" },
                                { text: "Tool", value: "tool" },
                                { text: "Other", value: "other" }
                            ]
                        },
                        translations: [{ language: "en-US", translation: "Resource Type" }]
                    },
                    schema: {
                        is_nullable: false
                    }
                },

                // Summary/Excerpt field
                {
                    field: "summary",
                    type: "text",
                    meta: {
                        interface: "input",
                        required: false,
                        note: "Brief summary or excerpt of the resource",
                        translations: [{ language: "en-US", translation: "Summary" }]
                    },
                    schema: {
                        is_nullable: true
                    }
                },

                // Description field (rich text WYSIWYG)
                {
                    field: "description",
                    type: "text",
                    meta: {
                        interface: "input-rich-text-html",
                        options: {
                            toolbar: [
                                "bold",
                                "italic",
                                "underline",
                                "h2",
                                "h3",
                                "h4",
                                "bulletList",
                                "orderedList",
                                "blockquote",
                                "code",
                                "link",
                                "image"
                            ]
                        },
                        required: false,
                        note: "Full description or review of the resource",
                        translations: [{ language: "en-US", translation: "Description" }]
                    },
                    schema: {
                        is_nullable: true
                    }
                },

                // Featured image field
                {
                    field: "featured_image",
                    type: "uuid",
                    meta: {
                        interface: "file-image",
                        required: false,
                        note: "Featured image for the resource",
                        special: ["file"],
                        translations: [{ language: "en-US", translation: "Featured Image" }]
                    },
                    schema: {
                        is_nullable: true,
                        foreign_key_table: "directus_files",
                        foreign_key_column: "id"
                    },
                    relation: {
                        collection: "resources",
                        field: "featured_image",
                        related_collection: "directus_files",
                        schema: {
                            on_delete: "SET NULL"
                        }
                    }
                },

                // Video embed URL field (for YouTube videos)
                {
                    field: "video_embed_url",
                    type: "string",
                    meta: {
                        interface: "input",
                        required: false,
                        note: "YouTube or other video embed URL (e.g., https://www.youtube.com/embed/VIDEO_ID)",
                        translations: [{ language: "en-US", translation: "Video Embed URL" }]
                    },
                    schema: {
                        is_nullable: true,
                        max_length: 500
                    }
                },

                // External URL field (for links to resources)
                {
                    field: "external_url",
                    type: "string",
                    meta: {
                        interface: "input",
                        required: false,
                        note: "Link to the external resource (e.g., article URL, YouTube channel, podcast website)",
                        translations: [{ language: "en-US", translation: "External URL" }]
                    },
                    schema: {
                        is_nullable: true,
                        max_length: 500
                    }
                },

                // Author/Creator field
                {
                    field: "author",
                    type: "string",
                    meta: {
                        interface: "input",
                        required: false,
                        note: "Author, creator, or publisher name",
                        translations: [{ language: "en-US", translation: "Author/Creator" }]
                    },
                    schema: {
                        is_nullable: true,
                        max_length: 255
                    }
                },

                // Publication date field
                {
                    field: "publication_date",
                    type: "timestamp",
                    meta: {
                        interface: "datetime",
                        required: false,
                        note: "Date when the resource was published or created",
                        translations: [{ language: "en-US", translation: "Publication Date" }]
                    },
                    schema: {
                        is_nullable: true
                    }
                },

                // Tags field (comma-separated or simple text)
                {
                    field: "tags",
                    type: "text",
                    meta: {
                        interface: "tags",
                        required: false,
                        note: "Tags for categorizing the resource (comma-separated)",
                        translations: [{ language: "en-US", translation: "Tags" }]
                    },
                    schema: {
                        is_nullable: true
                    }
                },

                // Featured field (boolean toggle)
                {
                    field: "featured",
                    type: "boolean",
                    meta: {
                        interface: "toggle",
                        required: false,
                        note: "Mark as featured resource",
                        translations: [{ language: "en-US", translation: "Featured" }]
                    },
                    schema: {
                        is_nullable: true,
                        default_value: false
                    }
                }
            ],

            // Public permissions (allow unauthenticated access to read resources)
            permissions: {
                fields: ["*", "featured_image.*"]  // All resource fields + image file details
            }
        }
    }

    // ============================================================================
    // ADD MORE CONTENT TYPES HERE
    // ============================================================================
    // To add a new content type (e.g., products, events, team members):
    // 1. Copy the entire "posts" definition above
    // 2. Change "posts" to your content type name (e.g., "products")
    // 3. Customize the fields to match your needs
    // 4. DO NOT manually define a slug field - it will be auto-injected by the generator
    // 5. Run: yarn schemas:generate
    // 6. Restart services: yarn dev:clean && yarn start
    // 
    // Example (with auto-injected slug):
    // products: {
    //   config: { 
    //     fields: { 
    //       slug: 'slug',  // References auto-generated slug field
    //       ... other fields
    //     }
    //   },
    //   directusSchema: { 
    //     fields: [
    //       // Do NOT include slug field - generator adds it
    //       { field: "name", ... },
    //       { field: "description", ... }
    //       // Slug will be auto-injected here
    //     ]
    //   }
    // }
};

