// ============================================================
// MANIFIESTO — fuente de verdad del showcase.
// productos[] → prototipos[] → versions[]
//
// - designSystem: brand aplicado a los prototipos del producto que
//   consumen el contrato de tokens (y al chrome al ver ese producto).
//   Valores: 'solvo-global' | 'solvo-genai' | 'softgic'.
//   Cambiarlo aquí + `npm run tokens` = swap global de ese producto.
// - tokens (por prototipo, solo solvo-global): 'marketing' | 'platform'.
//   Elige cuál de los dos sistemas del brand se inyecta al bundle
//   (default 'marketing'). Ver shared/design-system/solvo-global/README.md.
// - bundle: carpeta del prototipo en public/prototypes/ (fuente canónica).
// - versions: pestañas del visor. `file` es relativo a la raíz del bundle.
// - multipage: el prototipo navega entre páginas (deck/app); el visor abre el entry.
// - remapApp: aplica el bridge de tokens (apps con design system propio).
// ============================================================

export const hub = {
  brand: 'solvo-genai',
  nombre: 'Solvo GenAI · Prototipos',
}

export const brands = ['solvo-global', 'solvo-genai', 'softgic']

export const products = [
  {
    id: 'solvo-sales-platform',
    nombre: 'Solvo Sales Platform',
    descripcion: 'Prospección comercial: cold outreach, landing de agendamiento y la plataforma interna.',
    designSystem: 'solvo-global',
    prototipos: [
      {
        id: 'booking-landing-mvp',
        nombre: 'Booking landing page — MVP',
        categoria: 'Landing',
        bundle: 'email-cold-outreach-booking-landing-mvp',
        multipage: true,
        notas: 'Al agendar, la landing navega a la página de confirmación (mismo flujo).',
        versions: [{ label: 'Landing', file: 'landing.html' }],
      },
      {
        id: 'booking-landing-release-2',
        nombre: 'Booking landing page — Release 2',
        categoria: 'Landing',
        bundle: 'email-cold-outreach-booking-landing-release-2',
        multipage: true,
        notas: 'Agendamiento + showcase de candidatos; al confirmar navega a la página de confirmación.',
        versions: [{ label: 'Landing', file: 'landing-v2.html' }],
      },
      {
        id: 'cold-email',
        nombre: 'Cold email',
        categoria: 'Email',
        bundle: 'email-cold-outreach-cold-email',
        versions: [
          { label: 'Preview A · maquetada', file: 'sales-cold-email-preview.html' },
          { label: 'Email A (Brevo)', file: 'sales-cold-email.html' },
          { label: 'Preview B · texto plano', file: 'sales-cold-email-plain-preview.html' },
          { label: 'Email B (Brevo)', file: 'sales-cold-email-plain.html' },
        ],
      },
      {
        id: 'retargeting-reminders',
        nombre: 'Retargeting reminders (email)',
        categoria: 'Email',
        bundle: 'email-cold-outreach-retargeting',
        notas: 'Dos recordatorios en texto plano, como mensaje directo del VP of Sales: correo no abierto (presupuesto para sus posiciones abiertas) y visita sin reserva (los números del rol, en la llamada). Mismo tono conversacional que el cold email.',
        versions: [
          { label: 'Preview · no abierto', file: 'sales-retargeting-not-opened-preview.html' },
          { label: 'Email (Brevo) · no abierto', file: 'sales-retargeting-not-opened.html' },
          { label: 'Preview · visita sin reserva', file: 'sales-retargeting-visited-preview.html' },
          { label: 'Email (Brevo) · visita sin reserva', file: 'sales-retargeting-visited.html' },
        ],
      },
      {
        id: 'booking-confirmation',
        nombre: 'Booking confirmation (email)',
        categoria: 'Email',
        bundle: 'email-cold-outreach-booking-confirmation',
        versions: [
          { label: 'Preview', file: 'sales-booking-confirmation-preview.html' },
          { label: 'Prospecto', file: 'sales-booking-confirmation-prospect.html' },
          { label: 'Cuenta (interno)', file: 'sales-booking-confirmation-account.html' },
        ],
      },
      {
        id: 'funnel-report',
        nombre: 'Reporte semanal del funnel (email)',
        categoria: 'Email',
        bundle: 'email-cold-outreach-funnel-report',
        notas: 'Reporte interno en tres bloques: funnel humano, salud del canal y tráfico sintético, sobre los eventos sin marca. Los eventos, las vacantes y los contactos de la semana viajan adjuntos.',
        versions: [
          { label: 'Preview', file: 'sales-funnel-report-preview.html' },
          { label: 'Email (Brevo)', file: 'sales-funnel-report.html' },
        ],
      },
      {
        id: 'funnel-report-release-2',
        nombre: 'Reporte semanal del funnel (email) — Release 2',
        categoria: 'Email',
        bundle: 'email-cold-outreach-funnel-report-release-2',
        notas: 'El reporte R1 con dos secciones más: retargeting, con el recorrido de cada recordatorio contra la semana anterior, a continuación del embudo; y showcase de talento entre el retargeting y la salud del canal: aperturas de currículo, paso al agendamiento y conversión contra la línea base previa al showcase. Solo visitas de personas, como el resto del reporte.',
        versions: [
          { label: 'Preview', file: 'sales-funnel-report-preview.html' },
          { label: 'Email (Brevo)', file: 'sales-funnel-report.html' },
        ],
      },
      {
        id: 'status-report',
        nombre: 'Reporte semanal de estatus del sistema (email)',
        categoria: 'Email',
        bundle: 'solvo-sales-platform-status-report',
        notas: 'Reporte interno transversal: vacantes por origen, cadena de empresas, contactos y salud de los pipelines. El detalle por indicador viaja adjunto en CSV.',
        versions: [
          { label: 'Preview', file: 'sales-status-report-preview.html' },
          { label: 'Email (Brevo)', file: 'sales-status-report.html' },
        ],
      },
      {
        id: 'platform-ui',
        nombre: 'Platform UI (backoffice)',
        categoria: 'App',
        bundle: 'solvo-platform-ui',
        tokens: 'platform',
        multipage: true,
        notas: 'Arranca en el login; usá el selector de usuario demo para entrar.',
        versions: [{ label: 'App', file: 'index.html' }],
      },
      {
        id: 'platform-ui-release-3',
        nombre: 'Platform UI — Release 3',
        categoria: 'App',
        bundle: 'solvo-platform-ui-release-3',
        tokens: 'platform',
        multipage: true,
        notas: 'Rediseño completo de la experiencia sobre los datos del motor de prospección reordenado. Vacantes pasa a Open Positions (grilla de cards) y Empresas queda como Companies, ahora en listado de filas, las dos con la misma barra de búsqueda, filtros activos y popup de criterios. Los detalles comparten armazón: cabecera, tabs y barra lateral con la empresa, sus decisores y la asignación, y su seguimiento une los pasos del motor con los cambios de estado. KPIs abre con el pipeline comercial del usuario y sigue con el embudo de detección, dos tendencias diarias y el embudo de agendamiento. Configuración administra el catálogo de posiciones y la grilla de ciudades del barrido. Arranca en el login; usá el selector de usuario demo para entrar.',
        versions: [{ label: 'App', file: 'index.html' }],
      },
      {
        id: 'platform-ui-fase-1',
        nombre: 'Platform UI — Fase 1',
        categoria: 'App',
        bundle: 'solvo-platform-ui-fase-1',
        tokens: 'platform',
        multipage: true,
        notas: 'Alcance de la Fase 1 de la habilitación de Solvo Platform para Prospect Engine Modular. Open Positions y Companies suman el país (Estados Unidos y España) en filtros, ubicación, edición y exportación. Settings tiene menú lateral con Positions & terms (catálogo global con términos por país), Geography (países, estados o provincias y ciudades activas o inactivas) y Decision-maker roles; Scraping window y Showcase siguen como estaban. Arranca en el login; usá el selector de usuario demo para entrar.',
        versions: [{ label: 'App', file: 'index.html' }],
      },
      {
        id: 'platform-ui-release-4',
        nombre: 'Platform UI — Fase 2',
        categoria: 'App',
        bundle: 'solvo-platform-ui-release-4',
        tokens: 'platform',
        multipage: true,
        notas: 'Alcance completo de Solvo Platform sobre Prospect Engine Modular (Fase 2). Las vacantes y empresas llevan país, división y ciudad, el trigger que las trajo, los servicios de cada fuente y su estado; los listados arrancan filtrados por Estados Unidos y España. El salario se muestra en USD anual y como se publicó. Search Positions pide la búsqueda de una empresa y Run research su investigación, con o sin decisores. Settings administra triggers, posiciones y términos por país, geografía, roles de decisor, prompts por país y envíos de cold outreach. Arranca en el login; usá el selector de usuario demo para entrar.',
        versions: [{ label: 'App', file: 'index.html' }],
      },
      {
        id: 'platform-ui-fase-2-1',
        nombre: 'Platform UI — Fase 2.1',
        categoria: 'App',
        bundle: 'solvo-platform-ui-fase-2-1',
        tokens: 'platform',
        multipage: true,
        notas: 'La Fase 2 con el refinamiento de los triggers y la integración de los servicios del motor con la plataforma. El trigger se configura en tres pestañas: General, con la zona horaria y los países; Services, con la secuencia de servicios por país y su respaldo; y Positions. Settings suma Services, el catálogo de servicios del motor por etapa con un solo servicio de IA, y las versiones de cada prompt. Cada vacante, empresa y decisor muestra el servicio que la trajo, con su filtro, y las fichas no repiten en la información lo que ya dice la cabecera. Arranca en el login; usá el selector de usuario demo para entrar.',
        versions: [{ label: 'App', file: 'index.html' }],
      },
      {
        id: 'system-map',
        nombre: 'Mapa del sistema',
        categoria: 'Diagrama',
        bundle: 'solvo-sales-platform-system-map',
        notas: 'Plano navegable del flujo de una oportunidad comercial, en dos vistas: el flujo actual y el replanteo modular (Prospect Engine Modular), con triggers, servicios, estado de cada entidad, posiciones y términos por país, catálogo de servicios, modelo de datos, geografía y configuración central. Copia publicada del mapa del vault (products/solvo-sales-platform/mapa-del-sistema.html).',
        versions: [{ label: 'Flujo actual', file: 'index.html#actual' }, { label: 'Replanteo', file: 'index.html#replanteo' }],
      },
      {
        id: 'platform-design-system',
        nombre: 'Platform Design System',
        categoria: 'Design system',
        bundle: 'solvo-platform-design-system',
        tokens: 'platform',
        notas: 'Catálogo del sistema de diseño de las apps internas: tokens de color, tipografía, espaciado, forma, densidad y layout, más cada componente con su marcado al lado. Los valores se leen en vivo del contrato, así que el modo oscuro muestra los suyos. Es la fuente para implementar el sistema en Angular; el paquete descargable trae tokens.css, theme.css, styles.css y theme.js.',
        versions: [{ label: 'Styleguide', file: 'index.html' }],
      },
    ],
  },
  {
    id: 'solvo-recruiter-platform',
    nombre: 'Solvo Recruiter Platform',
    descripcion: 'Reclutamiento: detección de talento open-to-work y la app de reclutadores.',
    designSystem: 'solvo-global',
    prototipos: [
      {
        id: 'talent-pool-poc',
        nombre: 'Talent Pool POC (deck)',
        categoria: 'Deck',
        bundle: 'talent-pool-scraping-poc-deck',
        multipage: true,
        versions: [{ label: 'Deck', file: 'index.html' }],
      },
      {
        id: 'recruiter-app',
        nombre: 'Recruiter Platform (app)',
        categoria: 'App',
        bundle: 'solvo-recruiter-platform-app',
        tokens: 'platform',
        multipage: true,
        notas: 'Arranca en el login; usá el selector de usuario demo para entrar. En Candidate search: AI Search (descripción libre → búsqueda en vivo con costo estimado), estatus y notas por candidato, y exportación con trazabilidad.',
        versions: [
          { label: 'App', file: 'index.html' },
          { label: 'Flujo n8n', file: 'flujo-n8n.html' },
        ],
      },
      {
        id: 'recruiter-app-ai-match',
        nombre: 'Recruiter Platform (app) — Release 3',
        categoria: 'App',
        bundle: 'solvo-recruiter-platform-app-ai-match',
        tokens: 'platform',
        multipage: true,
        notas: 'Solvo Recruiter Platform — Release 3. La búsqueda arranca mostrando el pool, con un solo campo y los filtros en un popup (vertical, perfil asignado, idiomas con nivel, años de experiencia, experiencia remota…). AI Search se lanza por vertical y sin información de costo, y su avance se sigue en una barra en el footer. Cada candidato llega con su análisis de afinidad: puntaje general y por criterio (experiencia, seniority, skills, idiomas, formación, experiencia con EE. UU.), o fuera de foco con su razón; los resultados se ordenan por afinidad y el detalle muestra el historial de análisis. Para verlo: login → Candidate search → AI Search → Search now; la demo trae el análisis precalculado sobre candidatos ficticios.',
        versions: [{ label: 'App', file: 'index.html' }],
      },
      {
        id: 'outreach-invitation',
        nombre: 'Invitación a aplicar (email)',
        categoria: 'Email',
        bundle: 'solvo-recruiter-platform-outreach',
        notas: 'Outreach al candidato: título, párrafo y CTA hacia careers.solvoglobal.com.',
        versions: [
          { label: 'Preview', file: 'recruiter-outreach-invitation-preview.html' },
          { label: 'Email (Brevo)', file: 'recruiter-outreach-invitation.html' },
        ],
      },
    ],
  },
]

// Helpers
export const findProduct = (pid) => products.find((p) => p.id === pid)
export const findPrototype = (pid, proto) =>
  findProduct(pid)?.prototipos.find((x) => x.id === proto)
