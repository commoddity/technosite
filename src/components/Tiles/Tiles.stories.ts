import Tiles from './Tiles.astro';
import type { TilesProps } from './tiles';

/**
 * Tiles Story
 * 
 * Tests Tiles component grid layouts with various column configurations and content types.
 * Optimized for styling via @technosite/src/styles/global.scss and @technosite/src/styles/theme.scss
 * 
 * Customize appearance by editing:
 * - .tiles-btn: button styling within tiles
 * - .tiles-card: card layout and flex properties
 * - Use CSS variables from theme.scss for colors, spacing, and transitions
 * - Adjust grid column classes for responsive breakpoints
 */

const mockTilesTwoColumns: TilesProps = {
  items: [
    {
      label: 'Neural Interface',
      href: '/tech/neural',
      icon: 'rocket',
    },
    {
      label: 'Deep Black ICE',
      href: '/tech/ice',
      icon: 'lock',
    },
  ],
  columns: 2,
};

const mockTilesThreeColumns: TilesProps = {
  items: [
    {
      label: 'Cyberspace',
      href: '/explore/cyberspace',
      icon: 'terminal',
    },
    {
      label: 'ROM Constructs',
      href: '/explore/constructs',
      icon: 'config',
    },
    {
      label: 'Jacking In',
      href: '/explore/jacking',
      icon: 'components',
    },
  ],
  columns: 3,
};

const mockTilesFourColumns: TilesProps = {
  items: [
    {
      label: 'Systems',
      href: '/sys/01',
      icon: 'file',
    },
    {
      label: 'Protocols',
      href: '/proto/01',
      icon: 'edit',
    },
    {
      label: 'Security',
      href: '/sec/01',
      icon: 'lock-open',
    },
    {
      label: 'Networks',
      href: '/net/01',
      icon: 'astro',
    },
  ],
  columns: 4,
};

const mockTilesResponsive: TilesProps = {
  items: [
    {
      label: 'Code Interface',
      href: '/code',
      icon: 'react',
    },
    {
      label: 'Component Library',
      href: '/components',
      icon: 'components',
    },
    {
      label: 'Design System',
      href: '/design',
      icon: 'swatches',
    },
  ],
};

const mockTilesWithSvg: TilesProps = {
  items: [
    {
      label: 'Custom Icon',
      href: '/custom',
      icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><path d="M12 6v6l4 2"></path></svg>',
    },
    {
      label: 'Archive Access',
      href: '/archive',
      icon: 'file',
    },
  ],
  columns: 2,
};

const mockTilesManyItems: TilesProps = {
  items: [
    { label: 'Wintermute', href: '/ai/wintermute', icon: 'config' },
    { label: 'Neuromancer', href: '/ai/neuromancer', icon: 'config' },
    { label: 'Flatline', href: '/ai/flatline', icon: 'config' },
    { label: 'Johnny Mnemonic', href: '/ai/mnemonic', icon: 'config' },
    { label: 'Case', href: '/ai/case', icon: 'config' },
    { label: 'Molly', href: '/ai/molly', icon: 'config' },
  ],
};

const mockTilesExternalLinks: TilesProps = {
  items: [
    {
      label: 'GitHub Repository',
      href: 'https://github.com',
      target: '_blank',
      icon: 'rocket',
    },
    {
      label: 'Documentation',
      href: 'https://docs.example.com',
      target: '_blank',
      icon: 'file',
    },
    {
      label: 'Community Discord',
      href: 'https://discord.com',
      target: '_blank',
      icon: 'discord',
    },
  ],
  columns: 3,
};

export default {
  component: Tiles,
};

/**
 * Default: Responsive tile grid without fixed columns
 * Tests automatic responsive layout
 */
export const Default = {
  args: mockTilesResponsive,
};

/**
 * TwoColumns: Fixed 2-column layout
 * Tests binary layout for feature pairs
 */
export const TwoColumns = {
  args: mockTilesTwoColumns,
};

/**
 * ThreeColumns: Fixed 3-column layout
 * Tests triplet layout for feature groups
 */
export const ThreeColumns = {
  args: mockTilesThreeColumns,
};

/**
 * FourColumns: Fixed 4-column layout
 * Tests wide multi-column layout
 */
export const FourColumns = {
  args: mockTilesFourColumns,
};

/**
 * WithCustomSvg: Tiles with custom SVG icons
 * Tests mixed icon types (string types and inline SVG)
 */
export const WithCustomSvg = {
  args: mockTilesWithSvg,
};

/**
 * ManyItems: Grid with many items
 * Tests layout with more than 6 items for responsive behavior
 */
export const ManyItems = {
  args: mockTilesManyItems,
};

/**
 * ExternalLinks: Tiles linking to external resources
 * Tests target="_blank" on tile buttons
 */
export const ExternalLinks = {
  args: mockTilesExternalLinks,
};

/**
 * SingleItem: Minimal tile with one item
 * Tests component with single content
 */
export const SingleItem = {
  args: {
    items: [
      {
        label: 'Solitary Node',
        href: '/node/01',
        icon: 'terminal',
      },
    ],
  },
};

/**
 * LongLabels: Tiles with extended text labels
 * Tests text wrapping in tiles
 */
export const LongLabels = {
  args: {
    items: [
      {
        label: 'Advanced Neural Interface Development Environment',
        href: '/advanced',
        icon: 'rocket',
      },
      {
        label: 'Distributed Systems Architecture and Design',
        href: '/distributed',
        icon: 'components',
      },
    ],
    columns: 2,
  },
};

