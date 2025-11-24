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
         
         <!-- Override theme.scss font-family variable -->
         <style>
           :root {
             --font-family: {fontFamilyCSS};
           }
         </style>
         
         <!-- Load main stylesheet AFTER font variables set -->
         <link rel="stylesheet" href="/styles/global.scss" />
         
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
     - Override CSS variables inline (takes precedence over theme.scss)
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
   - Update `global.scss` to use CSS variable:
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

10. **📋 Cursor Rules Updates** (`.cursor/rules/*.mdc`)
   - **directus.mdc**:
     - Under "Adding a new Directus collection", add note: "For singletons like `site_settings`, use `readSingleton()` instead of `readItems()`"
     - Add to Fetching Data section:
       ```typescript
       // Fetch singleton (site settings)
       import { getSiteSettings } from '@/lib/directus';
       const settings = await getSiteSettings();
       ```
   - **styling.mdc**:
     - Add note: "Fonts are configured via Directus `site_settings` singleton and loaded dynamically"
     - Add: "Use CSS variables for font-family (defined in theme.scss or loaded via fonts.ts)"
   - **project.mdc**:
     - Update Tech Stack: Add "**Fonts**: Dynamic font loading (Google Fonts, custom WOFF2, or system fonts)"
     - Update Project Structure: Add `src/lib/fonts.ts`
     - Add to Common Patterns:
       ```
       **Configuring fonts:**
       1. In Directus, navigate to site_settings (singleton)
       2. Set font_family, font_source, and related settings
       3. Rebuild site to apply changes
       ```

**Files to Create/Modify** (when implementing):
- 📄 `src/lib/fonts.ts` (new)
- 📝 `src/lib/directus.ts` (add site_settings type if needed)
- 🎨 `src/layouts/BaseLayout.astro` (load fonts dynamically)
- 🎨 `src/styles/global.scss` (use font variable)
- 📚 `docs/FONTS.md` (new)
- 🗄️ Directus schema: `site_settings` collection (manual setup)

**Best Practices**:
- Use `font-display: swap` for better perceived performance
- Preload critical fonts when possible
- Always provide fallback fonts
- Use WOFF2 format for custom fonts (better compression)
- Limit number of font weights loaded
- Consider variable fonts for flexibility

