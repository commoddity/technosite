# Astro Frontend - Styling & Components

This directory contains all the frontend code for your TechnoSite, including components, layouts, pages, and centralized CSS styling.

## Directory Structure

```
src/
├── components/        # Reusable UI components (.astro files)
├── layouts/          # Page layout templates
├── pages/            # Site routes (automatically creates /page URLs)
├── lib/              # Data fetching helpers and utilities
└── styles/           # Global CSS (theme.css + global.css)
```

## Quick Reference

- **Add a new page**: Create `src/pages/your-page.astro`
- **Add a component**: Create `src/components/YourComponent.astro`
- **Modify styles**: Edit `src/styles/theme.css` or `src/styles/global.css`
- **Fetch content**: Use helpers from `src/lib/directus.ts`

---

## CSS Architecture (Phase 2)

### Single Source of Truth

All CSS is centralized into **two files**:

1. **`src/styles/theme.css`** - Theme variables (colors, spacing, typography, layout)
2. **`src/styles/global.css`** - Component styles using theme variables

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

To modify the site's appearance, edit **`src/styles/theme.css`**:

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

After editing `theme.css`, save and your changes appear instantly in development mode!

### Adding New Component Styles

When creating a new component:

1. **Don't add a `<style>` block** to the component
2. **Add styles to `src/styles/global.css`** using CSS variables
3. **Use semantic class names** (`.my-component`, not `.blue-box`)

Example:

```astro
<!-- src/components/MyButton.astro - NO style block -->
---
---

<button class="my-button">Click me</button>
```

```css
/* src/styles/global.css */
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

<!-- Optional: Component-scoped styles (use classes from global.css instead!) -->
<!-- <style scoped>... DON'T DO THIS - use global.css instead!</style> -->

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
- Reference in `src/styles/global.css` using `@font-face`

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
✅ Use CSS variables from `theme.css`  
✅ Add new styles to `global.css`  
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

- [Phase 3: Component Development with Astrobook](../plan/phase-3-component-development-with-astrobook.md)
- [Phase 4: Dark Mode & Light/Dark Theme](../plan/phase-4-generic-ui-with-light-dark-mode.md)
- [Phase 5: Auto-Generate Page Templates](../plan/phase-5-auto-generate-page-templates.md)

---

## Resources

- [Astro Documentation](https://docs.astro.build)
- [CSS Variables (MDN)](https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties)
- [Semantic HTML](https://developer.mozilla.org/en-US/docs/Glossary/Semantics)
- [Web Accessibility Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)


