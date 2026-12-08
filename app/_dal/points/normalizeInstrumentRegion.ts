export function normalizeInstrumentRegion(region: string | null) {
  return (
    region
      ?.trim()
      .replace(/^regi[oó]n de\s+/i, '')
      .replace(/^acatama$/i, 'Atacama')
      .replace(/^valpara[ií]so$/i, 'Valparaíso') || null
  )
}
