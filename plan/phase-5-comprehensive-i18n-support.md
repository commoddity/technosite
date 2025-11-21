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

11. **📋 Cursor Rules Updates** (`.cursor/rules/*.mdc`)
   - **code-style.mdc**:
     - Add new subsection **"i18n Patterns:"** under Astro Patterns:
       ```
       - Use `Astro.locals.locale` to access current locale in components
       - Load translations with `createTranslator(locale)` helper
       - Use `t('key.path', 'fallback')` for UI strings
       - Fetch Directus content with locale parameter for translations
       - Keep translation keys consistent across all locales
       ```
     - Add to Common Patterns:
       ```
       **Adding a new language:**
       1. Add locale code to `astro.config.mjs` i18n.locales array
       2. Add locale to `src/i18n/config.ts` supportedLocales
       3. Create `src/i18n/locales/{locale}/` directory with translation JSON files
       4. Add locale metadata to localeMetadata object in config.ts
       5. In Directus, add language to `languages` collection
       6. Add translations to content collections
       7. Test with URL prefix (e.g., `/es/posts/slug`)
       ```
   - **directus.mdc**:
     - Update Fetching Data section to include locale parameter:
       ```typescript
       // Fetch with translations
       import { getPosts } from '@/lib/directus';
       const posts = await getPosts(locale); // Pass locale for translations
       ```
     - Add note: "When fetching content, pass locale parameter for translations support"
   - **project.mdc**:
     - Update Tech Stack: Add "**i18n**: Astro built-in i18n routing with Directus translations support"
     - Update Project Structure: Add `src/i18n/`, `src/i18n/config.ts`, `src/i18n/locales/`, `src/middleware.ts`, `src/lib/i18n.ts`
     - Update Be Careful With: Add note about `astro.config.mjs` i18n configuration matching `src/i18n/config.ts`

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

