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
               css: ['./src/styles/global.scss'],  // Include centralized CSS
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
     import type { Post } from '../lib/directus';
     
     // Mock post data for stories
     const mockPosts: Post[] = [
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
         posts: mockPosts,
         currentSlug: undefined,
       },
     };
     
     export const WithCurrentPost = {
       args: {
         posts: mockPosts,
         currentSlug: 'getting-started',
       },
     };
     
     export const Empty = {
       args: {
         posts: [],
         currentSlug: undefined,
       },
     };
     
     export const ManyPosts = {
       args: {
         posts: Array.from({ length: 20 }, (_, i) => ({
           id: i + 1,
           slug: `post-${i + 1}`,
           title: `Post ${i + 1}`,
           order: i + 1,
           content: '',
           date_created: '2024-01-01T00:00:00Z',
         })),
         currentSlug: 'post-10',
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
   - Components use centralized CSS from `global.scss`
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

9. **📋 Cursor Rules Updates** (`.cursor/rules/*.mdc`)
   - **code-style.mdc**:
     - Add new subsection **"Component Stories:"** under Astro Patterns:
       ```
       - Create `.stories.ts` files for components that need isolated testing
       - Use Component Story Format v3 (compatible with Storybook)
       - Export default config with component reference
       - Export named story variants with `args` (component props)
       - Use mock data that matches Directus data structure
       - Access at http://localhost:4321/playground (dev mode only)
       ```
     - Add to Common Patterns:
       ```
       **Creating component stories:**
       1. Create `src/components/ComponentName.stories.ts`
       2. Import component and types
       3. Export default config: `{ component: ComponentName }`
       4. Export named story variants with `args` (component props)
       5. Use mock data matching Directus structure
       6. Access at http://localhost:4321/playground (dev mode only)
       ```
   - **project.mdc**:
     - Update Tech Stack section: Add "**Component Development**: Astrobook for isolated component testing"
     - Update Project Structure: Add `src/components/*.stories.ts` with description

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
