# Solvo Platform UI — Fase 2.1 (prototipo)

Versión de la Fase 2 (`solvo-platform-ui-release-4`) con lo que se refinó después de lo que quedó en las HUs y en las respuestas al equipo de desarrollo en ADO: la nueva forma de Settings › Triggers (pestañas General y Services) y los ajustes de la integración de los servicios del motor con Solvo Platform (FPEM-11, Integración E2E de servicios y Solvo Platform). La Fase 2 sigue publicada como la revisa QA.

Prototipo navegable de Solvo Sales Platform sobre **Prospect Engine Modular** (épica PEM del vault, `epics/prospect-engine-modular-mvp`): el motor de prospección como servicios independientes que combina la configuración de cada trigger. Es un fork de Release 3 (HTML + CSS + JS sin build; estado en memoria y `localStorage`, con las mismas claves que la Fase 2: abrir una versión después de la otra vuelve a sembrar los datos de ejemplo). La épica de la plataforma es `epics/solvo-platform-release-4`.

## Qué cambia respecto de la Fase 2

| Lugar | Cambio | HU |
|---|---|---|
| Settings › Triggers | General con zona horaria, países en tarjetas compactas y sin el resumen de etapas; lo que busca un programado lo dicen sus servicios de vacantes (por términos y ciudades, o por empresa: Indeed · Oxylabs y LinkedIn · Apify de Clientes actuales); sin pestaña Countries. Services como secuencia por etapa, con los servicios de cada país en tarjetas con logos, el «+» para el respaldo y la condición fija por etapa. | HUSPL-2.1 |
| Todas las páginas | Sin notas, etiquetas ni pistas que no son parte de la funcionalidad (por ejemplo, «To confirm» en los roles de decisor) | — |
| Settings › Services | Catálogo de solo lectura por etapa, «portal · proveedor» con logos, un solo servicio de IA; sin el envío de correo frío, que está suspendido | FPEM-11 |
| Settings › Prompts by country | Cada prompt con su uso; versiones que se consultan y se restauran | FPEM-11 |
| Open Positions | Job portal, el portal en que se publicó, sin el proveedor; tarjeta sin trigger ni fuentes; «Not contacted»; en el archivo de posiciones, «Fuente» trae el portal | FPEM-11 |
| Detalle de vacante | Cabecera sin repetir Info; Job portal en lugar del bloque de fuentes; historial sin el servicio | FPEM-11 |
| Companies | Tarjeta sin trigger; archivo de contactos con el portal de cada vacante, sin proveedores | FPEM-11 |
| Ficha de empresa | Cabecera e Info sin repetirse; sin proveedores en la ficha, el historial ni los decisores; posiciones sin línea de origen | FPEM-11 |

## Qué cambia respecto de Release 3

| Página | Cambio |
|---|---|
| `open-positions.html` | Filtro rápido por país (por defecto EE. UU. + España; los países de contratación se ven cambiándolo). Locations, en la barra (al lado de País, con desplegable y buscador) y en Filtros (acordeón por país, con buscador y 20 por página; marcar en una página no suelta lo elegido en otra): estados, provincias y ciudades de los países elegidos; al quitar un país se sueltan sus ubicaciones; estado de la vacante (detected, viable o discarded: el análisis la pasa directo de detected a viable o discarded), trigger, Job portal (el portal en que se publicó, sin el proveedor) y ubicación a revisar. Estado comercial inicial «Not contacted». La card muestra ubicación (ciudad, división, país) y salario anual en USD con el publicado en segundo plano. |
| `vacancy-detail.html` | Cabecera con lo que decide de un vistazo: detectada hace cuánto (fecha exacta al pasar el cursor), estado (desde cuándo, al pasar el cursor), estado comercial, posición del catálogo y salario; Info sin repetir la cabecera. País, división y ciudad; trigger y Job portal, el portal en que se publicó («Added manually» si la cargó una persona); salario USD y publicado; historial que une el estado del motor con los cambios de las personas, sin el servicio. |
| `prospects.html` | Mismo filtro de país y de Locations (sede de la empresa); estado, tipo y trigger; la card no muestra el trigger. |
| `company-detail.html` | Cabecera con detectada hace cuánto, relación, etapa, estado, tipo, sede, industria, empleados, posiciones y enlaces (el dominio es el texto de Website); Info sin repetir la cabecera; posiciones sin línea de origen; ICP del país; decisores con rol y nivel de la tabla de roles, estado y verificación, sin el proveedor («Added manually» si lo cargó una persona); alta manual con rol de la tabla; investigación a pedido con su resultado leído del estado. |
| `dashboard.html` | Embudo de detección separable por trigger y por país. |
| `settings.html` | Triggers, Posiciones y términos, Geografía (lista de países y detalle con divisiones y ciudades activas o inactivas), Roles de decisor, Prompts por país (cada prompt con su uso —vacantes, empresas o decisores—; con versiones: cada guardado deja una, que se consulta y se restaura como versión nueva), Services (catálogo de solo lectura, al final del grupo Prospect engine: por etapa, con lo que recibe y entrega la etapa; cada servicio se nombra como en el tablero de costos, «portal · proveedor» —Indeed · Oxylabs, LinkedIn · Apify—, con el logo del proveedor y el del portal más chico en la esquina, y muestra sus países habilitados, unidad de consumo y los triggers que lo usan; el servicio de IA es uno solo, en su grupo AI analysis, con los usos de sus prompts) y Envíos programados de cold outreach; Showcase se mantiene. Triggers de dos tipos: programados (los crea el administrador; lo que buscan lo dicen sus servicios de vacantes: por términos y ciudades, o por empresa, que reciben el listado de clientes actuales, como Indeed by company y LinkedIn by company en Clientes actuales; un trigger usa un solo tipo) y a pedido (del sistema, uno por botón: Search Positions y Run research; no se crean ni se borran). Un programado se borra con confirmación y se recupera desde Deleted, inactivo; uno a pedido no se borra, se desactiva, y su botón queda deshabilitado. Cada trigger elige sus posiciones (pestaña Positions, con buscador y filtro) y busca con todos sus términos en las ciudades activas de sus países; una posición nueva entra sin elegir. Posiciones y términos solo define título, áreas y términos por país, sin interruptor de activación, y muestra qué triggers buscan cada posición. Editor con pestañas General (datos, activación con días, hora y zona horaria —la local de cada país o una elegida—, países en tarjetas compactas y ventana), Services y Positions. Services muestra la secuencia de etapas (vacantes, empresas, decisores, correo y teléfono) con el servicio de IA entre ellas (el mismo servicio, con los prompts del uso de cada etapa), y en cada etapa los servicios de cada país en tarjetas con el mismo nombre y logos que en Services (assets/logos): en vacantes corren todos a la vez; de empresas en adelante hay una sola cadena por país, y el «+» tenue junto al último servicio agrega el respaldo, que corre solo si el anterior no encuentra el dato (en empresas, también si deja vacío el dominio, el tamaño o la industria); esa condición la fija la etapa, no se elige. Solo se ofrecen los servicios habilitados en el país. Una etapa exige la anterior; un trigger activo debe estar completo. La lista no muestra contadores ni la última ejecución. |

Search Positions pide Locations (estados y ciudades del trigger en el país de la empresa; un estado busca todas sus ciudades). Las opciones de Locations salen de `locationItems` (sección 20.14 de `rbac.js`). En Filtros de Open Positions, Locations va en acordeón por país con buscador y 20 por página (`renderLocAccordion`). En la barra, en Companies y en Search Positions sugiere estados y ciudades a medida que se escribe, y sin texto muestra solo lo elegido (`typeToSearch`). Las posiciones, en la barra y en Filtros, tienen buscador. El modelo de datos nuevo está en la **sección 20 de `rbac.js`** (geografía, servicios, términos por país, triggers, roles, prompts, envíos, estados, historial, ejecuciones, solicitudes). Los CSS propios de Release 4 son `r4-lists.css`, `r4-company.css` y `r4-config.css`. Claves de `localStorage` nuevas: `r4Triggers`, `r4Terms`, `r4Roles`, `r4Prompts`, `r4Outreach`, `r4Requests`, `r4Positions`, `r4Geo`, `r4ManualRuns`. Los valores son de ejemplo; los niveles de `owner_founder`, `coo`, `vp_operations` y `director_operations` están pendientes de fijar.

Lo que sigue es la guía de Release 3, vigente para todo lo que Release 4 no cambia.

## Cómo abrirlo

1. Abrir `index.html` (o la entrada *Platform UI — Release 3* del sitio showcase).
2. Elegir un rol: Sales Rep y SDR ven solo su cartera y exportan sus posiciones; Coordinator y Supervisor ven todo, asignan, exportan y borran empresas; Administrator además edita y borra posiciones y entra a Users y Settings.
3. `localStorage` guarda la sesión (`user`), el tema (`theme`), el menú (`sidebarCollapsed`), la ventana on-demand (`odoConfig`) y el estado de Configuración (`positionsCatalog`, `citiesGrid`, `citiesCap`). Borrar esas claves devuelve el prototipo al seed.

## Mapa de páginas

| Página | Sección | Qué introduce Release 3 |
|---|---|---|
| `index.html` | Login | Selector de usuario demo (reemplaza el SSO de Entra ID). |
| `dashboard.html` | Dashboard | Embudo de detección, dos tendencias diarias con vista de tabla, embudo de agendamiento y su registro diario. Ventana 7 / 30 días. Es volumen del motor: no se filtra por asignación. |
| `open-positions.html` | Open Positions (antes Vacancies) | Grilla de cards; búsqueda por título/descripción; selectores rápidos de empresa, posición y estado; popup de criterios declarativo; orden; exportación con acompañantes. |
| `prospects.html` | Companies | Filas por empresa con resumen de lead, señales, posiciones, decisores, outreach y dueños; mismo motor de criterios; alta de empresa; exportación con acompañantes. |
| `vacancy-detail.html` | Open Position | Cabecera, Job info + Analysis (veredicto, señales del aviso), descripción, Follow-up; barra lateral con empresa, decisores y asignación; edición, cambio de estado y borrado. |
| `company-detail.html` | Company | Cabecera, Info (firmografía, Research, Analysis), Positions, Follow-up; decisores y contactos sin analizar, con alta/edición/baja; asignación; scraping on-demand; solicitud de investigación; borrado. |
| `settings.html` | Settings | Search positions (catálogo), Search cities (grilla y tope por estado), Scraping window (on-demand). Solo Administrator. |
| `admin-users.html` | Users | Sin cambios respecto de Release 2. |

Cada página abre su `<script>` principal con un bloque que detalla datos, secciones, acciones y contratos.

## Arquitectura

```
tokens.css   tokens del brand (los escribe vendor-tokens del sitio; no editar a mano)
theme.css    tokens de estado, focus ring y [data-theme='dark']
styles.css   estilos de la app; su :root es un bridge a los tokens. Fork propio de
             este bundle: contiene los componentes .op-* (Open Positions), .pr-*
             (Companies), .vd-* / .cd-* (detalles), .kp-* (Dashboard), .st-* (Settings).
theme.js     anti-flash + toggle claro/oscuro (localStorage `theme`)
rbac.js      capa compartida: sesión y roles, datos mock, catálogos del motor,
             popups, exportación. Tiene índice de secciones al inicio.
*.html       una página por vista; cada una carga rbac.js y define su propio script.
```

**Este bundle es un fork y no se sincroniza con `solvo-platform-ui`** (ver README del sitio): `styles.css` y `rbac.js` son propios.

### rbac.js

Índice al inicio del archivo. Lo que importa para implementar:

- **Roles y permisos**: `ROLES`, `TEAM_MEMBERS` (public.solvo_staff), `canViewAll`, `canAssign`, `canEditVacancy` / `canDeleteVacancy`, `canDeleteCompany`, `canExportPositions` / `canExportCompanies`, `canAccessAdmin`, `getVisibleCompanies` / `getVisibleVacancies` (visibilidad por slot para Sales Rep y SDR). Igual que la matriz de permisos del Executive Summary.
- **Entidades mock**: `MOCK_COMPANIES`, `MOCK_VACANCIES`, `MOCK_CONTACTS`, `MOCK_STATE_HISTORY`, `MOCK_EXECUTION_LOGS`. El bloque *Entidades mock y su columna en la base compartida* mapea cada campo a `tabla.columna` y a la HU que lo introduce. Los seeds se completan con funciones autoejecutadas (`seedQualification`, `seedContactAnalysis`, `seedLegacyClassification`, `seedRelease3State`, `seedStateHistory`, `seedExecutionLogs`, `seedCompanyResearch`, …) y son relativos a hoy, así que las antigüedades siempre tienen material.
- **Catálogos del motor**: `POSITIONS_CATALOG` (21 posiciones, 54 términos; igual al seed de FPEA-0), `LEAD_SIGNALS` (13 señales de empresa, dos descalificantes), `VACANCY_SIGNALS` (11 señales del aviso, `vacancies.ai_signals`), `icpTier` (0–33 / 34–66 / 67–100), `ROLE_CODES` + `ROLE_PATTERNS` + `DECISION_LEVEL_TABLE` + `companySizeBand` (HUPEA-2.3), `EMAIL_VERIFICATION` (qué hace el envío con cada estado), `US_STATES`, `INDUSTRY_CATALOG` (23), `COMPANY_SIZE_RANGES` (5 tramos), `PIPELINE_STAGES`, `SENIORITY_LEVELS`.
- **Etiquetas**: los objetos guardan el valor de la base y la interfaz lo muestra con su etiqueta — `portalLabel`, `sourceProjectLabel`, `seniorityLabel`, `modalityLabel`, `vacancySignalLabel`, `leadSignalLabel`, `pipelineLabel`, `getIndustryLabel`, `RELATIONSHIP_LABELS`.
- **Actividad**: `getVacancyActivity` / `getCompanyActivity` sobre `states_history`, de lo más reciente a lo más viejo. Los pasos de los flujos quedan sembrados en `MOCK_EXECUTION_LOGS` y consultables con `getVacancyExecutionLogs` / `getCompanyExecutionLogs`, pero no se muestran: el registro de ejecución va a tener su propia página de consulta y filtrado.
- **Contactos**: `getDecisionMakers` (los analizados, agrupados por rol), `getUnanalyzedContacts` (los anteriores al análisis, que no son decisores) y los vocabularios `CONTACT_DEPARTMENTS` y `CONTACT_SENIORITIES`, que son los que guarda el motor.
- **Componentes compartidos**: `renderSidebar`, `renderHeaderControls`, `showToast`, `openAssignmentPopup` / `renderAssignmentSection` (Release 2), `openConfirmPopup`, `openExportPopup`, `openScrapePopup` (On-Demand), `renderShellPicker` / `renderShellSearchbox` (selectores de la barra).
- **Exportación**: `EXPORT_COLUMNS_VACANCIES` y `EXPORT_COLUMNS_PROSPECTS`, `buildVacancyExportRows` / `buildProspectExportRows`, `deliverExport` (CSV UTF-8 con BOM y CRLF; ZIP sin compresión cuando salen los dos), `markExported`, `EXPORT_ROW_LIMIT`. Ver *Exportación* más abajo.
- **Tablero**: `MOCK_DAILY_METRICS` y `MOCK_BOOKING_FUNNEL`, series sintéticas deterministas (`seededNoise`); `dailyMetrics(days)`, `bookingFunnel(days)`, `BOOKING_FUNNEL_STAGES`.

### Motor de criterios de los listados

Open Positions y Companies comparten el patrón; cada uno declara su propio `FILTERS`:

```js
{ key, group, label, type,      // single | multi | text | daterange | search | dm
  options | options(),          // valores; función cuando depende de datos
  def,                          // valor inicial — puede recortar (viables, no exportados, con decisores)
  neutral,                      // valor que NO recorta; es a donde va "limpiar"
  gated(),                      // visibilidad por rol
  chip(value),                  // texto del chip en la barra
  test(record, value) }         // predicado client-side; en la plataforma es un parámetro del endpoint
```

`state` es lo aplicado; `draft` lo que edita el popup hasta "Show results". La búsqueda por texto espera al botón; los selectores rápidos y los chips aplican al instante y escriben el mismo criterio que el popup. `isNeutral(f, v)` decide si un criterio se evalúa; `defaultFor` / `neutralFor` clonan objetos para no compartir referencias.

## Exportación

Dos archivos, y cada uno se basta solo:

| Archivo | Una fila por | Se pide desde | Lleva del otro lado |
|---|---|---|---|
| `posiciones_<fecha>.csv` | aviso | Open Positions (recorte del listado) o Companies (acompañante: todas las posiciones de esas empresas) | `Correos de decisores`: los correos de los decisores de la empresa, separados por `;` |
| `prospectos_<fecha>.csv` | contacto | Companies (recorte del listado) o Open Positions (acompañante: los contactos de esas empresas) | `Posiciones detectadas`: los cargos publicados, separados por barra |

- El de prospectos es la lista de personas —nombre, cargo, rol, nivel de decisión, correo con su verificación, teléfono y LinkedIn— y repite en cada fila las columnas de su empresa, para poder ordenarlo y filtrarlo sin cruzarlo con nada. Una empresa a la que todavía no se le encontró a nadie entrega igual su fila, con las celdas de persona vacías.
- Cada archivo entrega además lo que dedujo el motor: puntaje ICP y señales en el de prospectos; posición del catálogo, veredicto de viabilidad, confianza e idiomas en el de posiciones.
- El archivo de la entidad del listado hereda sus filtros; el acompañante no hereda ninguno y entrega todo lo relacionado con ese recorte.
- Un solo archivo se entrega como CSV; los dos, en `exportacion_<fecha>.zip`.
- UTF-8 con BOM, CRLF, celda vacía cuando no hay dato, orden por fecha de detección descendente y empresa ascendente. Encabezados en español, que son contrato.
- Modalidad, seniority, portal e industria se entregan con su etiqueta; relación y etapa del embudo, con el valor crudo de la base.
- El tope de 10.000 filas se evalúa por archivo: marcar un acompañante que lo supera deshabilita la descarga con el motivo a la vista.
- Todo registro entregado por Coordinator, Supervisor o Administrator queda marcado con quién lo exportó y cuándo, también los del acompañante. Las exportaciones de Sales Rep y SDR no marcan.

Este diseño sustituye al contrato de tres entidades de HUSPL-2.6, que se entregó antes del motor nuevo: necesita una feature propia en Release 3, porque aquellas historias están cerradas.

## Correspondencia con la base compartida

Resumen; el detalle campo a campo está en el typedef de `rbac.js`.

| Objeto mock | Tablas | Campos que introduce el Prospect Engine (FPEA-0) | Campos que introduce Mantenimiento (FSPL-0) |
|---|---|---|---|
| Company | `public.company` + `public.company_research` (1:1) | `state_code`, `apollo_organization_id`, `icp_score`, `lead_signals`, `qualified_at`, `contacts_searched_at`, `is_excluded`, `exclusion_reason`; `company_research.lead_summary` | `industry_code`, `last_exported_by/at`, `export_count` |
| Vacancy | `public.vacancies` | `position_id`, `search_text`, `salary_min_usd`, `salary_max_usd`, `languages`, `ai_signals` poblado; UNIQUE pasa a (`source`, `job_key`) | `last_exported_*` |
| Contact | `public.company_contacts` | `decision_level`, `role_code`, `interest_signal`, `email_verification`, `analyzed_at` | `last_exported_*` |
| StateHistory | `public.states_history` | — | — |
| ExecutionLog | `public.execution_logs` | (la correlación con vacante/empresa va en `metadata`) | — |
| Positions (Settings) | `public.positions_catalog` (`name`, `search_terms TEXT[]`, `is_active`) | tabla nueva | — |
| Cities (Settings) | `public.us_cities` + día de barrido | — | — |

Dos nombres invertidos a propósito, porque las páginas los leen así: en el mock `vacancy.source` es el **pipeline** (`vacancies.source_project`) y `vacancy.sourcePortal` es el **portal** (`vacancies.source`).

Los valores que guardan los objetos mock son los de la base: `relationship_type` (`client` | `prospect` | `inactive`), `source_project` (`prospect_engine`, `general-us-openings`, `current-client-us-openings`, `on_demand_openings`), `source` (`indeed` | `linkedin`), `work_modality` (`remote` | `hybrid` | `onsite` | `unknown`) y `seniority_level` (`entry` | `mid` | `senior` | `lead` | `executive` | `unspecified`). `city_name` guarda el nombre pelado y el día de barrido viaja con el estado, porque en la base lo define `us_state_schedule.weekday`.

Dos cosas que la HU tiene que decir y no se ven en el prototipo: el día de barrido sale de `scrapping_vacantes_potenciales.us_state_schedule.weekday` con join por `state_code` —`public.us_states` no tiene esa columna—, y el listado de Companies necesita un `LEFT JOIN` a `company_research` para traer `lead_summary`. `revenue_usd` y `year_founded` se quedan como `VARCHAR`: ningún filtro resuelve sobre ellos.

## Contratos existentes que las páginas reutilizan

Definidos en las HUs del MVP, Release 2, el CR de UI, Mantenimiento y Release 3 (Settings); los parámetros nuevos de Release 3 están por definir.

- Listados y exportación: `GET /api/vacancies`, `GET /api/vacancies/export`, `GET /api/vacancies/export/count`, `GET /api/companies`, `GET /api/companies/export`, `GET /api/companies/export/count`.
- Detalles: `GET /api/vacancies/:id`, `PUT /api/vacancies/:id`, `POST /api/vacancies/:id/state`, `GET /api/vacancies/:id/history`, `PUT /api/vacancies/:id/assignment`; `GET /api/companies/:id`, `PUT /api/companies/:id`, `PUT /api/companies/:id/research`, `POST /api/companies/:id/state`, `GET /api/companies/:id/history`, `PUT /api/companies/:id/assignment`, `POST /api/companies`, `POST` / `PUT /api/companies/:companyId/contacts`, `POST /api/companies/:id/research/request` (a redefinir sobre `prospect_queue`).
- Configuración: `GET | POST /api/v1/settings/positions`, `PATCH | PUT | DELETE /api/v1/settings/positions/{id}`; `GET | POST /api/v1/settings/cities`, `PUT /api/v1/settings/cities/cap`, `PATCH | PUT | DELETE /api/v1/settings/cities/{id}`.
- Administración: `GET /api/admin/users`; staff para asignar: `GET /api/staff?role=…`.
- Tablero: hoy `GET /api/dashboard/kpis/vacancies` y `/companies`; el tablero nuevo necesita contrato propio.

## Mecanismos exclusivos del prototipo

No forman parte de ninguna feature:

- Login por selector de rol y sesión en `localStorage`.
- Persistencia de Configuración en `localStorage` y los botones "Restore the seeded catalog" / "Restore the seeded grid".
- Popup on-demand con espera simulada (`setTimeout`) y un nombre con `zzz` como "empresa no encontrada".
- `createCompany()` de Companies es un stub (solo toast); `investigateFromEdit()` y "Run research" solo muestran un toast.
- Series del tablero sintéticas; `MOCK_EXECUTION_LOGS` sembrado pero no mostrado (R3-A12).
- Selector de idioma sin efecto (R3-D6).
- Derivación client-side de `role_code` para contactos manuales (`normalizeRoleCode`), espejo del prompt de HUPEA-2.3.

## Lo que el prototipo no representa

- El registro de ejecución del motor, que va a tener su propia página.
- El estado del item en `prospect_queue`: la interfaz no lo expone a propósito.
- Los estados de carga, error y progreso de la exportación, que la HU sí describe.
- Los filtros del historial de seguimiento, que se retiraron mientras el volumen no los justifique.

El código heredado del bundle original que ninguna página usaba —los filtros de Release 2, `exportToCSV`, el selector de idioma y sus ayudas— se retiró.
