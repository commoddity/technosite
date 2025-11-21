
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

13. **📋 Cursor Rules Updates** (`.cursor/rules/*.mdc`)
   - **styling.mdc**:
     - Add note: "Support both light and dark modes via `[data-theme="dark"]` selector"
     - Add: "Test all UI changes in both light and dark modes"
     - Add: "Use CSS variables for theme colors (defined in theme.css from Phase 2)"
   - **code-style.mdc**:
     - Add to Common Patterns:
       ```
       **Testing dark mode:**
       1. Use ThemeToggle component to cycle through light/dark/auto
       2. Verify all colors have proper contrast (WCAG AA)
       3. Check system preference detection works (auto mode)
       4. Ensure theme persists across page reloads
       5. Verify no FOUC (flash of unstyled content) on load
       ```
   - **project.mdc**:
     - Update Tech Stack: Add "**Theming**: Light/dark/auto modes with CSS variables"
     - Update Project Structure: Add `src/lib/theme.ts` and `src/components/ThemeToggle.astro`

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

