import AvatarWithRating from './AvatarWithRating.astro';
import type { AvatarWithRatingProps } from './avatarWithRating';

/**
 * AvatarWithRating Story
 * 
 * Tests AvatarWithRating component combining avatar, rating, and descriptive text.
 * Optimized for styling via @technosite/src/styles/global.scss and @technosite/src/styles/theme.scss
 * 
 * Customize appearance by editing:
 * - .avatar-with-rating: flex layout and alignment
 * - .avatar-with-rating-rating: rating star styling and spacing
 * - Use CSS variables from theme.scss for colors and spacing
 */

const mockAvatarWithRating: AvatarWithRatingProps = {
  avatar: {
    img: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&h=80&fit=crop',
    alt: 'Expert Avatar',
  },
  rating: {
    value: 5,
    max: 5,
    count: 128,
  },
  text: 'Verified neural interface architect with <b>128 successful integrations</b>',
};

const mockAvatarLowRating: AvatarWithRatingProps = {
  avatar: {
    img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop',
    alt: 'Developer Avatar',
  },
  rating: {
    value: 3.5,
    max: 5,
    count: 42,
  },
  text: '<b>42 developers</b> trust this implementation',
};

const mockAvatarPartialRating: AvatarWithRatingProps = {
  avatar: {
    img: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=80&h=80&fit=crop',
    alt: 'Designer Avatar',
  },
  rating: {
    value: 4.2,
    max: 5,
    count: 256,
  },
  text: '<b>256 implementations</b> across digital networks',
};

const mockAvatarReverse: AvatarWithRatingProps = {
  avatar: {
    img: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80&h=80&fit=crop',
    alt: 'Consultant Avatar',
  },
  rating: {
    value: 4.8,
    max: 5,
    count: 512,
  },
  text: 'Trusted by <b>512 neural interface specialists</b>',
  reverse: true,
};

const mockAvatarNoText: AvatarWithRatingProps = {
  avatar: {
    img: 'https://images.unsplash.com/photo-1516542267541-c1de11566e64?w=80&h=80&fit=crop',
    alt: 'Architect Avatar',
  },
  rating: {
    value: 4.5,
    max: 5,
    count: 89,
  },
};

const mockAvatarPerfectRating: AvatarWithRatingProps = {
  avatar: {
    img: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=80&h=80&fit=crop',
    alt: 'Master Avatar',
  },
  rating: {
    value: 5,
    max: 5,
    count: 1024,
  },
  text: 'Mastery verified by <b>1024 systems architects</b> across the sprawl',
};

const mockAvatarNewUser: AvatarWithRatingProps = {
  avatar: {
    img: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=80&h=80&fit=crop',
    alt: 'New User Avatar',
  },
  rating: {
    value: 0,
    max: 5,
    count: 0,
  },
  text: 'New contributor entering the digital sprawl',
};

export default {
  component: AvatarWithRating,
};

/**
 * Default: Standard avatar with 5-star rating
 * Tests perfect rating display
 */
export const Default = {
  args: mockAvatarWithRating,
};

/**
 * HighRating: Perfect 5-star rating
 * Tests maximum rating visualization
 */
export const HighRating = {
  args: mockAvatarPerfectRating,
};

/**
 * PartialRating: Mid-range rating (4.2 stars)
 * Tests partial star rendering
 */
export const PartialRating = {
  args: mockAvatarPartialRating,
};

/**
 * LowRating: Below-average rating (3.5 stars)
 * Tests lower rating display
 */
export const LowRating = {
  args: mockAvatarLowRating,
};

/**
 * NoText: Avatar with rating but no description text
 * Tests layout without accompanying text
 */
export const NoText = {
  args: mockAvatarNoText,
};

/**
 * Reverse: Avatar with rating and text in reverse order
 * Tests reversed layout (text first, then avatar)
 */
export const Reverse = {
  args: mockAvatarReverse,
};

/**
 * NewUser: New user with no ratings yet
 * Tests zero-rating state
 */
export const NewUser = {
  args: mockAvatarNewUser,
};

/**
 * LongText: Avatar with extended description
 * Tests text wrapping and layout stability
 */
export const LongText = {
  args: {
    avatar: {
      img: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=80&h=80&fit=crop',
      alt: 'Extended Bio Avatar',
    },
    rating: {
      value: 4.9,
      max: 5,
      count: 2048,
    },
    text: 'Pioneering neural interface specialist with expertise in deep black ICE systems. <b>2048 successful implementations</b> across distributed neural networks and ROM construct architectures.',
  },
};

/**
 * HtmlFormatting: Avatar with HTML-formatted text
 * Tests rich text formatting in description
 */
export const HtmlFormatting = {
  args: {
    avatar: {
      img: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=80&h=80&fit=crop',
      alt: 'Formatted Avatar',
    },
    rating: {
      value: 4.7,
      max: 5,
      count: 333,
    },
    text: '<b>333 verified</b> implementations • <i>Specialized in neural optimization</i> • <u>Industry standard</u>',
  },
};

