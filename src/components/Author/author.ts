import type { AvatarProps, CardProps } from 'webcoreui/astro'

import type { SocialsProps } from '@components/Socials/socials'

export type AuthorProps = {
    name: string
    role: string
    description: string
    socials?: SocialsProps
    img: {
        src: string
    } & Omit<AvatarProps, 'img'>
} & CardProps
