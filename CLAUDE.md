# TechnoSite - Claude AI Development Guide

This file provides Claude Code with project-specific context for effective pair programming on the TechnoSite template.

## Tech Stack

- **Framework**: Astro 5.16.0 (Static Site Generation)
- **CMS**: Directus (Latest, headless CMS with REST API)
- **Database**: PostgreSQL 18-alpine (for Directus)
- **Language**: TypeScript 5.9.3 (strict mode enabled)
- **Package Manager**: Yarn 4.11.0
- **Search**: Pagefind 1.4.0 (client-side search indexing)
- **SDK**: @directus/sdk 20.2.0 (TypeScript Directus client)
- **Component Development**: Astrobook for isolated component testing and documentation
- **Containerization**: Docker & Docker Compose

## Project Structure

```
technosite/
├── directus/                # Content management (CMS schema & configuration)
│   ├── schemas/             # Content type definitions
│   │   ├── content-types.ts # TypeScript schema definitions (edit to add content types)
│   │   ├── content-types.json # Generated JSON schema (committed to git)
│   │   └── generator.cjs    # Schema generator (TypeScript → JSON)
│   ├── client/              # Directus SDK client singleton
│   │   └── index.ts         # Centralized client with dynamic schema typing
│   ├── helpers/             # Runtime content type helpers
│   │   └── content-types.ts # Helper functions for accessing content type configs
│   ├── setup/               # Automatic Directus setup
│   │   └── entrypoint.sh    # Dynamic collection/field/permission setup from JSON
│   └── README.md            # User guide for adding content types
├── src/
│   ├── README.md            # Astro framework guide, CSS architecture, and public assets
│   ├── pages/               # Astro pages (routes) - auto-routing based on file structure
│   │   └── posts/           # Post content type routes
│   ├── components/          # Reusable UI components (.astro files)
│   │   └── *.stories.ts     # Component story files for Astrobook playground
│   ├── layouts/             # Page layouts (BaseLayout.astro is primary)
│   ├── lib/                 # Core utilities
│   │   └── directus.ts      # Data fetching helpers (uses centralized client)
│   └── styles/              # Global SCSS (centralized SCSS architecture)
│       ├── theme.scss       # SCSS variables (colors, spacing, typography, layout)
│       └── global.scss      # Component styles using SCSS variables
├── public/                  # Static assets (fonts, icons, images)
├── scripts/                 # Build & setup scripts (Node.js)
├── deploy/                  # Docker deployment configs (dev & prod)
├── docs/                    # Documentation
│   └── COMPONENT_DEVELOPMENT.md  # Component story development guide
├── PLAN.md                  # Detailed implementation plans for all features
```

## Key Commands

**Development:**
- `yarn start` - Start all services (Postgres + Directus + Astro) via Docker
- `yarn stop` - Stop all services
- `yarn dev` - Start only Astro dev server (if services already running)
- `yarn setup` - Initialize Directus schema (run after first `yarn start`)
- `yarn schemas:generate` - Generate JSON schema from TypeScript content type definitions

**Build:**
- `yarn build` - Build static site (downloads assets, builds Astro, indexes search, generates sitemap)
- `yarn build:dev` - Same as build (alias)
- `yarn clean` - Remove build artifacts (dist, .astro)

**Deployment (Docker):**
- `yarn dev:up` - Start development Docker environment
- `yarn dev:logs` - View Docker logs
- `yarn dev:env` - Generate development .env file
- `yarn prod:up` - Start production Docker environment
- `yarn prod:env` - Generate production .env file

**Utilities:**
- `yarn download-assets` - Download Directus assets to public/directus-assets/
- `yarn index-search` - Index site for Pagefind search
- `yarn generate-sitemap` - Generate sitemap.xml

## Code Style & Conventions

**TypeScript:**
- Use strict mode (enabled in tsconfig.json)
- Use ES modules (import/export)
- Use path alias: `@/*` maps to `src/*`
- Define interfaces for all Directus collections
- Use `type` for unions, `interface` for object shapes

**Astro Patterns:**
- Use `.astro` files for components (not JSX)
- Use `---` frontmatter for server-side TypeScript
- Use `getStaticPaths()` for dynamic routes in SSG mode
- Access params via `Astro.params`, props via `Astro.props`
- Use `set:html` for rendering HTML content from Directus
- Use `class:list` for conditional CSS classes

**Component Stories:**
- Create `.stories.ts` files for components that need isolated testing
- Use Component Story Format v3 (compatible with Storybook)
- Export default config with component reference: `{ component: MyComponent }`
- Export named story variants with `args` (component props): `export const Default = { args: { /* props */ } }`
- Use mock data that matches Directus data structure exactly
- Test edge cases (empty states, long content, many items)
- Access stories at http://localhost:4321/playground (dev mode only)
- See [src/README.md (Component Development section)](./src/README.md#component-development-with-astrobook-phase-3) for detailed patterns and examples

**Directus SDK (v17+):**
- Use composable functions: `readItems()`, `readItem()`, `readSingleton()`
- Always call with `.request()` method pattern
- Use `fields` array for projection: `['*', 'relation.id', 'relation.filename_disk']`
- Use `filter` object for queries: `{ status: { _eq: 'published' } }`
- Use `sort` array for ordering: `['order', '-date_created']`
- Handle 403/FORBIDDEN errors gracefully (collection might not exist)

**CSS:**
- NO component-specific `<style>` blocks with hardcoded values
- ALL styles go in `src/styles/global.scss`
- Use CSS classes defined in global.scss
- Use semantic class names (`.sidebar`, `.button`, not `.blue-box`)

**Naming Conventions:**
- Files: kebab-case (`post-list.astro`)
- Components: PascalCase exports if needed
- Functions: camelCase
- Constants: UPPER_SNAKE_CASE
- CSS classes: kebab-case

## Directus Integration

**Content Type Registry:**
- All content types defined in `directus/schemas/content-types.ts` (TypeScript)
- Run `yarn schemas:generate` to generate `directus/schemas/content-types.json`
- Setup script (`directus/setup/entrypoint.sh`) automatically creates collections from JSON
- Centralized client in `directus/client/index.ts` with dynamic schema typing

**Current Collections:**
- `posts` - Main content type with fields: title, slug, content, order, header_image, status

**Fetching Data:**
```typescript
// Import from centralized client
import { directus, readItems, readItem, isDirectusError } from '../../directus/client';

// Or use helper functions from src/lib/directus.ts
import { getPosts, getPostBySlug } from '@/lib/directus';

// Fetch all posts
const posts = await getPosts();

// Fetch single post
const post = await getPostBySlug(slug);
```

**Asset URLs:**
- Use `getAssetUrl(fileId)` to generate correct asset paths
- Dev: Returns full Directus URL for live preview
- Build: Returns local path to downloaded assets

**Error Handling:**
- All Directus helpers return empty arrays/null on error (no throwing)
- 403/FORBIDDEN errors are expected on fresh installs (return empty data)
- Use `isDirectusError` type guard from SDK for proper error detection
- Log errors but don't crash builds

## Development Workflow

**Initial Setup:**
1. `yarn install` - Install dependencies
2. `yarn env:init` - Generate .env file
3. `yarn start` - Start Docker services
4. `yarn setup` - Setup Directus schema (in new terminal)
5. Access Directus at http://localhost:8055 (admin@example.com / admin123)
6. Add content in Directus
7. Astro dev server auto-reloads at http://localhost:4321

**Making Changes:**
1. Confirm PBI/Task association before starting (see Policy section)
2. Make changes in appropriate files
3. Test locally with `yarn dev`
4. Build with `yarn build` to test static generation
5. Commit with format: `<task_id> <description>`

**Adding Features:**
- Reference PLAN.md for implementation details
- Follow phase sequence: Phase 1 → 2 → 3 → 4 → 5
- Each phase has complete code examples and best practices
- Create docs/ files as specified in each phase

## Project Policy (CRITICAL)

**This project follows strict task-driven development:**

1. **NO changes without an approved task** - All code changes require an authorized task associated with an agreed-upon PBI
2. **Task files are in `docs/delivery/<PBI-ID>/`** - Check PLAN.md for feature details, but actual tasks live in delivery docs
3. **Status synchronization required** - Task status in index (tasks.md) MUST match individual task file
4. **One task active at a time** - Only one task should be InProgress unless User approves multiple
5. **Commit format**: `<task_id> <description>` (e.g., "1-7 Add pino logging...")
6. **Testing required** - No task moves to Done without passing tests defined in its Test Plan section
7. **DRY principle** - Define information once, reference elsewhere (except titles in lists)
8. **Constants for magic numbers** - Values used >1 time MUST be named constants
9. **Scope adherence** - No gold plating; propose improvements as new tasks

**When User requests a change:**
1. Confirm if there's an existing PBI/Task for it
2. If not, discuss task creation/association first
3. Only proceed after task is agreed and documented

**Task Status Workflow:**
- Proposed → Agreed → InProgress → Review → Done
- Log ALL status transitions in task's Status History section
- Update both task file AND tasks.md index simultaneously

## Repository Etiquette

**Branches:**
- Main branch: `main`
- Feature branches: `feature/<PBI-ID>-<task-id>-description`
- Create branch when task moves to InProgress

**Commits:**
- Format: `<task_id> <description>`
- Example: `1-7 Add pino logging to API endpoints`
- Descriptive messages explaining what changed and why

**Pull Requests:**
- Title: `[<task_id>] <description>`
- Link to task file in PR body
- Run all tests before submitting
- Request review before merging

**Merging:**
- Use `git acp "<task_id> <description>"` when task is Done
- This stages all, commits, and pushes
- Review next tasks for relevance after completion

## Do Not Section

**NEVER:**
- Edit files in `tmp/` directory (Directus PostgreSQL data)
- Edit files in `node_modules/` or `.yarn/` directories
- Modify `yarn.lock` manually (let Yarn manage it)
- Edit Docker database files directly
- Skip task documentation or status updates
- Make changes outside explicit task scope
- Create files outside defined PBI/task/source structures without approval
- Commit without running tests defined in task's Test Plan
- Use component-specific style blocks (all CSS goes in global.scss)

**Be Careful With:**
- `.env` files - Generated by scripts, don't edit manually
- `docker-compose.yml` - Critical infrastructure config
- `astro.config.mjs` - Build configuration
- `package.json` scripts - Used by automation

## Environment & Services

**Local Development Ports:**
- Astro dev server: http://localhost:4321
- Directus CMS: http://localhost:8055
- PostgreSQL: localhost:5432

**Environment Variables:**
- `PUBLIC_DIRECTUS_URL` - Directus API endpoint (default: http://localhost:8055)
- `PUBLIC_SITE_URL` - Production site URL (for sitemap/SEO)
- See `.env` file for full list (generated by `yarn env:init`)

**Docker Services:**
- `postgres` - PostgreSQL database for Directus
- `directus` - Directus CMS backend
- `astro` - Astro dev server (local development)

## Implementation Phases (Reference PLAN.md)

**Phase 1: Dynamic Content Types** - Transform hardcoded posts into flexible content type system
**Phase 2: CSS Centralization** - Centralize ALL styles in theme.scss + global.scss
**Phase 3: Component Development** - Astrobook component playground with stories
**Phase 4: Dark Mode** - Light/dark/auto theme system with smooth transitions
**Phase 5: Auto-Generate Pages** - Automatic Astro page and helper generation for content types
**Phase 6: i18n Support** - Multi-language sites with Directus translations
**Phase 7: Font Selection** - Configure fonts via Directus CMS

**For implementation details, code examples, and best practices:**
- Read PLAN.md thoroughly before implementing any phase
- Each phase has sequence diagrams, complete code examples, and LLM implementation notes
- Follow phases in order (dependencies exist)
- Update README.md after completing each phase

## Testing Strategy

**Unit Tests:** (future)
- Location: `test/unit/`
- Focus: Isolated functions/utilities
- Mock Directus SDK calls

**Integration Tests:** (future)
- Location: `test/integration/`
- Focus: Astro pages with real Directus data
- Use test database

**Build Tests:** (current)
- Run `yarn build` to verify static generation works
- Check for TypeScript errors
- Verify no Directus connection errors
- Test with empty collections (graceful degradation)

**Manual Testing:**
- Test in both dev and build modes
- Verify Directus content appears correctly
- Check search functionality works
- Test with missing/empty collections

## Performance Considerations

**Build Time:**
- Astro generates static HTML at build time
- All Directus data is fetched during build (SSG)
- No runtime API calls in production

**Optimization:**
- Use `fields` projection in Directus queries (minimize data transfer)
- Use `Promise.all()` for parallel fetching
- Images downloaded at build time (no runtime fetching)
- Pagefind indexes after build (client-side search)

**Asset Loading:**
- Images in public/ served as static files
- Directus assets downloaded to public/directus-assets/
- Use WebP/AVIF for images when possible

## Helpful Resources

**Official Docs:**
- Astro: https://docs.astro.build
- Directus: https://docs.directus.io
- Directus SDK: https://docs.directus.io/guides/sdk/
- Pagefind: https://pagefind.app

**Project Docs:**
- README.md - Project overview, quick start, architecture
- CLAUDE.md - This file - development guide for Claude AI
- src/README.md - Astro framework guide, CSS architecture, component development with Astrobook
- PLAN.md - Detailed implementation plans for all features
- deploy/README.md - Docker deployment guide
- public/README.md - Asset replacement guide
## Common Tasks

**Adding a new page:**
1. Create `src/pages/your-page.astro`
2. Use BaseLayout for consistent structure
3. Fetch data in frontmatter if needed
4. Test with `yarn dev`

**Adding a new Directus collection:**
1. Edit `directus/schemas/content-types.ts` to add new content type definition
2. Run `yarn schemas:generate` (generates JSON schema AND creates page templates)
3. Restart services: `yarn dev:clean && yarn start`
4. Collections are automatically created by setup script from JSON
5. Pages are automatically generated at `src/pages/[content-type]/[slug].astro`
6. Helper functions automatically added to `src/lib/directus.ts`
7. See [directus/README.md](./directus/README.md) for detailed guide

**Example:**
```typescript
// In directus/schemas/content-types.ts, add a new content type:
resources: {
  config: { /* ... */ },
  directusSchema: { /* ... */ }
}

// Then:
yarn schemas:generate    # Generates JSON AND pages
yarn dev:clean && yarn start

// Result:
// ✅ Directus collection created
// ✅ Page template created at src/pages/resources/[slug].astro
// ✅ Helper functions created (getResources, getResourceBySlug, etc.)
```

**Creating component stories:**
1. Create `src/components/ComponentName.stories.ts`
2. Import component and types needed for props
3. Create mock data matching Directus interfaces (if component needs data)
4. Export default config: `{ component: ComponentName }`
5. Export named story variants with `args` (component props):
   - `Default`: basic props
   - `WithState`: component with specific state
   - `Empty`: no data edge case
   - `ManyItems`: performance test variant
6. Test in Astrobook at http://localhost:4321/playground (dev mode only)
7. See [src/README.md (Component Development section)](./src/README.md#component-development-with-astrobook-phase-3) for detailed patterns

**Modifying styles:**
1. Edit `src/styles/theme.scss` for CSS variables (colors, spacing, typography)
2. Edit `src/styles/global.scss` for component styles
3. Use CSS variables: `var(--color-text)`, `var(--spacing-md)`, `var(--font-family)`
4. Use semantic class names (`.sidebar`, `.button`, not `.blue-box`)
5. **DO NOT** add style blocks to components - all CSS goes in global.scss
6. Test in both dev and build modes
7. See [src/README.md](./src/README.md) for complete CSS architecture guide

**Debugging build errors:**
1. Check TypeScript errors first: `yarn build`
2. Verify Directus connection and data
3. Check for missing environment variables
4. Test with empty collections (should not fail)
5. Review error logs for specifics

## Notes

- This is a **static site generator** - all pages are pre-rendered at build time
- Directus is used for **content management during development**, not runtime API calls
- Production sites are **pure HTML/CSS/JS** with no backend dependencies
- Search is **client-side** via Pagefind (no server required)
- **Docker is for local development only** - production deploys static files to CDN/host

