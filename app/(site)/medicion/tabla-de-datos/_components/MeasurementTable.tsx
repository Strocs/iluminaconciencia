import Link from 'next/link'
import { getSharedMeasurementPeriod, type MeasurementRow } from '../_utils/measurement-row'

const dateOptions = { dateStyle: 'medium', timeZone: 'America/Santiago' } as const
const dateFormat = new Intl.DateTimeFormat('es-CL', dateOptions)
const timestampFormat = new Intl.DateTimeFormat('es-CL', { ...dateOptions, timeStyle: 'short' })
const magnitudeFormat = new Intl.NumberFormat('es-CL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const statusLabels = { ON: 'En línea', OFF: 'Fuera de línea' }
const noData = 'Sin datos'

const headings = [
  'Institución o punto',
  'Localidad',
  'Comuna',
  'Región',
  'Instrumento',
  'Estado informado',
  'Escala Bortle',
  'Magnitud media (mag/arcsec²)',
  'Última actualización'
]

export function MeasurementTable({ rows }: { rows: readonly MeasurementRow[] }) {
  const sharedPeriod = getSharedMeasurementPeriod(rows)

  return (
    <div className="min-w-0 space-y-3">
      {sharedPeriod && <p className="text-sm text-text">Período de magnitud media: {dateFormat.formatRange(...sharedPeriod)}</p>}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <caption className="sr-only">Puntos de medición de la red de monitoreo</caption>
          <thead>
            <tr className="border-b border-border text-primary">
              {headings.map((heading) => (
                <th className="p-3" key={heading} scope="col">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr className="border-b border-border" key={row.id}>
                <th className="p-3 font-medium" scope="row">
                  {row.detailHref ? (
                    <Link className="text-primary underline underline-offset-4" href={row.detailHref}>
                      {row.name}
                    </Link>
                  ) : (
                    row.name
                  )}
                </th>
                <td className="p-3">{row.location ?? noData}</td>
                <td className="p-3">{row.commune ?? noData}</td>
                <td className="p-3">{row.region ?? noData}</td>
                <td className="p-3 whitespace-nowrap">{row.instrumentType}</td>
                <td className="p-3">{row.status ? statusLabels[row.status] : noData}</td>
                <td className="p-3">{row.bortleLevel ?? noData}</td>
                <td className="p-3">
                  {row.medianMagnitude === null ? noData : magnitudeFormat.format(row.medianMagnitude)}
                  {!sharedPeriod && row.medianMagnitude !== null && (
                    <span className="block text-xs text-text">
                      Período: {row.medianPeriod ? dateFormat.formatRange(...row.medianPeriod) : noData}
                    </span>
                  )}
                </td>
                <td className="p-3">
                  {row.lastUpdate === null ? (
                    noData
                  ) : (
                    <time dateTime={new Date(row.lastUpdate).toISOString()}>
                      {timestampFormat.format(row.lastUpdate)}
                    </time>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
