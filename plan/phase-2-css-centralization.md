# Phase 2: CSS Centralization

**Summary**: 🎨 This phase establishes a foundational CSS architecture by centralizing all styling into as few files as possible. Instead of scattered styles across components, everything lives in two files: `theme.scss` for variables and `global.scss` for component styles. This creates a single source of truth, makes customization trivial, and sets up the perfect foundation for dark mode, theming, and future UI enhancements.

**What You'll Build**: A centralized CSS system where all theme variables (colors, spacing, typography) live in `src/styles/theme.scss`, and all component styles use those variables from `src/styles/global.scss`. No component-specific style blocks, no hardcoded values—just clean, maintainable, extensible CSS that future users can modify by editing just two files.

**Sequence Diagram**:
```mermaid
sequenceDiagram
    participant Dev as 👨‍💻 Developer
    participant Components as 🎨 Components
    participant GlobalCSS as 📄 global.scss
    participant ThemeCSS as 📄 theme.scss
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
     - `src/styles/theme.scss` - **ALL** theme variables (colors, spacing, typography, etc.)
     - `src/styles/global.scss` - **ALL** global styles and component styles using theme variables
     - **No component-specific CSS files** - All styling goes through the centralized theme system
   - **Benefits**:
     - Single source of truth for all theming
     - Easy to customize colors, spacing, typography in one place
     - Future users can modify the entire site's appearance by editing just 2 files
     - Consistent theming across all components
   - **Implementation**:
     ```css
     /* src/styles/theme.scss - ALL theme variables here */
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
     /* src/styles/global.scss - ALL component styles here */
     @import './theme.scss';
     
     /* All component styles use theme variables */
     .sidebar { background: var(--color-sidebar-bg); }
     .button { color: var(--color-text); }
     /* ... all component styles ... */
     ```
   - **Component Styling Rules**:
     - Components should **NOT** have `<style>` blocks with hardcoded values
     - Components should use CSS classes defined in `global.scss`
     - All colors, spacing, typography must reference theme variables
     - If a component needs unique styling, add it to `global.scss` using theme variables

2. **🎨 Create theme.scss File**
   - **Context**: CSS custom properties (variables) enable dynamic theming. See: https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties
   - **Implementation**: Create `src/styles/theme.scss`:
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

3. **🎨 Refactor global.scss**
   - **Context**: Import order matters. Variables must be loaded before use. See: https://developer.mozilla.org/en-US/docs/Web/CSS/@import
   - **Implementation**: Update `src/styles/global.scss`:
     ```scss
     /* Import theme variables FIRST - must be at top of file */
     @import './theme.scss';
     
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
     - **TopRightActions**: Use CSS classes from `global.scss`
     - **SearchInput**: Use CSS classes from `global.scss`
     - **SearchResults**: Use CSS classes from `global.scss`
   - For each component:
     - Remove `<style>` blocks with hardcoded values
     - Add appropriate CSS classes defined in `global.scss`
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
     - Add `src/styles/theme.scss` with description: "ALL theme variables (colors, spacing, typography) - single source of truth"
     - Update `src/styles/global.scss` description: "ALL component styles using theme variables - centralized CSS architecture"
   - Add note about CSS centralization in **"Customization"** section:
     ```markdown
     ### CSS Customization
     
     All CSS is centralized for easy modification:
     - Edit `src/styles/theme.scss` to change colors, spacing, typography
     - Edit `src/styles/global.scss` to modify component styles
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

9. **📋 Cursor Rules Updates** (`.cursor/rules/*.mdc`)
   - **styling.mdc**: 
     - Update CSS rules section to mention `theme.css` for variables
     - Add: "Edit `src/styles/theme.css` for theme variables (colors, spacing, typography)"
     - Add: "Edit `src/styles/global.css` for component styles using theme variables"
     - Add: "Use CSS variables via `var(--color-*)`, `var(--spacing-*)`, `var(--font-*)` instead of hardcoded values"
   - **code-style.mdc**:
     - Add note in Common Patterns: "When modifying styles, use CSS variables from theme.css"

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

