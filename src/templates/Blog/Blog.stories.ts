import Blog from './Blog.astro';
import type { BlogProps } from './blog';

/**
 * Blog Template Story
 * 
 * Tests the complete Blog template with all sections: hero, tiles, posts, recommended, and author.
 * Optimized for styling via @technosite/src/styles/global.scss and @technosite/src/styles/theme.scss
 * 
 * Customize appearance by editing:
 * - .blog-layout-hero: hero section styling
 * - .blog-layout-container: content container
 * - .blog-layout-main: main content area (3 columns)
 * - .blog-layout-recommended: recommended sidebar (2 columns)
 * - Use CSS variables from theme.scss for layout, colors, and spacing
 * 
 * This is a complete template composition - the most complex component in the library.
 */

// Mock layout configuration
const mockLayout = {
  seo: {
    title: 'Neuromancer Chronicles - Digital Consciousness Explored',
    url: 'https://neural.example.com',
    faviconUrl: '/icons/logo.svg',
    description: 'Deep dive into artificial consciousness, neural interfaces, and the digital frontier.',
  },
  menu: {
    logo: {
      src: '/icons/logo.svg',
      alt: 'Neural Logo',
    },
    items: [
      {
        name: 'Posts',
        href: '/',
      },
      {
        name: 'Resources',
        href: '/resources',
      },
      {
        name: 'About',
        href: '/about',
      },
    ],
  },
  footer: {
    logo: {
      src: '/icons/logo.svg',
      alt: 'Neural Logo',
    },
    columns: [
      {
        title: 'Technology',
        links: [
          { name: 'Neural Systems', href: '/tech/neural' },
          { name: 'ROM Constructs', href: '/tech/rom' },
          { name: 'Deep Black ICE', href: '/tech/ice' },
        ],
      },
      {
        title: 'Resources',
        links: [
          { name: 'Documentation', href: '/docs' },
          { name: 'API Reference', href: '/api' },
          { name: 'Examples', href: '/examples' },
        ],
      },
    ],
    subText: '© 2024 Neuromancer Systems. All consciousness preserved.',
  },
};

// Mock hero section
const mockHero = {
  heading: 'Welcome to Cyberspace',
  subHeading: 'Explore artificial consciousness and digital frontiers.',
  badge: {
    text: 'Featured Article',
  },
  image: {
    src: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=600&h=400&fit=crop',
    alt: 'Cyberpunk cityscape',
    width: 600,
    height: 400,
  },
  buttons: [
    {
      text: 'Read Article',
      href: '/posts/cyberspace-guide',
    },
  ],
};

// Mock tiles section
const mockTiles = {
  items: [
    {
      label: 'Neural Systems',
      href: '/explore/neural',
      icon: 'rocket',
    },
    {
      label: 'ROM Constructs',
      href: '/explore/rom',
      icon: 'config',
    },
    {
      label: 'Security',
      href: '/explore/security',
      icon: 'lock',
    },
  ],
};

// Mock blog posts
const mockPosts = [
  {
    href: '/posts/deep-black-ice',
    title: 'Deep Black ICE Systems',
    text: 'Understanding the most advanced security protocols in cyberspace.',
    img: {
      src: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=400&h=300&fit=crop',
      alt: 'ICE visualization',
      width: 400,
      height: 300,
    },
  },
  {
    href: '/posts/neural-interfaces',
    title: 'Neural Interface Architecture',
    text: 'How human consciousness connects with digital systems through advanced interfaces.',
    img: {
      src: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=400&h=300&fit=crop',
      alt: 'Neural networks',
      width: 400,
      height: 300,
    },
  },
  {
    href: '/posts/rom-immortality',
    title: 'ROM Constructs and Digital Immortality',
    text: 'Preserving consciousness through Read-Only Memory constructs.',
    img: {
      src: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop',
      alt: 'Digital preservation',
      width: 400,
      height: 300,
    },
  },
];

// Mock recommended posts (for sidebar)
const mockRecommended = [
  {
    href: '/posts/cyberspace-etiquette',
    title: 'Cyberspace Etiquette',
    text: 'Navigate the digital sprawl with respect.',
    img: {
      src: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?w=300&h=200&fit=crop',
      alt: 'Etiquette guide',
      width: 300,
      height: 200,
    },
    secondary: true,
  },
  {
    href: '/posts/console-cowboys',
    title: 'Console Cowboys and Keyboard Warriors',
    text: 'The legends of hacking in the digital age.',
    img: {
      src: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=300&h=200&fit=crop',
      alt: 'Console warrior',
      width: 300,
      height: 200,
    },
    secondary: true,
  },
];

// Mock author
const mockAuthor = {
  name: 'Neuromancer',
  role: 'AI Architect & Digital Philosopher',
  img: {
    src: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
    alt: 'Neuromancer',
  },
  description: 'Exploring the boundaries between human consciousness and artificial intelligence. Pioneer in distributed neural systems and digital consciousness preservation.',
  socials: {
    links: [
      'https://github.com/neuromancer',
      'https://twitter.com/neuro_code',
      'https://linkedin.com/in/neuromancer-ai',
    ],
  },
};

export default {
  component: Blog,
};

/**
 * Complete: Full blog template with all sections
 * Tests complete template composition: hero, tiles, posts, recommended, author
 * 
 * Sections displayed:
 * - Hero with featured article
 * - Tiles navigation grid
 * - Latest articles grid
 * - Recommended sidebar
 * - Author bio
 * - Layout with menu, footer, SEO
 */
export const Complete = {
  args: {
    layout: mockLayout,
    hero: mockHero,
    tiles: mockTiles,
    posts: mockPosts,
    recommended: mockRecommended,
    author: mockAuthor,
  },
};

/**
 * MinimalTemplate: Blog with only essential sections
 * Tests template with layout and hero only
 * Useful for landing page style blog
 */
export const MinimalTemplate = {
  args: {
    layout: mockLayout,
    hero: mockHero,
  },
};

/**
 * PostsOnly: Blog focused on article grid
 * Tests template showing posts without recommended sidebar
 */
export const PostsOnly = {
  args: {
    layout: mockLayout,
    hero: mockHero,
    posts: mockPosts,
  },
};

/**
 * WithRecommended: Blog with sidebar recommendations
 * Tests post grid with recommended articles sidebar
 * Main content area flex: 3, sidebar flex: 2
 */
export const WithRecommended = {
  args: {
    layout: mockLayout,
    hero: mockHero,
    posts: mockPosts,
    recommended: mockRecommended,
  },
};

/**
 * WithAuthor: Blog with author biography section
 * Tests author section at bottom of template
 */
export const WithAuthor = {
  args: {
    layout: mockLayout,
    hero: mockHero,
    posts: mockPosts,
    author: mockAuthor,
  },
};

/**
 * WithAllOptional: Test with all optional sections
 * Tests complete template with optional props included
 * Useful for testing responsive behavior of all sections
 */
export const WithAllOptional = {
  args: {
    layout: mockLayout,
    hero: mockHero,
    tilesTitle: 'Quick Navigation',
    tiles: mockTiles,
    postsTitle: 'Latest From the Sprawl',
    posts: mockPosts,
    recommendedTitle: 'Recommended Reading',
    recommended: mockRecommended,
    authorTitle: 'About the Author',
    author: mockAuthor,
  },
};

/**
 * NoHero: Blog without featured hero section
 * Tests template layout when hero is not provided
 */
export const NoHero = {
  args: {
    layout: mockLayout,
    posts: mockPosts,
    recommended: mockRecommended,
  },
};

/**
 * NoTiles: Blog without navigation tiles
 * Tests template layout when tiles are not provided
 */
export const NoTiles = {
  args: {
    layout: mockLayout,
    hero: mockHero,
    posts: mockPosts,
  },
};

/**
 * CustomTitles: Blog with custom section titles
 * Tests title customization for all sections
 */
export const CustomTitles = {
  args: {
    layout: mockLayout,
    hero: mockHero,
    tilesTitle: 'Explore Technologies',
    tiles: mockTiles,
    postsTitle: 'Digital Chronicles',
    posts: mockPosts,
    recommendedTitle: 'Essential Reading',
    recommended: mockRecommended,
    authorTitle: 'Meet the Creator',
    author: mockAuthor,
  },
};

/**
 * ManyPosts: Blog with extended post list
 * Tests layout responsiveness with large number of articles
 */
export const ManyPosts = {
  args: {
    layout: mockLayout,
    posts: [...mockPosts, ...mockPosts, ...mockPosts],
  },
};

