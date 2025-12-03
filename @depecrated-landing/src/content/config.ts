import { defineCollection, z } from 'astro:content'

const blog = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string().max(60, 'Title should be 60 characters or less'),
    description: z.string(),
    date: z.coerce.date(),
    tags: z.array(z.string()).optional().default([]),
    image: z.string().optional(),
    authors: z.array(z.string()).optional().default(['Lexa Team']),
    draft: z.boolean().optional().default(false),
  }),
})

export const collections = {
  blog,
}
