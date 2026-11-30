# Tabla de medición con catálogo real

Ruta: `/medicion/tabla-de-datos`. Aprobación: «perfecto, sí procede.»

## Specs

- **S1.** «El snapshot no es dato real, es dato mock. no debe por ningun motivo mostrarse como fallback, si cualquier inforamción de los endpoints falla, no añadimos datos ficticios, mostramos mensajes de error o de que no cargó info. Los SQC aún tienen datos mock. La tabla deberíá mostrar información detallada de los puntos reales, no el snapshot (omite SQC por ahora, pero no es una regla de negocio)».
- **S2.** «bien, entonces confirmo que lo dejemos como magnitud media. Complementa la lista entonces con la mayor cantidad de datos útiles posibles.»
- **S3.** Propuesta aprobada: «**«Magnitud media»** mostrará `median_magnitude` con dos decimales, sin recalcularlo». «Si el período de magnitud media es común, lo mostraría **una sola vez encima de la tabla**. Si varía por estación, iría junto al valor de cada fila». Vista principal: «Institución o punto, con enlace a la ficha si existe», «Localidad, comuna y región», «Tipo de instrumento y estado informado», «Escala Bortle», «Magnitud media y período de referencia», «Última actualización». Datos técnicos: «Última magnitud informada», «Última temperatura ambiente y del cielo», «Coordenadas», «Financiamiento, cuando esté informado».
- **S4.** «actualmente es sólo uan tabla simple, necesitamos más funcionalidad en ella, ordenar por columnas, filtros, navegación horizontal ante overflow x».
- **S5.** Propuesta aprobada: «**Orden por columna:** encabezados que alternan ascendente y descendente, con un indicador visible y accesible. Por defecto, orden alfabético por institución. Números y fechas se ordenan por su valor, no por el texto formateado; las celdas sin datos quedan al final.» «**Filtros combinables:** búsqueda por institución, localidad o comuna, sin exigir tildes; filtros por región, tipo, estado y Bortle. Mostraría **«N de M puntos»** y un botón **«Limpiar filtros»**. «Sin coincidencias» sería distinto de «No se pudo cargar la tabla».»
- **S6.** Propuesta aprobada: «una sola tabla con una vista principal y un control «Mostrar datos técnicos»». «**Desplazamiento horizontal:** solo se desplaza la tabla, no la página. Mantendría el gesto táctil y la barra nativa, con botones **«Desplazar a la izquierda»** y **«Desplazar a la derecha»** cuando haya columnas fuera de vista. En pantallas con espacio suficiente, fijaría la columna de institución para no perder de vista a qué punto pertenece cada dato.»
- **S7.** Propuesta aprobada: «una sola consulta al catálogo»; «Sin consultas por fila, sin paginación para el volumen actual y sin usar el mock como respaldo. Si falla el catálogo, se muestra el error sin filas ficticias; si falta un dato en una estación real, solo esa celda dice **«Sin datos»**.» «Si la lista válida está vacía, mostrar «No hay puntos de medición disponibles»». «Dejaría la foto en la ficha y no mostraría campos como frecuencia o `solar` hasta confirmar qué significan. Tampoco agregaría conteos, porcentajes, desviación estándar ni estadísticas de cielos despejados: no están disponibles en el catálogo consultado.»
- **S8.** «Retirar `getPoints()`, su tipo y el snapshot mock. Confirmé que la tabla es su único consumidor. También corregiría los textos de `/medicion` que prometen consultar registros y la documentación que todavía describe el snapshot como fuente.» «El plan se limita a la tabla y a los textos que la describen; **no cambia el mapa ni la agrupación**.»
- **S9.** «No consideramos tests». `AGENTS.md`: «DONT write tests.» y «DONT do visual verification with playwright unless user tells you to do so.»

## Tasks

- T1 — Catálogo, filas y estados de servidor · S1–S3, S7–S9 · writer → checks → verify → revisión nativa cerrada · commit `f4c2a2d`.
- T2 — Orden, filtros, datos técnicos y desplazamiento · S2–S7, S9 · writer → checks · en curso; commit pendiente.
- T3 — Retiro del snapshot legado sin consumidores · S1, S8, S9 · inline → verificación de referencias · commit pendiente.

## Log

- L1 — «perfecto, sí procede.»
- L2 — «bien, entonces confirmo que lo dejemos como magnitud media. Complementa la lista entonces con la mayor cantidad de datos útiles posibles. Además debemos traajr sobre la UI de la tabla, actualmente es sólo uan tabla simple, necesitamos más funcionalidad en ella, ordenar por columnas, filtros, navegación horizontal ante overflow x».
- L3 — Base `2d6db96`; las modificaciones preexistentes de `package.json` y `pnpm-lock.yaml` están fuera de alcance. Consulta pública observada: 37 TESS, 10/10 filas de la captura coinciden al formatear `median_magnitude` a dos decimales. Los tres campos de última telemetría aparecen en el payload del catálogo; el DAL actual no los proyecta en la lista. El borrado del JSON (648 líneas) se separa del cambio funcional.
- L4 — T1: lint, typecheck y `git diff --check` con salida 0; cinco escenarios HTTP confirmaron una consulta, períodos y estados sin mock; la corrección de S3 muestra `0,00` en tabla sin modificar la ficha. La revisión independiente corroboró el cambio y la comparación acotada frente a `2d6db96` preservó ocho escenarios del DAL. El build anterior a esa corrección pasó; se repetirá para el conjunto final. Riesgo 3: validación de instrumentos compartida.
- L5 — `f4c2a2d`: revisión nativa aprobada y reconocida (`review-e3377ad638df32f5`). Avisos no bloqueantes para seguimiento separado: fechas sin hora en el catálogo (R3-001) y diagnóstico de fallos del catálogo en el log (R4-001).
- L6 — T2: typecheck, lint del alcance y `git diff --check` pasaron. Chromium instalado verificó el orden con teclado, filtros combinados, conteo y reinicio, datos técnicos (incluye temperatura cero) y scroll local a 420 px; la primera columna quedó fija con ancho suficiente. Se corrigió una diferencia de hidratación al preparar las etiquetas localizadas en el servidor; la última ejecución no reportó errores de consola. Sin capturas visuales ni archivos de tests.
