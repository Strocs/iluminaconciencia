function resolveNewsUrl(value: string | undefined, baseUrl: string): URL | undefined {
  const input = value?.trim()
  if (!input) return undefined
  try {
    return new URL(input, baseUrl)
  } catch {
    return undefined
  }
}

export function getNewsContentUrl(value: string | undefined, baseUrl: string): string | undefined {
  const url = resolveNewsUrl(value, baseUrl)
  return url && ['http:', 'https:', 'mailto:', 'tel:'].includes(url.protocol) ? url.href : undefined
}

export function getNewsMediaUrl(value: string | undefined, baseUrl: string): string | undefined {
  const url = resolveNewsUrl(value, baseUrl)
  return url && ['http:', 'https:'].includes(url.protocol) ? url.href : undefined
}

export function getNewsEmbedUrl(value: string | undefined, baseUrl: string): string | undefined {
  const valueUrl = getNewsMediaUrl(value, baseUrl)
  if (!valueUrl) return undefined

  const url = new URL(valueUrl)
  return url.protocol === 'https:' && url.hostname === 'www.youtube.com' && url.pathname.startsWith('/embed/')
    ? url.href
    : undefined
}
