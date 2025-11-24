import Icon from './Icon.astro';
import type { CustomIconProps } from './icon';

/**
 * Icon Story
 * 
 * Tests Icon component with all available icon types and size variations.
 * Optimized for styling via @technosite/src/styles/global.scss and @technosite/src/styles/theme.scss
 * 
 * Icon set includes: astro, components, config, cookie, discord, drag, edit, file, lock, lock-open, react, rocket, svelte, swatches, terminal
 * 
 * Customize appearance by editing CSS variables:
 * - --color-primary: icon color
 * - Adjust responsive sizing for different breakpoints
 */

// Basic icon variants
const mockIconRocket: CustomIconProps = {
  type: 'rocket',
  size: 24,
};

const mockIconTerminal: CustomIconProps = {
  type: 'terminal',
  size: 24,
};

const mockIconConfig: CustomIconProps = {
  type: 'config',
  size: 24,
};

const mockIconLock: CustomIconProps = {
  type: 'lock',
  size: 24,
};

const mockIconLockOpen: CustomIconProps = {
  type: 'lock-open',
  size: 24,
};

const mockIconEdit: CustomIconProps = {
  type: 'edit',
  size: 24,
};

const mockIconFile: CustomIconProps = {
  type: 'file',
  size: 24,
};

const mockIconComponents: CustomIconProps = {
  type: 'components',
  size: 24,
};

const mockIconAstro: CustomIconProps = {
  type: 'astro',
  size: 24,
};

const mockIconReact: CustomIconProps = {
  type: 'react',
  size: 24,
};

const mockIconSvelte: CustomIconProps = {
  type: 'svelte',
  size: 24,
};

const mockIconSwatches: CustomIconProps = {
  type: 'swatches',
  size: 24,
};

const mockIconDiscord: CustomIconProps = {
  type: 'discord',
  size: 24,
};

const mockIconDrag: CustomIconProps = {
  type: 'drag',
  size: 24,
};

const mockIconCookie: CustomIconProps = {
  type: 'cookie',
  size: 24,
};

export default {
  component: Icon,
};

/**
 * Rocket: System deployment and launch icon
 * Tests rocket icon in standard size
 */
export const Rocket = {
  args: mockIconRocket,
};

/**
 * Terminal: Console and command-line interface icon
 * Tests terminal icon for code-related content
 */
export const Terminal = {
  args: mockIconTerminal,
};

/**
 * Config: Configuration and settings icon
 * Tests settings/config icon
 */
export const Config = {
  args: mockIconConfig,
};

/**
 * Lock: Security and encryption icon
 * Tests locked state icon
 */
export const Lock = {
  args: mockIconLock,
};

/**
 * LockOpen: Unlocked and accessible icon
 * Tests open/unlocked state icon
 */
export const LockOpen = {
  args: mockIconLockOpen,
};

/**
 * Edit: Editing and modification icon
 * Tests edit/pencil icon
 */
export const Edit = {
  args: mockIconEdit,
};

/**
 * File: Document and file icon
 * Tests file/document icon
 */
export const File = {
  args: mockIconFile,
};

/**
 * Components: UI component and module icon
 * Tests component/module icon
 */
export const Components = {
  args: mockIconComponents,
};

/**
 * Astro: Framework icon
 * Tests Astro framework icon
 */
export const Astro = {
  args: mockIconAstro,
};

/**
 * React: React framework icon
 * Tests React framework icon
 */
export const React = {
  args: mockIconReact,
};

/**
 * Svelte: Svelte framework icon
 * Tests Svelte framework icon
 */
export const Svelte = {
  args: mockIconSvelte,
};

/**
 * Swatches: Color and theme palette icon
 * Tests color palette/swatches icon
 */
export const Swatches = {
  args: mockIconSwatches,
};

/**
 * Discord: Communication platform icon
 * Tests Discord social icon
 */
export const Discord = {
  args: mockIconDiscord,
};

/**
 * Drag: Draggable and reorder icon
 * Tests drag handle icon
 */
export const Drag = {
  args: mockIconDrag,
};

/**
 * Cookie: Data and privacy icon
 * Tests cookie/data icon
 */
export const Cookie = {
  args: mockIconCookie,
};

/**
 * SmallSize: Icon in small size (16px)
 * Tests small icon variant
 */
export const SmallSize = {
  args: {
    type: 'rocket',
    size: 16,
  },
};

/**
 * LargeSize: Icon in large size (48px)
 * Tests large icon variant
 */
export const LargeSize = {
  args: {
    type: 'rocket',
    size: 48,
  },
};

/**
 * ExtraLargeSize: Icon in extra-large size (64px)
 * Tests extra-large icon variant
 */
export const ExtraLargeSize = {
  args: {
    type: 'terminal',
    size: 64,
  },
};

/**
 * WithColor: Icon with custom color
 * Tests color theming via color prop
 */
export const WithColor = {
  args: {
    type: 'rocket',
    size: 32,
    color: 'currentColor',
  },
};

/**
 * WithTheme: Icon with theme variation
 * Tests theme-aware icon rendering
 */
export const WithTheme = {
  args: {
    type: 'config',
    size: 28,
    theme: 'dark',
  },
};

