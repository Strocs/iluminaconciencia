import { z } from 'zod'
import { createSlug } from '@/_utils/createSlug'
import { formatPublishedAt } from '@/_utils/formatPublishedAt'

const newsApiItemSchema = z.object({
  id: z.int().positive(),
  titulo: z.string().refine((value) => value.trim().length > 0),
  resumen: z.string(),
  fecha: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/)
    .refine((value) => Number.isFinite(Date.parse(value))),
  cuerpo: z.string(),
  imagen: z.url().nullable(),
  mostrar: z.boolean(),
  mostrar_principal: z.boolean()
})

export const newsResponseSchema = z.array(newsApiItemSchema).transform((items, ctx) => {
  const visibleTitles = items.map((item) => (item.mostrar ? createSlug(item.titulo) : null))
  const titles = new Set<string>()
  const repeatedTitles = new Set<string>()
  for (const title of visibleTitles) {
    if (!title) continue
    if (titles.has(title)) repeatedTitles.add(title)
    titles.add(title)
  }

  return items.flatMap((item, index) => {
    const titleSlug = visibleTitles[index]
    if (titleSlug === null) return []

    if (!titleSlug) {
      ctx.addIssue({
        code: 'custom',
        path: [index, 'titulo'],
        message: 'Noticias title must produce a non-empty slug'
      })
      return []
    }

    let slug = titleSlug
    if (repeatedTitles.has(titleSlug)) {
      slug = `${titleSlug}-${item.id}`
      // A literal title owns its normalized slug; title normalization never emits consecutive hyphens.
      if (titles.has(slug)) slug = `${titleSlug}--${item.id}`
    }

    return [
      {
        id: item.id,
        slug,
        title: item.titulo,
        description: item.resumen,
        publishedAt: item.fecha,
        publishedAtLabel: formatPublishedAt(item.fecha),
        image: item.imagen ? { url: item.imagen, alt: item.titulo } : null,
        body: item.cuerpo
      }
    ]
  })
})
