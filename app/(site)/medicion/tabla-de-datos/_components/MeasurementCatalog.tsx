import { getInstruments } from '@/_dal/points/getInstruments'
import { prepareMeasurementRows } from '../_utils/prepare-measurement-rows'
import { MeasurementTable } from './MeasurementTable'

export async function MeasurementCatalog() {
  const instruments = await getInstruments().catch(() => {
    console.warn('Instruments catalog unavailable for the measurement table')
    return null
  })

  if (instruments === null) return <p className="text-text">No se pudo cargar la tabla</p>
  if (instruments.length === 0) return <p className="text-text">No hay puntos de medición disponibles</p>

  return <MeasurementTable rows={prepareMeasurementRows(instruments)} />
}
