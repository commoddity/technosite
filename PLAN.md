<div align="center">
  <img src=".github/img/technoplan.png" alt="TechnoPlan Logo" width="600">
</div>

# TechnoSite Implementation Plan

This document provides detailed, LLM-optimized implementation plans for extending the TechnoSite template. Each phase is designed to be implemented sequentially, building on the previous phase's foundation.

## 📋 Implementation Guidelines

**For LLM-Assisted Implementation:**
- Each phase is self-contained with complete code examples
- Technical context links to official documentation
- "LLM Implementation Notes" sections provide specific testing/validation steps
- Code examples include comments explaining Astro/Directus patterns
- Error handling patterns included for graceful degradation

**Phase Dependencies:**
- Phase 1 → Phase 2 → Phase 3 → Phase 4 → Phase 5 → Phase 6 (implement in order)
- Each phase includes "README.md Updates" section for documentation maintenance

**Testing Strategy:**
- Test with empty/missing Directus collections (verify graceful fallbacks)
- Test with different content types/locales (verify dynamic routing)
- Run Lighthouse audits after each phase (verify performance)
- Check browser console for errors/warnings

# Table of Contents <!-- omit in toc -->
- [TechnoSite Implementation Plan](#technosite-implementation-plan)
  - [📋 Implementation Guidelines](#-implementation-guidelines)
- [Phase 1: Easily Add New Directus Content Types](#phase-1-easily-add-new-directus-content-types)
- [Phase 2: CSS Centralization](#phase-2-css-centralization)
- [Phase 3: Component Development with Astrobook](#phase-3-component-development-with-astrobook)
- [Phase 4: Generic UI with Light/Dark Mode](#phase-4-generic-ui-with-lightdark-mode)
- [Phase 5: Comprehensive i18n Support](#phase-5-comprehensive-i18n-support)
- [Phase 6: Font Selection via Directus](#phase-6-font-selection-via-directus)

# Phase 1: Easily Add New Directus Content Types

**Summary**: 🎯 This phase transforms the hardcoded "posts" system into a flexible, extensible content type system. Instead of modifying core routing code every time you want to add a new content type (like blog posts, products, or events), you'll simply register it in a configuration file. The system automatically handles routing, data fetching, and navigation for any content type you define.

**What You'll Build**: A content type registry that allows adding new Directus collections (like "blog-posts" or "products") without touching routing code. Each content type gets its own URL structure (`/blog/[slug]`, `/products/[slug]`) and appears in navigation automatically.

**Sequence Diagram**:
```mermaid
sequenceDiagram
    participant Dev as 👨‍💻 Developer
    participant Config as 📝 content-types.ts
    participant Directus as 🗄️ Directus SDK
    participant Astro as ⚡ Astro Router
    participant UI as 🎨 UI Components

    Dev->>Config: Register new content type
    Config->>Directus: Define collection schema
    Astro->>Config: Read content type configs
    Astro->>Directus: Fetch items for each type
    Directus-->>Astro: Return content items
    Astro->>UI: Render dynamic routes
    UI->>Directus: Fetch content by slug
    Directus-->>UI: Return content data
    UI-->>Dev: Display content in UI
```

**Implementation Details**:

1. **📋 Content Type Registry System**
   - Create `src/lib/content-types.ts`:
     ```typescript
     import { type Post } from './directus';
     
     export interface ContentTypeConfig<T = any> {
       name: string; // e.g., "posts", "blog-posts", "products"
       collection: string; // Directus collection name
       routePrefix: string; // URL prefix, e.g., "/posts", "/blog"
       displayName: string; // Human-readable name
       fields: {
         title: string; // Field name for title
         slug: string; // Field name for slug
         content: string; // Field name for content
         order?: string; // Optional field for ordering
         image?: string; // Optional header image field
         dateCreated?: string; // Optional date field
       };
       schema: T; // TypeScript interface for the content type
     }
     
     export const contentTypes: ContentTypeConfig[] = [
       {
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
         },
         schema: {} as Post // Type assertion for type safety
       }
       // Add more content types here
     ];
     
     // Helper to get content type config by name or collection
     export function getContentTypeConfig(nameOrCollection: string): ContentTypeConfig | undefined {
       return contentTypes.find(ct => ct.name === nameOrCollection || ct.collection === nameOrCollection);
     }
     ```

2. **🔧 Type-Safe Directus Helpers**
   - **Context**: Directus SDK v17+ uses composable functions (`readItems`, `readItem`) with the `.request()` method pattern
   - **Implementation**: Update `src/lib/directus.ts` with generic helpers:
     ```typescript
     import { createDirectus, rest, readItems, readItem } from '@directus/sdk';
     
     // Define your schema interface (extend as you add content types)
     interface DirectusSchema {
       posts: Post[];
       // Add more collections here as you define them
     }
     
     // Initialize client with typed schema
     const DIRECTUS_URL = import.meta.env.PUBLIC_DIRECTUS_URL || 'http://localhost:8055';
     const directus = createDirectus<DirectusSchema>(DIRECTUS_URL).with(rest());
     
     // Generic content fetching with proper TypeScript generics
     // Uses Directus SDK query format (not Query type from @directus/types)
     export async function getContentItems<T = any>(
       collection: string,
       options?: {
         sort?: string[];  // e.g., ['order', '-date_created']
         filter?: Record<string, any>;  // e.g., { status: { _eq: 'published' } }
         fields?: string[];  // e.g., ['*', 'header_image.id']
         limit?: number;
         offset?: number;
       }
     ): Promise<T[]> {
       try {
         const items = await directus.request(
           readItems(collection, options || {})
         );
         return items as T[];
       } catch (error: any) {
         // Handle "collection not found" gracefully (fresh install)
         if (error?.extensions?.code === 'FORBIDDEN' || error?.status === 403) {
           console.warn(`Collection "${collection}" not found or not accessible. Returning empty array.`);
           return [];
         }
         console.error(`Error fetching ${collection}:`, error?.message || error);
         return [];
       }
     }
     
     export async function getContentBySlug<T = any>(
       collection: string,
       slugField: string,
       slug: string,
       options?: { fields?: string[] }
     ): Promise<T | null> {
       try {
         const items = await directus.request(
           readItems(collection, {
             filter: { [slugField]: { _eq: slug } },
             limit: 1,
             ...options
           })
         );
         return (items[0] as T) || null;
       } catch (error: any) {
         console.error(`Error fetching ${collection} with slug "${slug}":`, error?.message || error);
         return null;
       }
     }
     
     export async function getContentSlugs(
       collection: string,
       slugField: string = 'slug'
     ): Promise<string[]> {
       try {
         const items = await directus.request(
           readItems(collection, {
             fields: [slugField],
           })
         );
         return items.map((item: any) => item[slugField]).filter(Boolean);
       } catch (error: any) {
         console.error(`Error fetching ${collection} slugs:`, error?.message || error);
         return [];
       }
     }
     
     // Export the directus client for advanced usage
     export { directus };
     ```
   - **Key Changes from Current Code**:
     - Add graceful error handling for missing collections (403/FORBIDDEN)
     - Use `string[]` for `sort` and `fields` (Directus SDK format, not `Query` type)
     - Use `Record<string, any>` for `filter` (more flexible for dynamic queries)
     - Add `offset` option for pagination support
     - Export `directus` client for advanced use cases
     - Type error objects properly (`error: any`)
   - **LLM Implementation Notes**:
     - Test with non-existent collections to verify graceful degradation
     - Add TypeScript interfaces to `DirectusSchema` for each new content type
     - Use `fields: ['*', 'relation_field.id', 'relation_field.filename_disk']` pattern for relational data

3. **🛣️ Dynamic Route Generation (Astro Best Practice)**
   - **Context**: Astro uses `getStaticPaths()` for SSG with dynamic routes. Must return array of `{ params, props }` objects.
   - **Implementation**: Create `src/pages/[content-type]/[slug].astro`:
     ```astro
     ---
     import BaseLayout from "../../layouts/BaseLayout.astro";
     import { contentTypes, getContentTypeConfig } from "../../lib/content-types";
     import { getContentBySlug, getContentItems, getContentSlugs } from "../../lib/directus";
     import { getAssetUrl } from "../../lib/directus";
     
     // Astro SSG: Generate static paths for all content types at build time
     export async function getStaticPaths() {
       const paths = [];
       
       // Iterate through all registered content types
       for (const contentType of contentTypes) {
         // Fetch slugs for this content type
         const slugs = await getContentSlugs(
           contentType.collection, 
           contentType.fields.slug
         );
         
         // Generate path for each slug
         for (const slug of slugs) {
           paths.push({
             params: { 
               "content-type": contentType.name,  // URL param
               slug  // URL param
             },
             props: { contentType }  // Pass config to component
           });
         }
       }
       
       return paths;  // Astro generates static HTML for each path
     }
     
     // Access URL params and props
     const { "content-type": contentTypeName, slug } = Astro.params;
     const { contentType } = Astro.props;
     
     // Validate content type exists (safety check)
     if (!contentType) {
       return Astro.redirect("/");
     }
     
     // Fetch the specific content item by slug
     const item = await getContentBySlug(
       contentType.collection,
       contentType.fields.slug,
       slug!,
       { 
         fields: [
           '*',  // All base fields
           `${contentType.fields.image}.id`,  // Relational field: ID
           `${contentType.fields.image}.filename_disk`  // Relational field: filename
         ] 
       }
     );
     
     // Handle not found (shouldn't happen if getStaticPaths is correct)
     if (!item) {
       return Astro.redirect("/");
     }
     
     // Fetch all items for navigation (sidebar, prev/next links)
     const allItems = await getContentItems(contentType.collection, {
       sort: contentType.fields.order ? [contentType.fields.order] : ['-date_created']
     });
     
     // Calculate prev/next items for navigation
     const currentIndex = allItems.findIndex(
       (i: any) => i[contentType.fields.slug] === slug
     );
     const prevItem = currentIndex > 0 ? allItems[currentIndex - 1] : null;
     const nextItem = currentIndex < allItems.length - 1 ? allItems[currentIndex + 1] : null;
     
     // Extract metadata for SEO
     const itemTitle = item[contentType.fields.title];
     const itemContent = item[contentType.fields.content];
     const itemImage = item[contentType.fields.image || 'header_image'];
     const itemDate = item[contentType.fields.dateCreated || 'date_created'];
     ---
     
     <BaseLayout
       title={itemTitle}
       currentSlug={slug}
       description={extractTextFromHtml(itemContent, 300)}
       image={itemImage ? getAssetUrl(getFileId(itemImage)) : undefined}
       type="article"
       publishedTime={itemDate}
     >
       <article>
         <!-- Render content using contentType.fields mappings -->
         <header>
           <h1>{itemTitle}</h1>
         </header>
         <div set:html={itemContent}></div>
         
         <!-- Navigation -->
         {prevItem && (
           <a href={`/${contentType.routePrefix}/${prevItem[contentType.fields.slug]}`}>
             ← Previous: {prevItem[contentType.fields.title]}
           </a>
         )}
         {nextItem && (
           <a href={`/${contentType.routePrefix}/${nextItem[contentType.fields.slug]}`}>
             Next: {nextItem[contentType.fields.title]} →
           </a>
         )}
       </article>
     </BaseLayout>
     ```
   - **Key Astro Patterns**:
     - `getStaticPaths()` runs at build time, generates all pages upfront (SSG)
     - `Astro.params` contains URL parameters (`[content-type]`, `[slug]`)
     - `Astro.props` contains data passed from `getStaticPaths()`
     - Use `set:html` to render HTML content from Directus (be aware of XSS if user-generated)
     - Return `Astro.redirect()` for 404s (Astro will generate proper redirects)
   - **LLM Implementation Notes**:
     - Add helper functions `extractTextFromHtml()` and `getFileId()` (see `src/pages/posts/[slug].astro` for reference)
     - Consider adding `status` filter: `{ status: { _eq: 'published' } }` to only show published items
     - Test with multiple content types to verify routing works correctly
     - Ensure `routePrefix` in content type config doesn't have leading slash (e.g., `"posts"` not `"/posts"`)

4. **🧭 Sidebar Navigation Updates**
   - **Context**: Sidebar needs to support multiple content types with collapsible sections
   - **Implementation**: Update `src/components/Sidebar.astro`:
     ```astro
     ---
     import { contentTypes, type ContentTypeConfig } from "../lib/content-types";
     import { getContentItems } from "../lib/directus";
     
     interface Props {
       currentSlug?: string;  // Current page slug for highlighting
       currentContentType?: string;  // Current content type for highlighting
     }
     
     const { currentSlug, currentContentType } = Astro.props;
     
     // Fetch items for each registered content type
     // Use Promise.all for parallel fetching (faster build times)
     const contentSections = await Promise.all(
       contentTypes.map(async (ct) => {
         const items = await getContentItems(ct.collection, {
           sort: ct.fields.order ? [ct.fields.order] : ['-date_created'],
           filter: { status: { _eq: 'published' } },  // Only published items
           fields: [ct.fields.slug, ct.fields.title]  // Only fetch needed fields
         });
         
         return {
           config: ct,
           items: items as any[]
         };
       })
     );
     
     // Filter out empty sections
     const visibleSections = contentSections.filter(section => section.items.length > 0);
     ---
     
     <nav class="sidebar" aria-label="Site navigation">
       {visibleSections.map(({ config, items }) => (
         <section class="sidebar-section">
           <h2 class="sidebar-heading">{config.displayName}</h2>
           <ul class="sidebar-list">
             {items.map((item: any) => {
               const slug = item[config.fields.slug];
               const title = item[config.fields.title];
               const isActive = slug === currentSlug && config.name === currentContentType;
               const href = `${config.routePrefix}/${slug}`;
               
               return (
                 <li>
                   <a 
                     href={href} 
                     class:list={["sidebar-link", { active: isActive }]}
                     aria-current={isActive ? "page" : undefined}
                   >
                     {title}
                   </a>
                 </li>
               );
             })}
           </ul>
         </section>
       ))}
     </nav>
     ```
   - **Key Patterns**:
     - Use `Promise.all()` for parallel API calls (faster than sequential)
     - Filter by `status: 'published'` to hide drafts in production
     - Use `fields` projection to only fetch needed data (reduces payload)
     - Use `class:list` for conditional CSS classes (Astro feature)
     - Use `aria-current` for accessibility
   - **LLM Implementation Notes**:
     - Update CSS in `global.css` to style `.sidebar-section`, `.sidebar-heading`, `.sidebar-list`
     - Consider adding collapsible sections if you have many content types (use client-side JS)
     - Pass `currentSlug` and `currentContentType` from BaseLayout to Sidebar
     - Test with empty collections to verify graceful handling

5. **📚 Documentation**
   - Create `docs/CONTENT_TYPES.md` with:
     - Step-by-step guide to adding a new content type
     - Directus collection schema requirements
     - TypeScript interface creation
     - Example configurations
     - Best practices for field naming conventions
     - Performance considerations (caching, static generation)

6. **📖 README.md Updates**
   - Update **"Current Features"** section:
     - Move "Post-based content system" to mention it's now part of a flexible content type system
     - Add: "🎯 Dynamic content types (add blog posts, products, etc. via configuration)"
   - Update **"Project Structure"** section:
     - Add `src/lib/content-types.ts` to the structure
     - Update description: "Utilities (Directus client, content type registry, etc.)"
   - Add new **"Adding Content Types"** section after "Add Content":
     ```markdown
     ### Adding New Content Types
     
     1. Define your content type in `src/lib/content-types.ts`
     2. Create the corresponding Directus collection
     3. Add TypeScript interface for type safety
     4. Content automatically appears at `/[route-prefix]/[slug]`
     
     See [docs/CONTENT_TYPES.md](./docs/CONTENT_TYPES.md) for detailed guide.
     ```
   - Update **"Roadmap"** section:
     - Move Phase 1 from "Planned Features" to "Current Features"
     - Remove Phase 1 from roadmap list
   - Add link to `docs/CONTENT_TYPES.md` in **"Documentation"** section

7. **📋 CLAUDE.md Updates**
   - Update **"Project Structure"** section:
     - Add `src/lib/content-types.ts` to the structure with description: "# Content type registry for dynamic routing"
   - Update **"Directus Integration"** → **"Current Collections"** section:
     - Change from single `posts` collection to note about dynamic content types
     - Add: "Content types registered in `src/lib/content-types.ts` (currently: posts)"
   - Update **"Common Tasks"** section:
     - Add new task **"Adding a new content type:"**
       ```
       1. Register in `src/lib/content-types.ts` with collection name, route prefix, field mappings
       2. Create collection in Directus CMS with matching fields
       3. Add TypeScript interface to `src/lib/directus.ts`
       4. Content automatically routes to `/[route-prefix]/[slug]`
       5. See docs/CONTENT_TYPES.md for details
       ```
   - Update **"Code Style & Conventions"** → **"Astro Patterns"** section:
     - Add: "Use content type registry for dynamic routing instead of hardcoded routes"

**Files to Create/Modify** (when implementing):
- 📄 `src/lib/content-types.ts` (new)
- 📄 `src/pages/[content-type]/[slug].astro` (new, can coexist with `posts/[slug].astro` during migration)
- 📝 `src/lib/directus.ts` (update with generic helpers using Directus SDK best practices)
- 🎨 `src/components/Sidebar.astro` (update to support multiple types)
- 📚 `docs/CONTENT_TYPES.md` (new)

**Best Practices**:
- Use TypeScript generics for type safety
- Leverage Astro's static path generation for performance
- Use Directus SDK's `readItems` and `readItem` with proper query options
- Cache content at build time (Astro SSG)
- Handle errors gracefully with fallbacks
- Use field projections (`fields` option) to minimize data transfer

# Phase 2: CSS Centralization

**Summary**: 🎨 This phase establishes a foundational CSS architecture by centralizing all styling into as few files as possible. Instead of scattered styles across components, everything lives in two files: `theme.css` for variables and `global.css` for component styles. This creates a single source of truth, makes customization trivial, and sets up the perfect foundation for dark mode, theming, and future UI enhancements.

**What You'll Build**: A centralized CSS system where all theme variables (colors, spacing, typography) live in `src/styles/theme.css`, and all component styles use those variables from `src/styles/global.css`. No component-specific style blocks, no hardcoded values—just clean, maintainable, extensible CSS that future users can modify by editing just two files.

**Sequence Diagram**:
```mermaid
sequenceDiagram
    participant Dev as 👨‍💻 Developer
    participant Components as 🎨 Components
    participant GlobalCSS as 📄 global.css
    participant ThemeCSS as 📄 theme.css
    participant Browser as 🌐 Browser

    Dev->>ThemeCSS: Define all CSS variables
    ThemeCSS->>GlobalCSS: Export variables
    Dev->>GlobalCSS: Define component styles using variables
    Components->>GlobalCSS: Use CSS classes (no inline styles)
    GlobalCSS->>ThemeCSS: Reference CSS variables
    ThemeCSS->>Browser: Apply variables to DOM
    Browser->>Components: Render with centralized styles
    Note over Dev,Browser: Single source of truth<br/>Easy to customize
```

**Implementation Details**:

1. **🎨 CSS Centralization Strategy**
   - **Goal**: Centralize all CSS theming in as few files as possible for easy modification and extensibility
   - **File Structure**:
     - `src/styles/theme.css` - **ALL** theme variables (colors, spacing, typography, etc.)
     - `src/styles/global.css` - **ALL** global styles and component styles using theme variables
     - **No component-specific CSS files** - All styling goes through the centralized theme system
   - **Benefits**:
     - Single source of truth for all theming
     - Easy to customize colors, spacing, typography in one place
     - Future users can modify the entire site's appearance by editing just 2 files
     - Consistent theming across all components
   - **Implementation**:
     ```css
     /* src/styles/theme.css - ALL theme variables here */
     :root {
       /* Colors - Light mode */
       --color-bg: #ffffff;
       --color-text: #000000;
       /* ... all color variables ... */
       
       /* Spacing */
       --spacing-xs: 0.25rem;
       --spacing-sm: 0.5rem;
       /* ... all spacing variables ... */
       
       /* Typography */
       --font-family: "Arial MT", Arial, sans-serif;
       --font-size-base: 1rem;
       /* ... all typography variables ... */
     }
     
     [data-theme="dark"] {
       /* Colors - Dark mode */
       --color-bg: #1a1a1a;
       --color-text: #ffffff;
       /* ... all dark mode overrides ... */
     }
     ```
     ```css
     /* src/styles/global.css - ALL component styles here */
     @import './theme.css';
     
     /* All component styles use theme variables */
     .sidebar { background: var(--color-sidebar-bg); }
     .button { color: var(--color-text); }
     /* ... all component styles ... */
     ```
   - **Component Styling Rules**:
     - Components should **NOT** have `<style>` blocks with hardcoded values
     - Components should use CSS classes defined in `global.css`
     - All colors, spacing, typography must reference theme variables
     - If a component needs unique styling, add it to `global.css` using theme variables

2. **🎨 Create theme.css File**
   - **Context**: CSS custom properties (variables) enable dynamic theming. See: https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties
   - **Implementation**: Create `src/styles/theme.css`:
     ```css
     /* ========================================
        Theme Variables - Light Mode (Default)
        ======================================== */
     :root {
       /* Colors - Backgrounds */
       --color-bg: #ffffff;
       --color-bg-secondary: #f8f8f8;
       --color-sidebar-bg: rgba(255, 255, 255, 0.6);
       --color-header-bg: rgba(255, 255, 255, 0.5);
       --color-overlay: rgba(0, 0, 0, 0.2);
       
       /* Colors - Text */
       --color-text: #000000;
       --color-text-muted: #666666;
       --color-text-link: #0066cc;
       --color-text-link-hover: #0052a3;
       
       /* Colors - UI Elements */
       --color-border: #000000;
       --color-border-light: #e0e0e0;
       --color-hover: #f0f0f0;
       --color-active: #e0e0e0;
       --color-focus: #0066cc;
       
       /* Spacing - Use rem for scalability */
       --spacing-xs: 0.25rem;   /* 4px */
       --spacing-sm: 0.5rem;    /* 8px */
       --spacing-md: 1rem;      /* 16px */
       --spacing-lg: 1.5rem;    /* 24px */
       --spacing-xl: 2rem;      /* 32px */
       --spacing-2xl: 3rem;     /* 48px */
       
       /* Typography */
       --font-family: "Arial MT", Arial, sans-serif;
       --font-family-mono: "Courier New", Courier, monospace;
       --font-size-base: 1rem;      /* 16px */
       --font-size-sm: 0.875rem;    /* 14px */
       --font-size-lg: 1.125rem;    /* 18px */
       --font-size-xl: 1.25rem;     /* 20px */
       --font-size-2xl: 1.5rem;     /* 24px */
       --line-height-base: 1.5;
       --line-height-heading: 1.2;
       
       /* Layout */
       --sidebar-width: 280px;
       --header-height: 60px;
       --content-max-width: 900px;
       
       /* Transitions */
       --transition-fast: 150ms ease;
       --transition-base: 250ms ease;
       --transition-slow: 350ms ease;
       
       /* Z-index layers */
       --z-sidebar: 100;
       --z-header: 200;
       --z-modal: 300;
       --z-tooltip: 400;
     }
     
     /* ========================================
        Dark Mode Variables (Phase 4)
        These will override light mode when [data-theme="dark"]
        ======================================== */
     /* Placeholder for Phase 4 - DO NOT IMPLEMENT YET */
     ```
   - **CSS Variable Naming Convention**:
     - Semantic names: `--color-text` not `--color-black` (allows theming)
     - Category prefixes: `--color-*`, `--spacing-*`, `--font-*`
     - Size scales: `-xs`, `-sm`, `-md`, `-lg`, `-xl`, `-2xl` (consistent scale)
   - **LLM Implementation Notes**:
     - Use `rem` for spacing/font-size (scalable, accessible)
     - Group related variables with comments
     - Add more variables as needed, follow naming convention
     - Test variables in browser DevTools to verify inheritance

3. **🎨 Refactor global.css**
   - **Context**: Import order matters. Variables must be loaded before use. See: https://developer.mozilla.org/en-US/docs/Web/CSS/@import
   - **Implementation**: Update `src/styles/global.css`:
     ```css
     /* Import theme variables FIRST - must be at top of file */
     @import './theme.css';
     
     /* ========================================
        Global Styles
        ======================================== */
     
     /* Reset & Base Styles */
     * {
       box-sizing: border-box;
       margin: 0;
       padding: 0;
     }
     
     html {
       font-size: 16px;  /* Base font size for rem calculations */
     }
     
     body {
       background: var(--color-bg);
       color: var(--color-text);
       font-family: var(--font-family);
       font-size: var(--font-size-base);
       line-height: var(--line-height-base);
     }
     
     /* Typography */
     h1, h2, h3, h4, h5, h6 {
       line-height: var(--line-height-heading);
       margin-bottom: var(--spacing-md);
     }
     
     a {
       color: var(--color-text-link);
       text-decoration: none;
       transition: color var(--transition-fast);
     }
     
     a:hover {
       color: var(--color-text-link-hover);
     }
     
     /* ========================================
        Component Styles (alphabetical)
        ======================================== */
     
     /* Button */
     .button {
       color: var(--color-text);
       background: var(--color-bg);
       border: 1px solid var(--color-border);
       padding: var(--spacing-sm) var(--spacing-md);
       font-family: var(--font-family);
       font-size: var(--font-size-base);
       cursor: pointer;
       transition: background var(--transition-fast);
     }
     
     .button:hover {
       background: var(--color-hover);
     }
     
     .button:focus {
       outline: 2px solid var(--color-focus);
       outline-offset: 2px;
     }
     
     /* Sidebar */
     .sidebar {
       background: var(--color-sidebar-bg);
       border-right: 1px solid var(--color-border);
       width: var(--sidebar-width);
       padding: var(--spacing-lg);
       overflow-y: auto;
     }
     
     .sidebar-link {
       color: var(--color-text);
       display: block;
       padding: var(--spacing-sm);
       border-radius: 4px;
       transition: background var(--transition-fast);
     }
     
     .sidebar-link:hover {
       background: var(--color-hover);
     }
     
     .sidebar-link.active {
       background: var(--color-active);
       font-weight: 600;
     }
     
     /* Add more component styles here... */
     ```
   - **Refactoring Checklist**:
     - ✅ Remove ALL hardcoded color values (hex, rgb, rgba)
     - ✅ Replace with `var(--color-*)` references
     - ✅ Remove hardcoded spacing (px values)
     - ✅ Replace with `var(--spacing-*)` references
     - ✅ Remove hardcoded font-family, font-size
     - ✅ Replace with `var(--font-*)` references
     - ✅ Add transition properties using `var(--transition-*)`
     - ✅ Organize styles by component (alphabetical)
     - ✅ Add comments for major sections
   - **LLM Implementation Notes**:
     - Use browser DevTools to find hardcoded values (search for `#`, `px`, `rgba`)
     - Test each refactored component to verify no visual regressions
     - Group related styles with comments for better maintainability
     - Consider using CSS nesting (supported in modern browsers) for cleaner syntax

4. **🎨 Component Audit & Refactoring**
   - Audit all components for hardcoded styles:
     - **BaseLayout**: Remove any inline styles or `<style>` blocks
     - **Sidebar**: Replace hardcoded colors/spacing with CSS classes
     - **TopRightActions**: Use CSS classes from `global.css`
     - **SearchInput**: Use CSS classes from `global.css`
     - **SearchResults**: Use CSS classes from `global.css`
   - For each component:
     - Remove `<style>` blocks with hardcoded values
     - Add appropriate CSS classes defined in `global.css`
     - Ensure all styling references theme variables

5. **✅ Testing Checklist**
   - All components render correctly with centralized CSS
   - No visual regressions from refactoring
   - All colors use CSS variables
   - All spacing uses CSS variables
   - All typography uses CSS variables
   - No component-specific style blocks remain
   - Easy to modify colors by editing `theme.css`

6. **📚 Documentation**
   - Create `docs/CSS_ARCHITECTURE.md` with:
     - CSS centralization strategy
     - How to add new theme variables
     - How to add new component styles
     - Best practices for maintaining centralized CSS
     - Migration guide from component-specific styles

7. **📖 README.md Updates**
   - Update **"Project Structure"** section:
     - Add `src/styles/theme.css` with description: "ALL theme variables (colors, spacing, typography) - single source of truth"
     - Update `src/styles/global.css` description: "ALL component styles using theme variables - centralized CSS architecture"
   - Add note about CSS centralization in **"Customization"** section:
     ```markdown
     ### CSS Customization
     
     All CSS is centralized for easy modification:
     - Edit `src/styles/theme.css` to change colors, spacing, typography
     - Edit `src/styles/global.css` to modify component styles
     - No need to hunt through component files
     
     See [docs/CSS_ARCHITECTURE.md](./docs/CSS_ARCHITECTURE.md) for details.
     ```
   - Update **"Roadmap"** section:
     - Move Phase 2 from "Planned Features" to "Current Features"
     - Remove Phase 2 from roadmap list
   - Add link to `docs/CSS_ARCHITECTURE.md` in **"Documentation"** section

8. **📋 CLAUDE.md Updates**
   - Update **"Project Structure"** section:
     - Add `src/styles/theme.css` with description: "# ALL theme variables (colors, spacing, typography)"
     - Update `src/styles/global.css` description: "# ALL component styles using theme variables"
   - Update **"CSS"** section under **"Code Style & Conventions"**:
     - Add: "All theme variables defined in `src/styles/theme.css` (colors, spacing, typography)"
     - Add: "Use CSS variables via `var(--color-*)`, `var(--spacing-*)`, `var(--font-*)`"
   - Update **"Common Tasks"** → **"Modifying styles"**:
     - Change step 1 to: "Edit `src/styles/theme.css` for variables OR `src/styles/global.css` for component styles"
     - Add step: "Use CSS variables (var(--variable-name)) instead of hardcoded values"
   - Add new **"Project Docs"** entry:
     - Add: "docs/CSS_ARCHITECTURE.md - CSS centralization strategy and best practices"

**Files to Create/Modify** (when implementing):
- 🎨 `src/styles/theme.css` (new - ALL theme variables centralized here)
- 🎨 `src/styles/global.css` (refactor - ALL component styles using theme variables)
- 🎨 `src/layouts/BaseLayout.astro` (remove inline styles, use CSS classes)
- 🎨 `src/components/Sidebar.astro` (remove style blocks, use CSS classes)
- 🎨 `src/components/TopRightActions.astro` (remove style blocks, use CSS classes)
- 🎨 `src/components/SearchInput.astro` (remove style blocks, use CSS classes)
- 📚 `docs/CSS_ARCHITECTURE.md` (new)

**Best Practices**:
- **Single source of truth**: All theming in `theme.css`, all styles in `global.css`
- **No component-specific styles**: Components use CSS classes, not inline styles
- **Use semantic variable names**: `--color-text` not `--color-black`
- **Document variable purposes**: Add comments explaining what each variable is for
- **Test after refactoring**: Ensure no visual regressions
- **Future-proof**: Structure ready for component development (Phase 3), dark mode (Phase 4), and theming (Phase 6)

# Phase 3: Component Development with Astrobook

**Summary**: 📚 This phase integrates Astrobook, a minimal Storybook alternative designed specifically for Astro, to enable isolated component development and testing. After Phase 2's CSS centralization, components are now easier to test in isolation. Astrobook provides a component playground where you can develop, test, and document UI components independently of the full application context, making it easier to catch visual regressions, test different states, and ensure components work correctly across different themes and configurations.

**What You'll Build**: A component development environment using Astrobook that scans for `.stories` files and automatically generates a component library interface. You'll create story files for your key components (Sidebar, SearchInput, TopRightActions) with different states and variants, enabling rapid iteration and visual testing without needing to navigate through the full site.

**Sequence Diagram**:
```mermaid
sequenceDiagram
    participant Dev as 👨‍💻 Developer
    participant Astrobook as 📚 Astrobook
    participant Stories as 📝 .stories files
    participant Components as 🎨 Components
    participant CSS as 🎨 CSS Variables
    participant Browser as 🌐 Browser

    Dev->>Stories: Create component stories
    Astrobook->>Stories: Scan for .stories files
    Astrobook->>Components: Load component with props
    Components->>CSS: Use centralized CSS variables
    CSS->>Browser: Render component in isolation
    Browser-->>Dev: Display component playground
    Dev->>Astrobook: Test different states/variants
    Astrobook->>Components: Update props dynamically
    Components-->>Dev: Show updated component
    Note over Dev,Browser: Isolated development<br/>Visual testing<br/>Component documentation
```

**Implementation Details**:

1. **📦 Install Astrobook**
   - **Context**: Astrobook is an Astro integration that provides Storybook-like functionality. See: https://github.com/ocavue/astrobook and https://astrobook.pages.dev/
   - **Implementation**: Install Astrobook:
     ```bash
     yarn add -D astrobook
     ```
   - **LLM Implementation Notes**:
     - Astrobook is a dev dependency (not needed in production)
     - Compatible with Component Story Format v3 (familiar Storybook API)
     - Automatically scans for `.stories.{ts,tsx,js,jsx,mts,mjs}` files

2. **⚙️ Configure Astrobook Integration**
   - **Context**: Astrobook integrates with Astro via the integrations array. See: https://github.com/ocavue/astrobook#setup
   - **Implementation**: Update `astro.config.mjs`:
     ```javascript
     import { defineConfig } from 'astro/config';
     import astrobook from 'astrobook';
     
     export default defineConfig({
       integrations: [
         // Enable Astrobook only in development
         process.env.NODE_ENV === 'development'
           ? astrobook({
               subpath: '/playground',  // Access at http://localhost:4321/playground
               directory: 'src/components',  // Scan components directory
               css: ['./src/styles/global.css'],  // Include centralized CSS
               title: 'TechnoSite Component Playground',
             })
           : null,
       ],
       // ... rest of config
     });
     ```
   - **Key Configuration Options**:
     - `subpath`: URL path for Astrobook (default: root, but `/playground` keeps it separate)
     - `directory`: Directory to scan for stories (default: current working directory)
     - `css`: Array of CSS files to import (include `global.css` to use centralized styles)
     - `title`: Title for the Astrobook site
   - **LLM Implementation Notes**:
     - Use conditional integration to exclude from production builds
     - Include `global.css` so components render with proper styling
     - Consider adding `theme.css` if you want to test theme variables separately
     - Test that Astrobook works at the configured subpath

3. **📝 Create Component Stories**
   - **Context**: Stories use Component Story Format v3. Each story file exports a default config and named story exports. See: https://github.com/ocavue/astrobook#writing-stories
   - **Implementation**: Create `src/components/Sidebar.stories.ts`:
     ```typescript
     import Sidebar from './Sidebar.astro';
     import type { Chapter } from '../lib/directus';
     
     // Mock chapter data for stories
     const mockChapters: Chapter[] = [
       {
         id: 1,
         slug: 'introduction',
         title: 'Introduction',
         order: 1,
         content: '',
         date_created: '2024-01-01T00:00:00Z',
       },
       {
         id: 2,
         slug: 'getting-started',
         title: 'Getting Started',
         order: 2,
         content: '',
         date_created: '2024-01-02T00:00:00Z',
       },
       {
         id: 3,
         slug: 'advanced-topics',
         title: 'Advanced Topics',
         order: 3,
         content: '',
         date_created: '2024-01-03T00:00:00Z',
       },
     ];
     
     export default {
       component: Sidebar,
     };
     
     export const Default = {
       args: {
         chapters: mockChapters,
         currentSlug: undefined,
       },
     };
     
     export const WithCurrentChapter = {
       args: {
         chapters: mockChapters,
         currentSlug: 'getting-started',
       },
     };
     
     export const Empty = {
       args: {
         chapters: [],
         currentSlug: undefined,
       },
     };
     
     export const ManyChapters = {
       args: {
         chapters: Array.from({ length: 20 }, (_, i) => ({
           id: i + 1,
           slug: `chapter-${i + 1}`,
           title: `Chapter ${i + 1}`,
           order: i + 1,
           content: '',
           date_created: '2024-01-01T00:00:00Z',
         })),
         currentSlug: 'chapter-10',
       },
     };
     ```
   - **Create** `src/components/SearchInput.stories.ts`:
     ```typescript
     import SearchInput from './SearchInput.astro';
     
     export default {
       component: SearchInput,
     };
     
     export const Default = {
       args: {},
     };
     ```
   - **Create** `src/components/TopRightActions.stories.ts`:
     ```typescript
     import TopRightActions from './TopRightActions.astro';
     
     export default {
       component: TopRightActions,
     };
     
     export const Default = {
       args: {},
     };
     
     export const WithPdfUrl = {
       args: {},
       // Note: PDF URL comes from env vars, so this story will show button if env is set
     };
     ```
   - **Key Story Patterns**:
     - Default export: Component reference and metadata
     - Named exports: Individual story variants with `args` (component props)
     - Mock data: Create realistic test data for components that need it
     - Multiple variants: Test different states (empty, default, with data, edge cases)
   - **LLM Implementation Notes**:
     - Create stories for all major components
     - Test edge cases (empty states, long content, many items)
     - Use TypeScript for type safety on `args`
     - Mock Directus data structures to match real data
     - After Phase 4 (Dark Mode), add theme variants to stories

4. **🎨 Story Decorators (Optional)**
   - **Context**: Decorators wrap components with additional styling or context. See: https://github.com/ocavue/astrobook#decorators
   - **Implementation**: Create decorators for testing components in different contexts:
     ```typescript
     // src/components/decorators/ThemeDecorator.astro
     <div data-theme="dark" style="padding: 2rem; background: var(--color-bg);">
       <slot />
     </div>
     ```
     
     Use in stories:
     ```typescript
     export const DarkMode = {
       args: { /* ... */ },
       decorators: [
         { component: ThemeDecorator },
       ],
     };
     ```
   - **LLM Implementation Notes**:
     - Decorators are useful for testing theme variants (after Phase 4)
     - Can wrap components with layout containers for better visual testing
     - Decorators can be Astro or framework components (React, Vue, etc.)

5. **✅ Testing Checklist**
   - Astrobook loads at configured subpath (`/playground`)
   - All component stories render correctly
   - Components use centralized CSS from `global.css`
   - Mock data matches real Directus data structure
   - Different story variants show different states
   - Components are isolated (no dependencies on full page context)
   - Story navigation works in Astrobook UI

6. **📚 Documentation**
   - Create `docs/COMPONENT_DEVELOPMENT.md` with:
     - How to create new component stories
     - Story file structure and patterns
     - Mock data best practices
     - Testing component variants
     - Using decorators for theme/layout testing
     - Accessing Astrobook in development

7. **📖 README.md Updates**
   - Update **"Current Features"** section:
     - Add: "📚 Component development playground with Astrobook (isolated component testing)"
   - Update **"Project Structure"** section:
     - Add `src/components/*.stories.ts` with description: "Component story files for Astrobook"
   - Add new **"Component Development"** section after "Add Content":
     ```markdown
     ### Component Development
     
     The project uses Astrobook for isolated component development:
     - Access component playground at `http://localhost:4321/playground` (dev mode only)
     - Create `.stories.ts` files for components to test different states
     - Components automatically use centralized CSS from `global.css`
     - Test components in isolation without full page context
     
     See [docs/COMPONENT_DEVELOPMENT.md](./docs/COMPONENT_DEVELOPMENT.md) for details.
     ```
  - Update **"Key Commands"** table:
    - Add row: `yarn dev` | "Used internally by Docker container (includes Astrobook at /playground)"
   - Update **"Roadmap"** section:
     - Move Phase 3 from "Planned Features" to "Current Features"
     - Remove Phase 3 from roadmap list
   - Add link to `docs/COMPONENT_DEVELOPMENT.md` in **"Documentation"** section

8. **📋 CLAUDE.md Updates**
   - Update **"Tech Stack"** section:
     - Add bullet: "**Component Development**: Astrobook for isolated component testing and documentation"
   - Update **"Project Structure"** section:
     - Add `src/components/*.stories.ts` with description: "# Component story files for Astrobook playground"
   - Update **"Code Style & Conventions"** section:
     - Add new subsection **"Component Stories:"**
       ```
       - Create `.stories.ts` files for components that need isolated testing
       - Use Component Story Format v3 (compatible with Storybook)
       - Export default config with component reference
       - Export named story variants with `args` (component props)
       - Use mock data that matches Directus data structure
       - Test edge cases (empty states, long content, many items)
       ```
   - Add new entry to **"Common Tasks"** section:
     ```
     **Creating component stories:**
     1. Create `src/components/ComponentName.stories.ts`
     2. Import component and types
     3. Export default config: `{ component: ComponentName }`
     4. Export named story variants with `args` (component props)
     5. Use mock data matching Directus structure
     6. Access at http://localhost:4321/playground (dev mode only)
     7. See docs/COMPONENT_DEVELOPMENT.md for patterns
     ```
   - Update **"Project Docs"** section:
     - Add: "docs/COMPONENT_DEVELOPMENT.md - Component story development guide"

**Files to Create/Modify** (when implementing):
- 📦 `package.json` (add astrobook dev dependency)
- ⚙️ `astro.config.mjs` (add Astrobook integration)
- 📝 `src/components/Sidebar.stories.ts` (new)
- 📝 `src/components/SearchInput.stories.ts` (new)
- 📝 `src/components/TopRightActions.stories.ts` (new)
- 📚 `docs/COMPONENT_DEVELOPMENT.md` (new)

**Best Practices**:
- Enable Astrobook only in development (conditional integration)
- Include centralized CSS files in Astrobook config
- Create stories for all major components
- Test edge cases and different states
- Use TypeScript for type-safe story args
- Mock data should match real Directus structure
- After Phase 4 (Dark Mode), add theme variant stories
- Keep stories simple and focused on component behavior

**References**:
- [Astrobook GitHub](https://github.com/ocavue/astrobook)
- [Astrobook Demo](https://astrobook.pages.dev/)
- [Component Story Format v3](https://storybook.js.org/docs/api/csf)

# Phase 4: Generic UI with Light/Dark Mode

**Summary**: 🌙 This phase adds a complete dark mode system and ensures every UI component works perfectly in both light and dark modes. Users can choose between light mode, dark mode, or "auto" (which follows their system preference). The theme persists across page reloads and switches smoothly without any flash of the wrong theme. This builds on Phase 2's centralized CSS architecture and can be tested in Phase 3's Astrobook playground.

**What You'll Build**: A theme management system using CSS custom properties (variables) that allows the entire UI to switch between light and dark modes. A theme toggle button lets users cycle through light/dark/auto modes, and the system automatically detects and responds to system preference changes. All theming leverages the centralized CSS structure from Phase 2.

**Sequence Diagram**:
```mermaid
sequenceDiagram
    participant User as 👤 User
    participant Browser as 🌐 Browser
    participant Theme as 🎨 Theme System
    participant CSS as 🎨 CSS Variables
    participant Storage as 💾 localStorage

    User->>Browser: Load page
    Browser->>Storage: Read saved theme preference
    Storage-->>Browser: Return theme (light/dark/auto)
    Browser->>Theme: Get effective theme
    Theme->>Browser: Check system preference (if auto)
    Browser->>CSS: Apply theme via data-theme attribute
    CSS-->>User: Render page in correct theme
    User->>Theme: Click theme toggle
    Theme->>Storage: Save new preference
    Theme->>CSS: Update data-theme attribute
    CSS-->>User: Smoothly transition to new theme
    Note over Browser,Theme: System preference changes<br/>automatically update if theme is "auto"
```

**Implementation Details**:

1. **🎨 Theme Management System**
   - Create `src/lib/theme.ts`:
     ```typescript
     export type Theme = 'light' | 'dark' | 'auto';
     
     export function getSystemTheme(): 'light' | 'dark' {
       if (typeof window === 'undefined') return 'light';
       return window.matchMedia('(prefers-color-scheme: dark)').matches 
         ? 'dark' 
         : 'light';
     }
     
     export function getStoredTheme(): Theme {
       if (typeof window === 'undefined') return 'auto';
       return (localStorage.getItem('theme') as Theme) || 'auto';
     }
     
     export function getEffectiveTheme(): 'light' | 'dark' {
       const stored = getStoredTheme();
       if (stored === 'auto') {
         return getSystemTheme();
       }
       return stored;
     }
     
     export function applyTheme(theme: Theme): void {
       const effective = theme === 'auto' ? getSystemTheme() : theme;
       document.documentElement.setAttribute('data-theme', effective);
       document.documentElement.setAttribute('data-theme-preference', theme);
       localStorage.setItem('theme', theme);
     }
     
     // Initialize theme on page load (prevents flash)
     export function initTheme(): void {
       const theme = getStoredTheme();
       applyTheme(theme);
     }
     ```

2. **🎨 Add Dark Mode Variables to theme.css**
   - Update `src/styles/theme.css` (created in Phase 2):
     ```css
     /* Light mode variables already exist from Phase 2 */
     
     [data-theme="dark"] {
       /* Dark mode overrides */
       --color-bg: #1a1a1a;
       --color-text: #ffffff;
       --color-border: #ffffff;
       --color-sidebar-bg: rgba(26, 26, 26, 0.6);
       --color-header-bg: rgba(26, 26, 26, 0.5);
       --color-hover: #2a2a2a;
       --color-active: #3a3a3a;
       --color-overlay: rgba(255, 255, 255, 0.1);
       --color-muted: #999999;
     }
     
     /* Smooth transitions for theme changes */
     * {
       transition: background-color 0.3s ease, color 0.3s ease, border-color 0.3s ease;
     }
     ```
   - Note: `global.css` already uses these variables from Phase 2, so components automatically support dark mode

3. **🔄 Theme Toggle Component**
   - Create `src/components/ThemeToggle.astro`:
     ```astro
     ---
     import { initTheme, applyTheme, getStoredTheme, type Theme } from '../lib/theme';
     ---
     
     <button id="theme-toggle" aria-label="Toggle theme">
       <span id="theme-icon">🌓</span>
     </button>
     
     <script>
       import { applyTheme, getStoredTheme, getEffectiveTheme, type Theme } from '../lib/theme';
       
       const themes: Theme[] = ['light', 'dark', 'auto'];
       const themeToggle = document.getElementById('theme-toggle');
       const themeIcon = document.getElementById('theme-icon');
       
       function updateIcon(theme: Theme) {
         const icons = { light: '☀️', dark: '🌙', auto: '🌓' };
         if (themeIcon) themeIcon.textContent = icons[theme];
       }
       
       function cycleTheme() {
         const current = getStoredTheme();
         const currentIndex = themes.indexOf(current);
         const nextIndex = (currentIndex + 1) % themes.length;
         const nextTheme = themes[nextIndex];
         applyTheme(nextTheme);
         updateIcon(nextTheme);
       }
       
       if (themeToggle) {
         themeToggle.addEventListener('click', cycleTheme);
         updateIcon(getStoredTheme());
       }
       
       // Listen for system theme changes
       window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
         if (getStoredTheme() === 'auto') {
           applyTheme('auto');
         }
       });
     </script>
     ```

4. **🎨 Component Updates**
   - **Context**: Prevent FOUC (Flash of Unstyled Content) by applying theme before page renders. See: https://docs.astro.build/en/reference/directives-reference/#isinline
   - **Implementation**: Update `src/layouts/BaseLayout.astro`:
     ```astro
     ---
     // ... imports ...
     ---
     <!DOCTYPE html>
     <html lang="en">
       <head>
         <!-- CRITICAL: Inline blocking script to prevent theme flash -->
         <!-- Must be BEFORE any stylesheets to take effect immediately -->
         <script is:inline>
           // Immediately Invoked Function Expression (IIFE)
           // Runs synchronously before page renders
           (function() {
             // Get stored theme preference (or default to 'auto')
             const stored = localStorage.getItem('theme') || 'auto';
             
             // Determine effective theme
             let effective;
             if (stored === 'auto') {
               // Check system preference
               effective = window.matchMedia('(prefers-color-scheme: dark)').matches 
                 ? 'dark' 
                 : 'light';
             } else {
               effective = stored;
             }
             
             // Apply theme attributes BEFORE page renders
             document.documentElement.setAttribute('data-theme', effective);
             document.documentElement.setAttribute('data-theme-preference', stored);
           })();
         </script>
         
         <!-- NOW load stylesheets - theme is already applied -->
         <link rel="stylesheet" href="/styles/global.css">
         <!-- ... rest of head ... -->
       </head>
       <body>
         <!-- ... content ... -->
       </body>
     </html>
     ```
   - **Key Patterns**:
     - `is:inline` directive: Inlines script directly in HTML (not bundled)
     - No `type="module"`: Runs synchronously (blocks rendering until complete)
     - Place BEFORE stylesheets: Ensures theme applied before CSS loads
     - IIFE pattern: Avoids polluting global scope
     - Uses `data-theme` attribute: CSS targets this with `[data-theme="dark"]`
   - **Component Refactoring**:
     - Remove `<style>` blocks from all `.astro` components
     - Replace with CSS classes defined in `global.css`
     - Use `class:list` for conditional classes (Astro feature)
     - Example:
       ```astro
       <!-- Before (inline styles) -->
       <div style="background: #fff; padding: 1rem;">Content</div>
       
       <!-- After (CSS classes) -->
       <div class="card">Content</div>
       ```
   - **LLM Implementation Notes**:
     - Test with browser DevTools: disable JavaScript to verify graceful degradation
     - Add `noscript` fallback for users without JavaScript
     - Verify no FOUC by hard-refreshing page (Cmd+Shift+R / Ctrl+Shift+R)
     - Use Lighthouse to check for render-blocking resources

5. **🎨 Color System Refactoring**
   - Audit all hardcoded colors in components
   - Create comprehensive CSS variable system covering:
     - Background colors (body, sidebar, header, cards)
     - Text colors (primary, secondary, muted)
     - Border colors
     - Interactive states (hover, active, focus)
     - Overlay/backdrop colors
     - Search result colors

6. **🎨 Component-by-Component Updates**
   - **BaseLayout**: Header wrapper, main content area
   - **Sidebar**: Background, text, borders, hover states, current item highlight
   - **TopRightActions**: Button backgrounds, borders, hover states
   - **SearchInput**: Input background, border, text, placeholder
   - **SearchResults**: Popup background, item hover, borders

7. **✨ Transitions & Animations**
   - Add smooth color transitions (0.2s - 0.3s)
   - Ensure no jarring color changes
   - Test theme switching in real-time

8. **♿ Accessibility**
    - Ensure WCAG contrast ratios in both modes (AA minimum)
    - Test with screen readers
    - Verify focus indicators are visible in both themes
    - Use proper ARIA attributes

9. **✅ Testing Checklist**
    - All components render correctly in light mode
    - All components render correctly in dark mode
    - Theme switching works smoothly
    - System preference detection works
    - Theme persists across page reloads
    - No flash of wrong theme on initial load
    - All interactive elements have proper contrast

10. **📚 Documentation**
    - Update `docs/THEMING.md` with:
      - How dark mode works with centralized CSS
      - How to customize colors (edit `theme.css`)
      - Adding new theme variables
      - Testing dark mode
      - Accessibility considerations (WCAG contrast)
      - Performance considerations

11. **📖 README.md Updates**
   - Update **"Current Features"** section:
     - Add: "🌙 Dark mode with system preference detection and smooth transitions"
   - Update **"Project Structure"** section:
     - Add `src/lib/theme.ts` with description: "Theme management (light/dark/auto)"
   - Add new **"Theme Customization"** section after "Add Content":
     ```markdown
     ### Dark Mode & Theming
     
     The site supports light, dark, and auto (system preference) themes:
     - Theme toggle in UI
     - Smooth transitions between themes
     - WCAG AA contrast compliance
     - Customizable via CSS variables in `theme.css`
     
     See [docs/THEMING.md](./docs/THEMING.md) for customization guide.
     ```
   - Update **"Roadmap"** section:
     - Move Phase 4 from "Planned Features" to "Current Features"
     - Remove Phase 4 from roadmap list
   - Add link to `docs/THEMING.md` in **"Documentation"** section

12. **📋 CLAUDE.md Updates**
   - Update **"Tech Stack"** section:
     - Add bullet: "**Theming**: Light/dark/auto modes with CSS variables and localStorage persistence"
   - Update **"Project Structure"** section:
     - Add `src/lib/theme.ts` with description: "# Theme management (light/dark/auto detection & persistence)"
     - Add `src/components/ThemeToggle.astro` with description: "# Theme toggle button component"
   - Update **"Code Style & Conventions"** section:
     - Under **"CSS"**, add: "Support both light and dark modes via `[data-theme="dark"]` selector"
     - Add note: "Test all UI changes in both light and dark modes"
   - Add new entry to **"Common Tasks"** section:
     ```
     **Testing dark mode:**
     1. Use ThemeToggle component to cycle through light/dark/auto
     2. Verify all colors have proper contrast (WCAG AA)
     3. Check system preference detection works (auto mode)
     4. Ensure theme persists across page reloads
     5. Verify no FOUC (flash of unstyled content) on load
     ```
   - Update **"Project Docs"** section:
     - Add: "docs/THEMING.md - Dark mode implementation and customization"

**Files to Create/Modify** (when implementing):
- 📄 `src/lib/theme.ts` (new)
- 🎨 `src/styles/theme.css` (update - add dark mode variables to existing file from Phase 2)
- 🎨 `src/components/ThemeToggle.astro` (new)
- 🎨 `src/layouts/BaseLayout.astro` (add theme initialization script)
- 📚 `docs/THEMING.md` (new or update if exists)

**Best Practices**:
- Build on Phase 2's centralized CSS architecture
- Prevent flash of wrong theme with inline script
- Use CSS custom properties for theming (already set up in Phase 2)
- Support system preference with 'auto' mode
- Ensure WCAG AA contrast ratios in both modes
- Use smooth transitions for theme changes
- Store preference in localStorage
- Test with real content, not just placeholders
- Verify accessibility with automated tools
- Test theme variants in Astrobook (Phase 3) for visual regression testing

# Phase 5: Comprehensive i18n Support

**Summary**: 🌍 This phase adds full internationalization (i18n) support so your site can serve content in multiple languages. Users can switch between languages (English, Spanish, French, etc.), and both the UI text and content from Directus will be translated. The system detects the user's preferred language and stores their preference, while search engines get proper `hreflang` tags for SEO.

**What You'll Build**: A complete i18n system where UI strings (buttons, labels) are translated via JSON files, content from Directus uses its built-in translations feature, and URLs can be prefixed with locale codes (`/en/posts/...`, `/es/posts/...`). The language switcher lets users change languages seamlessly.

**Sequence Diagram**:
```mermaid
sequenceDiagram
    participant User as 👤 User
    participant Browser as 🌐 Browser
    participant Middleware as 🔀 Astro Middleware
    participant I18n as 🌍 i18n System
    participant Directus as 🗄️ Directus
    participant UI as 🎨 UI Components

    User->>Browser: Visit site
    Browser->>Middleware: Request page
    Middleware->>Middleware: Detect locale (URL/cookie/header)
    Middleware->>I18n: Load translations for locale
    I18n-->>Middleware: Return translation strings
    Middleware->>Directus: Fetch content with locale
    Directus-->>Middleware: Return translated content
    Middleware->>UI: Render page with translations
    UI-->>User: Display localized content
    User->>UI: Click language switcher
    UI->>Browser: Navigate to new locale URL
    Browser->>Middleware: Request with new locale
```

**Implementation Details**:

1. **⚙️ Astro i18n Routing Setup (Official Pattern)**
   - **Context**: Astro 3.5+ has built-in i18n routing. See: https://docs.astro.build/en/guides/internationalization/
   - **Implementation**: Configure `astro.config.mjs`:
     ```javascript
     import { defineConfig } from 'astro/config';
     
     export default defineConfig({
       i18n: {
         defaultLocale: 'en',
         locales: ['en', 'es', 'fr', 'de'],  // Add/remove as needed
         routing: {
           prefixDefaultLocale: false,  // URLs: /about (en), /es/about (es)
           redirectToDefaultLocale: false  // Keep / as homepage, not /en/
         },
         fallback: {
           es: 'en',  // If Spanish page missing, fallback to English
           fr: 'en',
           de: 'en'
         }
       },
       // ... rest of config
     });
     ```
   - **Create i18n Configuration**: `src/i18n/config.ts`:
     ```typescript
     // Must match astro.config.mjs locales
     export const supportedLocales = ['en', 'es', 'fr', 'de'] as const;
     export type SupportedLocale = typeof supportedLocales[number];
     export const defaultLocale: SupportedLocale = 'en';
     
     // Type guard for runtime locale validation
     export function isValidLocale(locale: string): locale is SupportedLocale {
       return supportedLocales.includes(locale as SupportedLocale);
     }
     
     // Extract locale from URL pathname
     export function getLocaleFromPath(pathname: string): SupportedLocale {
       const segments = pathname.split('/').filter(Boolean);
       const firstSegment = segments[0];
       
       // Check if first segment is a valid locale code
       if (firstSegment && isValidLocale(firstSegment)) {
         return firstSegment;
       }
       
       return defaultLocale;
     }
     
     // Generate localized path
     export function getLocalizedPath(path: string, locale: SupportedLocale): string {
       // Remove leading slash
       const cleanPath = path.startsWith('/') ? path.slice(1) : path;
       
       // Don't prefix default locale (unless prefixDefaultLocale: true in config)
       if (locale === defaultLocale) {
         return `/${cleanPath}`;
       }
       
       return `/${locale}/${cleanPath}`;
     }
     
     // Locale metadata for UI
     export const localeMetadata: Record<SupportedLocale, { name: string; flag: string }> = {
       en: { name: 'English', flag: '🇬🇧' },
       es: { name: 'Español', flag: '🇪🇸' },
       fr: { name: 'Français', flag: '🇫🇷' },
       de: { name: 'Deutsch', flag: '🇩🇪' }
     };
     ```
   - **Key Astro i18n Patterns**:
     - `prefixDefaultLocale: false` means English uses `/about`, Spanish uses `/es/about`
     - `redirectToDefaultLocale: false` keeps homepage at `/` instead of redirecting to `/en/`
     - `fallback` object defines which locale to use if a translation is missing
     - Astro automatically injects `Astro.currentLocale` in components
   - **LLM Implementation Notes**:
     - Keep `astro.config.mjs` and `src/i18n/config.ts` locales in sync
     - Use `Astro.currentLocale` instead of parsing URL manually (Astro provides it)
     - Test locale detection with different URL structures
     - Add more locales by updating both config files

2. **📁 Translation File Structure**
   - **Context**: JSON files for translations enable easy editing by non-developers. See: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON
   - **File Structure**:
     ```
     src/i18n/locales/
     ├── en/
     │   ├── common.json      # UI strings (buttons, labels, form fields)
     │   ├── navigation.json  # Navigation menu items
     │   └── meta.json        # SEO metadata (titles, descriptions)
     ├── es/
     │   ├── common.json
     │   ├── navigation.json
     │   └── meta.json
     ├── fr/
     │   └── ... (same structure)
     └── de/
         └── ... (same structure)
     ```
   - **Implementation**: Create `src/i18n/locales/en/common.json`:
     ```json
     {
       "search": "Search...",
       "searchPlaceholder": "Search posts...",
       "download": "Download PDF",
       "tableOfContents": "Table of Contents",
       "loading": "Loading...",
       "error": "An error occurred",
       "notFound": "Page not found",
       "backToHome": "Back to homepage",
       "previous": "Previous",
       "next": "Next",
       "readMore": "Read more",
       "close": "Close"
     }
     ```
   - **Create** `src/i18n/locales/en/navigation.json`:
     ```json
     {
       "home": "Home",
       "about": "About",
       "blog": "Blog",
       "contact": "Contact",
       "posts": "Posts"
     }
     ```
   - **Create** `src/i18n/locales/en/meta.json`:
     ```json
     {
       "siteName": "Your Site Name",
       "siteDescription": "Your site description for search engines",
       "siteKeywords": "keyword1, keyword2, keyword3",
       "ogTitle": "Your Site Name - Share Title",
       "ogDescription": "Description for social media previews"
     }
     ```
   - **Repeat for other locales** (e.g., `src/i18n/locales/es/common.json`):
     ```json
     {
       "search": "Buscar...",
       "searchPlaceholder": "Buscar capítulos...",
       "download": "Descargar PDF",
       "tableOfContents": "Tabla de Contenidos",
       "loading": "Cargando...",
       "error": "Ocurrió un error",
       "notFound": "Página no encontrada",
       "backToHome": "Volver al inicio",
       "previous": "Anterior",
       "next": "Siguiente",
       "readMore": "Leer más",
       "close": "Cerrar"
     }
     ```
   - **Key Translation Patterns**:
     - Use flat structure for easy lookups (avoid deep nesting)
     - Use semantic keys: `"search"` not `"btn_search_txt"`
     - Keep keys consistent across locales (same key = same meaning)
     - Use placeholders for dynamic values: `"welcome": "Welcome, {name}!"`
     - Separate concerns: common UI vs. navigation vs. SEO
   - **LLM Implementation Notes**:
     - Validate JSON syntax before committing (use JSON linter)
     - Keep all locale files in sync (same keys in all languages)
     - Use tools like Crowdin or Lokalise for translation management
     - Consider using TypeScript to generate types from JSON keys
     - Test missing translations to verify fallback behavior

3. **🔗 Directus i18n Integration (Official Pattern)**
   - **Context**: Directus has built-in translations system using junction tables. See: https://docs.directus.io/guides/content-translations.html
   - **Directus Setup** (Manual in CMS):
     1. Create `languages` collection with fields: `code` (string, e.g., "en", "es"), `name` (string, e.g., "English")
     2. Enable translations on your content collections (Settings → Data Model → [Collection] → Enable Translations)
     3. Directus auto-creates a `[collection]_translations` junction table
     4. Add translatable fields to the junction table (e.g., `title`, `content`, `slug`)
   - **Implementation**: Update `src/lib/directus.ts` with translation support:
     ```typescript
     import { createDirectus, rest, readItems } from '@directus/sdk';
     import type { SupportedLocale } from '../i18n/config';
     
     // Add translations interface to your schema
     export interface PostTranslation {
       id: number;
       posts_id: number;
       languages_code: string;  // e.g., "en", "es", "fr"
       title?: string;
       content?: string;
       slug?: string;
     }
     
     export interface Post {
       id: number;
       // ... base fields ...
       translations?: PostTranslation[];  // Relational field
     }
     
     // Generic helper for fetching translated content
     export async function getContentItemsWithTranslations<T = any>(
       collection: string,
       locale: SupportedLocale = 'en',
       options?: {
         sort?: string[];
         filter?: Record<string, any>;
         fields?: string[];
         limit?: number;
       }
     ): Promise<T[]> {
       try {
         // Fetch base items with translations relation
         const query = {
           ...options,
           fields: [
             ...(options?.fields || ['*']),
             'translations.*'  // Fetch all translation fields
           ],
         };
         
         const items = await directus.request(
           readItems(collection, query)
         );
         
         // If default locale, return as-is
         if (locale === 'en') {
           return items as T[];
         }
         
         // Merge translations for non-default locale
         return items.map((item: any) => {
           if (item.translations && Array.isArray(item.translations)) {
             const translation = item.translations.find(
               (t: any) => t.languages_code === locale
             );
             
             if (translation) {
               // Merge translation fields into base item
               // Translation fields override base fields
               return {
                 ...item,
                 ...translation,
                 id: item.id,  // Keep original ID
                 translations: undefined  // Remove translations array from output
               };
             }
           }
           
           // No translation found, return base item (fallback to default language)
           return item;
         }) as T[];
       } catch (error: any) {
         console.error(`Error fetching ${collection} with locale ${locale}:`, error?.message || error);
         return [];
       }
     }
     
     // Specific helper for posts (example)
     export async function getPosts(locale?: SupportedLocale): Promise<Post[]> {
       return getContentItemsWithTranslations<Post>(
         'posts',
         locale || 'en',
         {
           sort: ['order'],
           fields: ['*', 'header_image.id', 'header_image.filename_disk'],
           filter: { status: { _eq: 'published' } }
         }
       );
     }
     ```
   - **Key Directus Translation Patterns**:
     - Always fetch `translations.*` to get all translation fields
     - Directus returns translations as array: `[{ languages_code: 'es', title: '...', ... }]`
     - Merge translation fields into base item for easier usage in components
     - Fallback to base language if translation not found
     - Don't include `translations` array in final output (cleaner API)
   - **LLM Implementation Notes**:
     - Update `getStaticPaths()` to generate paths for each locale: `/en/posts/slug`, `/es/posts/slug`
     - Add locale parameter to all content fetching functions
     - Test with missing translations to verify fallback works
     - Consider caching translated content at build time (Astro automatically does this)
     - See Directus docs: https://docs.directus.io/guides/content-translations.html

4. **🔀 Locale Detection & Routing (Astro Middleware)**
   - **Context**: Astro middleware runs on every request (SSR) or at build time (SSG). See: https://docs.astro.build/en/guides/middleware/
   - **Implementation**: Create `src/middleware.ts`:
     ```typescript
     import { defineMiddleware } from 'astro:middleware';
     import { getLocaleFromPath, defaultLocale, isValidLocale, type SupportedLocale } from './i18n/config';
     
     // Extend Astro.locals type for TypeScript
     declare global {
       namespace App {
         interface Locals {
           locale: SupportedLocale;
         }
       }
     }
     
     export const onRequest = defineMiddleware((context, next) => {
       const { pathname } = context.url;
       
       // Astro 3.5+ provides currentLocale automatically, but we can also parse manually
       // Use Astro's built-in locale detection first, fallback to manual parsing
       const astroLocale = context.currentLocale;
       const manualLocale = getLocaleFromPath(pathname);
       
       // Prefer Astro's detection (more reliable), fallback to manual
       const locale = (astroLocale && isValidLocale(astroLocale)) 
         ? astroLocale as SupportedLocale
         : manualLocale;
       
       // Store locale in context.locals for use in components
       // Access via: const locale = Astro.locals.locale;
       context.locals.locale = locale;
       
       // Set locale cookie for client-side persistence (optional)
       context.cookies.set('locale', locale, {
         path: '/',
         maxAge: 60 * 60 * 24 * 365,  // 1 year
         sameSite: 'lax',
         secure: import.meta.env.PROD  // HTTPS only in production
       });
       
       return next();
     });
     ```
   - **Alternative Pattern** (if using Astro's built-in routing, simpler):
     ```typescript
     import { defineMiddleware } from 'astro:middleware';
     import { defaultLocale, type SupportedLocale } from './i18n/config';
     
     export const onRequest = defineMiddleware((context, next) => {
       // Astro automatically provides currentLocale
       const locale = (context.currentLocale || defaultLocale) as SupportedLocale;
       
       // Store in locals for easy access
       context.locals.locale = locale;
       
       return next();
     });
     ```
   - **Key Middleware Patterns**:
     - `context.currentLocale` is provided by Astro if i18n is configured (recommended approach)
     - `context.locals` persists data through the request lifecycle
     - `context.cookies` for client-side persistence (optional, useful for language preference)
     - Middleware runs before every page render (SSG: build time, SSR: request time)
   - **LLM Implementation Notes**:
     - Prefer using `Astro.currentLocale` over manual parsing (more reliable)
     - Access locale in components: `const locale = Astro.locals.locale;`
     - Test with different URL structures: `/`, `/es/`, `/posts/slug`, `/es/posts/slug`
     - Add TypeScript declaration for `Locals` interface (enables autocomplete)

5. **🎨 Component Updates with i18n**
   - **Context**: Dynamic imports for translations enable code splitting. See: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import
   - **Implementation**: Create `src/lib/i18n.ts` helper:
     ```typescript
     import type { SupportedLocale, defaultLocale } from '../i18n/config';
     
     // Cache for loaded translations (in-memory for build-time SSG)
     const translationCache = new Map<SupportedLocale, Record<string, any>>();
     
     /**
      * Load translation JSON for a given locale
      * Uses dynamic import for code splitting
      * Caches results to avoid re-parsing JSON
      */
     export async function loadTranslations(locale: SupportedLocale): Promise<Record<string, any>> {
       // Check cache first
       if (translationCache.has(locale)) {
         return translationCache.get(locale)!;
       }
       
       try {
         // Dynamic import: only loads needed locale
         // Vite bundles these as separate chunks
         const commonModule = await import(`../i18n/locales/${locale}/common.json`);
         const navModule = await import(`../i18n/locales/${locale}/navigation.json`);
         const metaModule = await import(`../i18n/locales/${locale}/meta.json`);
         
         // Merge all translation modules
         const translations = {
           common: commonModule.default || commonModule,
           navigation: navModule.default || navModule,
           meta: metaModule.default || metaModule
         };
         
         // Cache for subsequent calls
         translationCache.set(locale, translations);
         return translations;
       } catch (error: any) {
         console.error(`Failed to load translations for locale "${locale}":`, error?.message || error);
         
         // Fallback to default locale
         if (locale !== defaultLocale) {
           console.warn(`Falling back to default locale "${defaultLocale}"`);
           return loadTranslations(defaultLocale);
         }
         
         // If even default locale fails, return empty object
         return {};
       }
     }
     
     /**
      * Translate a key using dot notation
      * Examples:
      *   t('common.search') -> 'Search...'
      *   t('meta.siteName', 'Fallback Name') -> 'Your Site Name'
      */
     export function t(
       translations: Record<string, any>,
       key: string,
       fallback?: string
     ): string {
       const keys = key.split('.');
       let value: any = translations;
       
       // Traverse nested object using keys
       for (const k of keys) {
         value = value?.[k];
         if (value === undefined || value === null) {
           return fallback || key;  // Return fallback or key itself
         }
       }
       
       return typeof value === 'string' ? value : fallback || key;
     }
     
     /**
      * Helper for component use
      * Returns a bound `t` function with translations pre-loaded
      */
     export async function createTranslator(locale: SupportedLocale) {
       const translations = await loadTranslations(locale);
       return (key: string, fallback?: string) => t(translations, key, fallback);
     }
     ```
   - **Component Usage**: Update `src/layouts/BaseLayout.astro`:
     ```astro
     ---
     import { createTranslator } from '../lib/i18n';
     import { defaultLocale } from '../i18n/config';
     
     // Get locale from middleware (stored in context.locals)
     const locale = Astro.locals?.locale || defaultLocale;
     
     // Load translations for this locale
     const t = await createTranslator(locale);
     ---
     
     <html lang={locale}>
       <head>
         <title>{t('meta.siteName', 'Your Site Name')}</title>
         <meta name="description" content={t('meta.description', 'Your site description')} />
         <!-- ... -->
       </head>
       <body>
         <!-- Use t() function throughout component -->
         <h1>{t('common.welcome', 'Welcome')}</h1>
       </body>
     </html>
     ```
   - **Key i18n Patterns**:
     - Use caching to avoid re-parsing JSON on every page
     - Dynamic imports enable code splitting (smaller bundles)
     - Fallback chain: locale → default locale → key
     - Return key itself if translation missing (easier debugging)
     - Use dot notation for nested translations
   - **LLM Implementation Notes**:
     - Create translation JSON files for each locale (see step 2)
     - Test with missing translations to verify fallback works
     - Use TypeScript for type-safe translation keys (optional but recommended)
     - Consider using `astro-i18next` or `@astrojs/i18n` packages for advanced features

6. **🌐 Language Switcher Component**
   - Create `src/components/LanguageSwitcher.astro`:
     ```astro
     ---
     import { supportedLocales, type SupportedLocale } from '../i18n/config';
     const currentLocale = Astro.locals?.locale || 'en';
     const currentPath = Astro.url.pathname;
     ---
     
     <nav aria-label="Language selection">
       {supportedLocales.map((locale) => {
         const isActive = locale === currentLocale;
         const href = isActive ? currentPath : `/${locale}${currentPath}`;
         return (
           <a href={href} aria-current={isActive ? 'page' : undefined}>
             {locale.toUpperCase()}
           </a>
         );
       })}
     </nav>
     ```

7. **🔍 Meta Tags & SEO (Best Practices)**
   - Update BaseLayout with proper hreflang tags:
     ```astro
     {supportedLocales.map((locale) => {
       const localeUrl = locale === defaultLocale 
         ? canonicalUrl 
         : canonicalUrl.replace(`/${currentLocale}`, `/${locale}`);
       return (
         <link rel="alternate" hreflang={locale} href={localeUrl} />
       );
     })}
     <link rel="alternate" hreflang="x-default" href={canonicalUrl} />
     ```
   - Update structured data with `inLanguage` property

8. **📚 Documentation**
   - Create `docs/I18N.md` with:
     - Setup instructions for Astro i18n routing
     - Directus translations collection setup
     - How to add new languages
     - Translation workflow
     - SEO considerations
     - Performance best practices

9. **📖 README.md Updates**
   - Update **"Current Features"** section:
     - Add: "🌍 Full i18n support (multi-language sites with automatic locale detection)"
   - Update **"Project Structure"** section:
     - Add `src/i18n/` directory with description: "Translation files and i18n configuration"
     - Add `src/middleware.ts` with description: "Locale detection and routing"
   - Add new **"Internationalization"** section after "Add Content":
     ```markdown
     ### Multi-Language Support
     
     The site supports multiple languages out of the box:
     - Automatic locale detection from browser/URL
     - Language switcher in UI
     - Translated content from Directus
     - SEO-friendly hreflang tags
     
     See [docs/I18N.md](./docs/I18N.md) for setup and usage.
     ```
   - Update **"Key Commands"** table:
     - Add note about locale prefixes in URLs (e.g., `/es/posts/...`)
   - Update **"Roadmap"** section:
     - Move Phase 5 from "Planned Features" to "Current Features"
     - Remove Phase 5 from roadmap list
   - Add link to `docs/I18N.md` in **"Documentation"** section

10. **📋 CLAUDE.md Updates**
   - Update **"Tech Stack"** section:
     - Add bullet: "**i18n**: Astro built-in i18n routing with Directus translations support"
   - Update **"Project Structure"** section:
     - Add `src/i18n/` with description: "# Translation files (JSON) and i18n configuration"
     - Add `src/i18n/config.ts` with description: "# Locale configuration and helpers"
     - Add `src/i18n/locales/` with description: "# Translation JSON files per locale (en, es, fr, de)"
     - Add `src/middleware.ts` with description: "# Astro middleware for locale detection"
     - Add `src/lib/i18n.ts` with description: "# Translation loading and helper functions"
   - Update **"Code Style & Conventions"** section:
     - Add new subsection **"i18n Patterns:"**
       ```
       - Use `Astro.locals.locale` to access current locale in components
       - Load translations with `createTranslator(locale)` helper
       - Use `t('key.path', 'fallback')` for UI strings
       - Fetch Directus content with locale parameter for translations
       - Keep translation keys consistent across all locales
       ```
   - Update **astro.config.mjs** in **"Be Careful With"** section:
     - Add note: "i18n configuration must match src/i18n/config.ts locales"
   - Update **"Directus Integration"** section:
     - Under **"Fetching Data"**, add note about locale parameter:
       ```typescript
       // Fetch with translations
       import { getPosts } from '@/lib/directus';
       const posts = await getPosts(locale); // Pass locale for translations
       ```
   - Add new entry to **"Common Tasks"** section:
     ```
     **Adding a new language:**
     1. Add locale code to `astro.config.mjs` i18n.locales array
     2. Add locale to `src/i18n/config.ts` supportedLocales
     3. Create `src/i18n/locales/{locale}/` directory with common.json, navigation.json, meta.json
     4. Add locale metadata to localeMetadata object in config.ts
     5. In Directus, add language to `languages` collection
     6. Add translations to content collections
     7. Test with URL prefix (e.g., `/es/posts/slug`)
     ```
   - Update **"Project Docs"** section:
     - Add: "docs/I18N.md - Multi-language setup and translation workflow"

**Files to Create/Modify** (when implementing):
- ⚙️ `astro.config.mjs` (add i18n config)
- 📄 `src/i18n/config.ts` (new)
- 📁 `src/i18n/locales/{lang}/*.json` (new, multiple files)
- 🔀 `src/middleware.ts` (new, Astro middleware)
- 📄 `src/lib/i18n.ts` (new, translation helper)
- 📝 `src/lib/directus.ts` (update for translations using Directus SDK)
- 🎨 `src/layouts/BaseLayout.astro` (update to use i18n)
- 🎨 `src/components/Sidebar.astro` (update)
- 🎨 `src/components/SearchInput.astro` (update)
- 🎨 `src/components/TopRightActions.astro` (update)
- 🎨 `src/components/LanguageSwitcher.astro` (new)
- 📚 `docs/I18N.md` (new)

**Best Practices**:
- Use Astro's built-in i18n routing instead of third-party libraries
- Leverage Directus translations feature for content
- Use middleware for locale detection and cookie persistence
- Implement proper fallback chains (locale → default locale → key)
- Add hreflang tags for SEO
- Cache translations at build time
- Use TypeScript for type-safe locale handling

# Phase 6: Font Selection via Directus

**Summary**: 🔤 This phase enables site administrators to select and configure fonts directly from the Directus CMS interface, without touching code. They can choose from system fonts, Google Fonts, or upload custom fonts. The font selection is stored in Directus and dynamically loaded when the site renders, giving non-technical users full control over typography.

**What You'll Build**: A font configuration system where administrators can select font families, sources (system/Google/custom), weights, and display strategies through Directus. The system loads fonts efficiently using best practices (font-display: swap, preloading) and gracefully falls back if fonts fail to load.

**Sequence Diagram**:
```mermaid
sequenceDiagram
    participant Admin as 👨‍💼 Admin
    participant Directus as 🗄️ Directus CMS
    participant Astro as ⚡ Astro Build
    participant Fonts as 🔤 Font System
    participant Browser as 🌐 Browser
    participant User as 👤 User

    Admin->>Directus: Configure font in site_settings
    Directus->>Directus: Save font configuration
    Astro->>Directus: Fetch font config at build time
    Directus-->>Astro: Return font settings
    Astro->>Fonts: Generate font loading code
    Fonts->>Browser: Inject <link> or @font-face
    Browser->>Fonts: Load font (Google/custom)
    Fonts-->>Browser: Return font file
    Browser->>User: Render page with selected font
    Note over Admin,User: Font persists across<br/>all pages automatically
```

**Implementation Details**:

1. **🗄️ Directus Settings Collection**
   - **Context**: Directus singleton collections store single-instance data (settings). See: https://docs.directus.io/app/data-model/collections.html#singleton
   - **Directus Setup** (Manual in CMS):
     1. Create new collection: `site_settings`
     2. Set as **Singleton** (Settings → Data Model → site_settings → Singleton toggle)
     3. Add fields:
        - `font_family` (String, Interface: Input, Note: "CSS font-family name, e.g., 'Roboto'")
        - `font_source` (String, Interface: Dropdown)
          - Choices: `system`, `google`, `custom`
          - Default: `system`
        - `google_font_name` (String, Interface: Input)
          - Conditional display: Show if `font_source` = `google`
          - Note: "Google Font name, e.g., 'Roboto' or 'Open+Sans'"
        - `custom_font_url` (String, Interface: Input)
          - Conditional display: Show if `font_source` = `custom`
          - Note: "URL to .woff2 font file"
        - `font_weights` (JSON, Interface: List)
          - Default: `[400, 700]`
          - Note: "Font weights to load, e.g., [300, 400, 700, 900]"
        - `font_display` (String, Interface: Dropdown)
          - Choices: `swap`, `optional`, `block`, `fallback`, `auto`
          - Default: `swap`
          - Note: "See: https://developer.mozilla.org/en-US/docs/Web/CSS/@font-face/font-display"
   - **Schema Example** (TypeScript):
     ```typescript
     export interface SiteSettings {
       id: number;
       font_family?: string;
       font_source?: 'system' | 'google' | 'custom';
       google_font_name?: string;
       custom_font_url?: string;
       font_weights?: number[];
       font_display?: 'swap' | 'optional' | 'block' | 'fallback' | 'auto';
     }
     
     // Update DirectusSchema in directus.ts
     interface DirectusSchema {
       posts: Post[];
       site_settings: SiteSettings;  // Singleton
     }
     ```
   - **LLM Implementation Notes**:
     - Singleton collections return single object, not array: `readSingleton('site_settings')`
     - Set up conditional field display in Directus UI for better UX
     - Add validation: `google_font_name` required if `font_source` = `google`
     - Test with different font sources to verify all paths work

2. **🔤 Font Loading System**
   - **Context**: Use `readSingleton` for single-instance collections. Google Fonts API v2 format. See: https://developers.google.com/fonts/docs/css2
   - **Implementation**: Create `src/lib/fonts.ts`:
     ```typescript
     import { directus } from './directus';
     import { readSingleton } from '@directus/sdk';
     
     export interface FontConfig {
       family: string;
       source: 'system' | 'google' | 'custom';
       googleFontName?: string;
       customFontUrl?: string;
       weights?: number[];
       display?: 'swap' | 'optional' | 'block' | 'fallback' | 'auto';
     }
     
     /**
      * Fetch font configuration from Directus site_settings singleton
      * Returns null if no font configured (fallback to default)
      */
     export async function getFontConfig(): Promise<FontConfig | null> {
       try {
         const settings = await directus.request(
           readSingleton('site_settings', {
             fields: [
               'font_family',
               'font_source',
               'google_font_name',
               'custom_font_url',
               'font_weights',
               'font_display'
             ]
           })
         );
         
         // No font family configured, use default
         if (!settings?.font_family) {
           return null;
         }
         
         return {
           family: settings.font_family,
           source: settings.font_source || 'system',
           googleFontName: settings.google_font_name,
           customFontUrl: settings.custom_font_url,
           weights: settings.font_weights || [400, 700],
           display: settings.font_display || 'swap'
         };
       } catch (error: any) {
         console.error('Error fetching font config:', error?.message || error);
         return null;  // Graceful fallback
       }
     }
     
     /**
      * Generate Google Fonts API URL
      * Format: https://fonts.googleapis.com/css2?family=Roboto:wght@400;700&display=swap
      */
     export function generateGoogleFontLink(config: FontConfig): string | null {
       if (config.source !== 'google' || !config.googleFontName) {
         return null;
       }
       
       // Sort weights for consistent caching
       const weights = config.weights?.sort((a, b) => a - b) || [400];
       const weightsParam = weights.join(';');
       const display = config.display || 'swap';
       
       // Google Fonts API v2 format
       // Use encodeURIComponent for font names with spaces (e.g., "Open Sans")
       const fontName = encodeURIComponent(config.googleFontName);
       
       return `https://fonts.googleapis.com/css2?family=${fontName}:wght@${weightsParam}&display=${display}`;
     }
     
     /**
      * Generate @font-face CSS for custom fonts
      * Returns CSS string to inject in <style> tag
      */
     export function generateCustomFontCSS(config: FontConfig): string | null {
       if (config.source !== 'custom' || !config.customFontUrl) {
         return null;
       }
       
       const display = config.display || 'swap';
       const weights = config.weights || [400];
       
       // Generate @font-face for each weight
       // Note: This assumes you have separate font files for each weight
       // Or a single variable font file (more common with WOFF2)
       return `
         @font-face {
           font-family: "${config.family}";
           src: url("${config.customFontUrl}") format("woff2");
           font-weight: ${weights.join(' ')};
           font-style: normal;
           font-display: ${display};
         }
       `.trim();
     }
     
     /**
      * Get CSS font-family declaration with fallbacks
      */
     export function getFontFamilyCSS(config: FontConfig | null): string {
       if (!config) {
         return '"Arial MT", Arial, sans-serif';  // Default fallback
       }
       
       // Add generic fallback based on font type
       const fallback = config.source === 'google' 
         ? 'sans-serif'  // Most Google Fonts are sans-serif
         : 'sans-serif';
       
       return `"${config.family}", ${fallback}`;
     }
     ```
   - **Key Font Loading Patterns**:
     - Use `font-display: swap` for better perceived performance (show fallback font immediately)
     - Always provide fallback fonts in CSS
     - Sort weights for consistent caching (Google Fonts requirement)
     - Use `encodeURIComponent` for font names (handles spaces)
     - WOFF2 format only (best compression, modern browser support)
   - **LLM Implementation Notes**:
     - Test Google Fonts API URL format: https://fonts.googleapis.com/css2?family=Roboto:wght@400;700&display=swap
     - For custom fonts, ensure WOFF2 format (convert from TTF/OTF if needed)
     - Add preload hint for critical fonts: `<link rel="preload" href="..." as="font" type="font/woff2" crossorigin>`
     - Consider variable fonts for multiple weights in single file

3. **⚡ Dynamic Font Loading in BaseLayout**
   - **Context**: Fonts should be preloaded for critical text. See: https://web.dev/optimize-webfonts/
   - **Implementation**: Update `src/layouts/BaseLayout.astro`:
     ```astro
     ---
     import { 
       getFontConfig, 
       generateGoogleFontLink, 
       generateCustomFontCSS,
       getFontFamilyCSS 
     } from '../lib/fonts';
     
     // Fetch font config from Directus (cached at build time for SSG)
     const fontConfig = await getFontConfig();
     
     // Generate appropriate link/CSS based on font source
     const googleFontLink = fontConfig?.source === 'google' 
       ? generateGoogleFontLink(fontConfig) 
       : null;
     const customFontCSS = fontConfig?.source === 'custom'
       ? generateCustomFontCSS(fontConfig)
       : null;
     
     // Get font-family CSS declaration with fallbacks
     const fontFamilyCSS = getFontFamilyCSS(fontConfig);
     ---
     
     <html lang={locale}>
       <head>
         <meta charset="UTF-8" />
         
         <!-- Preconnect to Google Fonts for faster loading -->
         {googleFontLink && (
           <>
             <link rel="preconnect" href="https://fonts.googleapis.com" />
             <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
           </>
         )}
         
         <!-- Load Google Font stylesheet -->
         {googleFontLink && (
           <link rel="stylesheet" href={googleFontLink} />
         )}
         
         <!-- Inject custom font CSS -->
         {customFontCSS && (
           <style set:html={customFontCSS}></style>
         )}
         
         <!-- Override theme.css font-family variable -->
         <style>
           :root {
             --font-family: {fontFamilyCSS};
           }
         </style>
         
         <!-- Load main stylesheet AFTER font variables set -->
         <link rel="stylesheet" href="/styles/global.css" />
         
         <!-- ... rest of head -->
       </head>
       <body>
         <!-- ... content ... -->
       </body>
     </html>
     ```
   - **Advanced Pattern** (Preload critical fonts):
     ```astro
     {fontConfig?.source === 'custom' && fontConfig.customFontUrl && (
       <link 
         rel="preload" 
         href={fontConfig.customFontUrl} 
         as="font" 
         type="font/woff2" 
         crossorigin 
       />
     )}
     ```
   - **Key Font Loading Patterns**:
     - Preconnect to Google Fonts domains for DNS/TLS resolution
     - Use `crossorigin` attribute for font preloading (CORS requirement)
     - Override CSS variables inline (takes precedence over theme.css)
     - Use `set:html` for injecting @font-face CSS (Astro feature)
     - Load custom fonts with `font-display: swap` for better UX
   - **Performance Considerations**:
     - Google Fonts already optimized (auto-subsetting, compression)
     - Custom fonts should be WOFF2 only (best compression)
     - Limit number of weights (each adds ~20-50KB)
     - Consider font subsetting for non-Latin scripts
   - **LLM Implementation Notes**:
     - Test font loading with DevTools Network tab (verify caching)
     - Use Lighthouse to check font-display strategy
     - Verify fallback fonts render correctly if custom font fails
     - Consider using `font-face-observer` library for advanced loading control

4. **🎨 CSS Updates**
   - Update `global.css` to use CSS variable:
     ```css
     :root {
       --font-family: "Arial MT", Arial, sans-serif;
     }
     
     * {
       font-family: var(--font-family);
     }
     ```

5. **📦 Custom Font Loading (Optional)**
   - For custom fonts, inject @font-face in BaseLayout:
     ```astro
     {fontConfig?.source === 'custom' && fontConfig.customFontUrl && (
       <style>
         @font-face {
           font-family: "{fontConfig.family}";
           src: url("{fontConfig.customFontUrl}") format("woff2");
           font-display: {fontConfig.display || 'swap'};
         }
       </style>
     )}
     ```

6. **🛡️ Fallback System**
   - Always include fallback fonts in CSS
   - Handle font loading errors gracefully
   - Show content even if custom font fails to load
   - Use `font-display: swap` for better performance

7. **📚 Documentation**
   - Create `docs/FONTS.md` with:
     - How to add Google Fonts
     - How to add custom WOFF/WOFF2 fonts
     - Font configuration in Directus
     - Performance best practices (preload, font-display)
     - Best practices for font selection

8. **📖 README.md Updates**
   - Update **"Current Features"** section:
     - Add: "🔤 Font selection via Directus CMS (Google Fonts, custom fonts, or system fonts)"
   - Update **"Project Structure"** section:
     - Add `src/lib/fonts.ts` with description: "Font loading and configuration"
   - Add new **"Font Configuration"** section after "Theme Customization":
     ```markdown
     ### Font Selection
     
     Configure fonts directly from Directus CMS:
     - Choose from Google Fonts, custom fonts, or system fonts
     - Configure font weights and display strategy
     - Changes apply site-wide automatically
     
     See [docs/FONTS.md](./docs/FONTS.md) for detailed guide.
     ```
   - Update **"Customization"** section:
     - Add bullet: "**Fonts**: Configure via Directus CMS (see Font Configuration section)"
   - Update **"Roadmap"** section:
     - Move Phase 6 from "Planned Features" to "Current Features"
     - Remove Phase 6 from roadmap list (or mark as complete)
   - Add link to `docs/FONTS.md` in **"Documentation"** section

9. **📋 CLAUDE.md Updates**
   - Update **"Tech Stack"** section:
     - Add bullet: "**Fonts**: Dynamic font loading (Google Fonts, custom WOFF2, or system fonts via Directus)"
   - Update **"Project Structure"** section:
     - Add `src/lib/fonts.ts` with description: "# Font configuration fetching and loading helpers"
   - Update **"Directus Integration"** section:
     - Under **"Current Collections"**, add:
       - `site_settings` (singleton) - Site-wide settings including font configuration
     - Add new subsection **"Font Configuration:"**
       ```typescript
       import { getFontConfig } from '@/lib/fonts';
       
       // Fetch font settings from Directus
       const fontConfig = await getFontConfig();
       
       // Generate Google Fonts link or custom CSS
       // Applied automatically in BaseLayout
       ```
   - Add new entry to **"Common Tasks"** section:
     ```
     **Configuring fonts:**
     1. In Directus, navigate to site_settings (singleton)
     2. Set font_family (e.g., "Roboto")
     3. Choose font_source: "system", "google", or "custom"
     4. For Google Fonts: Set google_font_name (e.g., "Roboto" or "Open+Sans")
     5. For custom fonts: Set custom_font_url (WOFF2 file URL)
     6. Configure font_weights (array like [400, 700])
     7. Set font_display strategy (default: "swap")
     8. Rebuild site to apply changes
     ```
   - Update **"Performance Considerations"** section:
     - Under **"Asset Loading"**, add:
       - "Font loading optimized with font-display: swap and preconnect hints"
       - "Google Fonts loaded asynchronously with preconnect for DNS/TLS resolution"
       - "Custom fonts use WOFF2 format only (best compression)"
   - Update **"Project Docs"** section:
     - Add: "docs/FONTS.md - Font configuration and loading best practices"

**Files to Create/Modify** (when implementing):
- 📄 `src/lib/fonts.ts` (new)
- 📝 `src/lib/directus.ts` (add site_settings type if needed)
- 🎨 `src/layouts/BaseLayout.astro` (load fonts dynamically)
- 🎨 `src/styles/global.css` (use font variable)
- 📚 `docs/FONTS.md` (new)
- 🗄️ Directus schema: `site_settings` collection (manual setup)

**Best Practices**:
- Use `font-display: swap` for better perceived performance
- Preload critical fonts when possible
- Always provide fallback fonts
- Use WOFF2 format for custom fonts (better compression)
- Limit number of font weights loaded
- Consider variable fonts for flexibility

