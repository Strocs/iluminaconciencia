import { Suspense } from 'react'
import { SectionHeading } from '@/_components/SectionHeading'
import { Breadcrumbs } from '../../_components/Breadcrumbs'
import { LatestArticles } from '../../_features/sidebar/_components/LatestArticles'
import { LatestNews } from '../../_features/sidebar/_components/LatestNews'
import { MeasurementCatalog } from './_components/MeasurementCatalog'

export default function TablaDeDatosPage() {
  return (
    <div className="grid min-w-0 grid-cols-1 gap-5">
      <div className="min-w-0">
        <Breadcrumbs
          items={[
            { label: 'Inicio', href: '/' },
            { label: 'Medición', href: '/medicion' },
            { label: 'Tabla de datos' }
          ]}
        />
        <SectionHeading
          as="h1"
          eyebrow="MEDICIÓN"
          title="Tabla de datos"
          subtitle="Red de monitoreo de calidad del cielo nocturno"
          className="max-w-6xl px-4 py-6 sm:px-6 sm:py-8"
        />
      </div>
      <div className="mx-auto grid w-full max-w-300 min-w-0 grid-cols-1 gap-12 px-4 sm:px-6">
        <Suspense fallback={<p className="text-text">Cargando puntos de medición…</p>}>
          <MeasurementCatalog />
        </Suspense>
        <aside aria-label="Noticias y artículos" className="grid grid-cols-1 items-start gap-8 sm:grid-cols-2">
          <Suspense fallback={null}>
            <LatestNews />
          </Suspense>
          <Suspense fallback={null}>
            <LatestArticles />
          </Suspense>
        </aside>
      </div>
    </div>
  )
}
