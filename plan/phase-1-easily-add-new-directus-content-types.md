# Phase 1 Enhanced: Automatic Directus Collection Setup (Final Audited)

## Overview
Transform hardcoded content system into flexible registry where new content types (blog, products, events) are added by editing a TypeScript file. System automatically:
1. Sets up Posts collection by default in Directus
2. Creates/updates Directus collections, fields, permissions from schema definitions
3. Configures Flows to monitor all content types for auto-rebuilds
4. Provides full TypeScript type safety during development
5. Uses simple JSON at runtime (no TypeScript dependencies in Docker)

## Architecture

**Developer Workflow:**
```
Edit content-type-schemas.ts (TypeScript, fully typed)
  ↓
Run: yarn generate-schemas
  ↓
Generates: content-type-schemas.json (committed to git)
  ↓
Docker setup script reads JSON → Creates Directus collections
```

**Benefits:**
- ✅ Type-safe development with autocomplete
- ✅ No runtime TypeScript dependencies
- ✅ Reproducible builds (JSON in git)
- ✅ Easy to add new content types
- ✅ Clear, documented workflow

## Key Changes

### 1. Schema Generation System

**File**: `scripts/generate-content-schemas.js`

```javascript
#!/usr/bin/env node
/**
 * Generates JSON schema from TypeScript content-type-schemas.ts
 * Run: yarn generate-schemas
 * Output: scripts/content-type-schemas.json
 */

const fs = require('fs');
const path = require('path');

// Register ts-node to handle TypeScript imports (dev dependency)
require('ts-node').register({
  transpileOnly: true,  // Faster, skip type checking
  compilerOptions: {
    module: 'commonjs'  // Compatible with Node.js require()
  }
});

try {
  // Import the TypeScript schema file
  const { contentTypeSchemas } = require('./content-type-schemas.ts');
  
  // Validate structure
  if (!contentTypeSchemas || typeof contentTypeSchemas !== 'object') {
    throw new Error('contentTypeSchemas export not found or invalid');
  }
  
  // Output path
  const outputPath = path.join(__dirname, 'content-type-schemas.json');
  
  // Write JSON with pretty formatting
  fs.writeFileSync(
    outputPath,
    JSON.stringify(contentTypeSchemas, null, 2),
    'utf-8'
  );
  
  const contentTypes = Object.keys(contentTypeSchemas);
  console.log('✅ Generated content-type-schemas.json');
  console.log(`   Location: ${outputPath}`);
  console.log(`   Content types (${contentTypes.length}): ${contentTypes.join(', ')}`);
  
} catch (error) {
  console.error('❌ Schema generation failed:', error.message);
  process.exit(1);
}
```

**File**: `package.json` updates

```json
{
  "devDependencies": {
    "@types/node": "^24.10.1",
    "ts-node": "^10.9.2",
    "typescript": "^5.9.3"
  },
  "scripts": {
    "generate-schemas": "node scripts/generate-content-schemas.js",
    "prebuild": "yarn generate-schemas"
  }
}
```

**Git Strategy**: Commit `content-type-schemas.json`
- Ensures reproducible builds without requiring ts-node in CI/Docker
- Developers run `yarn generate-schemas` after editing TypeScript
- CI/production uses committed JSON directly

### 2. TypeScript Schema Definition (Developer-Facing)

**File**: `scripts/content-type-schemas.ts`

```typescript
// COMPLETE TYPE DEFINITIONS (all Directus field properties)

export interface DirectusFieldDefinition {
  field: string;  // Field name
  type: string;   // Directus type: string, text, integer, uuid, json, timestamp, etc.
  meta: {
    interface: string;  // CMS interface: input, input-rich-text-html, file-image, select-dropdown, etc.
    required?: boolean;
    readonly?: boolean;
    hidden?: boolean;
    note?: string;  // Help text for CMS users
    special?: string[];  // e.g., ["file"], ["uuid"], ["date-created"], ["cast-json"]
    translations?: Array<{ language: string; translation: string }>;
    options?: Record<string, any>;  // Interface-specific options
    display?: string;
    display_options?: Record<string, any>;
    width?: 'half' | 'half-left' | 'half-right' | 'full';
    sort?: number;
    group?: string;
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
    foreign_key_table?: string;
    foreign_key_column?: string;
  };
  relation?: {
    collection: string;
    field: string;
    related_collection: string;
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

export interface DirectusCollectionDefinition {
  collection: {
    collection: string;
    meta: {
      icon: string;
      note: string;
      display_template: string;
      hidden: boolean;
      singleton: boolean;
      translations: Array<{ language: string; translation: string }>;
    };
    schema: { name: string };
  };
  fields: DirectusFieldDefinition[];
  permissions: {
    fields: string[];  // e.g., ["*", "header_image.*"]
  };
}

export interface ContentTypeConfig {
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
}

export interface ContentTypeSchema {
  config: ContentTypeConfig;
  directusSchema: DirectusCollectionDefinition;
}

// COMPLETE POSTS SCHEMA (copy this as template for new types)

export const contentTypeSchemas: Record<string, ContentTypeSchema> = {
  posts: {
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
    directusSchema: {
      collection: {
        collection: "posts",
        meta: {
          icon: "article",
          note: "Post content for the site",
          display_template: "{{title}}",
          hidden: false,
          singleton: false,
          translations: [{ language: "en-US", translation: "Posts" }]
        },
        schema: { name: "posts" }
      },
      fields: [
        // System fields (auto-managed by Directus)
        {
          field: "id",
          type: "integer",
          meta: { interface: "input", readonly: true, hidden: true, special: ["uuid"] },
          schema: { is_primary_key: true, has_auto_increment: true, is_nullable: false }
        },
        {
          field: "status",
          type: "string",
          meta: {
            interface: "select-dropdown",
            options: { choices: [
              { text: "Published", value: "published" },
              { text: "Draft", value: "draft" },
              { text: "Archived", value: "archived" }
            ]},
            width: "half"
          },
          schema: { default_value: "draft", is_nullable: false }
        },
        {
          field: "sort",
          type: "integer",
          meta: { interface: "input", hidden: true },
          schema: { is_nullable: true }
        },
        {
          field: "date_created",
          type: "timestamp",
          meta: { interface: "datetime", readonly: true, hidden: true, special: ["date-created"] },
          schema: { is_nullable: true }
        },
        {
          field: "date_updated",
          type: "timestamp",
          meta: { interface: "datetime", readonly: true, hidden: true, special: ["date-updated"] },
          schema: { is_nullable: true }
        },
        
        // Content fields
        {
          field: "title",
          type: "string",
          meta: {
            interface: "input",
            required: true,
            translations: [{ language: "en-US", translation: "Title" }]
          },
          schema: { is_nullable: false, max_length: 255 }
        },
        {
          field: "slug",
          type: "string",
          meta: {
            interface: "input",
            required: true,
            note: "URL-friendly identifier (e.g., 'my-first-post')",
            translations: [{ language: "en-US", translation: "Slug" }]
          },
          schema: { is_nullable: false, is_unique: true, max_length: 255 }
        },
        {
          field: "content",
          type: "text",
          meta: {
            interface: "input-rich-text-html",
            options: {
              toolbar: ["bold", "italic", "underline", "h2", "h3", "h4", "bulletList", "orderedList", "blockquote", "code", "link", "image"]
            },
            required: true,
            translations: [{ language: "en-US", translation: "Content" }]
          },
          schema: { is_nullable: false }
        },
        {
          field: "header_image",
          type: "uuid",
          meta: {
            interface: "file-image",
            required: false,
            note: "Optional banner image displayed at top of post",
            special: ["file"],
            translations: [{ language: "en-US", translation: "Header Image" }]
          },
          schema: { is_nullable: true, foreign_key_table: "directus_files", foreign_key_column: "id" },
          relation: {
            collection: "posts",
            field: "header_image",
            related_collection: "directus_files",
            schema: { on_delete: "SET NULL" }
          }
        },
        {
          field: "order",
          type: "integer",
          meta: {
            interface: "input",
            required: true,
            note: "Display order (lower numbers appear first)",
            translations: [{ language: "en-US", translation: "Order" }]
          },
          schema: { is_nullable: false, default_value: 0 }
        }
      ],
      permissions: {
        fields: ["*", "header_image.*"]
      }
    }
  }
  // ADD MORE CONTENT TYPES HERE - copy posts as template
};
```

**Critical Notes:**
- System fields (id, status, sort, date_created, date_updated) are REQUIRED
- Use `special: ["file"]` for file/image fields
- Use `special: ["date-created"]`, `special: ["date-updated"]` for timestamps
- Relational fields need BOTH `schema.foreign_key_*` AND `relation` object
- Status field uses `select-dropdown` with choices

### 3. Application Integration

**File**: `src/lib/content-types.ts`

```typescript
import { type Post } from './directus';
import { contentTypeSchemas, type ContentTypeConfig as SchemaContentTypeConfig } from '../../scripts/content-type-schemas';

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

// Extract configs with type safety
export const contentTypes: ContentTypeConfig[] = Object.values(contentTypeSchemas).map(schema => ({
  ...schema.config,
  schema: {} as any
}));

export function getContentTypeConfig(nameOrCollection: string): ContentTypeConfig | undefined {
  return contentTypes.find(ct => ct.name === nameOrCollection || ct.collection === nameOrCollection);
}

export { contentTypeSchemas };
```

### 4. Directus Setup Script Refactoring

**File**: `deploy/shared/entrypoint-directus.sh`

**Key changes:**
1. Load JSON schema: `const schemas = require('/app/scripts/content-type-schemas.json');`
2. For each schema:
   - Check if collection exists
   - Create if missing (all fields, relations, permissions)
   - Update if exists (add missing fields, warn on removed)
3. Update Flow to monitor all registered collections dynamically

**Implementation approach:**
- Replace hardcoded posts setup with dynamic loop over schemas
- Use Directus API to check collection existence
- Implement field diff logic (compare existing vs. schema)
- Log all changes clearly (what's being created/updated)
- Handle errors gracefully (don't fail entire setup on one collection error)

### 5. Documentation Updates

**New file**: `docs/CONTENT_TYPES.md`

```markdown
# Adding New Content Types

## Quick Start (3 Steps)

1. **Edit TypeScript schema**
   ```bash
   # Edit scripts/content-type-schemas.ts
   # Copy the "posts" definition as template
   ```

2. **Generate JSON**
   ```bash
   yarn generate-schemas
   ```

3. **Restart services**
   ```bash
   yarn dev:clean  # Fresh start
   yarn start
   ```

## Step-by-Step Example: Adding "Products"

### 1. Add to TypeScript Schema

Edit `scripts/content-type-schemas.ts`:

```typescript
export const contentTypeSchemas: Record<string, ContentTypeSchema> = {
  posts: { /* existing */ },
  
  // NEW: Products content type
  products: {
    config: {
      name: "products",
      collection: "products",
      routePrefix: "/products",
      displayName: "Products",
      fields: {
        title: "name",
        slug: "slug",
        content: "description",
        order: "order",
        image: "image",
        dateCreated: "date_created"
      }
    },
    directusSchema: {
      // Copy posts.directusSchema structure
      // Customize fields as needed
    }
  }
};
```

### 2. Generate JSON

```bash
yarn generate-schemas
```

You should see:
```
✅ Generated content-type-schemas.json
   Location: /path/to/scripts/content-type-schemas.json
   Content types (2): posts, products
```

### 3. Verify and Commit

```bash
# Check generated JSON
cat scripts/content-type-schemas.json

# Commit both files
git add scripts/content-type-schemas.ts scripts/content-type-schemas.json
git commit -m "Add products content type"
```

### 4. Test

```bash
# Fresh start (clears DB)
yarn dev:clean
yarn start

# Check Directus at http://localhost:8055
# You should see "Products" collection
```

## Field Type Reference

Common Directus field types:

| Type        | Use Case        | Example            |
| ----------- | --------------- | ------------------ |
| `string`    | Short text      | Title, Name, Slug  |
| `text`      | Long text       | Description, Bio   |
| `integer`   | Numbers         | Order, Count, Year |
| `uuid`      | File references | Image, PDF         |
| `timestamp` | Dates           | Created, Updated   |
| `json`      | Structured data | Settings, Metadata |
| `boolean`   | Yes/No          | Featured, Active   |

Common interfaces:

| Interface              | Use Case          |
| ---------------------- | ----------------- |
| `input`                | Simple text field |
| `input-rich-text-html` | WYSIWYG editor    |
| `file-image`           | Image upload      |
| `select-dropdown`      | Dropdown menu     |
| `datetime`             | Date/time picker  |
| `toggle`               | Boolean checkbox  |

## Troubleshooting

**Problem**: "Failed to load schemas"
- **Fix**: Run `yarn generate-schemas`, ensure JSON file exists

**Problem**: "Collection already exists"
- **Fix**: Setup script should handle this (update mode). If not, check logs.

**Problem**: "Missing field in collection"
- **Fix**: Setup script auto-adds missing fields. Restart Docker.

**Problem**: "TypeScript errors in schema file"
- **Fix**: Check type definitions match interfaces. Use IDE autocomplete.

**Problem**: "JSON out of sync with TypeScript"
- **Fix**: Always run `yarn generate-schemas` after editing TypeScript

## Best Practices

1. **Always include system fields**: id, status, sort, date_created, date_updated
2. **Use semantic field names**: `name` not `product_name`
3. **Add helpful notes**: CMS users will see these
4. **Test incrementally**: Add one content type at a time
5. **Commit JSON**: Ensures reproducible builds
6. **Document field purposes**: Use comments in TypeScript

## Advanced: Custom Field Types

For advanced Directus features (M2M relations, translations), see:
- [Directus Field Types](https://docs.directus.io/app/data-model/fields.html)
- [Directus Relations](https://docs.directus.io/app/data-model/relationships.html)
```

## Implementation Checklist

- [ ] Add ts-node to package.json devDependencies
- [ ] Create scripts/generate-content-schemas.js with validation
- [ ] Create scripts/content-type-schemas.ts with complete Posts definition
- [ ] Add generate-schemas and prebuild scripts to package.json
- [ ] Run yarn generate-schemas to create initial JSON
- [ ] Commit scripts/content-type-schemas.json to git
- [ ] Update src/lib/content-types.ts to import from TypeScript
- [ ] Refactor entrypoint-directus.sh for dynamic JSON loading
- [ ] Implement collection existence check logic
- [ ] Implement field diff and update logic
- [ ] Update Flow setup to use dynamic collections list
- [ ] Add error handling and logging to setup script
- [ ] Test schema generation (yarn generate-schemas)
- [ ] Test with fresh Directus (yarn dev:clean && yarn start)
- [ ] Test adding new content type (follow docs/CONTENT_TYPES.md)
- [ ] Test schema updates (add field, verify incremental update)
- [ ] Create docs/CONTENT_TYPES.md with examples
- [ ] Update README.md, PLAN.md, CLAUDE.md, `.cursor/rules/*.mdc`

## Documentation Updates

### README.md Updates
- Add content types section explaining the registry system
- Update project structure to include `scripts/content-type-schemas.ts` and `scripts/content-type-schemas.json`
- Add workflow for adding new content types

### CLAUDE.md Updates
- Update **"Project Structure"** section:
  - Add `scripts/content-type-schemas.ts` with description: "# TypeScript schema definitions for all content types"
  - Add `scripts/content-type-schemas.json` with description: "# Generated JSON schema (committed to git)"
  - Add `scripts/generate-content-schemas.js` with description: "# Schema generator (TypeScript → JSON)"
- Update **"Common Tasks"** → **"Adding a new Directus collection"**:
  - Change to: "Edit `scripts/content-type-schemas.ts` to add new content type definition, then run `yarn generate-schemas`"
  - Add note: "Collections are automatically created by setup script from JSON schema"

### Cursor Rules Updates (`.cursor/rules/*.mdc`)
- **directus.mdc**:
  - Add new subsection **"Content Type Registry:"**
    ```
    - All content types defined in scripts/content-type-schemas.ts (TypeScript)
    - Run `yarn generate-schemas` to generate JSON schema
    - Setup script automatically creates collections from JSON
    - Use content-types.ts helpers for type-safe access
    ```
  - Update "Adding a new Directus collection" section:
    - Change steps to: "1. Edit `scripts/content-type-schemas.ts` to add new content type, 2. Run `yarn generate-schemas`, 3. Collections created automatically on next setup"
  - Add example:
    ```typescript
    // Import content type definitions
    import { contentTypeSchemas } from '@/scripts/content-type-schemas';
    import { getContentTypeConfig } from '@/lib/content-types';
    ```
- **project.mdc**:
  - Update Project Structure: Add `scripts/content-type-schemas.ts` and `scripts/content-type-schemas.json`
  - Update Key Commands: Add `yarn generate-schemas` - Generate JSON schema from TypeScript definitions
  - Add to Common Patterns:
    ```
    **Adding a new content type:**
    1. Edit scripts/content-type-schemas.ts (add new content type definition)
    2. Run yarn generate-schemas to generate JSON
    3. Commit both .ts and .json files
    4. Collections created automatically on next Directus setup
    ```

## Files to Create/Modify

**Create:**
- `scripts/content-type-schemas.ts` - TypeScript schema (developer edits)
- `scripts/generate-content-schemas.js` - JSON generator
- `scripts/content-type-schemas.json` - Generated JSON (committed)
- `docs/CONTENT_TYPES.md` - Comprehensive guide

**Modify:**
- `package.json` - Add ts-node, generate-schemas script
- `src/lib/content-types.ts` - Import from TypeScript schema
- `deploy/shared/entrypoint-directus.sh` - Dynamic setup logic
- `PLAN.md` - Replace Phase 1 with this version
- `README.md` - Add content types section
- `CLAUDE.md` - Update project structure, common tasks
- `.cursor/rules/directus.mdc` - Add content type registry patterns, update examples
- `.cursor/rules/project.mdc` - Update project structure, add content type setup commands

## Technical Notes

**Module System:**
- TypeScript uses ES modules (`export`)
- Generator uses CommonJS via ts-node transpilation
- Setup script uses CommonJS (`require`) to read JSON
- No compatibility issues

**Performance:**
- JSON generation: ~100ms (dev only)
- Setup script reads JSON: ~10ms (no compilation)
- Directus API calls: ~50-100ms per collection

**Validation:**
- Generator validates contentTypeSchemas export exists
- Setup script should validate JSON structure before use
- Consider adding JSON schema validation (future enhancement)

**Docker:**
- JSON file committed to git, no ts-node in Docker
- Setup script reads JSON directly
- Developers must regenerate JSON before committing

## Benefits & Trade-offs

**Benefits:**
- ✅ Full TypeScript type safety (autocomplete, compile-time checks)
- ✅ No runtime dependencies (ts-node dev-only)
- ✅ Fast execution (no compilation in Docker)
- ✅ Simple Docker setup
- ✅ Version controlled JSON (reproducible builds)
- ✅ Easy debugging (inspect JSON directly)

**Trade-offs:**
- ⚠️ Manual step: run yarn generate-schemas after editing
- ⚠️ JSON can drift if developer forgets to regenerate
- ⚠️ Two files to maintain (TS + JSON)

**Mitigation:**
- prebuild script auto-generates before builds
- Clear docs with workflow
- Git commit message templates reminding to regenerate
- Setup script validates JSON structure

