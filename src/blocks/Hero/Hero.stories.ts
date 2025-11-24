import Hero from './Hero.astro';
import type { HeroProps } from './hero';

/**
 * Hero Story
 * 
 * Tests Hero component with various headline, image, and CTA configurations.
 * Optimized for styling via @technosite/src/styles/global.scss and @technosite/src/styles/theme.scss
 * 
 * Customize appearance by editing:
 * - .hero: flex layout and spacing
 * - .hero h1, .hero h2: typography and sizing
 * - .hero-badge: badge positioning and styling
 * - .hero-cta: button group layout
 * - Use CSS variables from theme.scss for colors, spacing, and typography
 */

const mockHero: HeroProps = {
  heading: 'Enter the Matrix',
  subHeading: 'Explore the digital frontier where consciousness meets code.',
  badge: {
    text: 'Neural Interface',
  },
};

const mockHeroWithImage: HeroProps = {
  heading: 'Chiba City Nights',
  subHeading: 'Where cyberspace dreams become reality.',
  badge: {
    text: 'Cyberpunk',
  },
  image: {
    src: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=600&h=400&fit=crop',
    alt: 'Cyberpunk cityscape',
    width: 600,
    height: 400,
  },
};

const mockHeroWithButtons: HeroProps = {
  heading: 'Jack Into Cyberspace',
  subHeading: 'Discover the boundaries of digital consciousness.',
  buttons: [
    {
      text: 'Initiate Connection',
      href: '/connect',
    },
    {
      text: 'Learn More',
      href: '/learn',
      theme: 'outline',
    },
  ],
};

const mockHeroWithAvatarRating: HeroProps = {
  heading: 'The Dixie Flatline Experience',
  subHeading: 'ROM construct expertise meets neural interface design.',
  avatarWithRating: {
    avatar: {
      img: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&h=80&fit=crop',
      alt: 'Expert Avatar',
    },
    rating: {
      value: 5,
      max: 5,
      count: 256,
    },
    text: '<b>256</b> neural interfaces configured',
  },
};

const mockHeroComplete: HeroProps = {
  heading: 'Neuromancer Chronicles',
  subHeading: 'Deep dive into artificial consciousness and digital futures.',
  badge: {
    text: 'Advanced Systems',
  },
  image: {
    src: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&h=400&fit=crop',
    alt: 'Digital landscape',
    width: 600,
    height: 400,
  },
  buttons: [
    {
      text: 'Explore Now',
      href: '/explore',
    },
    {
      text: 'Read Documentation',
      href: '/docs',
      theme: 'outline',
    },
  ],
  avatarWithRating: {
    avatar: {
      img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop',
      alt: 'Author Avatar',
    },
    rating: {
      value: 4.8,
      max: 5,
      count: 512,
    },
    text: 'Trusted by <b>512 developers</b> in the sprawl',
  },
};

const mockHeroReverse: HeroProps = {
  heading: 'Mirror Shades Protocol',
  subHeading: 'Visual enhancement systems for the digital age.',
  image: {
    src: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600&h=400&fit=crop',
    alt: 'Tech visualization',
    width: 600,
    height: 400,
  },
  reverse: true,
  buttons: [
    {
      text: 'Activate',
      href: '/activate',
    },
  ],
};

const mockHeroNoImage: HeroProps = {
  heading: 'Distracted Protocols',
  subHeading: 'Where data meets destiny in the electronic haze.',
};

export default {
  component: Hero,
};

/**
 * Default: Minimal hero with heading and subheading
 * Tests basic text-only layout
 */
export const Default = {
  args: mockHero,
};

/**
 * WithImage: Hero with image and text side-by-side
 * Tests two-column layout with image on right
 */
export const WithImage = {
  args: mockHeroWithImage,
};

/**
 * WithButtons: Hero with CTA buttons
 * Tests button group layout and primary/secondary variants
 */
export const WithButtons = {
  args: mockHeroWithButtons,
};

/**
 * WithAvatar: Hero with avatar and rating
 * Tests avatar/rating component integration
 */
export const WithAvatar = {
  args: mockHeroWithAvatarRating,
};

/**
 * Complete: Hero with all features enabled
 * Tests full composition with image, buttons, avatar, and badge
 */
export const Complete = {
  args: mockHeroComplete,
};

/**
 * ReverseLayout: Image on left instead of right
 * Tests reverse layout with image leading
 */
export const ReverseLayout = {
  args: mockHeroReverse,
};

/**
 * TextOnly: Hero without image
 * Tests text-centered layout
 */
export const TextOnly = {
  args: mockHeroNoImage,
};

/**
 * LongHeadline: Test with extended heading text
 * Verifies text wrapping and layout stability with long content
 */
export const LongHeadline = {
  args: {
    ...mockHero,
    heading: 'Enter the Matrix and Explore the Infinite Digital Frontier Where Consciousness Meets Code',
    subHeading: 'A comprehensive journey through cyberspace systems and neural interface architectures.',
  },
};

