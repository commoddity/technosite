import Socials from './Socials.astro';
import type { SocialsProps } from './socials';

/**
 * Socials Story
 * 
 * Tests Socials component displaying social media links with icon recognition.
 * Optimized for styling via @technosite/src/styles/global.scss and @technosite/src/styles/theme.scss
 * 
 * Customize appearance by editing:
 * - .socials: flex layout and spacing for social links
 * - .socials li: individual link styling
 * - Use CSS variables from theme.scss for colors and hover effects
 * 
 * Supports automatic icon detection from domain (github.com, twitter.com, linkedin.com, etc.)
 */

const mockSocialsBasic: SocialsProps = {
  links: [
    'https://github.com/neuromancer',
    'https://twitter.com/cyberspace_cowboy',
    'https://linkedin.com/in/case-zero',
  ],
};

const mockSocialsExtended: SocialsProps = {
  links: [
    'https://github.com/molly-millions',
    'https://twitter.com/mirror_shade',
    'https://linkedin.com/in/johnny-mnemonic',
    'https://facebook.com/digital-entity',
    'https://youtube.com/@neuromancer-chronicles',
  ],
};

const mockSocialsMastodon: SocialsProps = {
  links: [
    'https://mastodon.social/@wintermute',
    'https://github.com/flatline-ai',
    'https://example.com/custom-site',
  ],
};

const mockSocialsSingle: SocialsProps = {
  links: ['https://github.com/case-zero'],
};

const mockSocialsMultiPlatform: SocialsProps = {
  links: [
    'https://github.com/cyberpunk-architect',
    'https://gitlab.com/neural-net',
    'https://bitbucket.org/deep-black-ice',
    'https://discord.com/invite/sprawl',
    'https://reddit.com/r/cyberspace',
    'https://stackoverflow.com/users/case',
  ],
};

const mockSocialsContentCreator: SocialsProps = {
  links: [
    'https://youtube.com/@neural-visions',
    'https://twitch.tv/matrix-explorer',
    'https://tiktok.com/@cyberspace-vlog',
    'https://instagram.com/neural_architecture',
    'https://pinterest.com/digital-aesthetics',
  ],
};

const mockSocialsWithSize: SocialsProps = {
  links: [
    'https://github.com/neuromancer',
    'https://twitter.com/cyberspace_cowboy',
  ],
  size: 32,
};

const mockSocialsWithColor: SocialsProps = {
  links: [
    'https://github.com/case',
    'https://linkedin.com/in/molly',
    'https://twitter.com/spread',
  ],
  color: 'currentColor',
};

export default {
  component: Socials,
};

/**
 * Default: Basic social media links
 * Tests standard GitHub, Twitter, LinkedIn layout
 */
export const Default = {
  args: mockSocialsBasic,
};

/**
 * Extended: Multiple social platforms
 * Tests layout with 5 social links
 */
export const Extended = {
  args: mockSocialsExtended,
};

/**
 * SingleLink: One social media link
 * Tests minimal layout with single link
 */
export const SingleLink = {
  args: mockSocialsSingle,
};

/**
 * DeveloperFocused: Dev-centric platforms
 * Tests GitHub, GitLab, Bitbucket, Stack Overflow links
 */
export const DeveloperFocused = {
  args: mockSocialsMultiPlatform,
};

/**
 * ContentCreator: Media and streaming platforms
 * Tests YouTube, Twitch, TikTok, Instagram, Pinterest
 */
export const ContentCreator = {
  args: mockSocialsContentCreator,
};

/**
 * WithCustomDomain: Custom domain and alternative platforms
 * Tests Mastodon and fallback to generic website icon
 */
export const WithCustomDomain = {
  args: mockSocialsMastodon,
};

/**
 * LargeSize: Social icons in large size (32px)
 * Tests oversized icon rendering
 */
export const LargeSize = {
  args: mockSocialsWithSize,
};

/**
 * WithCustomColor: Social icons with custom color
 * Tests color theming via color prop
 */
export const WithCustomColor = {
  args: mockSocialsWithColor,
};

/**
 * WithTheme: Social icons with theme variation
 * Tests theme-aware icon rendering
 */
export const WithTheme = {
  args: {
    links: [
      'https://github.com/wintermute',
      'https://twitter.com/dixie_flatline',
      'https://linkedin.com/in/neuromancer',
    ],
    theme: 'dark',
  },
};

/**
 * AllPlatforms: Comprehensive social links
 * Tests auto-detection of various social platforms
 */
export const AllPlatforms = {
  args: {
    links: [
      'https://github.com/matrix-architect',
      'https://twitter.com/cyber_explorer',
      'https://facebook.com/neural.network',
      'https://instagram.com/digital_sprawl',
      'https://linkedin.com/in/case-covenant',
      'https://youtube.com/@cyberspace-journal',
      'https://reddit.com/u/sprawl_navigator',
      'https://stackoverflow.com/users/neural-coder',
      'https://dribbble.com/neural-designer',
      'https://behance.net/cyberspace-studio',
    ],
  },
};

