/* ============================================================================
   SETTINGS › SYSTEM LOGS (HUPEM-12.3)
   Estado de cada servicio, lista de ejecuciones con filtros y destinatarios del
   reporte diario. Las ejecuciones son un seed fijo relativo a la hora actual.
   Se carga antes del script de settings.html: usa sus helpers (esc, plural,
   renderPager, openCfgModal, svcTitle) cuando la sección se pinta.
   ============================================================================ */

const LOG_RESULTS = {
  with_results: { label: 'With results', tone: 'success' },
  no_results: { label: 'No results', tone: 'neutral' },
  waiting: { label: 'Waiting', tone: 'warning' },
  failed: { label: 'Failed', tone: 'error' }
};
const LOG_FAILURES = {
  no_credits: 'No credits or quota',
  auth: 'Not authenticated',
  rate_limit: 'Rate limited',
  unavailable: 'Model or service unavailable',
  provider_error: 'Provider error',
  invalid_response: 'Invalid response',
  possible_no_credits: 'Possible lack of credits'
};
const LOG_STATUS = {
  ok: { label: 'No failures', tone: 'success' },
  alerts: { label: 'With alerts', tone: 'warning' },
  failing: { label: 'Failing', tone: 'error' }
};
const LOG_STAGE_LABEL = { ai: 'AI analysis' };
const LOG_RECIPIENTS_KEY = 'r4LogRecipients';
const LOG_RECIPIENTS_SEED = ['tech.lead@solvoglobal.com', 'genai.platform@solvoglobal.com'];

// Seed: cada fila es [horas atrás, servicio, país, trigger, resultado, falla, consumo, mensaje, datos].
// Escenario: Apollo personas sin créditos desde ayer; Apollo teléfonos devuelve vacío sin consumo;
// Indeed tuvo un límite de solicitudes y ya se recuperó; el resto, sin fallas.
const LOG_ROWS = [
  [0.2, 'svc-indeed', 'US', 'trg-new-clients', 'with_results', null, 48, 'Search finished.', { Input: '12 terms · 6 cities · window 1 day', Output: '214 openings · 171 new', Affected: '—' }],
  [0.4, 'svc-ai', 'US', 'trg-new-clients', 'with_results', null, 182400, 'Vacancy analysis finished.', { Input: '171 openings · Vacancy analysis prompt v2 (US)', Output: '171 analyzed · 118 viable · 53 discarded', Affected: '—' }],
  [0.5, 'svc-apollo-company', 'US', 'trg-new-clients', 'with_results', null, 64, 'Enrichment finished.', { Input: '64 companies', Output: '61 enriched · 3 missing data', Affected: '—' }],
  [0.6, 'svc-apollo-people', 'US', 'trg-new-clients', 'failed', 'no_credits', 0, 'Apollo answered 422: insufficient credits.', { Input: '38 qualified companies', Output: 'No people returned', Affected: '38 companies waiting for decision makers' }],
  [0.7, 'svc-apollo-phone', 'US', 'trg-new-clients', 'no_results', 'possible_no_credits', 0, 'Apollo answered with no phones and no credits used.', { Input: '22 people selected for phone', Output: '0 phones · 0 credits', Affected: '22 people without phone' }],
  [1.1, 'svc-linkedin', 'US', 'trg-new-clients', 'with_results', null, 412, 'Search finished.', { Input: '12 terms · 6 cities · window 1 day', Output: '412 openings · 96 new', Affected: '—' }],
  [1.3, 'svc-brightdata', 'CO', 'trg-hiring-countries', 'with_results', null, 18, 'Enrichment finished.', { Input: '18 companies', Output: '18 enriched', Affected: '—' }],
  [1.6, 'svc-indeed', 'CO', 'trg-hiring-countries', 'with_results', null, 30, 'Search finished.', { Input: '15 terms · 3 cities · window 1 day', Output: '87 openings · 64 new', Affected: '—' }],
  [1.8, 'svc-ai', 'CO', 'trg-hiring-countries', 'with_results', null, 70300, 'Vacancy analysis finished.', { Input: '64 openings · Vacancy analysis prompt v2 (CO)', Output: '64 analyzed', Affected: '—' }],
  [2.4, 'svc-apollo-people', 'ES', 'trg-new-clients', 'failed', 'no_credits', 0, 'Apollo answered 422: insufficient credits.', { Input: '9 qualified companies', Output: 'No people returned', Affected: '9 companies waiting for decision makers' }],
  [2.6, 'svc-indeed', 'ES', 'trg-new-clients', 'with_results', null, 26, 'Search finished.', { Input: '13 terms · 4 provinces · window 1 day', Output: '58 openings · 41 new', Affected: '—' }],
  [3.2, 'svc-indeed-company', 'US', 'trg-current-clients', 'with_results', null, 34, 'Search finished.', { Input: '34 current clients', Output: '52 openings · 19 new', Affected: '—' }],
  [3.5, 'svc-apollo-email', 'US', 'trg-new-clients', 'with_results', null, 41, 'Email search finished.', { Input: '45 people selected for email', Output: '41 emails · 33 valid · 8 catch-all', Affected: '—' }],
  [4.1, 'svc-apollo-phone', 'ES', 'trg-new-clients', 'no_results', 'possible_no_credits', 0, 'Apollo answered with no phones and no credits used.', { Input: '7 people selected for phone', Output: '0 phones · 0 credits', Affected: '7 people without phone' }],
  [5.0, 'svc-indeed', 'US', 'trg-new-clients', 'failed', 'rate_limit', 6, 'Oxylabs answered 429: too many requests. Retried at 09:10.', { Input: '12 terms · 6 cities · window 1 day', Output: '6 of 72 requests answered', Affected: '66 searches waiting' }],
  [5.4, 'svc-indeed', 'US', 'trg-new-clients', 'waiting', null, 0, 'Waiting for the retry after the request limit.', { Input: '66 searches', Output: '—', Affected: '66 searches waiting' }],
  [6.2, 'svc-ai', 'ES', 'trg-new-clients', 'with_results', null, 51200, 'Company analysis finished.', { Input: '41 companies · Company analysis prompt v2 (ES)', Output: '41 analyzed · 17 qualified', Affected: '—' }],
  [7.5, 'svc-linkedin-company', 'US', 'trg-on-demand', 'no_results', null, 1, 'The company has no open postings in the window.', { Input: '1 company · window 30 days', Output: '0 openings', Affected: '—' }],
  [9.0, 'svc-apollo-people', 'US', 'trg-research', 'failed', 'no_credits', 0, 'Apollo answered 422: insufficient credits.', { Input: '1 company', Output: 'No people returned', Affected: '1 company waiting for decision makers' }],
  [11.3, 'svc-ai', 'US', 'trg-new-clients', 'with_results', null, 96400, 'Decision-maker analysis finished.', { Input: '88 people · Decision-maker analysis prompt v2 (US)', Output: '88 analyzed · 61 kept · 27 discarded', Affected: '—' }],
  [13.0, 'svc-apollo-people', 'US', 'trg-new-clients', 'failed', 'no_credits', 0, 'Apollo answered 422: insufficient credits.', { Input: '27 qualified companies', Output: 'No people returned', Affected: '27 companies waiting for decision makers' }],
  [15.6, 'svc-indeed', 'MX', 'trg-hiring-countries', 'with_results', null, 30, 'Search finished.', { Input: '15 terms · 3 cities · window 1 day', Output: '112 openings · 80 new', Affected: '—' }],
  [18.2, 'svc-apollo-people', 'US', 'trg-new-clients', 'with_results', null, 74, 'Search finished.', { Input: '30 qualified companies', Output: '74 people', Affected: '—' }],
  [20.5, 'svc-apollo-company', 'ES', 'trg-new-clients', 'with_results', null, 22, 'Enrichment finished.', { Input: '22 companies', Output: '20 enriched · 2 missing data', Affected: '—' }],
  [22.8, 'svc-indeed', 'PH', 'trg-hiring-countries', 'with_results', null, 30, 'Search finished.', { Input: '15 terms · 3 cities · window 1 day', Output: '64 openings · 52 new', Affected: '—' }],
  [26.0, 'svc-ai', 'US', 'trg-new-clients', 'failed', 'unavailable', 0, 'OpenAI answered 404: the model is not available.', { Input: '140 openings', Output: 'No analysis returned', Affected: '140 openings waiting for analysis' }],
  [27.0, 'svc-ai', 'US', 'trg-new-clients', 'with_results', null, 151800, 'Vacancy analysis finished.', { Input: '140 openings · Vacancy analysis prompt v2 (US)', Output: '140 analyzed', Affected: '—' }],
  [30.4, 'svc-brightdata', 'PE', 'trg-hiring-countries', 'with_results', null, 12, 'Enrichment finished.', { Input: '12 companies', Output: '11 enriched · 1 missing data', Affected: '—' }],
  [36.0, 'svc-apollo-phone', 'US', 'trg-new-clients', 'with_results', null, 96, 'Phone search finished.', { Input: '12 people selected for phone', Output: '9 phones', Affected: '—' }],
  [44.0, 'svc-linkedin', 'ES', 'trg-new-clients', 'with_results', null, 133, 'Search finished.', { Input: '13 terms · 4 provinces · window 1 day', Output: '133 openings · 47 new', Affected: '—' }],
  [52.0, 'svc-indeed', 'AR', 'trg-hiring-countries', 'with_results', null, 30, 'Search finished.', { Input: '15 terms · 3 cities · window 1 day', Output: '71 openings · 58 new', Affected: '—' }],
  [70.0, 'svc-apollo-company', 'US', 'trg-new-clients', 'failed', 'auth', 0, 'Apollo answered 401: invalid API key.', { Input: '58 companies', Output: 'No companies returned', Affected: '58 companies waiting for enrichment' }],
  [71.0, 'svc-apollo-company', 'US', 'trg-new-clients', 'with_results', null, 58, 'Enrichment finished.', { Input: '58 companies', Output: '55 enriched · 3 missing data', Affected: '—' }],
  [96.0, 'svc-indeed', 'US', 'trg-new-clients', 'with_results', null, 72, 'Search finished.', { Input: '12 terms · 6 cities · window 1 day', Output: '231 openings · 160 new', Affected: '—' }]
];
const LOG_NOW = Date.now();
const SYSTEM_LOGS = LOG_ROWS.map(function (r, i) {
  return { id: 'log-' + String(i + 1).padStart(3, '0'), at: new Date(LOG_NOW - r[0] * 3600000), serviceId: r[1], country: r[2], triggerId: r[3], result: r[4], failure: r[5], usage: r[6], message: r[7], data: r[8] };
});

let logPage = 1;
const LOG_PAGE = 20;
const logFilter = { range: '24h', service: 'all', stage: 'all', country: 'all', trigger: 'all', result: 'all', failure: 'all' };

function logService(id) { return ENGINE_SERVICES.find(function (s) { return s.id === id; }) || { id: id, name: id, stage: '' }; }
function logStageLabel(key) {
  if (LOG_STAGE_LABEL[key]) return LOG_STAGE_LABEL[key];
  const st = ENGINE_STAGES.find(function (s) { return s.key === key; });
  return st ? st.label : key;
}
// Etapa del servicio; los de vacantes por empresa lo dicen, para distinguirlos de los de términos.
function logStageOf(s) { return logStageLabel(s.stage) + (s.input === 'companies' ? ' by company' : ''); }
function logServiceName(s) { return svcTitle(s) + ' · ' + logStageOf(s); }
function logWhen(d) {
  return d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false });
}
function logUsage(l) {
  const s = logService(l.serviceId);
  return l.usage ? l.usage.toLocaleString('en-US') + ' ' + (s.unit || '') : '0 ' + (s.unit || '');
}
function logBadge(map, key) { const x = map[key]; return x ? '<span class="badge badge-' + x.tone + '">' + esc(x.label) + '</span>' : ''; }

// Estado de un servicio: fallando si su última ejecución falló; con alertas si en las
// últimas 24 h tuvo una alerta o una falla de la que ya se recuperó; si no, sin fallas.
function logServiceStatus(serviceId) {
  const list = SYSTEM_LOGS.filter(function (l) { return l.serviceId === serviceId; }).sort(function (a, b) { return b.at - a.at; });
  if (!list.length) return null;
  const isBad = function (l) { return l.result === 'failed' || l.failure === 'possible_no_credits'; };
  const day = LOG_NOW - 24 * 3600000;
  if (list[0].result === 'failed') {
    let since = list[0];
    for (let i = 0; i < list.length && list[i].result === 'failed'; i++) since = list[i];
    return { key: 'failing', since: since.at, failure: list[0].failure };
  }
  const recent = list.filter(function (l) { return l.at >= day && isBad(l); });
  if (recent.length) return { key: 'alerts', since: recent[recent.length - 1].at, failure: recent[0].failure };
  const lastBad = list.find(isBad);
  return { key: 'ok', since: lastBad ? lastBad.at : list[list.length - 1].at, failure: null };
}

function logRecipients() { return engineLoad(LOG_RECIPIENTS_KEY, LOG_RECIPIENTS_SEED); }

function renderLogs() {
  const mount = document.getElementById('logsMount'); if (!mount) return;
  const used = Array.from(new Set(SYSTEM_LOGS.map(function (l) { return l.serviceId; })));
  const services = used.map(logService);
  const order = { failing: 0, alerts: 1, ok: 2 };
  const statusCards = services.map(function (s) { return { s: s, st: logServiceStatus(s.id) }; })
    .sort(function (a, b) { return order[a.st.key] - order[b.st.key] || svcTitle(a.s).localeCompare(svcTitle(b.s)); })
    .map(function (x) {
      const since = x.st.key === 'ok' ? 'Since ' + logWhen(x.st.since) : 'Since ' + logWhen(x.st.since) + ' · ' + esc(LOG_FAILURES[x.st.failure] || '');
      return '<button type="button" class="lg-status is-' + x.st.key + '" onclick="logFilterService(\'' + x.s.id + '\')" title="Show its executions">' +
        '<span class="lg-status-name">' + esc(svcTitle(x.s)) + '</span>' +
        '<span class="lg-status-stage">' + esc(logStageOf(x.s)) + '</span>' +
        '<span class="lg-status-foot">' + logBadge(LOG_STATUS, x.st.key) + '<span class="lg-status-since">' + since + '</span></span></button>';
    }).join('');

  const opt = function (v, label, cur) { return '<option value="' + esc(v) + '"' + (v === cur ? ' selected' : '') + '>' + esc(label) + '</option>'; };
  const stages = Array.from(new Set(services.map(function (s) { return s.stage; })));
  const countries = Array.from(new Set(SYSTEM_LOGS.map(function (l) { return l.country; })));
  const triggers = Array.from(new Set(SYSTEM_LOGS.map(function (l) { return l.triggerId; })));
  const sel = function (key, label, items) {
    return '<select class="form-select lg-filter" aria-label="' + label + '" onchange="logSet(\'' + key + '\', this.value)">' +
      opt('all', label + ': all', logFilter[key]) + items.map(function (it) { return opt(it[0], it[1], logFilter[key]); }).join('') + '</select>';
  };
  const toolbar = '<div class="st-toolbar lg-toolbar">' +
    '<select class="form-select lg-filter" aria-label="Date" onchange="logSet(\'range\', this.value)">' +
      opt('24h', 'Last 24 hours', logFilter.range) + opt('3d', 'Last 3 days', logFilter.range) + opt('7d', 'Last 7 days', logFilter.range) + '</select>' +
    sel('service', 'Service', services.map(function (s) { return [s.id, logServiceName(s)]; })) +
    sel('stage', 'Stage', stages.map(function (k) { return [k, logStageLabel(k)]; })) +
    sel('country', 'Country', countries.map(function (c) { return [c, countryName(c)]; })) +
    sel('trigger', 'Trigger', triggers.map(function (t) { const x = engineTrigger(t); return [t, x ? x.name : t]; })) +
    sel('result', 'Result', Object.keys(LOG_RESULTS).map(function (k) { return [k, LOG_RESULTS[k].label]; })) +
    sel('failure', 'Failure', Object.keys(LOG_FAILURES).map(function (k) { return [k, LOG_FAILURES[k]]; })) +
    (logIsFiltered() ? '<button type="button" class="op-clearall" onclick="logClear()">Clear filters</button>' : '') +
    '</div>';

  const hours = { '24h': 24, '3d': 72, '7d': 168 }[logFilter.range];
  const rows = SYSTEM_LOGS.filter(function (l) {
    const s = logService(l.serviceId);
    return l.at >= LOG_NOW - hours * 3600000 &&
      (logFilter.service === 'all' || l.serviceId === logFilter.service) &&
      (logFilter.stage === 'all' || s.stage === logFilter.stage) &&
      (logFilter.country === 'all' || l.country === logFilter.country) &&
      (logFilter.trigger === 'all' || l.triggerId === logFilter.trigger) &&
      (logFilter.result === 'all' || l.result === logFilter.result) &&
      (logFilter.failure === 'all' || l.failure === logFilter.failure);
  }).sort(function (a, b) { return b.at - a.at; });
  const pages = Math.max(1, Math.ceil(rows.length / LOG_PAGE));
  logPage = Math.min(logPage, pages);
  const slice = rows.slice((logPage - 1) * LOG_PAGE, logPage * LOG_PAGE);
  const table = rows.length
    ? '<table class="r4-table lg-table"><thead><tr><th>Date</th><th>Service</th><th>Country</th><th>Trigger</th><th>Result</th><th>Failure</th><th class="num">Usage</th></tr></thead><tbody>' +
      slice.map(function (l) {
        const s = logService(l.serviceId), t = engineTrigger(l.triggerId);
        return '<tr class="is-click" onclick="openLogDetail(\'' + l.id + '\')">' +
          '<td class="nowrap">' + esc(logWhen(l.at)) + '</td>' +
          '<td><span class="r4-cellname">' + esc(svcTitle(s)) + '</span><span class="r4-cellsub">' + esc(logStageOf(s)) + '</span></td>' +
          '<td>' + esc(countryName(l.country)) + '</td>' +
          '<td>' + esc(t ? t.name : l.triggerId) + '</td>' +
          '<td>' + logBadge(LOG_RESULTS, l.result) + '</td>' +
          '<td>' + (l.failure ? '<span class="lg-failure' + (l.result === 'failed' ? ' is-error' : '') + '">' + esc(LOG_FAILURES[l.failure]) + '</span>' : '<span class="r4-muted">—</span>') + '</td>' +
          '<td class="num nowrap">' + esc(logUsage(l)) + '</td></tr>';
      }).join('') + '</tbody></table>'
    : '<div class="op-empty"><h3>No executions</h3><p>No execution matches these filters. Try a longer date range.</p></div>';

  const rec = logRecipients();
  const recipients = '<section class="lg-recipients">' +
    '<div class="st-sectionhead"><div><h4 class="lg-subtitle">Daily report recipients</h4>' +
    '<p class="st-sectionsub">The report is sent around 8:00 New York time, only on days with alerts or errors.</p></div></div>' +
    '<div class="lg-reclist">' + (rec.length ? rec.map(function (m, i) {
      return '<span class="r4-chip is-plain">' + esc(m) + '<button type="button" aria-label="Remove ' + esc(m) + '" onclick="logRemoveRecipient(' + i + ')">×</button></span>';
    }).join('') : '<span class="r4-muted r4-small">No recipients. The report is not sent until you add one.</span>') + '</div>' +
    '<div class="lg-recadd"><input type="email" class="form-input" id="logNewRecipient" placeholder="name@solvoglobal.com" aria-label="New recipient" onkeydown="if (event.key === \'Enter\') { event.preventDefault(); logAddRecipient(); }">' +
    '<button type="button" class="op-actionbtn" onclick="logAddRecipient()">Add</button></div>' +
    '<div class="field-error" id="logRecipientError"></div></section>';

  mount.innerHTML =
    '<div class="st-sectionhead"><div><h3 class="st-sectiontitle">System logs</h3>' +
    '<p class="st-sectionsub">Each execution of the engine services, with its result, its failure and its usage.</p></div></div>' +
    '<div class="lg-statusgrid">' + statusCards + '</div>' +
    toolbar +
    '<p class="st-count">' + plural(rows.length, 'execution') + '</p>' +
    '<div class="r4-tablewrap">' + table + '</div>' +
    '<div class="op-pagination" id="logPagination"></div>' +
    recipients;
  renderPager('logPagination', rows.length, logPage, function (n) { logPage = n; renderLogs(); }, LOG_PAGE);
}
function logIsFiltered() {
  return Object.keys(logFilter).some(function (k) { return k === 'range' ? logFilter.range !== '24h' : logFilter[k] !== 'all'; });
}
function logSet(key, value) { logFilter[key] = value; logPage = 1; renderLogs(); }
function logClear() { Object.keys(logFilter).forEach(function (k) { logFilter[k] = k === 'range' ? '24h' : 'all'; }); logPage = 1; renderLogs(); }
function logFilterService(id) { logFilter.service = logFilter.service === id ? 'all' : id; logPage = 1; renderLogs(); }

function openLogDetail(id) {
  const l = SYSTEM_LOGS.find(function (x) { return x.id === id; }); if (!l) return;
  const s = logService(l.serviceId), t = engineTrigger(l.triggerId);
  const row = function (k, v) { return '<div class="r4-svcprop"><dt>' + esc(k) + '</dt><dd>' + v + '</dd></div>'; };
  const body =
    '<dl class="r4-svcprops lg-detail">' +
      row('Date', esc(logWhen(l.at))) +
      row('Service', esc(logServiceName(s))) +
      row('Country', esc(countryName(l.country))) +
      row('Trigger', esc(t ? t.name : l.triggerId)) +
      row('Result', logBadge(LOG_RESULTS, l.result)) +
      row('Failure', l.failure ? esc(LOG_FAILURES[l.failure]) : '—') +
      row('Usage', esc(logUsage(l))) +
    '</dl>' +
    '<div class="lg-message"><span class="form-label">Message</span><p>' + esc(l.message) + '</p></div>' +
    '<dl class="r4-svcprops lg-detail">' + Object.keys(l.data).map(function (k) { return row(k, esc(l.data[k])); }).join('') + '</dl>';
  openCfgModal('Execution', body, [{ label: 'Close' }], 560);
}

function logAddRecipient() {
  const input = document.getElementById('logNewRecipient');
  const err = document.getElementById('logRecipientError');
  const mail = (input.value || '').trim().toLowerCase();
  const list = logRecipients();
  let msg = '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) msg = 'Enter a valid email.';
  else if (list.indexOf(mail) >= 0) msg = 'That email is already a recipient.';
  if (msg) { err.textContent = msg; err.style.display = 'block'; return; }
  list.push(mail);
  engineSave(LOG_RECIPIENTS_KEY, list);
  renderLogs();
  showToast(mail + ' added to the daily report', 'success');
}
function logRemoveRecipient(i) {
  const list = logRecipients();
  const mail = list[i];
  openCfgModal('Remove recipient', '<p>' + esc(mail) + ' will stop getting the daily report.</p>', [
    { label: 'Cancel' },
    { label: 'Remove', kind: 'danger', action: function () { list.splice(i, 1); engineSave(LOG_RECIPIENTS_KEY, list); closeCfgModal(); renderLogs(); showToast(mail + ' removed from the daily report', 'success'); } }
  ], 460);
}
