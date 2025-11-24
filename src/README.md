# Astro Frontend - Styling & Components

This directory contains all the frontend code for your TechnoSite, including components, layouts, pages, and centralized CSS styling.

## Directory Structure

```
src/
├── components/        # Reusable UI components (.astro files)
├── layouts/          # Page layout templates
├── pages/            # Site routes (automatically creates /page URLs)
├── lib/              # Data fetching helpers and utilities
└── styles/           # Global SCSS (theme.scss + global.scss)
```

## Quick Reference

- **Add a new page**: Create `src/pages/your-page.astro`
- **Add a component**: Create `src/components/YourComponent.astro`
- **Create component story**: Create `src/components/ComponentName.stories.ts` and test at `/playground`
- **Modify styles**: Edit `src/styles/theme.scss` or `src/styles/global.scss`
- **Fetch content**: Use helpers from `src/lib/directus.ts`

---

## CSS Architecture (Phase 2)

### Single Source of Truth

All CSS is centralized into **two files**:

1. **`src/styles/theme.scss`** - Theme variables (colors, spacing, typography, layout)
2. **`src/styles/global.scss`** - Component styles using theme variables

### Why Centralize?

✅ **Easy customization** - Change colors by editing one file  
✅ **Consistent theming** - All components use the same variables  
✅ **Future-proof** - Ready for dark mode (Phase 4) and dynamic theming  
✅ **No component CSS** - No scattered style blocks in components  

### CSS Variables

All hardcoded values have been replaced with CSS variables:

```css
/* Instead of: color: #000000; */
color: var(--color-text);

/* Instead of: padding: 1rem; */
padding: var(--spacing-md);

/* Instead of: font-size: 1rem; */
font-size: var(--font-size-base);
```

### Customizing Themes

To modify the site's appearance, edit **`src/styles/theme.scss`**:

```css
:root {
  /* Change these to customize your site */
  --color-bg: #ffffff;          /* Background color */
  --color-text: #000000;        /* Text color */
  --color-border: #000000;      /* Border color */
  
  /* Colors for components */
  --color-sidebar-bg: rgba(255, 255, 255, 0.6);
  --color-header-bg: rgba(255, 255, 255, 0.5);
  
  /* Spacing scale (rem-based for accessibility) */
  --spacing-xs: 0.25rem;   /* 4px */
  --spacing-sm: 0.5rem;    /* 8px */
  --spacing-md: 1rem;      /* 16px */
  --spacing-lg: 1.5rem;    /* 24px */
  --spacing-xl: 2rem;      /* 32px */
  
  /* Typography */
  --font-family: "Arial MT", Arial, sans-serif;
  --font-size-base: 1rem;
  --font-size-sm: 0.875rem;
  --font-size-lg: 1.125rem;
  
  /* Layout dimensions */
  --sidebar-width: 280px;
  --header-height: 40px;
  --content-max-width: 900px;
}
```

After editing `theme.scss`, save and your changes appear instantly in development mode!

### Adding New Component Styles

When creating a new component:

1. **Don't add a `<style>` block** to the component
2. **Add styles to `src/styles/global.scss`** using CSS variables
3. **Use semantic class names** (`.my-component`, not `.blue-box`)

Example:

```astro
<!-- src/components/MyButton.astro - NO style block -->
---
---

<button class="my-button">Click me</button>
```

```css
/* src/styles/global.scss */
.my-button {
  background-color: var(--color-bg);
  color: var(--color-text);
  border: 1px solid var(--color-border);
  padding: var(--spacing-sm) var(--spacing-md);
  font-family: var(--font-family);
  cursor: pointer;
  transition: background-color var(--transition-fast);
}

.my-button:hover {
  background-color: var(--color-hover);
}
```

### CSS Variable Naming Convention

Use semantic, hierarchical names:

```
--color-*           Primary colors
--color-text-*      Text variations
--spacing-*         Spacing scale
--font-*            Typography
--transition-*      Animation timings
--z-*               Z-index layers
```

**Good**: `--color-text`, `--color-sidebar-bg`, `--spacing-md`  
**Avoid**: `--color-black`, `--margin-16px`, `--size-large`

---

## Component Development with Astrobook (Phase 3)

### Accessing the Component Playground

During development, access the isolated component playground at:

```
http://localhost:4321/playground
```

Astrobook is only available in development mode (`yarn start` or `yarn dev`). It is automatically excluded from production builds.

### Creating Component Stories

Component stories use the **Component Story Format v3** (CSF v3), compatible with Storybook. Create `.stories.ts` files alongside your components:

```typescript
// src/components/MyComponent.astro
// → src/components/MyComponent.stories.ts

import MyComponent from './MyComponent.astro';
import type { Post } from '../lib/directus';

// Mock data matching your data structure
const mockPosts: Post[] = [
  {
    id: 1,
    slug: 'intro',
    title: 'Introduction',
    order: 1,
    sort: 1,
    content: 'Welcome',
    date_created: '2024-01-01T00:00:00Z',
    date_updated: '2024-01-01T00:00:00Z',
    status: 'published',
  },
  // ... more mock data
];

// Export component configuration
export default {
  component: MyComponent,
};

// Export story variants
export const Default = {
  args: {
    posts: mockPosts,
    currentSlug: undefined,
  },
};

export const WithSelection = {
  args: {
    posts: mockPosts,
    currentSlug: 'intro',
  },
};

export const Empty = {
  args: {
    posts: [],
  },
};

export const ManyItems = {
  args: {
    posts: Array.from({ length: 50 }, (_, i) => ({
      id: i + 1,
      slug: `post-${i + 1}`,
      title: `Post ${i + 1}`,
      // ... rest of Post interface
    })),
  },
};
```

### Story Variants Guide

Create multiple variants to test different states:

| Variant       | Purpose                              | Example                            |
| ------------- | ------------------------------------ | ---------------------------------- |
| **Default**   | Basic component with typical data    | List with 3 items                  |
| **WithState** | Component with specific state active | Current item highlighted           |
| **Empty**     | Component with no data               | Empty list                         |
| **Loading**   | Component in loading state           | Skeleton/spinner                   |
| **Error**     | Component in error state             | Error message displayed            |
| **ManyItems** | Component with large dataset         | 50+ items for performance testing  |
| **EdgeCases** | Extreme scenarios                    | Very long text, special characters |

### Mock Data Best Practices

1. **Match Real Data Structure**: Mock data should exactly match your Directus interfaces

```typescript
// ✓ Good: Matches Post interface from src/lib/directus.ts
const mockPost: Post = {
  id: 1,
  slug: 'test',
  title: 'Test',
  order: 1,
  sort: 1,
  content: 'Content',
  date_created: '2024-01-01T00:00:00Z',
  date_updated: '2024-01-01T00:00:00Z',
  status: 'published',
};
```

2. **Use Realistic Content**: Make mock data look like real-world data

```typescript
// ✓ Good: Realistic content
title: 'Understanding Component Architecture'

// ✗ Bad: Generic placeholder
title: 'Title'
```

3. **Test Edge Cases**: Include data that exposes potential issues

```typescript
// ✓ Good: Tests edge cases
{
  id: 1,
  title: 'Very long title that might wrap or cause layout issues in the UI component',
  slug: 'post-with-special-chars-éàü',
  // ...
}
```

### Existing Component Stories

The following components have stories defined:

- **Sidebar.stories.ts**: Navigation sidebar with 4 variants
  - `Default`: Basic sidebar with 3 posts
  - `WithCurrentPost`: Sidebar with one post highlighted
  - `Empty`: Sidebar with no posts (edge case)
  - `ManyPosts`: 20 posts for performance testing with scrolling
  
- **SearchInput.stories.ts**: Search input component with 1 variant
  - `Default`: Basic search input state

- **TopRightActions.stories.ts**: Top-right action buttons with 2 variants
  - `Default`: No PDF button (no `PUBLIC_PDF_DOWNLOAD_URL` env var set)
  - `WithPdfUrl`: Documents what happens when PDF URL is configured (requires `PUBLIC_PDF_DOWNLOAD_URL` in `.env`)

### Common Patterns

**Lists/Collections:**
```typescript
export const Default = {
  args: {
    items: [
      { id: 1, name: 'Item 1' },
      { id: 2, name: 'Item 2' },
      { id: 3, name: 'Item 3' },
    ],
  },
};

export const Empty = {
  args: { items: [] },
};
```

**Forms:**
```typescript
export const Default = {
  args: {
    value: '',
    placeholder: 'Enter text...',
  },
};

export const WithValue = {
  args: {
    value: 'Pre-filled text',
    placeholder: 'Enter text...',
  },
};

export const Disabled = {
  args: {
    value: '',
    placeholder: 'Enter text...',
    disabled: true,
  },
};
```

**Modals/Overlays:**
```typescript
export const Closed = {
  args: {
    isOpen: false,
    title: 'Modal Title',
  },
};

export const Open = {
  args: {
    isOpen: true,
    title: 'Modal Title',
  },
};
```

### CSS and Styling in Stories

Component stories automatically include the centralized CSS from `src/styles/global.scss`. This means:

- All CSS variables from `src/styles/theme.scss` are available
- Components render with the same styles as in production
- You can test how components look with different CSS variable values

Edit `src/styles/theme.scss` or `src/styles/global.scss` and changes reflect in Astrobook instantly.

### Troubleshooting

**Story isn't showing up:**
- File name must be `ComponentName.stories.ts`
- Must be in `src/components/` directory
- Reload Astrobook at http://localhost:4321/playground

**Component not rendering correctly:**
- Check that all required props are passed in `args`
- Verify mock data matches the component's interface
- Check browser console for errors

**Styling looks wrong:**
- Ensure `src/styles/global.scss` is included in astro.config.mjs
- Verify CSS variables are correctly defined in `src/styles/theme.scss`
- Check that component classes match those in global.scss

### Resources

- [Astrobook GitHub](https://github.com/ocavue/astrobook)
- [Component Story Format v3](https://storybook.js.org/docs/api/csf)
- [Directus Data Structure](../directus/README.md)

---

## Astro Framework

### File-Based Routing

Routes are automatically generated from file structure:

```
src/pages/
  index.astro          → /
  about.astro          → /about
  posts/
    index.astro        → /posts
    [slug].astro       → /posts/my-post
```

### Component Syntax

All components use `.astro` files (not JSX):

```astro
---
// Server-side TypeScript (runs at build time)
import { getPosts } from '../lib/directus';

interface Props {
  title: string;
}

const { title } = Astro.props;
const posts = await getPosts();
---

<!-- Client HTML (rendered in browser) -->
<div>
  <h1>{title}</h1>
  {posts.map(post => <a href={`/posts/${post.slug}`}>{post.title}</a>)}
</div>

<!-- Optional: Component-scoped styles (use classes from global.scss instead!) -->
<!-- <style scoped>... DON'T DO THIS - use global.scss instead!</style> -->

<!-- Optional: Client scripts -->
<script>
  // Runs in browser when component loads
</script>
```

### Key Astro Patterns

**Get URL parameters:**
```astro
---
const { slug } = Astro.params;
---
```

**Get component props:**
```astro
---
interface Props {
  title: string;
  count?: number;
}

const { title, count = 0 } = Astro.props;
---
```

**Generate static pages:**
```astro
---
export async function getStaticPaths() {
  const posts = await getPosts();
  return posts.map(post => ({
    params: { slug: post.slug }
  }));
}
---
```

**Render HTML from Directus:**
```astro
---
const post = await getPostBySlug(slug);
---

<div set:html={post.content} />
```

**Conditional CSS classes:**
```astro
<div class:list={[
  'sidebar',
  { 'sidebar-open': isOpen },
  { 'sidebar-dark': isDarkMode }
]}>
</div>
```

---

## Public Assets

Replace these placeholder files with your own branded assets:

### Favicons
- `../public/favicon.ico` - ICO format for older browsers
- `../public/favicon-96x96.png` - PNG fallback (96x96px)
- `../public/favicon.svg` - SVG for modern browsers
- `../public/apple-touch-icon.png` - iOS bookmark icon (180x180px)

### Icons
- `../public/icons/logo.svg` - Site logo (used in sidebar)
- `../public/icons/close.svg` - Close button
- `../public/icons/download.svg` - Download button
- `../public/icons/search.svg` - Search icon

### Fonts
- `../public/fonts/` - Custom fonts (Arial MT included by default)
- Reference in `src/styles/global.scss` using `@font-face`

### Site Thumbnail
- `../public/thumbnail.png` - Social media previews (1200x630px recommended)

---

## Data Fetching

Fetch content from Directus in the frontmatter:

```astro
---
import { getPosts, getPostBySlug } from '../lib/directus';

// Fetch all posts
const posts = await getPosts();

// Fetch single post by slug
const post = await getPostBySlug('my-post');

// Posts available in template
console.log(posts); // Array of posts
console.log(post);  // Single post object
---

<h1>My Blog</h1>
{posts.map(p => <a href={`/posts/${p.slug}`}>{p.title}</a>)}
```

See `src/lib/directus.ts` for available helpers.

---

## Component Examples

### Simple Component

```astro
---
// src/components/Card.astro
interface Props {
  title: string;
  description: string;
}

const { title, description } = Astro.props;
---

<div class="card">
  <h3 class="card-title">{title}</h3>
  <p class="card-description">{description}</p>
</div>
```

### Component with Slots

```astro
---
// src/components/Container.astro
---

<div class="container">
  <slot />
</div>
```

Usage:
```astro
<Container>
  <h1>My Content</h1>
  <p>This goes inside the container</p>
</Container>
```

### Component with Events (Client-side)

```astro
---
// src/components/Counter.astro
---

<div class="counter">
  <p>Count: <span id="count">0</span></p>
  <button id="increment">+</button>
</div>

<script>
  const count = document.getElementById('count');
  const button = document.getElementById('increment');
  let counter = 0;

  button.addEventListener('click', () => {
    counter++;
    count.textContent = counter;
  });
</script>
```

---

## TypeScript Support

Full TypeScript support in `.astro` files:

```astro
---
interface Post {
  id: string;
  title: string;
  slug: string;
  content: string;
}

const posts: Post[] = await getPosts();
---

{posts.map(post => (
  <a href={`/posts/${post.slug}`}>{post.title}</a>
))}
```

---

## Best Practices

### CSS
✅ Use CSS variables from `theme.scss`  
✅ Add new styles to `global.scss`  
✅ Use semantic class names  
✅ Keep components' style blocks empty  

### Components
✅ Use TypeScript for type safety  
✅ Keep components simple and focused  
✅ Use meaningful names  
✅ Document props with interfaces  

### Performance
✅ Fetch data at build time (in frontmatter)  
✅ Use `set:html` only for trusted content  
✅ Minimize client-side JavaScript  
✅ Optimize images before adding them  

### Accessibility
✅ Use semantic HTML (`<button>`, `<nav>`, etc.)  
✅ Add alt text to images  
✅ Use `rem` units for spacing/fonts  
✅ Maintain color contrast ratios  

---

## Next Steps

- [Phase 4: Dark Mode & Light/Dark Theme](../plan/phase-4-generic-ui-with-light-dark-mode.md)
- [Phase 5: Auto-Generate Page Templates](../plan/phase-5-auto-generate-page-templates.md)
- [Phase 6: Comprehensive i18n Support](../plan/phase-6-comprehensive-i18n-support.md)

---

## Resources

- [Astro Documentation](https://docs.astro.build)
- [CSS Variables (MDN)](https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties)
- [Semantic HTML](https://developer.mozilla.org/en-US/docs/Glossary/Semantics)
- [Web Accessibility Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)


