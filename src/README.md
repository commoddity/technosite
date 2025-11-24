# Astro Frontend

Frontend code for TechnoSite: pages, layouts, components, and styles.

## Directory Structure

```
src/
├── pages/            # Routes (file-based routing)
│   ├── index.astro   # Homepage (/)
│   └── posts/
│       └── [slug].astro  # Individual posts (/posts/:slug)
├── layouts/         # HTML document wrappers
│   └── Layout.astro # Provides <html>, <head>, <body> structure
├── components/      # Reusable UI components
│   ├── Hero/
│   ├── BlogCard/
│   ├── Author/
│   └── ... (other components)
├── lib/             # Data fetching helpers
│   └── directus.ts  # Directus API integration
└── styles/          # Centralized CSS
    ├── theme.scss   # CSS variables (colors, spacing, typography)
    └── global.scss  # Component styles using theme variables
```

## Architecture

```
pages/index.astro
  └─> Layout (HTML wrapper)
       ├─> SEO (meta tags)
       ├─> Menu (navigation)
       ├─> Components (Hero, BlogCard, Tiles, etc.)
       └─> Footer
```

**Data flow:** Directus → `lib/directus.ts` → `pages/*.astro` → `Layout` → `components/*`

## Quick Reference

- **Add a page**: Create `src/pages/your-page.astro`
- **Add a component**: Create `src/components/YourComponent/YourComponent.astro`
- **Create story**: Add `ComponentName.stories.ts` (test at `/playground`)
- **Modify styles**: Edit `src/styles/theme.scss` (variables) or `src/styles/global.scss` (component styles)
- **Fetch data**: Use helpers from `src/lib/directus.ts`

## Key Files

- **`pages/index.astro`** - Homepage entry point, fetches data, uses Layout directly
- **`layouts/Layout.astro`** - HTML document wrapper (use in all pages)
- **`lib/directus.ts`** - Data fetching functions (`getPosts()`, `getPostBySlug()`, etc.)
- **`styles/theme.scss`** - CSS variables (edit to customize colors/spacing)
- **`styles/global.scss`** - Component styles (add new component styles here)

## CSS Architecture

All styles centralized in two files:
- **`theme.scss`** - CSS variables (`--color-text`, `--spacing-md`, etc.)
- **`global.scss`** - Component styles using variables

**Rules:**
- No component `<style>` blocks - add styles to `global.scss`
- Use CSS variables, not hardcoded values
- Use semantic class names

## Component Stories (Astrobook)

Access playground: `http://localhost:4321/playground` (dev mode only)

Create `ComponentName.stories.ts` files:

```typescript
import Component from './Component.astro';

export default { component: Component };

export const Default = {
  args: { /* props */ }
};
```

Astrobook scans `src/` recursively for `.stories.*` files.

## Data Fetching

```astro
---
import { getPosts, getPostBySlug } from '@/lib/directus';

const posts = await getPosts();
const post = await getPostBySlug('slug');
---
```

Available functions: `getPosts()`, `getPostBySlug()`, `getResources()`, `getResourceBySlug()`, `getAssetUrl()`

## Type Definitions

- **Directus types**: `src/lib/directus.ts` (`Post`, `Resource`)
- **Component props**: `src/components/*/componentName.ts`
- **Layout props**: `src/layouts/layout.ts` (`LayoutProps`)

## Path Aliases

- `@components/*` → `src/components/*`
- `@layouts/*` → `src/layouts/*`
- `@/*` → `src/*`
