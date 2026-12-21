/* ============================================================================
   COMPANIES › IMPORT CLIENTS (HUSPL-3.1 y HUSPL-3.2)
   Solo el Administrator. Plantilla, vista previa por fila (crea o actualiza, con
   qué empresa cruza y por qué dato, asignaciones y personas nuevas), errores por fila y resumen.
   ============================================================================ */

const IMPORT_HEADERS = ['Client code', 'Name', 'Website', 'Country', 'Sales Reps', 'Coordinators'];

const imp = { rows: [], fileName: '' };

function impEsc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function impDomain(url) { return String(url || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0]; }
function impCountry(v) {
  const q = String(v || '').trim().toLowerCase();
  if (!q) return null;
  return ENGINE_COUNTRIES.find(function (c) { return c.code.toLowerCase() === q || c.name.toLowerCase() === q; }) || null;
}
// Nombre sin mayúsculas, signos ni forma societaria final.
function impName(v) {
  return String(v || '').toLowerCase().replace(/[.,]/g, ' ').replace(/\b(inc|llc|ltd|corp|corporation|co|pllc|llp|lp|pc|s\.?a\.?s?)\s*$/, '').replace(/\s+/g, ' ').trim();
}
function impMember(mail) { return TEAM_MEMBERS.find(function (m) { return m.email.toLowerCase() === mail; }) || null; }

function canImportClients() { return getCurrentRole() === 'administrador'; }

function impParseCSV(text) {
  const rows = []; let row = [], cell = '', q = false;
  text = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') q = false; else cell += ch; continue; }
    if (ch === '"') q = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter(function (r) { return r.some(function (c) { return c.trim(); }); });
}

// Cada fila: cruza por código de cliente y, si no, por dominio; si no encuentra ninguna, crea.
function impBuildPreview(text) {
  const table = impParseCSV(text);
  const head = (table.shift() || []).map(function (h) { return h.trim().toLowerCase(); });
  const col = function (name) { return head.indexOf(name.toLowerCase()); };
  const seen = {};
  imp.rows = table.map(function (r, i) {
    const get = function (name) { const k = col(name); return k >= 0 ? String(r[k] || '').trim() : ''; };
    const row = { line: i + 2, code: get('Client code'), name: get('Name'), website: get('Website'), countryRaw: get('Country') };
    const mails = function (v) { return v.split(/[;|]/).map(function (m) { return m.trim().toLowerCase(); }).filter(Boolean); };
    row.reps = mails(get('Sales Reps'));
    row.coords = mails(get('Coordinators'));
    row.country = impCountry(row.countryRaw);
    const errors = [];
    if (!row.code) errors.push('The client code is missing');
    if (!row.name) errors.push('The name is missing');
    if (!row.reps.length) errors.push('The Sales Rep is missing');
    if (row.countryRaw && !row.country) errors.push('The country "' + row.countryRaw + '" does not exist');
    const bad = row.reps.concat(row.coords).filter(function (m) { return !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m); });
    if (bad.length) errors.push('Invalid email: ' + bad.join(', '));
    if (row.code) {
      if (seen[row.code]) errors.push('The client code repeats row ' + seen[row.code]);
      else seen[row.code] = row.line;
    }
    // Cruza por código de cliente; si no, por dominio, si trae sitio web; si no, por nombre.
    const dom = impDomain(row.website);
    const byCode = row.code ? MOCK_COMPANIES.find(function (c) { return c.clientCode === row.code; }) : null;
    const byDomain = !byCode && dom ? MOCK_COMPANIES.find(function (c) { return impDomain(c.website || c.domain) === dom; }) : null;
    const byName = !byCode && !byDomain && row.name ? MOCK_COMPANIES.find(function (c) { return impName(c.name) === impName(row.name); }) : null;
    row.match = byCode || byDomain || byName || null;
    row.matchBy = byCode ? 'client code' : byDomain ? 'domain' : byName ? 'name' : '';
    if (row.match && row.code && row.match.clientCode && row.match.clientCode !== row.code) {
      errors.push(row.match.name + ' already has the client code ' + row.match.clientCode);
    }
    row.errors = errors;
    row.people = row.reps.map(function (m) { return { mail: m, role: 'comercial', member: impMember(m) }; })
      .concat(row.coords.map(function (m) { return { mail: m, role: 'coordinador', member: impMember(m) }; }));
    return row;
  });
}

function impPersonChip(p) {
  const name = p.member ? p.member.name : p.mail;
  const roleLabel = p.role === 'comercial' ? 'Sales Rep' : 'Coordinator';
  return '<span class="im-person' + (p.member ? '' : ' is-new') + '" title="' + impEsc(p.member ? p.mail : 'Not in Solvo Platform yet. Gets access as ' + roleLabel + ' when you import.') + '">' +
    impEsc(name) + (p.member ? '' : '<span class="im-new">New</span>') + '</span>';
}

function impRender() {
  const body = document.getElementById('importBody');
  const foot = document.getElementById('importFooter');
  if (!imp.rows.length) {
    body.innerHTML =
      '<p class="im-lead">Upload a CSV with your current clients and their Sales Reps and coordinators. Clients already in Solvo Platform are updated; the rest are created.</p>' +
      '<label class="im-drop" for="importFile">' +
        '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" x2="12" y1="3" y2="15"></line></svg>' +
        '<strong>Choose a CSV file</strong><span>One row per client</span></label>' +
      '<input type="file" id="importFile" accept=".csv,text/csv" hidden onchange="impOnFile(this)">' +
      '<div class="im-template"><div><strong>Template</strong><span>' + IMPORT_HEADERS.map(impEsc).join(' · ') + '. Client code, name and Sales Rep are required. Without a country, the client stays in United States. Several Sales Reps or coordinators go in the same cell, separated by «;».</span></div>' +
      '<button type="button" class="op-actionbtn" onclick="impDownloadTemplate()">Download template</button></div>' +
      '<div class="r4-err" id="importErr" style="display:none"></div>';
    foot.innerHTML = '<button class="btn btn-secondary" onclick="closeImportModal()">Cancel</button>';
    return;
  }
  const ok = imp.rows.filter(function (r) { return !r.errors.length; });
  const created = ok.filter(function (r) { return !r.match; }).length;
  const updated = ok.length - created;
  const newPeople = Array.from(new Set([].concat.apply([], ok.map(function (r) { return r.people.filter(function (p) { return !p.member; }).map(function (p) { return p.mail; }); })))).length;
  const errs = imp.rows.length - ok.length;
  body.innerHTML =
    '<div class="im-filebar"><span><strong>' + impEsc(imp.fileName) + '</strong> · ' + imp.rows.length + ' rows</span>' +
      '<button type="button" class="r4-linkbtn" onclick="impReset()">Choose another file</button></div>' +
    '<div class="im-summary">' +
      '<span><strong>' + created + '</strong> to create</span><span><strong>' + updated + '</strong> to update</span>' +
      '<span' + (newPeople ? ' class="is-info"' : '') + '><strong>' + newPeople + '</strong> new ' + (newPeople === 1 ? 'person' : 'people') + '</span>' +
      '<span' + (errs ? ' class="is-error"' : '') + '><strong>' + errs + '</strong> with errors</span></div>' +
    '<div class="r4-tablewrap im-tablewrap"><table class="r4-table im-table"><thead><tr><th class="num">Row</th><th>Client</th><th>Action</th><th>Matches</th><th>Sales Reps</th><th>Coordinators</th></tr></thead><tbody>' +
    imp.rows.map(function (r) {
      if (r.errors.length) {
        return '<tr class="is-error"><td class="num">' + r.line + '</td><td><span class="r4-cellname">' + impEsc(r.name || '—') + '</span><span class="r4-cellsub">' + impEsc(r.code || 'No code') + '</span></td>' +
          '<td><span class="badge badge-error">Error</span></td><td colspan="3" class="im-reason">' + impEsc(r.errors.join('. ')) + '. This row is not imported.</td></tr>';
      }
      const reps = r.people.filter(function (p) { return p.role === 'comercial'; });
      const coords = r.people.filter(function (p) { return p.role === 'coordinador'; });
      return '<tr><td class="num">' + r.line + '</td>' +
        '<td><span class="r4-cellname">' + impEsc(r.name) + '</span><span class="r4-cellsub">' + impEsc(r.code + ' · ' + (r.country ? r.country.name : 'United States')) + '</span></td>' +
        '<td>' + (r.match ? '<span class="badge badge-info">Update</span>' : '<span class="badge badge-success">Create</span>') + '</td>' +
        '<td>' + (r.match ? '<span class="r4-cellname">' + impEsc(r.match.name) + '</span><span class="r4-cellsub">By ' + r.matchBy + '</span>' : '<span class="r4-muted">New company</span>') + '</td>' +
        '<td><span class="im-people">' + (reps.length ? reps.map(impPersonChip).join('') : '<span class="r4-muted">None</span>') + '</span></td>' +
        '<td><span class="im-people">' + (coords.length ? coords.map(impPersonChip).join('') : '<span class="r4-muted">None</span>') + '</span></td></tr>';
    }).join('') + '</tbody></table></div>' +
    (newPeople ? '<p class="im-legend"><span class="im-new">New</span> Not in Solvo Platform yet. They get access with their role when you import.</p>' : '');
  foot.innerHTML = '<button class="btn btn-secondary" onclick="closeImportModal()">Cancel</button>' +
    '<button class="btn btn-primary" id="importConfirm"' + (ok.length ? '' : ' disabled') + ' onclick="impApply()">Import ' + ok.length + ' ' + (ok.length === 1 ? 'client' : 'clients') + '</button>';
}

function openImportModal() {
  if (!canImportClients()) return;
  impReset();
  document.getElementById('importModal').classList.add('active');
}
function closeImportModal() { document.getElementById('importModal').classList.remove('active'); }
function impReset() { imp.rows = []; imp.fileName = ''; impRender(); }
function impOnFile(input) {
  const f = input.files && input.files[0]; if (!f) return;
  const reader = new FileReader();
  reader.onload = function () { impLoadText(String(reader.result || ''), f.name); };
  reader.readAsText(f);
}
function impLoadText(text, name) {
  impBuildPreview(text);
  if (!imp.rows.length) {
    imp.fileName = '';
    impRender();
    const e = document.getElementById('importErr');
    e.textContent = 'The file has no client rows. Use the template.'; e.style.display = 'block';
    return;
  }
  imp.fileName = name;
  impRender();
}
function impDownloadTemplate() {
  const sample = [
    IMPORT_HEADERS,
    ['C-3969', 'TechCorp Solutions', 'https://techcorp.com', 'United States', 'carlos.mendoza@solvo.global', 'ana.rodriguez@solvo.global'],
    ['C-4012', 'Northwind Logistics', '', '', 'maria.garcia@solvo.global; sofia.ramirez@solvo.global', '']
  ];
  downloadBlob(new Blob([buildCSVText(sample.slice(1).map(function (r) { const o = {}; IMPORT_HEADERS.forEach(function (h, i) { o[h] = r[i]; }); return o; }), IMPORT_HEADERS)], { type: 'text/csv;charset=utf-8;' }), 'clients-template.csv');
}

let impSeq = 1;
function impApply() {
  const ok = imp.rows.filter(function (r) { return !r.errors.length; });
  let created = 0, updated = 0, people = 0;
  const idOf = function (p) {
    if (p.member) return p.member.id;
    let m = impMember(p.mail);
    if (!m) {
      const local = p.mail.split('@')[0].split(/[._-]/).map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); });
      m = { id: 'uuid-staff-imp-' + (impSeq++), name: local.join(' '), shortName: local[0] + (local[1] ? ' ' + local[1].charAt(0) + '.' : ''), email: p.mail, roleKey: p.role, title: p.role === 'comercial' ? 'Sales Rep' : 'Coordinator', isActive: true };
      TEAM_MEMBERS.push(m); people++;
    }
    return m.id;
  };
  ok.forEach(function (r) {
    let c = r.match;
    if (!c) {
      const country = r.country || impCountry('US') || { code: 'US', name: 'United States' };
      c = { id: 'comp-imp-' + (impSeq++), name: r.name, website: r.website, countryCode: country.code, country: country.name, type: 'client', pipelineStage: 'client', createdAt: new Date().toISOString().slice(0, 10) };
      MOCK_COMPANIES.push(c); created++;
    } else updated++;
    c.clientCode = r.code; c.type = 'client';
    if (r.website && !c.website) c.website = r.website;
    const reps = r.people.filter(function (p) { return p.role === 'comercial'; }).map(idOf);
    const coords = r.people.filter(function (p) { return p.role === 'coordinador'; }).map(idOf);
    if (reps.length) setSalesReps(c, reps);
    if (coords.length) setCoordinators(c, coords);
    // Sus vacantes heredan las asignaciones.
    MOCK_VACANCIES.filter(function (v) { return v.companyId === c.id && v.comercialType !== 'direct'; }).forEach(function (v) { if (reps.length) setSalesReps(v, reps); v.comercialType = 'inherited'; });
  });
  const errs = imp.rows.length - ok.length;
  closeImportModal();
  showToast(created + ' created · ' + updated + ' updated · ' + errs + ' with errors' + (people ? ' · ' + people + ' new ' + (people === 1 ? 'person' : 'people') + ' with access' : ''), errs ? 'info' : 'success');
  if (typeof render === 'function') render();
}
