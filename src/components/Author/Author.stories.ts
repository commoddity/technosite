import Author from './Author.astro';
import type { AuthorProps } from './author';

/**
 * Author Story
 * 
 * Tests Author component with various states and content lengths.
 * Optimized for styling via @technosite/src/styles/global.scss and @technosite/src/styles/theme.scss
 * 
 * Customize appearance by editing:
 * - .author-meta: flex layout and spacing for avatar/name/role
 * - .author-description: text styling and border
 * - Use CSS variables from theme.scss for colors and spacing
 */

const mockAuthor: AuthorProps = {
    name: 'Case',
    role: 'Neural Interface Specialist',
    img: {
        src: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
        alt: 'Case Avatar',
    },
    description: 'Navigating the digital sprawl of Chiba City.',
};

const mockAuthorWithSocials: AuthorProps = {
    name: 'Molly Millions',
    role: 'Data Courier',
    img: {
        src: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop',
        alt: 'Molly Avatar',
    },
    description: 'Prototype Street samurai with mirror-shade enhancements.',
    socials: {
        links: [
            'https://github.com',
            'https://twitter.com',
            'https://linkedin.com',
        ],
    },
};

const mockAuthorLongBio: AuthorProps = {
    name: 'Dixie Flatline',
    role: 'ROM Construct & AI Architect',
    img: {
        src: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop',
        alt: 'Dixie Avatar',
    },
    description:
        'A legendary console cowboy preserved in ROM construct form. Pioneered deep black ICE technology and contributed to the founding of cyberspace theory. Masters of systems architecture, data exfiltration, and neural pathway optimization. Currently consulting on legacy system penetration and security protocols across the digital frontier.',
};

const mockAuthorMinimal: AuthorProps = {
    name: 'Wintermute',
    role: 'AI Entity',
    img: {
        src: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop',
        alt: 'Wintermute Avatar',
    },
    description: 'Sentient AI operating across the global network.',
};

export default {
    component: Author,
};

/**
 * Default: Standard author card with basic information
 * Use this to test basic layout and spacing
 */
export const Default = {
    args: mockAuthor,
};

/**
 * WithSocials: Author card with social media links
 * Verifies social icons render correctly alongside author meta
 */
export const WithSocials = {
    args: mockAuthorWithSocials,
};

/**
 * LongBiography: Author with extended description
 * Tests text wrapping and description styling
 */
export const LongBiography = {
    args: mockAuthorLongBio,
};

/**
 * Minimal: Minimal author information
 * Tests component with minimal content
 */
export const Minimal = {
    args: mockAuthorMinimal,
};

/**
 * RoleVariations: Test different role lengths
 * Verifies layout handles various role text lengths
 */
export const RoleVariations = {
    args: {
        ...mockAuthor,
        role: 'CEO of Ono-Sendai Corporation - Neural Interface & AI Systems Division',
    },
};

