import type { MeasurementRow } from './measurement-row'

export const statusLabels = { ON: 'En línea', OFF: 'Fuera de línea' }

export const filterFields = [
  ['region', 'Región'],
  ['status', 'Estado'],
  ['bortleLevel', 'Bortle'],
  ['instrumentType', 'Fotómetro']
] as const

type FilterField = (typeof filterFields)[number][0]
export type MeasurementFiltersState = Record<FilterField | 'query', string>
export type MeasurementSortKey = Exclude<keyof MeasurementRow, 'id' | 'detailHref' | 'labels'>
export type MeasurementSort = { key: MeasurementSortKey; direction: 'ascending' | 'descending' }

export const emptyFilters: MeasurementFiltersState = {
  query: '',
  region: '',
  instrumentType: '',
  status: '',
  bortleLevel: ''
}

export const defaultSort: MeasurementSort = { key: 'name', direction: 'ascending' }

const collator = new Intl.Collator('es-CL', { sensitivity: 'base' })

function compare(a: string | number, b: string | number) {
  return typeof a === 'number' && typeof b === 'number' ? a - b : collator.compare(String(a), String(b))
}

function normalizeSearch(value: string) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}

export function getFilterOptions(rows: readonly MeasurementRow[], field: FilterField) {
  return [...new Set(rows.map((row) => row[field]).filter((value) => value !== null))].sort(compare).map((value) => ({
    value: String(value),
    label: field === 'status' && (value === 'ON' || value === 'OFF') ? statusLabels[value] : String(value)
  }))
}

export function getVisibleMeasurementRows(
  rows: readonly MeasurementRow[],
  filters: MeasurementFiltersState,
  { key, direction }: MeasurementSort
) {
  const query = normalizeSearch(filters.query.trim())

  return rows
    .filter(
      (row) =>
        (!query ||
          [row.name, row.location, row.commune].some((value) => value && normalizeSearch(value).includes(query))) &&
        filterFields.every(([field]) => !filters[field] || String(row[field]) === filters[field])
    )
    .sort((a, b) => {
      const order = direction === 'ascending' ? 1 : -1
      if (key === 'medianPeriod') {
        const left = a.medianPeriod
        const right = b.medianPeriod
        if (left === null) return right === null ? 0 : 1
        if (right === null) return -1
        return (left.start - right.start || left.end - right.end) * order
      }
      const left = key === 'status' && a.status ? statusLabels[a.status] : a[key]
      const right = key === 'status' && b.status ? statusLabels[b.status] : b[key]
      if (left === null) return right === null ? 0 : 1
      if (right === null) return -1
      return compare(left, right) * order
    })
}
