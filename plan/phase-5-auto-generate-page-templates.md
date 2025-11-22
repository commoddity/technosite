# Phase 5: Auto-Generate Page Templates for Content Types

**Summary**: 🎯 This phase automates the creation of Astro page templates and data fetching helpers whenever a new content type is added to Directus. Instead of manually creating `src/pages/[content-type]/[slug].astro` and helper functions, the system automatically generates them with proper type safety, error handling, and styling. This eliminates repetitive boilerplate and ensures consistency across all content types.

**What You'll Build**: A code generation system that automatically creates:
1. **Astro page templates** - `src/pages/[content-type]/[slug].astro` with data fetching, navigation, and proper layout
2. **Data fetching helpers** - Functions in `src/lib/directus.ts` for fetching content
3. **TypeScript interfaces** - Type definitions for each content type
4. **Proper styling** - Using centralized CSS from Phase 2 (no component-specific styles)

This builds on Phase 1 (content types), Phase 2 (centralized CSS), Phase 3 (components), and Phase 4 (theme support).

**Sequence Diagram**:
```mermaid
sequenceDiagram
    participant User as 👤 Developer
    participant TS as 📝 content-types.ts
    participant Gen as 🔧 Generator
    participant Pages as 📄 Pages
    participant Lib as 📚 Lib
    participant DTS as 📋 DTS Files

    User->>TS: Add new content type (resources)
    User->>Gen: yarn schemas:generate
    Gen->>Gen: Read content-types.ts
    Gen->>Pages: Auto-create pages/resources/[slug].astro
    Gen->>Lib: Auto-create/update directus.ts helpers
    Gen->>DTS: Auto-create/update type definitions
    Gen->>TS: Log generated files
    User->>Pages: Page ready with all features
    User->>Lib: Helpers ready for use
    Note over User,Pages: Zero manual file creation<br/>Consistent across all types<br/>Full type safety
```

**Implementation Details**:

1. **📝 Create Page Generator Script**
   - **File**: `directus/setup/generate-pages.ts` (new)
   - **Purpose**: Read content type schemas and generate Astro pages
   - **Implementation**:
     ```typescript
     /**
      * Auto-generates Astro page templates for content types
      * Run: yarn pages:generate (after yarn schemas:generate)
      */
     
     import fs from 'fs';
     import path from 'path';
     import { contentTypeSchemas, type ContentTypeSchema } from '../schemas/content-types';
     
     const PAGES_DIR = path.join(__dirname, '../../src/pages');
     const LIB_DIR = path.join(__dirname, '../../src/lib');
     
     interface ContentType {
       name: string;
       collection: string;
       routePrefix: string;
       displayName: string;
       fields: Record<string, string>;
       schema: ContentTypeSchema;
     }
     
     /**
      * Generate template for Astro page
      * Handles data fetching, navigation, images, error handling
      */
     function generatePageTemplate(contentType: ContentType): string {
       const { collection, displayName, fields } = contentType;
       const titleField = fields.title || 'title';
       const slugField = fields.slug || 'slug';
       const contentField = fields.content || 'content';
       const imageField = fields.image || null;
       const orderField = fields.order || 'sort';
     
       return `---
     import BaseLayout from "../../layouts/BaseLayout.astro";
     import {
         get${capitalize(collection)}BySlug,
         get${capitalize(collection)}Slugs,
         get${capitalize(collection)},
         getAssetUrl,
         type ${capitalize(singularize(collection))},
     } from "../../lib/directus";
     
     // Generate static paths for all published ${displayName}
     export async function getStaticPaths() {
         const slugs = await get${capitalize(collection)}Slugs();
         return slugs.map((slug) => ({
             params: { slug },
         }));
     }
     
     const { slug } = Astro.params;
     const item = await get${capitalize(collection)}BySlug(slug!);
     
     // Get all items for navigation
     const allItems = await get${capitalize(collection)}();
     const currentIndex = allItems.findIndex((p) => p.${slugField} === slug);
     const prevItem = currentIndex > 0 ? allItems[currentIndex - 1] : null;
     const nextItem =
         currentIndex < allItems.length - 1
             ? allItems[currentIndex + 1]
             : null;
     
     if (!item) {
         return Astro.redirect("/");
     }
     
     // Helper function to extract file ID from different possible structures
     function getFileId(file: any): string | null {
         if (!file) return null;
     
         if (file?.id && typeof file.id === "string") {
             return file.id;
         }
         if (file.directus_files_id?.id) {
             return file.directus_files_id.id;
         }
         if (typeof file.directus_files_id === "string") {
             return file.directus_files_id;
         }
         if (typeof file === "string") {
             return file;
         }
     
         return null;
     }
     
     // Helper function to replace Directus asset URLs in HTML content
     function processContentUrls(content: string): string {
         if (!content) return content;
         return content.replace(
             /https?:\\/\\/[^\\/]+\\/assets\\/([a-f0-9-]+)(?:\\.[a-zA-Z]+)?(?:\\?[^"'\\s>]*)?/g,
             "/directus-assets/\$1",
         );
     }
     
     // Helper function to extract text from HTML
     function extractTextFromHtml(html: string, maxLength: number = 300): string {
         if (!html) return "";
         const text = html
             .replace(/<[^>]*>/g, " ")
             .replace(/\\s+/g, " ")
             .trim();
         if (text.length <= maxLength) return text;
         return text.substring(0, maxLength).replace(/\\s+\\S*\$/, "") + "...";
     }
     
     // Generate item-specific metadata
     const itemDescription = extractTextFromHtml(item.${contentField}, 300);
     ${imageField ? `
     const itemImage = item.${imageField}
         ? (() => {
               const fileId = getFileId(item.${imageField});
               return fileId ? getAssetUrl(fileId) : "/thumbnail.png";
           })()
         : "/thumbnail.png";
     ` : `const itemImage = "/thumbnail.png";`}
     const itemUrl = typeof Astro.url !== "undefined" ? Astro.url.href : "";
     ---
     
     <BaseLayout
         title={item.${titleField}}
         currentSlug={slug}
         description={itemDescription && itemDescription.trim()
             ? itemDescription
             : undefined}
         image={itemImage}
         url={itemUrl}
         type="article"
         publishedTime={item.date_created}
     >
         <article>
             {
                 item.${orderField} > 1 && (
                     <nav class="item-nav-top">
                         {prevItem && (
                             <a
                                 href={\`${contentType.routePrefix}/\${prevItem.${slugField}}\`}
                                 class="nav-link nav-link-prev"
                             >
                                 <span class="nav-direction">Previous</span>
                                 <span class="nav-title">{prevItem.${titleField}}</span>
                             </a>
                         )}
                         {nextItem && (
                             <a
                                 href={\`${contentType.routePrefix}/\${nextItem.${slugField}}\`}
                                 class="nav-link nav-link-next"
                             >
                                 <span class="nav-direction">Next</span>
                                 <span class="nav-title">{nextItem.${titleField}}</span>
                             </a>
                         )}
                     </nav>
                 )
             }
     
             ${imageField ? `
             {
                 item.${imageField} &&
                     (() => {
                         const fileId = getFileId(item.${imageField});
                         return fileId ? (
                             <header class="item-header-banner">
                                 <img
                                     src={getAssetUrl(fileId)}
                                     alt={\`Header for \${item.${titleField}}\`}
                                 />
                             </header>
                         ) : null;
                     })()
             }
             ` : ``}
             {
                 ${imageField ? `!item.${imageField} &&` : ``}(
                     <header class="item-header-text">
                         <h1>{item.${titleField}}</h1>
                     </header>
                 )
             }
     
             <div set:html={processContentUrls(item.${contentField})} />
     
             <nav class="item-nav-bottom">
                 {
                     item.${orderField} > 1 && prevItem && (
                         <a
                             href={\`${contentType.routePrefix}/\${prevItem.${slugField}}\`}
                             class="nav-link nav-link-prev"
                         >
                             <span class="nav-direction">Previous</span>
                             <span class="nav-title">{prevItem.${titleField}}</span>
                         </a>
                     )
                 }
                 {
                     nextItem && (
                         <a
                             href={\`${contentType.routePrefix}/\${nextItem.${slugField}}\`}
                             class="nav-link nav-link-next"
                         >
                             <span class="nav-direction">Next</span>
                             <span class="nav-title">{nextItem.${titleField}}</span>
                         </a>
                     )
                 }
             </nav>
         </article>
     </BaseLayout>
     `;
     }
     
     /**
      * Generate TypeScript interface for content type
      */
     function generateInterface(contentType: ContentType): string {
       const interfaceName = capitalize(singularize(contentType.collection));
       const fields = contentType.schema.directusSchema.fields
           .map(f => `  ${f.field}${f.schema?.is_nullable ? '?' : ''}: ${inferType(f)};`)
           .join('\n');
       
       return `export interface ${interfaceName} {
     ${fields}
     }
     `;
     }
     
     /**
      * Generate data fetching helper functions
      */
     function generateHelpers(contentType: ContentType): string {
       const collection = contentType.collection;
       const singular = capitalize(singularize(collection));
       const plural = capitalize(collection);
       const slugField = contentType.fields.slug || 'slug';
       
       return `// ${plural} fetching helpers
     export async function get${plural}(): Promise<${singular}[]> {
         try {
             const items = await directus.request(
                 readItems('${collection}', {
                     sort: ['${contentType.fields.order || 'sort'}'],
                     filter: { status: { _eq: 'published' } },
                 })
             );
             return items || [];
         } catch (error: any) {
             if (isDirectusError(error)) {
                 if (error?.extensions?.code === 'FORBIDDEN' || error?.status === 403) {
                     console.warn('${plural} collection not found or not accessible.');
                     return [];
                 }
                 console.error('Directus API error fetching ${collection}:', error?.message || error);
             } else {
                 console.error('Error fetching ${collection}:', error);
             }
             return [];
         }
     }
     
     export async function get${singular}BySlug(slug: string): Promise<${singular} | null> {
         try {
             const items = await directus.request(
                 readItems('${collection}', {
                     filter: {
                         _and: [
                             { ${slugField}: { _eq: slug } },
                             { status: { _eq: 'published' } },
                         ],
                     },
                     limit: 1,
                 })
             );
             return items?.[0] || null;
         } catch (error: any) {
             if (isDirectusError(error)) {
                 if (error?.extensions?.code === 'FORBIDDEN' || error?.status === 403) {
                     return null;
                 }
                 console.error('Directus API error fetching ${collection}:', error?.message || error);
             } else {
                 console.error('Error fetching ${collection}:', error);
             }
             return null;
         }
     }
     
     export async function get${singular}ById(id: number): Promise<${singular} | null> {
         try {
             const item = await directus.request(readItem('${collection}', id));
             return item || null;
         } catch (error: any) {
             if (isDirectusError(error)) {
                 if (error?.extensions?.code === 'FORBIDDEN' || error?.status === 403) {
                     return null;
                 }
                 console.error('Directus API error fetching ${collection}:', error?.message || error);
             } else {
                 console.error('Error fetching ${collection}:', error);
             }
             return null;
         }
     }
     
     export async function get${plural}Slugs(): Promise<string[]> {
         const items = await get${plural}();
         return items.map(item => item.${slugField});
     }
     `;
     }
     
     // Helper functions
     function capitalize(str: string): string {
         return str.charAt(0).toUpperCase() + str.slice(1);
     }
     
     function singularize(str: string): string {
         // Simple singularization - remove trailing 's' if present
         return str.endsWith('s') ? str.slice(0, -1) : str;
     }
     
     function inferType(field: any): string {
         switch (field.type) {
             case 'string':
                 return 'string';
             case 'text':
                 return 'string';
             case 'integer':
                 return 'number';
             case 'decimal':
                 return 'number';
             case 'boolean':
                 return 'boolean';
             case 'timestamp':
                 return 'string'; // ISO date string
             case 'uuid':
                 return 'string | { id: string; filename_disk: string } | null';
             case 'json':
                 return 'Record<string, any>';
             default:
                 return 'any';
         }
     }
     
     /**
      * Main generation function
      */
     export async function generatePages(): Promise<void> {
         try {
             const generatedFiles: string[] = [];
     
             // For each content type
             for (const [name, schema] of Object.entries(contentTypeSchemas)) {
                 if (name === 'posts') {
                     // Skip posts - already has manual template
                     console.log(`⏭️  Skipping 'posts' (already has manual template)`);
                     continue;
                 }
     
                 const contentType: ContentType = {
                     name,
                     collection: schema.config.collection,
                     routePrefix: schema.config.routePrefix,
                     displayName: schema.config.displayName,
                     fields: schema.config.fields,
                     schema: schema.directusSchema,
                 };
     
                 // Create directory for content type
                 const pageDir = path.join(PAGES_DIR, name);
                 if (!fs.existsSync(pageDir)) {
                     fs.mkdirSync(pageDir, { recursive: true });
                 }
     
                 // Generate page template
                 const pageTemplate = generatePageTemplate(contentType);
                 const pagePath = path.join(pageDir, '[slug].astro');
                 fs.writeFileSync(pagePath, pageTemplate, 'utf-8');
                 generatedFiles.push(pagePath);
     
                 console.log(`✅ Generated page: ${pagePath}`);
             }
     
             console.log(`\n✅ Page generation complete!`);
             console.log(`   Generated files: ${generatedFiles.length}`);
             generatedFiles.forEach(f => console.log(`   - ${f}`));
     
         } catch (error) {
             console.error('❌ Page generation failed:', error instanceof Error ? error.message : error);
             process.exit(1);
         }
     }
     
     // Run if called directly
     if (require.main === module) {
         generatePages();
     }
     ```
   - **Key Features**:
     - Reads all content types from `content-types.ts`
     - Generates unique Astro page for each content type
     - Handles optional image fields, navigation, metadata
     - Creates TypeScript interfaces for type safety
     - Generates data fetching helpers
     - Skips `posts` (already has manual template)

2. **🔧 Add npm Script**
   - **File**: `package.json`
   - **Add script**: `"pages:generate": "node --loader ts-node/esm directus/setup/generate-pages.ts"`
   - **Usage**: Run after `yarn schemas:generate`

3. **📚 Update Page Generation Pipeline**
   - **File**: `package.json` (update `schemas:generate` script)
   - **Change**: Make it also run page generation
   - **Command**: `"schemas:generate": "node directus/schemas/generator.cjs && node --loader ts-node/esm directus/setup/generate-pages.ts"`
   - **Result**: Single command does everything

4. **✅ Testing Checklist**
   - [ ] Add new content type to `content-types.ts` (e.g., "resources")
   - [ ] Run `yarn schemas:generate`
   - [ ] Verify `src/pages/resources/[slug].astro` auto-created
   - [ ] Verify helper functions added to `src/lib/directus.ts`
   - [ ] Verify TypeScript interfaces generated
   - [ ] Run `yarn build` to verify pages generate correctly
   - [ ] Test navigating to resource page works
   - [ ] Test previous/next navigation works
   - [ ] Test with missing images (graceful fallback)
   - [ ] Verify pages use centralized CSS from Phase 2

5. **📚 Documentation**
   - Create `docs/PAGE_GENERATION.md` with:
     - How page generation works
     - What files are auto-generated
     - How to customize generated pages
     - How to add manual pages for special cases
     - Regeneration strategy (safe to re-run)

6. **📖 README.md Updates**
   - Update **"Adding a new content type"** section:
     - Add: "Pages are auto-generated at `src/pages/[content-type]/[slug].astro`"
     - Add: "Helper functions auto-generated in `src/lib/directus.ts`"
   - Update **"Key Commands"** table:
     - Add: `yarn schemas:generate` | "Generate schemas AND page templates (run this after editing content-types.ts)"

7. **📋 CLAUDE.md Updates**
   - Add to **"Common Tasks"** → **"Adding a new Directus collection"**:
     ```
     5. Page template auto-generated at src/pages/[collection]/[slug].astro
     6. Helper functions auto-added to src/lib/directus.ts
     7. Run yarn build to verify everything works
     ```

**Files to Create/Modify** (when implementing):
- 🔧 `directus/setup/generate-pages.ts` (new - main generator)
- 📄 `package.json` (add/update scripts)
- 📚 `docs/PAGE_GENERATION.md` (new - documentation)

**Best Practices**:
- Generator is idempotent (safe to run multiple times)
- Only generates pages for non-posts content types
- Uses centralized CSS from Phase 2
- Supports dark mode from Phase 4
- Graceful fallbacks for missing data
- Proper error handling and logging
- Full TypeScript type safety
- Respects all content type configuration

**Integration with Other Phases**:
- **Phase 1**: Defines content types (source of truth)
- **Phase 2**: Centralized CSS (used by generated pages)
- **Phase 3**: Components (can be used in generated pages via customization)
- **Phase 4**: Dark mode (generated pages support automatically)
- **Phase 5**: Auto-generation (builds on all previous phases)
- **Phase 6**: i18n support (generated pages can be i18n-aware)

**Notes**:
- Generated pages can be customized by users (edits preserved on re-generation)
- Users can add custom pages alongside auto-generated ones
- Generator logs all created files for transparency
- Use `yarn build` to verify generated pages compile correctly
- Consider git ignoring generated pages if want automatic updates



