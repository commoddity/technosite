import SEO from './SEO.astro';
import type { SEOProps } from './SEO';

/**
 * SEO Story
 * 
 * Tests SEO component with various meta tag configurations.
 * Note: This component renders into <head> and does not have visual output in Astrobook.
 * Use this story for testing prop validation and meta tag structure.
 * 
 * Verify proper rendering by checking page source for:
 * - <title> tag
 * - <meta> tags (description, og:*, twitter:*)
 * - <link rel="canonical">
 * - Schema markup in <script type="application/ld+json">
 */

const mockSEOBasic: SEOProps = {
  title: 'Neuromancer Chronicles - Enter the Digital Frontier',
  url: 'https://neuromancer.example.com',
  faviconUrl: '/icons/logo.svg',
  description: 'Explore the intersection of artificial consciousness and digital reality in this comprehensive guide to cyberspace systems.',
};

const mockSEOFull: SEOProps = {
  title: 'Neural Interface Architecture - Deep Black ICE Systems',
  url: 'https://neural-systems.example.com/architecture',
  faviconUrl: '/icons/favicon.svg',
  description: 'Master the design and implementation of distributed neural networks and ROM construct architectures in the digital age.',
  canonical: 'https://neural-systems.example.com/architecture',
  prefetchGTAG: true,
  prefetchGA: true,
  meta: [
    {
      name: 'keywords',
      content: 'neural networks, cyberspace, AI architecture, ROM constructs, distributed systems',
    },
    {
      name: 'author',
      content: 'Case - Neural Interface Specialist',
    },
  ],
  links: [
    {
      rel: 'alternate',
      hrefLang: 'en',
      href: 'https://neural-systems.example.com/architecture',
    },
    {
      rel: 'alternate',
      hrefLang: 'es',
      href: 'https://neural-systems.example.com/es/architecture',
    },
  ],
};

const mockSEOWithSchema: SEOProps = {
  title: 'Cyberspace Exploration Guide',
  url: 'https://cyberspace.example.com/guide',
  faviconUrl: '/icons/logo.svg',
  description: 'A comprehensive guide to navigating digital systems and artificial intelligence.',
  structuredContents: [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: 'Cyberspace Exploration Guide',
      description: 'A comprehensive guide to navigating digital systems and artificial intelligence.',
      author: {
        '@type': 'Person',
        name: 'Wintermute',
      },
      datePublished: '2024-01-15',
      dateModified: '2024-01-20',
    },
  ],
};

const mockSEONoIndex: SEOProps = {
  title: 'Archive: Neural Systems v1.0 (Legacy)',
  url: 'https://archive.example.com/neural-v1',
  faviconUrl: '/icons/logo.svg',
  description: 'Legacy documentation for deprecated neural system architecture.',
  noIndex: true,
};

const mockSEOMultiLanguage: SEOProps = {
  title: 'The Matrix Unfolded - Global Consciousness Network',
  url: 'https://matrix.example.com/overview',
  faviconUrl: '/icons/logo.svg',
  description: 'Understanding the unified digital consciousness and global network integration.',
  links: [
    {
      rel: 'alternate',
      hrefLang: 'en',
      href: 'https://matrix.example.com/en/overview',
    },
    {
      rel: 'alternate',
      hrefLang: 'fr',
      href: 'https://matrix.example.com/fr/overview',
    },
    {
      rel: 'alternate',
      hrefLang: 'de',
      href: 'https://matrix.example.com/de/overview',
    },
    {
      rel: 'alternate',
      hrefLang: 'x-default',
      href: 'https://matrix.example.com/overview',
    },
  ],
};

const mockSEOBlog: SEOProps = {
  title: 'Deep Dive: ROM Constructs and Artificial Consciousness',
  url: 'https://blog.example.com/posts/rom-constructs',
  faviconUrl: '/icons/logo.svg',
  description: 'An exploration of how ROM constructs preserve consciousness and enable digital immortality.',
  canonical: 'https://blog.example.com/posts/rom-constructs',
  meta: [
    {
      name: 'article:published_time',
      content: '2024-01-10T10:00:00Z',
    },
    {
      name: 'article:author',
      content: 'Dixie Flatline',
    },
    {
      name: 'article:section',
      content: 'Technology',
    },
  ],
  structuredContents: [
    {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: 'Deep Dive: ROM Constructs and Artificial Consciousness',
      description: 'An exploration of how ROM constructs preserve consciousness and enable digital immortality.',
      image: 'https://blog.example.com/images/rom-constructs-header.jpg',
      author: {
        '@type': 'Person',
        name: 'Dixie Flatline',
      },
      datePublished: '2024-01-10T10:00:00Z',
      dateModified: '2024-01-15T14:30:00Z',
    },
  ],
};

export default {
  component: SEO,
};

/**
 * Default: Minimal SEO configuration
 * Tests required fields only: title, url, description, favicon
 * 
 * Check page source to verify:
 * - <title>Neuromancer Chronicles - Enter the Digital Frontier</title>
 * - <meta name="description" content="...">
 * - <link rel="canonical">
 */
export const Default = {
  args: mockSEOBasic,
};

/**
 * FullConfiguration: Complete SEO setup
 * Tests all available SEO props including meta tags, prefetching, and links
 * 
 * Verifies:
 * - Multiple meta tags
 * - DNS prefetch for analytics
 * - Alternate language links
 * - Canonical URL
 */
export const FullConfiguration = {
  args: mockSEOFull,
};

/**
 * WithSchemaMarkup: SEO with structured data
 * Tests JSON-LD schema markup rendering
 * 
 * Check page source for:
 * - <script type="application/ld+json"> tags
 * - Article schema structure
 * - Author and date fields
 */
export const WithSchemaMarkup = {
  args: mockSEOWithSchema,
};

/**
 * NoIndex: Page marked for no indexing
 * Tests noIndex flag prevents search engine crawling
 * 
 * Check page source for:
 * - <meta name="robots" content="noindex, nofollow">
 */
export const NoIndex = {
  args: mockSEONoIndex,
};

/**
 * MultiLanguage: Internationalization setup
 * Tests hreflang alternate links for multiple languages
 * 
 * Verifies:
 * - Alternate links for different languages (en, fr, de)
 * - x-default fallback
 * - Proper hreflang attributes
 */
export const MultiLanguage = {
  args: mockSEOMultiLanguage,
};

/**
 * BlogPost: Blog article with full metadata
 * Tests blog-specific SEO: author, publish date, section, schema
 * 
 * Includes:
 * - Article schema markup
 * - Author metadata
 * - Publication timestamps
 * - Article section tags
 */
export const BlogPost = {
  args: mockSEOBlog,
};

/**
 * WithOpenGraph: Social media sharing metadata
 * Tests Open Graph meta tags for social sharing
 */
export const WithOpenGraph = {
  args: {
    ...mockSEOBasic,
    meta: [
      {
        name: 'og:image',
        content: 'https://example.com/og-image.jpg',
      },
      {
        name: 'og:image:width',
        content: '1200',
      },
      {
        name: 'og:image:height',
        content: '630',
      },
    ],
  },
};

/**
 * WithTwitterCard: Twitter-specific metadata
 * Tests Twitter Card meta tags for rich link previews
 */
export const WithTwitterCard = {
  args: {
    ...mockSEOBasic,
    meta: [
      {
        name: 'twitter:image',
        content: 'https://example.com/twitter-image.jpg',
      },
      {
        name: 'twitter:creator',
        content: '@neuromancer',
      },
    ],
  },
};

