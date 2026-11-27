import 'server-only'
import type { getInstruments } from './getInstruments'

type Instrument = Awaited<ReturnType<typeof getInstruments>>[number]

export function getInstrumentRoutes(instruments: Instrument[]) {
  const routes = new Map<
    string,
    { instrument: Instrument; params: { instrumento: string; punto: string }; href: string } | null
  >()

  for (const instrument of instruments) {
    const instrumento = instrument.instrumentType.toLowerCase()
    const punto = instrument.name
      .normalize('NFD')
      .replace(/\p{M}/gu, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
    if (!punto) continue

    const href = `/medicion/${instrumento}/${punto}`
    if (routes.has(href)) {
      if (routes.get(href) !== null) console.warn(`Ambiguous instrument route: ${href}`)
      routes.set(href, null)
      continue
    }

    routes.set(href, { instrument, params: { instrumento, punto }, href })
  }

  return [...routes.values()].filter((route) => route !== null)
}
