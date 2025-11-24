import type { Snippet } from 'svelte'

import type { AuthorProps } from '@components/Author/author'
import type { BlogCardProps } from '@components/BlogCard/blogCard'
import type { HeroProps } from '@components/Hero/hero'
import type { LayoutProps } from '@layouts/layout'
import type { TilesProps } from '@components/Tiles/tiles'

export type BlogProps = {
    layout: LayoutProps
    hero?: HeroProps
    tilesTitle?: string | null
    tiles?: TilesProps
    postsTitle?: string | null
    posts?: BlogCardProps[]
    recommendedTitle?: string | null
    recommended?: BlogCardProps[]
    authorTitle?: string
    author?: AuthorProps
    [key: string]: any
}

export type SvelteBlogProps = {
    children?: Snippet
} & BlogProps

export type ReactBlogProps = {
    children?: React.ReactNode
} & BlogProps
