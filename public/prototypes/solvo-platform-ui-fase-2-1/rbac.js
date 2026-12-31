/* ============================================================================
   Solvo Platform — prototipo Release 4 · rbac.js (fork de Release 3; sección 20 = Prospect Engine Modular)
   Capa compartida de todas las páginas: sesión y roles, datos mock con la forma
   de la base compartida, catálogos del motor de prospección, popups y helpers
   de exportación. El README.md del bundle tiene el mapa completo y los
   contratos existentes; la revisión funcional vive en el vault
   (analysis/solvo-platform/revision-prototipo-release-3.md).

   ÍNDICE — buscar por el título de cada sección
    1. ROLE DEFINITIONS · MOCK TEAM DATA ..... roles y staff (public.solvo_staff)
    2. CATÁLOGO ESTÁNDAR DE INDUSTRIAS ....... public.industry_catalog (HUSPL-0.1)
    3. TRAMOS DE TAMAÑO DE EMPRESA ........... company.size_employees (FSPL-7)
    4. ENTIDADES MOCK Y SU COLUMNA ........... typedefs: Company, Vacancy, Contact…
    5. MOCK COMPANIES / CONTACTS / VACANCIES . datos base + seeds autoejecutados
    6. ON-DEMAND OPENINGS (ODO) .............. last_scraped_at, ventana, cool-down
    7. FECHAS · MEMORIA DE EXPORTACIÓN ....... created_at, last_exported_* (HUSPL-0.2)
    8. ROLE-BASED ACCESS FUNCTIONS ........... canViewAll / canAssign / canEditVacancy /
                                              canDeleteVacancy / canDeleteCompany /
                                              canExportPositions / canExportCompanies
    9. SESSION · HEADER · SIDEBAR · TOAST .... shell de la app
   10. POPUPS ............................... asignación, confirmación, exportación, scraping
   11. CSV EXPORT · EMPAQUETADO · COLUMNAS ... contrato de archivos (FSPL-2)
   12. DATE RANGE / MULTI-SELECT / SEARCHBOX . filtros de Release 2, sin uso en Release 3
   13. RELEASE 3 — Open Positions ........... US_STATES, POSITIONS_CATALOG, LEAD_SIGNALS,
                                              icpTier, ROLE_CODES, nivel de decisión,
                                              EMAIL_VERIFICATION, seeds de calificación,
                                              análisis de contactos y vacantes del barrido
   14. RELEASE 3 — Companies ................ PIPELINE_STAGES, posiciones por empresa,
                                              nombres, antigüedades, señal de interés
   15. SELECTOR DE LA BARRA DE BÚSQUEDA ..... renderShellPicker / renderShellSearchbox
   16. HISTORIAL DE ESTADOS ................. public.states_history + actividad
   17. TRAZA DE EJECUCIÓN ................... public.execution_logs (sembrada, no mostrada)
   18. ENRIQUECIMIENTO DE LA EMPRESA ........ company_research, repeatedPosting, sizeFit
   19. SERIE DIARIA · FUNNEL DE AGENDAMIENTO  datos sintéticos del tablero

   Convenciones
   · Los objetos mock usan camelCase; la columna real va en snake_case en el
     typedef de cada entidad (sección 4). "derivado" = se calcula, no se guarda.
   · Los comentarios explican por qué el dato tiene esa forma; la revisión del vault
     (analysis/solvo-platform/revision-prototipo-release-3.md) tiene el registro de las
     decisiones y su impacto en el backlog.
   · Nada llama a un servidor: el estado vive en memoria y en localStorage
     (`user`, `odoConfig`, `theme`, `lang`, `sidebarCollapsed`; Settings agrega
     `positionsCatalog`, `citiesGrid`, `citiesCap`).
   ============================================================================ */

// === ROLE DEFINITIONS ===
const ROLES = {
  comercial: {
    name: 'Sales Rep',
    description: 'Sales executive. Sees and manages only the entities where they are the assigned Sales Rep.',
    priority: 2
  },
  sdr: {
    name: 'SDR',
    description: 'Business development executive. Sees and manages only the entities where they are the assigned SDR.',
    priority: 1
  },
  coordinador: {
    name: 'Coordinator',
    description: 'Operations coordinator. Sees all records, assigns Sales Reps and SDRs.',
    priority: 3
  },
  supervisor: {
    name: 'Supervisor',
    description: 'Operations supervisor. Same permissions as Coordinator.',
    priority: 4
  },
  administrador: {
    name: 'Administrator',
    description: 'Full access to administration, users and configuration.',
    priority: 5
  }
};

// === MOCK TEAM DATA ===
const TEAM_MEMBERS = [
  // Sales Reps
  { id: 'uuid-staff-001', name: 'Carlos Mendoza', shortName: 'Carlos M.', email: 'carlos.mendoza@solvo.global', roleKey: 'comercial', title: 'Senior Account Executive', isActive: true, companiesAsComercial: 47, companiesAsSDR: 0, vacanciesAsComercial: 1234, vacanciesAsSDR: 0 },
  { id: 'uuid-staff-002', name: 'María García', shortName: 'María G.', email: 'maria.garcia@solvo.global', roleKey: 'comercial', title: 'Account Executive', isActive: true, companiesAsComercial: 38, companiesAsSDR: 0, vacanciesAsComercial: 987, vacanciesAsSDR: 0 },
  { id: 'uuid-staff-003', name: 'Juan Pérez', shortName: 'Juan P.', email: 'juan.perez@solvo.global', roleKey: 'comercial', title: 'Account Executive', isActive: true, companiesAsComercial: 42, companiesAsSDR: 0, vacanciesAsComercial: 1102, vacanciesAsSDR: 0 },
  { id: 'uuid-staff-010', name: 'Laura Torres', shortName: 'Laura T.', email: 'laura.torres@solvo.global', roleKey: 'comercial', title: 'Junior Account Executive', isActive: true, companiesAsComercial: 15, companiesAsSDR: 0, vacanciesAsComercial: 412, vacanciesAsSDR: 0 },
  // SDRs
  { id: 'uuid-staff-006', name: 'Daniela López', shortName: 'Daniela L.', email: 'daniela.lopez@solvo.global', roleKey: 'sdr', title: 'Senior SDR', isActive: true, companiesAsComercial: 0, companiesAsSDR: 52, vacanciesAsComercial: 0, vacanciesAsSDR: 1430 },
  { id: 'uuid-staff-007', name: 'Andrés Ríos', shortName: 'Andrés R.', email: 'andres.rios@solvo.global', roleKey: 'sdr', title: 'SDR', isActive: true, companiesAsComercial: 0, companiesAsSDR: 35, vacanciesAsComercial: 0, vacanciesAsSDR: 876 },
  { id: 'uuid-staff-011', name: 'Valentina Cruz', shortName: 'Valentina C.', email: 'valentina.cruz@solvo.global', roleKey: 'sdr', title: 'SDR', isActive: true, companiesAsComercial: 0, companiesAsSDR: 28, vacanciesAsComercial: 0, vacanciesAsSDR: 720 },
  // Coordinators
  { id: 'uuid-staff-004', name: 'Ana Rodríguez', shortName: 'Ana R.', email: 'ana.rodriguez@solvo.global', roleKey: 'coordinador', title: 'Operations Coordinator', isActive: true, companiesAsComercial: 0, companiesAsSDR: 0, vacanciesAsComercial: 0, vacanciesAsSDR: 0 },
  { id: 'uuid-staff-008', name: 'Roberto Vargas', shortName: 'Roberto V.', email: 'roberto.vargas@solvo.global', roleKey: 'coordinador', title: 'Operations Coordinator', isActive: true, companiesAsComercial: 0, companiesAsSDR: 0, vacanciesAsComercial: 0, vacanciesAsSDR: 0 },
  // Supervisors
  { id: 'uuid-staff-009', name: 'Patricia Morales', shortName: 'Patricia M.', email: 'patricia.morales@solvo.global', roleKey: 'supervisor', title: 'Operations Supervisor', isActive: true, companiesAsComercial: 0, companiesAsSDR: 0, vacanciesAsComercial: 0, vacanciesAsSDR: 0 },
  // Administrators
  { id: 'uuid-staff-005', name: 'Pedro Sánchez', shortName: 'Pedro S.', email: 'pedro.sanchez@solvo.global', roleKey: 'administrador', title: 'Sales Director', isActive: true, companiesAsComercial: 0, companiesAsSDR: 0, vacanciesAsComercial: 0, vacanciesAsSDR: 0 }
];

// Demo users mapped to roles (for login selector)
const DEMO_USERS = {
  comercial: TEAM_MEMBERS[0],      // Carlos Mendoza
  sdr: TEAM_MEMBERS[4],            // Daniela López
  coordinador: TEAM_MEMBERS[7],    // Ana Rodríguez
  supervisor: TEAM_MEMBERS[9],     // Patricia Morales
  administrador: TEAM_MEMBERS[10]  // Pedro Sánchez
};

// === CATÁLOGO ESTÁNDAR DE INDUSTRIAS (HUSPL-0.1) ===
// Fuente única del vocabulario de industria: alimenta el filtro de los dos listados,
// el formulario de empresa y la clasificación automática. Mantenerlo es editar este dato,
// no desplegar la app: `active: false` retira una entrada de lo que se ofrece para clasificar,
// y las empresas que ya la tienen conservan su código y siguen mostrándose con su etiqueta.
const INDUSTRY_CATALOG = [
  { code: 'healthcare', label: 'Healthcare', active: true },
  { code: 'education', label: 'Education', active: true },
  { code: 'financial_services', label: 'Financial Services', active: true },
  { code: 'insurance', label: 'Insurance', active: true },
  { code: 'real_estate', label: 'Real Estate', active: true },
  { code: 'legal_services', label: 'Legal Services', active: true },
  { code: 'technology_software', label: 'Technology & Software', active: true },
  { code: 'staffing_recruiting', label: 'Staffing & Recruiting', active: true },
  { code: 'professional_services', label: 'Professional Services', active: true },
  { code: 'logistics_transportation', label: 'Logistics & Transportation', active: true },
  { code: 'manufacturing', label: 'Manufacturing', active: true },
  { code: 'construction', label: 'Construction', active: true },
  { code: 'retail_ecommerce', label: 'Retail & E-commerce', active: true },
  { code: 'hospitality_travel', label: 'Hospitality & Travel', active: true },
  { code: 'marketing_advertising', label: 'Marketing & Advertising', active: true },
  { code: 'media_entertainment', label: 'Media & Entertainment', active: true },
  { code: 'energy_utilities', label: 'Energy & Utilities', active: true },
  { code: 'telecommunications', label: 'Telecommunications', active: true },
  { code: 'nonprofit', label: 'Nonprofit', active: true },
  { code: 'government_public_sector', label: 'Government & Public Sector', active: true },
  { code: 'agriculture', label: 'Agriculture', active: true },
  { code: 'automotive', label: 'Automotive', active: true },
  { code: 'other', label: 'Other', active: true }
];

// Entradas ofrecidas para clasificar, por etiqueta alfabética.
function getActiveIndustries() {
  return INDUSTRY_CATALOG.filter(function (i) { return i.active; })
    .slice()
    .sort(function (a, b) { return a.label.localeCompare(b.label); });
}

// === TRAMOS DE TAMAÑO DE EMPRESA (FSPL-7) ===
// Cinco tramos sobre `company.size_employees`, con ambos extremos incluidos y sin solaparse:
// una empresa con el dato informado cae en exactamente uno. `unknown` es el valor reservado
// para los registros sin el dato, con la misma convención con que industria usa `unclassified`.
const COMPANY_SIZE_RANGES = [
  { value: '1-50',     label: '1 – 50',        min: 1,    max: 50 },
  { value: '51-200',   label: '51 – 200',      min: 51,   max: 200 },
  { value: '201-500',  label: '201 – 500',     min: 201,  max: 500 },
  { value: '501-1000', label: '501 – 1,000',   min: 501,  max: 1000 },
  { value: '1000+',    label: '1,000+',        min: 1001, max: Infinity }
];

// Un tamaño de 0 o negativo es dato no válido y cae bajo `unknown`, igual que el ausente.
function companySizeBucket(company) {
  const n = company && Number(company.sizeEmployees);
  if (!n || !isFinite(n) || n < 1) return 'unknown';
  const r = COMPANY_SIZE_RANGES.find(function (x) { return n >= x.min && n <= x.max; });
  return r ? r.value : 'unknown';
}

// Etiqueta del catálogo. Una empresa sin clasificar no muestra nada: nunca el texto crudo.
function getIndustryLabel(code) {
  if (!code) return '';
  var entry = INDUSTRY_CATALOG.find(function (i) { return i.code === code; });
  return entry ? entry.label : '';
}

/* ============================================================================
   ENTIDADES MOCK Y SU COLUMNA EN LA BASE COMPARTIDA
   Referencia para implementar: campo del objeto → tabla.columna, y la HU que
   introduce la columna cuando todavía no existe. "derivado" = se calcula.

   Company  (public.company + public.company_research, 1:1 por company_id)
     id                        company.id
     name                      company.name
     industry                  company.industry — texto crudo de la fuente; no se muestra
     industryCode              company.industry_code (HUSPL-0.1) · null = sin clasificar
     location                  company.location ("City, ST")
     stateCode                 company.state_code (HUPEA-0.3)
     website                   company.website
     linkedinId / indeedId     company.linkedin_id / indeed_id — slug; ver rebuildPortalUrl
     linkedinUrl / indeedUrl   derivado (seedPortalUrls)
     sizeEmployees             company.size_employees
     revenueUsd                company.revenue_usd — VARCHAR(50) en la base; ningún filtro
                               resuelve sobre él, así que se guarda tal cual
     yearFounded               company.year_founded — VARCHAR(10), mismo caso
     apolloOrganizationId      company.apollo_organization_id (HUPEA-0.3)
     type                      company.relationship_type — client | prospect | inactive
     pipelineStage             company.pipeline
     lastContactedAt           company.last_contacted_at — lo escribe el envío, una sola vez
                               por empresa (HUPEA-3.1)
     lastScrapedAt             company.last_scraped_at (on-demand)
     isResearched              company.is_researched
     researchedAt / lastResearchAt   company_research.last_research_at
     icpScore                  company.icp_score (HUPEA-1.7) · null = sin calificar
     leadSignals               company.lead_signals JSONB — códigos de LEAD_SIGNALS
     qualifiedAt               company.qualified_at
     contactsSearchedAt        company.contacts_searched_at (HUPEA-2.2)
     isExcluded / exclusionReason    company.is_excluded / exclusion_reason
     leadSummary               company_research.lead_summary (HUPEA-1.7)
     valueProposition / strengthsDifferentiators   company_research.* — los escribe el motor (HUPEA-1.6)
     salesPitch / mission / vision / companyHistory  company_research.* — los escribe una persona
     comercialId / sdrId / coordinatorId   staff_company_assignment, un slot por role_type
     createdAt                 company.created_at — "Detected"
     lastExportedBy / lastExportedAt / exportCount   company.last_exported_* (HUSPL-0.2)
     contactsCount / remoteViable    derivados
     (no modelado)             source_project — 'solvo-platform' al crear desde la app;
                               deleted_at — borrado lógico (company_audit_log)

   Vacancy  (public.vacancies)
     id / title                id / job_title
     companyId                 company_id
     positionId / searchText   position_id / search_text (HUPEA-0.3) · null en las de otros pipelines
     status                    status — detected | contacted | proposal | won | lost
     source                    source_project — ¡nombre invertido a propósito! valores reales:
                               general-us-openings | current-client-us-openings | on_demand_openings
                               | prospect_engine (el barrido por posición del ICP)
     sourcePortal              source — indeed | linkedin | website | manual
     stateCode / location      state_code / location
     workModality              work_modality — remote | hybrid | onsite | unknown
     jobUrl                    job_url
     remoteViable              is_remote_viable
     aiConfidence              ai_confidence NUMERIC(3,2) · null = sin clasificar
     aiReasons                 ai_reasons TEXT[]
     aiSignals                 ai_signals JSONB — tags de HUPEA-1.4 (VACANCY_SIGNALS)
     salaryMinUsd / salaryMaxUsd   salary_min_usd / salary_max_usd (HUPEA-0.3); `salary` = salary_range (texto legado)
     languages                 languages TEXT[]
     seniorityLevel            seniority_level — entry | mid | senior | lead | executive | unspecified
     department / skills       department / skills (skills: TEXT unido por ", ")
     description               description_text
     publishedDate             published_date
     detectedAt / detectedAtTs created_at (fecha / timestamp)
     comercialId, comercialType, sdrId, sdrType   staff_vacancy_assignment (role_type, assignment_type)
     assignmentUpdatedAt       staff_vacancy_assignment.assigned_at
     lastExportedBy / lastExportedAt / exportCount   vacancies.last_exported_* (HUSPL-0.2)

   Contact  (public.company_contacts)
     id / companyId            id / company_id
     fullName / position       full_name / position (cargo crudo)
     department / seniorityLevel   department / seniority_level — TEXT en la base, valor de
                               CONTACT_DEPARTMENTS y CONTACT_SENIORITIES
     email / phone / linkedinUrl   email / phone / linkedin_url
     roleCode                  role_code (HUPEA-2.3) · null = contacto anterior al análisis
     decisionLevel             decision_level SMALLINT 1 | 2 — derivado de role_code + banda de tamaño
     interestSignal            interest_signal
     emailVerification         email_verification — valid | accept_all | unknown | risky · null en existentes
     analyzedAt                analyzed_at
     createdAt                 created_at
     (no modelado)             is_primary — lo marca el motor al guardar (HUPEA-2.5) y la
                               plataforma no lo administra; id_apollo; deleted_at
     lastExportedBy / lastExportedAt / exportCount   company_contacts.last_exported_*

   StateHistory  (public.states_history): id, vacancyId, companyId, changedBy, statusFrom,
     statusTo, note, tags, createdAt — 1:1 con la tabla.
   ExecutionLog  (public.execution_logs): executionId, workflowName, nodeName, message,
     usageType / usageAmount / usageUnit, metadata, createdAt (execution_at), logLevel.
     vacancyId / companyId son ayudas del prototipo: en la base van dentro de metadata.
   ============================================================================ */

// === MOCK ASSIGNMENT DATA (Dual: Sales Rep + SDR) ===
// `industry` conserva el texto crudo que escribió la fuente y ya no se muestra en ningún lado;
// `industryCode` es la clasificación contra el catálogo (null = sin clasificar).
// La marca de exportación (lastExportedBy / lastExportedAt / exportCount) la siembra seedExportState().
const MOCK_COMPANIES = [
  { id: 'comp-001', name: 'TechCorp Solutions', industry: 'Technology', industryCode: 'technology_software', location: 'Miami, FL', city: 'Miami', state: 'Florida', country: 'United States', phone: '+1 305-555-0100', website: 'https://techcorp.com', linkedinId: 'techcorp-solutions', indeedId: 'techcorp-solutions', sizeEmployees: 750, lastContactedAt: null, researchedAt: '2025-12-15', salesPitch: 'TechCorp offers customized solutions with demonstrable ROI within 6 months. Their 500+ engineering team guarantees 24/7 support and continuous updates.', pipelineStage: 'onboarding started', type: 'client', remoteViable: true, comercialId: 'uuid-staff-001', sdrId: 'uuid-staff-006', coordinatorId: 'uuid-staff-004', contactsCount: 2 },
  { id: 'comp-002', name: 'GlobalHealth Inc', industry: 'Hospital & Health Care', industryCode: 'healthcare', location: 'New York, NY', website: 'https://globalhealth.com', linkedinId: 'globalhealth-inc', indeedId: 'globalhealth-inc', sizeEmployees: 1200, lastContactedAt: null, researchedAt: '2026-01-10', salesPitch: 'GlobalHealth is expanding rapidly and needs staffing solutions for their new clinics.', pipelineStage: 'prospecting', type: 'prospect', remoteViable: true, comercialId: 'uuid-staff-001', sdrId: 'uuid-staff-007', coordinatorId: 'uuid-staff-004', contactsCount: 1 },
  { id: 'comp-003', name: 'FinServe Partners', industry: 'financial services', industryCode: 'financial_services', location: 'Chicago, IL', website: 'https://finserve.com', linkedinId: 'finserve-partners', indeedId: null, sizeEmployees: 320, lastContactedAt: null, researchedAt: '2026-02-02', salesPitch: 'Mid-market advisory firm scaling its back office; open to nearshore analysts.', pipelineStage: 'engaged', type: 'prospect', remoteViable: true, comercialId: 'uuid-staff-002', sdrId: 'uuid-staff-006', coordinatorId: 'uuid-staff-004', contactsCount: 1 },
  { id: 'comp-004', name: 'DataStream Analytics', industry: 'Computer Software', industryCode: 'technology_software', location: 'Austin, TX', website: 'https://datastream.io', linkedinId: 'datastream-analytics', indeedId: 'datastream-analytics', sizeEmployees: 85, lastContactedAt: null, researchedAt: '2026-03-18', salesPitch: 'Series A startup hiring fast with no internal recruiting team.', pipelineStage: 'lead', type: 'prospect', remoteViable: true, comercialId: null, sdrId: 'uuid-staff-006', coordinatorId: null, contactsCount: 1 },
  { id: 'comp-005', name: 'Meridian Logistics', industry: 'Transportation/Trucking/Railroad', industryCode: 'logistics_transportation', location: 'Dallas, TX', website: 'https://meridianlog.com', linkedinId: null, indeedId: null, sizeEmployees: 460, lastContactedAt: null, researchedAt: '2026-02-27', salesPitch: 'Regional carrier with heavy back-office load in dispatch and billing.', pipelineStage: 'initial appointment held', type: 'prospect', remoteViable: false, comercialId: 'uuid-staff-003', sdrId: null, coordinatorId: 'uuid-staff-004', contactsCount: 1 },
  { id: 'comp-006', name: 'NovaTech Industries', industry: 'Industrial Automation', industryCode: 'manufacturing', location: 'Seattle, WA', website: 'https://novatech.com', linkedinId: 'novatech-industries', indeedId: 'novatech-industries', sizeEmployees: 2100, lastContactedAt: null, researchedAt: '2026-01-29', salesPitch: 'Established client expanding shared services; recurring bilingual support demand.', pipelineStage: 'client', type: 'client', remoteViable: true, comercialId: 'uuid-staff-002', comercialIds: ['uuid-staff-002', 'uuid-staff-001'], sdrId: 'uuid-staff-007', coordinatorId: 'uuid-staff-008', coordinatorIds: ['uuid-staff-008', 'uuid-staff-004'], contactsCount: 2 },
  { id: 'comp-007', name: 'Summit Education', industry: 'education management', industryCode: 'education', location: 'Boston, MA', website: 'https://summitedu.org', linkedinId: 'summit-education', indeedId: null, sizeEmployees: 140, lastContactedAt: null, researchedAt: '2026-03-05', salesPitch: 'Charter network with seasonal admissions and enrollment support peaks.', pipelineStage: 'lead', type: 'prospect', remoteViable: true, comercialId: null, sdrId: null, coordinatorId: null, contactsCount: 0 },
  // El slug de LinkedIn viene guardado como dirección completa: el archivo exportado la entrega tal cual.
  { id: 'comp-008', name: 'Apex Retail Group', industry: 'Retail', industryCode: 'retail_ecommerce', location: 'Los Angeles, CA', website: 'https://apexretail.com', linkedinId: 'https://www.linkedin.com/company/apex-retail-group', indeedId: null, sizeEmployees: 5400, lastContactedAt: null, researchedAt: '2026-02-14', salesPitch: 'National retailer with high-volume seasonal hiring in customer care.', pipelineStage: 'prospecting', type: 'prospect', remoteViable: true, comercialId: 'uuid-staff-003', sdrId: 'uuid-staff-011', coordinatorId: 'uuid-staff-009', contactsCount: 0 },
  // Llegó de General US Openings, que crea la empresa sin industria de origen: queda sin clasificar.
  { id: 'comp-009', name: 'CloudBridge Systems', industry: '', industryCode: null, location: 'San Francisco, CA', website: 'https://cloudbridge.io', linkedinId: 'cloudbridge-systems', indeedId: 'cloudbridge-systems', sizeEmployees: 210, lastContactedAt: null, researchedAt: '2026-03-22', salesPitch: 'B2B SaaS scaling support coverage to US business hours.', pipelineStage: 'engaged', type: 'prospect', remoteViable: true, comercialId: 'uuid-staff-001', sdrId: 'uuid-staff-006', coordinatorId: 'uuid-staff-004', contactsCount: 1 },
  { id: 'comp-010', name: 'PharmaVita Labs', industry: 'Pharmaceuticals', industryCode: 'healthcare', location: 'Philadelphia, PA', website: 'https://pharmavita.com', linkedinId: null, indeedId: null, sizeEmployees: 890, lastContactedAt: null, researchedAt: '2025-11-08', salesPitch: 'Closed the cycle without moving forward; revisit next budget season.', pipelineStage: 'lost', type: 'inactive', remoteViable: false, comercialId: 'uuid-staff-002', sdrId: null, coordinatorId: 'uuid-staff-004', contactsCount: 1 },
  // Empresa todavía sin investigar: sin industria, tamaño, sitio web ni perfiles corporativos.
  { id: 'comp-011', name: 'Harbor Point Services', industry: '', industryCode: null, location: 'Tampa, FL', website: null, linkedinId: null, indeedId: null, sizeEmployees: null, lastContactedAt: null, researchedAt: null, salesPitch: null, pipelineStage: 'lead', type: 'prospect', remoteViable: true, comercialId: null, sdrId: null, coordinatorId: null, contactsCount: 0 }
];

// Mock contacts based on company_contacts schema.
// Lo guardado refleja el filtro de rol decisor de Company Decision Maker: el cargo se contrasta
// contra el catálogo de roles y cada empresa conserva sus contactos de primer nivel de decisión
// —CEO, President, Chairman, CFO, CRO, VP of Sales— o, solo cuando no tiene ninguno, un único
// alterno de segundo nivel (COO, Owner/Founder, Managing Director, Executive Director).
// Los cargos que no califican no llegan a company_contacts, así que una empresa puede quedar
// sin contactos: Summit Education, Apex Retail y Harbor Point son ese caso.
// Conviven dos generaciones: los que guardó el motor nuevo, con `role_code`, `decision_level`
// y `email_verification`, y los que dejó el pipeline anterior o cargó una persona, que tienen
// esos tres campos vacíos y por eso no cuentan como decisores (ver seedContactAnalysis).
const MOCK_CONTACTS = [
  { id: 'ct-001', companyId: 'comp-001', fullName: 'James Wilson', position: 'Chief Executive Officer', department: 'executive', seniorityLevel: 'c_suite', email: 'j.wilson@techcorp.com', phone: '+1 305-555-0101', directPhone: '+1 305-555-0100 ext 12', linkedinUrl: 'https://linkedin.com/in/jameswilson' },
  { id: 'ct-002', companyId: 'comp-001', fullName: 'Sarah Chen', position: 'VP of Sales', department: 'sales', seniorityLevel: 'vp', email: 's.chen@techcorp.com', phone: '+1 305-555-0102', linkedinUrl: 'https://linkedin.com/in/sarachen' },
  { id: 'ct-005', companyId: 'comp-002', fullName: 'Dr. Robert Kim', position: 'President & CEO', department: 'executive', seniorityLevel: 'c_suite', email: 'r.kim@globalhealth.com', phone: '+1 212-555-0201', linkedinUrl: 'https://linkedin.com/in/drrobertkim' },
  { id: 'ct-008', companyId: 'comp-003', fullName: 'Jennifer Lee', position: 'Chief Financial Officer', department: 'finance', seniorityLevel: 'c_suite', email: 'j.lee@finserve.com', phone: '+1 312-555-0302', linkedinUrl: 'https://linkedin.com/in/jenniferlee' },
  { id: 'ct-010', companyId: 'comp-004', fullName: 'Alex Rivera', position: 'Founder & CEO', department: 'executive', seniorityLevel: 'c_suite', email: 'a.rivera@datastream.io', phone: '+1 512-555-0401', linkedinUrl: 'https://linkedin.com/in/alexrivera' },
  // Meridian no tiene ningún contacto de primer nivel: se conserva un único alterno.
  { id: 'ct-011', companyId: 'comp-005', fullName: 'Karen White', position: 'Chief Operating Officer', department: 'operations', seniorityLevel: 'c_suite', email: 'k.white@meridianlog.com', phone: '+1 214-555-0501', linkedinUrl: 'https://linkedin.com/in/karenwhite' },
  { id: 'ct-013', companyId: 'comp-006', fullName: 'Rachel Green', position: 'Chief Executive Officer', department: 'executive', seniorityLevel: 'c_suite', email: 'r.green@novatech.com', phone: '+1 206-555-0601', linkedinUrl: 'https://linkedin.com/in/rachelgreen' },
  { id: 'ct-014', companyId: 'comp-006', fullName: 'Mark Johnson', position: 'VP Sales', department: 'sales', seniorityLevel: 'vp', email: 'm.johnson@novatech.com', phone: '+1 206-555-0602', linkedinUrl: 'https://linkedin.com/in/markjohnson' },
  { id: 'ct-021', companyId: 'comp-009', fullName: 'Sophia Nguyen', position: 'Chief Executive Officer', department: 'executive', seniorityLevel: 'c_suite', email: 's.nguyen@cloudbridge.io', phone: '+1 415-555-0901', linkedinUrl: 'https://linkedin.com/in/sophianguyen' },
  { id: 'ct-023', companyId: 'comp-010', fullName: 'Dr. Helen Moore', position: 'Chairwoman of the Board', department: 'executive', seniorityLevel: 'c_suite', email: 'h.moore@pharmavita.com', phone: '+1 215-555-1001', linkedinUrl: 'https://linkedin.com/in/drhelenmoore' },
  // Contactos anteriores al análisis de perfil: están en company_contacts y no tienen rol
  // normalizado ni nivel de decisión. Es el estado real de todo lo cargado antes de FPEA-2.
  { id: 'ct-003', companyId: 'comp-001', fullName: 'Linda Park', position: 'HR Manager', department: 'hr', seniorityLevel: 'manager', email: 'l.park@techcorp.com', phone: '+1 305-555-0103', linkedinUrl: 'https://linkedin.com/in/lindapark' },
  { id: 'ct-006', companyId: 'comp-002', fullName: 'Marcus Webb', position: 'Executive Assistant to the CEO', department: 'executive', seniorityLevel: 'entry', email: 'm.webb@globalhealth.com', phone: null, linkedinUrl: null }
];

function getContactsForCompany(companyId) {
  return MOCK_CONTACTS.filter(c => c.companyId === companyId);
}

// `source` es el pipeline que detectó la vacante (vacancies.source_project) y `sourcePortal`,
// el portal del que salió el aviso (vacancies.source). `detectedAt` (created_at) y `publishedDate`
// son dos fechas distintas y las siembra seedDetectionDates().
const MOCK_VACANCIES = [
  { id: 'vac-001', title: 'Senior Software Engineer', companyId: 'comp-001', status: 'contacted', source: 'general-us-openings', sourcePortal: 'linkedin', stateCode: 'FL', location: 'Miami, FL', workModality: 'remote', jobUrl: 'https://www.linkedin.com/jobs/view/3901247115', remoteViable: true, salary: '$120K - $150K', salaryBucket: '100-150', seniorityLevel: 'senior', department: 'Engineering', skills: 'Node.js, AWS, PostgreSQL, Docker', description: 'Build scalable microservices using Node.js and AWS.', comercialId: 'uuid-staff-001', comercialType: 'inherited', sdrId: 'uuid-staff-006', sdrType: 'inherited' },
  { id: 'vac-002', title: 'DevOps Lead', companyId: 'comp-001', status: 'proposal', source: 'general-us-openings', sourcePortal: 'indeed', stateCode: 'FL', location: 'Miami, FL', workModality: 'hybrid', jobUrl: 'https://www.indeed.com/viewjob?jk=8b1f4c02ad77e310', remoteViable: true, salary: '$130K - $160K', salaryBucket: '100-150', seniorityLevel: 'lead', department: 'Engineering', skills: 'Kubernetes, Terraform, CI/CD, Azure', description: 'Lead CI/CD pipeline architecture for cloud infrastructure.', comercialId: 'uuid-staff-001', comercialType: 'inherited', sdrId: 'uuid-staff-006', sdrType: 'inherited' },
  { id: 'vac-003', title: 'Product Manager', companyId: 'comp-001', status: 'detected', source: 'current-client-us-openings', sourcePortal: 'linkedin', stateCode: 'FL', location: 'Miami, FL', workModality: 'remote', jobUrl: 'https://www.linkedin.com/jobs/view/3899014772', remoteViable: true, salary: '$110K - $140K', salaryBucket: '100-150', seniorityLevel: 'mid', department: 'Product', skills: 'Roadmapping, Discovery, SQL, Agile', description: 'Drive product strategy for SaaS platform.', comercialId: 'uuid-staff-002', comercialType: 'direct', sdrId: 'uuid-staff-006', sdrType: 'inherited' },
  { id: 'vac-004', title: 'Data Scientist', companyId: 'comp-002', status: 'detected', source: 'general-us-openings', sourcePortal: 'linkedin', stateCode: 'NY', location: 'New York, NY', workModality: 'hybrid', jobUrl: 'https://www.linkedin.com/jobs/view/3902663841', remoteViable: true, salary: '$140K - $170K', salaryBucket: '150+', seniorityLevel: 'senior', department: 'Data', skills: 'Python, scikit-learn, MLflow, SQL', description: 'ML models for patient outcome prediction.', comercialId: 'uuid-staff-001', comercialType: 'inherited', sdrId: 'uuid-staff-007', sdrType: 'inherited' },
  { id: 'vac-005', title: 'Financial Analyst', companyId: 'comp-003', status: 'contacted', source: 'general-us-openings', sourcePortal: 'indeed', stateCode: 'IL', location: 'Chicago, IL', workModality: 'onsite', jobUrl: 'https://www.indeed.com/viewjob?jk=2fd903b7c1e845aa', remoteViable: true, salary: '$80K - $100K', salaryBucket: '50-100', seniorityLevel: 'mid', department: 'Finance', skills: 'Excel, Financial modeling, Power BI', description: 'Financial modeling and forecasting for investment portfolio.', comercialId: 'uuid-staff-002', comercialType: 'inherited', sdrId: 'uuid-staff-006', sdrType: 'inherited' },
  { id: 'vac-006', title: 'React Developer', companyId: 'comp-004', status: 'detected', source: 'general-us-openings', sourcePortal: 'linkedin', stateCode: 'TX', location: 'Austin, TX', workModality: 'remote', jobUrl: 'https://www.linkedin.com/jobs/view/3903771208', remoteViable: true, salary: '$90K - $120K', salaryBucket: '50-100', seniorityLevel: 'mid', department: 'Engineering', skills: 'React, TypeScript, GraphQL', description: 'Frontend development with React and TypeScript.', comercialId: null, comercialType: null, sdrId: 'uuid-staff-006', sdrType: 'inherited' },
  { id: 'vac-007', title: 'Supply Chain Manager', companyId: 'comp-005', status: 'won', source: 'current-client-us-openings', sourcePortal: 'indeed', stateCode: 'TX', location: 'Dallas, TX', workModality: 'onsite', jobUrl: 'https://www.indeed.com/viewjob?jk=71ac4e9d0b3f6612', remoteViable: false, salary: '$95K - $115K', salaryBucket: '50-100', seniorityLevel: 'lead', department: 'Operations', skills: 'S&OP, SAP, Demand planning', description: 'End-to-end supply chain optimization.', comercialId: 'uuid-staff-003', comercialType: 'inherited', sdrId: null, sdrType: null },
  { id: 'vac-008', title: 'QA Automation Engineer', companyId: 'comp-006', status: 'contacted', source: 'general-us-openings', sourcePortal: 'linkedin', stateCode: 'WA', location: 'Seattle, WA', workModality: 'hybrid', jobUrl: 'https://www.linkedin.com/jobs/view/3897520946', remoteViable: true, salary: '$100K - $130K', salaryBucket: '100-150', seniorityLevel: 'mid', department: 'Engineering', skills: 'Playwright, Python, CI/CD', description: 'Build automated test suites for manufacturing control systems.', comercialId: 'uuid-staff-002', comercialType: 'inherited', sdrId: 'uuid-staff-007', sdrType: 'inherited' },
  { id: 'vac-009', title: 'UX Researcher', companyId: 'comp-009', status: 'detected', source: 'general-us-openings', sourcePortal: 'linkedin', stateCode: 'CA', location: 'San Francisco, CA', workModality: 'remote', jobUrl: 'https://www.linkedin.com/jobs/view/3904118530', remoteViable: true, salary: '$105K - $130K', salaryBucket: '100-150', seniorityLevel: 'mid', department: 'Design', skills: 'User interviews, Usability testing, Figma', description: 'User research for B2B SaaS products.', comercialId: 'uuid-staff-001', comercialType: 'inherited', sdrId: 'uuid-staff-006', sdrType: 'inherited' },
  { id: 'vac-010', title: 'Marketing Coordinator', companyId: 'comp-008', status: 'lost', source: 'general-us-openings', sourcePortal: 'indeed', stateCode: 'CA', location: 'Los Angeles, CA', workModality: 'hybrid', jobUrl: 'https://www.indeed.com/viewjob?jk=5c08a26fb914d773', remoteViable: true, salary: '$55K - $70K', salaryBucket: '50-100', seniorityLevel: 'entry', department: 'Marketing', skills: 'HubSpot, Paid media, Copywriting', description: 'Manage digital marketing campaigns for retail brand.', comercialId: 'uuid-staff-003', comercialType: 'inherited', sdrId: 'uuid-staff-011', sdrType: 'inherited' }
];

// === ON-DEMAND OPENINGS (ODO) ===
// Seed last_scraped_at per company (base for the cooldown). null = never scraped on-demand.
(function seedOdState() {
  function daysAgo(n) { var d = new Date(); d.setDate(d.getDate() - n); return d.toISOString().slice(0, 10); }
  var seed = { 'comp-001': daysAgo(2), 'comp-003': daysAgo(1), 'comp-006': daysAgo(18), 'comp-009': daysAgo(40) };
  MOCK_COMPANIES.forEach(function (c) { c.lastScrapedAt = seed[c.id] || null; });
})();

// Seed portal URLs per company (base de los badges LinkedIn/Indeed). Reutiliza company.linkedinId / indeedId,
// que la base guarda como slug: las direcciones navegables se rearman con los helpers del final del archivo.
(function seedPortalUrls() {
  MOCK_COMPANIES.forEach(function (c) {
    c.linkedinUrl = companyLinkedinUrl(c) || null;
    c.indeedUrl = companyIndeedUrl(c) || null;
  });
})();

// On-demand vacancies (origin = on_demand) returned by a previous on-demand run
MOCK_VACANCIES.push(
  { id: 'vac-od-001', title: 'Bilingual Customer Service Rep', companyId: 'comp-006', status: 'detected', source: 'on_demand_openings', sourcePortal: 'linkedin', stateCode: 'WA', location: 'Seattle, WA', workModality: 'remote', jobUrl: 'https://www.linkedin.com/jobs/view/3906442017', remoteViable: true, salary: '$45K - $55K', salaryBucket: '50-100', seniorityLevel: 'entry', department: 'Customer Service', skills: 'English C1, CRM, Inbound support', description: 'Inbound/outbound support for US customers, English C1+.', comercialId: 'uuid-staff-002', comercialType: 'inherited', sdrId: 'uuid-staff-007', sdrType: 'inherited' },
  { id: 'vac-od-002', title: 'Collections Specialist', companyId: 'comp-006', status: 'detected', source: 'on_demand_openings', sourcePortal: 'indeed', stateCode: 'WA', location: 'Seattle, WA', workModality: 'remote', jobUrl: 'https://www.indeed.com/viewjob?jk=93bd1170e5c2a408', remoteViable: true, salary: '$50K - $62K', salaryBucket: '50-100', seniorityLevel: 'mid', department: 'Finance', skills: 'B2B collections, Bilingual, ERP', description: 'B2B collections, bilingual.', comercialId: 'uuid-staff-002', comercialType: 'inherited', sdrId: 'uuid-staff-007', sdrType: 'inherited' },
  { id: 'vac-od-003', title: 'Virtual Assistant', companyId: 'comp-009', status: 'detected', source: 'on_demand_openings', sourcePortal: 'linkedin', stateCode: 'CA', location: 'San Francisco, CA', workModality: 'remote', jobUrl: 'https://www.linkedin.com/jobs/view/3905880134', remoteViable: true, salary: '$40K - $50K', salaryBucket: '0-50', seniorityLevel: 'entry', department: 'Operations', skills: 'Calendar management, English C1, Google Workspace', description: 'Executive assistant, fully remote.', comercialId: 'uuid-staff-001', comercialType: 'inherited', sdrId: 'uuid-staff-006', sdrType: 'inherited' }
);

// === FECHAS DE DETECCIÓN Y PUBLICACIÓN (HUSPL-1.1) ===
// Se siembran relativas a hoy para que el rango "Detected" siempre tenga material que recortar.
// El offset de publicación es mayor o igual al de detección: el aviso se publicó antes de que el
// sistema lo detectara, y `vac-007` es el caso extremo —publicada hace meses, detectada esta semana—
// que es justo lo que el criterio anterior sobre la fecha de publicación dejaba fuera.
(function seedDetectionDates() {
  function daysAgo(n) { var d = new Date(); d.setDate(d.getDate() - n); return d.toISOString().slice(0, 10); }
  var companyOffsets = {
    'comp-001': 120, 'comp-002': 96, 'comp-003': 74, 'comp-004': 41, 'comp-005': 63,
    'comp-006': 133, 'comp-007': 17, 'comp-008': 52, 'comp-009': 9, 'comp-010': 148, 'comp-011': 3
  };
  MOCK_COMPANIES.forEach(function (c) {
    c.createdAt = daysAgo(companyOffsets[c.id] !== undefined ? companyOffsets[c.id] : 90);
    c.lastContactedAt = c.lastContactedAt || null;
  });
  // [detección, publicación] en días atrás
  var vacancyOffsets = {
    'vac-001': [28, 34], 'vac-002': [26, 30], 'vac-003': [12, 15], 'vac-004': [11, 13],
    'vac-005': [19, 26], 'vac-006': [6, 8], 'vac-007': [4, 97], 'vac-008': [33, 38],
    'vac-009': [8, 9], 'vac-010': [45, 51],
    'vac-od-001': [2, 2], 'vac-od-002': [2, 3], 'vac-od-003': [5, 6]
  };
  MOCK_VACANCIES.forEach(function (v) {
    var o = vacancyOffsets[v.id] || [30, 35];
    v.detectedAt = daysAgo(o[0]);
    v.publishedDate = daysAgo(o[1]);
  });
  // Última vez contactada de las empresas que ya entraron en conversación.
  var contactedOffsets = { 'comp-001': 7, 'comp-002': 21, 'comp-003': 14, 'comp-005': 45, 'comp-006': 5, 'comp-010': 112 };
  MOCK_COMPANIES.forEach(function (c) {
    if (contactedOffsets[c.id] !== undefined) c.lastContactedAt = daysAgo(contactedOffsets[c.id]) + ' 09:30';
  });
  MOCK_CONTACTS.forEach(function (ct) {
    var company = MOCK_COMPANIES.find(function (c) { return c.id === ct.companyId; });
    ct.createdAt = company ? company.createdAt : daysAgo(60);
  });
})();

// === MEMORIA DE EXPORTACIÓN (HUSPL-0.2) ===
// Cada empresa, vacante y contacto recuerda quién lo exportó por última vez, cuándo, y cuántas
// veces salió en total. Es un único juego de campos por registro: la última exportación sea de quien
// sea, no una marca por usuario. Se siembra parte del universo como ya repartido para que el filtro
// por estado de exportación arranque con contenido en sus tres valores.
(function seedExportState() {
  function daysAgo(n) { var d = new Date(); d.setDate(d.getDate() - n); return d.toISOString().slice(0, 10); }
  var seed = {
    // Ana Rodríguez (coordinadora, usuario demo) — aparecen bajo "Exported by me" en su sesión
    'comp-002': ['uuid-staff-004', 2, 1],
    'vac-002': ['uuid-staff-004', 2, 1],
    'vac-od-001': ['uuid-staff-004', 1, 1],
    // Roberto Vargas y Patricia Morales — aparecen bajo "Exported by others"
    'comp-006': ['uuid-staff-008', 5, 2],
    'comp-010': ['uuid-staff-009', 9, 1],
    'vac-005': ['uuid-staff-008', 5, 3],
    'vac-007': ['uuid-staff-009', 12, 1]
  };
  function apply(record) {
    var mark = seed[record.id];
    record.lastExportedBy = mark ? mark[0] : null;
    record.lastExportedAt = mark ? daysAgo(mark[1]) + ' 16:45' : null;
    record.exportCount = mark ? mark[2] : 0;
  }
  MOCK_COMPANIES.forEach(apply);
  MOCK_VACANCIES.forEach(apply);
  // Los contactos salen en el archivo junto a su empresa: heredan su marca.
  MOCK_CONTACTS.forEach(function (ct) {
    var company = MOCK_COMPANIES.find(function (c) { return c.id === ct.companyId; });
    ct.lastExportedBy = company ? company.lastExportedBy : null;
    ct.lastExportedAt = company ? company.lastExportedAt : null;
    ct.exportCount = company ? company.exportCount : 0;
  });
})();

// ODO config (single window) — persisted in localStorage. La ventana es a la vez cool-down y antigüedad máx. de vacantes.
var ODO_DEFAULTS = { windowDays: 1, minWindowDays: 1 };
function getOdConfig() {
  try { var s = JSON.parse(localStorage.getItem('odoConfig')) || {}; return Object.assign({}, ODO_DEFAULTS, s); }
  catch (e) { return Object.assign({}, ODO_DEFAULTS); }
}
function setOdConfig(patch) {
  var merged = Object.assign(getOdConfig(), patch || {});
  localStorage.setItem('odoConfig', JSON.stringify({ windowDays: merged.windowDays }));
  return merged;
}
// Cooldown evaluation for one company against the current window.
// inCooldown = scrapeada dentro de la ventana; el cool-down siempre bloquea (blocked = inCooldown).
function getCooldownInfo(company) {
  var cfg = getOdConfig();
  if (!company || !company.lastScrapedAt) return { inCooldown: false, blocked: false, lastScrapedAt: null, daysSince: null, eligibleInDays: 0, windowDays: cfg.windowDays };
  var last = new Date(company.lastScrapedAt);
  var daysSince = Math.floor((Date.now() - last.getTime()) / 86400000);
  var inCooldown = daysSince < cfg.windowDays;
  return { inCooldown: inCooldown, blocked: inCooldown, lastScrapedAt: company.lastScrapedAt, daysSince: daysSince, eligibleInDays: Math.max(0, cfg.windowDays - daysSince), windowDays: cfg.windowDays };
}

// === ROLE-BASED ACCESS FUNCTIONS ===

function getCurrentUser() {
  const data = localStorage.getItem('user');
  return data ? JSON.parse(data) : null;
}

function getCurrentRole() {
  const user = getCurrentUser();
  return user ? user.role : null;
}

function getRoleName() {
  const role = getCurrentRole();
  return role && ROLES[role] ? ROLES[role].name : '';
}

// Can see all records — coordinador, supervisor and admin
function canViewAll() {
  const role = getCurrentRole();
  return role === 'coordinador' || role === 'supervisor' || role === 'administrador';
}

// Can assign («Manage») — coordinador, supervisor and admin
function canAssign() {
  const role = getCurrentRole();
  return role === 'coordinador' || role === 'supervisor' || role === 'administrador';
}

// Vacancy detail «Edit» and «Delete» — only admin (HUSPL-1.3)
function canEditVacancy() {
  return getCurrentRole() === 'administrador';
}

function canDeleteVacancy() {
  return getCurrentRole() === 'administrador';
}

// Company detail «Delete» — coordinador, supervisor and admin (HUSPL-1.4)
function canDeleteCompany() {
  const role = getCurrentRole();
  return role === 'coordinador' || role === 'supervisor' || role === 'administrador';
}

// Una empresa o vacante puede tener varios Sales Rep y varios coordinadores o supervisores a
// cargo; el SDR sigue siendo uno (HUSPL-2.9). comercialIds / coordinatorIds son las listas, y
// comercialId / coordinatorId quedan en el primero de cada una para lo que lee un solo nombre.
function salesRepIdsOf(rec) {
  if (!rec) return [];
  return rec.comercialIds ? rec.comercialIds.slice() : (rec.comercialId ? [rec.comercialId] : []);
}
function coordinatorIdsOf(rec) {
  if (!rec) return [];
  return rec.coordinatorIds ? rec.coordinatorIds.slice() : (rec.coordinatorId ? [rec.coordinatorId] : []);
}
function setSalesReps(rec, ids) { rec.comercialIds = ids.slice(); rec.comercialId = ids[0] || null; }
function setCoordinators(rec, ids) { rec.coordinatorIds = ids.slice(); rec.coordinatorId = ids[0] || null; }
function sameIds(a, b) { return a.slice().sort().join('|') === b.slice().sort().join('|'); }

// Al guardar la asignación, el Coordinator o el Supervisor que guarda se suma a los coordinadores
// a cargo, sin quitar a los demás. Si guarda el Administrator, la lista queda como la dejó (HUSPL-2.9).
function coordinatorsOnSave(ids) {
  const user = getCurrentUser();
  const out = (ids || []).slice();
  if (user && (user.role === 'coordinador' || user.role === 'supervisor') && out.indexOf(user.id) === -1) out.push(user.id);
  return out;
}

// Una empresa creada con «New company» queda asignada a quien la crea, en el puesto de su rol.
// La que crea el Administrator queda sin asignar (HUSPL-1.4).
function creatorAssignment() {
  const user = getCurrentUser();
  const role = user ? user.role : null;
  return {
    comercialId: role === 'comercial' ? user.id : null,
    sdrId: role === 'sdr' ? user.id : null,
    coordinatorId: role === 'coordinador' || role === 'supervisor' ? user.id : null
  };
}

// «Search Positions»: Sales Rep y SDR no buscan una empresa que en su puesto tiene asignada a
// otra persona. Un puesto vacío no bloquea; coordinación y Administrator no tienen bloqueo (HUSPL-2.3).
function isAssignedToOther(company) {
  const user = getCurrentUser();
  if (!user || !company) return false;
  if (user.role === 'comercial') { const ids = salesRepIdsOf(company); return ids.length > 0 && ids.indexOf(user.id) === -1; }
  if (user.role === 'sdr') return !!company.sdrId && company.sdrId !== user.id;
  return false;
}

// Can access admin section — only admin
function canAccessAdmin() {
  return getCurrentRole() === 'administrador';
}

// Can see team KPIs — coordinador, supervisor and admin
function canViewTeamKPIs() {
  const role = getCurrentRole();
  return role === 'coordinador' || role === 'supervisor' || role === 'administrador';
}

// Is a personal-view role (sees only own assignments)
function isPersonalRole() {
  const role = getCurrentRole();
  return role === 'comercial' || role === 'sdr';
}

// Open Positions «Export» — the five roles; each one exports what they see (HUSPL-1.3)
function canExportPositions() {
  return !!ROLES[getCurrentRole()];
}

// Companies «Export» — only coordinador, supervisor, admin (HUSPL-1.4)
function canExportCompanies() {
  const role = getCurrentRole();
  return role === 'coordinador' || role === 'supervisor' || role === 'administrador';
}

// La marca de exportación es de coordinación: solo esos roles ven el aviso de registros ya
// exportados y solo sus exportaciones dejan la marca. Sales Rep y SDR exportan su cartera sin
// verla ni dejarla (HUSPL-1.3).
// HUSPL-4.3: marcan Coordinator y Supervisor; la exportación del Administrator no cambia la marca.
function tracksExportStatus() {
  return canViewAll() && getCurrentRole() !== 'administrador';
}

function getActiveByRole(roleKey) {
  return TEAM_MEMBERS.filter(m => m.roleKey === roleKey && m.isActive);
}

function getActiveCommercials() { return getActiveByRole('comercial'); }
function getActiveSDRs() { return getActiveByRole('sdr'); }

function getMemberById(id) {
  return TEAM_MEMBERS.find(m => m.id === id) || null;
}

// Email del staff asignado a un slot. Es lo que entregan las columnas de asignación de los archivos.
function staffEmail(id) {
  const member = id ? getMemberById(id) : null;
  return member ? member.email : '';
}
// Varios asignados en un mismo puesto van en la misma celda, separados por «; ».
function staffEmails(ids) { return (ids || []).map(staffEmail).filter(Boolean).join('; '); }

// === ENLACES CORPORATIVOS ===
// company.linkedin_id y company.indeed_id guardan el slug, no la dirección: el flujo de investigación
// les quita el protocolo, el www. y el path antes de persistirlos. Acá se rearma la dirección navegable.
// El dato viene inconsistente entre flujos, así que un valor que ya trae el dominio se entrega tal cual.
function rebuildPortalUrl(id, prefix, domain) {
  if (!id) return '';
  const raw = String(id).trim();
  if (!raw) return '';
  if (/^https?:\/\//i.test(raw) || raw.toLowerCase().indexOf(domain) !== -1) return raw;
  return prefix + raw;
}

function companyLinkedinUrl(company) {
  return company ? rebuildPortalUrl(company.linkedinId, 'https://www.linkedin.com/company/', 'linkedin.com') : '';
}

function companyIndeedUrl(company) {
  return company ? rebuildPortalUrl(company.indeedId, 'https://www.indeed.com/cmp/', 'indeed.com') : '';
}

// === ESTADO DE EXPORTACIÓN (HUSPL-2.3 / HUSPL-2.4) ===
const EXPORT_STATUS_OPTIONS = [
  { value: 'not_exported', label: 'Not exported' },
  { value: 'exported_by_me', label: 'Exported by me' },
  { value: 'exported_by_others', label: 'Exported by others' },
  { value: 'all', label: 'All' }
];

// Los cuatro valores del filtro solo aplican a los roles de coordinación; para Sales Rep y SDR
// el listado se comporta como antes de la épica.
function canFilterByExportStatus() {
  return canViewAll();
}

function getExportStatus(record) {
  const user = getCurrentUser();
  if (!record || !record.lastExportedBy) return 'not_exported';
  return user && record.lastExportedBy === user.id ? 'exported_by_me' : 'exported_by_others';
}

// Marca los registros entregados con quién los exportó y cuándo, e incrementa su conteo.
// Se ejecuta después de componer el archivo: el contenido entregado no depende de esta marca.
function markExported(records) {
  const user = getCurrentUser();
  if (!user || !records || !records.length) return;
  const now = new Date();
  const stamp = now.toISOString().slice(0, 10) + ' ' +
    String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
  records.forEach(r => {
    r.lastExportedBy = user.id;
    r.lastExportedAt = stamp;
    r.exportCount = (r.exportCount || 0) + 1;
  });
}

// Cuántos registros del recorte ya salieron alguna vez — alimenta el aviso de solapamiento del popup.
function countAlreadyExported(records) {
  return (records || []).filter(r => r && r.lastExportedBy).length;
}

// Get companies visible to current user
function getVisibleCompanies() {
  const user = getCurrentUser();
  if (!user) return [];
  if (canViewAll()) return MOCK_COMPANIES;
  if (user.role === 'comercial') return MOCK_COMPANIES.filter(c => salesRepIdsOf(c).indexOf(user.id) !== -1);
  if (user.role === 'sdr') return MOCK_COMPANIES.filter(c => c.sdrId === user.id);
  return [];
}

// La empresa está en la cartera de quien la mira: Sales Rep y SDR, si son de los asignados en su
// puesto; Coordinator, Supervisor y Administrator trabajan cualquiera. Habilita Run research y el
// alta, la edición y la baja de decisores en la ficha (HUSPL-2.6 y HUSPL-2.7).
function isInPortfolio(company) {
  const user = getCurrentUser();
  if (!user || !company) return false;
  if (canViewAll()) return true;
  if (user.role === 'comercial') return salesRepIdsOf(company).indexOf(user.id) !== -1;
  if (user.role === 'sdr') return company.sdrId === user.id;
  return false;
}

// Get vacancies visible to current user
function getVisibleVacancies() {
  const user = getCurrentUser();
  if (!user) return [];
  if (canViewAll()) return MOCK_VACANCIES;
  if (user.role === 'comercial') return MOCK_VACANCIES.filter(v => salesRepIdsOf(v).indexOf(user.id) !== -1);
  if (user.role === 'sdr') return MOCK_VACANCIES.filter(v => v.sdrId === user.id);
  return [];
}

// === SESSION MANAGEMENT ===

function initSession() {
  const user = getCurrentUser();
  if (!user) { window.location.href = 'index.html?error=signin'; return null; }
  return user;
}

function logout() {
  localStorage.removeItem('user');
  window.location.href = 'index.html';
}

// === SIDEBAR RENDERING ===

/* === Header: título de producto + controles ===
   La plataforma es en inglés; el prototipo no tiene selector de idioma. El único control
   del header, además del colapso del menú, es el toggle de tema, que monta theme.js
   dentro de #header-controls. */
function renderHeaderControls() {
  const header = document.querySelector('.header');
  if (!header || document.getElementById('header-controls')) return;

  /* boton para ocultar/mostrar el sidebar (desktop) */
  const hb = document.createElement('button');
  hb.type = 'button';
  hb.className = 'header-icon-btn sidebar-collapse-btn';
  hb.title = 'Hide/show menu';
  hb.setAttribute('aria-label', 'Hide/show menu');
  hb.innerHTML = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" x2="20" y1="6" y2="6"></line><line x1="4" x2="20" y1="12" y2="12"></line><line x1="4" x2="20" y1="18" y2="18"></line></svg>';
  hb.addEventListener('click', function () {
    // Hasta 768 px el menú es un panel que se abre encima; en escritorio se oculta/muestra.
    if (window.matchMedia('(max-width: 768px)').matches) { toggleSidebar(); return; }
    const collapsed = document.body.classList.toggle('sidebar-collapsed');
    try { localStorage.setItem('sidebarCollapsed', collapsed ? '1' : '0'); } catch (e) {}
  });
  header.insertBefore(hb, header.firstChild);
  try {
    if (localStorage.getItem('sidebarCollapsed') === '1') document.body.classList.add('sidebar-collapsed');
  } catch (e) {}
  const wrap = document.createElement('div');
  wrap.id = 'header-controls';
  wrap.className = 'header-controls';
  header.appendChild(wrap);

  /* theme.js monta el toggle apenas el DOM está listo. Una página que llama a esta
     función desde su propio DOMContentLoaded llega tarde y el botón ya quedó flotando
     sobre el body: se reubica en el header en vez de dejarlo suelto. */
  const toggle = document.getElementById('theme-toggle');
  if (toggle) wrap.appendChild(toggle);
}

function renderSidebar(activePage) {
  const user = getCurrentUser();
  if (!user) return;

  const roleName = getRoleName();
  const initials = user.name.split(' ').map(n => n[0]).join('');
  const showAdmin = canAccessAdmin();

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', href: 'dashboard.html', icon: '<rect width="7" height="9" x="3" y="3" rx="1"></rect><rect width="7" height="5" x="14" y="3" rx="1"></rect><rect width="7" height="9" x="14" y="12" rx="1"></rect><rect width="7" height="5" x="3" y="16" rx="1"></rect>' },
    { id: 'vacancies', label: 'Open Positions', href: 'open-positions.html', icon: '<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path><rect width="20" height="14" x="2" y="6" rx="2"></rect>' },
    { id: 'companies', label: 'Companies', href: 'prospects.html', icon: '<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"></path><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"></path><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"></path><path d="M10 6h4"></path><path d="M10 10h4"></path><path d="M10 14h4"></path><path d="M10 18h4"></path>' }
  ];
  const adminItems = [
    { id: 'admin-users', label: 'Users', href: 'admin-users.html', icon: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path>' },
    { id: 'settings', label: 'Settings', href: 'settings.html', icon: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path><circle cx="12" cy="12" r="3"></circle>' }
  ];

  function renderNavItem(item) {
    const isActive = activePage === item.id ? ' active' : '';
    return `<a href="${item.href}" class="nav-item${isActive}">
      <svg class="nav-icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${item.icon}</svg>
      <span>${item.label}</span>
    </a>`;
  }

  let adminSection = '';
  if (showAdmin) {
    adminSection = `<div class="nav-section"><span class="nav-section-title">Administration</span>${adminItems.map(renderNavItem).join('')}</div>`;
  }

  const sidebarHTML = `
    <aside class="sidebar" id="sidebar">
      <div class="sidebar-header">
        <div class="sidebar-logo"><img src="SolvoGlobal_Logo_Color.png" alt="Solvo" class="sidebar-logo-img" /></div>
      </div>
      <nav class="sidebar-nav">
        <div class="nav-section">${navItems.map(renderNavItem).join('')}</div>
        ${adminSection}
      </nav>
      <div class="sidebar-footer">
        <div class="sidebar-user">
          <div class="user-avatar">${initials}</div>
          <div class="user-info">
            <span class="user-name">${user.name}</span>
            <span class="badge badge-role badge-role-${user.role}">${roleName}</span>
          </div>
        </div>
        <button class="btn-logout" onclick="logout()" title="Sign out">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" x2="9" y1="12" y2="12"></line>
          </svg>
        </button>
      </div>
    </aside>`;

  const container = document.getElementById('sidebar-container');
  if (container) container.innerHTML = sidebarHTML;

  renderHeaderControls();
}

// === SIDEBAR MOBILE TOGGLE ===
function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.querySelector('.sidebar-overlay');
  if (sidebar) sidebar.classList.toggle('open');
  if (overlay) overlay.classList.toggle('show');
}
function closeSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.querySelector('.sidebar-overlay');
  if (sidebar) sidebar.classList.remove('open');
  if (overlay) overlay.classList.remove('show');
}
document.addEventListener('keydown', function(e) { if (e.key === 'Escape') closeSidebar(); });

// === CAPAS: MODALES, POPUPS Y LISTAS DESPLEGABLES ===
// Comportamiento común a todas las capas, sin depender del código de cada página:
//  · Esc cierra solo la capa de arriba: primero una lista abierta (sugerencias de un campo
//    dentro de un modal o un filtro de la barra), después el modal o popup.
//  · Al abrirse una capa el foco entra en su primer campo —o en el diálogo, en pantallas
//    táctiles, para no levantar el teclado—; al cerrarse vuelve al botón que la abrió.
//  · floatList() saca la lista de sugerencias de un campo del recorte del cuerpo del modal.
//  · fitBarDropdown() abre hacia arriba, o con menos alto, un desplegable de la barra que no
//    cabe debajo.
// El bloqueo del desplazamiento de la página de atrás es CSS (styles.css, html:has(...)).
const LAYER_SELECTOR = '.modal-overlay.active, .op-modal.open, .assign-popup-overlay';
const LAYER_BOX = '.modal, .op-modal-box, .assign-popup';

// Capas abiertas de abajo hacia arriba: por z-index y, a igual z-index, por orden en el documento.
function openLayers() {
  return Array.prototype.slice.call(document.querySelectorAll(LAYER_SELECTOR)).sort(function (a, b) {
    const za = parseInt(getComputedStyle(a).zIndex, 10) || 0, zb = parseInt(getComputedStyle(b).zIndex, 10) || 0;
    if (za !== zb) return za - zb;
    return (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) ? -1 : 1;
  });
}

function isShown(el) {
  return !!el && el.isConnected && !el.hidden && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
}

// ---- Listas flotantes dentro de modales -----------------------------------------
// La lista queda fija a la ventana con la posición del campo: no la recorta el overflow del
// cuerpo del modal. Se abre hacia arriba si abajo no cabe, ajusta su alto al espacio que hay
// y sigue al campo cuando se desplaza el cuerpo o cambia la ventana. Si el campo sale de la
// vista de su contenedor, la lista se esconde hasta que vuelva.
// options: { close() } — cómo se cierra la lista (Esc); por defecto, `hidden`.
const FLOAT_LISTS = [];

function floatList(anchor, list, options) {
  if (!anchor || !list) return null;
  // Fuera del orden de Tab: a las opciones se llega con las flechas desde el campo.
  if (!list.hasAttribute('tabindex')) list.setAttribute('tabindex', '-1');
  for (let i = FLOAT_LISTS.length - 1; i >= 0; i--) {
    const e = FLOAT_LISTS[i];
    if (e.list === list || !e.list.isConnected || !e.anchor.isConnected) FLOAT_LISTS.splice(i, 1);
  }
  if (!list.dataset.floatMax) list.dataset.floatMax = parseFloat(getComputedStyle(list).maxHeight) || 280;
  const entry = { anchor: anchor, list: list, close: options && options.close };
  list.classList.add('float-list');
  FLOAT_LISTS.push(entry);
  placeFloatList(entry);
  return entry;
}

// Área visible del contenedor desplazable más cercano del campo (o la ventana).
function scrollViewOf(el) {
  let top = 0, bottom = window.innerHeight;
  for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
    if (/(auto|scroll)/.test(getComputedStyle(a).overflowY)) {
      const r = a.getBoundingClientRect();
      top = Math.max(top, r.top); bottom = Math.min(bottom, r.bottom);
      break;
    }
  }
  return { top: top, bottom: bottom };
}

function placeFloatList(entry) {
  const list = entry.list, anchor = entry.anchor;
  if (!list.isConnected || list.hidden || getComputedStyle(list).display === 'none' || !anchor.isConnected) return;
  const r = anchor.getBoundingClientRect();
  const vh = window.innerHeight, vw = document.documentElement.clientWidth;
  const gap = 4, edge = 8, max = Number(list.dataset.floatMax) || 280;
  const view = scrollViewOf(anchor);
  list.style.visibility = (r.bottom <= view.top + 4 || r.top >= view.bottom - 4) ? 'hidden' : '';
  const natural = Math.min(max, list.scrollHeight + 2);
  const below = vh - r.bottom - gap - edge, above = r.top - gap - edge;
  // Abajo es lo habitual: se abre hacia arriba solo si abajo no entra ni una lista corta.
  const up = below < Math.min(natural, 180) && above > below;
  const room = up ? above : below;
  list.style.position = 'fixed';
  list.style.zIndex = '30';
  list.style.right = 'auto';
  list.style.margin = '0';
  list.style.width = Math.round(r.width) + 'px';
  list.style.left = Math.round(Math.max(edge, Math.min(r.left, vw - edge - r.width))) + 'px';
  list.style.maxHeight = Math.round(Math.max(Math.min(natural, 120), Math.min(max, room))) + 'px';
  if (up) { list.style.top = 'auto'; list.style.bottom = Math.round(vh - r.top + gap) + 'px'; }
  else { list.style.bottom = 'auto'; list.style.top = Math.round(r.bottom + gap) + 'px'; }
  list.classList.toggle('is-up', up);
}

function placeFloatLists() { FLOAT_LISTS.forEach(placeFloatList); }

// La opción activa (flechas del teclado) siempre a la vista dentro de su lista.
function keepOptionVisible(list, option) {
  if (!list || !option) return;
  const top = option.offsetTop, bottom = top + option.offsetHeight;
  if (top < list.scrollTop) list.scrollTop = top;
  else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight;
}

function closeFloatList(entry) {
  if (entry.close) entry.close();
  else entry.list.hidden = true;
}

window.addEventListener('resize', function () { placeFloatLists(); fitOpenBarDropdowns(); });
document.addEventListener('scroll', function (e) {
  // El desplazamiento dentro de la propia lista no la recoloca.
  if (FLOAT_LISTS.length && !FLOAT_LISTS.some(function (x) { return x.list === e.target || (e.target.nodeType === 1 && x.list.contains(e.target)); })) placeFloatLists();
  if (e.target === document) fitOpenBarDropdowns();
}, true);

// ---- Desplegables de la barra (filtros rápidos) -----------------------------------
// En escritorio el panel cuelga del botón: si abajo no cabe y arriba hay más lugar se abre
// hacia arriba, y la lista toma el alto que quede. En teléfono es una hoja inferior (CSS).
function fitBarDropdown(wrap, panel, list) {
  if (!wrap || !panel) return;
  wrap.classList.remove('is-up', 'is-start');
  if (list) list.style.maxHeight = '';
  if (!isShown(panel) || getComputedStyle(panel).position === 'fixed') return;
  // Alineado al borde derecho del botón, el panel no puede meterse bajo el menú lateral (pasa
  // en tablet, cuando los filtros bajan a la izquierda): en ese caso arranca en el botón.
  const area = (wrap.closest('.main-content') || document.documentElement).getBoundingClientRect();
  if (panel.getBoundingClientRect().left < Math.max(0, area.left) + 8) wrap.classList.add('is-start');
  const r = wrap.getBoundingClientRect(), vh = window.innerHeight, edge = 8, gap = 8;
  const below = vh - r.bottom - gap - edge, above = r.top - gap - edge;
  const h = panel.offsetHeight;
  if (h <= below) return;
  const up = above > below;
  if (up) wrap.classList.add('is-up');
  if (list) {
    const room = (up ? above : below) - (h - list.offsetHeight);
    const cap = parseFloat(getComputedStyle(list).maxHeight) || list.offsetHeight;
    list.style.maxHeight = Math.max(120, Math.min(cap, room)) + 'px';
  }
}
const BAR_DROPDOWNS = [];
// d: { wrap, panel, list, isOpen(), close(focusToggle) } — Esc y el ajuste al desplazar la página.
function registerBarDropdown(d) {
  for (let i = BAR_DROPDOWNS.length - 1; i >= 0; i--) {
    if (BAR_DROPDOWNS[i].wrap === d.wrap || !BAR_DROPDOWNS[i].wrap.isConnected) BAR_DROPDOWNS.splice(i, 1);
  }
  BAR_DROPDOWNS.push(d);
}
function fitOpenBarDropdowns() {
  BAR_DROPDOWNS.forEach(function (d) { if (d.isOpen()) fitBarDropdown(d.wrap, d.panel, d.list); });
}

// ---- Esc: se cierra la capa de arriba ------------------------------------------------
function closeLayer(layer) {
  const btn = layer.querySelector('.modal-close, .op-modal-close, [data-close], .assign-popup-header button');
  if (btn) btn.click();
  else if (layer.classList.contains('assign-popup-overlay')) layer.remove();
  else layer.classList.remove('active', 'open');
}

window.addEventListener('keydown', function (e) {
  if (e.key !== 'Escape' || e.defaultPrevented) return;
  const layers = openLayers();
  const top = layers[layers.length - 1] || null;
  // 1) Una lista abierta dentro de la capa de arriba (o en la página, sin capas)
  const lists = FLOAT_LISTS.filter(function (x) { return isShown(x.list) && (!top || top.contains(x.list)); });
  if (lists.length) {
    closeFloatList(lists[lists.length - 1]);
    e.preventDefault(); e.stopImmediatePropagation();
    return;
  }
  if (!top) {
    // 2) Un filtro de la barra abierto
    const bar = BAR_DROPDOWNS.filter(function (d) { return d.isOpen(); });
    if (bar.length) {
      bar[bar.length - 1].close(true);
      e.preventDefault(); e.stopImmediatePropagation();
    }
    return;
  }
  // 3) El modal o popup de arriba
  closeLayer(top);
  e.preventDefault(); e.stopImmediatePropagation();
}, true);

// ---- Foco al abrir y al cerrar -------------------------------------------------------
// Últimos elementos con foco o pulsados: el disparador de una capa es el más reciente que
// no está dentro de ella (la propia capa suele mover el foco adentro antes de enterarnos).
const FOCUS_TRAIL = [];
function pushFocusTrail(el) {
  if (!el || el === document.body || FOCUS_TRAIL[FOCUS_TRAIL.length - 1] === el) return;
  FOCUS_TRAIL.push(el);
  if (FOCUS_TRAIL.length > 8) FOCUS_TRAIL.shift();
}
document.addEventListener('focusin', function (e) {
  pushFocusTrail(e.target);
  const layer = e.target.closest && e.target.closest(LAYER_SELECTOR);
  layerFocusKey = layer ? { layer: layer, key: focusKeyOf(e.target) } : null;
}, true);

// Cómo reencontrar un control después de que la capa re-pinta su contenido: por id, por
// nombre y valor (casillas) o por sus atributos data-*.
let layerFocusKey = null;
function focusKeyOf(el) {
  if (el.id) return '#' + CSS.escape(el.id);
  if ((el.type === 'checkbox' || el.type === 'radio') && el.name) return 'input[name="' + CSS.escape(el.name) + '"][value="' + CSS.escape(el.value) + '"]';
  const data = Array.prototype.filter.call(el.attributes || [], function (a) { return a.name.indexOf('data-') === 0; });
  return data.length ? el.tagName.toLowerCase() + data.map(function (a) { return '[' + a.name + '="' + CSS.escape(a.value) + '"]'; }).join('') : null;
}
// Si un re-pintado dentro de la capa de arriba se llevó el elemento con foco, el foco vuelve
// a su equivalente nuevo o, si no lo hay, al diálogo: nunca queda en la página de atrás.
function recoverLayerFocus(records) {
  if (document.activeElement && document.activeElement !== document.body) return;
  const top = openLayers().pop();
  if (!top || !records.some(function (r) { return r.type === 'childList' && top.contains(r.target); })) return;
  let target = null;
  if (layerFocusKey && layerFocusKey.layer === top && layerFocusKey.key) {
    try { target = top.querySelector(layerFocusKey.key); } catch (err) { target = null; }
  }
  if (!target || !canTakeFocus(target)) {
    target = top.querySelector(LAYER_BOX) || top;
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
  }
  target.focus({ preventScroll: true });
}
document.addEventListener('pointerdown', function (e) {
  pushFocusTrail(e.target.closest && e.target.closest('button, a[href], [role="button"], [tabindex], input, select, textarea, summary'));
}, true);
function triggerOf(layer) {
  for (let i = FOCUS_TRAIL.length - 1; i >= 0; i--) if (!layer.contains(FOCUS_TRAIL[i])) return FOCUS_TRAIL[i];
  return null;
}

function canTakeFocus(el) {
  if (!el || !el.isConnected || el.disabled || !el.getClientRects().length) return false;
  if (getComputedStyle(el).visibility === 'hidden') return false;
  const layer = el.closest('.modal-overlay, .op-modal, .assign-popup-overlay');
  return !layer || layer.matches(LAYER_SELECTOR);
}

function focusIntoLayer(layer, tries) {
  if (!layer.isConnected || !layer.matches(LAYER_SELECTOR) || layer.contains(document.activeElement)) return;
  const box = layer.querySelector(LAYER_BOX) || layer;
  if (!box.getAttribute('role') && !layer.getAttribute('role')) { box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); }
  const touch = window.matchMedia && window.matchMedia('(hover: none)').matches;
  let target = null;
  if (!touch) {
    target = Array.prototype.find.call(box.querySelectorAll('input, select, textarea'), function (el) {
      return !el.readOnly && !el.disabled && ['hidden', 'checkbox', 'radio', 'file', 'button', 'submit'].indexOf(el.type) === -1 &&
        el.getAttribute('role') !== 'combobox' && el.getClientRects().length > 0 && !el.closest('[hidden]');
    }) || null;
  }
  if (!target) {
    if (!box.hasAttribute('tabindex')) box.setAttribute('tabindex', '-1');
    target = box;
  }
  target.focus({ preventScroll: true });
  // .modal-overlay entra con una transición de visibilidad: mientras dura, el foco no entra.
  if (document.activeElement !== target && (tries || 0) < 12) setTimeout(function () { focusIntoLayer(layer, (tries || 0) + 1); }, 40);
}

const LAYER_STATE = new Map();   // capa abierta → { returnTo, returnId }
function syncLayers() {
  const now = openLayers();
  const closedReturn = new Map();
  LAYER_STATE.forEach(function (st, layer) {
    if (now.indexOf(layer) !== -1) return;
    LAYER_STATE.delete(layer);
    closedReturn.set(layer, st);
    // El foco vuelve al disparador si quedó en la capa cerrada o en ningún lado
    const ae = document.activeElement;
    if (ae && ae !== document.body && ae.isConnected && !layer.contains(ae)) return;
    let target = st.returnTo;
    if (!canTakeFocus(target) && st.returnId) target = document.getElementById(st.returnId);
    if (canTakeFocus(target)) target.focus({ preventScroll: true });
    else if (ae && layer.contains(ae)) ae.blur();
  });
  now.forEach(function (layer) {
    if (LAYER_STATE.has(layer)) return;
    let st = { returnTo: triggerOf(layer) };
    // Abierta desde una capa que se cerró en el mismo paso: hereda su disparador
    closedReturn.forEach(function (prev, closed) { if (st.returnTo && closed.contains(st.returnTo)) st = { returnTo: prev.returnTo, returnId: prev.returnId }; });
    if (st.returnTo && !st.returnId) st.returnId = st.returnTo.id || null;
    LAYER_STATE.set(layer, st);
    setTimeout(function () { focusIntoLayer(layer); }, 0);
  });
}
new MutationObserver(function (records) {
  const relevant = records.some(function (r) {
    if (r.type === 'childList') return r.target === document.body;
    const c = r.target.classList;
    return !!c && (c.contains('modal-overlay') || c.contains('op-modal'));
  });
  if (relevant) syncLayers();
  else recoverLayerFocus(records);
}).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });

// === TOAST NOTIFICATIONS ===
function showToast(message, type = 'success') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const icons = {
    success: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>',
    error: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" x2="9" y1="9" y2="15"></line><line x1="9" x2="15" y1="9" y2="15"></line></svg>',
    info: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" x2="12" y1="16" y2="12"></line><line x1="12" x2="12.01" y1="8" y2="8"></line></svg>'
  };
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<span class="toast-icon">${icons[type] || icons.info}</span><span class="toast-message">${message}</span>`;
  container.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('show'));
  setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 300); }, 3000);
}

// === ACCESS GUARD ===
function requireAdmin() {
  if (!canAccessAdmin()) { alert('You do not have access to this section.'); window.location.href = 'dashboard.html'; return false; }
  return true;
}

// === UNIFIED ASSIGNMENT POPUP ===
// «Manage»: Sales Rep y coordinadores admiten varias personas; el SDR, una (HUSPL-2.9).

function openAssignmentPopup(options) {
  const {
    title = 'Assignment',
    currentComercialIds = [],
    currentSdrId = null,
    currentCoordinatorIds = [],
    // For vacancies: inheritance info
    comercialType = null,  // 'inherited' | 'direct' | null
    sdrType = null,
    inheritedComercialIds = [], // from parent company
    inheritedSdrId = null,
    showInheritance = false,
    // Ficha de empresa: el Administrator agrega y quita coordinadores, nunca el último (HUSPL-2.10).
    canRemoveCoordinators = false,
    onSave = () => {}
  } = options;

  let selectedComercialIds = currentComercialIds.slice();
  let selectedSdrId = currentSdrId;
  let selectedCoordinatorIds = currentCoordinatorIds.slice();

  const comerciales = getActiveCommercials();
  const sdrs = getActiveSDRs();
  const currentSdr = currentSdrId ? getMemberById(currentSdrId) : null;
  const user = getCurrentUser();
  const joinsOnSave = user && (user.role === 'coordinador' || user.role === 'supervisor');
  const adminRemoves = canRemoveCoordinators && user && user.role === 'administrador';

  const overlay = document.createElement('div');
  overlay.className = 'assign-popup-overlay';
  overlay.onclick = (e) => { if (e.target === overlay) closePopup(); };

  const comercialTypeLabel = comercialType === 'inherited' ? '<span class="assign-popup-type">inherited</span>' : comercialType === 'direct' ? '<span class="assign-popup-type"><span class="badge-direct">direct</span></span>' : '';
  const sdrTypeLabel = sdrType === 'inherited' ? '<span class="assign-popup-type">inherited</span>' : sdrType === 'direct' ? '<span class="assign-popup-type"><span class="badge-direct">direct</span></span>' : '';

  const canRestoreComercial = showInheritance && comercialType === 'direct' && inheritedComercialIds.length;
  const canRestoreSdr = showInheritance && sdrType === 'direct' && inheritedSdrId;

  overlay.innerHTML = `
    <div class="assign-popup">
      <div class="assign-popup-header">
        <h3>Assignment — ${title}</h3>
        <button class="btn btn-ghost btn-sm" onclick="this.closest('.assign-popup-overlay').remove()" style="padding:4px;">&times;</button>
      </div>
      <div class="assign-popup-body">
        <div class="assign-popup-row">
          <div class="assign-popup-label">Sales Reps ${comercialTypeLabel}</div>
          <div class="assign-popup-chips" id="popup-comercial-chips"></div>
          <div class="assign-popup-field">
            <div id="popup-comercial-search" style="flex:1; position:relative;"></div>
            ${canRestoreComercial ? '<button class="btn-restore" id="popup-comercial-restore">Restore inheritance</button>' : ''}
          </div>
          <div class="assign-popup-note" id="popup-comercial-note" style="display:none;"></div>
        </div>
        <div class="assign-popup-row">
          <div class="assign-popup-label">SDR ${sdrTypeLabel}</div>
          <div class="assign-popup-field">
            <div id="popup-sdr-search" style="flex:1; position:relative;"></div>
            <button class="btn-clear" id="popup-sdr-clear" title="Remove assignment" ${!currentSdrId ? 'style="display:none"' : ''}>&times;</button>
            ${canRestoreSdr ? '<button class="btn-restore" id="popup-sdr-restore">Restore inheritance</button>' : ''}
          </div>
          <div class="assign-popup-note" id="popup-sdr-note" style="display:none;"></div>
        </div>
        <div class="assign-popup-row">
          <div class="assign-popup-label">Coordinators / Supervisors</div>
          <div class="assign-popup-chips" id="popup-coordinator-chips"></div>
          ${adminRemoves ? '<div class="assign-popup-field"><div id="popup-coordinator-search" style="flex:1; position:relative;"></div></div>' : ''}
          <div class="assign-popup-note" id="popup-coordinator-note" style="display:none;"></div>
        </div>
      </div>
      <div class="assign-popup-footer">
        <button class="btn btn-ghost btn-sm" onclick="this.closest('.assign-popup-overlay').remove()">Cancel</button>
        <button class="btn btn-primary btn-sm" id="popup-save-btn" disabled>Save</button>
      </div>
    </div>`;

  document.body.appendChild(overlay);

  // Buscador de personas. En un puesto de una persona, elegir reemplaza; en uno de varias,
  // elegir suma y el buscador se vacía (las ya elegidas no se ofrecen).
  function renderSearchbox(containerId, getItems, currentId, onChange, multi) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const items = getItems();
    const current = !multi && currentId ? items.find(i => i.id === currentId) : null;
    container.innerHTML = `
      <input type="text" class="form-input" id="${containerId}-input" role="combobox" aria-autocomplete="list" aria-controls="${containerId}-results" placeholder="${multi ? 'Add a person…' : 'Search…'}" value="${current ? current.name : ''}" autocomplete="off" style="font-size:14px;" />
      <div id="${containerId}-results" role="listbox" style="display:none; position:absolute; top:100%; left:0; right:0; z-index:100; max-height:200px; overflow-y:auto; background:var(--bg-surface-raised); border:1px solid var(--border-color); border-radius:var(--radius-input); margin-top:4px; box-shadow:var(--shadow-lg);"></div>`;
    const input = document.getElementById(`${containerId}-input`);
    const results = document.getElementById(`${containerId}-results`);

    function render(filter) {
      const q = (filter || '').toLowerCase();
      const pool = getItems();
      const filtered = q ? pool.filter(i => i.name.toLowerCase().includes(q) || i.email.toLowerCase().includes(q)) : pool;
      let html = '';
      if (!filtered.length) {
        html = '<div style="padding:8px 12px; color:var(--text-muted); font-size:13px;">' + (q ? 'No matches' : 'Everyone is already assigned') + '</div>';
      } else {
        filtered.forEach(i => {
          html += `<div class="searchbox-item" data-id="${i.id}" style="padding:8px 12px; cursor:pointer;">
            <div style="font-size:14px; color:var(--text-primary);">${i.name}</div>
            <div style="font-size:12px; color:var(--text-muted);">${i.email}</div>
          </div>`;
        });
      }
      results.innerHTML = html;
      results.querySelectorAll('.searchbox-item').forEach(el => {
        el.onmouseenter = () => el.style.background = 'var(--bg-tertiary)';
        el.onmouseleave = () => el.style.background = '';
        el.onclick = () => {
          const sel = pool.find(i => i.id === el.dataset.id);
          if (sel) { input.value = multi ? '' : sel.name; onChange(sel.id); }
          hide();
        };
      });
    }

    // La lista flota sobre el popup (floatList): la de la última fila no queda cortada por su borde.
    const hide = () => { results.style.display = 'none'; };
    const show = () => { results.style.display = 'block'; render(input.value); floatList(input, results, { close: hide }); };
    input.onfocus = show;
    input.oninput = show;
    document.addEventListener('click', (e) => { if (!container.contains(e.target)) hide(); });
  }

  // Personas elegidas en un puesto de varias: un chip por persona, con su «×».
  // Sin onRemove, los chips son de solo lectura (coordinadores: no se eligen, se suman al guardar).
  function renderChips(chipsId, ids, onRemove) {
    const box = document.getElementById(chipsId);
    if (!box) return;
    box.innerHTML = ids.length
      ? ids.map(id => {
          const m = getMemberById(id);
          const x = onRemove ? `<button type="button" class="op-chip-x" data-id="${id}" aria-label="Remove ${m ? m.name : ''}">&times;</button>` : '';
          return `<span class="op-chip">${m ? m.name : id}${x}</span>`;
        }).join('')
      : '<span class="assign-name is-unassigned">Unassigned</span>';
    box.querySelectorAll('.op-chip-x').forEach(btn => { btn.onclick = () => onRemove(btn.dataset.id); });
  }

  function removedNote(noteId, before, after) {
    const note = document.getElementById(noteId);
    const gone = before.filter(id => after.indexOf(id) === -1).map(id => (getMemberById(id) || {}).name).filter(Boolean);
    if (gone.length) { note.textContent = 'Assignment of ' + gone.join(', ') + ' will be removed'; note.style.display = 'block'; }
    else { note.style.display = 'none'; }
  }

  const saveBtn = document.getElementById('popup-save-btn');
  function checkChanges() {
    saveBtn.disabled = sameIds(selectedComercialIds, currentComercialIds) && selectedSdrId === currentSdrId &&
      sameIds(selectedCoordinatorIds, currentCoordinatorIds);
  }

  function refreshComercial() {
    renderChips('popup-comercial-chips', selectedComercialIds, id => {
      selectedComercialIds = selectedComercialIds.filter(x => x !== id); refreshComercial();
    });
    removedNote('popup-comercial-note', currentComercialIds, selectedComercialIds);
    checkChanges();
  }
  // El Coordinator o Supervisor que guarda se suma a los que ya están (HUSPL-2.9). En la ficha de
  // empresa, el Administrator agrega y quita coordinadores (HUSPL-2.10).
  function refreshCoordinators() {
    const removable = adminRemoves && selectedCoordinatorIds.length > 1;
    renderChips('popup-coordinator-chips', selectedCoordinatorIds, removable ? askRemoveCoordinator : null);
    const note = document.getElementById('popup-coordinator-note');
    if (joinsOnSave && selectedCoordinatorIds.indexOf(user.id) === -1) {
      note.textContent = 'You will be added when you save';
      note.style.display = 'block';
    } else if (adminRemoves) {
      const nameOf = id => (getMemberById(id) || {}).name;
      const gone = currentCoordinatorIds.filter(id => selectedCoordinatorIds.indexOf(id) === -1).map(nameOf).filter(Boolean);
      const added = selectedCoordinatorIds.filter(id => currentCoordinatorIds.indexOf(id) === -1).map(nameOf).filter(Boolean);
      const parts = [];
      if (added.length) parts.push(added.join(', ') + ' will be added to this company and to its inherited positions');
      if (gone.length) parts.push(gone.join(', ') + ' will be removed from this company and from its inherited positions');
      note.textContent = parts.length ? parts.join('. ') : (selectedCoordinatorIds.length === 1 ? 'The last coordinator cannot be removed' : '');
      note.style.display = note.textContent ? 'block' : 'none';
    }
    checkChanges();
  }
  // Quitar pide confirmación en la misma fila.
  function askRemoveCoordinator(id) {
    const m = getMemberById(id) || { name: id };
    const note = document.getElementById('popup-coordinator-note');
    note.innerHTML = '<span>Remove <strong>' + m.name + '</strong> as coordinator of this company?</span>' +
      '<span style="display:flex; gap:8px; margin-top:8px;"><button type="button" class="btn btn-danger btn-sm" id="popup-coord-yes">Remove</button>' +
      '<button type="button" class="btn btn-ghost btn-sm" id="popup-coord-no">Keep</button></span>';
    note.style.display = 'block';
    document.getElementById('popup-coord-yes').onclick = () => { selectedCoordinatorIds = selectedCoordinatorIds.filter(x => x !== id); refreshCoordinators(); };
    document.getElementById('popup-coord-no').onclick = () => refreshCoordinators();
  }

  renderSearchbox('popup-comercial-search', () => comerciales.filter(m => selectedComercialIds.indexOf(m.id) === -1), null, (id) => {
    selectedComercialIds = selectedComercialIds.concat([id]); refreshComercial();
  }, true);

  // Solo coordinadores y supervisores activos.
  if (adminRemoves) {
    renderSearchbox('popup-coordinator-search', () => TEAM_MEMBERS.filter(m => m.isActive && (m.roleKey === 'coordinador' || m.roleKey === 'supervisor') && selectedCoordinatorIds.indexOf(m.id) === -1), null, (id) => {
      selectedCoordinatorIds = selectedCoordinatorIds.concat([id]); refreshCoordinators();
    }, true);
  }

  renderSearchbox('popup-sdr-search', () => sdrs, currentSdrId, (id) => {
    selectedSdrId = id;
    const prev = currentSdr ? currentSdr.name : 'nobody';
    const next = getMemberById(id);
    const note = document.getElementById('popup-sdr-note');
    if (currentSdrId && id !== currentSdrId) {
      note.textContent = `Will reassign from ${prev} to ${next ? next.name : ''}`;
      note.style.display = 'block';
    } else { note.style.display = 'none'; }
    document.getElementById('popup-sdr-clear').style.display = '';
    checkChanges();
  }, false);

  document.getElementById('popup-sdr-clear').onclick = () => {
    selectedSdrId = null;
    document.getElementById('popup-sdr-search-input').value = '';
    const note = document.getElementById('popup-sdr-note');
    if (currentSdr) { note.textContent = `Assignment of ${currentSdr.name} will be removed`; note.style.display = 'block'; }
    document.getElementById('popup-sdr-clear').style.display = 'none';
    checkChanges();
  };

  // Restore heritage buttons (vacancies only)
  const restoreComBtn = document.getElementById('popup-comercial-restore');
  if (restoreComBtn) {
    restoreComBtn.onclick = () => {
      selectedComercialIds = inheritedComercialIds.slice();
      refreshComercial();
      const note = document.getElementById('popup-comercial-note');
      note.textContent = 'Inheritance will be restored → ' + inheritedComercialIds.map(id => (getMemberById(id) || {}).name).join(', ');
      note.style.display = 'block';
    };
  }
  const restoreSdrBtn = document.getElementById('popup-sdr-restore');
  if (restoreSdrBtn && inheritedSdrId) {
    restoreSdrBtn.onclick = () => {
      selectedSdrId = inheritedSdrId;
      const inherited = getMemberById(inheritedSdrId);
      document.getElementById('popup-sdr-search-input').value = inherited ? inherited.name : '';
      const note = document.getElementById('popup-sdr-note');
      note.textContent = `Inheritance will be restored → ${inherited ? inherited.name : ''}`;
      note.style.display = 'block';
      document.getElementById('popup-sdr-clear').style.display = '';
      checkChanges();
    };
  }

  refreshComercial();
  refreshCoordinators();

  // Save
  saveBtn.onclick = () => {
    const names = ids => ids.map(id => (getMemberById(id) || {}).name).filter(Boolean).join(', ') || 'unassigned';
    const finalCoordinators = coordinatorsOnSave(selectedCoordinatorIds);
    const changes = [];
    if (!sameIds(selectedComercialIds, currentComercialIds)) changes.push('Sales Reps: ' + names(selectedComercialIds));
    if (selectedSdrId !== currentSdrId) {
      const name = selectedSdrId ? getMemberById(selectedSdrId)?.name : null;
      changes.push(name ? `SDR: ${name}` : 'SDR: unassigned');
    }
    if (!sameIds(finalCoordinators, currentCoordinatorIds)) changes.push('Coordinators: ' + names(finalCoordinators));
    onSave(selectedComercialIds, selectedSdrId, finalCoordinators);
    overlay.remove();
    showToast(changes.join(' | '));
  };

  function closePopup() { overlay.remove(); }
}

// === ASSIGNMENT SECTION RENDERER ===
// Renders the read-only assignment section in detail pages

function renderAssignmentSection(containerId, options) {
  const {
    comercialIds = [], sdrId, coordinatorIds = [],
    comercialType, sdrType,
    companyName,               // empresa de la que hereda la vacante
    showInheritance = false,
    updatedAt = null,
    onManage = null
  } = options;

  const container = document.getElementById(containerId);
  if (!container) return;

  const comerciales = comercialIds.map(getMemberById).filter(Boolean);
  const sdr = sdrId ? getMemberById(sdrId) : null;
  const coordinators = coordinatorIds.map(getMemberById).filter(Boolean);

  // Una fila por puesto: etiqueta y personas. El origen de la asignación se dice al
  // lado de los nombres, no debajo, para que no parta el nombre en columnas angostas.
  function slot(label, members, type, title) {
    let origin = '';
    if (showInheritance && members.length && type === 'inherited') {
      origin = '<span class="assign-origin" title="Inherited from ' + (companyName || 'the company') +
        '. Reassigning the company changes it too.">Inherited</span>';
    } else if (showInheritance && type === 'direct') {
      origin = '<span class="assign-origin is-direct" title="' + (members.length
        ? 'Set on this record; it no longer follows the company.'
        : 'Left unassigned on this record; reassigning the company does not fill it.') + '">Direct</span>';
    }
    return '<div class="assign-slot"' + (title ? ' title="' + title + '"' : '') + '>' +
      '<dt>' + label + '</dt>' +
      '<dd>' + (members.length
        ? '<span class="assign-name">' + members.map(function (m) { return m.name; }).join(', ') + '</span>' + origin
        : '<span class="assign-name is-unassigned">Unassigned</span>' + origin) +
      '</dd></div>';
  }

  // El tercer puesto lo ocupan coordinadores o supervisores: se nombra por el rol de
  // quienes estén asignados, y cae al genérico cuando está vacío o mezcla los dos roles.
  const coordRoles = coordinators.map(function (m) { return m.roleKey; }).filter(function (r, i, a) { return a.indexOf(r) === i; });
  const coordBase = coordRoles.length === 1 && ROLES[coordRoles[0]] ? ROLES[coordRoles[0]].name : 'Coordinator';
  const coordLabel = coordinators.length > 1
    ? (coordRoles.length === 1 ? coordBase + 's' : 'Coordinators / Supervisors')
    : coordBase;

  container.innerHTML =
    '<section class="assign-section">' +
      '<div class="assign-section-head">' +
        '<h3 class="assign-section-title">Assignment</h3>' +
        (canAssign() && onManage ? '<button type="button" class="op-actionbtn" data-manage>Manage</button>' : '') +
      '</div>' +
      '<dl class="assign-slots">' +
        slot(comerciales.length > 1 ? 'Sales Reps' : 'Sales Rep', comerciales, comercialType) +
        slot('SDR', sdr ? [sdr] : [], sdrType) +
        slot(coordLabel, coordinators, null, 'Coordinators or supervisors who own the account internally') +
      '</dl>' +
      (updatedAt ? '<p class="assign-section-updated">Last modified ' + updatedAt + '</p>' : '') +
    '</section>';

  // El manejador se engancha al nodo, no se serializa dentro del HTML: así conserva
  // su closure y no depende de que todo lo que usa sea global.
  const btn = container.querySelector('[data-manage]');
  if (btn) btn.addEventListener('click', onManage);
}

// === CONFIRM POPUP (borrados y acciones destructivas) ===
const CONFIRM_ICONS = {
  trash: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"></path><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"></path><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>',
  search: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.3-4.3"></path></svg>'
};

function openConfirmPopup(options) {
  const {
    title = 'Confirm',
    message = '',
    highlight = '',            // texto destacado bajo el mensaje (ej. nombre del registro)
    icon = 'trash',            // 'trash' | 'search' | html custom
    confirmLabel = 'Confirm',
    danger = false,            // true en borrados: el botón de confirmar lleva el tratamiento destructivo
    onConfirm = () => {}
  } = options;

  const iconHTML = CONFIRM_ICONS[icon] || icon;
  const overlay = document.createElement('div');
  overlay.className = 'assign-popup-overlay';
  overlay.innerHTML = `
    <div class="assign-popup" style="width:420px;">
      <div class="assign-popup-header">
        <h3>${title}</h3>
        <button class="modal-close" aria-label="Close">&times;</button>
      </div>
      <div class="assign-popup-body" style="text-align:center;">
        <div class="confirm-icon">${iconHTML}</div>
        <p style="font-size:14px; color:var(--text-secondary); line-height:1.5; margin:0;">${message}</p>
        ${highlight ? `<p style="font-size:14px; font-weight:700; color:var(--text-strong); margin:14px 0 0;">${highlight}</p>` : ''}
      </div>
      <div class="modal-footer" style="justify-content:center;">
        <button class="btn btn-secondary" data-action="cancel">Cancel</button>
        <button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-action="confirm">${confirmLabel}</button>
      </div>
    </div>`;

  function close() { overlay.remove(); }
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  overlay.querySelector('.modal-close').addEventListener('click', close);
  overlay.querySelector('[data-action="cancel"]').addEventListener('click', close);
  overlay.querySelector('[data-action="confirm"]').addEventListener('click', () => { close(); onConfirm(); });
  document.body.appendChild(overlay);
}

// === EXPORT POPUP ===
// Confirmación previa a la descarga. Además de la entidad del listado, ofrece sumar al paquete la
// entidad relacionada con el recorte: desde Companies, sus posiciones; desde Open Positions, sus
// prospectos. Las casillas arrancan desmarcadas cada vez que se abre el popup y muestran el conteo
// de su entidad antes de descargar.
// El paquete son dos archivos y ninguno de contactos: cada uno lleva lo del otro denormalizado
// —correos de decisores en el de posiciones, cargos publicados en el de prospectos—, así que se
// trabajan sin cruzar planillas. Reemplaza al contrato de tres entidades de HUSPL-2.6, que se
// entregó antes del motor nuevo.
//
// options: { entityLabel, entityCount, alreadyExported, companions: [{ key, label, count, note }],
//            onExport(selectedKeys) }

const EXPORT_ROW_LIMIT = 10000;   // tope de filas por archivo

function openExportPopup(options) {
  const {
    entityLabel = 'records',
    entityCount = 0,
    alreadyExported = 0,
    companions = [],
    note = '',
    onExport = () => {}
  } = options;

  if (entityCount === 0) {
    showToast(`No ${entityLabel} to export with the current filters`, 'info');
    return;
  }

  const selected = new Set();

  // Aviso de solapamiento: repetir material ya repartido tiene que ser una decisión, no un descuido.
  const overlapSection = alreadyExported > 0 ? `
    <div class="export-overlap-note">
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path>
        <line x1="12" x2="12" y1="9" y2="13"></line><line x1="12" x2="12.01" y1="17" y2="17"></line>
      </svg>
      <span><strong>${alreadyExported}</strong> of ${entityCount} ${entityLabel} were already exported. Exporting again will reassign them to you.</span>
    </div>` : '';

  // Una entidad sin registros deja su casilla deshabilitada; una que supera el tope por archivo
  // queda señalada, y marcarla deshabilita el botón de exportar con el motivo a la vista.
  const companionRows = companions.map((c, i) => {
    const empty = c.count === 0;
    const overLimit = c.count > EXPORT_ROW_LIMIT;
    const reason = empty
      ? 'none in the current selection'
      : overLimit
        ? `over the ${EXPORT_ROW_LIMIT.toLocaleString('en-US')}-row per-file limit`
        : (c.note || '');
    return `
      <label class="export-companion${empty ? ' is-disabled' : ''}${overLimit ? ' is-over-limit' : ''}">
        <input type="checkbox" data-companion="${i}"${empty ? ' disabled' : ''} />
        <span class="export-companion-label">${c.label}</span>
        <span class="export-companion-count">${c.count.toLocaleString('en-US')}</span>
        ${reason ? `<span class="export-companion-note">${reason}</span>` : ''}
      </label>`;
  }).join('');

  const companionsSection = companions.length ? `
    <div class="export-companions">
      <div class="export-companions-title">Include related data</div>
      ${companionRows}
    </div>` : '';

  const mainOverLimit = entityCount > EXPORT_ROW_LIMIT;

  const overlay = document.createElement('div');
  overlay.className = 'assign-popup-overlay';
  overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };

  overlay.innerHTML = `
    <div class="assign-popup" style="width:440px;">
      <div class="assign-popup-header">
        <h3>Export CSV</h3>
        <button class="btn btn-ghost btn-sm" onclick="this.closest('.assign-popup-overlay').remove()" style="padding:4px;">&times;</button>
      </div>
      <div class="assign-popup-body">
        <div style="text-align:center; margin-bottom:8px;">
          <div style="font-size:36px; font-weight:700; color:var(--text-primary);">${entityCount.toLocaleString('en-US')}</div>
          <div style="font-size:14px; color:var(--text-secondary);">${entityLabel} to export</div>
          <div style="font-size:12px; color:var(--text-muted); margin-top:4px;">Based on the active filters</div>
          ${note ? `<div style="font-size:12px; color:var(--text-secondary); margin-top:6px;">${note}</div>` : ''}
        </div>
        ${overlapSection}
        ${companionsSection}
        <div class="export-limit-note" id="export-limit-note" style="display:none;"></div>
      </div>
      <div class="assign-popup-footer">
        <button class="btn btn-ghost btn-sm" onclick="this.closest('.assign-popup-overlay').remove()">Cancel</button>
        <button class="btn btn-primary btn-sm" id="export-confirm-btn">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-right:4px;">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="7 10 12 15 17 10"></polyline>
            <line x1="12" x2="12" y1="15" y2="3"></line>
          </svg>
          Export
        </button>
      </div>
    </div>`;

  document.body.appendChild(overlay);

  const confirmBtn = overlay.querySelector('#export-confirm-btn');
  const limitNote = overlay.querySelector('#export-limit-note');

  // El tope se evalúa sobre cada archivo del paquete: si alguno lo supera, no se exporta ninguno.
  function refreshLimitState() {
    const blocking = [];
    if (mainOverLimit) blocking.push(entityLabel);
    companions.forEach((c, i) => { if (selected.has(i) && c.count > EXPORT_ROW_LIMIT) blocking.push(c.label.replace(/^Include /, '')); });
    if (blocking.length) {
      limitNote.style.display = '';
      limitNote.textContent = `${blocking.join(' and ')} ${blocking.length > 1 ? 'exceed' : 'exceeds'} the ${EXPORT_ROW_LIMIT.toLocaleString('en-US')}-row limit per file. Narrow the filters${blocking.length > 1 || !mainOverLimit ? ' or uncheck them' : ''}.`;
      confirmBtn.disabled = true;
    } else {
      limitNote.style.display = 'none';
      confirmBtn.disabled = false;
    }
  }

  overlay.querySelectorAll('[data-companion]').forEach(box => {
    box.addEventListener('change', () => {
      const i = Number(box.dataset.companion);
      if (box.checked) selected.add(i); else selected.delete(i);
      refreshLimitState();
    });
  });
  refreshLimitState();

  confirmBtn.onclick = () => {
    if (confirmBtn.disabled) return;
    const keys = companions.filter((c, i) => selected.has(i)).map(c => c.key);
    onExport(keys);
    overlay.remove();
  };
}

// === SOLICITUDES A PEDIDO (Release 4 · Prospect Engine Modular) ===
// La búsqueda on-demand es una solicitud al trigger A pedido (`trg-on-demand`) que entra en cola
// y se sigue en la página Requests: sin vista previa ni confirmación, porque lo que se busca
// —servicios, ventana, términos— lo fija la configuración del trigger y el resultado se lee del
// estado de las vacantes, no de un callback.
// Un solo modo: siempre se busca una EMPRESA. Posiciones y ciudades son un recorte opcional
// que se agrega buscando y eligiendo (chips): sin posiciones se usan todos los términos activos
// del trigger en el país de la empresa; sin ciudades, todo el país.
// Se abre desde Open Positions y Companies (options = {}) y desde el detalle de una empresa
// (options = { company }: la empresa queda preseleccionada y no se puede cambiar).
// Disponible para los cinco roles y con sugerencias de todo el catálogo; a Sales Rep y SDR la
// empresa que en su puesto tiene otra persona les muestra el aviso y no deja enviar (isAssignedToOther).
// options: { company, onSent(request) }
function openScrapePopup(options) {
  options = options || {};
  var trigger = engineTrigger('trg-on-demand');
  if (!trigger) { showToast('The On demand trigger is not configured.', 'error'); return; }
  if (!trigger.isActive) { showToast('Search Positions is off: the On demand trigger is inactive.', 'error'); return; }
  var onSent = options.onSent || function () {};

  function h(s) {
    return String(s === null || s === undefined ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function norm(s) { return String(s || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, ''); }
  // Comparación sin tildes ni mayúsculas para todas las sugerencias.
  function fold(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim(); }
  function looksLikeDomain(s) { return /^[^\s]+\.[a-z]{2,}$/i.test(norm(s)); }

  var locked = !!options.company;
  var state = {
    company: options.company || null,          // empresa del catálogo elegida
    typed: options.company ? options.company.name : '',
    companyCountry: trigger.countries[0],      // país donde se busca una empresa que no está en el catálogo
    positionIds: [],
    locations: []                              // 'div:…' y 'city:…' (rbac 20.14)
  };
  var focusAfter = null;                       // id del campo que recupera el foco tras repintar
  var quietFocus = false;                      // ese foco no despliega la lista: taparía el campo siguiente

  var overlay = document.createElement('div');
  overlay.className = 'assign-popup-overlay';
  overlay.innerHTML =
    '<div class="assign-popup" role="dialog" aria-modal="true" aria-labelledby="odr-title" style="width:600px;">' +
      '<div class="assign-popup-header">' +
        '<h3 id="odr-title">Search Positions</h3>' +
        '<button type="button" class="modal-close" data-close aria-label="Close">&times;</button>' +
      '</div>' +
      '<div class="assign-popup-body" id="odr-body"></div>' +
      '<div class="assign-popup-footer" style="align-items:center; flex-wrap:wrap;">' +
        '<span id="odr-sum" style="margin-right:auto; font-size:12px; color:var(--text-muted);"></span>' +
        '<button type="button" class="btn btn-secondary btn-sm" data-close>Cancel</button>' +
        '<button type="button" class="btn btn-primary btn-sm" id="odr-send">Send request</button>' +
      '</div>' +
    '</div>';
  document.body.appendChild(overlay);
  var body = overlay.querySelector('#odr-body');
  var sendBtn = overlay.querySelector('#odr-send');
  function close() { overlay.remove(); document.removeEventListener('keydown', onKey); }
  function onKey(e) { if (e.key === 'Escape') close(); }
  document.addEventListener('keydown', onKey);
  overlay.addEventListener('click', function (e) {
    if (e.target === overlay || (e.target.hasAttribute && e.target.hasAttribute('data-close'))) { close(); return; }
    // Un clic fuera de un buscador cierra su lista de sugerencias.
    overlay.querySelectorAll('[data-combo-list]').forEach(function (l) {
      if (!l.parentNode.contains(e.target)) { l.innerHTML = ''; l.hidden = true; }
    });
  });

  /* ---- Datos que dependen de la configuración del trigger ---------------- */
  function country() { return state.company ? (state.company.countryCode || null) : state.companyCountry; }
  // Los servicios de vacantes del trigger en el país de la empresa. La ventana es la del trigger.
  function services() { return triggerStageIds(trigger, country(), 'vacancies'); }
  function tripCities() {
    var cc = country();
    return cc && (trigger.countries || []).indexOf(cc) >= 0 ? triggerCities(trigger, cc) : [];
  }
  // Estados o provincias que tienen alguna ciudad del trigger en el país.
  function tripDivisions() {
    var codes = tripCities().map(function (c) { return c.division; });
    return GEO_DIVISIONS.filter(function (d) { return codes.indexOf(d.code) >= 0; });
  }
  // Ciudades que se buscan: las elegidas y las del trigger en cada estado elegido.
  function chosenCityIds() {
    var out = [];
    state.locations.forEach(function (id) {
      var l = locationOf(id);
      if (!l) return;
      var ids = l.kind === 'city' ? [l.code]
        : tripCities().filter(function (c) { return c.division === l.code; }).map(function (c) { return c.id; });
      ids.forEach(function (x) { if (out.indexOf(x) < 0) out.push(x); });
    });
    return out;
  }
  // Términos que el trigger tiene activos en el país (de una posición, o de todas).
  function activeTerms(positionId) {
    var cc = country();
    return ENGINE_TERMS.filter(function (t) {
      return triggerTerms(trigger, cc, positionId).indexOf(t) >= 0;
    });
  }
  function usedTerms() {
    return state.positionIds.length
      ? state.positionIds.reduce(function (acc, pid) { return acc.concat(activeTerms(pid)); }, [])
      : activeTerms();
  }
  // Al cambiar de país se sueltan las posiciones y ubicaciones que no aplican al nuevo.
  function pruneForCountry() {
    state.positionIds = state.positionIds.filter(function (pid) { return activeTerms(pid).length > 0; });
    var ok = tripCities().map(function (c) { return 'city:' + c.id; })
      .concat(tripDivisions().map(function (d) { return 'div:' + d.code; }));
    state.locations = state.locations.filter(function (id) { return ok.indexOf(id) >= 0; });
  }

  // Guarda contra repetir la misma empresa dentro de la última hora.
  function recentCompanyRequest() {
    var key = state.company ? null : norm(state.typed);
    return MOCK_REQUESTS.find(function (r) {
      if (r.triggerId !== 'trg-on-demand') return false;
      if (Date.now() - parseStamp(r.at) > 3600000) return false;
      if (state.company) return r.companyId === state.company.id;
      return !!key && (norm(r.companyName) === key || norm(r.domain) === key);
    }) || null;
  }

  /* ---- Buscador con sugerencias (combobox) --------------------------------- */
  // Flechas para moverse, Enter para elegir, Escape para cerrar la lista (sin cerrar el popup).
  // getItems(q) → [{ value, label, note }]; onPick(item). minChars: cuándo empieza a sugerir
  // (0 = despliega todo al entrar, como un selector con buscador). limit: tope de sugerencias.
  // La lista flota fuera del cuerpo del popup (floatList): no la corta su desplazamiento y, si
  // abajo no cabe, se abre hacia arriba. La opción activa queda siempre a la vista.
  function combo(inputId, getItems, onPick, minChars, limit) {
    var input = body.querySelector('#' + inputId);
    if (!input) return;
    var list = body.querySelector('#' + inputId + '-list');
    var items = [], active = -1;
    function closeList() { list.innerHTML = ''; list.hidden = true; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); }
    function paint() {
      var q = input.value;
      items = fold(q).length >= (minChars || 0) ? getItems(fold(q)).slice(0, limit || 8) : [];
      if (active >= items.length) active = items.length - 1;
      if (!items.length) {
        list.innerHTML = fold(q).length >= Math.max(1, minChars || 0) && minChars !== 2
          ? '<div style="padding:8px 10px; font-size:12px; color:var(--text-muted);">Nothing matches that.</div>' : '';
        list.hidden = !list.innerHTML;
        input.setAttribute('aria-expanded', String(!list.hidden));
        input.removeAttribute('aria-activedescendant');
        if (!list.hidden) floatList(input, list, { close: closeList });
        return;
      }
      list.innerHTML = items.map(function (it, i) {
        var on = i === active;
        return '<div role="option" id="' + inputId + '-opt-' + i + '" data-i="' + i + '" aria-selected="' + on + '" style="display:flex; justify-content:space-between; gap:8px; padding:7px 10px; cursor:pointer; font-size:13px; color:var(--text-primary);' +
          (on ? ' background:var(--bg-muted);' : '') + '">' +
          '<span style="min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">' + h(it.label) + '</span>' +
          (it.note ? '<span style="font-size:11px; color:var(--text-muted); white-space:nowrap;">' + h(it.note) + '</span>' : '') + '</div>';
      }).join('');
      list.hidden = false;
      input.setAttribute('aria-expanded', 'true');
      if (active >= 0) input.setAttribute('aria-activedescendant', inputId + '-opt-' + active); else input.removeAttribute('aria-activedescendant');
      floatList(input, list, { close: closeList });
      if (active >= 0) keepOptionVisible(list, list.querySelector('[data-i="' + active + '"]'));
    }
    // El paso del mouse solo mueve el resaltado: repintar la lista reemplazaría la opción que
    // está bajo el puntero y el clic caería en la lista, no en la opción.
    function highlight(i) {
      active = i;
      list.querySelectorAll('[data-i]').forEach(function (el) {
        var on = Number(el.getAttribute('data-i')) === i;
        el.setAttribute('aria-selected', String(on));
        el.style.background = on ? 'var(--bg-muted)' : '';
      });
      input.setAttribute('aria-activedescendant', inputId + '-opt-' + i);
    }
    list.onmouseover = function (e) {
      var el = e.target.closest && e.target.closest('[data-i]');
      if (el && Number(el.getAttribute('data-i')) !== active) highlight(Number(el.getAttribute('data-i')));
    };
    // El clic se resuelve en la lista y no le quita el foco al campo.
    list.onmousedown = function (e) {
      e.preventDefault();
      var el = e.target.closest && e.target.closest('[data-i]');
      if (el && items[Number(el.getAttribute('data-i'))]) onPick(items[Number(el.getAttribute('data-i'))]);
    };
    input.oninput = function () { active = 0; paint(); };
    // Al pasar a otro buscador (Tab) se cierra la lista del anterior: no quedan dos abiertas.
    input.onfocus = function () {
      body.querySelectorAll('[data-combo-list]').forEach(function (l) { if (l !== list && !l.hidden) { l.innerHTML = ''; l.hidden = true; } });
      if (quietFocus) { quietFocus = false; return; }
      paint();
    };
    // Con el foco ya puesto (después de elegir), un clic en el campo vuelve a desplegar la lista.
    input.onclick = function () { if (list.hidden) paint(); };
    input.onkeydown = function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); if (list.hidden) paint(); active = Math.min(items.length - 1, active + 1); paint(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); active = Math.max(0, active - 1); paint(); }
      else if (e.key === 'Enter') { if (items[active] && !list.hidden) { e.preventDefault(); onPick(items[active]); } }
      else if (e.key === 'Escape' && !list.hidden) { e.stopPropagation(); closeList(); }
    };
  }
  function comboField(id, placeholder, value, label) {
    return '<div style="position:relative;">' +
      '<input type="text" class="form-input" id="' + id + '" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="' + id + '-list" aria-label="' + h(label) + '" autocomplete="off" placeholder="' + h(placeholder) + '" value="' + h(value || '') + '">' +
      '<div id="' + id + '-list" role="listbox" data-combo-list hidden style="position:absolute; z-index:5; left:0; right:0; top:calc(100% + 4px); max-height:260px; overflow:auto; border:1px solid var(--border-default); border-radius:var(--radius-md); background:var(--bg-surface-raised, var(--bg-surface)); box-shadow:var(--shadow-lg);"></div>' +
    '</div>';
  }
  function chips(values, labelOf, kind) {
    return values.map(function (v) {
      return '<span style="display:inline-flex; align-items:center; gap:4px; padding:2px 4px 2px 10px; border:1px solid var(--color-secondary-200); border-radius:var(--radius-full); background:var(--color-secondary-50); color:var(--color-secondary-700); font-size:12px;">' +
        h(labelOf(v)) + '<button type="button" data-unchip="' + kind + '" data-v="' + h(v) + '" aria-label="Remove ' + h(labelOf(v)) + '" style="display:inline-flex; width:18px; height:18px; align-items:center; justify-content:center; border:0; border-radius:50%; background:transparent; color:inherit; cursor:pointer; font-size:14px; line-height:1;">&times;</button></span>';
    }).join('');
  }

  /* ---- Pintado -------------------------------------------------------------- */
  var labelCss = 'display:block; font-size:12px; font-weight:600; color:var(--text-secondary); margin:16px 0 6px;';
  var hintCss = 'font-size:12px; color:var(--text-muted); margin-top:6px; line-height:1.5;';
  var optCss = 'font-weight:400; color:var(--text-muted);';

  function render() {
    var cc = country();
    var html = '<p style="font-size:13px; color:var(--text-secondary); line-height:1.5; margin:0;">Searches the openings of one company.</p>';

    // Empresa (obligatoria)
    html += '<label style="' + labelCss + '" for="odr-company">Company</label>';
    if (locked) {
      var c = state.company;
      html += '<div style="padding:10px 12px; border:1px solid var(--border-default); border-radius:var(--radius-md); background:var(--bg-muted);">' +
        '<div style="font-weight:600; color:var(--text-strong);">' + h(c.name) + '</div>' +
        '<div style="font-size:12px; color:var(--text-muted); margin-top:2px;">' +
          h([placeLabel(c, false), countryName(c.countryCode)].filter(Boolean).join(' · ')) +
          (c.domain ? ' · ' + h(c.domain) : ' · no domain on record') + '</div></div>';
    } else {
      html += comboField('odr-company', 'Company name or domain, e.g. acme.com', state.typed, 'Company');
      if (state.company) {
        html += '<div style="' + hintCss + '">' + h([placeLabel(state.company, false), countryName(state.company.countryCode)].filter(Boolean).join(' · ')) +
          (state.company.domain ? ' · ' + h(state.company.domain) : '') + '</div>';
      } else if (norm(state.typed)) {
        // Una empresa que no está en el catálogo se busca en el país que se elija.
        html += '<div style="' + hintCss + '">New company.</div>' +
          '<label style="' + labelCss + '" for="odr-ccountry">Country</label>' +
          '<select class="form-select" id="odr-ccountry" style="max-width:260px;">' +
            trigger.countries.map(function (x) { return '<option value="' + x + '"' + (x === state.companyCountry ? ' selected' : '') + '>' + h(countryName(x)) + '</option>'; }).join('') +
          '</select>';
      }
    }

    var covered = trigger.countries.indexOf(cc) >= 0;
    // Una empresa que no se puede buscar (país sin cobertura o asignada a otra persona) no ofrece el recorte.
    if (covered && !isAssignedToOther(state.company)) {
      // Posiciones (opcional)
      html += '<label style="' + labelCss + '" for="odr-pos">Positions <span style="' + optCss + '">(optional)</span></label>' +
        (state.positionIds.length ? '<div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:8px;">' + chips(state.positionIds, getPositionName, 'pos') + '</div>' : '') +
        comboField('odr-pos', 'Search a position', '', 'Add a position') +
        (state.positionIds.length ? '' : '<div style="' + hintCss + '">All positions.</div>');

      // Ubicaciones (opcional): estados o provincias y ciudades del país de la empresa.
      html += '<label style="' + labelCss + '" for="odr-loc">Locations <span style="' + optCss + '">(optional)</span></label>' +
        (state.locations.length ? '<div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:8px;">' + chips(state.locations, locationLabel, 'loc') + '</div>' : '') +
        comboField('odr-loc', 'Type a city or state', '', 'Add a location') +
        '<div style="' + hintCss + '">' + (state.locations.length
          ? chosenCityIds().length + ' cit' + (chosenCityIds().length === 1 ? 'y' : 'ies') + ' to search.'
          : 'The whole country.') + '</div>';
    }

    html += '<div id="odr-warn"></div>';
    body.innerHTML = html;
    wire();
    refresh();
    if (focusAfter) {
      var f = body.querySelector('#' + focusAfter);
      focusAfter = null;
      if (f) { quietFocus = true; f.focus(); quietFocus = false; }
    } else if (!locked && !state.typed) {
      var ci = body.querySelector('#odr-company');
      if (ci) setTimeout(function () { ci.focus(); }, 0);
    }
  }

  function wire() {
    // Empresa: sugerencias del catálogo por nombre o dominio.
    combo('odr-company', function (q) {
      return MOCK_COMPANIES.filter(function (c) { return fold(c.name).indexOf(q) >= 0 || (c.domain && c.domain.indexOf(q) >= 0); })
        .map(function (c) { return { value: c.id, label: c.name, note: c.domain || countryName(c.countryCode), company: c }; });
    }, function (it) {
      state.company = it.company; state.typed = it.company.name;
      pruneForCountry();
      focusAfter = 'odr-pos';
      render();
    }, 2);
    var ci = body.querySelector('#odr-company');
    if (ci) {
      var baseInput = ci.oninput;
      ci.oninput = function () {
        var hadCompany = !!state.company, hadText = !!norm(state.typed);
        state.typed = ci.value;
        state.company = null;      // al editar se suelta la empresa elegida
        // Repinta solo cuando cambia lo que se muestra debajo (país a elegir), y conserva el foco.
        if (hadCompany || hadText !== !!norm(state.typed)) {
          pruneForCountry();
          focusAfter = 'odr-company';
          render();
          var again = body.querySelector('#odr-company');
          again.setSelectionRange(again.value.length, again.value.length);
          again.oninput.call(again);
          return;
        }
        baseInput.call(ci);
        refresh();
      };
    }
    var cc = body.querySelector('#odr-ccountry');
    if (cc) cc.onchange = function () { state.companyCountry = cc.value; pruneForCountry(); render(); };

    // Posiciones con términos activos en el país; coincide por nombre o por término.
    combo('odr-pos', function (q) {
      return POSITIONS_CATALOG.filter(function (p) {
        if (state.positionIds.indexOf(p.id) >= 0) return false;
        var t = activeTerms(p.id);
        if (!t.length) return false;
        return !q || fold(p.name).indexOf(q) >= 0 || t.some(function (x) { return fold(x.text).indexOf(q) >= 0; });
      }).map(function (p) { var n = activeTerms(p.id).length; return { value: p.id, label: p.name, note: n + ' term' + (n === 1 ? '' : 's') }; });
    }, function (it) { state.positionIds.push(it.value); focusAfter = 'odr-pos'; render(); }, 0, POSITIONS_CATALOG.length);

    // Estados y ciudades del trigger en el país; un estado busca todas sus ciudades.
    // Solo sugiere al escribir: el catálogo de ciudades no se despliega entero.
    combo('odr-loc', function (q) {
      return searchLocations(q, { exclude: state.locations, divisions: tripDivisions(), cities: tripCities(), limit: 8 })
        .map(function (it) { return { value: it.value, label: it.label, note: it.note.split(' · ')[0] }; });
    }, function (it) { state.locations.push(it.value); focusAfter = 'odr-loc'; render(); }, 1);

    body.querySelectorAll('[data-unchip]').forEach(function (b) {
      b.onclick = function () {
        var v = b.getAttribute('data-v');
        if (b.getAttribute('data-unchip') === 'pos') { state.positionIds = state.positionIds.filter(function (x) { return x !== v; }); focusAfter = 'odr-pos'; }
        else { state.locations = state.locations.filter(function (x) { return x !== v; }); focusAfter = 'odr-loc'; }
        render();
      };
    });
  }

  // Cantidad de búsquedas: servicio × ciudad (las de cada estado elegido, o el país) × término de las posiciones elegidas
  // (sin posiciones, una consulta por empresa en cada servicio).
  function searchCount() {
    var chosenTerms = state.positionIds.length ? usedTerms().length : 1;
    return services().length * Math.max(1, chosenCityIds().length) * Math.max(1, chosenTerms);
  }

  // Resumen, avisos y habilitación del envío.
  function refresh() {
    var warn = overlay.querySelector('#odr-warn');
    var sum = overlay.querySelector('#odr-sum');
    var cc = country();
    var block = null;
    if (!state.company && !norm(state.typed)) block = '';
    else if (isAssignedToOther(state.company)) {
      block = 'This company is assigned to another ' + (getCurrentRole() === 'sdr' ? 'SDR' : 'Sales Rep') + '.';
    } else if (trigger.countries.indexOf(cc) < 0) {
      block = 'Searches are not available in ' + (countryName(cc) || 'the company’s country') + '.';
    } else if (!services().length) {
      block = 'Searches are not available in ' + countryName(cc) + '.';
    } else {
      var recent = recentCompanyRequest();
      if (recent) {
        var mins = Math.max(1, Math.round((Date.now() - parseStamp(recent.at)) / 60000));
        block = 'This company was requested ' + mins + ' min ago (' + (REQUEST_STATUS[recent.status] || {}).label + '). It can be requested again after one hour.';
      }
    }
    if (warn) {
      warn.innerHTML = block
        ? '<div role="status" style="margin-top:16px; padding:10px 12px; border-radius:var(--radius-md); background:var(--status-warning-bg); color:var(--status-warning-fg); font-size:13px; line-height:1.5;">' + block + '</div>'
        : '';
    }
    if (block === null) {
      sum.textContent = (state.positionIds.length ? state.positionIds.length + ' position' + (state.positionIds.length === 1 ? '' : 's') : 'All positions') + ' · ' +
        (state.locations.length ? state.locations.length + ' location' + (state.locations.length === 1 ? '' : 's') : 'whole country');
    } else sum.textContent = block === '' ? 'Choose a company' : '';
    var disabled = block !== null;
    sendBtn.disabled = disabled;
    sendBtn.style.opacity = disabled ? '.5' : '';
    sendBtn.style.cursor = disabled ? 'not-allowed' : '';
  }

  sendBtn.onclick = function () {
    if (sendBtn.disabled) return;
    var typed = state.typed.trim();
    var req = {
      triggerId: trigger.id, mode: 'company',
      companyId: state.company ? state.company.id : null,
      companyName: state.company ? state.company.name : (looksLikeDomain(typed) ? null : typed),
      domain: state.company ? (state.company.domain || null) : (looksLikeDomain(typed) ? norm(typed) : null),
      country: country(),
      positionIds: state.positionIds.slice(), locations: state.locations.slice(), cityIds: chosenCityIds(),
      termIds: state.positionIds.length ? usedTerms().map(function (t) { return t.id; }) : [],
      windowDays: trigger.windowDays || 1, serviceIds: services(),
      progress: { searched: 0, toSearch: searchCount(), found: 0, analyzed: 0, viable: 0 },
      vacancyIds: [], status: 'queued'
    };
    // Una empresa que no está en el catálogo se registra al enviar la solicitud, para que la
    // búsqueda se siga desde su ficha.
    if (!req.companyId) {
      var slots = creatorAssignment();
      var created = registerCreatedCompany({
        id: 'comp-new-' + Date.now().toString(36),
        name: req.companyName || req.domain, domain: req.domain,
        website: req.domain ? 'https://' + req.domain : null,
        industry: '', industryCode: null, countryCode: req.country, country: countryName(req.country),
        divisionCode: null, city: null, location: '', phone: null,
        entityState: 'detected', companyType: null, triggerIds: [trigger.id],
        type: 'prospect', pipelineStage: 'lead',
        lastContactedAt: null, lastScrapedAt: null, isResearched: false, researchedAt: null, lastResearchAt: null,
        icpScore: null, leadSignals: [], leadSummary: null, qualifiedAt: null, contactsSearchedAt: null,
        isExcluded: false, exclusionReason: null, sizeEmployees: null, revenueUsd: null, yearFounded: null,
        comercialId: slots.comercialId, sdrId: slots.sdrId, coordinatorId: slots.coordinatorId, contactsCount: 0,
        createdAt: new Date().toISOString().slice(0, 10), lastExportedBy: null, lastExportedAt: null, exportCount: 0
      });
      req.companyId = created.id;
    } else takeEmptySlot(state.company);
    addRequest(req);
    close();
    // Desde la ficha de la empresa se queda en la ficha; desde Open Positions o Companies lleva a
    // la pestaña Positions de la ficha, donde se sigue la búsqueda. Ahí se confirma con el mismo
    // aviso (`sent=1`), porque la navegación borraría el de esta página.
    if (options.onSent) { showToast('Search started.', 'success'); onSent(req); }
    else window.location.href = 'company-detail.html?id=' + encodeURIComponent(req.companyId) + '&tab=positions&sent=1';
  };

  render();
}

// Investigación a pedido de una empresa: una solicitud al trigger Investigación a pedido
// (`trg-research`). El popup describe lo que va a hacer leyendo la configuración del trigger
// —servicios de enriquecimiento en orden con su condición de paso, análisis con el ICP del país,
// servicios de decisores— y la envía. El resultado no vuelve al popup: queda en el estado y el
// historial de la empresa, que se leen en su ficha y en Requests.
// options: { onSent(request) }
function openResearchRequestPopup(company, options) {
  options = options || {};
  if (!company) return;
  var trigger = engineTrigger('trg-research');
  if (!trigger) { showToast('The On-demand research trigger is not configured.', 'error'); return; }
  if (!trigger.isActive) { showToast('Run research is off: the On-demand research trigger is inactive.', 'error'); return; }
  var onSent = options.onSent || function () {};

  function h(s) {
    return String(s === null || s === undefined ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  var country = company.countryCode || 'US';
  var covered = trigger.countries.indexOf(country) >= 0;
  // Una investigación en curso de la misma empresa bloquea otra: la segunda pisaría a la primera.
  var pending = MOCK_REQUESTS.find(function (r) {
    return r.triggerId === trigger.id && r.companyId === company.id && (r.status === 'queued' || r.status === 'running');
  });

  function step(n, title, text, extra) {
    return '<li style="display:flex; gap:12px; padding:10px 0; border-top:' + (n === 1 ? '0' : '1px solid var(--border-default)') + ';">' +
      '<span aria-hidden="true" style="flex:0 0 22px; height:22px; border-radius:50%; background:var(--bg-muted); color:var(--text-secondary); font-size:12px; font-weight:600; display:flex; align-items:center; justify-content:center;">' + n + '</span>' +
      '<div style="min-width:0;"><div style="font-size:13px; font-weight:600; color:var(--text-strong);">' + title + '</div>' +
      '<div style="font-size:12px; color:var(--text-secondary); line-height:1.5; margin-top:2px;">' + text + '</div>' + (extra || '') + '</div></li>';
  }

  var steps =
    step(1, 'Company data', 'Domain, size, industry and headquarters.') +
    step(2, 'Qualification', 'Company type and ICP score for ' + h(countryName(country)) + '.');
  // Decisores opcionales: con la casilla marcada, la empresa calificada pasa también por los servicios de decisores.
  var withDm = triggerUsesStage(trigger, 'decision_makers');

  var warn = !covered
    ? 'Research is not available in ' + h(countryName(country)) + '.'
    : pending
      ? 'This company already has a research request ' + h((REQUEST_STATUS[pending.status] || {}).label.toLowerCase()) + '.'
      : '';

  var overlay = document.createElement('div');
  overlay.className = 'assign-popup-overlay';
  overlay.innerHTML =
    '<div class="assign-popup" role="dialog" aria-modal="true" aria-labelledby="rr-title" style="width:560px;">' +
      '<div class="assign-popup-header">' +
        '<h3 id="rr-title">Run research</h3>' +
        '<button type="button" class="modal-close" data-close aria-label="Close">&times;</button>' +
      '</div>' +
      '<div class="assign-popup-body">' +
        '<div style="padding:10px 12px; border:1px solid var(--border-default); border-radius:var(--radius-md); background:var(--bg-muted);">' +
          '<div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px;"><span style="font-weight:600; color:var(--text-strong);">' + h(company.name) + '</span>' +
            stateBadge(COMPANY_STATES, company.entityState) + '</div>' +
          '<div style="font-size:12px; color:var(--text-muted); margin-top:2px;">' +
            h([placeLabel(company, false), countryName(country)].filter(Boolean).join(' · ')) + (company.domain ? ' · ' + h(company.domain) : ' · no domain on record') + '</div>' +
        '</div>' +
        '<p style="font-size:13px; color:var(--text-secondary); line-height:1.5; margin:12px 0 4px;">Updates the record of the company with:</p>' +
        '<ol style="list-style:none; margin:0; padding:0;">' + steps + '</ol>' +
        (withDm
          ? '<label style="display:flex; gap:10px; align-items:flex-start; margin-top:8px; padding:10px 12px; border:1px solid var(--border-default); border-radius:var(--radius-md); cursor:pointer;">' +
              '<input type="checkbox" id="rr-dm" checked style="margin-top:2px; accent-color:var(--color-secondary);">' +
              '<span><span style="display:block; font-size:13px; font-weight:600; color:var(--text-strong);">Also research decision makers</span>' +
              '<span style="display:block; font-size:12px; color:var(--text-secondary); margin-top:2px;">People in decision roles, with their contact details. Only for a qualified company.</span></span></label>'
          : '') +
        (warn ? '<div role="status" style="margin-top:12px; padding:10px 12px; border-radius:var(--radius-md); background:var(--status-warning-bg); color:var(--status-warning-fg); font-size:13px; line-height:1.5;">' + warn + '</div>' : '') +
      '</div>' +
      '<div class="assign-popup-footer">' +
        '<button type="button" class="btn btn-secondary btn-sm" data-close>Cancel</button>' +
        '<button type="button" class="btn btn-primary btn-sm" id="rr-send"' + (warn ? ' disabled style="opacity:.5; cursor:not-allowed;"' : '') + '>Send request</button>' +
      '</div>' +
    '</div>';
  document.body.appendChild(overlay);
  function close() { overlay.remove(); document.removeEventListener('keydown', onKey); }
  function onKey(e) { if (e.key === 'Escape') close(); }
  document.addEventListener('keydown', onKey);
  overlay.addEventListener('click', function (e) { if (e.target === overlay || e.target.hasAttribute('data-close')) close(); });

  var dmBox = overlay.querySelector('#rr-dm');
  if (dmBox) dmBox.onchange = function () { withDm = dmBox.checked; };
  overlay.querySelector('#rr-send').onclick = function () {
    if (warn) return;
    var req = addRequest({
      triggerId: trigger.id, companyId: company.id, companyName: company.name, country: country,
      withDecisionMakers: withDm, status: 'queued', steps: withDm ? {} : { decisionMakers: 0 }, simulate: true
    });
    close();
    showToast('Research requested.', 'success');
    onSent(req);
  };
}

// === CSV EXPORT ===
// Contrato com\u00FAn de los archivos exportados (FSPL-2): UTF-8 con BOM, separados por coma y con salto
// de l\u00EDnea CRLF, para que abran en Excel con las tildes correctas sin limpieza previa. Los valores con
// coma, comilla doble o salto de l\u00EDnea van entrecomillados con las comillas internas duplicadas, y una
// celda sin dato se entrega vac\u00EDa: nunca `null`, `N/A` ni un guion.

// Fecha con hora `AAAA-MM-DD HH:MM`, o solo fecha `AAAA-MM-DD`. Vac\u00EDo si no hay dato.
function csvDate(value, withTime) {
  if (!value) return '';
  const raw = String(value).trim();
  return withTime ? raw.slice(0, 16) : raw.slice(0, 10);
}

// Nombre del archivo: <entidad>_<inicio>_<fin>.csv con los extremos del rango de fecha de detecci\u00F3n
// cuando hay rango aplicado, y <entidad>_<AAAA-MM-DD>.csv con la fecha de generaci\u00F3n cuando no lo hay.
function exportFilename(entity, from, to) {
  const today = new Date().toISOString().slice(0, 10);
  if (from || to) return `${entity}_${from || today}_${to || today}.csv`;
  return `${entity}_${today}.csv`;
}

// Orden de las filas: fecha de detecci\u00F3n descendente y, a igual fecha, nombre de empresa ascendente.
function sortForExport(rows, detectedKey, companyKey) {
  return rows.slice().sort((a, b) => {
    const da = String(a[detectedKey] || ''), db = String(b[detectedKey] || '');
    if (da !== db) return db.localeCompare(da);
    return String(a[companyKey] || '').localeCompare(String(b[companyKey] || ''));
  });
}

function csvCell(value) {
  if (value === null || value === undefined) return '';
  const val = String(value).replace(/"/g, '""');
  return /[",\n\r]/.test(val) ? `"${val}"` : val;
}

// `headers` fija el set y el orden de columnas, y permite entregar el archivo con su fila de
// encabezados aunque el recorte no devuelva ninguna fila. UTF-8 con BOM y saltos CRLF.
function buildCSVText(rows, headers) {
  const cols = headers || (rows.length ? Object.keys(rows[0]) : []);
  const lines = [cols.map(csvCell).join(',')];
  rows.forEach(r => lines.push(cols.map(h => csvCell(r[h])).join(',')));
  return '\uFEFF' + lines.join('\r\n') + '\r\n';
}

function downloadBlob(blob, filename) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
}

// === EMPAQUETADO DE LA DESCARGA ===
// Una exportación de un solo archivo se entrega como CSV directo; una de dos o tres, en un ZIP
// único con los CSV adentro, cada uno con su nombre de la convención. El ZIP se arma sin comprimir
// (método `store`), que es suficiente para entregar un paquete válido sin dependencias externas.

function crc32(bytes) {
  let table = crc32.table;
  if (!table) {
    table = crc32.table = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      table[n] = c >>> 0;
    }
  }
  let crc = 0xFFFFFFFF;
  for (let i = 0; i < bytes.length; i++) crc = (crc >>> 8) ^ table[(crc ^ bytes[i]) & 0xFF];
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

function zipStore(files) {   // files: [{ name, text }]
  const enc = new TextEncoder();
  const parts = [], central = [];
  let offset = 0;

  files.forEach(f => {
    const nameBytes = enc.encode(f.name);
    const data = enc.encode(f.text);
    const crc = crc32(data);

    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);   // local file header
    local.setUint16(4, 20, true);           // version needed
    local.setUint16(6, 0x0800, true);       // nombre en UTF-8
    local.setUint16(8, 0, true);            // método: store
    local.setUint16(12, 0x0021, true);      // fecha DOS válida (1980-01-01)
    local.setUint32(14, crc, true);
    local.setUint32(18, data.length, true);
    local.setUint32(22, data.length, true);
    local.setUint16(26, nameBytes.length, true);
    parts.push(new Uint8Array(local.buffer), nameBytes, data);

    const dir = new DataView(new ArrayBuffer(46));
    dir.setUint32(0, 0x02014b50, true);     // central directory header
    dir.setUint16(4, 20, true);
    dir.setUint16(6, 20, true);
    dir.setUint16(8, 0x0800, true);
    dir.setUint16(10, 0, true);
    dir.setUint16(14, 0x0021, true);
    dir.setUint32(16, crc, true);
    dir.setUint32(20, data.length, true);
    dir.setUint32(24, data.length, true);
    dir.setUint16(28, nameBytes.length, true);
    dir.setUint32(42, offset, true);
    central.push(new Uint8Array(dir.buffer), nameBytes);

    offset += 30 + nameBytes.length + data.length;
  });

  const centralSize = central.reduce((n, c) => n + c.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);       // end of central directory
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, centralSize, true);
  end.setUint32(16, offset, true);

  return new Blob(parts.concat(central, [new Uint8Array(end.buffer)]), { type: 'application/zip' });
}

// files: [{ entity, rows, columns }] — el primero es el de la entidad del listado.
function deliverExport(files, from, to) {
  const csvFiles = files.map(f => ({
    name: exportFilename(f.entity, from, to),
    text: buildCSVText(f.rows, f.columns)
  }));

  if (csvFiles.length === 1) {
    downloadBlob(new Blob([csvFiles[0].text], { type: 'text/csv;charset=utf-8;' }), csvFiles[0].name);
    showToast(`Exported: ${csvFiles[0].name}`);
    return;
  }

  const zipName = exportFilename('exportacion', from, to).replace(/\.csv$/, '.zip');
  downloadBlob(zipStore(csvFiles), zipName);
  showToast(`Exported: ${zipName} — ${csvFiles.map(f => f.name).join(', ')}`);
}

// === COMPOSICIÓN DE LOS ARCHIVOS EXPORTADOS (HUSPL-2.1 / HUSPL-2.2) ===
// Dos archivos: posiciones y prospectos. Cada uno se basta solo — el de posiciones lleva los correos
// de los decisores de la empresa y el de prospectos, los cargos que esa empresa tiene publicados —
// así nadie tiene que cruzar dos planillas por ID para poder escribir. Lo accionable va primero y el
// contexto después. Los encabezados son contrato y van en español, como los nombra la HU.
// Ningún archivo incluye quién exportó ni cuándo: eso vive en el listado, no en el archivo.

// El archivo de prospectos se importa en Apollo, que es donde los SDR trabajan los contactos.
// Las columnas 1–31 llevan los encabezados de la exportación de contactos de Apollo para que se
// mapeen solas al importar; el contexto que produce el motor viaja al lado con sufijo _genai,
// que Apollo toma como campos personalizados sin pisar los suyos. Una fila por persona.
const EXPORT_COLUMNS_PROSPECTS = [
  'First Name', 'Last Name', 'Title', 'Company Name', 'Company Name for Emails', 'Email',
  'Primary Email Verification Source', 'Seniority', 'Sub Departments', 'Contact Owner',
  'Work Direct Phone', 'Mobile Phone', 'Corporate Phone', 'Do Not Call', 'Lists', 'Account Owner',
  '# Employees', 'Industry', 'Person Linkedin Url', 'Website', 'Company Linkedin Url',
  'Address', 'City', 'State', 'Country', 'Company Address', 'Company City', 'Company State',
  'Company Country', 'Company Phone', 'Apollo Record Id',
  'Email Verification_genai', 'Detected Positions_genai', 'ICP Score_genai', 'Lead Summary_genai',
  'Pipeline Stage_genai', 'Last Contacted_genai', 'Detected_genai', 'Company ID_genai'
];

const EXPORT_COLUMNS_VACANCIES = [
  'Empresa', 'Cargo', 'Posición del catálogo', 'Correos de decisores', 'Ubicación', 'Modalidad', 'Enlace al aviso',
  'Comercial asignado', 'SDR asignado', 'Coordinador/supervisor asignado', 'Estado comercial',
  'Viable en remoto', 'Confianza', 'Última vez contactada', 'Detectada', 'Seniority', 'Departamento',
  'Skills', 'Idiomas', 'Rango salarial', 'Publicada', 'Fuente',
  'Puntaje ICP', 'Industria', 'Tamaño', 'Sitio web',
  'LinkedIn de la empresa', 'Relación', 'Etapa del embudo', 'ID de empresa'
];

// Bloque de contexto de la empresa, compartido por los tres archivos. Una empresa todavía sin
// investigar deja vacías industria, tamaño, sitio web, LinkedIn, Indeed, investigada y pitch,
// y la fila se entrega igual: el ID de empresa se entrega siempre.
function companyContextCells(company) {
  return {
    'Industria': company ? getIndustryLabel(company.industryCode) : '',
    'Tamaño': company && company.sizeEmployees ? company.sizeEmployees : '',
    'Ubicación': company ? company.location : '',
    'Sitio web': company ? company.website : '',
    'LinkedIn de la empresa': companyLinkedinUrl(company),
    'Indeed de la empresa': companyIndeedUrl(company),
    'Relación': company ? company.type : '',
    'Etapa del embudo': company ? company.pipelineStage : '',
    'Investigada': company ? csvDate(company.researchedAt) : '',
    'Última vez contactada': company ? csvDate(company.lastContactedAt, true) : '',
    'Pitch de venta': company ? company.salesPitch : '',
    // Una empresa sin calificar deja la celda vacía: el puntaje falta, no es cero.
    'Puntaje ICP': company && company.icpScore !== null && company.icpScore !== undefined ? Math.round(company.icpScore) : '',
    'Señales': company ? (company.leadSignals || []).map(leadSignalLabel).join(' | ') : ''
  };
}

// Emails del staff asignado en cada slot. El slot sin asignar deja su celda vacía.
function assignmentCells(record) {
  return {
    'Comercial asignado': staffEmails(salesRepIdsOf(record)),
    'SDR asignado': staffEmail(record.sdrId),
    'Coordinador/supervisor asignado': staffEmails(coordinatorIdsOf(record))
  };
}

// Etiquetas de seniority con que Apollo las muestra; un valor fuera del vocabulario sale tal cual.
const APOLLO_SENIORITY = { owner: 'Owner', founder: 'Founder', c_suite: 'C suite', partner: 'Partner', vp: 'Vp',
  head: 'Head', director: 'Director', manager: 'Manager', senior: 'Senior', entry: 'Entry' };

// El nombre de la empresa sin su forma societaria final, como lo usa Apollo para personalizar correos.
function companyNameForEmails(name) {
  return String(name || '').replace(/,?\s+(inc|llc|l\.l\.c|ltd|corp|corporation|co|pllc|llp|lp|pc)\.?$/i, '').trim();
}

function withProtocol(url) {
  if (!url) return '';
  return /^https?:\/\//i.test(url) ? url : 'https://' + url;
}

// Una fila por contacto de las empresas del recorte; una empresa sin contactos no aporta filas.
// El nombre y el apellido salen de sus campos y, en un contacto que no los tiene, se parten del
// nombre completo. `listName` es el nombre del archivo sin extensión, que Apollo usa como lista.
function buildProspectExportRows(companies, listName) {
  const rows = [];
  companies.forEach(c => {
    const ctx = companyContextCells(c);
    const base = {
      'Company Name': c.name,
      'Company Name for Emails': companyNameForEmails(c.name),
      'Corporate Phone': c.phone || '',
      'Lists': listName || '',
      // La asignación es por empresa, no por contacto: Contact Owner va vacía.
      'Contact Owner': '',
      'Account Owner': staffEmails(coordinatorIdsOf(c)),
      '# Employees': ctx['Tamaño'],
      'Industry': ctx['Industria'],
      'Website': withProtocol(ctx['Sitio web']),
      'Company Linkedin Url': ctx['LinkedIn de la empresa'],
      'Company Address': c.address || ctx['Ubicación'] || '',
      'Company City': c.city || '',
      'Company State': c.state || '',
      'Company Country': c.country || '',
      'Company Phone': c.phone || '',
      'Detected Positions_genai': companyPositionTitles(c.id),
      'ICP Score_genai': ctx['Puntaje ICP'],
      'Lead Summary_genai': c.leadSummary || '',
      'Pipeline Stage_genai': ctx['Etapa del embudo'],
      'Last Contacted_genai': ctx['Última vez contactada'],
      'Company ID_genai': c.id
    };

    getContactsForCompany(c.id).forEach(ct => {
      const parts = String(ct.fullName || '').trim().split(/\s+/);
      const city = ct.city || '', state = ct.state || '', country = ct.country || '';
      rows.push(Object.assign({}, base, {
        'First Name': ct.firstName || parts[0] || '',
        'Last Name': ct.lastName || parts.slice(1).join(' '),
        'Title': ct.position,
        'Email': ct.email,
        'Primary Email Verification Source': ct.emailSource === 'hunter' ? 'Hunter' : (ct.emailSource === 'apollo' ? 'Apollo' : ''),
        'Seniority': APOLLO_SENIORITY[ct.seniorityLevel] || ct.seniorityLevel || '',
        'Sub Departments': (ct.subdepartments || []).join(', '),
        'Work Direct Phone': ct.directPhone || '',
        'Mobile Phone': ct.phone || '',
        'Do Not Call': ct.doNotCall === true ? 'true' : (ct.doNotCall === false ? 'false' : ''),
        'Person Linkedin Url': ct.linkedinUrl,
        'Address': [city, state, country].filter(Boolean).join(', '),
        'City': city, 'State': state, 'Country': country,
        'Apollo Record Id': ct.idApollo || '',
        'Email Verification_genai': emailVerificationShort(ct.emailVerification),
        'Detected_genai': csvDate(ct.createdAt, true)
      }));
    });
  });
  return sortForExport(rows, 'Detected_genai', 'Company Name');
}

// La etiqueta corta del estado de verificación, que es lo que decide si el ciclo de envío
// le escribe. Un contacto anterior a la verificación deja la celda vacía.
function emailVerificationShort(value) {
  const v = EMAIL_VERIFICATION[value];
  return v ? (v.short || 'Verified') : '';
}

// Los correos de los decisores de una empresa, en una celda lista para pegar en el cliente de
// correo: separados por punto y coma y sin repetir. Solo entran los contactos que califican como
// decisores (tienen rol y nivel); una empresa sin decisores deja la celda vacía.
function decisionMakerEmails(companyId) {
  const seen = [];
  getContactsForCompany(companyId).forEach(function (ct) {
    if (!ct.roleCode || !ct.decisionLevel || !ct.email) return;
    if (seen.indexOf(ct.email) === -1) seen.push(ct.email);
  });
  return seen.join('; ');
}

// Los cargos que la empresa tiene publicados, en una celda. Se separan con barra porque un cargo
// puede llevar coma adentro. Se repiten tal cual: dos avisos del mismo cargo son dos publicaciones.
function companyPositionTitles(companyId) {
  return companyVacancies(companyId).map(function (v) { return v.title; }).join(' | ');
}

// Una vacante cuya empresa esté borrada lógicamente se entrega igual, con las columnas de empresa
// vacías y el ID de empresa informado.
function buildVacancyExportRows(vacancies) {
  const rows = vacancies.map(v => {
    const company = MOCK_COMPANIES.find(c => c.id === v.companyId) || null;
    const ctx = companyContextCells(company);
    // El archivo de vacantes no lleva investigada ni pitch de venta: se toma del contexto de
    // empresa solo lo que su tabla de columnas nombra.
    return Object.assign({}, assignmentCells(v), {
      'Empresa': company ? company.name : '',
      'Cargo': v.title,
      // La posición del catálogo es con lo que el barrido la encontró; las vacantes de otros
      // pipelines no tienen ninguna y dejan la celda vacía.
      'Posición del catálogo': v.positionId ? getPositionName(v.positionId) : '',
      'Correos de decisores': decisionMakerEmails(v.companyId),
      'Ubicación': v.location,
      // Modalidad, seniority, portal y pipeline se entregan con su etiqueta, como Industria:
      // la celda la lee una persona. Relación y Etapa del embudo sí van crudas, por contrato.
      'Modalidad': modalityLabel(v.workModality),
      'Enlace al aviso': v.jobUrl,
      'Coordinador/supervisor asignado': staffEmails(coordinatorIdsOf(company)),
      'Estado comercial': v.status,
      // El veredicto del clasificador y su certeza. Una vacante anterior al clasificador deja
      // las dos celdas vacías, que no es lo mismo que "no viable".
      'Viable en remoto': v.remoteViable === true ? 'sí' : v.remoteViable === false ? 'no' : '',
      'Confianza': v.aiConfidence === null || v.aiConfidence === undefined ? '' : Math.round(v.aiConfidence * 100) + '%',
      'Última vez contactada': ctx['Última vez contactada'],
      'Detectada': csvDate(v.detectedAt),
      'Seniority': seniorityLabel(v.seniorityLevel),
      'Departamento': v.department,
      'Skills': v.skills,
      'Idiomas': (v.languages || []).join(' | '),
      // El salario anual en USD que persiste el análisis; las vacantes anteriores solo tienen
      // el texto del portal en salary_range y se entrega ese.
      'Rango salarial': salaryLabel(v) || v.salary || '',
      'Publicada': csvDate(v.publishedDate),
      'Fuente': vacancyPortalText(v, 'Manual'),
      'Puntaje ICP': ctx['Puntaje ICP'],
      'Industria': ctx['Industria'],
      'Tamaño': ctx['Tamaño'],
      'Sitio web': ctx['Sitio web'],
      'LinkedIn de la empresa': ctx['LinkedIn de la empresa'],
      'Relación': ctx['Relación'],
      'Etapa del embudo': ctx['Etapa del embudo'],
      'ID de empresa': v.companyId
    });
  });
  return sortForExport(rows, 'Detectada', 'Empresa');
}

/* ============================================================================
   RELEASE 3 — Open Positions
   Catálogos y campos que introduce la épica Ajustes Prospect Engine. El listado
   deja de mostrar lo que el barrido encontró por geografía y pasa a mostrar lo
   que el motor calificó: la vacante trae la posición del catálogo que la buscó
   y el veredicto de viabilidad remota, la empresa su puntaje de ajuste al ICP
   con las señales que lo sostienen, y el contacto su código de rol y su nivel
   de decisión. Contrato: FPEA-0 (esquema), FPEA-1 (calificación), FPEA-2
   (contactos).
   ============================================================================ */

// === ESTADOS DE ESTADOS UNIDOS ===
// Alimenta el buscador de ubicación. `company.state_code` y `vacancies.state_code`
// resuelven contra `code`; el buscador acepta escribir el nombre o la sigla.
const US_STATES = [
  { code: 'AL', name: 'Alabama' }, { code: 'AK', name: 'Alaska' }, { code: 'AZ', name: 'Arizona' },
  { code: 'AR', name: 'Arkansas' }, { code: 'CA', name: 'California' }, { code: 'CO', name: 'Colorado' },
  { code: 'CT', name: 'Connecticut' }, { code: 'DE', name: 'Delaware' }, { code: 'DC', name: 'District of Columbia' },
  { code: 'FL', name: 'Florida' }, { code: 'GA', name: 'Georgia' }, { code: 'HI', name: 'Hawaii' },
  { code: 'ID', name: 'Idaho' }, { code: 'IL', name: 'Illinois' }, { code: 'IN', name: 'Indiana' },
  { code: 'IA', name: 'Iowa' }, { code: 'KS', name: 'Kansas' }, { code: 'KY', name: 'Kentucky' },
  { code: 'LA', name: 'Louisiana' }, { code: 'ME', name: 'Maine' }, { code: 'MD', name: 'Maryland' },
  { code: 'MA', name: 'Massachusetts' }, { code: 'MI', name: 'Michigan' }, { code: 'MN', name: 'Minnesota' },
  { code: 'MS', name: 'Mississippi' }, { code: 'MO', name: 'Missouri' }, { code: 'MT', name: 'Montana' },
  { code: 'NE', name: 'Nebraska' }, { code: 'NV', name: 'Nevada' }, { code: 'NH', name: 'New Hampshire' },
  { code: 'NJ', name: 'New Jersey' }, { code: 'NM', name: 'New Mexico' }, { code: 'NY', name: 'New York' },
  { code: 'NC', name: 'North Carolina' }, { code: 'ND', name: 'North Dakota' }, { code: 'OH', name: 'Ohio' },
  { code: 'OK', name: 'Oklahoma' }, { code: 'OR', name: 'Oregon' }, { code: 'PA', name: 'Pennsylvania' },
  { code: 'RI', name: 'Rhode Island' }, { code: 'SC', name: 'South Carolina' }, { code: 'SD', name: 'South Dakota' },
  { code: 'TN', name: 'Tennessee' }, { code: 'TX', name: 'Texas' }, { code: 'UT', name: 'Utah' },
  { code: 'VT', name: 'Vermont' }, { code: 'VA', name: 'Virginia' }, { code: 'WA', name: 'Washington' },
  { code: 'WV', name: 'West Virginia' }, { code: 'WI', name: 'Wisconsin' }, { code: 'WY', name: 'Wyoming' }
];

// === MARCAS DE TIEMPO ===
// Todas las fechas sembradas se leen y se escriben en el mismo marco. Mezclar
// `new Date('2026-09-14 11:40')` —que parsea en hora local— con `toISOString()`
// —que devuelve UTC— corría las marcas por el desfase del huso y desordenaba
// pasos que sí ocurrieron en orden.
function parseStamp(value) {
  if (value instanceof Date) return value;
  let s = String(value).trim().replace(' ', 'T');
  if (s.length <= 10) s += 'T00:00:00Z';
  else if (s.indexOf('Z') === -1) s += (s.length === 16 ? ':00Z' : 'Z');
  return new Date(s);
}

function formatStamp(value) {
  return parseStamp(value).toISOString().slice(0, 16).replace('T', ' ');
}

function stateName(code) {
  const s = US_STATES.find(function (x) { return x.code === code; });
  return s ? s.name : (code || '');
}

// === CATÁLOGO DE POSICIONES (public.positions_catalog · HUPEA-0.1 / 0.4) ===
// Las 21 posiciones del ICP con sus 54 términos, tal como los carga el seed.
// Una vacante guarda `position_id` y el `search_text` que la encontró; las que
// detectó el barrido anterior por geografía no tienen ninguno de los dos.
const POSITIONS_CATALOG = [
  { id: 'pos-01', name: 'Accounting & Finance', terms: ['accounting clerk', 'accounts payable specialist', 'accounts receivable specialist', 'bookkeeper', 'staff accountant'], isActive: true },
  { id: 'pos-02', name: 'Administrative & Executive Assistant', terms: ['executive assistant'], isActive: true },
  { id: 'pos-03', name: 'Construction Estimating & Support', terms: ['estimator'], isActive: true },
  { id: 'pos-04', name: 'Customer Service & Intake', terms: ['bilingual customer service representative', 'collections specialist', 'customer service representative', 'intake specialist'], isActive: true },
  { id: 'pos-05', name: 'Data & Analytics', terms: ['data analyst'], isActive: true },
  { id: 'pos-06', name: 'Data Entry & Back Office', terms: ['data entry clerk'], isActive: true },
  { id: 'pos-07', name: 'E-commerce Support', terms: ['ecommerce customer support', 'order processing specialist'], isActive: true },
  { id: 'pos-08', name: 'Engineering & Technical Design', terms: ['drafter'], isActive: true },
  { id: 'pos-09', name: 'HR & Recruiting', terms: ['hr coordinator', 'payroll specialist', 'recruiter', 'recruiting coordinator'], isActive: true },
  { id: 'pos-10', name: 'Healthcare Administrative Support', terms: ['scheduling coordinator', 'staffing coordinator'], isActive: true },
  { id: 'pos-11', name: 'IT Support', terms: ['help desk technician', 'it support specialist'], isActive: true },
  { id: 'pos-12', name: 'Inside Sales & Business Development', terms: ['appointment setter', 'business development representative', 'inside sales representative', 'sales development representative'], isActive: true },
  { id: 'pos-13', name: 'Insurance & Benefits Operations', terms: ['claims processor', 'insurance account manager', 'insurance customer service representative', 'policy processor'], isActive: true },
  { id: 'pos-14', name: 'Legal Support', terms: ['legal assistant', 'legal intake specialist', 'medical records clerk', 'paralegal'], isActive: true },
  { id: 'pos-15', name: 'Logistics & Supply Chain Support', terms: ['carrier sales representative', 'dispatcher', 'freight billing specialist', 'logistics coordinator'], isActive: true },
  { id: 'pos-16', name: 'Marketing & Content', terms: ['content writer', 'marketing coordinator', 'social media coordinator'], isActive: true },
  { id: 'pos-17', name: 'Medical Billing & RCM', terms: ['medical biller', 'medical coder', 'prior authorization specialist', 'revenue cycle specialist'], isActive: true },
  { id: 'pos-18', name: 'Mortgage Processing', terms: ['loan processor', 'mortgage loan processor'], isActive: true },
  { id: 'pos-19', name: 'Project Management & PMO', terms: ['project coordinator'], isActive: true },
  { id: 'pos-20', name: 'Property Management Coordination', terms: ['leasing coordinator', 'property management assistant'], isActive: true },
  { id: 'pos-21', name: 'Software Development', terms: ['.net developer', 'qa engineer'], isActive: true }
];

function getPositionName(positionId) {
  const p = POSITIONS_CATALOG.find(function (x) { return x.id === positionId; });
  return p ? p.name : '';
}

// === SEÑALES DE LEAD (company.lead_signals · FPEA-1) ===
// Vocabulario cerrado que devuelve la calificación. Las dos últimas descalifican:
// cuando aparecen, la empresa queda excluida y no se trabaja.
const LEAD_SIGNALS = [
  { code: 'repeated_posting', label: 'Repeated posting' },
  { code: 'multiple_openings', label: 'Multiple openings', tone: 'hot' },
  { code: 'urgent_hiring', label: 'Urgent hiring', tone: 'hot' },
  { code: 'growth', label: 'Growth', tone: 'hot' },
  { code: 'recent_acquisition', label: 'Recent acquisition', tone: 'hot' },
  { code: 'recent_funding', label: 'Recent funding', tone: 'hot' },
  { code: 'new_location', label: 'New location', tone: 'hot' },
  { code: 'spanish_speaking_market', label: 'Spanish-speaking market' },
  { code: 'ai_adoption', label: 'AI adoption' },
  { code: 'founder_led', label: 'Founder-led' },
  { code: 'size_fit', label: 'Size fit' },
  { code: 'staffing_agency', label: 'Staffing agency', disqualifying: true },
  { code: 'government_entity', label: 'Government entity', disqualifying: true }
];

function leadSignalLabel(code) {
  const s = LEAD_SIGNALS.find(function (x) { return x.code === code; });
  return s ? s.label : code;
}

// Tono de la señal, con la misma regla que las del aviso (vacancySignalTone): 'hot' para
// los hechos recientes que apuran la conversación (contrata ya, recibió fondos, crece,
// abre sede); 'plain' para los rasgos descriptivos (tamaño, repetición, idioma, IA).
function leadSignalTone(code) {
  const s = LEAD_SIGNALS.find(function (x) { return x.code === code; });
  return (s && s.tone) || 'plain';
}

// === PUNTAJE DE AJUSTE AL ICP (company.icp_score · FPEA-1) ===
// La calificación entrega un entero de 0 a 100 y su propio criterio de aceptación
// lo lee por tercios, así que la plataforma lo muestra igual. Una empresa sin
// `qualified_at` no tiene puntaje todavía: el dato falta, no es un cero.
function icpTier(company) {
  if (!company) return 'pending';
  if (company.isExcluded) return 'excluded';
  if (company.icpScore === null || company.icpScore === undefined) return 'pending';
  if (company.icpScore >= 67) return 'strong';
  if (company.icpScore >= 34) return 'moderate';
  return 'weak';
}

// === DEPARTAMENTO Y SENIORITY DEL CONTACTO (company_contacts · FPEA-2) ===
// Las dos columnas son TEXT en la base, pero el valor es cerrado: `seniority_level` guarda la
// seniority tal como la reporta Apollo y `department`, su área. La plataforma ofrece el mismo
// vocabulario para que lo que carga una persona y lo que escribe el motor sean comparables.
const CONTACT_DEPARTMENTS = [
  { code: 'executive', label: 'Executive' },
  { code: 'operations', label: 'Operations' },
  { code: 'finance', label: 'Finance' },
  { code: 'sales', label: 'Sales' },
  { code: 'marketing', label: 'Marketing' },
  { code: 'hr', label: 'HR' },
  { code: 'it', label: 'IT' },
  { code: 'legal', label: 'Legal' },
  { code: 'customer_service', label: 'Customer Service' },
  { code: 'other', label: 'Other' }
];

const CONTACT_SENIORITIES = [
  { code: 'owner', label: 'Owner' },
  { code: 'founder', label: 'Founder' },
  { code: 'c_suite', label: 'C-Suite' },
  { code: 'partner', label: 'Partner' },
  { code: 'vp', label: 'VP' },
  { code: 'head', label: 'Head' },
  { code: 'director', label: 'Director' },
  { code: 'manager', label: 'Manager' },
  { code: 'senior', label: 'Senior' },
  { code: 'entry', label: 'Entry' }
];

function departmentLabel(code) {
  const d = CONTACT_DEPARTMENTS.find(function (x) { return x.code === code; });
  return d ? d.label : (code || '');
}

function contactSeniorityLabel(code) {
  const x = CONTACT_SENIORITIES.find(function (y) { return y.code === code; });
  return x ? x.label : (code || '');
}

// === CÓDIGOS DE ROL Y NIVEL DE DECISIÓN (company_contacts · FPEA-2) ===
// El análisis de perfil normaliza el cargo a uno de estos códigos y de ahí,
// cruzado con la banda de tamaño de la empresa, sale el nivel de decisión.
const ROLE_CODES = [
  { code: 'ceo', label: 'CEO' },
  { code: 'president', label: 'President' },
  { code: 'chairman', label: 'Chairman' },
  { code: 'cfo', label: 'CFO' },
  { code: 'cro', label: 'CRO' },
  { code: 'vp_sales', label: 'VP Sales' },
  { code: 'owner_founder', label: 'Owner / Founder' },
  { code: 'coo', label: 'COO' },
  { code: 'vp_operations', label: 'VP Operations' },
  { code: 'director_operations', label: 'Director of Operations' },
  { code: 'managing_director', label: 'Managing Director' },
  { code: 'executive_director', label: 'Executive Director' }
];

// Redacciones que son la expansión literal del código de rol. Un cargo que cae acá
// repite lo que ya dice el rol normalizado; uno que no —"President & CEO",
// "Owner / COO"— muestra qué resolvió el clasificador y vale mostrarlo.
const ROLE_CANONICAL = {
  ceo: ['ceo', 'chief executive officer'],
  president: ['president'],
  chairman: ['chairman', 'chairwoman', 'chairperson', 'board chair'],
  cfo: ['cfo', 'chief financial officer'],
  cro: ['cro', 'chief revenue officer'],
  vp_sales: ['vp sales', 'vp of sales', 'vice president of sales', 'svp sales', 'evp sales'],
  owner_founder: ['owner', 'founder', 'co-founder'],
  coo: ['coo', 'chief operating officer', 'chief operations officer'],
  vp_operations: ['vp operations', 'vp of operations', 'vice president of operations'],
  director_operations: ['director of operations', 'operations director'],
  managing_director: ['managing director', 'managing partner'],
  executive_director: ['executive director']
};

// Normaliza un cargo escrito a mano al código de rol, con las mismas reglas que el
// análisis de perfil: coincide por significado, un cargo que combina varios toma el
// más alto de la lista, y lo que no está en el catálogo no califica.
const ROLE_PATTERNS = [
  { code: 'ceo', re: /chief executive|\bceo\b/i },
  { code: 'president', re: /\bpresident\b/i, not: /vice|assistant|deputy|associate/i },
  { code: 'chairman', re: /chair(man|woman|person)?\b|board chair/i, not: /vice/i },
  { code: 'cfo', re: /chief financial|\bcfo\b/i },
  { code: 'cro', re: /chief revenue|\bcro\b/i },
  { code: 'vp_sales', re: /(vice president|\bvp\b|\bsvp\b|\bevp\b)[^,]*\bsales\b/i },
  { code: 'owner_founder', re: /\bowner\b|\bco-?founder\b|\bfounder\b/i },
  { code: 'coo', re: /chief operat(ing|ions)|\bcoo\b/i },
  { code: 'vp_operations', re: /(vice president|\bvp\b)[^,]*\boperations\b/i },
  { code: 'director_operations', re: /director of operations|operations director/i },
  { code: 'managing_director', re: /managing (director|partner)/i },
  { code: 'executive_director', re: /executive director/i }
];

// Cargos que nunca califican, aunque contengan una palabra del catálogo.
const ROLE_DISQUALIFIERS = /assistant|chief of staff|advisor|adviser|consultant|secretar|former|retired|interim/i;

function normalizeRoleCode(title) {
  const t = String(title || '').trim();
  if (!t || ROLE_DISQUALIFIERS.test(t)) return null;
  const hit = ROLE_PATTERNS.find(function (r) { return r.re.test(t) && !(r.not && r.not.test(t)); });
  return hit ? hit.code : null;
}

function rawPositionAddsInfo(contact) {
  const raw = String((contact && contact.position) || '').trim().toLowerCase();
  if (!raw) return false;
  return (ROLE_CANONICAL[contact.roleCode] || []).indexOf(raw) === -1;
}

function roleCodeLabel(code) {
  const r = ROLE_CODES.find(function (x) { return x.code === code; });
  return r ? r.label : (code || '');
}

// Banda de tamaño con que la derivación del nivel lee a la empresa.
function companySizeBand(company) {
  const n = company && Number(company.sizeEmployees);
  if (!n || !isFinite(n) || n < 1) return 'unknown';
  if (n >= 20 && n <= 300) return 'high';
  if (n > 1000) return 'low';
  return 'medium';
}

// Tabla de derivación de FPEA-2. `null` es "no califica": esa persona no se guarda.
const DECISION_LEVEL_TABLE = {
  ceo:                 { high: 1, medium: 1, unknown: 1, low: 1 },
  president:           { high: 1, medium: 1, unknown: 1, low: 1 },
  chairman:            { high: 1, medium: 1, unknown: 1, low: 1 },
  cfo:                 { high: 1, medium: 1, unknown: 1, low: 1 },
  cro:                 { high: 1, medium: 1, unknown: 1, low: 1 },
  vp_sales:            { high: 1, medium: 1, unknown: 1, low: 1 },
  owner_founder:       { high: 1, medium: 2, unknown: 2, low: 2 },
  coo:                 { high: 1, medium: 2, unknown: 2, low: 2 },
  vp_operations:       { high: 1, medium: 2, unknown: 2, low: null },
  director_operations: { high: 1, medium: 2, unknown: 2, low: null },
  managing_director:   { high: 2, medium: 2, unknown: 2, low: 2 },
  executive_director:  { high: 2, medium: 2, unknown: 2, low: 2 }
};

function decisionLevelFor(roleCode, company) {
  const row = DECISION_LEVEL_TABLE[roleCode];
  if (!row) return null;
  const level = row[companySizeBand(company)];
  return level === undefined ? null : level;
}

// === VERIFICACIÓN DEL EMAIL (company_contacts.email_verification · FPEA-2) ===
// `short` es la marca que se muestra al lado de la dirección. Es nula en `valid`
// porque ese es el caso esperado y anunciarlo solo agrega ruido: la ficha se calla
// cuando todo está bien y habla cuando hay un pero.
const EMAIL_VERIFICATION = {
  valid: {
    label: 'Verified email', tone: 'success', short: null,
    note: 'Verified address.'
  },
  accept_all: {
    label: 'Catch-all domain', tone: 'warning', short: 'Catch-all',
    note: 'The domain accepts every address.'
  },
  risky: {
    label: 'Risky email', tone: 'error', short: 'Risky',
    note: 'Not used for cold email.'
  },
  unknown: {
    label: 'Unverified email', tone: 'neutral', short: 'Unverified',
    note: 'Address not verified.'
  }
};

// === PORTAL Y PIPELINE DE ORIGEN ===
// `vacancies.source` es el portal (indeed | linkedin | website | manual) y
// `vacancies.source_project` el pipeline que la detectó. Los dos se guardan con el
// valor de la base y se muestran con su etiqueta.
const PORTAL_LABELS = { indeed: 'Indeed', linkedin: 'LinkedIn', website: 'Website', manual: 'Manual' };

function portalLabel(value) {
  return PORTAL_LABELS[String(value || '').toLowerCase()] || value || '';
}

// Pipelines que escriben en `public.vacancies`. `prospect_engine` es el barrido por
// posición del ICP que introduce la épica Ajustes Prospect Engine (HUPEA-1.5).
const SOURCE_PROJECT_LABELS = {
  'prospect_engine': 'Prospect Engine',
  'general-us-openings': 'US General Openings',
  'current-client-us-openings': 'Current Client Openings',
  'on_demand_openings': 'On-Demand Openings'
};

function sourceProjectLabel(value) {
  return SOURCE_PROJECT_LABELS[value] || value || '';
}

// === SENIORITY ===
// El análisis devuelve entry | mid | senior | lead | executive | unspecified
// (HUPEA-1.4); las vacantes anteriores quedaron normalizadas al mismo vocabulario.
const SENIORITY_LEVELS = [
  { value: 'entry', label: 'Entry' }, { value: 'mid', label: 'Mid' },
  { value: 'senior', label: 'Senior' }, { value: 'lead', label: 'Lead' },
  { value: 'executive', label: 'Executive' }, { value: 'unspecified', label: 'Unspecified' }
];

function seniorityLabel(value) {
  const hit = SENIORITY_LEVELS.find(function (x) { return x.value === String(value || '').toLowerCase(); });
  return hit ? hit.label : (value || '');
}

// === MODALIDAD ===
// El análisis persiste `work_modality` en minúsculas; los registros del barrido
// anterior lo guardaron con la redacción del portal. Se muestran igual.
// `unknown` es un valor del análisis, no un dato faltante: el aviso no dice cómo se trabaja.
function modalityLabel(value) {
  const map = { onsite: 'On-site', 'on-site': 'On-site', hybrid: 'Hybrid', remote: 'Remote', unknown: 'Not stated' };
  return map[String(value || '').toLowerCase()] || value || '';
}

// === SEÑALES DEL AVISO (vacancies.ai_signals · HUPEA-1.4) ===
// Vocabulario cerrado que el análisis etiqueta sobre la descripción. Es lo que el
// correo usa como gancho (FPEA-3) y lo que distingue dos avisos del mismo puesto.
const VACANCY_SIGNALS = [
  { code: 'urgent_hire', label: 'Urgent hire', tone: 'hot' },
  { code: 'multiple_openings', label: 'Multiple openings', tone: 'hot' },
  { code: 'shift_work', label: 'Shift work' },
  { code: 'client_facing', label: 'Client facing' },
  { code: 'back_office', label: 'Back office' },
  { code: 'supports_licensed_role', label: 'Supports a licensed role' },
  { code: 'competitive_pay', label: 'Competitive pay' },
  { code: 'company_growing', label: 'Company growing', tone: 'hot' },
  { code: 'us_work_authorization', label: 'US work authorization', tone: 'caution' },
  { code: 'no_visa_sponsorship', label: 'No visa sponsorship', tone: 'caution' },
  { code: 'state_restricted', label: 'State restricted', tone: 'caution' }
];

function vacancySignalLabel(code) {
  const s = VACANCY_SIGNALS.find(function (x) { return x.code === code; });
  return s ? s.label : code;
}

function vacancySignalTone(code) {
  const s = VACANCY_SIGNALS.find(function (x) { return x.code === code; });
  return (s && s.tone) || 'plain';
}

// Salario anual en USD, como lo persiste el análisis. Sin dato no se inventa nada.
function salaryLabel(vacancy) {
  const min = vacancy && vacancy.salaryMinUsd;
  const max = vacancy && vacancy.salaryMaxUsd;
  if (!min && !max) return '';
  function k(n) { return '$' + (Math.round(n / 100) / 10).toFixed(1).replace(/\.0$/, '') + 'K'; }
  if (min && max) return k(min) + '–' + k(max) + '/yr';
  return k(min || max) + '/yr';
}

/* ---- Calificación de las empresas (FPEA-1) ------------------------------- */
// Cada empresa investigada queda con su puntaje, sus señales y su resumen de lead.
// Harbor Point nunca pasó por investigación: sin `qualified_at` no tiene puntaje.
(function seedQualification() {
  const q = {
    'comp-001': { stateCode: 'FL', icpScore: 68, leadSignals: ['repeated_posting', 'multiple_openings', 'ai_adoption'], leadSummary: 'Mid-size Florida software firm running its own support desk. Posts the same back-office and helpdesk roles every quarter and has started automating tier-1 tickets, leaving exception handling to people. Already a client; expanding coverage into finance operations.' },
    'comp-002': { stateCode: 'NY', icpScore: 54, leadSignals: ['multiple_openings', 'spanish_speaking_market', 'new_location'], leadSummary: 'Clinic network opening sites across the boroughs, hiring billing and prior-authorization staff in volume. Large patient base requires Spanish. Over 1,000 employees, so an internal recruiting function already exists.' },
    'comp-003': { stateCode: 'IL', icpScore: 76, leadSignals: ['repeated_posting', 'growth', 'founder_led'], leadSummary: 'Founder-run advisory firm scaling its back office. Has reposted accounting and legal-support roles three times this quarter without filling them, and is adding a second office.' },
    'comp-004': { stateCode: 'TX', icpScore: 84, leadSignals: ['size_fit', 'recent_funding', 'urgent_hiring', 'founder_led'], leadSummary: 'Series A analytics startup, 85 people, no internal recruiting. Hiring sales development and recruiting coordination at once after a funding round, with postings marked immediate start.' },
    'comp-005': { stateCode: 'TX', icpScore: 41, leadSignals: ['repeated_posting'], leadSummary: 'Regional carrier with steady dispatch and billing demand. Most roles are tied to the terminal and cannot be covered remotely, which caps the opportunity to the billing side.' },
    'comp-006': { stateCode: 'WA', icpScore: 47, leadSignals: ['multiple_openings', 'ai_adoption'], leadSummary: 'Established manufacturing client with shared-services demand. Over 2,000 employees and a staffed HR function, so the fit rests on specific back-office overflow rather than volume hiring.' },
    'comp-007': { stateCode: 'MA', icpScore: 58, leadSignals: ['size_fit', 'spanish_speaking_market'], leadSummary: 'Charter network of 14 schools with seasonal admissions peaks and a largely Spanish-speaking family base. Right size, but hiring is concentrated in a few months of the year.' },
    'comp-008': { stateCode: 'CA', icpScore: 29, leadSignals: ['multiple_openings'], leadSummary: 'National retailer with high-volume seasonal customer care hiring. At 5,400 employees it runs its own recruiting and BPO contracts, which makes displacement unlikely.' },
    'comp-009': { stateCode: 'CA', icpScore: 71, leadSignals: ['size_fit', 'growth', 'ai_adoption'], leadSummary: 'B2B SaaS extending support coverage to US business hours as its account base grows. 210 employees, no offshore presence yet, and already routing tier-1 through automation.' },
    'comp-010': { stateCode: 'PA', icpScore: 33, leadSignals: [], leadSummary: 'Pharmaceutical lab whose open roles are lab- and site-bound. The cycle closed without moving forward; revisit next budget season.' },
    'comp-011': { stateCode: 'FL', icpScore: null, leadSignals: null, leadSummary: null }
  };
  MOCK_COMPANIES.forEach(function (c) {
    const row = q[c.id] || {};
    c.stateCode = row.stateCode || null;
    c.icpScore = row.icpScore !== undefined ? row.icpScore : null;
    c.leadSignals = row.leadSignals || null;
    c.leadSummary = row.leadSummary || null;
    c.isExcluded = false;
    c.exclusionReason = null;
    // La investigación y la calificación ocurren en la misma cadena, al día siguiente
    // de que el barrido creó la empresa: fecharlas antes de `createdAt` sería imposible.
    if (c.icpScore === null) {
      c.researchedAt = null; c.qualifiedAt = null; c.contactsSearchedAt = null;
    } else {
      const day = function (n) { return new Date(new Date(c.createdAt).getTime() + n * 86400000).toISOString().slice(0, 10); };
      c.researchedAt = day(1);
      c.qualifiedAt = day(1);
      // El barrido de contactos corre sobre las empresas calificadas por encima del umbral.
      c.contactsSearchedAt = c.icpScore >= 50 ? day(2) : null;
    }
  });
})();

// Una agencia de staffing compite con Solvo: la calificación la descalifica y queda
// excluida. Es el caso que el listado tiene que mostrar sin ambigüedad.
MOCK_COMPANIES.push({
  id: 'comp-012', name: 'Bridgeway Staffing Partners', industry: 'Staffing & Recruiting', industryCode: 'staffing_recruiting',
  location: 'Atlanta, GA', stateCode: 'GA', website: 'https://bridgewaystaffing.com', linkedinId: 'bridgeway-staffing-partners', indeedId: null,
  sizeEmployees: 180, lastContactedAt: null,
  salesPitch: null, pipelineStage: 'lead', type: 'prospect', remoteViable: true,
  icpScore: 0, leadSignals: ['staffing_agency'], isExcluded: true, exclusionReason: 'staffing_agency',
  leadSummary: 'Regional staffing agency placing administrative and light industrial workers. Competes directly with Solvo; disqualified.',
  contactsSearchedAt: null, comercialId: null, sdrId: null, coordinatorId: null, contactsCount: 0,
  createdAt: new Date(Date.now() - 26 * 86400000).toISOString().slice(0, 10),
  researchedAt: new Date(Date.now() - 25 * 86400000).toISOString().slice(0, 10),
  qualifiedAt: new Date(Date.now() - 25 * 86400000).toISOString().slice(0, 10),
  lastScrapedAt: null,
  linkedinUrl: 'https://www.linkedin.com/company/bridgeway-staffing-partners', indeedUrl: null
});

/* ---- Análisis de perfil de los contactos (FPEA-2) ------------------------ */
// El cargo crudo se normaliza a `role_code` y el nivel sale de la tabla de derivación:
// nunca se escribe a mano, se calcula con la banda de tamaño de la empresa.
MOCK_CONTACTS.push(
  { id: 'ct-009', companyId: 'comp-003', fullName: 'Miguel Santos', position: 'Director of Operations', department: 'operations', seniorityLevel: 'director', email: 'm.santos@finserve.com', phone: null, directPhone: '+1 312-555-0310', linkedinUrl: 'https://linkedin.com/in/miguelsantos' },
  { id: 'ct-022', companyId: 'comp-009', fullName: 'Daniel Okafor', position: 'Chief Operating Officer', department: 'operations', seniorityLevel: 'c_suite', email: 'd.okafor@cloudbridge.io', phone: '+1 415-555-0902', linkedinUrl: 'https://linkedin.com/in/danielokafor' }
);

(function seedContactAnalysis() {
  const a = {
    'ct-001': { roleCode: 'ceo', emailVerification: 'valid', interestSignal: 'Posts about scaling the support org into a 24/7 model.' },
    'ct-002': { roleCode: 'vp_sales', emailVerification: 'valid', interestSignal: null },
    'ct-005': { roleCode: 'ceo', emailVerification: 'accept_all', interestSignal: 'Announced two new clinic locations opening this year.' },
    'ct-008': { roleCode: 'cfo', emailVerification: 'valid', interestSignal: null },
    'ct-010': { roleCode: 'ceo', emailVerification: 'valid', interestSignal: 'Founder hiring across sales and recruiting after the raise.' },
    'ct-011': { roleCode: 'coo', emailVerification: 'unknown', interestSignal: null },
    'ct-013': { roleCode: 'ceo', emailVerification: 'valid', interestSignal: null },
    'ct-014': { roleCode: 'vp_sales', emailVerification: 'risky', interestSignal: null },
    'ct-021': { roleCode: 'ceo', emailVerification: 'valid', interestSignal: 'Talks about extending support coverage to US business hours.' },
    'ct-022': { roleCode: 'coo', emailVerification: 'valid', interestSignal: null },
    'ct-023': { roleCode: 'chairman', emailVerification: 'unknown', interestSignal: null }
  };
  MOCK_CONTACTS.forEach(function (ct) {
    const row = a[ct.id];
    const company = MOCK_COMPANIES.find(function (c) { return c.id === ct.companyId; });
    // Sin fila en el mapa el contacto no pasó por el análisis de perfil: los cuatro campos
    // quedan vacíos, que es como están en la base los contactos anteriores a FPEA-2.
    if (!row) {
      ct.roleCode = null; ct.decisionLevel = null; ct.interestSignal = null;
      ct.emailVerification = null; ct.analyzedAt = null;
      return;
    }
    ct.roleCode = row.roleCode || null;
    ct.decisionLevel = decisionLevelFor(ct.roleCode, company);
    ct.interestSignal = row.interestSignal || null;
    ct.emailVerification = row.emailVerification || 'unknown';
    ct.analyzedAt = company ? company.contactsSearchedAt : null;
    // El teléfono se revela solo para nivel 1: a nivel 2 no se pide y por eso no existe.
    if (ct.decisionLevel !== 1) ct.phone = null;
  });
})();

// Contactos guardados que no pasaron por el análisis de perfil: no son decisores, pero siguen
// siendo el único canal de varias empresas. El detalle los muestra aparte.
function getUnanalyzedContacts(companyId) {
  return getContactsForCompany(companyId).filter(function (c) { return !c.roleCode || !c.decisionLevel; });
}

// Decisores de una empresa, agrupados por código de rol: dos personas con el mismo
// rol cuentan como un badge y el título los nombra a los dos. Nivel 1 primero.
function getDecisionMakers(companyId) {
  const out = [];
  getContactsForCompany(companyId).forEach(function (c) {
    if (!c.roleCode || !c.decisionLevel) return;
    const existing = out.find(function (x) { return x.roleCode === c.roleCode; });
    if (existing) existing.people.push(c);
    else out.push({ roleCode: c.roleCode, label: roleCodeLabel(c.roleCode), level: c.decisionLevel, people: [c] });
  });
  return out.sort(function (a, b) { return a.level - b.level; });
}

// Teléfono directo o móvil de algún decisor de la empresa (filtro "Has direct/mobile phone").
// Cuenta el móvil (`phone`) y la línea directa (`directPhone`); el teléfono corporativo de la
// empresa no cuenta.
function hasDirectOrMobilePhone(companyId) {
  return getDecisionMakers(companyId).some(function (d) {
    return d.people.some(function (p) { return !!(p.phone || p.directPhone); });
  });
}

/* ---- Vacantes detectadas y calificadas (FPEA-1) -------------------------- */
// El listado convive con dos generaciones. Las que trajo el barrido por geografía
// no tienen posición del catálogo ni término de búsqueda, y se muestran sin ellos.
// Las que trae el barrido por posición llevan las dos cosas, más el veredicto de
// viabilidad remota con su confianza y su razón, el salario anual en USD y los
// idiomas que el aviso pide.
// Nota de nombres: en la base `vacancies.source` es el portal; el prototipo conserva
// `source` para el pipeline que la detectó y `sourcePortal` para el portal, porque es
// lo que leen el detalle de vacante y el de empresa.
(function seedLegacyClassification() {
  const legacy = {
    'vac-001': { conf: 0.91, reason: 'Fully remote posting; the work is software delivery that does not require presence.', langs: ['English'] },
    'vac-002': { conf: 0.78, reason: 'Hybrid schedule stated, but the infrastructure work itself is remote-capable.', langs: ['English'] },
    'vac-003': { conf: 0.86, reason: 'Remote posting; discovery and roadmap work done over calls and documents.', langs: ['English'] },
    'vac-004': { conf: 0.74, reason: 'Hybrid, with modelling work that can be done off-site.', langs: ['English'] },
    'vac-006': { conf: 0.93, reason: 'Remote posting; frontend development requires no presence.', langs: ['English'] },
    'vac-007': { conf: 0.31, reason: 'Requires presence at the distribution centre for daily floor coordination.', langs: ['English'] },
    'vac-008': { conf: 0.88, reason: 'Hybrid; test automation runs against systems reachable remotely.', langs: ['English'] },
    'vac-009': { conf: 0.84, reason: 'Remote posting; research sessions run over video.', langs: ['English'] },
    'vac-010': { conf: 0.72, reason: 'Hybrid; campaign work is executed in software.', langs: ['English'] },
    'vac-od-001': { conf: 0.95, reason: 'Remote posting; inbound and outbound support handled by phone and CRM.', langs: ['English', 'Spanish'] },
    'vac-od-002': { conf: 0.9, reason: 'Remote posting; B2B collections run over phone, email and the ERP.', langs: ['English', 'Spanish'] },
    'vac-od-003': { conf: 0.4, reason: 'Already posted as remote, so there is no on-site work to convert.', langs: ['English'] }
  };
  // `salary` venía como texto con miles; el análisis persiste el anual en USD.
  function parseK(text) {
    if (!text) return [null, null];
    const nums = String(text).match(/\d+/g);
    if (!nums) return [null, null];
    const v = nums.map(function (n) { return Number(n) * 1000; });
    return [v[0] || null, v[1] || v[0] || null];
  }
  MOCK_VACANCIES.forEach(function (v) {
    const row = legacy[v.id];
    // Una vacante muy vieja puede no tener veredicto: el clasificador es posterior.
    if (!row) return;
    const s = parseK(v.salary);
    v.salaryMinUsd = s[0];
    v.salaryMaxUsd = s[1];
    v.languages = row.langs;
    v.aiConfidence = row.conf;
    v.aiReasons = [row.reason];
    v.positionId = row.pos || null;
    v.searchText = row.term || null;
  });
})();

// Lo que trae el barrido por posición: cada una asociada a su posición del catálogo
// y al término que la encontró.
MOCK_VACANCIES.push(
  { id: 'vac-011', title: 'Accounts Payable Specialist', companyId: 'comp-001', positionId: 'pos-01', searchText: 'accounts payable specialist', status: 'detected', source: 'prospect_engine', sourcePortal: 'indeed', stateCode: 'FL', location: 'Miami, FL', workModality: 'onsite', jobUrl: 'https://www.indeed.com/viewjob?jk=aa17c3b90e2d5f41', remoteViable: true, aiConfidence: 0.92, aiReasons: ['Invoice processing and reconciliation run entirely in NetSuite; nothing requires presence.'], salaryMinUsd: 47840, salaryMaxUsd: 56160, languages: ['English'], seniorityLevel: 'mid', department: 'Finance', skills: 'NetSuite, Reconciliation, Excel', description: 'Process high-volume vendor invoices and run month-end reconciliation across a 12-entity structure.', comercialId: 'uuid-staff-001', comercialType: 'inherited', sdrId: 'uuid-staff-006', sdrType: 'inherited' },
  { id: 'vac-012', title: 'Help Desk Technician', companyId: 'comp-001', positionId: 'pos-11', searchText: 'help desk technician', status: 'detected', source: 'prospect_engine', sourcePortal: 'linkedin', stateCode: 'FL', location: 'Miami, FL', workModality: 'hybrid', jobUrl: 'https://www.linkedin.com/jobs/view/3907331200', remoteViable: true, aiConfidence: 0.87, aiReasons: ['Tier-1 ticket handling over Zendesk and remote sessions; on-site days are for asset handover only.'], salaryMinUsd: 45760, salaryMaxUsd: 54080, languages: ['English', 'Spanish'], seniorityLevel: 'entry', department: 'IT', skills: 'Zendesk, Active Directory, Remote support', description: 'First-line support for 700 internal users across US business hours, with escalation to platform teams.', comercialId: 'uuid-staff-001', comercialType: 'inherited', sdrId: 'uuid-staff-006', sdrType: 'inherited' },
  { id: 'vac-013', title: 'Medical Biller', companyId: 'comp-002', positionId: 'pos-17', searchText: 'medical biller', status: 'contacted', source: 'prospect_engine', sourcePortal: 'indeed', stateCode: 'NY', location: 'New York, NY', workModality: 'onsite', jobUrl: 'https://www.indeed.com/viewjob?jk=c4e81b2079f3ad65', remoteViable: true, aiConfidence: 0.94, aiReasons: ['Claims submission and denial follow-up are performed in Epic; no patient contact is required.'], salaryMinUsd: 45760, salaryMaxUsd: 52000, languages: ['English', 'Spanish'], seniorityLevel: 'entry', department: 'Operations', skills: 'ICD-10, CPT coding, Epic', description: 'Submit claims and work the denial queue for a 40-clinic network.', comercialId: 'uuid-staff-001', comercialType: 'inherited', sdrId: 'uuid-staff-007', sdrType: 'inherited' },
  { id: 'vac-014', title: 'Prior Authorization Specialist', companyId: 'comp-002', positionId: 'pos-17', searchText: 'prior authorization specialist', status: 'detected', source: 'prospect_engine', sourcePortal: 'linkedin', stateCode: 'NY', location: 'Brooklyn, NY', workModality: 'onsite', jobUrl: 'https://www.linkedin.com/jobs/view/3908124093', remoteViable: true, aiConfidence: 0.89, aiReasons: ['Authorization requests are submitted through payer portals and followed up by phone.'], salaryMinUsd: 49920, salaryMaxUsd: 58240, languages: ['English', 'Spanish'], seniorityLevel: 'mid', department: 'Operations', skills: 'Payer portals, Benefits verification, Epic', description: 'Obtain and track payer authorizations ahead of scheduled procedures.', comercialId: 'uuid-staff-001', comercialType: 'inherited', sdrId: 'uuid-staff-007', sdrType: 'inherited' },
  { id: 'vac-015', title: 'Staff Accountant', companyId: 'comp-003', positionId: 'pos-01', searchText: 'staff accountant', status: 'detected', source: 'prospect_engine', sourcePortal: 'linkedin', stateCode: 'IL', location: 'Chicago, IL', workModality: 'hybrid', jobUrl: 'https://www.linkedin.com/jobs/view/3908773311', remoteViable: true, aiConfidence: 0.9, aiReasons: ['Close, reconciliations and audit support are performed in the accounting system.'], salaryMinUsd: 62400, salaryMaxUsd: 74880, languages: ['English'], seniorityLevel: 'mid', department: 'Finance', skills: 'GAAP, QuickBooks, Close process', description: 'Own the monthly close for two advisory entities and support the annual audit.', comercialId: 'uuid-staff-002', comercialType: 'inherited', sdrId: 'uuid-staff-006', sdrType: 'inherited' },
  { id: 'vac-016', title: 'Legal Intake Specialist', companyId: 'comp-003', positionId: 'pos-14', searchText: 'legal intake specialist', status: 'detected', source: 'prospect_engine', sourcePortal: 'indeed', stateCode: 'IL', location: 'Chicago, IL', workModality: 'onsite', jobUrl: 'https://www.indeed.com/viewjob?jk=d2f70a1c6b98e304', remoteViable: true, aiConfidence: 0.93, aiReasons: ['Intake calls and case qualification are handled by phone and in the case management system.'], salaryMinUsd: 43680, salaryMaxUsd: 52000, languages: ['English', 'Spanish'], seniorityLevel: 'entry', department: 'Legal', skills: 'Client intake, Clio, Bilingual', description: 'Take first calls from prospective clients, qualify the matter and open the file.', comercialId: 'uuid-staff-002', comercialType: 'inherited', sdrId: null, sdrType: null },
  { id: 'vac-017', title: 'Paralegal', companyId: 'comp-003', positionId: 'pos-14', searchText: 'paralegal', status: 'detected', source: 'prospect_engine', sourcePortal: 'linkedin', stateCode: 'IL', location: 'Chicago, IL', workModality: 'remote', jobUrl: 'https://www.linkedin.com/jobs/view/3911880254', remoteViable: true, aiConfidence: 0.85, aiReasons: ['Contract review and discovery support are document work; no bar licence is required.'], salaryMinUsd: 56160, salaryMaxUsd: 68640, languages: ['English'], seniorityLevel: 'mid', department: 'Legal', skills: 'Contract review, Discovery, Clio', description: 'Contract review and discovery support for the in-house legal team.', comercialId: 'uuid-staff-002', comercialType: 'inherited', sdrId: 'uuid-staff-006', sdrType: 'inherited' },
  { id: 'vac-018', title: 'Sales Development Representative', companyId: 'comp-004', positionId: 'pos-12', searchText: 'sales development representative', status: 'detected', source: 'prospect_engine', sourcePortal: 'linkedin', stateCode: 'TX', location: 'Austin, TX', workModality: 'hybrid', jobUrl: 'https://www.linkedin.com/jobs/view/3909441277', remoteViable: true, aiConfidence: 0.91, aiReasons: ['Outbound prospecting runs on phone, email and HubSpot; inside sales, not field sales.'], salaryMinUsd: 45760, salaryMaxUsd: 58240, languages: ['English'], seniorityLevel: 'entry', department: 'Sales', skills: 'Outbound, HubSpot, English C1', description: 'Outbound prospecting into mid-market data teams; base plus commission.', comercialId: null, comercialType: null, sdrId: 'uuid-staff-006', sdrType: 'inherited' },
  { id: 'vac-019', title: 'Recruiting Coordinator', companyId: 'comp-004', positionId: 'pos-09', searchText: 'recruiting coordinator', status: 'contacted', source: 'prospect_engine', sourcePortal: 'indeed', stateCode: 'TX', location: 'Austin, TX', workModality: 'onsite', jobUrl: 'https://www.indeed.com/viewjob?jk=1b8407fd39c2ea60', remoteViable: true, aiConfidence: 0.88, aiReasons: ['Scheduling, candidate communication and ATS upkeep are all software and calls.'], salaryMinUsd: 47840, salaryMaxUsd: 56160, languages: ['English'], seniorityLevel: 'entry', department: 'HR', skills: 'Greenhouse, Scheduling, Candidate comms', description: 'Coordinate interview loops and keep the ATS current for a team hiring fast.', comercialId: null, comercialType: null, sdrId: 'uuid-staff-006', sdrType: 'inherited' },
  { id: 'vac-020', title: 'Logistics Coordinator', companyId: 'comp-005', positionId: 'pos-15', searchText: 'logistics coordinator', status: 'detected', source: 'prospect_engine', sourcePortal: 'indeed', stateCode: 'TX', location: 'Dallas, TX', workModality: 'onsite', jobUrl: 'https://www.indeed.com/viewjob?jk=6e3b9014f7ac2d58', remoteViable: true, aiConfidence: 0.81, aiReasons: ['Load planning and carrier communication are done in the TMS and by phone.'], salaryMinUsd: 47840, salaryMaxUsd: 58240, languages: ['English', 'Spanish'], seniorityLevel: 'mid', department: 'Operations', skills: 'TMS, Route planning, Carrier comms', description: 'Plan and track regional freight movements and keep carriers updated.', comercialId: 'uuid-staff-003', comercialType: 'inherited', sdrId: null, sdrType: null },
  { id: 'vac-021', title: 'Freight Billing Specialist', companyId: 'comp-005', positionId: 'pos-15', searchText: 'freight billing specialist', status: 'detected', source: 'prospect_engine', sourcePortal: 'linkedin', stateCode: 'TX', location: 'Dallas, TX', workModality: 'hybrid', jobUrl: 'https://www.linkedin.com/jobs/view/3909887120', remoteViable: true, aiConfidence: 0.9, aiReasons: ['Carrier invoice audit and rate disputes are handled in SAP and over email.'], salaryMinUsd: 49920, salaryMaxUsd: 60320, languages: ['English'], seniorityLevel: 'mid', department: 'Finance', skills: 'Freight audit, Excel, SAP', description: 'Audit carrier invoices and resolve rate discrepancies before settlement.', comercialId: 'uuid-staff-003', comercialType: 'inherited', sdrId: null, sdrType: null },
  { id: 'vac-022', title: 'Dispatcher', companyId: 'comp-005', positionId: 'pos-15', searchText: 'dispatcher', status: 'detected', source: 'prospect_engine', sourcePortal: 'indeed', stateCode: 'TX', location: 'Dallas, TX', workModality: 'onsite', jobUrl: 'https://www.indeed.com/viewjob?jk=3c9812aef07b4d55', remoteViable: false, aiConfidence: 0.86, aiReasons: ['Posting is for a fleet technician role at the terminal, not a remote dispatch desk.'], salaryMinUsd: 43680, salaryMaxUsd: 49920, languages: ['English'], seniorityLevel: 'entry', department: 'Operations', skills: 'Fleet, Dispatch, DOT', description: 'Terminal-based dispatch and yard coordination on a rotating shift.', comercialId: 'uuid-staff-003', comercialType: 'inherited', sdrId: null, sdrType: null },
  { id: 'vac-023', title: 'Data Entry Clerk', companyId: 'comp-006', positionId: 'pos-06', searchText: 'data entry clerk', status: 'detected', source: 'prospect_engine', sourcePortal: 'linkedin', stateCode: 'WA', location: 'Seattle, WA', workModality: 'onsite', jobUrl: 'https://www.linkedin.com/jobs/view/3910114552', remoteViable: true, aiConfidence: 0.95, aiReasons: ['Record keying and validation happen entirely in the ERP.'], salaryMinUsd: 39520, salaryMaxUsd: 45760, languages: ['English'], seniorityLevel: 'entry', department: 'Operations', skills: 'Data entry, SAP, Excel', description: 'Key and validate production and inventory records into the ERP.', comercialId: 'uuid-staff-002', comercialType: 'inherited', sdrId: 'uuid-staff-007', sdrType: 'inherited' },
  { id: 'vac-024', title: 'Scheduling Coordinator', companyId: 'comp-006', positionId: 'pos-10', searchText: 'scheduling coordinator', status: 'proposal', source: 'prospect_engine', sourcePortal: 'indeed', stateCode: 'WA', location: 'Seattle, WA', workModality: 'hybrid', jobUrl: 'https://www.indeed.com/viewjob?jk=52d0a7f1c9b38e64', remoteViable: true, aiConfidence: 0.92, aiReasons: ['Shift planning and confirmations are done by phone and in the scheduling system.'], salaryMinUsd: 45760, salaryMaxUsd: 54080, languages: ['English'], seniorityLevel: 'mid', department: 'Operations', skills: 'Scheduling, Workforce planning', description: 'Build and maintain the shared-services shift plan for three sites.', comercialId: 'uuid-staff-002', comercialType: 'inherited', sdrId: 'uuid-staff-007', sdrType: 'inherited' },
  { id: 'vac-025', title: 'Bilingual Customer Service Representative', companyId: 'comp-007', positionId: 'pos-04', searchText: 'bilingual customer service representative', status: 'detected', source: 'prospect_engine', sourcePortal: 'indeed', stateCode: 'MA', location: 'Boston, MA', workModality: 'onsite', jobUrl: 'https://www.indeed.com/viewjob?jk=90ce2a417b3f8d12', remoteViable: true, aiConfidence: 0.96, aiReasons: ['Family communication is by phone and email; Spanish is required, presence is not.'], salaryMinUsd: 41600, salaryMaxUsd: 49920, languages: ['English', 'Spanish'], seniorityLevel: 'entry', department: 'Customer Service', skills: 'Bilingual, CRM, Family communication', description: 'Answer enrolment and attendance questions from families in English and Spanish.', comercialId: null, comercialType: null, sdrId: null, sdrType: null },
  { id: 'vac-026', title: 'Intake Specialist', companyId: 'comp-007', positionId: 'pos-04', searchText: 'intake specialist', status: 'detected', source: 'prospect_engine', sourcePortal: 'linkedin', stateCode: 'MA', location: 'Boston, MA', workModality: 'hybrid', jobUrl: 'https://www.linkedin.com/jobs/view/3910556703', remoteViable: true, aiConfidence: 0.88, aiReasons: ['Application review and follow-up calls run through the enrolment CRM.'], salaryMinUsd: 43680, salaryMaxUsd: 52000, languages: ['English', 'Spanish'], seniorityLevel: 'entry', department: 'Operations', skills: 'Enrollment, CRM, Bilingual', description: 'Process admission applications and follow up with families during the spring peak.', comercialId: null, comercialType: null, sdrId: null, sdrType: null },
  { id: 'vac-027', title: 'Ecommerce Customer Support', companyId: 'comp-008', positionId: 'pos-07', searchText: 'ecommerce customer support', status: 'detected', source: 'prospect_engine', sourcePortal: 'indeed', stateCode: 'CA', location: 'Los Angeles, CA', workModality: 'onsite', jobUrl: 'https://www.indeed.com/viewjob?jk=4a72e05c1839bfd7', remoteViable: true, aiConfidence: 0.94, aiReasons: ['Order and returns inquiries are handled across chat, email and voice in Shopify.'], salaryMinUsd: 37440, salaryMaxUsd: 43680, languages: ['English', 'Spanish'], seniorityLevel: 'entry', department: 'Customer Service', skills: 'Omnichannel, Shopify, English C1', description: 'Handle order, shipping and returns inquiries across chat, email and voice.', comercialId: 'uuid-staff-003', comercialType: 'inherited', sdrId: 'uuid-staff-011', sdrType: 'inherited' },
  { id: 'vac-028', title: 'Order Processing Specialist', companyId: 'comp-008', positionId: 'pos-07', searchText: 'order processing specialist', status: 'detected', source: 'prospect_engine', sourcePortal: 'linkedin', stateCode: 'CA', location: 'Los Angeles, CA', workModality: 'onsite', jobUrl: 'https://www.linkedin.com/jobs/view/3910990418', remoteViable: true, aiConfidence: 0.91, aiReasons: ['Order entry and exception handling are performed in the OMS.'], salaryMinUsd: 39520, salaryMaxUsd: 47840, languages: ['English'], seniorityLevel: 'entry', department: 'Operations', skills: 'OMS, Order entry, Excel', description: 'Enter wholesale orders and resolve exceptions before fulfilment.', comercialId: 'uuid-staff-003', comercialType: 'inherited', sdrId: 'uuid-staff-011', sdrType: 'inherited' },
  { id: 'vac-029', title: 'Insurance Customer Service Representative', companyId: 'comp-009', positionId: 'pos-13', searchText: 'insurance customer service representative', status: 'contacted', source: 'prospect_engine', sourcePortal: 'linkedin', stateCode: 'CA', location: 'San Francisco, CA', workModality: 'hybrid', jobUrl: 'https://www.linkedin.com/jobs/view/3911233806', remoteViable: true, aiConfidence: 0.87, aiReasons: ['Policy servicing calls and endorsements are handled in the agency management system.'], salaryMinUsd: 47840, salaryMaxUsd: 58240, languages: ['English', 'Spanish'], seniorityLevel: 'mid', department: 'Customer Service', skills: 'Policy servicing, AMS, Bilingual', description: 'Service commercial policies: endorsements, certificates and renewal follow-up.', comercialId: 'uuid-staff-001', comercialType: 'inherited', sdrId: 'uuid-staff-006', sdrType: 'inherited' },
  { id: 'vac-030', title: 'Bookkeeper', companyId: 'comp-011', positionId: 'pos-01', searchText: 'bookkeeper', status: 'detected', source: 'prospect_engine', sourcePortal: 'linkedin', stateCode: 'FL', location: 'Tampa, FL', workModality: 'unknown', jobUrl: 'https://www.linkedin.com/jobs/view/3911604927', remoteViable: true, aiConfidence: 0.93, aiReasons: ['Day-to-day books, AP/AR and payroll prep are done in QuickBooks Online.'], salaryMinUsd: 41600, salaryMaxUsd: 49920, languages: ['English'], seniorityLevel: 'entry', department: 'Finance', skills: 'QuickBooks, AP/AR, Payroll', description: 'Keep the books for a two-location services business; QuickBooks Online.', comercialId: null, comercialType: null, sdrId: null, sdrType: null },
  { id: 'vac-031', title: 'Policy Processor', companyId: 'comp-012', positionId: 'pos-13', searchText: 'policy processor', status: 'detected', source: 'prospect_engine', sourcePortal: 'indeed', stateCode: 'GA', location: 'Atlanta, GA', workModality: 'onsite', jobUrl: 'https://www.indeed.com/viewjob?jk=77e1c09b4a2d5f38', remoteViable: true, aiConfidence: 0.89, aiReasons: ['Policy issuance and endorsements are system work with no client-facing presence.'], salaryMinUsd: 43680, salaryMaxUsd: 52000, languages: ['English'], seniorityLevel: 'unspecified', department: 'Operations', skills: 'Policy issuance, AMS, Data entry', description: 'Issue and endorse commercial policies for placed staff.', comercialId: null, comercialType: null, sdrId: null, sdrType: null },
  { id: 'vac-032', title: 'Mortgage Loan Processor', companyId: 'comp-003', positionId: 'pos-18', searchText: 'mortgage loan processor', status: 'detected', source: 'prospect_engine', sourcePortal: 'indeed', stateCode: 'IL', location: 'Chicago, IL', workModality: 'onsite', jobUrl: 'https://www.indeed.com/viewjob?jk=6b04f8d1739ca2e5', remoteViable: true, aiConfidence: 0.9, aiReasons: ['Document collection, verification and underwriter coordination run in Encompass.'], salaryMinUsd: 52000, salaryMaxUsd: 64480, languages: ['English'], seniorityLevel: 'mid', department: 'Finance', skills: 'Encompass, Document review, Underwriting support', description: 'Collect and verify borrower documentation and prepare files for underwriting.', comercialId: 'uuid-staff-002', comercialType: 'inherited', sdrId: 'uuid-staff-006', sdrType: 'inherited' }
);

/* ---- Señales del aviso (vacancies.ai_signals · HUPEA-1.4) ---------------- */
// Las etiqueta el análisis leyendo la descripción. Se siembran solo donde el texto del aviso
// las sostiene; una vacante sin señales es lo normal, no un dato faltante.
const VACANCY_SIGNAL_SEED = {
  'vac-011': ['back_office', 'competitive_pay'],
  'vac-012': ['client_facing', 'shift_work'],
  'vac-013': ['back_office', 'multiple_openings'],
  'vac-014': ['back_office', 'multiple_openings', 'company_growing'],
  'vac-015': ['back_office'],
  'vac-016': ['client_facing', 'urgent_hire'],
  'vac-017': ['back_office', 'supports_licensed_role'],
  'vac-018': ['client_facing', 'competitive_pay', 'company_growing'],
  'vac-019': ['urgent_hire', 'company_growing'],
  'vac-020': ['client_facing'],
  'vac-021': ['back_office'],
  'vac-022': ['shift_work', 'state_restricted'],
  'vac-023': ['back_office', 'multiple_openings'],
  'vac-024': ['back_office'],
  'vac-025': ['client_facing', 'multiple_openings'],
  'vac-026': ['client_facing', 'urgent_hire'],
  'vac-027': ['client_facing', 'shift_work', 'multiple_openings'],
  'vac-028': ['back_office'],
  'vac-029': ['client_facing', 'supports_licensed_role'],
  'vac-030': ['back_office', 'us_work_authorization'],
  'vac-031': ['back_office'],
  'vac-032': ['back_office', 'supports_licensed_role'],
  'vac-033': ['back_office', 'multiple_openings'],
  'vac-034': ['back_office', 'multiple_openings'],
  'vac-035': ['back_office', 'supports_licensed_role'],
  'vac-036': ['back_office'],
  'vac-037': ['back_office', 'company_growing'],
  'vac-038': ['client_facing', 'multiple_openings'],
  'vac-039': ['client_facing', 'no_visa_sponsorship']
};

// Se llama después de cada tanda de vacantes: el bloque de Companies agrega más abajo las que
// sostienen las señales de empresa, y también tienen que quedar etiquetadas.
function applyVacancySignals() {
  MOCK_VACANCIES.forEach(function (v) {
    if (v.aiSignals === undefined) v.aiSignals = VACANCY_SIGNAL_SEED[v.id] || [];
  });
}
applyVacancySignals();

/* ---- Cierre de la siembra ------------------------------------------------ */
// Las funciones de siembra del listado anterior corrieron antes de que Release 3
// agregara empresa, contactos y vacantes. Esto completa lo que les faltó y suma
// la hora de detección, que la card necesita para leer la antigüedad en horas
// mientras la vacante es del día.
(function seedRelease3State() {
  function hoursAgo(h) { return new Date(Date.now() - h * 3600000); }
  function daysAgoStr(n) { return new Date(Date.now() - n * 86400000).toISOString().slice(0, 10); }

  // Detectadas hoy: la antigüedad se lee en horas.
  const fresh = {
    'vac-011': 3, 'vac-018': 5, 'vac-025': 8, 'vac-012': 11, 'vac-030': 14,
    'vac-023': 16, 'vac-015': 19, 'vac-029': 22
  };
  // El resto de las que agregó Release 3, en días atrás [detección, publicación].
  const offsets = {
    'vac-013': [1, 2], 'vac-014': [1, 3], 'vac-016': [2, 3], 'vac-017': [2, 4],
    'vac-019': [3, 4], 'vac-020': [3, 6], 'vac-021': [4, 5], 'vac-022': [5, 7],
    'vac-024': [6, 8], 'vac-026': [7, 9], 'vac-027': [9, 11], 'vac-028': [11, 13],
    'vac-031': [13, 15], 'vac-032': [16, 19]
  };

  MOCK_VACANCIES.forEach(function (v) {
    if (fresh[v.id] !== undefined) {
      const d = hoursAgo(fresh[v.id]);
      v.detectedAtTs = d.toISOString();
      v.detectedAt = d.toISOString().slice(0, 10);
      v.publishedDate = daysAgoStr(1);
    } else if (offsets[v.id]) {
      v.detectedAt = daysAgoStr(offsets[v.id][0]);
      v.publishedDate = daysAgoStr(offsets[v.id][1]);
      v.detectedAtTs = v.detectedAt + 'T14:20:00.000Z';
    } else {
      v.detectedAtTs = v.detectedAt + 'T09:00:00.000Z';
    }
    // Lo que no pasó por el análisis nuevo queda sin veredicto, no en cero.
    if (v.aiConfidence === undefined) v.aiConfidence = null;
    if (v.aiReasons === undefined) v.aiReasons = null;
    if (v.positionId === undefined) v.positionId = null;
    if (v.searchText === undefined) v.searchText = null;
    if (v.languages === undefined) v.languages = null;
    if (v.salaryMinUsd === undefined) { v.salaryMinUsd = null; v.salaryMaxUsd = null; }
    if (v.aiSignals === undefined) v.aiSignals = [];
    // staff_vacancy_assignment.assigned_at — la fecha que muestra la sección de asignación.
    if (!v.assignmentUpdatedAt && (v.comercialId || v.sdrId)) v.assignmentUpdatedAt = formatStamp(v.detectedAtTs || v.detectedAt);
    // Sin marca de exportación: el registro no salió en ningún archivo todavía.
    if (v.lastExportedBy === undefined) { v.lastExportedBy = null; v.lastExportedAt = null; v.exportCount = 0; }
  });

  MOCK_COMPANIES.forEach(function (c) {
    if (c.lastExportedBy === undefined) { c.lastExportedBy = null; c.lastExportedAt = null; c.exportCount = 0; }
    // staff_company_assignment.assigned_at
    if (!c.assignmentUpdatedAt && (c.comercialId || c.sdrId)) c.assignmentUpdatedAt = formatStamp(c.createdAt + ' 10:00');
  });

  MOCK_CONTACTS.forEach(function (ct) {
    const company = MOCK_COMPANIES.find(function (c) { return c.id === ct.companyId; });
    if (!ct.createdAt) ct.createdAt = company ? company.createdAt : daysAgoStr(60);
    if (ct.lastExportedBy === undefined) {
      ct.lastExportedBy = company ? company.lastExportedBy : null;
      ct.lastExportedAt = company ? company.lastExportedAt : null;
      ct.exportCount = company ? company.exportCount : 0;
    }
  });

  // El conteo de contactos se deriva de los contactos guardados, no se escribe a mano.
  MOCK_COMPANIES.forEach(function (c) { c.contactsCount = getContactsForCompany(c.id).length; });
})();

// Antigüedad de la detección: horas mientras es del día, días la primera semana,
// semanas hasta la quinta y meses después. Es la lectura que la card pone junto al título.
// `agoPhrase` es la misma lectura en frase, para los detalles: "Detected just now" en vez
// del "Detected now ago" que salía de concatenar la forma corta.
function agoPhrase(prefix, value) {
  const label = agoLabel(value);
  if (!label) return '';
  return label === 'now' ? prefix + ' just now' : prefix + ' ' + label + ' ago';
}

function detectedAge(vacancy) {
  const ts = vacancy && (vacancy.detectedAtTs || vacancy.detectedAt);
  if (!ts) return '';
  const diffH = Math.max(0, Math.floor((Date.now() - parseStamp(ts).getTime()) / 3600000));
  if (diffH < 1) return 'now';
  if (diffH < 24) return diffH + 'h';
  const diffD = Math.floor(diffH / 24);
  if (diffD < 7) return diffD + 'd';
  const diffW = Math.floor(diffD / 7);
  if (diffW < 5) return diffW + 'w';
  return Math.floor(diffD / 30) + 'mo';
}

/* ============================================================================
   RELEASE 3 — Companies
   Lo que el listado de empresas necesita y no existía como pieza compartida.
   ============================================================================ */

// === ETAPAS DEL EMBUDO ===
const PIPELINE_STAGES = [
  { code: 'lead', label: 'Lead' },
  { code: 'prospecting', label: 'Prospecting' },
  { code: 'engaged', label: 'Engaged' },
  { code: 'initial appointment held', label: 'Initial appointment held' },
  { code: 'onboarding started', label: 'Onboarding started' },
  { code: 'client', label: 'Client' },
  { code: 'lost', label: 'Lost' }
];

function pipelineLabel(stage) {
  const s = PIPELINE_STAGES.find(function (x) { return x.code === stage; });
  return s ? s.label : (stage || '');
}

// Tono del badge de etapa (clase .pr-stage-<tono>), el mismo en listado, ficha y aviso:
// lead en neutro; prospecting en azul suave y engaged / primera reunión en azul más
// firme (la conversación avanza); onboarding y cliente en verde; perdida en rojo.
const PIPELINE_STAGE_TONE = {
  lead: 'neutral', prospecting: 'prospecting',
  engaged: 'engaged', 'initial appointment held': 'engaged',
  'onboarding started': 'success', client: 'success',
  lost: 'error'
};

function pipelineTone(stage) {
  return PIPELINE_STAGE_TONE[stage] || 'neutral';
}

// Etiquetas de company.relationship_type. Los códigos son los de la base: client | prospect | inactive.
const RELATIONSHIP_LABELS = { client: 'Client', prospect: 'Prospect', inactive: 'Inactive' };

// === POSICIONES DE UNA EMPRESA ===
// El listado cuenta lo detectado y, aparte, lo que el análisis dio por viable en remoto:
// son dos números distintos y el segundo es el accionable.
function companyVacancies(companyId) {
  return MOCK_VACANCIES.filter(function (v) { return v.companyId === companyId; });
}

function companyOpenPositions(companyId) {
  const all = companyVacancies(companyId);
  return { total: all.length, viable: all.filter(function (v) { return v.remoteViable === true; }).length };
}

// === NOMBRE CORTO DE UNA PERSONA ===
// "Dr. Robert Kim" → "Robert K.". Los tratamientos no aportan al escaneo y se descartan;
// un nombre de una sola palabra se muestra tal cual.
const HONORIFICS = ['dr.', 'dr', 'mr.', 'mr', 'ms.', 'ms', 'mrs.', 'mrs', 'prof.', 'prof'];

// El nombre completo sin el tratamiento: "Dr. Robert Kim" → "Robert Kim".
function personName(fullName) {
  return String(fullName || '').trim().split(/\s+/)
    .filter(function (p, i) { return !(i === 0 && HONORIFICS.indexOf(p.toLowerCase()) !== -1); })
    .join(' ');
}

// === ANTIGÜEDAD LEGIBLE ===
// Misma lectura que usa la card de Open Positions, sobre cualquier fecha.
function agoLabel(value) {
  if (!value) return '';
  const t = parseStamp(value).getTime();
  if (!isFinite(t)) return '';
  const diffH = Math.max(0, Math.floor((Date.now() - t) / 3600000));
  if (diffH < 1) return 'now';
  if (diffH < 24) return diffH + 'h';
  const diffD = Math.floor(diffH / 24);
  if (diffD < 7) return diffD + 'd';
  const diffW = Math.floor(diffD / 7);
  if (diffW < 5) return diffW + 'w';
  return Math.floor(diffD / 30) + 'mo';
}

// Días transcurridos, para los criterios que se expresan en días.
function daysSince(value) {
  if (!value) return null;
  const t = parseStamp(value).getTime();
  return isFinite(t) ? Math.floor((Date.now() - t) / 86400000) : null;
}

// === VOLUMEN REAL DE LAS EMPRESAS QUE REPITEN AVISO ===
// FinServe y GlobalHealth llevan las señales `repeated_posting` y `multiple_openings`,
// que la calificación define sobre hechos contables: dos o más vacantes con la misma
// posición del catálogo. Con tres avisos cada una la señal no se sostenía; estas las
// llevan al volumen que su propio resumen de lead describe.
MOCK_VACANCIES.push(
  { id: 'vac-033', title: 'Accounting Clerk', companyId: 'comp-003', positionId: 'pos-01', searchText: 'accounting clerk', status: 'detected', source: 'prospect_engine', sourcePortal: 'indeed', stateCode: 'IL', location: 'Chicago, IL', workModality: 'onsite', jobUrl: 'https://www.indeed.com/viewjob?jk=2ae70b19cf4d3806', remoteViable: true, aiConfidence: 0.94, aiReasons: ['Invoice coding and ledger entry are done in the accounting system.'], salaryMinUsd: 41600, salaryMaxUsd: 49920, languages: ['English'], seniorityLevel: 'entry', department: 'Finance', skills: 'QuickBooks, Data entry, Excel', description: 'Code invoices and maintain the general ledger for two advisory entities.', comercialId: 'uuid-staff-002', comercialType: 'inherited', sdrId: 'uuid-staff-006', sdrType: 'inherited' },
  { id: 'vac-034', title: 'Accounts Receivable Specialist', companyId: 'comp-003', positionId: 'pos-01', searchText: 'accounts receivable specialist', status: 'detected', source: 'prospect_engine', sourcePortal: 'linkedin', stateCode: 'IL', location: 'Chicago, IL', workModality: 'hybrid', jobUrl: 'https://www.linkedin.com/jobs/view/3912117640', remoteViable: true, aiConfidence: 0.92, aiReasons: ['Collections and cash application run in the ERP and over email.'], salaryMinUsd: 45760, salaryMaxUsd: 54080, languages: ['English'], seniorityLevel: 'entry', department: 'Finance', skills: 'AR, Cash application, NetSuite', description: 'Apply payments, chase overdue balances and reconcile the AR ledger.', comercialId: 'uuid-staff-002', comercialType: 'inherited', sdrId: 'uuid-staff-006', sdrType: 'inherited' },
  { id: 'vac-035', title: 'Legal Assistant', companyId: 'comp-003', positionId: 'pos-14', searchText: 'legal assistant', status: 'detected', source: 'prospect_engine', sourcePortal: 'indeed', stateCode: 'IL', location: 'Chicago, IL', workModality: 'onsite', jobUrl: 'https://www.indeed.com/viewjob?jk=8d41f0c2b9736ae5', remoteViable: true, aiConfidence: 0.88, aiReasons: ['Document preparation and calendaring are performed in the case system.'], salaryMinUsd: 43680, salaryMaxUsd: 52000, languages: ['English'], seniorityLevel: 'entry', department: 'Legal', skills: 'Document prep, Calendaring, Clio', description: 'Prepare filings and manage the matter calendar for the in-house team.', comercialId: 'uuid-staff-002', comercialType: 'inherited', sdrId: null, sdrType: null },
  { id: 'vac-036', title: 'Medical Coder', companyId: 'comp-002', positionId: 'pos-17', searchText: 'medical coder', status: 'detected', source: 'prospect_engine', sourcePortal: 'linkedin', stateCode: 'NY', location: 'New York, NY', workModality: 'onsite', jobUrl: 'https://www.linkedin.com/jobs/view/3912443071', remoteViable: true, aiConfidence: 0.95, aiReasons: ['Chart coding is performed against the record; no patient contact.'], salaryMinUsd: 49920, salaryMaxUsd: 58240, languages: ['English'], seniorityLevel: 'mid', department: 'Operations', skills: 'ICD-10, CPT, Chart review', description: 'Code outpatient encounters and resolve coding queries from billing.', comercialId: 'uuid-staff-001', comercialType: 'inherited', sdrId: 'uuid-staff-007', sdrType: 'inherited' },
  { id: 'vac-037', title: 'Revenue Cycle Specialist', companyId: 'comp-002', positionId: 'pos-17', searchText: 'revenue cycle specialist', status: 'detected', source: 'prospect_engine', sourcePortal: 'indeed', stateCode: 'NY', location: 'New York, NY', workModality: 'hybrid', jobUrl: 'https://www.indeed.com/viewjob?jk=5f92c0e7134ab68d', remoteViable: true, aiConfidence: 0.91, aiReasons: ['Denial analysis and payer follow-up run through the billing platform.'], salaryMinUsd: 54080, salaryMaxUsd: 64480, languages: ['English', 'Spanish'], seniorityLevel: 'mid', department: 'Operations', skills: 'RCM, Denials, Payer relations', description: 'Own denial trends and payer follow-up across the clinic network.', comercialId: 'uuid-staff-001', comercialType: 'inherited', sdrId: 'uuid-staff-007', sdrType: 'inherited' },
  { id: 'vac-038', title: 'Scheduling Coordinator', companyId: 'comp-002', positionId: 'pos-10', searchText: 'scheduling coordinator', status: 'detected', source: 'prospect_engine', sourcePortal: 'linkedin', stateCode: 'NY', location: 'Queens, NY', workModality: 'onsite', jobUrl: 'https://www.linkedin.com/jobs/view/3912770185', remoteViable: true, aiConfidence: 0.9, aiReasons: ['Appointment booking and confirmations are phone and system work.'], salaryMinUsd: 43680, salaryMaxUsd: 52000, languages: ['English', 'Spanish'], seniorityLevel: 'entry', department: 'Operations', skills: 'Scheduling, Epic, Bilingual', description: 'Book and confirm patient appointments across four clinic sites.', comercialId: 'uuid-staff-001', comercialType: 'inherited', sdrId: 'uuid-staff-007', sdrType: 'inherited' }
);

// Las que agrega este bloque entran con la misma siembra que las anteriores.
// TechCorp lleva `repeated_posting` entre sus señales, y ese hecho la calificación lo
// calcula contando vacantes con la misma posición del catálogo. Sin un segundo aviso de
// IT Support la señal no se sostenía.
MOCK_VACANCIES.push(
  { id: 'vac-039', title: 'IT Support Specialist', companyId: 'comp-001', positionId: 'pos-11', searchText: 'it support specialist', status: 'detected', source: 'prospect_engine', sourcePortal: 'indeed', stateCode: 'FL', location: 'Miami, FL', workModality: 'onsite', jobUrl: 'https://www.indeed.com/viewjob?jk=c20f84a17be3d95', remoteViable: true, aiConfidence: 0.9, aiReasons: ['Ticket triage and remote sessions cover the work; on-site time is for hardware handover only.'], salaryMinUsd: 49920, salaryMaxUsd: 58240, languages: ['English'], seniorityLevel: 'mid', department: 'IT', skills: 'Zendesk, Intune, Windows, Networking', description: 'Second-line support for internal users, owning escalations from the help desk.', comercialId: 'uuid-staff-001', comercialType: 'inherited', sdrId: 'uuid-staff-006', sdrType: 'inherited' }
);

(function seedRelease3Extra() {
  function daysAgoStr(n) { return new Date(Date.now() - n * 86400000).toISOString().slice(0, 10); }
  const offsets = { 'vac-033': [2, 4], 'vac-034': [4, 6], 'vac-035': [8, 10], 'vac-036': [1, 2], 'vac-037': [5, 7], 'vac-038': [10, 12], 'vac-039': [3, 5] };
  MOCK_VACANCIES.forEach(function (v) {
    if (!offsets[v.id]) return;
    v.detectedAt = daysAgoStr(offsets[v.id][0]);
    v.publishedDate = daysAgoStr(offsets[v.id][1]);
    v.detectedAtTs = v.detectedAt + 'T11:40:00.000Z';
    v.lastExportedBy = null; v.lastExportedAt = null; v.exportCount = 0;
    if (!v.assignmentUpdatedAt && (v.comercialId || v.sdrId)) v.assignmentUpdatedAt = formatStamp(v.detectedAtTs);
  });
  applyVacancySignals();
  // El conteo de contactos y la marca de principal se rehacen con el universo completo.
  MOCK_COMPANIES.forEach(function (c) { c.contactsCount = getContactsForCompany(c.id).length; });
})();

// === SELECTOR DE LA BARRA DE BÚSQUEDA (Release 3) ===
// Desplegable de selección múltiple que acompaña al campo de búsqueda. Aplica al
// instante: no espera al botón de buscar, que es solo del campo de texto. El valor
// vive en el estado de la página; el selector solo lo refleja.
// `search: false` lo deja sin buscador interno, para listas cortas.
// `typeToSearch: true` no lista nada hasta que se escribe: sin texto muestra solo lo elegido.
// Es para catálogos grandes (Locations), que la plataforma consulta por texto en vez de traerlos enteros.
function renderShellPicker(containerId, options) {
  const opts = options || {};
  let items = opts.items || [];
  const withSearch = opts.search !== false;
  const typeToSearch = withSearch && !!opts.typeToSearch;
  const container = document.getElementById(containerId);
  if (!container) return null;
  let value = (opts.value || []).slice();

  container.innerHTML =
    '<div class="op-states" id="' + containerId + '-wrap">' +
      '<button type="button" class="op-states-toggle" id="' + containerId + '-toggle" aria-expanded="false" aria-haspopup="true">' +
        (opts.icon || '') +
        '<span class="op-states-value" id="' + containerId + '-value"></span>' +
        '<svg class="op-caret" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"></path></svg>' +
      '</button>' +
      '<div class="op-states-panel" id="' + containerId + '-panel" role="dialog" aria-label="' + (opts.allLabel || 'Filter') + '">' +
        (withSearch ? '<input type="text" class="op-states-search" id="' + containerId + '-search" autocomplete="off" placeholder="' + (opts.searchPlaceholder || 'Search') + '">' : '') +
        '<div class="op-states-list" id="' + containerId + '-list"></div>' +
        '<div class="op-states-foot">' +
          '<button type="button" class="op-btn-text" id="' + containerId + '-clear">Clear</button>' +
          '<button type="button" class="op-btn-text" id="' + containerId + '-done">Done</button>' +
        '</div>' +
      '</div>' +
    '</div>';

  const wrap = document.getElementById(containerId + '-wrap');
  const toggle = document.getElementById(containerId + '-toggle');
  const valueEl = document.getElementById(containerId + '-value');
  const search = withSearch ? document.getElementById(containerId + '-search') : null;
  const list = document.getElementById(containerId + '-list');

  function label() {
    // `summary(value)` reemplaza la lectura por defecto cuando el selector la necesita propia.
    if (opts.summary) { valueEl.textContent = opts.summary(value.slice()); return; }
    if (!value.length) { valueEl.textContent = opts.allLabel || 'All'; return; }
    if (value.length === 1) {
      const hit = items.find(function (i) { return i.value === value[0]; });
      valueEl.textContent = hit ? hit.label : value[0];
      return;
    }
    valueEl.textContent = value.length + ' ' + (opts.plural || 'selected');
  }

  function emit() { if (opts.onChange) opts.onChange(value.slice()); }

  function paint() {
    // Sin tildes ni mayúsculas: "medellin" encuentra Medellín.
    const q = search ? foldText(search.value) : '';
    const shown = items.filter(function (i) {
      if (!q) return !typeToSearch || value.indexOf(i.value) !== -1;
      return foldText(i.label).indexOf(q) !== -1 || foldText(i.note).indexOf(q) !== -1;
    });
    list.innerHTML = !shown.length && typeToSearch && !q
      ? '<div class="op-hint" style="padding:8px 10px;">' + (opts.typeHint || 'Type to search.') + '</div>'
      : shown.length
      ? shown.map(function (i) {
          return '<label><input type="checkbox" value="' + i.value + '"' +
            (value.indexOf(i.value) !== -1 ? ' checked' : '') + '>' +
            '<span>' + i.label + '</span>' +
            (i.note ? '<span class="op-state-code">' + i.note + '</span>' : '') + '</label>';
        }).join('')
      : '<div class="op-hint" style="padding:8px 10px;">Nothing matches that.</div>';

    list.querySelectorAll('input[type="checkbox"]').forEach(function (cb) {
      cb.onchange = function () {
        if (cb.checked) value.push(cb.value);
        else value = value.filter(function (v) { return v !== cb.value; });
        label();
        emit();
      };
    });
    label();
  }

  const panel = document.getElementById(containerId + '-panel');
  // Cerrar deja el botón como estaba; con Esc o "Done" el foco vuelve a él.
  function close(focusToggle) {
    if (!wrap.classList.contains('open')) return;
    wrap.classList.remove('open', 'is-up');
    toggle.setAttribute('aria-expanded', 'false');
    if (focusToggle) toggle.focus();
  }
  toggle.onclick = function (e) {
    e.stopPropagation();
    if (wrap.classList.contains('open')) { close(); return; }
    wrap.classList.add('open');
    toggle.setAttribute('aria-expanded', 'true');
    paint();
    fitBarDropdown(wrap, panel, list);
    if (search) search.focus({ preventScroll: true });
  };
  if (search) search.oninput = function () { paint(); fitBarDropdown(wrap, panel, list); };
  document.getElementById(containerId + '-clear').onclick = function () { value = []; paint(); emit(); };
  document.getElementById(containerId + '-done').onclick = function () { close(true); };
  document.addEventListener('click', function (e) { if (!container.contains(e.target)) close(); });
  registerBarDropdown({ wrap: wrap, panel: panel, list: list, isOpen: function () { return wrap.classList.contains('open'); }, close: close });

  label();

  return {
    getValue: function () { return value.slice(); },
    setValue: function (v) { value = (v || []).slice(); if (wrap.classList.contains('open')) paint(); else label(); },
    // Opciones que dependen de otro criterio (Locations según Country).
    setItems: function (list) { items = (list || []).slice(); if (wrap.classList.contains('open')) paint(); else label(); },
    close: function () { close(); }
  };
}

// === BUSCADOR DE UN SOLO VALOR PARA LA BARRA ===
// No despliega nada hasta que se escribe, sugiere las coincidencias y deja elegir una.
// La × la suelta. Aplica al instante, como el resto de los filtros de la barra.
function renderShellSearchbox(containerId, options) {
  const opts = options || {};
  const items = opts.items || [];
  const limit = opts.limit || 8;
  const container = document.getElementById(containerId);
  if (!container) return null;
  let value = (opts.value || []).slice(0, 1);

  container.innerHTML =
    '<div class="op-sbox" id="' + containerId + '-wrap">' +
      (opts.icon || '') +
      '<input type="text" class="op-sbox-input" id="' + containerId + '-input" autocomplete="off" placeholder="' + (opts.placeholder || 'Search') + '">' +
      '<button type="button" class="op-sbox-x" id="' + containerId + '-x" aria-label="Clear" hidden>' +
        '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg>' +
      '</button>' +
      '<div class="op-sbox-suggest" id="' + containerId + '-suggest"></div>' +
    '</div>';

  const wrap = document.getElementById(containerId + '-wrap');
  const input = document.getElementById(containerId + '-input');
  const clearBtn = document.getElementById(containerId + '-x');
  const suggest = document.getElementById(containerId + '-suggest');

  function selected() { return value.length ? items.find(function (i) { return i.value === value[0]; }) : null; }

  function reflect() {
    const hit = selected();
    input.value = hit ? hit.label : '';
    clearBtn.hidden = !hit;
    suggest.innerHTML = '';
    suggest.classList.remove('open');
  }

  function emit() { if (opts.onChange) opts.onChange(value.slice()); }

  function paint() {
    const q = (input.value || '').trim().toLowerCase();
    const hit = selected();
    // Con algo elegido y el texto sin tocar, no hay nada que sugerir.
    if (!q || (hit && input.value === hit.label)) { suggest.innerHTML = ''; suggest.classList.remove('open'); return; }
    const shown = items.filter(function (i) {
      return i.label.toLowerCase().indexOf(q) !== -1 || String(i.note || '').toLowerCase().indexOf(q) !== -1;
    }).slice(0, limit);
    suggest.innerHTML = shown.length
      ? shown.map(function (i) {
          return '<button type="button" class="op-pickitem" data-pick="' + i.value + '">' +
            '<span class="op-pickitem-label">' + i.label + '</span>' +
            (i.note ? '<span class="op-option-note">' + i.note + '</span>' : '') + '</button>';
        }).join('')
      : '<div class="op-hint" style="padding:10px 12px;">Nothing matches that.</div>';
    suggest.classList.add('open');
    fitBarDropdown(wrap, suggest, suggest);
    suggest.querySelectorAll('[data-pick]').forEach(function (b) {
      b.onclick = function () { value = [b.dataset.pick]; reflect(); emit(); };
    });
  }

  input.oninput = paint;
  input.onfocus = paint;
  clearBtn.onclick = function () { value = []; reflect(); input.focus(); emit(); };
  document.addEventListener('click', function (e) {
    if (!container.contains(e.target)) { suggest.classList.remove('open'); reflect(); }
  });
  registerBarDropdown({
    wrap: wrap, panel: suggest, list: suggest,
    isOpen: function () { return suggest.classList.contains('open'); },
    close: function () { suggest.classList.remove('open'); reflect(); }
  });

  reflect();

  return {
    getValue: function () { return value.slice(); },
    setValue: function (v) { value = (v || []).slice(0, 1); reflect(); },
    close: function () { suggest.classList.remove('open'); }
  };
}

// Íconos de los selectores de la barra.
const SHELL_ICONS = {
  company: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"></path><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"></path><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"></path><path d="M10 6h4"></path><path d="M10 10h4"></path><path d="M10 14h4"></path></svg>',
  position: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="14" x="2" y="6" rx="2"></rect><path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>',
  country: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><path d="M2 12h20"></path><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>',
  location: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path><circle cx="12" cy="10" r="3"></circle></svg>'
};

// Cuántos decisores tiene guardados la empresa. Cuenta personas, no roles: dos
// contactos con el mismo cargo son dos puertas de entrada distintas.
function countDecisionMakers(companyId) {
  return getContactsForCompany(companyId).filter(function (c) { return c.roleCode && c.decisionLevel; }).length;
}

/* ============================================================================
   HISTORIAL DE ESTADOS (public.states_history)
   La traza real de la actividad: cada cambio de estado de una vacante o de una
   empresa, con quién lo hizo, desde y hacia qué estado, su nota y sus etiquetas.
   La alimentan los triggers de detección y, después, cada cambio desde la
   plataforma. Es lo que lee el tab de seguimiento.
   ============================================================================ */
const MOCK_STATE_HISTORY = [];

const STATE_NOTES = {
  contacted: [
    'First email sent to the CEO with the two openings we can cover.',
    'Reached the VP of Sales by phone; asked us to send a one-pager.',
    'Sequence started. Opened the email twice, no reply yet.'
  ],
  proposal: [
    'Proposal sent for two bilingual support seats, 90-day ramp.',
    'Sent pricing for three back-office seats after the discovery call.'
  ],
  won: [
    'Signed for two seats starting next month. Handing over to onboarding.'
  ],
  lost: [
    'Filled the role internally before we could present candidates.',
    'Budget frozen until the next fiscal year; revisit in Q1.'
  ]
};

(function seedStateHistory() {
  let seq = 0;
  function push(entry) {
    MOCK_STATE_HISTORY.push(Object.assign({ id: 'sh-' + (++seq).toString().padStart(3, '0'), tags: [] }, entry));
  }
  function pick(list, n) { return list[n % list.length]; }
  // Suma días conservando la hora del origen; una fecha sin hora toma la que se indique.
  function daysAfter(iso, n, fallbackTime) {
    const base = String(iso).length <= 10 ? iso + ' ' + (fallbackTime || '09:00') : iso;
    return formatStamp(new Date(parseStamp(base).getTime() + n * 86400000));
  }

  // Detección: la escribe el trigger, no una persona.
  MOCK_COMPANIES.forEach(function (c, i) {
    push({
      companyId: c.id, vacancyId: null, changedBy: 'system',
      statusFrom: null, statusTo: 'lead',
      note: 'Company registered in system.', tags: ['#new-lead'],
      createdAt: c.createdAt + ' 06:14'
    });
    // La investigación es lo que mueve la empresa a `prospecting`, y solo desde `lead`.
    // La calificación no registra: su resultado vive en los campos de la empresa.
    if (c.researchedAt) {
      push({
        companyId: c.id, vacancyId: null, changedBy: 'system',
        statusFrom: 'lead', statusTo: 'prospecting',
        note: 'Company researched and enriched.',
        tags: ['#research'],
        createdAt: c.researchedAt + ' 07:12'
      });
    }
    // Lo que movió una persona después, hasta la etapa en que está hoy.
    const path = ['lead', 'prospecting', 'engaged', 'initial appointment held', 'onboarding started', 'client'];
    const target = path.indexOf(c.pipelineStage);
    if (target > 1 && c.lastContactedAt) {
      const owner = getMemberById(c.comercialId) || getMemberById(c.sdrId);
      const moves = target - 1;
      const spanDays = Math.max(1, daysSince(c.lastContactedAt));
      for (let step = 2; step <= target; step++) {
        push({
          companyId: c.id, vacancyId: null,
          // El paso a `engaged` lo hace el envío, no una persona.
          changedBy: step === 2 ? 'system' : (owner ? owner.name : 'system'),
          statusFrom: path[step - 1], statusTo: path[step],
          note: step === 2
            ? 'Cold outreach email sent.'
            : 'Moved forward after the call with the decision maker.',
          tags: step === 2 ? ['#outreach'] : [],
          // Repartidos entre el primer contacto y hoy, nunca después de hoy.
          createdAt: daysAfter(c.lastContactedAt, Math.floor(spanDays * (step - 2) / moves))
        });
      }
    }
    if (c.pipelineStage === 'lost') {
      push({
        companyId: c.id, vacancyId: null, changedBy: (getMemberById(c.comercialId) || {}).name || 'system',
        statusFrom: 'engaged', statusTo: 'lost', note: pick(STATE_NOTES.lost, i),
        createdAt: daysAfter(c.lastContactedAt || c.createdAt, 12, '10:00')
      });
    }
  });

  // Vacantes: la detección y, si avanzó, cada movimiento con su nota.
  MOCK_VACANCIES.forEach(function (v, i) {
    const company = MOCK_COMPANIES.find(function (c) { return c.id === v.companyId; });
    push({
      vacancyId: v.id, companyId: v.companyId, changedBy: 'system',
      statusFrom: null, statusTo: 'detected',
      note: 'Vacancy detected automatically.', tags: ['#auto'],
      createdAt: formatStamp(v.detectedAtTs || v.detectedAt + 'T09:00')
    });

    const owner = getMemberById(v.comercialId) || getMemberById(v.sdrId);
    const chain = { contacted: ['contacted'], proposal: ['contacted', 'proposal'], won: ['contacted', 'proposal', 'won'], lost: ['contacted', 'lost'] };
    const steps = chain[v.status];
    if (!steps) return;
    let prev = 'detected';
    // Repartidos entre la detección y hoy: con saltos fijos, una vacante detectada
    // esta semana terminaba con movimientos fechados en el futuro.
    const span = Math.max(1, daysSince(v.detectedAt));
    steps.forEach(function (to, n) {
      push({
        vacancyId: v.id, companyId: v.companyId,
        changedBy: owner ? owner.name : 'system',
        statusFrom: prev, statusTo: to,
        note: pick(STATE_NOTES[to] || ['Status updated.'], i + n),
        tags: to === 'contacted' ? ['#email'] : [],
        createdAt: daysAfter(v.detectedAt, Math.floor(span * (n + 1) / (steps.length + 1)), '11:20')
      });
      prev = to;
    });
  });

  MOCK_STATE_HISTORY.sort(function (a, b) { return parseStamp(b.createdAt) - parseStamp(a.createdAt); });
})();

function getVacancyHistory(vacancyId) {
  return MOCK_STATE_HISTORY.filter(function (h) { return h.vacancyId === vacancyId; });
}

function getCompanyHistory(companyId) {
  return MOCK_STATE_HISTORY.filter(function (h) { return h.companyId === companyId && !h.vacancyId; });
}

// Un cambio nuevo entra al frente: el historial se lee de lo más reciente a lo más viejo.
function addStateHistory(entry) {
  const row = Object.assign({
    id: 'sh-' + (MOCK_STATE_HISTORY.length + 1),
    tags: [],
    createdAt: formatStamp(new Date())
  }, entry);
  MOCK_STATE_HISTORY.unshift(row);
  return row;
}

/* ============================================================================
   TRAZA DE EJECUCIÓN (public.execution_logs)
   Cada paso de los flujos deja acá su registro, con el flujo y el nodo que lo
   emitió, su mensaje y el consumo que causó. Para una vacante son los cuatro
   pasos que la trajeron: el encolado desde el barrido, la consulta del detalle,
   la clasificación y la persistencia. Es lo que el seguimiento muestra antes de
   que una persona la toque.
   ============================================================================ */
const MOCK_EXECUTION_LOGS = [];

(function seedExecutionLogs() {
  let seq = 0;
  function push(row) {
    MOCK_EXECUTION_LOGS.push(Object.assign({ id: 'ex-' + (++seq).toString().padStart(3, '0'), logLevel: 'info' }, row));
  }
  function minutesBefore(iso, n) {
    return formatStamp(new Date(parseStamp(iso).getTime() - n * 60000));
  }

  MOCK_VACANCIES.forEach(function (v, i) {
    const at = formatStamp(v.detectedAtTs || v.detectedAt + 'T09:00');
    const portal = v.sourcePortal;
    const execId = 'exec-' + v.id;
    const city = String(v.location || '').split(',')[0];
    const company = MOCK_COMPANIES.find(function (c) { return c.id === v.companyId; });

    // 1. El lanzador encola el aviso. El costo de la consulta es de la consulta, que
    //    devuelve muchos avisos, así que no se le carga a ninguno en particular.
    push({
      executionId: execId, vacancyId: v.id, step: 'queue',
      workflowName: portal === 'LinkedIn' ? '01_SWEEP_LINKEDIN' : '01_SWEEP_INDEED',
      nodeName: 'Enqueue vacancy',
      message: v.searchText
        ? 'Queued from the ' + portal + ' sweep of ' + city + ', ' + v.stateCode + ', searching “' + v.searchText + '”.'
        : 'Queued from the ' + portal + ' sweep of ' + city + ', ' + v.stateCode + '.',
      createdAt: minutesBefore(at, 7)
    });

    // 2. El detalle del aviso, que sí cuesta una consulta a la fuente.
    push({
      executionId: execId, vacancyId: v.id, step: 'detail',
      workflowName: '02_VACANCY_WORKER', nodeName: 'Fetch job detail',
      message: 'Fetched the posting detail from ' + portal + '.' +
        (v.description ? '' : ' The source did not expose a description.'),
      usageType: 'requests', usageAmount: 1, usageUnit: 'count',
      createdAt: minutesBefore(at, 5)
    });

    // 3. La clasificación. Las vacantes anteriores al clasificador no la tienen.
    if (v.aiConfidence !== null && v.aiConfidence !== undefined) {
      push({
        executionId: execId, vacancyId: v.id, step: 'classify',
        workflowName: '02_VACANCY_WORKER', nodeName: 'Classify remote viability',
        message: 'Classified ' + (v.remoteViable ? 'remote viable' : 'not remote viable') +
          ' with ' + Math.round(v.aiConfidence * 100) + '% confidence.',
        usageType: 'tokens', usageAmount: 1680 + (i * 137) % 2600, usageUnit: 'count',
        createdAt: minutesBefore(at, 3)
      });
    }

    // 4. La persistencia, que además resuelve o crea la empresa.
    push({
      executionId: execId, vacancyId: v.id, step: 'persist',
      workflowName: '02_VACANCY_WORKER', nodeName: 'Persist vacancy',
      message: 'Saved to the platform and matched to ' + (company ? company.name : 'its company') +
        ' by its ' + portal + ' company id.',
      createdAt: at
    });
  });

  MOCK_EXECUTION_LOGS.sort(function (a, b) { return parseStamp(b.createdAt) - parseStamp(a.createdAt); });
})();

function getVacancyExecutionLogs(vacancyId) {
  return MOCK_EXECUTION_LOGS.filter(function (l) { return l.vacancyId === vacancyId; });
}

// === ACTIVIDAD DE UN REGISTRO ===
// El seguimiento es el recorrido por el embudo: los cambios de estado de `states_history`,
// de lo más reciente a lo más viejo. Cada entrada declara su `kind` por si más adelante
// convive con otra cosa.
// Los pasos de los flujos (`public.execution_logs`) quedan sembrados y consultables con
// getVacancyExecutionLogs / getCompanyExecutionLogs, pero no se muestran acá: van a tener
// su propia página de consulta y filtrado del registro de ejecución.
function stageEntries(history) {
  return history.map(function (h) {
    return {
      kind: 'stage', at: h.createdAt, by: h.changedBy,
      statusFrom: h.statusFrom, statusTo: h.statusTo,
      note: h.note, tags: h.tags
    };
  });
}

function byNewest(a, b) { return parseStamp(b.at) - parseStamp(a.at); }

function getVacancyActivity(vacancyId) {
  return stageEntries(getVacancyHistory(vacancyId)).sort(byNewest);
}

/* ============================================================================
   ENRIQUECIMIENTO DE LA EMPRESA (HUPEA-1.6)
   Lo que el flujo consolida de Apollo, del sitio web y del modelo: firmografía en
   `public.company` y la investigación en `public.company_research`. Una empresa que
   ninguna fuente devolvió queda con `is_researched = true` y sin campos.
   La tabla admite además `mission`, `vision` y `company_history`, que el motor nuevo
   no escribe: los dejaba el pipeline anterior de Company Decision Maker.
   ============================================================================ */
(function seedCompanyResearch() {
  const research = {
    'comp-001': { revenue: 140000000, founded: 2009, apollo: '5f2a91b0c4e7',
      value: 'Builds and operates order-management software for mid-market distributors in the US, sold as a subscription with implementation and ongoing support included.',
      strengths: 'Owns the full stack, from the platform to the support desk. Long client tenure and a published uptime record. Runs its own tier-1 support instead of outsourcing it, which is the cost it is now trying to bring down.' },
    'comp-002': { revenue: 310000000, founded: 1998, apollo: '7c04e2f19a3d',
      value: 'Operates a network of 40 outpatient clinics across New York City, billing commercial insurers and Medicaid, with primary care and specialty services under one administrative structure.',
      strengths: 'Density in the boroughs and contracts with every major regional payer. Largely Spanish-speaking patient base served by bilingual front-desk and billing staff.' },
    'comp-003': { revenue: 62000000, founded: 2011, apollo: '3b8de5710c92',
      value: 'Advisory firm for mid-market companies in the Midwest, covering financial planning, transaction support and outsourced controller services.',
      strengths: 'Founder-led with a partner model that keeps senior people on accounts. Grew by adding services rather than headcount, which is why the back office is the bottleneck.' },
    'comp-004': { revenue: 11000000, founded: 2021, apollo: '9a17c3e0d5b4',
      value: 'Analytics platform that ingests operational data from mid-market manufacturers and returns scheduled reporting and anomaly alerts.',
      strengths: 'Series A funded, 85 people, no internal recruiting function. Engineering-heavy team that hires commercial and coordination roles through agencies.' },
    'comp-005': { revenue: 88000000, founded: 1994, apollo: '2e6b04a9f18c',
      value: 'Regional less-than-truckload carrier covering Texas and the surrounding states, with its own fleet and three terminals.',
      strengths: 'Owns its equipment and terminals, which keeps service predictable on regional lanes. Dispatch and billing are handled in-house on a legacy TMS.' },
    'comp-006': { revenue: 420000000, founded: 1977, apollo: '8d31f7c20b45',
      value: 'Designs and manufactures industrial automation equipment for food processing and packaging lines, with installation and maintenance contracts.',
      strengths: 'Fifty years of installed base and a service contract attached to most of it. Over 2,000 employees with an established HR function, so hiring is centralised.' },
    'comp-007': { revenue: 39000000, founded: 2006, apollo: '4f90a2c8e731',
      value: 'Charter school network of 14 campuses in the Boston area, publicly funded and enrolling by lottery, with blended in-person and online instruction.',
      strengths: 'Waitlisted enrolment and a largely Spanish-speaking family base. Administrative load concentrates in the spring admissions window rather than spreading across the year.' },
    'comp-008': { revenue: 1200000000, founded: 1985, apollo: '6a25c93f08de',
      value: 'National apparel and home goods retailer with 340 stores and an e-commerce channel, selling own-label and third-party brands.',
      strengths: 'Scale and a store footprint that supports buy-online-pick-up-in-store. Customer care is already split between an internal team and two BPO contracts.' },
    'comp-009': { revenue: 26000000, founded: 2017, apollo: '1c74b08e5d2a',
      value: 'B2B software for insurance brokers that automates policy servicing and renewal workflows, sold per seat to agencies in the US.',
      strengths: 'Growing account base with no offshore presence yet. Routes tier-1 tickets through automation and escalates exceptions to people, which is the work it is looking to cover.' },
    'comp-010': { revenue: 190000000, founded: 1989, apollo: '0b53e1a7c964',
      value: 'Contract pharmaceutical laboratory running formulation, stability testing and small-batch manufacturing for branded and generic clients.',
      strengths: 'FDA-registered facilities and a regulatory affairs team in-house. Most roles are lab- or site-bound, which limits what can be covered remotely.' },
    'comp-011': null,
    'comp-012': { revenue: 24000000, founded: 2013, apollo: 'd47f1c90a3b6',
      value: 'Regional staffing agency placing administrative, clerical and light industrial workers on temporary and temp-to-hire contracts across the Southeast.',
      strengths: 'Local branch network and same-week placement on clerical roles. Competes directly with Solvo on the same buyers.' }
  };

  MOCK_COMPANIES.forEach(function (c) {
    const r = research[c.id];
    c.isResearched = !!c.researchedAt;
    if (!r) {
      c.revenueUsd = null; c.yearFounded = null; c.apolloOrganizationId = null;
      c.valueProposition = null; c.strengthsDifferentiators = null; c.lastResearchAt = null;
      return;
    }
    c.revenueUsd = r.revenue;
    c.yearFounded = r.founded;
    c.apolloOrganizationId = r.apollo;
    c.valueProposition = r.value;
    c.strengthsDifferentiators = r.strengths;
    c.lastResearchAt = c.researchedAt;
  });
})();

// `mission`, `vision` y `company_history` no las escribe el motor nuevo: las dejó el
// pipeline anterior de Company Decision Maker y hoy las llena una persona. Están en
// unas pocas empresas, que es como se ven en la base: algunas completas y la mayoría no.
(function seedLegacyResearch() {
  const legacy = {
    'comp-001': {
      mission: 'Give mid-market distributors the same order-management tooling that enterprise buyers take for granted.',
      vision: 'Be the default order platform for distribution in North America by the end of the decade.',
      history: 'Founded in 2009 by two former ERP implementers in Miami. Bootstrapped until 2016, took growth equity in 2019, and has grown through renewals rather than new logos.'
    },
    'comp-003': {
      mission: 'Give growing Midwest companies the financial function they cannot yet hire in full.',
      vision: 'Become the outsourced finance department of choice for companies between $10M and $100M in revenue.',
      history: 'Started in 2011 as a two-partner tax practice and moved into advisory and outsourced controllership. Opened a second office in 2024.'
    },
    'comp-006': {
      mission: 'Keep food and packaging lines running with automation that plant teams can maintain themselves.',
      vision: 'Lead industrial automation for food processing in the Pacific Northwest and beyond.',
      history: 'Family-owned since 1977, now in its second generation. Added a service division in 1998, which today carries most of the recurring revenue.'
    }
  };
  MOCK_COMPANIES.forEach(function (c) {
    const r = legacy[c.id];
    c.mission = r ? r.mission : null;
    c.vision = r ? r.vision : null;
    c.companyHistory = r ? r.history : null;
  });
})();

// Ingresos anuales como los guarda el enriquecimiento: un entero en USD.
function revenueLabel(company) {
  const n = company && Number(company.revenueUsd);
  if (!n || !isFinite(n)) return '';
  if (n >= 1e9) return '$' + (n / 1e9).toFixed(1).replace(/\.0$/, '') + 'B';
  if (n >= 1e6) return '$' + Math.round(n / 1e6) + 'M';
  return '$' + Math.round(n / 1e3) + 'K';
}

// Los dos hechos que la calificación calcula sobre datos ya persistidos, antes de
// llamar al modelo. `size_fit` tiene tres valores: fuera de rango no es lo mismo
// que sin dato, y tratarlos igual penalizaría justo al perfil objetivo.
function repeatedPosting(companyId) {
  const byPosition = {};
  let repeated = false;
  companyVacancies(companyId).forEach(function (v) {
    if (!v.positionId) return;
    byPosition[v.positionId] = (byPosition[v.positionId] || 0) + 1;
    if (byPosition[v.positionId] >= 2) repeated = true;
  });
  return repeated;
}

function sizeFit(company) {
  const n = company && Number(company.sizeEmployees);
  if (!n || !isFinite(n)) return 'unknown';
  return (n >= 20 && n <= 300) ? 'true' : 'false';
}

/* ============================================================================
   TRAZA DE EJECUCIÓN DE LA EMPRESA
   Los pasos que la trajeron a su estado actual: el enriquecimiento, la calificación
   y, cuando el puntaje superó el umbral, la búsqueda y el análisis de contactos.
   Cada uno con el consumo que causó, como lo registra `public.execution_logs`.
   ============================================================================ */
(function seedCompanyExecutionLogs() {
  let seq = 0;
  function push(row) {
    MOCK_EXECUTION_LOGS.push(Object.assign(
      { id: 'exc-' + (++seq).toString().padStart(3, '0'), logLevel: 'info' }, row));
  }
  function at(date, time) { return formatStamp(date + ' ' + time); }

  MOCK_COMPANIES.forEach(function (c, i) {
    const execId = 'exec-' + c.id;

    if (c.isResearched) {
      const sources = c.valueProposition ? ['apollo', 'model'] : ['apollo', 'brightdata', 'model'];
      push({
        executionId: execId, companyId: c.id, step: 'enrich',
        workflowName: '03_COMPANY_WORKER', nodeName: 'Enrich company',
        message: c.valueProposition
          ? 'Enriched from Apollo and consolidated with the model. Classified as ' +
            (getIndustryLabel(c.industryCode) || 'unclassified') + '.'
          : 'No source returned the company. Marked as researched with no fields updated, so it is not qualified.',
        usageType: 'tokens', usageAmount: 2400 + (i * 211) % 1900, usageUnit: 'count',
        metadata: { sources: sources },
        createdAt: at(c.researchedAt, '07:12')
      });
    }

    if (c.qualifiedAt) {
      push({
        executionId: execId, companyId: c.id, step: 'qualify',
        workflowName: '03_COMPANY_WORKER', nodeName: 'Qualify lead',
        message: c.isExcluded
          ? 'Scored 0 and disqualified: ' + leadSignalLabel(c.exclusionReason) + '. Not queued for contacts.'
          : 'Scored ' + Math.round(c.icpScore) + ' out of 100 with ' + (c.leadSignals || []).length +
            ' signal' + ((c.leadSignals || []).length === 1 ? '' : 's') + '. ' +
            (c.contactsSearchedAt ? 'Queued for the contact search.' : 'Below the threshold, so no contact search.'),
        usageType: 'tokens', usageAmount: 1900 + (i * 173) % 1500, usageUnit: 'count',
        createdAt: at(c.qualifiedAt, '07:31')
      });
    }

    if (c.contactsSearchedAt) {
      const kept = countDecisionMakers(c.id);
      const analyzed = kept + 3 + (i % 4);
      push({
        executionId: execId, companyId: c.id, step: 'contacts_search',
        workflowName: '04_CONTACTS_WORKER', nodeName: 'Search people',
        message: 'Found ' + analyzed + ' people at the company through Apollo.',
        usageType: 'credits', usageAmount: 1, usageUnit: 'count',
        createdAt: at(c.contactsSearchedAt, '08:04')
      });
      push({
        executionId: execId, companyId: c.id, step: 'contacts_analyze',
        workflowName: '04_CONTACTS_WORKER', nodeName: 'Analyze profiles',
        message: 'Normalised ' + analyzed + ' titles into role codes and kept ' + kept +
          ' as decision maker' + (kept === 1 ? '' : 's') + '; the rest did not qualify.',
        usageType: 'tokens', usageAmount: 320 * analyzed, usageUnit: 'count',
        createdAt: at(c.contactsSearchedAt, '08:09')
      });
      if (kept) {
        push({
          executionId: execId, companyId: c.id, step: 'contacts_reveal',
          workflowName: '04_CONTACTS_WORKER', nodeName: 'Reveal and verify',
          message: 'Revealed ' + kept + ' email' + (kept === 1 ? '' : 's') + ' and verified them with Hunter.',
          usageType: 'credits', usageAmount: kept, usageUnit: 'count',
          createdAt: at(c.contactsSearchedAt, '08:15')
        });
      }
    }
  });

  MOCK_EXECUTION_LOGS.sort(function (a, b) { return parseStamp(b.createdAt) - parseStamp(a.createdAt); });
})();

function getCompanyExecutionLogs(companyId) {
  return MOCK_EXECUTION_LOGS.filter(function (l) { return l.companyId === companyId && !l.vacancyId; });
}

// Actividad de una empresa: los pasos de los flujos, los cambios de etapa y la marca
// de exportación, en una sola línea de lo más reciente a lo más viejo.
const COMPANY_STEP_TITLES = {
  enrich: 'Enriched', qualify: 'Qualified',
  contacts_search: 'Contacts searched', contacts_analyze: 'Profiles analyzed', contacts_reveal: 'Emails revealed'
};

function getCompanyActivity(companyId) {
  return stageEntries(getCompanyHistory(companyId)).sort(byNewest);
}

/* ============================================================================
   SERIE DIARIA DE MÉTRICAS
   Los listados muestran registros uno por uno; el tablero muestra volumen, que es
   otra escala. Esta serie representa lo que el motor produce corriendo a diario:
   el barrido cubre los estados del día, cada aviso se clasifica, y de ahí salen
   empresas y decisores. Los órdenes de magnitud vienen de lo medido en la épica —
   152 ciudades en 50 estados, una página por consulta, y un rendimiento por ciudad
   que va de 13 vacantes útiles en Dallas a 1 en Orlando.
   Es determinista: la misma fecha da siempre el mismo número.
   ============================================================================ */
const DAILY_WINDOW_DAYS = 30;

// Generador reproducible: sin él, cada recarga movería los gráficos y ninguna
// comparación entre dos lecturas de la misma pantalla sería válida.
function seededNoise(seed) {
  let x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

const MOCK_DAILY_METRICS = (function buildDailyMetrics() {
  const rows = [];
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  for (let i = DAILY_WINDOW_DAYS - 1; i >= 0; i--) {
    const d = new Date(today.getTime() - i * 86400000);
    const iso = d.toISOString().slice(0, 10);
    const dow = d.getUTCDay();
    const n = seededNoise(d.getTime() / 86400000);

    // El barrido corre de lunes a viernes: el fin de semana cae a una fracción.
    const weekend = (dow === 0 || dow === 6);
    const base = weekend ? 34 : 168;
    const positions = Math.round(base * (0.78 + n * 0.5));
    // El clasificador da por viable algo más de la mitad de lo que el barrido por
    // posición trae; el barrido por geografía rendía mucho menos.
    const viable = Math.round(positions * (0.49 + seededNoise(d.getTime() / 86400000 + 7) * 0.16));
    // Una empresa aparece varias veces: no hay una empresa nueva por vacante.
    const companies = Math.round(positions * (0.19 + seededNoise(d.getTime() / 86400000 + 13) * 0.07));
    // Solo se buscan contactos de las que superan el umbral, y no todas devuelven.
    const withDm = Math.round(companies * (0.31 + seededNoise(d.getTime() / 86400000 + 23) * 0.14));
    const decisionMakers = Math.round(withDm * (1.4 + seededNoise(d.getTime() / 86400000 + 31) * 0.8));
    const viableCompanies = Math.round(companies * (0.55 + seededNoise(d.getTime() / 86400000 + 41) * 0.18));

    rows.push({
      date: iso, weekend: weekend,
      positions: positions, viablePositions: viable,
      companies: companies, viableCompanies: viableCompanies,
      companiesWithDm: withDm, decisionMakers: decisionMakers
    });
  }
  return rows;
})();

// Recorte de la serie a la ventana pedida, desde el día más viejo al más nuevo.
function dailyMetrics(days) {
  return MOCK_DAILY_METRICS.slice(Math.max(0, MOCK_DAILY_METRICS.length - days));
}

function sumMetric(rows, key) {
  return rows.reduce(function (n, r) { return n + r[key]; }, 0);
}

/* ---- Funnel de agendamiento (public.funnel_events) -------------------------
   El embudo del cold outreach hasta la reserva. Los eventos los escribe el webhook
   de Brevo (entrega, apertura, click) y el backend de la landing (visita, franja,
   reserva). La depuración del tracking demostró que el 98% de los clicks del mes
   ocurre a ≤5 minutos de la entrega —escáneres antispam corporativos—, así que la
   serie separa la interacción humana verificada del tráfico automático.
   `availability_shown` y `visible_error` se registran pero no son etapas: viven en
   el registro de abajo.
   --------------------------------------------------------------------------- */
const BOOKING_FUNNEL_STAGES = [
  { key: 'email_delivered', label: 'Delivered', note: 'Email delivered' },
  { key: 'email_opened', label: 'Opened', note: 'Email opened' },
  { key: 'email_click', label: 'Clicked', note: 'Link to the landing clicked' },
  { key: 'landing_view', label: 'Landing viewed', note: 'Booking page viewed' },
  { key: 'slot_selected', label: 'Slot selected', note: 'Time picked in the calendar' },
  { key: 'booking_confirmed', label: 'Booked', note: 'Meeting booked' }
];

const MOCK_BOOKING_FUNNEL = (function buildBookingFunnel() {
  const rows = [];
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  for (let i = DAILY_WINDOW_DAYS - 1; i >= 0; i--) {
    const d = new Date(today.getTime() - i * 86400000);
    const iso = d.toISOString().slice(0, 10);
    const dow = d.getUTCDay();
    const n = seededNoise(d.getTime() / 86400000 + 101);
    const weekend = (dow === 0 || dow === 6);

    const delivered = weekend ? 0 : Math.round(210 * (0.8 + n * 0.45));
    const opened = Math.round(delivered * (0.28 + seededNoise(d.getTime() / 86400000 + 103) * 0.12));
    // Humanos, ya descontados los escáneres.
    const clicked = Math.round(opened * (0.07 + seededNoise(d.getTime() / 86400000 + 107) * 0.05));
    const automated = Math.round(delivered * (0.21 + seededNoise(d.getTime() / 86400000 + 109) * 0.09));
    const landing = Math.round(clicked * (0.86 + seededNoise(d.getTime() / 86400000 + 113) * 0.12));
    const availability = Math.round(landing * (0.9 + seededNoise(d.getTime() / 86400000 + 127) * 0.09));
    const slot = Math.round(landing * (0.32 + seededNoise(d.getTime() / 86400000 + 131) * 0.2));
    const booked = Math.round(slot * (0.52 + seededNoise(d.getTime() / 86400000 + 137) * 0.3));
    const errors = seededNoise(d.getTime() / 86400000 + 139) > 0.86 ? 1 : 0;

    rows.push({
      date: iso, weekend: weekend,
      email_delivered: delivered, email_opened: opened, email_click: clicked,
      landing_view: landing, availability_shown: availability,
      slot_selected: slot, booking_confirmed: booked,
      automated_clicks: automated, visible_error: errors
    });
  }
  return rows;
})();

function bookingFunnel(days) {
  return MOCK_BOOKING_FUNNEL.slice(Math.max(0, MOCK_BOOKING_FUNNEL.length - days));
}

/* ============================================================================
   20. RELEASE 4 — PROSPECT ENGINE MODULAR (épica PEM, HUPEM-1.1)
   El motor pasa a ser un conjunto de servicios independientes que la
   configuración de cada trigger combina. Esta sección siembra el modelo de
   HUPEM-1.1 —geografía de tres niveles, catálogo de servicios, términos por país,
   triggers, roles de decisor, prompts por país, envíos programados,
   ejecuciones e invocaciones— y completa las entidades de Release 3 con los
   campos nuevos: país y división, trigger, fuentes, estado e historial, salario
   publicado con su moneda y periodo.

   Índice
    20.1 GEOGRAFÍA ............... ENGINE_COUNTRIES, GEO_DIVISIONS, GEO_CITIES, TIMEZONES
    20.2 SERVICIOS ............... ENGINE_STAGES, ENGINE_SERVICES
    20.3 TÉRMINOS POR PAÍS ....... ENGINE_TERMS, POSITION_AREAS
    20.4 TRIGGERS ................ ENGINE_TRIGGERS
    20.5 ROLES DE DECISOR ........ DECISION_ROLES
    20.6 PROMPTS ................. ENGINE_PROMPTS (por país y servicio, con versiones)
    20.7 ENVÍOS DE COLD OUTREACH . OUTREACH_SCHEDULES
    20.8 ENTIDADES NUEVAS ........ empresas, vacantes y decisores de España y de
                                   los países de contratación
    20.9 ESTADO DE LAS ENTIDADES . VACANCY_STATES, COMPANY_STATES, DM_STATES,
                                   seedRelease4 (país, trigger, fuentes, salario)
   20.10 HISTORIAL DE ESTADO ..... ENTITY_HISTORY, getEntityHistory
   20.11 EJECUCIONES ............. ENGINE_EXECUTIONS, getInvocations
   20.12 SOLICITUDES ............. MOCK_REQUESTS (A pedido e Investigación a pedido)
   20.13 ETIQUETAS Y HELPERS ..... countryName, triggerName, serviceName, salary…
   20.14 UBICACIONES ............. locationOf, searchLocations, locationMatches,
                                   locationItems (filtro Locations)

   Estado editable en localStorage: `r4Triggers`, `r4Services`, `r4Terms`,
   `r4Roles`, `r4Prompts`, `r4Outreach`, `r4Requests` (ver engineLoad/engineSave).
   Los valores son de ejemplo: los reales salen del seed de la épica PEM.
   ============================================================================ */

/* ---- 20.1 Geografía: país, división y ciudad ------------------------------ */
// Tres niveles: país, división (estado, provincia, departamento…) y ciudad. Cada
// división y cada ciudad está activa o inactiva; un trigger solo busca en ciudades
// activas. El código de la división incluye el país: US-MA no choca con MA de otro país.
const ENGINE_COUNTRIES = [
  { code: 'US', name: 'United States', divisionLabel: 'State', language: 'English', currency: 'USD', timezone: 'America/New_York', group: 'sales' },
  { code: 'ES', name: 'Spain', divisionLabel: 'Province', language: 'Spanish', currency: 'EUR', timezone: 'Europe/Madrid', group: 'sales' },
  { code: 'CO', name: 'Colombia', divisionLabel: 'Department', language: 'Spanish', currency: 'COP', timezone: 'America/Bogota', group: 'hiring' },
  { code: 'MX', name: 'Mexico', divisionLabel: 'State', language: 'Spanish', currency: 'MXN', timezone: 'America/Mexico_City', group: 'hiring' },
  { code: 'AR', name: 'Argentina', divisionLabel: 'Province', language: 'Spanish', currency: 'ARS', timezone: 'America/Argentina/Buenos_Aires', group: 'hiring' },
  { code: 'PE', name: 'Peru', divisionLabel: 'Department', language: 'Spanish', currency: 'PEN', timezone: 'America/Lima', group: 'hiring' },
  { code: 'PH', name: 'Philippines', divisionLabel: 'Region', language: 'English', currency: 'PHP', timezone: 'Asia/Manila', group: 'hiring' }
];
// Filtro por defecto de los listados: los países donde Solvo vende. Los países de
// contratación siguen siendo vacantes; se ven cambiando el filtro.
const DEFAULT_LIST_COUNTRIES = ['US', 'ES'];
// Zonas horarias que ofrece el selector del país (IANA).
const TIMEZONES = [
  'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles',
  'America/Mexico_City', 'America/Guatemala', 'America/Bogota', 'America/Lima',
  'America/Argentina/Buenos_Aires', 'America/Sao_Paulo', 'America/Santiago',
  'Europe/Madrid', 'Europe/Lisbon', 'Europe/London', 'Africa/Nairobi', 'Africa/Lagos',
  'Asia/Manila', 'Asia/Kolkata'
];

const GEO_DIVISIONS = US_STATES.map(function (s) { return { code: 'US-' + s.code, country: 'US', name: s.name }; }).concat([
  { code: 'ES-M', country: 'ES', name: 'Madrid' }, { code: 'ES-B', country: 'ES', name: 'Barcelona' },
  { code: 'ES-V', country: 'ES', name: 'Valencia' }, { code: 'ES-SE', country: 'ES', name: 'Sevilla' },
  { code: 'ES-BI', country: 'ES', name: 'Bizkaia' }, { code: 'ES-MA', country: 'ES', name: 'Málaga' },
  { code: 'ES-Z', country: 'ES', name: 'Zaragoza' },
  { code: 'CO-DC', country: 'CO', name: 'Bogotá, D.C.' }, { code: 'CO-ANT', country: 'CO', name: 'Antioquia' },
  { code: 'CO-VAC', country: 'CO', name: 'Valle del Cauca' }, { code: 'CO-ATL', country: 'CO', name: 'Atlántico' },
  { code: 'MX-CMX', country: 'MX', name: 'Ciudad de México' }, { code: 'MX-JAL', country: 'MX', name: 'Jalisco' },
  { code: 'MX-NLE', country: 'MX', name: 'Nuevo León' },
  { code: 'AR-C', country: 'AR', name: 'Ciudad Autónoma de Buenos Aires' }, { code: 'AR-X', country: 'AR', name: 'Córdoba' },
  { code: 'AR-S', country: 'AR', name: 'Santa Fe' },
  { code: 'PE-LIM', country: 'PE', name: 'Lima' }, { code: 'PE-ARE', country: 'PE', name: 'Arequipa' },
  { code: 'PH-00', country: 'PH', name: 'National Capital Region' }, { code: 'PH-07', country: 'PH', name: 'Central Visayas' },
  { code: 'PH-11', country: 'PH', name: 'Davao Region' }
]);

// Ciudades del catálogo. Las de la segunda lista están cargadas pero inactivas.
const GEO_CITIES = [
  ['us-miami', 'Miami', 'US-FL'], ['us-tampa', 'Tampa', 'US-FL'], ['us-new-york', 'New York', 'US-NY'],
  ['us-chicago', 'Chicago', 'US-IL'], ['us-austin', 'Austin', 'US-TX'], ['us-dallas', 'Dallas', 'US-TX'],
  ['us-houston', 'Houston', 'US-TX'], ['us-seattle', 'Seattle', 'US-WA'], ['us-boston', 'Boston', 'US-MA'],
  ['us-los-angeles', 'Los Angeles', 'US-CA'], ['us-san-francisco', 'San Francisco', 'US-CA'],
  ['us-philadelphia', 'Philadelphia', 'US-PA'], ['us-atlanta', 'Atlanta', 'US-GA'],
  ['es-madrid', 'Madrid', 'ES-M'], ['es-barcelona', 'Barcelona', 'ES-B'], ['es-valencia', 'Valencia', 'ES-V'],
  ['es-sevilla', 'Sevilla', 'ES-SE'], ['es-bilbao', 'Bilbao', 'ES-BI'], ['es-malaga', 'Málaga', 'ES-MA'],
  ['es-zaragoza', 'Zaragoza', 'ES-Z'],
  ['co-bogota', 'Bogotá', 'CO-DC'], ['co-medellin', 'Medellín', 'CO-ANT'], ['co-cali', 'Cali', 'CO-VAC'],
  ['co-barranquilla', 'Barranquilla', 'CO-ATL'],
  ['mx-cdmx', 'Ciudad de México', 'MX-CMX'], ['mx-guadalajara', 'Guadalajara', 'MX-JAL'], ['mx-monterrey', 'Monterrey', 'MX-NLE'],
  ['ar-buenos-aires', 'Buenos Aires', 'AR-C'], ['ar-cordoba', 'Córdoba', 'AR-X'], ['ar-rosario', 'Rosario', 'AR-S'],
  ['pe-lima', 'Lima', 'PE-LIM'], ['pe-arequipa', 'Arequipa', 'PE-ARE'],
  ['ph-manila', 'Manila', 'PH-00'], ['ph-quezon', 'Quezon City', 'PH-00'], ['ph-cebu', 'Cebu City', 'PH-07'],
  ['ph-davao', 'Davao City', 'PH-11']
].map(function (r) { return { id: r[0], name: r[1], division: r[2], country: r[2].split('-')[0], isActive: true }; }).concat([
  ['us-orlando', 'Orlando', 'US-FL'], ['us-jacksonville', 'Jacksonville', 'US-FL'], ['us-buffalo', 'Buffalo', 'US-NY'],
  ['us-albany', 'Albany', 'US-NY'], ['us-springfield-il', 'Springfield', 'US-IL'], ['us-san-antonio', 'San Antonio', 'US-TX'],
  ['us-fort-worth', 'Fort Worth', 'US-TX'], ['us-el-paso', 'El Paso', 'US-TX'], ['us-spokane', 'Spokane', 'US-WA'],
  ['us-worcester', 'Worcester', 'US-MA'], ['us-san-diego', 'San Diego', 'US-CA'], ['us-sacramento', 'Sacramento', 'US-CA'],
  ['us-san-jose', 'San Jose', 'US-CA'], ['us-pittsburgh', 'Pittsburgh', 'US-PA'], ['us-savannah', 'Savannah', 'US-GA'],
  ['us-phoenix', 'Phoenix', 'US-AZ'], ['us-tucson', 'Tucson', 'US-AZ'], ['us-denver', 'Denver', 'US-CO'],
  ['us-charlotte', 'Charlotte', 'US-NC'], ['us-raleigh', 'Raleigh', 'US-NC'], ['us-nashville', 'Nashville', 'US-TN'],
  ['es-getafe', 'Getafe', 'ES-M'], ['es-alcala', 'Alcalá de Henares', 'ES-M'], ['es-sabadell', 'Sabadell', 'ES-B'],
  ['co-envigado', 'Envigado', 'CO-ANT'], ['co-soledad', 'Soledad', 'CO-ATL'],
  ['mx-zapopan', 'Zapopan', 'MX-JAL'], ['mx-san-pedro', 'San Pedro Garza García', 'MX-NLE'],
  ['ph-makati', 'Makati', 'PH-00'], ['ph-taguig', 'Taguig', 'PH-00']
].map(function (r) { return { id: r[0], name: r[1], division: r[2], country: r[2].split('-')[0], isActive: false }; }));
// Una división está activa cuando tiene al menos una ciudad activa.
GEO_DIVISIONS.forEach(function (d) { d.isActive = GEO_CITIES.some(function (c) { return c.division === d.code && c.isActive; }); });


/* ---- 20.2 Catálogo de servicios ------------------------------------------- */
// Cada servicio cumple una sola tarea y no invoca a otro. Los de vacantes dicen qué
// reciben (input): 'terms', los términos de las posiciones del trigger en sus ciudades
// activas, y resuelve por sí mismo si busca por ciudad, división o país; o 'companies',
// un listado de empresas, que en un trigger programado son los clientes actuales del país. Qué servicios usa un
// trigger, en qué orden y en qué países, lo dice su configuración (20.4).
const ENGINE_STAGES = [
  { key: 'vacancies', label: 'Vacancies', short: 'Vacancies' },
  { key: 'vacancy_analysis', label: 'Vacancy analysis', short: 'Analysis' },
  { key: 'enrichment', label: 'Company enrichment', short: 'Companies' },
  { key: 'company_analysis', label: 'Company analysis', short: 'Analysis' },
  { key: 'decision_makers', label: 'Decision makers', short: 'Decision makers' },
  { key: 'dm_analysis', label: 'Decision-maker analysis', short: 'Analysis' },
  { key: 'email', label: 'Email', short: 'Email' },
  { key: 'phone', label: 'Phone', short: 'Phone' },
  { key: 'outreach', label: 'Cold outreach', short: 'Outreach' }
];
const HIRING_COUNTRIES = ['CO', 'MX', 'AR', 'PE', 'PH'];
// logo: el del proveedor; board y boardLogo: el portal de empleo que consulta, si es otro.
// status: activo, planeado, en evaluación (su POC) o inactivo.
// countries: países donde el servicio está habilitado. Un trigger solo ofrece, en cada
// país, los servicios habilitados en él. Los de una POC pendiente aparecen con los países
// que prueba su POC.
const ALL_ENGINE_COUNTRIES = ['US', 'ES', 'CO', 'MX', 'AR', 'PE', 'PH'];
const ENGINE_SERVICES_SEED = [
  { id: 'svc-indeed', status: 'active', logo: 'oxylabs.png', board: 'Indeed', boardLogo: 'indeed.png', stage: 'vacancies', input: 'terms', name: 'Indeed', provider: 'Oxylabs', unit: 'requests', unitCostUsd: 0.0022, countries: ['US', 'ES', 'CO', 'MX', 'AR', 'PE', 'PH'] },
  { id: 'svc-glassdoor', status: 'evaluation', logo: 'apify.png', board: 'Glassdoor', boardLogo: 'glassdoor.svg', stage: 'vacancies', input: 'terms', name: 'Glassdoor', provider: 'Apify', unit: 'results', unitCostUsd: 0.001, countries: ['US'] },
  { id: 'svc-linkedin', status: 'evaluation', logo: 'apify.png', board: 'LinkedIn', boardLogo: 'linkedin.png', stage: 'vacancies', input: 'terms', name: 'LinkedIn', provider: 'Apify', unit: 'results', unitCostUsd: 0.001, countries: ['US', 'ES'] },
  { id: 'svc-theirstack', status: 'planned', logo: 'theirstack.png', stage: 'vacancies', input: 'terms', name: 'TheirStack', provider: 'TheirStack', unit: 'credits', unitCostUsd: 0.0059, countries: ['US', 'ES'] },
  { id: 'svc-indeed-company', status: 'active', logo: 'oxylabs.png', board: 'Indeed', boardLogo: 'indeed.png', stage: 'vacancies', input: 'companies', name: 'Indeed by company', provider: 'Oxylabs', unit: 'requests', unitCostUsd: 0.0022, countries: ['US', 'ES'] },
  { id: 'svc-linkedin-company', status: 'evaluation', logo: 'apify.png', board: 'LinkedIn', boardLogo: 'linkedin.png', stage: 'vacancies', input: 'companies', name: 'LinkedIn by company', provider: 'Apify', unit: 'results', unitCostUsd: 0.001, countries: ['US', 'ES'] },
  // Un solo servicio de IA para todos los análisis: cada registro usa el prompt de su país y de su uso.
  { id: 'svc-ai', status: 'active', logo: 'openai.png', stage: 'ai', name: 'AI service', provider: 'OpenAI', unit: 'tokens', unitCostUsd: 0.0000006, countries: ALL_ENGINE_COUNTRIES },
  { id: 'svc-apollo-company', status: 'active', logo: 'apollo.png', stage: 'enrichment', name: 'Apollo', provider: 'Apollo', unit: 'credits', unitCostUsd: 0.0, countries: ['US', 'ES'] },
  { id: 'svc-brightdata', status: 'active', logo: 'brightdata.png', stage: 'enrichment', name: 'Bright Data', provider: 'Bright Data', unit: 'records', unitCostUsd: 0.0015, countries: ALL_ENGINE_COUNTRIES },
  { id: 'svc-apollo-people', status: 'active', logo: 'apollo.png', stage: 'decision_makers', name: 'Apollo', provider: 'Apollo', unit: 'credits', unitCostUsd: 0.0, countries: ['US', 'ES'] },
  { id: 'svc-apollo-email', status: 'active', logo: 'apollo.png', stage: 'email', name: 'Apollo', provider: 'Apollo', unit: 'credits', unitCostUsd: 0.0, countries: ['US', 'ES'] },
  { id: 'svc-apollo-phone', status: 'active', logo: 'apollo.png', stage: 'phone', name: 'Apollo and its cascade', provider: 'Apollo', unit: 'credits', unitCostUsd: 0.0, countries: ['US', 'ES'] },
  { id: 'svc-outreach-us', status: 'inactive', logo: 'brevo.png', stage: 'outreach', name: 'Cold email · United States', provider: 'Brevo', unit: 'emails', unitCostUsd: 0.0, countries: ['US'] }
];

/* ---- Estado editable de la configuración ---------------------------------- */
// Settings escribe aquí; borrar las claves r4* devuelve el prototipo al seed.
// Versión del seed: al cambiarla, la configuración guardada en el navegador se
// descarta y se vuelve al seed, para que nadie quede viendo una configuración vieja.
const R4_SEED_VERSION = '14';
(function resetStaleConfig() {
  try {
    if (localStorage.getItem('r4SeedVersion') !== R4_SEED_VERSION) {
      ['r4Triggers', 'r4Services', 'r4Terms', 'r4Roles', 'r4Prompts', 'r4Outreach', 'r4Requests', 'r4CreatedCompanies', 'r4SlotTakes', 'r4Positions', 'r4Geo', 'r4Rules', 'r4ManualRuns']
        .forEach(function (k) { localStorage.removeItem(k); });
      localStorage.setItem('r4SeedVersion', R4_SEED_VERSION);
    }
  } catch (e) { /* sin almacenamiento */ }
})();
function engineLoad(key, seed) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* sin almacenamiento: queda el seed */ }
  return JSON.parse(JSON.stringify(seed));
}
function engineSave(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* sin almacenamiento */ }
}
const ENGINE_SERVICES = ENGINE_SERVICES_SEED;

/* ---- 20.3 Términos por país ----------------------------------------------- */
// El catálogo de posiciones es global (POSITIONS_CATALOG, el actual). Cada término
// pertenece a una sola posición y a un país. Un término nuevo entra inactivo en
// todos los triggers. Las áreas de cada posición son las de HUSPL-13.1.
const POSITION_AREAS = {
  'pos-01': ['finance', 'operations'], 'pos-02': ['operations'], 'pos-03': ['operations'],
  'pos-04': ['operations', 'sales', 'finance'], 'pos-05': ['technology', 'finance', 'operations'],
  'pos-06': ['operations', 'finance'], 'pos-07': ['operations', 'sales'], 'pos-08': ['operations', 'technology'],
  'pos-09': ['human_resources', 'operations', 'finance'], 'pos-10': ['operations'], 'pos-11': ['technology', 'operations'],
  'pos-12': ['sales'], 'pos-13': ['operations', 'sales'], 'pos-14': ['legal', 'operations'],
  'pos-15': ['operations', 'sales', 'finance'], 'pos-16': ['marketing', 'sales'], 'pos-17': ['finance', 'operations'],
  'pos-18': ['operations', 'finance'], 'pos-19': ['operations', 'technology'], 'pos-20': ['operations', 'sales'],
  'pos-21': ['technology']
};
const AREA_LABELS = {
  finance: 'Finance', sales: 'Sales', marketing: 'Marketing', operations: 'Operations',
  human_resources: 'Human resources', technology: 'Technology', legal: 'Legal'
};
const ENGINE_TERMS_SEED = (function buildTerms() {
  const out = [];
  let n = 0;
  function add(positionId, country, text) {
    n += 1;
    out.push({ id: 'term-' + String(n).padStart(3, '0'), positionId: positionId, country: country, text: text });
  }
  POSITIONS_CATALOG.forEach(function (p) { p.terms.forEach(function (t) { add(p.id, 'US', t); }); });
  const byCountry = {
    ES: {
      'pos-01': ['contable', 'administrativo contable', 'gestor de cobros'], 'pos-02': ['auxiliar administrativo', 'asistente de dirección'],
      'pos-04': ['atención al cliente', 'teleoperador'], 'pos-05': ['analista de datos', 'data analyst'],
      'pos-06': ['data entry clerk'], 'pos-09': ['técnico de nóminas', 'talent acquisition', 'recruiter'],
      'pos-12': ['sdr', 'comercial telefónico', 'inside sales'], 'pos-14': ['secretaria jurídica', 'paralegal'],
      'pos-15': ['técnico de tráfico', 'jefe de tráfico'], 'pos-16': ['community manager', 'marketing specialist'],
      'pos-19': ['project manager'], 'pos-21': ['desarrollador', 'programador', 'qa engineer']
    },
    CO: { 'pos-01': ['auxiliar contable', 'analista contable'], 'pos-04': ['asesor de servicio al cliente', 'agente bilingüe'], 'pos-21': ['desarrollador de software'] },
    MX: { 'pos-01': ['auxiliar contable', 'analista contable'], 'pos-04': ['ejecutivo de atención a clientes'], 'pos-05': ['analista de datos'] },
    AR: { 'pos-01': ['liquidación de sueldos', 'analista contable'], 'pos-21': ['desarrollador full stack'] },
    PE: { 'pos-01': ['asistente contable'], 'pos-04': ['asesor de atención al cliente'] },
    GT: { 'pos-04': ['agente de call center bilingüe'] },
    KE: { 'pos-04': ['customer service representative'], 'pos-21': ['software developer'] },
    PH: { 'pos-01': ['accounting assistant', 'bookkeeper'], 'pos-02': ['virtual assistant'], 'pos-04': ['customer service representative', 'call center agent'] }
  };
  Object.keys(byCountry).forEach(function (c) {
    Object.keys(byCountry[c]).forEach(function (pid) { byCountry[c][pid].forEach(function (t) { add(pid, c, t); }); });
  });
  return out;
})();
const ENGINE_TERMS = engineLoad('r4Terms', ENGINE_TERMS_SEED);

/* ---- 20.4 Triggers -------------------------------------------------------- */
// Dos tipos de trigger:
// · Programado (kind 'scheduled'): lo crea el administrador. Lo que busca lo dicen sus
//   servicios de vacantes: los de términos buscan sus posiciones en las ciudades activas
//   (searchBy 'terms'); los de empresas, las vacantes de los clientes actuales de sus
//   países (searchBy 'company'). Un trigger usa servicios de un solo tipo.
// · A pedido (kind 'request'): es del sistema, uno por cada botón del front que lo invoca
//   (entryPoint). No se crea ni se borra; arranca de lo que envía su botón.
// Ningún trigger elige ciudades ni términos: usa los activos de Geography y de Positions &
// terms, incluidos los que se activen después. Los servicios se configuran por etapa y por
// país: en vacantes corren todos a la vez; en empresas, decisores, correo y teléfono hay una
// sola cadena por país, en cascada; la condición para pasar al siguiente la fija la etapa
// (empresas: no la encontró o le falta dominio, tamaño o industria; el resto: no lo encontró). Una etapa exige
// la anterior. La hora es la local de cada país (timezone null) o la de una zona elegida.
const WEEKDAYS = [
  { key: 'mon', short: 'Mon' }, { key: 'tue', short: 'Tue' }, { key: 'wed', short: 'Wed' },
  { key: 'thu', short: 'Thu' }, { key: 'fri', short: 'Fri' }, { key: 'sat', short: 'Sat' }, { key: 'sun', short: 'Sun' }
];
const PASS_CONDITIONS = {
  not_found: 'Not found',
  missing_essential: 'Not found or missing domain, size or industry'
};
// Etapas que se configuran en un trigger, en orden. Cada una exige la anterior; el
// análisis de IA sigue a su etapa y no se configura.
const TRIGGER_SERVICE_STAGES = ['vacancies', 'enrichment', 'decision_makers', 'email', 'phone'];
const CASCADE_STAGES = ['enrichment', 'decision_makers', 'email', 'phone'];
// Botones del front que invocan a los triggers a pedido. Un trigger a pedido nuevo
// necesita su propia HU con el botón que lo invoca.
const TRIGGER_ENTRY_POINTS = {
  search_positions: { label: 'Search Positions', where: 'Prospects, Open Positions and the company record', sends: 'A company and, optionally, positions and cities.', searchBy: 'both' },
  run_research: { label: 'Run research', where: 'Company record', sends: 'A company. It does not search openings.', searchBy: 'none' }
};
const ENGINE_TRIGGERS_SEED = (function buildTriggers() {
  const wk = ['mon', 'tue', 'wed', 'thu', 'fri'];
  const cascade = function (ids, firstPass) { return ids.map(function (id, i) { return { serviceId: id, pass: i === ids.length - 1 ? null : (firstPass || 'not_found') }; }); };
  // Servicios de un país: vacantes (todos corren) y etapas en cascada.
  function svc(vac, opts) {
    opts = opts || {};
    return {
      vacancies: vac || [],
      enrichment: opts.enrichment ? cascade(opts.enrichment, 'missing_essential') : [],
      decision_makers: opts.dm ? cascade(opts.dm) : [],
      email: opts.email ? cascade(opts.email) : [],
      phone: opts.phone ? cascade(opts.phone) : []
    };
  }
  // Posiciones de cada trigger: las elige el trigger en su pestaña Positions, para poder apuntar a
  // mercados distintos. Una posición nueva del catálogo entra sin elegir en todos.
  const allPositions = POSITIONS_CATALOG.map(function (p) { return p.id; });
  const hiringPositions = allPositions.filter(function (id) {
    return ENGINE_TERMS_SEED.some(function (x) { return x.positionId === id && HIRING_COUNTRIES.indexOf(x.country) >= 0; });
  });
  const fullChain = { enrichment: ['svc-apollo-company', 'svc-brightdata'], dm: ['svc-apollo-people'], email: ['svc-apollo-email'], phone: ['svc-apollo-phone'] };
  return [
    {
      id: 'trg-new-clients', name: 'New clients', description: 'Companies that are not clients yet, detected by the positions Solvo fills.',
      kind: 'scheduled', entryPoint: null, searchBy: 'terms',
      activation: { mode: 'cron', days: wk.slice(), time: '01:00', timezone: null }, windowDays: 1,
      countries: ['US', 'ES'], positionIds: allPositions.slice(),
      services: { US: svc(['svc-indeed'], fullChain), ES: svc(['svc-indeed'], fullChain) },
      isActive: true, requestable: false
    },
    {
      id: 'trg-current-clients', name: 'Current clients', description: 'Every new opening of the client companies. The Sales Rep of the account only gets the viable ones.',
      kind: 'scheduled', entryPoint: null, searchBy: 'company',
      activation: { mode: 'cron', days: wk.slice(), time: '01:00', timezone: null }, windowDays: 1,
      countries: ['US'],
      services: { US: svc(['svc-indeed-company', 'svc-linkedin-company']) },
      isActive: true, requestable: false
    },
    {
      id: 'trg-on-demand', name: 'On demand', description: 'The openings of one company, requested from Search Positions, optionally narrowed to some positions and cities.',
      kind: 'request', entryPoint: 'search_positions', searchBy: 'both',
      activation: { mode: 'request' }, windowDays: 1,
      countries: ['US', 'ES', 'CO', 'MX', 'AR', 'PE', 'PH'], positionIds: allPositions.slice(),
      services: { US: svc(['svc-indeed']), ES: svc(['svc-indeed']), CO: svc(['svc-indeed']), MX: svc(['svc-indeed']), AR: svc(['svc-indeed']), PE: svc(['svc-indeed']), PH: svc(['svc-indeed']) },
      isActive: true, requestable: true
    },
    {
      id: 'trg-research', name: 'On-demand research', description: 'Research of one company requested from its record: enrichment, qualification and, if asked, decision makers.',
      kind: 'request', entryPoint: 'run_research', searchBy: 'none',
      activation: { mode: 'request' }, windowDays: null,
      countries: ['US', 'ES'],
      services: { US: svc([], fullChain), ES: svc([], fullChain) },
      isActive: true, requestable: true
    },
    {
      id: 'trg-hiring-countries', name: 'Hiring countries', description: 'Openings in the countries where Solvo sources and hires talent, to know each market.',
      kind: 'scheduled', entryPoint: null, searchBy: 'terms',
      activation: { mode: 'cron', days: wk.slice(), time: '01:00', timezone: null }, windowDays: 1,
      countries: HIRING_COUNTRIES.slice(), positionIds: hiringPositions,
      services: { CO: svc(['svc-indeed']), MX: svc(['svc-indeed']), AR: svc(['svc-indeed']), PE: svc(['svc-indeed']), PH: svc(['svc-indeed']) },
      isActive: false, requestable: false
    }
  ];
})();
const ENGINE_TRIGGERS = engineLoad('r4Triggers', ENGINE_TRIGGERS_SEED);

/* ---- 20.5 Roles de decisor (public.decision_role_catalog, extendido) ------ */
// El nivel sale del rol, no del tamaño de la empresa. Los de dirección general
// aplican a todas las áreas. Los niveles de owner_founder, coo, vp_operations y
// director_operations son de ejemplo: están pendientes de fijar.
const DECISION_ROLES_SEED = [
  { code: 'ceo', label: 'CEO', level: 1, general: true, areas: [], titles: ['ceo', 'chief executive officer'], sendsEmail: true, findsPhone: true },
  { code: 'president', label: 'President', level: 1, general: true, areas: [], titles: ['president'], sendsEmail: true, findsPhone: true },
  { code: 'chairman', label: 'Chairman', level: 1, general: true, areas: [], titles: ['chairman', 'chairwoman', 'board chair'], sendsEmail: false, findsPhone: false },
  { code: 'owner_founder', label: 'Owner / Founder', level: 1, general: true, areas: [], titles: ['owner', 'founder', 'co-founder'], sendsEmail: true, findsPhone: true },
  { code: 'managing_director', label: 'Managing Director', level: 2, general: true, areas: [], titles: ['managing director', 'managing partner'], sendsEmail: true, findsPhone: false },
  { code: 'executive_director', label: 'Executive Director', level: 2, general: true, areas: [], titles: ['executive director'], sendsEmail: true, findsPhone: false },
  { code: 'cfo', label: 'CFO', level: 1, general: false, areas: ['finance'], titles: ['cfo', 'chief financial officer'], sendsEmail: true, findsPhone: true },
  { code: 'cro', label: 'CRO', level: 1, general: false, areas: ['sales', 'marketing'], titles: ['cro', 'chief revenue officer'], sendsEmail: true, findsPhone: false },
  { code: 'vp_sales', label: 'VP Sales', level: 1, general: false, areas: ['sales'], titles: ['vp sales', 'vice president of sales'], sendsEmail: true, findsPhone: false },
  { code: 'coo', label: 'COO', level: 1, general: false, areas: ['operations'], titles: ['coo', 'chief operating officer'], sendsEmail: true, findsPhone: true },
  { code: 'vp_operations', label: 'VP Operations', level: 2, general: false, areas: ['operations'], titles: ['vp operations', 'vice president of operations'], sendsEmail: true, findsPhone: false },
  { code: 'director_operations', label: 'Director of Operations', level: 2, general: false, areas: ['operations'], titles: ['director of operations', 'operations director'], sendsEmail: true, findsPhone: false },
  { code: 'cto', label: 'CTO', level: 1, general: false, areas: ['technology'], titles: ['cto', 'chief technology officer'], sendsEmail: true, findsPhone: false }
];
const DECISION_ROLES = engineLoad('r4Roles', DECISION_ROLES_SEED);
function decisionRole(code) { return DECISION_ROLES.find(function (r) { return r.code === code; }) || null; }

/* ---- 20.6 Prompts por país y servicio ------------------------------------ */
// Cada prompt es de un país y de un servicio de análisis. Un país puede tener varios
// prompts del mismo servicio: el servicio elige por su nombre los que usa. Cada guardado
// deja una versión (versions: texto, modelo, quién y cuándo); restaurar una vieja crea una
// versión nueva con su contenido. Si un servicio procesa algo de un país sin prompts suyos,
// ese registro queda con error.
// Usos de un prompt: qué analiza el servicio de IA con él.
const PROMPT_USES = [{ id: 'vacancies', name: 'Vacancies' }, { id: 'companies', name: 'Companies' }, { id: 'decision_makers', name: 'Decision makers' }];
const ENGINE_PROMPTS_SEED = (function buildPrompts() {
  const out = [];
  ENGINE_COUNTRIES.forEach(function (c, ci) {
    const sales = c.group === 'sales';
    const list = [
      { use: 'vacancies', name: 'Remote viability',
        text: 'Normalize the posting from ' + c.name + ' (' + c.language + '): map it to a catalog position, read the location, modality, seniority, languages and up to 10 skills. When the posting states a salary, keep it in its currency (' + c.currency + ') with its period: hour, day, week, month or year. Decide whether the role can be filled with remote talent and give your confidence and reason.' },
      { use: 'companies', name: 'Company consolidation',
        text: 'Merge the company data from every source into one record, verify it is the company that published the opening and classify its type: direct employer, staffing agency or government.' },
      { use: 'companies', name: 'ICP qualification',
        text: 'Score the company from 0 to 100 against the ' + c.name + ' ICP, list the signals behind the score, write a short summary and decide whether it qualifies.' }
    ];
    if (sales) list.push({ use: 'decision_makers', name: 'Role assignment',
      text: 'Assign each person a role from the decision-maker roles table and its level. Discard people outside the areas of the company openings, unless the role is general management.' });
    list.forEach(function (p, pi) {
      const version = 1 + ((ci + pi * 2) % 4), updatedDays = 3 + ((ci * 3 + pi * 5) % 24);
      // Versiones anteriores: el texto fue creciendo por partes; la primera usó otro modelo.
      const parts = p.text.split(/(?<=[.:,;])\s+/);
      const versions = [];
      for (let v = 1; v <= version; v += 1) {
        const keep = Math.max(1, parts.length - (version - v) * 2);
        const text = v === version ? p.text : parts.slice(0, keep).join(' ').replace(/[,:;]$/, '.');
        versions.push({ version: v, text: text, model: v === 1 && version > 2 ? 'gpt-4o-mini' : 'gpt-4.1-mini',
          savedDays: updatedDays + (version - v) * 9, savedBy: v % 2 ? 'uuid-staff-005' : 'uuid-staff-010' });
      }
      out.push({ id: 'prm-' + c.code.toLowerCase() + '-' + (pi + 1), country: c.code, use: p.use, name: p.name,
        model: 'gpt-4.1-mini', text: p.text, version: version, updatedDays: updatedDays, updatedBy: versions[version - 1].savedBy, versions: versions });
    });
  });
  return out;
})();
const ENGINE_PROMPTS = engineLoad('r4Prompts', ENGINE_PROMPTS_SEED);
function promptsOf(country, use) {
  return ENGINE_PROMPTS.filter(function (p) { return p.country === country && (!use || p.use === use); });
}


/* ---- 20.7 Envíos programados de cold outreach ----------------------------- */
// Cada servicio de cold outreach recibe un listado de leads ya filtrado.
const OUTREACH_SCHEDULES_SEED = [
  {
    id: 'out-us-email', name: 'Cold email · United States', serviceId: 'svc-outreach-us', days: ['mon', 'tue', 'wed', 'thu', 'fri'],
    filter: { companyCountries: ['US'], companyStates: ['qualified'], onlyRolesWithEmail: true, notContacted: true },
    isActive: true, lastRunDays: 0, lastCount: 50
  }
];
const OUTREACH_SCHEDULES = engineLoad('r4Outreach', OUTREACH_SCHEDULES_SEED);

/* ---- 20.8 Entidades nuevas: España y países de contratación --------------- */
(function seedRelease4Entities() {
  function daysAgoStr(n) { return new Date(Date.now() - n * 86400000).toISOString().slice(0, 10); }
  function hoursAgoIso(h) { return new Date(Date.now() - h * 3600000).toISOString(); }
  const base = { lastContactedAt: null, lastScrapedAt: null, salesPitch: null, pipelineStage: 'lead', type: 'prospect', coordinatorId: null, lastExportedBy: null, lastExportedAt: null, exportCount: 0, linkedinId: null, indeedId: null, linkedinUrl: null, indeedUrl: null };
  function company(o) { MOCK_COMPANIES.push(Object.assign({}, base, o)); }
  // España: llegan por Clientes nuevos y pasan por todas las etapas.
  company({ id: 'comp-101', name: 'Grupo Lumen Servicios', industry: 'Servicios profesionales', industryCode: 'professional_services', location: 'Madrid, Madrid', countryCode: 'ES', divisionCode: 'ES-M', city: 'Madrid', website: 'https://lumenservicios.es', phone: '+34 910 555 210', sizeEmployees: 240, revenueUsd: '38000000', yearFounded: '2006', icpScore: 71, leadSignals: ['multiple_openings', 'repeated_posting'], qualifiedAt: daysAgoStr(1), researchedAt: daysAgoStr(1), lastResearchAt: daysAgoStr(1), isResearched: true, contactsSearchedAt: daysAgoStr(1), isExcluded: false, exclusionReason: null, leadSummary: 'Madrid back-office services firm for insurers and utilities. Hires payroll and accounting staff every quarter and runs its own customer care desk.', valueProposition: 'Outsourced administrative, payroll and customer-care operations for mid-size insurers and utilities in Spain.', strengthsDifferentiators: 'Long contracts with regional insurers; bilingual Spanish–English desk.', remoteViable: true, comercialId: 'uuid-staff-002', sdrId: 'uuid-staff-006', createdAt: daysAgoStr(2), contactsCount: 0 });
  company({ id: 'comp-102', name: 'Nexa Logística', industry: 'Logística', industryCode: 'logistics_transportation', location: 'Barcelona, Barcelona', countryCode: 'ES', divisionCode: 'ES-B', city: 'Barcelona', website: 'https://nexalogistica.com', phone: '+34 932 555 118', sizeEmployees: 95, revenueUsd: null, yearFounded: '2014', icpScore: null, leadSignals: [], qualifiedAt: null, researchedAt: daysAgoStr(0), lastResearchAt: daysAgoStr(0), isResearched: true, contactsSearchedAt: null, isExcluded: false, exclusionReason: null, industryMissing: false, leadSummary: null, remoteViable: true, comercialId: null, sdrId: null, createdAt: daysAgoStr(0), contactsCount: 0 });
  // Países de contratación: la empresa se guarda siempre (también la confidencial), se
  // enriquece y se analiza. Andes ya pasó por Bright Data; las demás
  // llegaron en las últimas horas y siguen detectadas.
  company({ id: 'comp-201', name: 'Andes Contact Center', industry: 'BPO', industryCode: 'professional_services', location: 'Bogotá, Bogotá, D.C.', countryCode: 'CO', divisionCode: 'CO-DC', city: 'Bogotá', website: 'https://andescontact.co', sizeEmployees: 420, icpScore: null, leadSignals: [], isResearched: true, researchedAt: daysAgoStr(0), isExcluded: false, remoteViable: true, comercialId: null, sdrId: null, createdAt: daysAgoStr(1), contactsCount: 0 });
  company({ id: 'comp-202', name: 'Pacífica BPO', industry: '', industryCode: null, location: 'Makati, National Capital Region', countryCode: 'PH', divisionCode: 'PH-00', city: null, website: null, sizeEmployees: null, icpScore: null, leadSignals: [], isResearched: false, researchedAt: null, isExcluded: false, remoteViable: true, comercialId: null, sdrId: null, createdAt: daysAgoStr(2), contactsCount: 0 });
  company({ id: 'comp-203', name: 'Grupo Ferrara', industry: '', industryCode: null, location: 'Ciudad de México, Ciudad de México', countryCode: 'MX', divisionCode: 'MX-CMX', city: 'Ciudad de México', website: null, sizeEmployees: null, icpScore: null, leadSignals: [], isResearched: false, researchedAt: null, isExcluded: false, remoteViable: true, comercialId: null, sdrId: null, createdAt: daysAgoStr(3), contactsCount: 0 });
  company({ id: 'comp-204', name: 'Visayas Software Labs', industry: '', industryCode: null, location: 'Cebu City, Central Visayas', countryCode: 'PH', divisionCode: 'PH-07', city: 'Cebu City', website: null, sizeEmployees: null, icpScore: null, leadSignals: [], isResearched: false, researchedAt: null, isExcluded: false, remoteViable: true, comercialId: null, sdrId: null, createdAt: daysAgoStr(4), contactsCount: 0 });
  company({ id: 'comp-205', name: 'Córdoba Dev Studio', industry: '', industryCode: null, location: 'Córdoba, Córdoba', countryCode: 'AR', divisionCode: 'AR-X', city: 'Córdoba', website: null, sizeEmployees: null, icpScore: null, leadSignals: [], isResearched: false, researchedAt: null, isExcluded: false, remoteViable: true, comercialId: null, sdrId: null, createdAt: daysAgoStr(5), contactsCount: 0 });

  MOCK_CONTACTS.push(
    { id: 'ct-101', companyId: 'comp-101', fullName: 'Lucía Fernández', position: 'Directora General', department: 'executive', seniorityLevel: 'c_suite', email: 'lucia.fernandez@lumenservicios.es', phone: '+34 610 555 301', linkedinUrl: 'https://linkedin.com/in/luciafernandez', roleCode: 'ceo', decisionLevel: 1, emailVerification: 'valid', analyzedAt: daysAgoStr(1), createdAt: daysAgoStr(1) },
    { id: 'ct-102', companyId: 'comp-101', fullName: 'Javier Ortega', position: 'Director Financiero', department: 'finance', seniorityLevel: 'c_suite', email: 'j.ortega@lumenservicios.es', phone: null, linkedinUrl: 'https://linkedin.com/in/javierortega', roleCode: 'cfo', decisionLevel: 1, emailVerification: 'accept_all', analyzedAt: daysAgoStr(1), createdAt: daysAgoStr(1) },
    { id: 'ct-103', companyId: 'comp-101', fullName: 'Marta Ruiz', position: 'Directora de Operaciones', department: 'operations', seniorityLevel: 'c_suite', email: null, phone: null, linkedinUrl: 'https://linkedin.com/in/martaruiz', roleCode: 'coo', decisionLevel: 1, emailVerification: null, analyzedAt: daysAgoStr(0), createdAt: daysAgoStr(0) },
    { id: 'ct-104', companyId: 'comp-101', fullName: 'Andrés Molina', position: 'Presidente del Consejo', department: 'executive', seniorityLevel: 'c_suite', email: null, phone: null, linkedinUrl: 'https://linkedin.com/in/andresmolina', roleCode: 'chairman', decisionLevel: 1, emailVerification: null, analyzedAt: daysAgoStr(1), createdAt: daysAgoStr(1) },
    { id: 'ct-105', companyId: 'comp-101', fullName: 'Carmen Vidal', position: 'Directora Comercial', department: 'sales', seniorityLevel: 'director', email: null, phone: null, linkedinUrl: 'https://linkedin.com/in/carmenvidal', roleCode: 'vp_sales', decisionLevel: 1, emailVerification: null, dmResult: 'discarded', discardReason: 'No email found for this person.', analyzedAt: daysAgoStr(1), createdAt: daysAgoStr(1) }
  );

  const vbase = { status: 'detected', comercialId: null, comercialType: null, sdrId: null, sdrType: null, lastExportedBy: null, lastExportedAt: null, exportCount: 0, aiSignals: [], salary: null };
  function vacancy(o) {
    const v = Object.assign({}, vbase, o);
    const ts = hoursAgoIso(o.hoursAgo);
    v.detectedAtTs = ts; v.detectedAt = ts.slice(0, 10); v.publishedDate = daysAgoStr(Math.ceil(o.hoursAgo / 24) + 1);
    delete v.hoursAgo;
    if (v.comercialId || v.sdrId) v.assignmentUpdatedAt = formatStamp(ts);
    MOCK_VACANCIES.push(v);
  }
  vacancy({ id: 'vac-101', title: 'Técnico de nóminas', companyId: 'comp-101', positionId: 'pos-09', searchText: 'técnico de nóminas', sourcePortal: 'indeed', countryCode: 'ES', divisionCode: 'ES-M', cityId: 'es-madrid', location: 'Madrid', workModality: 'hybrid', jobUrl: 'https://es.indeed.com/viewjob?jk=4c1e90ab77d2f310', remoteViable: true, aiConfidence: 0.88, aiReasons: ['Payroll runs on A3Nom and the posting allows two remote days; nothing requires a fixed presence.'], salaryPublished: { min: 26000, max: 30000, currency: 'EUR', period: 'year' }, salaryMinUsd: 28080, salaryMaxUsd: 32400, languages: ['Spanish', 'English'], seniorityLevel: 'mid', department: 'Human Resources', skills: 'Payroll, A3Nom, Social security', description: 'Gestión de nóminas, seguros sociales y finiquitos para una plantilla de 240 personas.', triggerIds: ['trg-new-clients'], comercialId: 'uuid-staff-002', comercialType: 'inherited', sdrId: 'uuid-staff-006', sdrType: 'inherited', hoursAgo: 30 });
  vacancy({ id: 'vac-102', title: 'Administrativo contable', companyId: 'comp-101', positionId: 'pos-01', searchText: 'administrativo contable', sourcePortal: 'indeed', countryCode: 'ES', divisionCode: 'ES-M', cityId: 'es-madrid', location: 'Madrid', workModality: 'onsite', jobUrl: 'https://es.indeed.com/viewjob?jk=9b2d01fe34a7c615', remoteViable: true, aiConfidence: 0.81, aiReasons: ['Ledger and invoicing work in SAP Business One; the office presence is a preference, not a requirement.'], salaryPublished: { min: 1800, max: 2100, currency: 'EUR', period: 'month' }, salaryMinUsd: 23328, salaryMaxUsd: 27216, languages: ['Spanish'], seniorityLevel: 'entry', department: 'Finance', skills: 'SAP Business One, Invoicing, Reconciliation', description: 'Registro contable, conciliaciones bancarias y facturación de clientes.', triggerIds: ['trg-new-clients'], comercialId: 'uuid-staff-002', comercialType: 'inherited', sdrId: 'uuid-staff-006', sdrType: 'inherited', hoursAgo: 28 });
  vacancy({ id: 'vac-103', title: 'Técnico de tráfico', companyId: 'comp-102', positionId: 'pos-15', searchText: 'técnico de tráfico', sourcePortal: 'indeed', countryCode: 'ES', divisionCode: 'ES-B', cityId: 'es-barcelona', location: 'Barcelona', workModality: 'onsite', jobUrl: 'https://es.indeed.com/viewjob?jk=51aa9c3e0f8b2d47', remoteViable: true, aiConfidence: 0.74, aiReasons: ['Route planning and carrier coordination run on a TMS; the role does not handle goods.'], salaryPublished: null, salaryMinUsd: null, salaryMaxUsd: null, languages: ['Spanish', 'Catalan'], seniorityLevel: 'mid', department: 'Operations', skills: 'TMS, Route planning', description: 'Planificación de rutas y coordinación con transportistas nacionales.', triggerIds: ['trg-new-clients'], hoursAgo: 6 });
  vacancy({ id: 'vac-201', title: 'Asesor de servicio al cliente bilingüe', companyId: 'comp-201', positionId: 'pos-04', searchText: 'asesor de servicio al cliente', sourcePortal: 'indeed', countryCode: 'CO', divisionCode: 'CO-DC', cityId: 'co-bogota', location: 'Bogotá', workModality: 'onsite', jobUrl: 'https://co.indeed.com/viewjob?jk=3f1a9c27e8b4d051', remoteViable: true, aiConfidence: 0.9, aiReasons: ['Inbound English support for a US client over voice and chat.'], salaryPublished: { min: 3200000, max: 3800000, currency: 'COP', period: 'month' }, salaryMinUsd: 9600, salaryMaxUsd: 11400, languages: ['Spanish', 'English'], seniorityLevel: 'entry', department: 'Customer Service', skills: 'English C1, CRM, Chat support', description: 'Atención de clientes de EE. UU. por voz y chat en inglés.', triggerIds: ['trg-hiring-countries'], hoursAgo: 9 });
  vacancy({ id: 'vac-202', title: 'Customer Service Representative', companyId: 'comp-202', positionId: 'pos-04', searchText: 'customer service representative', sourcePortal: 'indeed', countryCode: 'PH', divisionCode: 'PH-00', cityId: 'ph-makati', location: 'Makati', workModality: 'onsite', jobUrl: 'https://ph.indeed.com/viewjob?jk=0e7b5c11d9a4f862', remoteViable: true, aiConfidence: 0.93, aiReasons: ['Voice support for a US healthcare account; fully systems-based.'], salaryPublished: { min: 25000, max: 30000, currency: 'PHP', period: 'month' }, salaryMinUsd: 5200, salaryMaxUsd: 6240, languages: ['English'], seniorityLevel: 'entry', department: 'Customer Service', skills: 'Voice support, Healthcare accounts', description: 'Handle inbound calls for a US healthcare provider.', triggerIds: ['trg-hiring-countries'], hoursAgo: 40 });
  vacancy({ id: 'vac-203', title: 'Analista contable', companyId: 'comp-203', positionId: 'pos-01', searchText: 'analista contable', sourcePortal: 'indeed', countryCode: 'MX', divisionCode: 'MX-CMX', cityId: 'mx-cdmx', location: 'Ciudad de México', workModality: 'hybrid', jobUrl: 'https://mx.indeed.com/viewjob?jk=8b21d04c6e9a7f32', remoteViable: true, aiConfidence: 0.85, aiReasons: ['Month-end close and reconciliations on CONTPAQi; hybrid by choice.'], salaryPublished: { min: 18000, max: 22000, currency: 'MXN', period: 'month' }, salaryMinUsd: 11900, salaryMaxUsd: 14540, languages: ['Spanish'], seniorityLevel: 'mid', department: 'Finance', skills: 'CONTPAQi, Month-end close', description: 'Cierre contable mensual, conciliaciones y declaraciones.', triggerIds: ['trg-hiring-countries'], hoursAgo: 55 });
  vacancy({ id: 'vac-204', title: 'Software Developer', companyId: 'comp-204', positionId: 'pos-21', searchText: 'software developer', sourcePortal: 'indeed', countryCode: 'PH', divisionCode: 'PH-07', cityId: 'ph-cebu', location: 'Cebu City', workModality: 'remote', jobUrl: 'https://ph.indeed.com/viewjob?jk=5a8d2e71c4b09f13', remoteViable: true, aiConfidence: 0.95, aiReasons: ['Fully remote product team.'], salaryPublished: { min: 60000, max: 85000, currency: 'PHP', period: 'month' }, salaryMinUsd: 12480, salaryMaxUsd: 17680, languages: ['English'], seniorityLevel: 'mid', department: 'Engineering', skills: 'Python, Django, PostgreSQL', description: 'Build payment features for a Southeast Asian fintech.', triggerIds: ['trg-hiring-countries'], hoursAgo: 70 });
  vacancy({ id: 'vac-205', title: 'Desarrollador full stack', companyId: 'comp-205', positionId: 'pos-21', searchText: 'desarrollador full stack', sourcePortal: 'linkedin', countryCode: 'AR', divisionCode: 'AR-X', cityId: 'ar-cordoba', location: 'Córdoba', workModality: 'remote', jobUrl: 'https://www.linkedin.com/jobs/view/3912003571', remoteViable: true, aiConfidence: 0.91, aiReasons: ['Remote-first studio working for US clients.'], salaryPublished: { min: 1800, max: 2400, currency: 'USD', period: 'month' }, salaryMinUsd: 21600, salaryMaxUsd: 28800, languages: ['Spanish', 'English'], seniorityLevel: 'senior', department: 'Engineering', skills: 'React, Node.js, AWS', description: 'Desarrollo de producto para clientes de EE. UU., en dólares.', triggerIds: ['trg-hiring-countries'], hoursAgo: 96 });
  vacancy({ id: 'vac-206', title: 'Agente de call center bilingüe', companyId: 'comp-201', positionId: 'pos-04', searchText: 'agente de call center bilingüe', sourcePortal: 'indeed', countryCode: 'CO', divisionCode: 'CO-ANT', cityId: 'co-medellin', location: 'Medellín', workModality: 'onsite', jobUrl: 'https://co.indeed.com/viewjob?jk=77c0e2b5a1d83e94', remoteViable: false, aiConfidence: 0.78, aiReasons: ['Requires on-site badge access for a regulated bank account.'], salaryPublished: { min: 2600000, max: null, currency: 'COP', period: 'month' }, salaryMinUsd: 7800, salaryMaxUsd: null, languages: ['Spanish', 'English'], seniorityLevel: 'entry', department: 'Customer Service', skills: 'English B2, Banking', description: 'Atención bilingüe para un banco, en sede.', triggerIds: ['trg-hiring-countries'], hoursAgo: 20 });
})();

/* ---- 20.9 Estado de las entidades ----------------------------------------- */
// Un estado único por entidad, con el historial de los triggers que la trajeron.
// Los estados que escribe el motor: el análisis pasa la vacante de detected a viable o discarded.
const VACANCY_STATES = {
  detected: { label: 'Detected', tone: 'neutral' },
  viable: { label: 'Viable', tone: 'success' },
  discarded: { label: 'Discarded', tone: 'danger' }
};
// Solo las empresas que el motor enlazó tienen estado. Las históricas de n8n y las creadas en
// la plataforma quedan sin estado ni tipo: no se deducen de los datos de SPL.
const COMPANY_STATES = {
  detected: { label: 'Detected', tone: 'neutral', note: 'Not enriched yet.' },
  enriched: { label: 'Enriched', tone: 'info', note: 'With domain, size and industry.' },
  missing_data: { label: 'Missing data', tone: 'warning', note: 'Missing domain, size or industry.' },
  not_found: { label: 'Not found', tone: 'warning', note: 'No provider found the company.' },
  qualified: { label: 'Qualified', tone: 'success', note: 'Fits the ICP of its country.' },
  not_qualified: { label: 'Not qualified', tone: 'neutral', note: 'ICP score below the threshold of its country.' },
  excluded: { label: 'Excluded', tone: 'danger', note: 'A staffing agency, a government entity, a nonprofit or a company with more than 500 employees.' }
};
const DM_STATES = {
  found: { label: 'Found', tone: 'neutral' },
  analyzed: { label: 'Analyzed', tone: 'neutral' },
  not_selected: { label: 'Not selected', tone: 'neutral' },
  with_contact: { label: 'With contact', tone: 'success' },
  discarded: { label: 'Discarded', tone: 'danger' },
  contacted: { label: 'Contacted', tone: 'info' }
};
const COMPANY_TYPES = {
  direct_employer: 'Direct employer', staffing_agency: 'Staffing agency', government: 'Government', nonprofit: 'Nonprofit'
};
// Motivo de exclusión que deja el análisis de empresas (exclusion_reason de los prompts).
const EXCLUSION_REASONS = {
  staffing_agency: 'Staffing agency', government: 'Government entity', government_entity: 'Government entity',
  nonprofit: 'Nonprofit', over_500_employees: 'More than 500 employees'
};
function exclusionLabel(code) { return EXCLUSION_REASONS[code] || leadSignalLabel(code); }
// Empresas que el motor enlazó con la de SPL: al publicar sus vacantes, al calificarlas o al
// pedir su investigación. Las demás son históricas de n8n o creadas en la plataforma.
const ENGINE_COMPANIES = {
  'comp-003': {}, 'comp-004': {}, 'comp-005': {}, 'comp-006': { exclusionReason: 'over_500_employees' },
  'comp-007': { exclusionReason: 'nonprofit' }, 'comp-009': {}, 'comp-011': {}, 'comp-012': {},
  'comp-101': {}, 'comp-102': {}, 'comp-201': {}, 'comp-202': { notFound: true }, 'comp-203': {},
  'comp-204': {}, 'comp-205': {}
};
const SOURCE_TRIGGER = {
  'general-us-openings': 'trg-new-clients', prospect_engine: 'trg-new-clients',
  'current-client-us-openings': 'trg-current-clients', on_demand_openings: 'trg-on-demand'
};
const PORTAL_SERVICE = { indeed: 'svc-indeed', linkedin: 'svc-linkedin', website: 'svc-indeed', manual: null };

(function seedRelease4() {
  function parseK(text) {
    const m = String(text || '').match(/\$(\d+)K\s*-\s*\$(\d+)K/);
    return m ? [Number(m[1]) * 1000, Number(m[2]) * 1000] : null;
  }
  MOCK_COMPANIES.forEach(function (c) {
    if (!c.countryCode) {
      c.countryCode = 'US';
      c.divisionCode = c.stateCode ? 'US-' + c.stateCode : null;
      if (!c.city && c.location) c.city = c.location.split(',')[0];
    }
    c.domain = c.website ? c.website.replace(/^https?:\/\//, '').replace(/\/.*$/, '').replace(/^www\./, '') : null;
    // Estado y tipo salen solo del motor: una empresa que el motor no enlazó queda sin los dos.
    const eng = ENGINE_COMPANIES[c.id];
    c.engineLinked = !!eng;
    if (!eng) {
      c.entityState = null;
      c.companyType = null;
    } else {
      // Cuando el motor analizó la empresa, la ficha muestra su análisis, exclusión incluida.
      if (eng.exclusionReason) { c.isExcluded = true; c.exclusionReason = eng.exclusionReason; }
      const analyzed = !!c.isExcluded || (c.icpScore !== null && c.icpScore !== undefined);
      const reason = c.exclusionReason;
      // Sin análisis no hay tipo. Excluida por tamaño sigue siendo empleador directo.
      c.companyType = !analyzed ? null
        : reason === 'staffing_agency' ? 'staffing_agency'
        : (reason === 'government' || reason === 'government_entity') ? 'government'
        : reason === 'nonprofit' ? 'nonprofit'
        : 'direct_employer';
      // Umbral de calificación de los prompts v1: 60.
      if (eng.notFound) c.entityState = 'not_found';
      else if (c.isExcluded) c.entityState = 'excluded';
      else if (analyzed) c.entityState = c.icpScore >= 60 ? 'qualified' : 'not_qualified';
      else if (c.sizeEmployees && c.industryCode && c.domain) c.entityState = 'enriched';
      else if (c.isResearched || c.sizeEmployees) c.entityState = 'missing_data';
      else c.entityState = 'detected';
    }
    c.stateChangedAt = c.qualifiedAt || c.researchedAt || c.createdAt;
  });
  MOCK_VACANCIES.forEach(function (v) {
    if (!v.countryCode) {
      v.countryCode = 'US';
      v.divisionCode = v.stateCode ? 'US-' + v.stateCode : null;
      const name = (v.location || '').split(',')[0];
      const city = GEO_CITIES.find(function (g) { return g.country === 'US' && g.name === name; });
      v.cityId = city ? city.id : null;
      if (!city && name) { v.cityRaw = name; }
    }
    if (!v.triggerIds) v.triggerIds = [SOURCE_TRIGGER[v.source] || 'trg-new-clients'];
    if (v.salaryMinUsd === null || v.salaryMinUsd === undefined) {
      const k = parseK(v.salary);
      if (k) { v.salaryMinUsd = k[0]; v.salaryMaxUsd = k[1]; }
    }
    if (v.salaryPublished === undefined) {
      v.salaryPublished = v.salaryMinUsd ? { min: v.salaryMinUsd, max: v.salaryMaxUsd, currency: 'USD', period: 'year' } : null;
    }
    // Origen: el servicio que trajo la vacante (originServiceId). Si otro servicio vuelve a
    // encontrar el aviso, no se suma nada. sources guarda esa primera invocación para el historial.
    const main = PORTAL_SERVICE[v.sourcePortal] || 'svc-indeed';
    const at = v.detectedAtTs || (v.detectedAt + 'T09:00:00.000Z');
    v.sources = [{ serviceId: main, term: v.searchText || null, triggerId: v.triggerIds[0], invocationId: 'inv-' + v.id.replace('vac-', '') + 'a', at: at }];
    // Las de Clientes actuales llegan por los servicios de vacantes por empresa.
    if (v.triggerIds[0] === 'trg-current-clients') v.sources.forEach(function (x) { if (x.serviceId === 'svc-indeed' || x.serviceId === 'svc-linkedin') x.serviceId += '-company'; });
    v.originServiceId = v.sourcePortal === 'manual' ? null : v.sources[0].serviceId;
    if (v.remoteViable === false) v.entityState = 'discarded';
    else if (v.aiConfidence === null || v.aiConfidence === undefined) v.entityState = 'detected';
    else v.entityState = 'viable';
  });
  // El trigger de la empresa es la unión de los de sus vacantes.
  MOCK_COMPANIES.forEach(function (c) {
    const set = {};
    MOCK_VACANCIES.forEach(function (v) { if (v.companyId === c.id) v.triggerIds.forEach(function (t) { set[t] = true; }); });
    c.triggerIds = Object.keys(set);
    if (c.lastResearchAt && c.triggerIds.indexOf('trg-research') < 0 && c.id === 'comp-011') c.triggerIds.push('trg-research');
    // Origen: el servicio de enriquecimiento que encontró la empresa. Apollo donde está
    // habilitado; si no, Bright Data. Sin enriquecer o creada a mano, no tiene.
    const enriched = ['enriched', 'missing_data', 'qualified', 'not_qualified', 'excluded'].indexOf(c.entityState) >= 0;
    c.originServiceId = !enriched ? null : (serviceEnabledIn('svc-apollo-company', c.countryCode) ? 'svc-apollo-company' : 'svc-brightdata');
  });
  MOCK_CONTACTS.forEach(function (ct) {
    const role = ct.roleCode ? decisionRole(ct.roleCode) : null;
    if (role) ct.decisionLevel = role.level;
    const company = MOCK_COMPANIES.find(function (c) { return c.id === ct.companyId; });
    // Origen: el servicio que encontró a la persona; sin rol, lo cargó alguien a mano.
    if (ct.originServiceId === undefined) ct.originServiceId = ct.roleCode ? 'svc-apollo-people' : null;
    // El estado del decisor sale solo del motor, que busca decisores en las empresas que calificó.
    // Los contactos de SPL, históricos o creados en la plataforma, quedan sin estado. Contacted lo
    // escribe el envío del motor: no se deduce del último contacto de la empresa.
    const fromEngine = !!(company && company.engineLinked && company.entityState === 'qualified' && ct.roleCode);
    if (!fromEngine) ct.dmState = null;
    else if (ct.dmResult) ct.dmState = ct.dmResult;
    else if (ct.emailVerification === 'valid' || ct.emailVerification === 'accept_all') ct.dmState = 'with_contact';
    // Un rol que no recibe correo ni lleva búsqueda de teléfono no se selecciona para ningún canal.
    else if (role && !role.sendsEmail && !role.findsPhone) ct.dmState = 'not_selected';
    else ct.dmState = 'analyzed';
    ct.emailsSent = company && company.lastContactedAt && ct.emailVerification === 'valid' ? 1 : 0;
    ct.unsubscribed = false;
  });
  MOCK_COMPANIES.forEach(function (c) { c.contactsCount = getContactsForCompany(c.id).length; });
})();

/* ---- 20.10 Historial de estado -------------------------------------------- */
// Estado anterior y nuevo, servicio, trigger, versión de prompt y fecha.
const ENTITY_HISTORY = [];
(function seedEntityHistory() {
  function push(entity, id, from, to, serviceId, triggerId, at, note) {
    ENTITY_HISTORY.push({ entity: entity, entityId: id, from: from, to: to, serviceId: serviceId, triggerId: triggerId, at: at, note: note || null });
  }
  function plus(iso, minutes) { return new Date(parseStamp(iso).getTime() + minutes * 60000).toISOString(); }
  MOCK_VACANCIES.forEach(function (v) {
    const s0 = v.sources[0];
    push('vacancy', v.id, null, 'detected', s0.serviceId, s0.triggerId, s0.at);
    if (v.entityState === 'detected') return;
    const t1 = plus(s0.at, 12);
    const verdict = v.entityState;
    push('vacancy', v.id, 'detected', verdict, 'svc-ai', s0.triggerId, t1, (v.aiReasons || [])[0] || null);
  });
  MOCK_COMPANIES.forEach(function (c) {
    if (!c.engineLinked) return;
    const first = MOCK_VACANCIES.filter(function (v) { return v.companyId === c.id; }).sort(function (a, b) { return parseStamp(a.sources[0].at) - parseStamp(b.sources[0].at); })[0];
    const trg = first ? first.sources[0].triggerId : (c.triggerIds[0] || 'trg-research');
    const t0 = first ? plus(first.sources[0].at, 13) : (c.createdAt + 'T10:00:00.000Z');
    push('company', c.id, null, 'detected', first ? 'svc-ai' : null, trg, t0, first ? 'Detected with the opening ' + first.title + '.' : 'Created in the platform.');
    if (c.entityState === 'detected') return;
    const t1 = plus(t0, 4);
    if (c.entityState === 'not_found') {
      push('company', c.id, 'detected', 'not_found', 'svc-brightdata', trg, t1, 'The company was not found.');
      return;
    }
    const essentials = c.sizeEmployees && c.industryCode && c.domain;
    push('company', c.id, 'detected', essentials ? 'enriched' : 'missing_data', 'svc-apollo-company', trg, t1, essentials ? null : 'Apollo returned the company without ' + (!c.domain ? 'domain' : !c.sizeEmployees ? 'size' : 'industry') + '.');
    if (!essentials && c.entityState !== 'missing_data') push('company', c.id, 'missing_data', 'enriched', 'svc-brightdata', trg, plus(t1, 3), 'Bright Data completed the essential data.');
    if (c.entityState === 'qualified' || c.entityState === 'not_qualified' || c.entityState === 'excluded') {
      push('company', c.id, 'enriched', c.entityState, 'svc-ai', trg, plus(t1, 8), c.entityState === 'excluded' ? (c.exclusionReason === 'staffing_agency' ? 'Staffing agency: competes with Solvo.' : exclusionLabel(c.exclusionReason) + '.') : 'ICP score ' + c.icpScore + '.');
    }
  });
  MOCK_CONTACTS.forEach(function (ct) {
    // Solo los decisores que trajo el motor: los contactos de SPL no tienen historial del motor.
    if (!ct.dmState) return;
    const company = MOCK_COMPANIES.find(function (c) { return c.id === ct.companyId; });
    const trg = (company && company.triggerIds[0]) || 'trg-new-clients';
    const at = (ct.analyzedAt || ct.createdAt || daysAgoIso(5)) + (String(ct.analyzedAt || '').length === 10 ? 'T12:00:00.000Z' : '');
    const role = 'Role ' + (decisionRole(ct.roleCode) || { label: ct.roleCode }).label + '.';
    push('decision_maker', ct.id, null, 'found', ct.originServiceId || 'svc-apollo-people', trg, at);
    if (ct.dmState === 'not_selected') {
      push('decision_maker', ct.id, 'found', 'not_selected', 'svc-ai', trg, plus(at, 2), role + ' No channel for this role.');
      return;
    }
    push('decision_maker', ct.id, 'found', 'analyzed', 'svc-ai', trg, plus(at, 2), role);
    if (ct.dmState === 'with_contact') push('decision_maker', ct.id, 'analyzed', 'with_contact', 'svc-apollo-email', trg, plus(at, 3));
    if (ct.dmState === 'discarded') push('decision_maker', ct.id, 'analyzed', 'discarded', 'svc-apollo-email', trg, plus(at, 3), ct.discardReason || null);
  });
  function daysAgoIso(n) { return new Date(Date.now() - n * 86400000).toISOString().slice(0, 10); }
})();
function getEntityHistory(entity, id) {
  return ENTITY_HISTORY.filter(function (h) { return h.entity === entity && h.entityId === id; })
    .sort(function (a, b) { return parseStamp(b.at) - parseStamp(a.at); });
}

/* ---- 20.11 Ejecuciones e invocaciones ------------------------------------- */
// Una ejecución por cada activación de un trigger; cada una con sus invocaciones.
const EXECUTION_STATUS = {
  completed: { label: 'Completed', tone: 'success' },
  running: { label: 'Running', tone: 'info' },
  with_failures: { label: 'Completed with failures', tone: 'warning' },
  failed: { label: 'Failed', tone: 'danger' },
  rejected: { label: 'Rejected', tone: 'neutral' }
};
const ENGINE_EXECUTIONS = (function buildExecutions() {
  const out = [];
  let n = 0;
  const shape = {
    'trg-new-clients': { searches: 180, vacancies: 340, viable: 190, companies: 120, qualified: 46, dms: 61, cost: 6.4, hours: 5.2 },
    'trg-current-clients': { searches: 158, vacancies: 95, viable: 58, companies: 0, qualified: 0, dms: 0, cost: 0.9, hours: 1.1 }
  };
  // Cada activación es por país: el trigger se activa a su hora en la zona de cada país.
  const share = { US: 0.72, ES: 0.28 };
  for (let d = 0; d < 14; d++) {
    const day = new Date(Date.now() - d * 86400000);
    const wd = day.getDay();
    if (wd === 0 || wd === 6) continue;
    Object.keys(shape).forEach(function (tid, ti) {
      const trig = ENGINE_TRIGGERS_SEED.find(function (t) { return t.id === tid; });
      trig.countries.forEach(function (cc, ci) {
        const k = trig.countries.length > 1 ? share[cc] || 0.5 : 1;
        const s0 = shape[tid], s = {};
        Object.keys(s0).forEach(function (key) { s[key] = key === 'hours' ? s0[key] : s0[key] * k; });
        const start = new Date(day); const hh = Number(trig.activation.time.split(':')[0]);
        start.setHours(hh + (cc === 'ES' ? 0 : 6), 0, 0, 0);
        if (start.getTime() > Date.now()) return;
        const f = 0.8 + seededNoise(d * 7 + ti * 3 + ci) * 0.4;
        n += 1;
        const running = d === 0 && tid === 'trg-new-clients' && cc === 'US' && Date.now() - start.getTime() < s.hours * 3600000;
        const status = running ? 'running' : (d === 3 && tid === 'trg-new-clients' && cc === 'US' ? 'with_failures' : 'completed');
        out.push({
          id: 'ex-' + String(n).padStart(4, '0'), triggerId: tid, country: cc, requestedBy: 'cron', startedAt: start.toISOString(),
          endedAt: running ? null : new Date(start.getTime() + s.hours * f * 3600000).toISOString(), status: status,
          counts: { searches: Math.round(s.searches * (running ? 0.6 : 1)), vacancies: Math.round(s.vacancies * f * (running ? 0.6 : 1)), viable: Math.round(s.viable * f * (running ? 0.5 : 1)), companies: Math.round(s.companies * f * (running ? 0.4 : 1)), qualified: Math.round(s.qualified * f * (running ? 0.4 : 1)), dms: Math.round(s.dms * f * (running ? 0.3 : 1)) },
          costUsd: Math.round(s.cost * f * 100) / 100,
          note: status === 'with_failures' ? 'Bright Data answered with errors for 40 minutes; 23 companies waited and were retried without being charged twice.' : null
        });
      });
    });
  }
  return out;
})();
// Invocaciones de una ejecución: deterministas por id, para que la vista no cambie al recargar.
function getInvocations(executionId) {
  const ex = ENGINE_EXECUTIONS.find(function (e) { return e.id === executionId; }) || (typeof MOCK_REQUESTS !== 'undefined' ? MOCK_REQUESTS.find(function (r) { return r.executionId === executionId; }) : null);
  if (!ex) return [];
  const trig = ENGINE_TRIGGERS.find(function (t) { return t.id === ex.triggerId; });
  const seed = Number(String(executionId).replace(/\D/g, '')) || 1;
  const out = [];
  const startTs = parseStamp(ex.startedAt || ex.at).getTime();
  let k = 0;
  function inv(serviceId, params, result, amount, minutes) {
    const svc = ENGINE_SERVICES.find(function (s) { return s.id === serviceId; });
    k += 1;
    out.push({ id: executionId + '-' + k, serviceId: serviceId, params: params, result: result, amount: amount, unit: svc ? svc.unit : '', costUsd: svc ? Math.round(amount * svc.unitCostUsd * 10000) / 10000 : 0, at: new Date(startTs + minutes * 60000).toISOString(), requestedBy: ex.requestedBy || 'cron' });
  }
  const countries = trig ? (ex.country ? [ex.country] : trig.countries) : [];
  const cities = trig && trig.searchBy !== 'company' && trig.searchBy !== 'none'
    ? countries.reduce(function (acc, cc) { return acc.concat(triggerCities(trig, cc)); }, []).slice(0, 6) : [];
  cities.forEach(function (city, i) {
    triggerStageIds(trig, city.country, 'vacancies').forEach(function (sid, j) {
      const terms = triggerTerms(trig, city.country);
      const term = terms[(seed + i) % Math.max(terms.length, 1)];
      inv(sid, (term ? '"' + term.text + '" · ' : '') + city.name + ' · last ' + (trig.windowDays || 1) + ' day', i === 2 && j === 0 && seed % 3 === 0 ? 'retried' : 'ok', 1 + ((seed + i + j) % 3), 2 + i * 3 + j);
    });
  });
  if (trig && trig.searchBy === 'company') {
    ['TechCorp Solutions', 'NovaTech Industries', 'GlobalHealth Inc'].forEach(function (name, i) {
      triggerStageIds(trig, 'US', 'vacancies').forEach(function (sid, j) { inv(sid, name + ' · last 1 day', 'ok', 1, 1 + i * 2 + j); });
    });
  }
  if (trig && trig.searchBy !== 'none') inv('svc-ai', (ex.counts ? ex.counts.vacancies : 3) + ' postings', 'ok', 1800 * Math.max(1, ex.counts ? ex.counts.vacancies : 3), 25);
  if (triggerUsesStage(trig, 'enrichment')) {
    inv('svc-apollo-company', 'Meridian Logistics · meridianlog.com', 'ok', 1, 31);
    inv('svc-apollo-company', 'Harbor Point Services · no domain · US', 'not_found', 1, 32);
    inv('svc-brightdata', 'Harbor Point Services · US', ex.status === 'with_failures' ? 'retried' : 'ok', 1, 33);
    inv('svc-ai', '3 companies', 'ok', 5400, 36);
  }
  if (triggerUsesStage(trig, 'decision_makers')) {
    inv('svc-apollo-people', 'meridianlog.com · operations, finance', 'ok', 2, 41);
    inv('svc-apollo-people', 'summitedu.org · operations', 'not_found', 1, 42);
    inv('svc-ai', '2 people', 'ok', 3200, 46);
  }
  if (triggerUsesStage(trig, 'email')) inv('svc-apollo-email', 'Karen White · COO', 'ok', 1, 48);
  if (triggerUsesStage(trig, 'phone')) inv('svc-apollo-phone', 'Karen White · COO', 'not_found', 1, 49);
  return out;
}

/* ---- 20.12 Solicitudes de los usuarios ------------------------------------ */
// A pedido (vacantes por empresa o por posición y ubicación) e Investigación a pedido.
// La respuesta se lee del estado de las entidades: no hay un callback que esperar.
const REQUEST_STATUS = {
  queued: { label: 'Queued', tone: 'neutral' },
  running: { label: 'In progress', tone: 'info' },
  done: { label: 'Done', tone: 'success' },
  no_results: { label: 'No results', tone: 'warning' },
  failed: { label: 'Failed', tone: 'danger' }
};
const MOCK_REQUESTS_SEED = (function buildRequests() {
  function hoursAgo(h) { return new Date(Date.now() - h * 3600000).toISOString(); }
  return [
    { id: 'req-0007', executionId: 'rx-0007', triggerId: 'trg-on-demand', requestedBy: 'uuid-staff-006', at: hoursAgo(0.4), mode: 'company', companyId: 'comp-101', country: 'ES', positionIds: ['pos-01', 'pos-09'], cityIds: ['es-madrid'], windowDays: 7, status: 'running', progress: { searched: 4, toSearch: 6, found: 2, analyzed: 1, viable: 1 }, vacancyIds: ['vac-101', 'vac-102'] },
    { id: 'req-0006', executionId: 'rx-0006', triggerId: 'trg-on-demand', requestedBy: 'uuid-staff-006', at: hoursAgo(3), mode: 'company', companyId: 'comp-004', windowDays: 1, status: 'done', progress: { searched: 2, toSearch: 2, found: 2, analyzed: 2, viable: 2 }, vacancyIds: ['vac-006'] },
    { id: 'req-0005', executionId: 'rx-0005', triggerId: 'trg-research', requestedBy: 'uuid-staff-006', at: hoursAgo(0.2), companyId: 'comp-011', status: 'running', steps: { enrichment: 'running' } },
    { id: 'req-0004', executionId: 'rx-0004', triggerId: 'trg-on-demand', requestedBy: 'uuid-staff-007', at: hoursAgo(30), mode: 'company', companyName: 'Blue Harbor Dental Group', windowDays: 14, status: 'no_results', progress: { searched: 2, toSearch: 2, found: 0, analyzed: 0, viable: 0 }, vacancyIds: [] },
    { id: 'req-0003', executionId: 'rx-0003', triggerId: 'trg-research', requestedBy: 'uuid-staff-007', at: hoursAgo(50), companyId: 'comp-102', status: 'done', outcome: 'ok', steps: { enrichment: 'enriched', qualification: 'pending', decisionMakers: 0 } },
    { id: 'req-0002', executionId: 'rx-0002', triggerId: 'trg-on-demand', requestedBy: 'uuid-staff-001', at: hoursAgo(75), mode: 'company', companyId: 'comp-004', country: 'US', positionIds: ['pos-12'], cityIds: ['us-austin', 'us-dallas'], windowDays: 3, status: 'done', progress: { searched: 16, toSearch: 16, found: 1, analyzed: 1, viable: 1 }, vacancyIds: ['vac-018'] },
    { id: 'req-0001', executionId: 'rx-0001', triggerId: 'trg-research', requestedBy: 'uuid-staff-006', at: hoursAgo(98), companyName: 'Corvid Analytics', status: 'failed', outcome: 'company_not_found', steps: { enrichment: 'not_found' } }
  ];
})();
const MOCK_REQUESTS = engineLoad('r4Requests', MOCK_REQUESTS_SEED);
function saveRequests() { engineSave('r4Requests', MOCK_REQUESTS); }
function addRequest(req) {
  const max = MOCK_REQUESTS.reduce(function (m, r) { return Math.max(m, Number(r.id.replace(/\D/g, ''))); }, 0);
  req.id = 'req-' + String(max + 1).padStart(4, '0');
  req.executionId = 'rx-' + String(max + 1).padStart(4, '0');
  req.at = new Date().toISOString();
  req.requestedBy = (getCurrentUser() || {}).id || null;
  if (!req.status) req.status = 'queued';
  MOCK_REQUESTS.unshift(req);
  saveRequests();
  return req;
}
// Empresas creadas en el prototipo (New company o Search Positions con una empresa que no está
// en el catálogo): se guardan para que su ficha abra desde otra página.
const CREATED_COMPANIES = engineLoad('r4CreatedCompanies', []);
CREATED_COMPANIES.forEach(function (c) {
  if (!MOCK_COMPANIES.some(function (x) { return x.id === c.id; })) MOCK_COMPANIES.push(c);
});
// Puestos vacíos que un Sales Rep o un SDR tomó al buscar las vacantes de una empresa existente
// (HUSPL-2.3): { companyId: { role, userId } }. Se guardan para que la ficha abra ya asignada.
const SLOT_TAKES = engineLoad('r4SlotTakes', {});
function applySlotTake(company, take) {
  const recs = [company].concat(MOCK_VACANCIES.filter(function (v) { return v.companyId === company.id; }));
  recs.forEach(function (r) {
    if (take.role === 'comercial' && !salesRepIdsOf(r).length) { r.comercialId = take.userId; r.comercialIds = [take.userId]; if (r !== company) r.comercialType = 'inherited'; }
    if (take.role === 'sdr' && !r.sdrId) { r.sdrId = take.userId; if (r !== company) r.sdrType = 'inherited'; }
  });
}
Object.keys(SLOT_TAKES).forEach(function (id) {
  const c = MOCK_COMPANIES.find(function (x) { return x.id === id; });
  if (c) applySlotTake(c, SLOT_TAKES[id]);
});
// Al enviar la búsqueda, el Sales Rep o el SDR toma la empresa si su puesto estaba vacío.
// Coordinator, Supervisor y Administrator no cambian la asignación de una empresa existente.
function takeEmptySlot(company) {
  const user = getCurrentUser();
  if (!user || !company || (user.role !== 'comercial' && user.role !== 'sdr')) return false;
  const empty = user.role === 'comercial' ? !salesRepIdsOf(company).length : !company.sdrId;
  if (!empty) return false;
  SLOT_TAKES[company.id] = { role: user.role, userId: user.id };
  applySlotTake(company, SLOT_TAKES[company.id]);
  engineSave('r4SlotTakes', SLOT_TAKES);
  return true;
}
function registerCreatedCompany(company) {
  if (!MOCK_COMPANIES.some(function (x) { return x.id === company.id; })) MOCK_COMPANIES.push(company);
  CREATED_COMPANIES.push(company);
  engineSave('r4CreatedCompanies', CREATED_COMPANIES);
  return company;
}
function getVisibleRequests() {
  if (canViewAll()) return MOCK_REQUESTS.slice();
  const me = (getCurrentUser() || {}).id;
  return MOCK_REQUESTS.filter(function (r) { return r.requestedBy === me; });
}

/* ---- 20.13 Etiquetas y helpers -------------------------------------------- */
function engineCountry(code) { return ENGINE_COUNTRIES.find(function (c) { return c.code === code; }) || null; }
function countryName(code) { const c = engineCountry(code); return c ? c.name : (code || ''); }
function divisionName(code) { const d = GEO_DIVISIONS.find(function (x) { return x.code === code; }); return d ? d.name : (code || ''); }
function cityName(id) { const c = GEO_CITIES.find(function (x) { return x.id === id; }); return c ? c.name : ''; }
function engineTrigger(id) { return ENGINE_TRIGGERS.find(function (t) { return t.id === id; }) || null; }
// Un botón que invoca a un trigger a pedido queda deshabilitado mientras ese trigger está inactivo.
const ENTRY_BUTTONS = [
  { triggerId: 'trg-on-demand', selector: '[onclick*="openScrapePopup"], [onclick*="scrapeThisCompany"]' },
  { triggerId: 'trg-research', selector: '[onclick*="openResearchRequest"]' }
];
function syncEntryButtons() {
  ENTRY_BUTTONS.forEach(function (b) {
    const t = engineTrigger(b.triggerId);
    const off = !t || !t.isActive;
    document.querySelectorAll(b.selector).forEach(function (el) {
      el.disabled = off;
      if (off) el.title = (t ? t.name : 'The trigger') + ' is inactive (Settings › Triggers)';
    });
  });
}
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', function () { setTimeout(syncEntryButtons, 0); });
// Servicios de una etapa del trigger en un país (en orden).
function triggerStage(t, country, stage) {
  const s = (t && t.services && t.services[country]) || {};
  return s[stage] || [];
}
function triggerStageIds(t, country, stage) {
  return triggerStage(t, country, stage).map(function (x) { return typeof x === 'string' ? x : x.serviceId; });
}
// La etapa se usa en algún país del trigger.
function triggerUsesStage(t, stage) {
  return !!t && (t.countries || []).some(function (c) { return triggerStage(t, c, stage).length > 0; });
}
function serviceEnabledIn(serviceId, country) {
  const s = ENGINE_SERVICES.find(function (x) { return x.id === serviceId; });
  return !!s && (s.countries || []).indexOf(country) >= 0;
}
// Ciudades donde busca el trigger: las activas de sus países (o de uno).
function triggerCities(t, country) {
  return GEO_CITIES.filter(function (c) { return c.isActive && (country ? c.country === country : (t.countries || []).indexOf(c.country) >= 0); });
}
// Términos del país cuya posición no está pausada en el catálogo (Positions & terms).
function activeTermsIn(country, positionId) {
  return ENGINE_TERMS.filter(function (x) {
    if (x.country !== country || (positionId && x.positionId !== positionId)) return false;
    const p = POSITIONS_CATALOG.find(function (y) { return y.id === x.positionId; });
    return !p || p.isActive !== false;
  });
}
// Términos con que busca un trigger: los de las posiciones que eligió, en ese país.
function triggerTerms(t, country, positionId) {
  const ids = (t && t.positionIds) || [];
  return activeTermsIn(country, positionId).filter(function (x) { return ids.indexOf(x.positionId) >= 0; });
}
function triggerName(id) { const t = engineTrigger(id); return t ? t.name : (id || ''); }
function engineService(id) { return ENGINE_SERVICES.find(function (s) { return s.id === id; }) || null; }
function serviceName(id) { const s = engineService(id); return s ? s.name : (id || ''); }
// «Portal · proveedor» (Indeed · Oxylabs), como en Settings › Services; los de búsqueda por
// empresa con su nombre (Indeed by company · Oxylabs). Sin portal, el nombre y el proveedor si no lo repite.
function serviceLabel(id) {
  const s = engineService(id);
  if (!s) return id || '';
  if (s.board) return (s.input === 'companies' ? s.name : s.board) + ' · ' + s.provider;
  return s.provider && s.name.indexOf(s.provider) < 0 ? s.name + ' · ' + s.provider : s.name;
}
// Portal en que se publicó la vacante (Job portal): el de su servicio de origen; sin servicio,
// el que registró n8n. null si la cargó una persona; '' si no se sabe.
function vacancyPortal(v) {
  if (!v || v.sourcePortal === 'manual' || (!v.originServiceId && !v.sourcePortal)) return null;
  const s = v.originServiceId ? engineService(v.originServiceId) : null;
  return (s && s.board) || portalLabel(v.sourcePortal);
}
function vacancyPortalText(v, manualText) {
  const p = vacancyPortal(v);
  return p === null ? manualText : (p || 'Not recorded');
}
// Portales de los servicios de vacantes, sin repetir: Indeed, Glassdoor, LinkedIn.
function vacancyPortals() {
  const out = [];
  ENGINE_SERVICES.forEach(function (s) { if (s.stage === 'vacancies' && s.board && out.indexOf(s.board) < 0) out.push(s.board); });
  return out;
}
function stageLabel(key) { const s = ENGINE_STAGES.find(function (x) { return x.key === key; }); return s ? s.label : key; }
function servicesForStage(stage) {
  return ENGINE_SERVICES.filter(function (s) { return s.stage === stage; });
}
function termsFor(country, positionId) {
  return ENGINE_TERMS.filter(function (t) { return t.country === country && (!positionId || t.positionId === positionId); });
}
// "Bogotá, Bogotá, D.C. · Colombia": ciudad, división y país; la ciudad fuera del
// catálogo se muestra con lo que trajo el aviso.
function placeLabel(record, withCountry) {
  const city = record.cityId ? cityName(record.cityId) : (record.cityRaw || record.city || '');
  const parts = [];
  if (city) parts.push(city);
  if (record.divisionCode) parts.push(record.countryCode === 'US' ? record.divisionCode.split('-')[1] : divisionName(record.divisionCode));
  let out = parts.join(', ');
  if (withCountry !== false && record.countryCode && record.countryCode !== 'US') out += (out ? ' · ' : '') + countryName(record.countryCode);
  return out;
}

/* ---- 20.14 Ubicaciones (filtro Locations y Search Positions) ---------------
   Una ubicación es una división (estado, provincia, departamento…) o una ciudad del
   catálogo, de cualquier país. Su valor lleva el tipo: 'div:US-FL', 'city:us-miami'.
   Las ciudades inactivas también se ofrecen: el filtro mira lo que ya está en la
   plataforma, no dónde busca el motor.
     locationOf(id)            → { id, kind, code, name, country, division } o null
     locationLabel(id)         → "Florida", "Medellín"
     locationNote(id)          → "State · United States", "Antioquia · Colombia"
     searchLocations(q, opts)  → [{ value, label, note }] — opts: { exclude, divisions, cities, limit }
     locationMatches(rec, ids) → la vacante o la sede está en alguna de las ubicaciones
     locationItems(countries)  → opciones del selector y del criterio Locations */
// Aviso de Locations antes de escribir: el selector no despliega el catálogo entero.
const LOCATION_TYPE_HINT = 'Type a city or state to see matches.';
function foldText(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim(); }

function locationOf(id) {
  const s = String(id || '');
  if (s.indexOf('div:') === 0) {
    const d = GEO_DIVISIONS.find(function (x) { return x.code === s.slice(4); });
    return d ? { id: s, kind: 'division', code: d.code, name: d.name, country: d.country, division: d.code } : null;
  }
  if (s.indexOf('city:') === 0) {
    const c = GEO_CITIES.find(function (x) { return x.id === s.slice(5); });
    return c ? { id: s, kind: 'city', code: c.id, name: c.name, country: c.country, division: c.division } : null;
  }
  return null;
}
function locationLabel(id) { const l = locationOf(id); return l ? l.name : ''; }
function locationCountry(id) { const l = locationOf(id); return l ? l.country : null; }
function locationNote(id) {
  const l = locationOf(id);
  if (!l) return '';
  if (l.kind === 'division') return ((engineCountry(l.country) || {}).divisionLabel || 'Division') + ' · ' + countryName(l.country);
  return divisionName(l.division) + ' · ' + countryName(l.country);
}

// Coincide por el nombre propio, por el de su división o por el país; las que coinciden
// por nombre propio van primero, y entre ellas las que empiezan con lo escrito.
// Los estados de EE. UU. también se encuentran por su código ("fl").
function searchLocations(q, opts) {
  const o = opts || {};
  const query = foldText(q);
  const exclude = o.exclude || [];
  const divisions = o.divisions || GEO_DIVISIONS;
  const cities = o.cities || GEO_CITIES;
  const pool = divisions.map(function (d) { return 'div:' + d.code; })
    .concat(cities.map(function (c) { return 'city:' + c.id; }))
    .filter(function (id) { return exclude.indexOf(id) === -1; });
  const scored = [];
  pool.forEach(function (id) {
    const l = locationOf(id);
    if (!l) return;
    const own = foldText(l.name);
    let rank;
    if (!query) rank = l.kind === 'division' ? 2 : 3;
    else if (own.indexOf(query) === 0) rank = 0;
    else if (own.indexOf(query) !== -1) rank = 1;
    else if (l.kind === 'division' && l.country === 'US' && foldText(l.code.split('-')[1]) === query) rank = 0;
    else if (foldText(divisionName(l.division) + ' ' + countryName(l.country)).indexOf(query) !== -1) rank = 2;
    else return;
    scored.push({ id: id, l: l, rank: rank + (l.kind === 'division' ? 0 : 0.5) });
  });
  scored.sort(function (a, b) { return a.rank - b.rank || a.l.name.localeCompare(b.l.name); });
  return scored.slice(0, o.limit || 10).map(function (x) {
    return { value: x.id, label: x.l.name, note: locationNote(x.id) };
  });
}

// La vacante o la sede de la empresa está en alguna de las ubicaciones. Una ciudad fuera
// del catálogo (sin cityId) coincide por nombre dentro de su país.
function locationMatches(record, ids) {
  if (!ids || !ids.length) return true;
  return ids.some(function (id) {
    const l = locationOf(id);
    if (!l) return false;
    if (l.kind === 'division') return record.divisionCode === l.code;
    if (record.cityId) return record.cityId === l.code;
    const raw = record.cityRaw || record.city;
    return !!raw && record.countryCode === l.country && foldText(raw) === foldText(l.name);
  });
}

// Lectura de los selectores de la barra. País: uno por nombre ("United States"), dos o
// tres por código ("US · ES · CO"), más de tres con los dos primeros y cuántos más
// ("US · ES +3"). Locations: una o dos por nombre ("Florida · Medellín"), más con la
// cantidad. Los nombres completos quedan en los chips de la barra de filtros.
function countriesSummary(codes) {
  if (!codes.length) return 'All countries';
  if (codes.length === 1) return countryName(codes[0]);
  if (codes.length <= 3) return codes.join(' · ');
  return codes.slice(0, 2).join(' · ') + ' +' + (codes.length - 2);
}
function locationsSummary(ids) {
  if (!ids.length) return 'All locations';
  if (ids.length <= 2) return ids.map(locationLabel).join(' · ');
  return ids.length + ' locations';
}

// "Locations: Florida, Medellín" — hasta dos por nombre; con más, la cantidad.
function locationsChip(ids) {
  return 'Locations: ' + (ids.length <= 2 ? ids.map(locationLabel).join(', ') : ids.length);
}

// Buscador de un criterio de opción múltiple del popup de filtros (`searchable: true`):
// oculta las casillas que no coinciden por etiqueta o nota, sin tildes ni mayúsculas, y
// avisa cuando no queda ninguna. No repinta: las casillas marcadas siguen como estaban.
// Con `typeHint` (criterio `typeToSearch`) no lista nada hasta que se escribe: sin texto quedan
// a la vista solo las marcadas y el aviso dice qué escribir.
function filterPanelOptions(panel, query, typeHint) {
  const q = foldText(query);
  let shown = 0;
  panel.querySelectorAll('.op-option').forEach(function (o) {
    const hit = q ? foldText(o.textContent).indexOf(q) !== -1 : (!typeHint || o.classList.contains('is-checked'));
    o.hidden = !hit;
    if (hit) shown += 1;
  });
  const empty = panel.querySelector('.op-options-empty');
  if (!empty) return;
  if (!empty.dataset.text) empty.dataset.text = empty.textContent;
  empty.textContent = typeHint && !q && panel.querySelectorAll('.op-option').length ? typeHint : empty.dataset.text;
  empty.hidden = shown > 0;
}

// Opciones de Locations para los países dados, en el orden de ENGINE_COUNTRIES: cada
// división seguida de sus ciudades, por nombre. La nota dice qué es y de dónde
// ("State · US", "Florida · US"), y el buscador del selector también mira la nota.
function locationItems(countries) {
  const out = [];
  ENGINE_COUNTRIES.filter(function (c) { return countries.indexOf(c.code) !== -1; }).forEach(function (c) {
    GEO_DIVISIONS.filter(function (d) { return d.country === c.code; })
      .sort(function (a, b) { return a.name.localeCompare(b.name); })
      .forEach(function (d) {
        out.push({ value: 'div:' + d.code, label: d.name, note: c.divisionLabel + ' · ' + c.code, country: c.code, inCountry: c.divisionLabel });
        GEO_CITIES.filter(function (x) { return x.division === d.code; })
          .sort(function (a, b) { return a.name.localeCompare(b.name); })
          .forEach(function (x) { out.push({ value: 'city:' + x.id, label: x.name, note: d.name + ' · ' + c.code, country: c.code, inCountry: d.name }); });
      });
  });
  return out;
}
// Locations en acordeón por país (Filters de Open Positions): cada país elegido es un
// desplegable con sus estados, provincias y ciudades, de a 20 por página. El buscador mira
// todos los países y abre los que tienen coincidencias. Marcar o desmarcar suma o quita de
// a una, así lo elegido en otra página o en otro país se conserva.
const LOC_PAGE_SIZE = 20;
const locAccState = { open: {}, page: {} };
function locAccEsc(s) { return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]; }); }
function renderLocAccordion(mount, items, selected, onChange, query) {
  const q = foldText(query);
  const order = [], byCountry = {};
  items.forEach(function (o) {
    if (!byCountry[o.country]) { byCountry[o.country] = []; order.push(o.country); }
    byCountry[o.country].push(o);
  });
  if (!items.length) { mount.innerHTML = '<p class="op-options-empty">The selected countries have no locations.</p>'; return; }
  const draw = function () { renderLocAccordion(mount, items, selected, onChange, query); };
  let html = '';
  order.forEach(function (cc, i) {
    const all = byCountry[cc];
    const list = q ? all.filter(function (o) { return foldText(o.label + ' ' + o.inCountry).indexOf(q) !== -1; }) : all;
    if (q && !list.length) return;
    if (locAccState.open[cc] === undefined) locAccState.open[cc] = i === 0;
    const open = q ? true : locAccState.open[cc];
    const pages = Math.max(1, Math.ceil(list.length / LOC_PAGE_SIZE));
    const page = Math.min(locAccState.page[cc] || 1, pages);
    const picked = all.filter(function (o) { return selected.indexOf(o.value) !== -1; }).length;
    html += '<div class="op-acc' + (open ? ' is-open' : '') + '">' +
      '<button type="button" class="op-acc-head" data-cc="' + cc + '" aria-expanded="' + open + '">' +
        '<svg class="op-acc-chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg>' +
        '<span class="op-acc-name">' + locAccEsc(countryName(cc)) + '</span>' +
        '<span class="op-acc-count">' + (picked ? picked + ' selected · ' : '') + list.length + '</span>' +
      '</button>';
    if (open) {
      html += '<div class="op-options one-col">' + list.slice((page - 1) * LOC_PAGE_SIZE, page * LOC_PAGE_SIZE).map(function (o) {
        const on = selected.indexOf(o.value) !== -1;
        return '<label class="op-option' + (on ? ' is-checked' : '') + '"><input type="checkbox" value="' + locAccEsc(o.value) + '"' + (on ? ' checked' : '') + '>' +
          '<span>' + locAccEsc(o.label) + '</span><span class="op-option-note">' + locAccEsc(o.inCountry) + '</span></label>';
      }).join('') + '</div>';
      if (pages > 1) {
        const from = (page - 1) * LOC_PAGE_SIZE + 1, to = Math.min(page * LOC_PAGE_SIZE, list.length);
        html += '<div class="op-acc-pager">' +
          '<button type="button" class="op-actionbtn" data-cc="' + cc + '" data-page="' + (page - 1) + '"' + (page === 1 ? ' disabled' : '') + '>Previous</button>' +
          '<span>' + from + '–' + to + ' of ' + list.length + '</span>' +
          '<button type="button" class="op-actionbtn" data-cc="' + cc + '" data-page="' + (page + 1) + '"' + (page === pages ? ' disabled' : '') + '>Next</button></div>';
      }
    }
    html += '</div>';
  });
  mount.innerHTML = html || '<p class="op-options-empty">Nothing matches that.</p>';
  mount.querySelectorAll('.op-acc-head').forEach(function (b) {
    b.onclick = function () { if (q) return; locAccState.open[b.dataset.cc] = !locAccState.open[b.dataset.cc]; draw(); };
  });
  mount.querySelectorAll('.op-acc-pager button').forEach(function (b) {
    b.onclick = function () { locAccState.page[b.dataset.cc] = Number(b.dataset.page); draw(); };
  });
  mount.querySelectorAll('input[type="checkbox"]').forEach(function (input) {
    input.onchange = function () {
      const next = selected.filter(function (x) { return x !== input.value; });
      if (input.checked) next.push(input.value);
      onChange(next);
    };
  });
}
const SALARY_PERIODS = { hour: 'hour', month: 'month', year: 'year' };
function moneyShort(n, currency) {
  if (n === null || n === undefined) return '';
  const sym = { USD: '$', EUR: '€' }[currency];
  const abs = Math.abs(n);
  let txt;
  if (abs >= 1000000) txt = (Math.round(n / 100000) / 10).toString().replace(/\.0$/, '') + 'M';
  else if (abs >= 1000) txt = (Math.round(n / 100) / 10).toString().replace(/\.0$/, '') + 'K';
  else txt = String(n);
  return sym ? sym + txt : currency + ' ' + txt;
}
function moneyBare(n) { return moneyShort(n, 'XXX').replace('XXX ', ''); }
// Salario anual en USD: el dato principal del listado, el filtro y el orden.
function salaryUsdLabel(v) {
  if (!v || (!v.salaryMinUsd && !v.salaryMaxUsd)) return '';
  if (v.salaryMinUsd && v.salaryMaxUsd) return moneyShort(v.salaryMinUsd, 'USD') + '–' + moneyBare(v.salaryMaxUsd) + '/yr';
  return moneyShort(v.salaryMinUsd || v.salaryMaxUsd, 'USD') + '/yr';
}
// Salario publicado: se muestra con menos jerarquía cuando no es USD anual.
function salaryPublishedLabel(v) {
  const p = v && v.salaryPublished;
  if (!p) return '';
  if (p.currency === 'USD' && p.period === 'year') return '';
  const range = p.min && p.max ? moneyShort(p.min, p.currency) + '–' + moneyBare(p.max) : moneyShort(p.min || p.max, p.currency);
  return range + '/' + ({ hour: 'hr', month: 'mo', year: 'yr' }[p.period] || p.period);
}
// HUPEM-11.12: el salario se muestra en la moneda del aviso, con su moneda y su periodo, sin USD.
// Un aviso de EE. UU. sin dato publicado aparte trae el salario anual en USD, que es su moneda.
const SALARY_ANNUAL_FACTOR = { hour: 2080, day: 260, week: 52, month: 12, year: 1 };
function salaryLocal(v) {
  if (!v) return null;
  const p = v.salaryPublished;
  if (p && (p.min || p.max)) return p;
  if (v.salaryMinUsd || v.salaryMaxUsd) return { min: v.salaryMinUsd, max: v.salaryMaxUsd, currency: 'USD', period: 'year' };
  return null;
}
function salaryNum(n) { return Number(n).toLocaleString('en-US'); }
function salaryRange(min, max) { return min && max && min !== max ? salaryNum(min) + ' – ' + salaryNum(max) : salaryNum(min || max); }
function salaryLocalLabel(v) {
  const p = salaryLocal(v);
  return p ? p.currency + ' ' + salaryRange(p.min, p.max) + ' / ' + p.period : '';
}
function salaryAnnualLabel(v) {
  const p = salaryLocal(v);
  if (!p) return '';
  const f = SALARY_ANNUAL_FACTOR[p.period] || 1;
  return p.currency + ' ' + salaryRange(p.min && p.min * f, p.max && p.max * f) + ' / year';
}
// Compatibilidad: las páginas de Release 3 llaman salaryLabel().
salaryLabel = function (v) { return salaryUsdLabel(v); };
function stateBadge(map, key) {
  const s = map[key];
  if (!s) return '';
  return '<span class="badge badge-' + s.tone + '">' + s.label + '</span>';
}

// Fila de etiquetas de las tarjetas de Open Positions: tiene un alto fijo de dos líneas.
// Lo que no cabe se quita desde el final (la posición del catálogo, la primera, siempre
// queda) y se suma al chip «+N», que lleva en su título lo que oculta. Al cambiar el ancho
// de la ventana se vuelve a pintar el listado para recalcular.
function fitTagRows(root) {
  (root || document).querySelectorAll('.op-tagrow').forEach(function (row) {
    if (row.scrollHeight <= row.clientHeight + 1) return;
    var more = row.querySelector('.op-tag-more');
    var base = more ? Number((more.textContent.match(/\d+/) || [0])[0]) : 0;
    var prevTitle = more && more.title ? more.title : '';
    if (!more) { more = document.createElement('span'); more.className = 'op-tag op-tag-more'; row.appendChild(more); }
    var items = Array.prototype.filter.call(row.children, function (t) { return t !== more; });
    var hidden = [];
    for (var i = items.length - 1; i > 0 && row.scrollHeight > row.clientHeight + 1; i--) {
      hidden.unshift(items[i].textContent);
      items[i].remove();
      more.textContent = '+' + (base + hidden.length);
    }
    more.title = hidden.concat(prevTitle ? [prevTitle] : []).join(', ');
  });
  if (!fitTagRows.watching && typeof window.render === 'function') {
    fitTagRows.watching = true;
    var t;
    window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(window.render, 150); });
  }
}

// Vacantes heredadas: toman todos los Sales Rep de su empresa (HUSPL-2.9).
MOCK_VACANCIES.forEach(function (v) {
  if (v.comercialIds || v.comercialType !== 'inherited') return;
  const co = MOCK_COMPANIES.find(function (c) { return c.id === v.companyId; });
  if (co && co.comercialIds) setSalesReps(v, co.comercialIds);
});

/* ---- Código de cliente (HUSPL-3.1) ---------------------------------------- */
// El código de cliente llega con el listado de clientes de Solvo (por ejemplo, C-3969); la
// plataforma no lo genera. Los clientes que ya entraron con una carga lo tienen; los demás
// cruzan por dominio o por nombre y lo reciben con la carga.
MOCK_COMPANIES.filter(function (c) { return c.type === 'client'; }).forEach(function (c, i) {
  if (!c.clientCode && i % 2 === 0) c.clientCode = 'C-' + (3900 + i * 7);
});
