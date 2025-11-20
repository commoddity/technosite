# Generic Template Conversion Plan

## Phase 1: Easily Add New Directus Content Types

**Summary**: 🎯 This phase transforms the hardcoded "chapters" system into a flexible, extensible content type system. Instead of modifying core routing code every time you want to add a new content type (like blog posts, products, or events), you'll simply register it in a configuration file. The system automatically handles routing, data fetching, and navigation for any content type you define.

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
     import { type Chapter } from './directus';
     
     export interface ContentTypeConfig<T = any> {
       name: string; // e.g., "chapters", "blog-posts", "products"
       collection: string; // Directus collection name
       routePrefix: string; // URL prefix, e.g., "/chapters", "/blog"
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
         name: "chapters",
         collection: "chapters",
         routePrefix: "/chapters",
         displayName: "Chapters",
         fields: {
           title: "title",
           slug: "slug",
           content: "content",
           order: "order",
           image: "header_image",
           dateCreated: "date_created"
         },
         schema: {} as Chapter // Type assertion for type safety
       }
       // Add more content types here
     ];
     
     // Helper to get content type config by name or collection
     export function getContentTypeConfig(nameOrCollection: string): ContentTypeConfig | undefined {
       return contentTypes.find(ct => ct.name === nameOrCollection || ct.collection === nameOrCollection);
     }
     ```

2. **🔧 Type-Safe Directus Helpers**
   - Update `src/lib/directus.ts` with generic helpers following Directus SDK best practices:
     ```typescript
     import { readItems, readItem } from '@directus/sdk';
     import type { Query } from '@directus/types';
     
     // Generic content fetching with proper TypeScript generics
     export async function getContentItems<T = any>(
       collection: string,
       options?: {
         sort?: Query['sort'];
         filter?: Query['filter'];
         fields?: Query['fields'];
         limit?: number;
       }
     ): Promise<T[]> {
       try {
         const items = await directus.request(
           readItems(collection, options || {})
         );
         return items as T[];
       } catch (error) {
         console.error(`Error fetching ${collection}:`, error);
         return [];
       }
     }
     
     export async function getContentBySlug<T = any>(
       collection: string,
       slugField: string,
       slug: string,
       options?: { fields?: Query['fields'] }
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
       } catch (error) {
         console.error(`Error fetching ${collection} with slug ${slug}:`, error);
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
       } catch (error) {
         console.error(`Error fetching ${collection} slugs:`, error);
         return [];
       }
     }
     ```

3. **🛣️ Dynamic Route Generation (Astro Best Practice)**
   - Create `src/pages/[content-type]/[slug].astro`:
     ```astro
     ---
     import BaseLayout from "../../layouts/BaseLayout.astro";
     import { getContentTypeConfig, getContentBySlug, getContentItems, getContentSlugs } from "../../lib/directus";
     import { getAssetUrl } from "../../lib/directus";
     
     // Generate static paths for all content types
     export async function getStaticPaths() {
       const paths = [];
       
       // Get all content type configs
       const { contentTypes } = await import("../../lib/content-types");
       
       for (const contentType of contentTypes) {
         const slugs = await getContentSlugs(contentType.collection, contentType.fields.slug);
         
         for (const slug of slugs) {
           paths.push({
             params: { 
               "content-type": contentType.name,
               slug 
             },
             props: { contentType }
           });
         }
       }
       
       return paths;
     }
     
     const { "content-type": contentTypeName, slug } = Astro.params;
     const { contentType } = Astro.props;
     
     if (!contentType) {
       return Astro.redirect("/");
     }
     
     const item = await getContentBySlug(
       contentType.collection,
       contentType.fields.slug,
       slug!,
       { fields: ['*', `${contentType.fields.image}.id`, `${contentType.fields.image}.filename_disk`] }
     );
     
     if (!item) {
       return Astro.redirect("/");
     }
     
     // Get all items for navigation
     const allItems = await getContentItems(contentType.collection, {
       sort: contentType.fields.order ? [contentType.fields.order] : undefined
     });
     // ... rest of component logic
     ---
     
     <BaseLayout
       title={item[contentType.fields.title]}
       currentSlug={slug}
       type="article"
       // ... other props
     >
       <!-- Render content -->
     </BaseLayout>
     ```

4. **🧭 Sidebar Navigation Updates**
   - Update `src/components/Sidebar.astro` to support multiple content types:
     ```astro
     ---
     import { type ContentTypeConfig } from "../lib/content-types";
     import { getContentItems } from "../lib/directus";
     
     interface Props {
       contentTypes?: ContentTypeConfig[];
       currentContentType?: string;
       currentSlug?: string;
     }
     
     const { contentTypes = [], currentContentType, currentSlug } = Astro.props;
     
     // Fetch items for each content type
     const contentItems = await Promise.all(
       contentTypes.map(async (ct) => ({
         config: ct,
         items: await getContentItems(ct.collection, {
           sort: ct.fields.order ? [ct.fields.order] : undefined
         })
       }))
     );
     ---
     
     <!-- Render navigation for each content type -->
     ```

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
     - Move "Chapter-based content system" to mention it's now part of a flexible content type system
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

**Files to Create/Modify** (when implementing):
- 📄 `src/lib/content-types.ts` (new)
- 📄 `src/pages/[content-type]/[slug].astro` (new, can coexist with `chapters/[slug].astro` during migration)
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

## Phase 2: Comprehensive i18n Support

**Summary**: 🌍 This phase adds full internationalization (i18n) support so your site can serve content in multiple languages. Users can switch between languages (English, Spanish, French, etc.), and both the UI text and content from Directus will be translated. The system detects the user's preferred language and stores their preference, while search engines get proper `hreflang` tags for SEO.

**What You'll Build**: A complete i18n system where UI strings (buttons, labels) are translated via JSON files, content from Directus uses its built-in translations feature, and URLs can be prefixed with locale codes (`/en/chapters/...`, `/es/chapters/...`). The language switcher lets users change languages seamlessly.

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
   - Configure `astro.config.mjs`:
     ```javascript
     import { defineConfig } from 'astro/config';
     
     export default defineConfig({
       i18n: {
         defaultLocale: 'en',
         locales: ['en', 'es', 'fr', 'de'], // Configurable
         routing: {
           prefixDefaultLocale: false, // Don't prefix default locale URLs
           redirectToDefaultLocale: true // Redirect / to /en if needed
         }
       },
       // ... rest of config
     });
     ```
   - Create `src/i18n/config.ts`:
     ```typescript
     export const supportedLocales = ['en', 'es', 'fr', 'de'] as const;
     export type SupportedLocale = typeof supportedLocales[number];
     export const defaultLocale: SupportedLocale = 'en';
     
     export function isValidLocale(locale: string): locale is SupportedLocale {
       return supportedLocales.includes(locale as SupportedLocale);
     }
     
     export function getLocaleFromPath(pathname: string): SupportedLocale {
       const segments = pathname.split('/').filter(Boolean);
       const firstSegment = segments[0];
       return isValidLocale(firstSegment) ? firstSegment : defaultLocale;
     }
     ```

2. **📁 Translation File Structure**
   - Create `src/i18n/locales/en/`:
     - `common.json` - UI strings (buttons, labels, etc.)
     - `navigation.json` - Navigation items
     - `meta.json` - Meta tag defaults
   - Repeat for each supported language
   - Use JSON structure for easy maintenance:
     ```json
     {
       "common": {
         "search": "Search...",
         "download": "Download PDF",
         "tableOfContents": "Table of Contents"
       },
       "meta": {
         "siteName": "Your Site Name",
         "description": "Your site description"
       }
     }
     ```

3. **🔗 Directus i18n Integration (Official Pattern)**
   - Use Directus translations feature properly:
     - Enable translations on collections in Directus
     - Use `languages` collection for locale management
   - Update `src/lib/directus.ts`:
     ```typescript
     import { readItems } from '@directus/sdk';
     import type { SupportedLocale } from '../i18n/config';
     
     export async function getChapters(locale?: SupportedLocale): Promise<Chapter[]> {
       try {
         const query: any = {
           sort: ['order'],
           fields: ['*', 'header_image.id', 'header_image.filename_disk'],
         };
         
         // If locale is provided and not default, fetch translations
         if (locale && locale !== 'en') {
           query.fields.push('translations.*');
           query.filter = {
             translations: {
               languages_code: {
                 _eq: locale
               }
             }
           };
         }
         
         const chapters = await directus.request(readItems('chapters', query));
         
         // Merge translations if available
         return chapters.map(chapter => {
           if (locale && locale !== 'en' && chapter.translations) {
             const translation = chapter.translations.find((t: any) => t.languages_code === locale);
             if (translation) {
               return {
                 ...chapter,
                 title: translation.title || chapter.title,
                 content: translation.content || chapter.content,
                 slug: translation.slug || chapter.slug
               };
             }
           }
           return chapter;
         });
       } catch (error) {
         console.error('Error fetching chapters:', error);
         return [];
       }
     }
     ```

4. **🔀 Locale Detection & Routing (Astro Middleware)**
   - Create `src/middleware.ts`:
     ```typescript
     import { defineMiddleware } from 'astro:middleware';
     import { getLocaleFromPath, defaultLocale, isValidLocale } from './i18n/config';
     
     export const onRequest = defineMiddleware((context, next) => {
       const { pathname } = context.url;
       const locale = getLocaleFromPath(pathname);
       
       // Store locale in context for use in pages
       context.locals.locale = locale;
       
       // Set locale cookie for persistence
       context.cookies.set('locale', locale, {
         path: '/',
         maxAge: 60 * 60 * 24 * 365, // 1 year
         sameSite: 'lax'
       });
       
       return next();
     });
     ```

5. **🎨 Component Updates with i18n**
   - Create `src/lib/i18n.ts` helper:
     ```typescript
     import type { SupportedLocale } from './i18n/config';
     
     let translations: Record<string, any> = {};
     
     export async function loadTranslations(locale: SupportedLocale) {
       try {
         const module = await import(`../i18n/locales/${locale}/common.json`);
         translations = module.default;
       } catch (error) {
         console.error(`Failed to load translations for ${locale}:`, error);
         // Fallback to default locale
         if (locale !== 'en') {
           const module = await import(`../i18n/locales/en/common.json`);
           translations = module.default;
         }
       }
     }
     
     export function t(key: string, fallback?: string): string {
       const keys = key.split('.');
       let value = translations;
       for (const k of keys) {
         value = value?.[k];
         if (!value) return fallback || key;
       }
       return value || fallback || key;
     }
     ```
   - Update BaseLayout to use translations:
     ```astro
     ---
     import { loadTranslations, t } from '../lib/i18n';
     const locale = Astro.locals?.locale || 'en';
     await loadTranslations(locale);
     ---
     <title>{t('meta.siteName', 'Your Site Name')}</title>
     ```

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
     - Add note about locale prefixes in URLs (e.g., `/es/chapters/...`)
   - Update **"Roadmap"** section:
     - Move Phase 2 from "Planned Features" to "Current Features"
     - Remove Phase 2 from roadmap list
   - Add link to `docs/I18N.md` in **"Documentation"** section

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

## Phase 3: Dark Mode Support

**Summary**: 🌙 This phase adds a complete dark mode system that respects user preferences and provides a smooth, accessible experience. Users can choose between light mode, dark mode, or "auto" (which follows their system preference). The theme persists across page reloads and switches smoothly without any flash of the wrong theme.

**What You'll Build**: A theme management system using CSS custom properties (variables) that allows the entire UI to switch between light and dark modes. A theme toggle button lets users cycle through light/dark/auto modes, and the system automatically detects and responds to system preference changes.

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

2. **🎨 CSS Variables System**
   - Create `src/styles/theme.css`:
     ```css
     :root {
       /* Light mode (default) */
       --color-bg: #ffffff;
       --color-text: #000000;
       --color-border: #000000;
       --color-sidebar-bg: rgba(255, 255, 255, 0.6);
       --color-header-bg: rgba(255, 255, 255, 0.5);
       --color-hover: #f0f0f0;
       --color-active: #e0e0e0;
       --color-overlay: rgba(0, 0, 0, 0.2);
       --color-muted: #666666;
     }
     
     [data-theme="dark"] {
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

3. **🎨 Update global.css**
   - Replace all hardcoded colors with CSS variables
   - Ensure all components use variables
   - Add `@import './theme.css';` at the top

4. **🔄 Theme Toggle Component**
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

5. **🎨 Component Updates**
   - Update BaseLayout to initialize theme immediately (prevent flash):
     ```astro
     <script is:inline define:vars={{ theme: 'auto' }}>
       // Prevent flash of wrong theme
       (function() {
         const stored = localStorage.getItem('theme') || 'auto';
         const effective = stored === 'auto' 
           ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
           : stored;
         document.documentElement.setAttribute('data-theme', effective);
         document.documentElement.setAttribute('data-theme-preference', stored);
       })();
     </script>
     ```
   - Update all components to use CSS variables

6. **⚙️ System Preference Detection**
   - Already handled in theme.ts
   - Listen to media query changes for 'auto' mode

7. **📚 Documentation**
   - Create `docs/THEMING.md` with:
     - How to customize colors
     - Adding new theme variables
     - Testing dark mode
     - Accessibility considerations (WCAG contrast)
     - Performance considerations

8. **📖 README.md Updates**
   - Update **"Current Features"** section:
     - Add: "🌙 Dark mode with system preference detection and smooth transitions"
   - Update **"Project Structure"** section:
     - Add `src/lib/theme.ts` with description: "Theme management (light/dark/auto)"
     - Add `src/styles/theme.css` with description: "CSS variables for theming"
   - Add new **"Theme Customization"** section after "Add Content":
     ```markdown
     ### Dark Mode & Theming
     
     The site supports light, dark, and auto (system preference) themes:
     - Theme toggle in UI
     - Smooth transitions between themes
     - WCAG AA contrast compliance
     - Customizable via CSS variables
     
     See [docs/THEMING.md](./docs/THEMING.md) for customization guide.
     ```
   - Update **"Roadmap"** section:
     - Move Phase 3 + 4 from "Planned Features" to "Current Features"
     - Remove Phase 3 + 4 from roadmap list
   - Add link to `docs/THEMING.md` in **"Documentation"** section

**Files to Create/Modify** (when implementing):
- 📄 `src/lib/theme.ts` (new)
- 🎨 `src/styles/theme.css` (new)
- 🎨 `src/styles/global.css` (update to use variables)
- 🎨 `src/components/ThemeToggle.astro` (new)
- 🎨 `src/layouts/BaseLayout.astro` (add theme initialization script)
- 🎨 `src/components/Sidebar.astro` (update colors)
- 🎨 `src/components/TopRightActions.astro` (update colors)
- 🎨 `src/components/SearchInput.astro` (update colors)
- 📚 `docs/THEMING.md` (new)

**Best Practices**:
- Prevent flash of wrong theme with inline script
- Use CSS custom properties for theming
- Support system preference with 'auto' mode
- Ensure WCAG AA contrast ratios in both modes
- Use smooth transitions for theme changes
- Store preference in localStorage

## Phase 4: Generic UI with Light/Dark Mode

**Summary**: 🎨 This phase ensures every UI component works perfectly in both light and dark modes. It's the completion of Phase 3, where we audit all components, replace any remaining hardcoded colors with CSS variables, and verify accessibility standards are met in both themes. This creates a cohesive, polished user experience regardless of the user's theme preference.

**What You'll Build**: A fully themable UI system where every color, border, background, and interactive state uses CSS variables. All components (sidebar, search, buttons, navigation) seamlessly adapt to theme changes with smooth transitions, and meet WCAG accessibility standards in both modes.

**Sequence Diagram**:
```mermaid
sequenceDiagram
    participant Dev as 👨‍💻 Developer
    participant Components as 🎨 UI Components
    participant CSS as 🎨 CSS Variables
    participant Theme as 🌙 Theme System
    participant User as 👤 User

    Dev->>Components: Audit all components
    Dev->>CSS: Replace hardcoded colors
    CSS->>Components: Apply CSS variables
    Components->>Theme: Use theme variables
    Theme->>User: Render in light/dark mode
    User->>Theme: Switch theme
    Theme->>CSS: Update CSS variables
    CSS->>Components: Smoothly transition colors
    Components-->>User: Display updated theme
    Note over Dev,User: Verify WCAG contrast<br/>in both modes
```

**Implementation Details**:

1. **🎨 Color System Refactoring**
   - Audit all hardcoded colors in components
   - Create comprehensive CSS variable system covering:
     - Background colors (body, sidebar, header, cards)
     - Text colors (primary, secondary, muted)
     - Border colors
     - Interactive states (hover, active, focus)
     - Overlay/backdrop colors
     - Search result colors

2. **🎨 Component-by-Component Updates**
   - **BaseLayout**: Header wrapper, main content area
   - **Sidebar**: Background, text, borders, hover states, current item highlight
   - **TopRightActions**: Button backgrounds, borders, hover states
   - **SearchInput**: Input background, border, text, placeholder
   - **SearchResults**: Popup background, item hover, borders

3. **✨ Transitions & Animations**
   - Add smooth color transitions (0.2s - 0.3s)
   - Ensure no jarring color changes
   - Test theme switching in real-time

4. **♿ Accessibility**
   - Ensure WCAG contrast ratios in both modes (AA minimum)
   - Test with screen readers
   - Verify focus indicators are visible in both themes
   - Use proper ARIA attributes

5. **✅ Testing Checklist**
   - All components render correctly in light mode
   - All components render correctly in dark mode
   - Theme switching works smoothly
   - System preference detection works
   - Theme persists across page reloads
   - No flash of wrong theme on initial load
   - All interactive elements have proper contrast

6. **📖 README.md Updates**
   - **No additional README updates needed** - Phase 4 completes Phase 3, so documentation updates are already covered in Phase 3's README.md Updates section
   - Verify that the "Theme Customization" section added in Phase 3 accurately reflects the complete theming system

**Files to Modify** (when implementing):
- 🎨 All component files (already listed in Phase 3)
- 🎨 `src/styles/global.css` (comprehensive variable usage)
- 🎨 `src/styles/theme.css` (expand variable system)

**Best Practices**:
- Use semantic color names (--color-text, not --color-black)
- Test with real content, not just placeholders
- Verify accessibility with automated tools
- Document color usage in design system

## Phase 5: Font Selection via Directus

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
   - Create `site_settings` singleton collection in Directus:
     - `font_family` (string) - Font family name
     - `font_source` (string, dropdown) - "system" | "google" | "custom"
     - `google_font_name` (string, conditional) - If source is "google"
     - `custom_font_url` (string, conditional) - If source is "custom"
     - `font_weights` (JSON) - Array of weights to load (e.g., [400, 700])
     - `font_display` (string) - "swap" | "optional" | "block" (default: "swap")

2. **🔤 Font Loading System**
   - Create `src/lib/fonts.ts`:
     ```typescript
     import { readSingleton } from '@directus/sdk';
     
     export interface FontConfig {
       family: string;
       source: 'system' | 'google' | 'custom';
       googleFontName?: string;
       customFontUrl?: string;
       weights?: number[];
       display?: 'swap' | 'optional' | 'block';
     }
     
     export async function getFontConfig(): Promise<FontConfig | null> {
       try {
         const settings = await directus.request(
           readSingleton('site_settings', {
             fields: ['font_family', 'font_source', 'google_font_name', 'custom_font_url', 'font_weights', 'font_display']
           })
         );
         
         if (!settings?.font_family) return null;
         
         return {
           family: settings.font_family,
           source: settings.font_source || 'system',
           googleFontName: settings.google_font_name,
           customFontUrl: settings.custom_font_url,
           weights: settings.font_weights || [400],
           display: settings.font_display || 'swap'
         };
       } catch (error) {
         console.error('Error fetching font config:', error);
         return null;
       }
     }
     
     export function generateFontLink(config: FontConfig): string | null {
       if (config.source === 'google' && config.googleFontName) {
         const weights = config.weights?.join(';') || '400';
         return `https://fonts.googleapis.com/css2?family=${encodeURIComponent(config.googleFontName)}:wght@${weights}&display=${config.display || 'swap'}`;
       }
       return null;
     }
     ```

3. **⚡ Dynamic Font Loading in BaseLayout**
   - Update `src/layouts/BaseLayout.astro`:
     ```astro
     ---
     import { getFontConfig, generateFontLink } from '../lib/fonts';
     
     const fontConfig = await getFontConfig();
     const fontLink = fontConfig ? generateFontLink(fontConfig) : null;
     const fontFamily = fontConfig?.family || 'Arial MT';
     ---
     
     <html lang={locale}>
       <head>
         {fontLink && <link rel="stylesheet" href={fontLink} />}
         <style>
           :root {
             --font-family: "{fontFamily}", Arial, sans-serif;
           }
         </style>
         <!-- ... rest of head -->
       </head>
       <!-- ... -->
     </html>
     ```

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
     - Move Phase 5 from "Planned Features" to "Current Features"
     - Remove Phase 5 from roadmap list (or mark as complete)
   - Add link to `docs/FONTS.md` in **"Documentation"** section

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

## Implementation Order

**Recommended Order (Minimizes Conflicts & Builds Efficiently):**

1. **Phase 1** (Content Types) - Foundation for extensibility
   - Creates generic content system
   - Updates `directus.ts` with generic helpers
   - Updates `Sidebar.astro` for multi-type support
   - **Do this first** to establish the foundation

2. **Phase 3 + 4** (Dark Mode + Generic UI) - Refactor UI to CSS variables
   - These should be done together as Phase 4 completes Phase 3
   - Refactors all components to use CSS variables
   - Updates `BaseLayout.astro`, `Sidebar.astro`, `SearchInput.astro`, `TopRightActions.astro`
   - Updates `global.css` with theme system
   - **Do this before i18n** to avoid refactoring components twice

3. **Phase 2** (i18n) - Add translations to refactored components
   - Updates same components as Phase 3/4, but for translations
   - Also updates `directus.ts` for translation support
   - **Do this after UI refactoring** so you only add i18n logic to components that already use CSS variables

4. **Phase 5** (Font Selection) - Independent enhancement
   - Updates `BaseLayout.astro` and `global.css` (already modified in earlier phases)
   - Updates `directus.ts` (already modified in Phases 1 & 2)
   - **Do this last** as it's independent and touches already-modified files

**Why This Order?**

- **Phase 1 first**: Establishes foundational infrastructure (generic content system)
- **Phase 3+4 before Phase 2**: Refactors UI components to CSS variables first, then adds i18n to already-refactored components (avoids doing component refactoring twice)
- **Phase 2 after UI**: Adding i18n to components that already use CSS variables is cleaner than refactoring components twice
- **Phase 5 last**: Independent feature that touches files already modified, so doing it last minimizes merge conflicts

**File Conflict Analysis:**

- **Phase 1 & 2 conflict**: Both modify `directus.ts` and `Sidebar.astro` → Do Phase 1 first
- **Phase 2 & 3 conflict**: Both modify `BaseLayout.astro`, `Sidebar.astro`, `SearchInput.astro`, `TopRightActions.astro` → Do Phase 3 first, then Phase 2
- **Phase 3 & 4**: Same work (Phase 4 completes Phase 3) → Do together
- **Phase 5**: Touches files modified in Phases 1, 2, 3 → Do last

**Alternative Orders (if priorities differ):**

- If i18n is critical: Phase 1 → Phase 2 → Phase 3+4 → Phase 5 (but expect more conflicts when refactoring UI)
- If dark mode is critical: Phase 1 → Phase 3+4 → Phase 2 → Phase 5 (recommended order)
- If font selection is needed early: Can be done anytime, but will conflict with earlier phases
