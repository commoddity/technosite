import type { Post } from '@/lib/directus';

export interface FloatingMenuProps {
    posts: Post[];
    position?: 'left' | 'right' | 'top' | 'bottom';
    currentSlug?: string;
    id?: string;
    className?: string;
    defaultOpen?: boolean;
}

