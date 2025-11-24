import BlogCard from './BlogCard.astro';
import type { BlogCardProps } from './blogCard';

/**
 * BlogCard Story
 * 
 * Tests BlogCard component in various layouts and states.
 * Optimized for styling via @technosite/src/styles/global.scss and @technosite/src/styles/theme.scss
 * 
 * Customize appearance by editing:
 * - .blog-card-link: link styling and hover states
 * - .blog-card-body: flex layout and spacing
 * - .blog-card-body-secondary: secondary layout variant
 * - Use CSS variables from theme.scss for colors, spacing, and transitions
 */

const mockBlogCard: BlogCardProps = {
    href: '/posts/the-dark-convergence',
    title: 'The Dark Convergence',
    text: 'Exploring artificial consciousness and the boundaries of machine intelligence in the age of digital expansion.',
    img: {
        src: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=400&h=300&fit=crop',
        alt: 'Dark Convergence',
        width: 400,
        height: 300,
    },
};

const mockBlogCardNoExcerpt: BlogCardProps = {
    href: '/posts/matrix-revolutions',
    title: 'Matrix Revolutions in Cyberspace',
    img: {
        src: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=400&h=300&fit=crop',
        alt: 'Matrix Tech',
        width: 400,
        height: 300,
    },
};

const mockBlogCardLongText: BlogCardProps = {
    href: '/posts/neural-pathways-future',
    title: 'Neural Pathways to the Future',
    text: 'A comprehensive exploration of how distributed consciousness and augmented reality reshape human perception. From ROM constructs to full neural integration, we examine the technological singularity that defines our age and its implications for consciousness itself.',
    img: {
        src: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?w=400&h=300&fit=crop',
        alt: 'Neural Networks',
        width: 400,
        height: 300,
    },
};

const mockBlogCardSecondary: BlogCardProps = {
    href: '/posts/street-samurai-code',
    title: 'Street Samurai Code',
    text: 'The ethics of augmentation and the human-machine interface.',
    img: {
        src: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=200&h=150&fit=crop',
        alt: 'Samurai',
        width: 200,
        height: 150,
    },
    secondary: true,
};

const mockBlogCardLazy: BlogCardProps = {
    href: '/posts/digital-vertigo',
    title: 'Digital Vertigo',
    text: 'Navigating the vertigo of cyberspace and digital transcendence.',
    img: {
        src: 'https://images.unsplash.com/photo-1516542267541-c1de11566e64?w=400&h=300&fit=crop',
        alt: 'Digital Art',
        width: 400,
        height: 300,
        lazy: true,
    },
};

export default {
    component: BlogCard,
};

/**
 * Default: Standard blog card with title and excerpt
 * Tests basic layout with image, title, and descriptive text
 */
export const Default = {
    args: mockBlogCard,
};

/**
 * NoExcerpt: Blog card without descriptive text
 * Verifies layout works with title-only content
 */
export const NoExcerpt = {
    args: mockBlogCardNoExcerpt,
};

/**
 * LongExcerpt: Blog card with extended description
 * Tests text wrapping and multi-line excerpt handling
 */
export const LongExcerpt = {
    args: mockBlogCardLongText,
};

/**
 * Secondary: Compact secondary variant
 * Tests the secondary layout (typically for sidebars or recommendations)
 */
export const Secondary = {
    args: mockBlogCardSecondary,
};

/**
 * LazyLoading: Blog card with lazy image loading
 * Verifies lazy loading attribute is applied correctly
 */
export const LazyLoading = {
    args: mockBlogCardLazy,
};

/**
 * ExternalLink: Blog card linking to external resource
 * Tests target="_blank" behavior for external links
 */
export const ExternalLink = {
    args: {
        ...mockBlogCard,
        href: 'https://example.com/external-article',
        target: '_blank',
    },
};

/**
 * TitleOnly: Minimal blog card with title only
 * Tests component with minimal content
 */
export const TitleOnly = {
    args: {
        href: '/posts/minimal',
        title: 'Minimal Post',
        img: {
            src: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop',
            alt: 'Minimal',
            width: 400,
            height: 300,
        },
    },
};

