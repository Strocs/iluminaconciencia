# Datos, caché y revalidación

Los componentes de servidor consultan el DAL; este valida y prepara la respuesta de la API. La caché permite reutilizar los resultados sin consultar el backend por cada visita.

[Volver al README](../../README.md) · [Arquitectura](../architecture.md)

## Agregar una consulta

1. Ubicar el DAL junto a su consumidor; si varias rutas lo comparten, en su ancestro común más cercano. Noticias y artículos usan `app/_dal/` porque también los consumen la portada y los sidebars.
2. Obtener la URL base mediante [`getApiBaseUrl()`](../../app/_dal/api.ts), sin duplicar hosts.
3. Validar la respuesta con un schema de Zod, derivar sus tipos y preparar los datos y formatos que consume la presentación.
4. Consultar desde el componente servidor que muestra esos datos, sin un wrapper dedicado únicamente a reenviar props.
5. Si el contenido es cacheable, definir su tiempo de vida y tag de forma explícita. La invalidación mediante el webhook requiere añadir también el tag al registro permitido de la [API de revalidación](api.md).

## Prerenderizado y contenido nuevo

`generateStaticParams()` indica qué URLs conocidas se preparan durante el build. No se vuelve a ejecutar al invalidar un tag y no impide por sí solo resolver URLs nuevas en runtime. Noticias obtiene su lista desde `getNews()`; después de publicar contenido, esa lista debe actualizarse para encontrar el nuevo slug.

El proyecto usa Cache Components. Si se declara `generateStaticParams()`, la versión actual requiere al menos un parámetro durante el build: una lista vacía necesita tratamiento específico. Las opciones de caché dependen de la versión instalada de Next.

## Noticias: API y caché

Configuración de `API_BASE_URL` en `.env.local` para desarrollo y en el entorno de build y ejecución del despliegue:

```dotenv
API_BASE_URL=https://iluminaconciencia.userena.digital/api/v1/
```

El DAL consulta `noticias/?format=json` y usa el schema de Zod en `app/_dal/news/schemas/` para validar y transformar la respuesta; los tipos se derivan del schema. No hay un mapper separado ni un snapshot de respaldo. La API debe estar disponible durante el build, que genera las rutas de detalle.

- **Caché:** tag `noticias`, revalidación SWR a los 7 días y expiración a los 30 días totales; el router cliente puede reutilizar el resultado durante 5 minutos.
- **Eventos:** `POST /api/revalidate` permite expirar los datos del tag `noticias` sin servir el valor anterior en la siguiente lectura. El endpoint es público y no tiene autenticación por decisión de esta etapa; ver el contrato y sus límites en la [guía de la API](api.md).
- **Límites:** la revalidación necesita una lectura; no es un cron ni garantiza frescura semanal si la API falla. La caché en memoria puede perderse con reinicios o despliegues.
- **Presentación:** se respeta `mostrar`, se ignora `mostrar_principal` y se ordena por fecha descendente. Home muestra las últimas 3 noticias y el sidebar las últimas 5.
- **Identidad:** ID de la base de datos recibido en `id` desde la API, validado como entero positivo obligatorio; URL con título normalizado sin timestamp. Las colisiones entre noticias visibles se resuelven en orden de respuesta con sufijos incrementales `-2`, `-3`, etc., saltando los slugs ya ocupados, sin solicitudes adicionales. Cambiar el título o el orden de entrada puede reasignar slugs existentes. Las URLs anteriores con timestamp no tienen redirección.
- **Contenido y fechas:** el detalle procesa únicamente `cuerpo` con la sanitización existente. Los enlaces relativos usan el origen configurado de la API, sin inventar URLs de detalle. La fecha conserva el offset recibido; el DAL entrega también `publishedAtLabel` con el formato visible existente, sin convertir de nuevo su hora chilena ni agregar un polyfill.

Los errores HTTP, timeouts y respuestas inválidas se propagan: no se sustituyen por una lista vacía ni por un snapshot.

## Artículos: API y fechas

El DAL consulta `articulos/?format=json` con la misma variable `API_BASE_URL` de noticias. El schema de Zod en `app/_dal/articles/schemas/` valida `id` como entero positivo, `titulo` no vacío, `fecha` como fecha ISO exacta (`YYYY-MM-DD`) y `archivo` como URL HTTP/HTTPS. Los tipos se derivan del schema; el snapshot anterior deja de ser una fuente de datos y no se usa como respaldo.

- **Datos:** se conserva la ID de la base de datos y la fecha completa; `archivo` es el destino de la publicación. Como el endpoint no entrega imagen, `image` es `null`.
- **Caché:** tag `articulos`, revalidación SWR a los 7 días, expiración a los 30 días y reutilización cliente durante 5 minutos. El timeout de consulta es de 10 segundos; los errores HTTP, de red y de validación se propagan.
- **Presentación:** orden por fecha descendente; home muestra las últimas 3 publicaciones y el sidebar las últimas 5. El DAL entrega `publishedAtLabel` con solo mes y año, por ejemplo `junio del 2023`; las tarjetas reciben ese texto ya preparado y mantienen `2023-06-01` en el atributo `datetime`. No se altera el formato de noticias ni el del resumen del mapa.
- **Meses:** el mapeo existente se comparte desde `app/_utils/months.ts`; [`formatMonthYear()`](../../app/_utils/months.ts) lo reutiliza sin convertir zonas horarias. Ambos DAL entregan sus etiquetas listas para mostrar: las páginas y `PublicationCard` no eligen ni ejecutan formatos.

## Publicaciones en barras laterales

Cada bloque de noticias o artículos de la barra lateral gestiona por separado los fallos de su consulta. Si la consulta falla, el bloque informa que no pudo cargar las publicaciones sin interrumpir el contenido principal, la navegación de la barra ni el otro bloque. Una respuesta vacía válida conserva el mensaje de ausencia de publicaciones. Este manejo no modifica el DAL, la caché ni las consultas del contenido principal.

## Instrumentos: catálogo y consulta por ID

El DAL [`getInstruments.ts`](../../app/_dal/points/getInstruments.ts) consulta `instruments/?format=json` con `API_BASE_URL`. La API devuelve una lista de TESS-W y TESS-4C sin paginación observada; `TESS4C` se normaliza a `TESS-4C`. El esquema valida los campos consumidos y descarta los de contacto y otros campos no utilizados.

| Lectura                          | Identidad de caché          | Tag                    |
| -------------------------------- | --------------------------- | ---------------------- |
| `getInstruments()`               | Catálogo sin filtros        | `instruments`          |
| `getInstrumentById('stars1496')` | ID pasado a `?id=stars1496` | `instrument:stars1496` |

La consulta individual espera una lista de un solo elemento con el mismo ID y devuelve `null` ante `404`. Cada lectura usa `cacheLife('hours')`: 5 minutos de reutilización en el router cliente, revalidación en segundo plano a partir de 1 hora y expiración a partir de 1 día. El timeout de la API es de 10 segundos. Los tags son independientes y no están habilitados en el webhook público.

## Instrumentos: rutas de detalle

Las fichas usan `/medicion/<instrumento>/<punto>`: `tess-w` o `tess-4c` seguido del nombre del catálogo en minúsculas, sin tildes y separado por guiones. El mapa y la tabla construyen sus enlaces con la misma regla que usa la ficha. El ID `stars…` no forma parte de la URL y las rutas anteriores no redirigen.

Si dos instrumentos del mismo tipo generan el mismo nombre de ruta, la ficha ambigua no se publica ni recibe enlaces. Un cambio de nombre en el catálogo puede cambiar la URL.

La ficha resuelve la ruta con el catálogo y consulta los datos ampliados con `getInstrumentById()`. Si la consulta individual no está disponible, conserva el resumen del catálogo sin foto ni últimas lecturas. La foto se muestra solo si la API entrega una URL HTTPS del bucket de fotografías de estaciones; su carga no pasa por el optimizador de imágenes del servidor. La última actualización se presenta en hora de Chile continental y la mediana con su periodo, separada de la última lectura informada. No se generan gráficas ni se muestran datos de contacto.

## Tabla de medición

La tabla de `/medicion/tabla-de-datos` usa una sola lectura de `getInstruments()`, sin consultas por fila, paginación ni datos de demostración. Si el catálogo falla, se muestra un mensaje de error; una lista válida sin instrumentos muestra «No hay puntos de medición disponibles». Los campos sin valor de un punto real se muestran como «Sin datos».

«Localidad» corresponde a `location` y «Comuna» a `commune`. «Magnitud media» es la etiqueta de la tabla para `median_magnitude`: se presenta con dos decimales, sin recalcularla ni atribuirle una fórmula. La tabla conserva también el cero cuando el catálogo lo informa; la ficha y el mapa mantienen su tratamiento actual de ese valor. El período se presenta una sola vez si todas las magnitudes mostradas comparten el mismo intervalo válido; en otro caso, se indica junto a cada magnitud. La última actualización se presenta en hora de Chile continental.

El orden inicial es alfabético por institución. Los encabezados alternan el sentido del orden y los datos ausentes quedan al final en ambos sentidos. La búsqueda por institución, localidad o comuna ignora las tildes y se combina con los filtros de región, instrumento, estado y Bortle. Los filtros encabezan la barra lateral, antes de las últimas noticias y artículos. En pantallas estrechas, el botón «Filtros» junto al contador abre ese mismo panel. El contador indica cuántos puntos coinciden del total; «Sin coincidencias» no implica un fallo del catálogo. «Limpiar filtros» conserva el orden vigente.

Las 15 columnas se muestran en una sola tabla agrupada. Las coordenadas, el financiamiento y la telemetría disponible en el catálogo (`last_magnitude`, `last_ambient_temperature`, `last_sky_temperature`) están siempre visibles como columnas, sin un selector adicional. La página conserva su desplazamiento vertical natural. Si hay desbordamiento horizontal, se muestra una sola barra nativa al pie de la tabla. La barra se mantiene en el borde inferior de la ventana mientras la tabla se desplaza por ella y queda debajo de la última fila al llegar al final. La posición se sincroniza con el desplazamiento horizontal de la tabla por gesto táctil o teclado. La columna de institución permanece fija al desplazarse horizontalmente cuando el ancho disponible lo permite. La tabla no presenta series históricas ni conteos de registros.

## Mapa: agrupaciones procesadas en servidor

El DAL local [`getMapData()`](../../app/_features/map/_dal/getMapData.ts) usa el catálogo como única fuente para los marcadores y las fichas TESS. Añade las cámaras SQC de demostración, que todavía no tienen una fuente remota. Si el catálogo no se puede leer o validar, el mapa muestra solo las demostraciones SQC; no sustituye los TESS por el snapshot. Los enlaces del mapa se resuelven con el catálogo, al igual que los de la tabla.

- **Resultado cacheado:** marcadores y grupos geográficos preparados con `use cache`; `cacheLife({ stale: 300, revalidate: 604800, expire: 2592000 })`. Los marcadores proyectados y la tolerancia son argumentos de la función cacheada: si cambian, no reutilizan una agrupación incompatible. Next incluye también la identidad del build.
- **Agrupación:** tolerancia inclusiva de 5 metros entre todos los integrantes, orden por ID y asignación al primer grupo compatible. No se unen cadenas transitivas cuyo diámetro exceda 5 metros ni se modifican las coordenadas originales. Una coincidencia de cuatro integrantes compatibles produce un error explícito con sus IDs; no se trunca la fuente ni se inventa una presentación para más de tres.
- **Cliente:** filtra integrantes de grupos ya preparados, sin calcular distancias ni reagrupar. Dos o tres visibles conservan composición; uno recupera el marcador individual; cero eliminan el marcador y cierran su panel. El contador cuenta instrumentos, no grupos; SQC no participa del filtro Bortle.
- **Vigencia:** la caché del catálogo se gestiona por separado de la agrupación. Las demostraciones SQC se actualizan mediante despliegue.

La composición, selección y accesibilidad del panel se describen en el [módulo del mapa](../../app/_features/map/README.md). Lint, typecheck y build no sustituyen la revisión visual ni de interacción, que corresponde al usuario.

## API de revalidación por tags

El backend puede avisar cambios enviando `POST /api/revalidate` con un tag permitido. Next expira los datos asociados; la siguiente lectura obtiene una respuesta fresca del backend. No hace falta reconstruir el sitio por cada cambio.

El contrato completo, ejemplos de llamadas, respuestas, logs, límites y pasos para **agregar tags o nuevos endpoints** están en la [guía de la API](api.md). La revalidación temporal sigue siendo un respaldo si se pierde el aviso; no garantiza frescura si la API falla.
