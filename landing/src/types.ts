export interface Site {
  title: string
  description: string
  href: string
  author: string
  locale: string
  featuredPostCount: number
  postsPerPage: number
}

export interface SocialLink {
  href: string
  label: string
}

export interface IconMap {
  [key: string]: string
}

export interface BlogPost {
  title: string
  description: string
  date: Date
  tags?: string[]
  image?: string
  authors?: string[]
  draft?: boolean
}

export interface Author {
  name: string
  bio?: string
  avatar?: string
  social?: SocialLink[]
}
