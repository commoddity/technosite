---
description: Complete guide for LLMs to create new Directus content types from natural language descriptions
globs:
  - "directus/schemas/content-types.ts"
  - "directus/**/*"
alwaysApply: true
---

# Creating Directus Content Types - LLM Guide

**Purpose**: This guide enables LLMs to create new Directus content types by translating natural language descriptions into TypeScript schema definitions.

**Reference File**: `directus/schemas/content-types.ts` - This is the ONLY file you edit to add content types.

## Quick Reference

**File to Edit**: `directus/schemas/content-types.ts`
**After Editing**: Run `yarn schemas:generate` then `yarn dev:clean && yarn start`
**Result**: New collection appears in Directus CMS at http://localhost:8055

## Understanding the Schema Structure

Every content type has two parts:

1. **`config`** - Application-level configuration (how the app uses it)
2. **`directusSchema`** - Directus collection definition (what Directus creates)

### Config Structure

```typescript
config: {
  name: "content_type_name",        // Lowercase, plural (e.g., "products", "events")
  collection: "content_type_name", // Same as name (database table name)
  routePrefix: "/content_type_name", // URL prefix (e.g., "/products", "/events")
  displayName: "Content Type Name", // Human-readable (e.g., "Products", "Events")
  fields: {
    title: "field_name",      // Field that acts as title/name
    slug: "field_name",       // Field for URL slug
    content: "field_name",    // Field for main content/description
    order: "field_name",      // Optional: field for sorting
    image: "field_name",      // Optional: field for featured image
    dateCreated: "date_created" // Optional: creation date field
  }
}
```

### DirectusSchema Structure

```typescript
directusSchema: {
  collection: {
    collection: "content_type_name",
    meta: {
      icon: "material_icon_name",      // Material icon (e.g., "shopping_cart", "event")
      note: "Description for CMS users",
      display_template: "{{field_name}}", // How items appear in lists
      hidden: false,
      singleton: false,                 // false = multiple items, true = single item
      translations: [{ language: "en-US", translation: "Display Name" }]
    },
    schema: { name: "content_type_name" }
  },
  fields: [ /* array of field definitions */ ],
  permissions: {
    fields: ["*", "image_field.*"]  // Public access fields
  }
}
```

## Required System Fields

**CRITICAL**: Every content type MUST include these 5 system fields (copy exactly from posts example):

1. **`id`** - Primary key (integer, auto-increment)
2. **`status`** - Draft/Published/Archived (string, select-dropdown)
3. **`sort`** - Manual ordering (integer, hidden)
4. **`date_created`** - Creation timestamp (timestamp, readonly, hidden)
5. **`date_updated`** - Update timestamp (timestamp, readonly, hidden)

**Always copy these 5 fields exactly as they appear in the posts example.**

## Field Type Mapping Guide

When a user describes a field, map it to the appropriate Directus field type:

### Text Fields

| User Description                                   | Type     | Interface              | Example                           |
| -------------------------------------------------- | -------- | ---------------------- | --------------------------------- |
| "name", "title", "short text"                      | `string` | `input`                | Product name, person's name       |
| "description", "content", "long text", "rich text" | `text`   | `input-rich-text-html` | Product description, blog content |
| "slug", "URL identifier"                           | `string` | `input`                | `is_unique: true`                 | my-product-name |
| "email", "website URL"                             | `string` | `input`                | Email address, website            |

### Number Fields

| User Description                             | Type      | Interface | Example                     |
| -------------------------------------------- | --------- | --------- | --------------------------- |
| "price", "quantity", "count", "whole number" | `integer` | `input`   | Price in cents, stock count |
| "weight", "dimensions", "decimal number"     | `decimal` | `input`   | 12.5, 3.14                  |
| "order", "sort order", "position"            | `integer` | `input`   | Display order               |

### Choice Fields

| User Description                           | Type      | Interface         | Options         | Example          |
| ------------------------------------------ | --------- | ----------------- | --------------- | ---------------- |
| "category", "status", "pick one from list" | `string`  | `select-dropdown` | `choices` array | Category, Size   |
| "yes/no", "true/false", "checkbox"         | `boolean` | `toggle`          | N/A             | Featured, Active |

### Image/File Fields

| User Description            | Type   | Interface    | Special    | Relation Required       |
| --------------------------- | ------ | ------------ | ---------- | ----------------------- |
| "image", "photo", "picture" | `uuid` | `file-image` | `["file"]` | Yes (to directus_files) |
| "file", "document", "PDF"   | `uuid` | `file`       | `["file"]` | Yes (to directus_files) |

### Date Fields

| User Description                      | Type        | Interface  | Special            | Example          |
| ------------------------------------- | ----------- | ---------- | ------------------ | ---------------- |
| "date", "date and time", "event date" | `timestamp` | `datetime` | None               | Event start date |
| "created date"                        | `timestamp` | `datetime` | `["date-created"]` | Auto-managed     |
| "updated date"                        | `timestamp` | `datetime` | `["date-updated"]` | Auto-managed     |

## Field Definition Template

```typescript
{
  field: "field_name",           // Database column name (snake_case)
  type: "string",                // Directus type
  meta: {
    interface: "input",          // CMS interface type
    required: true,              // Optional: make field required
    note: "Help text for users", // Optional: user-facing help text
    translations: [{ language: "en-US", translation: "Field Label" }],
    // Interface-specific options (for rich text, dropdowns, etc.)
    options: { /* ... */ }
  },
  schema: {
    is_nullable: false,          // true = optional, false = required
    is_unique: false,            // true = unique values only (for slugs)
    max_length: 255,            // Optional: max length for strings
    default_value: 0            // Optional: default value
  }
}
```

## Common Field Patterns

### Text Field (Simple)
```typescript
{
  field: "name",
  type: "string",
  meta: {
    interface: "input",
    required: true,
    translations: [{ language: "en-US", translation: "Name" }]
  },
  schema: {
    is_nullable: false,
    max_length: 255
  }
}
```

### Rich Text Field
```typescript
{
  field: "description",
  type: "text",
  meta: {
    interface: "input-rich-text-html",
    options: {
      toolbar: ["bold", "italic", "underline", "h2", "h3", "bulletList", "orderedList", "link"]
    },
    required: true,
    translations: [{ language: "en-US", translation: "Description" }]
  },
  schema: {
    is_nullable: false
  }
}
```

### Slug Field (URL-friendly)
```typescript
{
  field: "slug",
  type: "string",
  meta: {
    interface: "input",
    required: true,
    note: "URL-friendly identifier (e.g., 'my-product')",
    translations: [{ language: "en-US", translation: "Slug" }]
  },
  schema: {
    is_nullable: false,
    is_unique: true,        // CRITICAL: slugs must be unique
    max_length: 255
  }
}
```

### Dropdown Field
```typescript
{
  field: "category",
  type: "string",
  meta: {
    interface: "select-dropdown",
    options: {
      choices: [
        { text: "Option 1", value: "option1" },
        { text: "Option 2", value: "option2" }
      ]
    },
    required: true,
    translations: [{ language: "en-US", translation: "Category" }]
  },
  schema: {
    is_nullable: false
  }
}
```

### Image Field (with relation)
```typescript
{
  field: "product_image",
  type: "uuid",
  meta: {
    interface: "file-image",
    required: false,
    note: "Main product image",
    special: ["file"],        // CRITICAL: indicates file field
    translations: [{ language: "en-US", translation: "Product Image" }]
  },
  schema: {
    is_nullable: true,
    foreign_key_table: "directus_files",
    foreign_key_column: "id"
  },
  relation: {                 // CRITICAL: required for file fields
    collection: "products",
    field: "product_image",
    related_collection: "directus_files",
    schema: {
      on_delete: "SET NULL"
    }
  }
}
```

### Date Field
```typescript
{
  field: "event_date",
  type: "timestamp",
  meta: {
    interface: "datetime",
    required: true,
    translations: [{ language: "en-US", translation: "Event Date" }]
  },
  schema: {
    is_nullable: false
  }
}
```

### Boolean Field (Yes/No)
```typescript
{
  field: "featured",
  type: "boolean",
  meta: {
    interface: "toggle",
    required: false,
    translations: [{ language: "en-US", translation: "Featured" }]
  },
  schema: {
    is_nullable: true,
    default_value: false
  }
}
```

## Step-by-Step Creation Process

When a user requests a new content type, follow these steps:

### 1. Parse the Request

Extract from natural language:
- **Content type name** (e.g., "products", "events", "team members")
- **Fields needed** (e.g., "name, description, price, image")
- **Special requirements** (e.g., "categories", "dates", "multiple images")

### 2. Determine Field Types

Map each field description to:
- Directus type (`string`, `text`, `integer`, `uuid`, `timestamp`, `boolean`)
- Interface (`input`, `input-rich-text-html`, `file-image`, `select-dropdown`, `datetime`, `toggle`)
- Schema properties (`is_nullable`, `is_unique`, `max_length`, etc.)

### 3. Build the Schema

1. Copy the entire `posts` definition as a template
2. Replace `posts` with the new content type name
3. Update `config` section:
   - Set `name`, `collection`, `routePrefix`, `displayName`
   - Map fields to semantic names (title, slug, content, etc.)
4. Update `directusSchema.collection.meta`:
   - Choose appropriate Material icon
   - Set `display_template` to show the title field
5. Replace content fields (keep system fields):
   - Add all requested fields using patterns above
   - Ensure slug field has `is_unique: true`
   - Add relations for image/file fields
6. Update `permissions.fields`:
   - Include `["*"]` for all fields
   - Add `["image_field.*"]` for each image/file field

### 4. Generate and Test

After editing:
1. Run `yarn schemas:generate` to create JSON
2. Verify no TypeScript errors
3. User should restart: `yarn dev:clean && yarn start`

## Material Icons Reference

Common icons for content types:
- `article` - Blog posts, articles
- `shopping_cart` - Products, e-commerce
- `event` - Events, calendar items
- `people` - Team members, staff
- `business` - Companies, organizations
- `book` - Books, publications
- `image` - Galleries, portfolios
- `video_library` - Videos, media
- `folder` - Categories, taxonomies
- `settings` - Settings, configuration

## Common Content Type Examples

### Products
- Fields: name, slug, description, price, image, category, stock
- Icon: `shopping_cart`
- Special: price as integer (cents), category as dropdown

### Events
- Fields: title, slug, description, event_date, location, image
- Icon: `event`
- Special: event_date as timestamp/datetime

### Team Members
- Fields: name, slug, position, bio, photo, email, linkedin_url
- Icon: `people`
- Special: bio as rich text, photo as image

### Services
- Fields: service_name, slug, description, price, duration, icon, featured
- Icon: `business`
- Special: featured as boolean toggle

## Validation Checklist

Before completing, verify:

- [ ] All 5 system fields included (id, status, sort, date_created, date_updated)
- [ ] Slug field has `is_unique: true`
- [ ] Image/file fields have `special: ["file"]` and `relation` object
- [ ] `config.fields` maps correctly to actual field names
- [ ] `display_template` uses correct field name
- [ ] Material icon is appropriate
- [ ] Permissions include `["*"]` and image field patterns
- [ ] No TypeScript syntax errors
- [ ] Content type name is lowercase, plural, snake_case

## Error Prevention

**Common Mistakes to Avoid:**

1. ❌ Forgetting system fields - Always include all 5
2. ❌ Missing `relation` for image fields - Required for file fields
3. ❌ Forgetting `is_unique: true` for slugs - Causes duplicate URL issues
4. ❌ Wrong field name in `display_template` - Must match actual field name
5. ❌ Missing `special: ["file"]` for file fields - Required for Directus to recognize files
6. ❌ Incorrect `foreign_key_table` - Must be `"directus_files"` for images
7. ❌ Typos in field names - Causes runtime errors

## File Location

**ONLY edit**: `directus/schemas/content-types.ts`

**DO NOT edit**: `directus/schemas/content-types.json` (auto-generated)

## After Creation

1. Run `yarn schemas:generate`
2. Verify JSON was created/updated
3. User should restart services: `yarn dev:clean && yarn start`
4. Collection will appear in Directus CMS automatically
5. User can start adding content at http://localhost:8055

## Reference Implementation

See `directus/schemas/content-types.ts` for the complete `posts` example - use it as your template for all new content types.

