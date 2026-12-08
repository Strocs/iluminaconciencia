const measurementDateFormat = new Intl.DateTimeFormat('es-CL', {
  dateStyle: 'medium',
  timeZone: 'America/Santiago'
})

export function getMeasurementPeriod(start: string | null, end: string | null) {
  if (!start || !end) return null

  const from = Date.parse(start)
  const to = Date.parse(end)
  if (!Number.isFinite(from) || !Number.isFinite(to) || from > to) return null

  return { start: from, end: to, label: measurementDateFormat.formatRange(from, to) }
}
