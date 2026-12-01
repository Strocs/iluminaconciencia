import type { MeasurementRow } from './measurement-row'
import { statusLabels } from './measurement-table'

type ExportValue = string | number | null

const columns: readonly {
  label: string
  printLabel?: string
  value: (row: MeasurementRow) => ExportValue
}[] = [
  { label: 'Institución o punto', value: ({ name }) => name },
  { label: 'Localidad', value: ({ location }) => location },
  {
    label: 'Magnitud media (mag/arcsec²)',
    printLabel: 'Mag. media (mag/arcsec²)',
    value: ({ medianMagnitude }) => medianMagnitude
  },
  { label: 'Bortle', value: ({ bortleLevel }) => bortleLevel },
  {
    label: 'Período de magnitud media',
    printLabel: 'Período · mag. media',
    value: ({ medianPeriod }) => medianPeriod?.label ?? null
  },
  { label: 'Estado', value: ({ status }) => (status === null ? null : statusLabels[status]) },
  { label: 'Instrumento', value: ({ instrumentType }) => instrumentType },
  {
    label: 'Temperatura ambiente (°C)',
    printLabel: 'T. ambiente (°C)',
    value: ({ ambientTemperature }) => ambientTemperature
  },
  { label: 'Temperatura del cielo (°C)', printLabel: 'T. cielo (°C)', value: ({ skyTemperature }) => skyTemperature },
  {
    label: 'Última magnitud (mag/arcsec²)',
    printLabel: 'Últ. mag. (mag/arcsec²)',
    value: ({ lastMagnitude }) => lastMagnitude
  },
  { label: 'Última actualización', printLabel: 'Últ. actualización', value: ({ labels }) => labels.lastUpdate },
  { label: 'Comuna', value: ({ commune }) => commune },
  { label: 'Región', value: ({ region }) => region },
  { label: 'Latitud (°)', value: ({ latitude }) => latitude },
  { label: 'Longitud (°)', value: ({ longitude }) => longitude },
  { label: 'Financiamiento', value: ({ funding }) => funding }
]

function formatNumber(value: number) {
  return String(value).replace('.', ',')
}

function encodeCsvCell(value: ExportValue) {
  if (value === null) return ''
  if (typeof value === 'number') return formatNumber(value)
  // Keep text fields from being interpreted as spreadsheet formulas.
  const text = /^(?:[\t\r\n]|\s*[=+@-])/.test(value) ? "'" + value : value
  return '"' + text.replaceAll('"', '""') + '"'
}

export function downloadMeasurementCsv(rows: readonly MeasurementRow[]) {
  const header = columns.map(({ label }) => encodeCsvCell(label)).join(';')
  const records = rows.map((row) => columns.map(({ value }) => encodeCsvCell(value(row))).join(';'))
  const file = new Blob(['\uFEFF', [header, ...records].join('\r\n'), '\r\n'], { type: 'text/csv;charset=utf-8' })
  const href = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = href
  link.download = 'estaciones-iluminaconciencia.csv'
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(href), 1000)
}

const printStyles = `
  @page { size: A4 landscape; margin: 12mm; }
  * { box-sizing: border-box; }
  body { margin: 0; color: #151515; font: 9pt/1.35 system-ui, sans-serif; }
  h1 { margin: 0 0 .25rem; font-size: 18pt; }
  p { margin: 0 0 .75rem; }
  table { width: 100%; table-layout: fixed; border-collapse: collapse; text-align: left; font-size: 8pt; }
  thead { display: table-header-group; }
  tr { break-inside: avoid; }
  th, td { padding: .2rem; border: 1px solid #aaa; vertical-align: top; overflow-wrap: anywhere; }
  thead th { font-weight: 700; }
  thead th:first-child { width: 13%; }
  thead th:last-child { width: 9%; }
`

export function openMeasurementPrintView(rows: readonly MeasurementRow[]) {
  const view = window.open('', '_blank', 'popup')
  if (!view) return false
  view.opener = null

  const doc = view.document
  doc.documentElement.lang = 'es-CL'
  doc.title = 'Estaciones de medición · IluminAconciencia'
  const style = doc.createElement('style')
  style.textContent = printStyles
  doc.head.append(style)

  const heading = doc.createElement('h1')
  heading.textContent = 'Estaciones de medición'
  const count = doc.createElement('p')
  count.textContent = rows.length === 1 ? '1 estación' : String(rows.length) + ' estaciones'
  const table = doc.createElement('table')
  const header = table.createTHead().insertRow()
  for (const { label, printLabel } of columns) {
    const cell = doc.createElement('th')
    cell.scope = 'col'
    cell.textContent = printLabel ?? label
    header.append(cell)
  }
  const body = table.createTBody()
  for (const row of rows) {
    const record = body.insertRow()
    columns.forEach(({ value }, index) => {
      const cell = doc.createElement(index === 0 ? 'th' : 'td')
      if (index === 0) cell.scope = 'row'
      const field = value(row)
      cell.textContent = typeof field === 'number' ? formatNumber(field) : (field ?? 'Sin datos')
      record.append(cell)
    })
  }

  doc.body.replaceChildren(heading, count, table)
  view.focus()
  view.print()
  return true
}
