/* ============================================================================
   COMPANIES › IMPORT CLIENTS (HUSPL-3.1 y HUSPL-3.2)
   Solo el Administrator. Una asignación por fila: un cliente con varias personas se
   repite y la vista previa lo muestra una vez, con todas sus asignaciones. Por cliente:
   crea o edita, con qué empresa cruza y por qué dato, qué campos cambian, personas
   nuevas y errores. Cada cliente se puede quitar de la carga antes de importar.
   ============================================================================ */

const IMPORT_HEADERS = ['Client code', 'Client name', 'Role', 'Person name', 'Person email', 'Website', 'Country', 'State', 'City'];
// La empresa admite hoy Estados Unidos y España.
const IMPORT_COUNTRIES = ['US', 'ES'];
const IMPORT_ROLES = { 'sales rep': 'comercial', 'coordinator': 'coordinador' };
const IMPORT_MAX_ROWS = 10000;

const imp = { clients: [], fileName: '', rowCount: 0 };

function impEsc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function impFold(v) { return String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(); }
function impDomain(url) { return impFold(url).replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0]; }
function impCountry(v) {
  const q = impFold(v);
  if (!q) return null;
  return ENGINE_COUNTRIES.find(function (c) { return IMPORT_COUNTRIES.indexOf(c.code) >= 0 && (c.code.toLowerCase() === q || impFold(c.name) === q); }) || null;
}
// Nombre sin mayúsculas, tildes, signos ni forma societaria final (Inc., LLC, S.L.…).
const IMP_SUFFIX = /\s(inc|llc|ltd|corp|corporation|co|pllc|llp|lp|pc|sa|sas|sl|slu)$/;
function impName(v) {
  let s = ' ' + impFold(v).replace(/\./g, '').replace(/[,]/g, ' ').replace(/\s+/g, ' ').trim();
  while (IMP_SUFFIX.test(s)) s = s.replace(IMP_SUFFIX, '');
  return s.trim();
}
function impMember(mail) { return TEAM_MEMBERS.find(function (m) { return m.email.toLowerCase() === mail; }) || null; }
function impRoleLabel(role) { return role === 'comercial' ? 'Sales Rep' : 'Coordinator'; }
// Coordinador incluye a los supervisores: comparten el puesto.
function impSameRole(member, role) {
  return role === 'comercial' ? member.roleKey === 'comercial' : (member.roleKey === 'coordinador' || member.roleKey === 'supervisor');
}
function impMemberRole(member) {
  return { comercial: 'Sales Rep', coordinador: 'Coordinator', supervisor: 'Supervisor', sdr: 'SDR', administrador: 'Administrator' }[member.roleKey] || member.roleKey;
}

function canImportClients() { return getCurrentRole() === 'administrador'; }

// El separador se detecta en la primera línea: coma, punto y coma o tabulación.
function impDetectSep(text) {
  const first = text.replace(/^\uFEFF/, '').split(/\r?\n/)[0] || '';
  let best = ',', max = -1;
  [',', ';', '\t'].forEach(function (s) { const n = first.split(s).length - 1; if (n > max) { max = n; best = s; } });
  return best;
}
function impParseCSV(text) {
  const sep = impDetectSep(text);
  const rows = []; let row = [], cell = '', q = false;
  text = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') q = false; else cell += ch; continue; }
    if (ch === '"') q = true;
    else if (ch === sep) { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter(function (r) { return r.some(function (c) { return c.trim(); }); });
}

const IMP_FIELDS = [
  { key: 'name', label: 'Name', current: function (c) { return c.name; } },
  { key: 'website', label: 'Website', current: function (c) { return c.website || ''; } },
  { key: 'country', label: 'Country', current: function (c) { return c.country || countryName(c.countryCode); }, csv: function (cl) { return cl.country ? cl.country.name : ''; } },
  { key: 'state', label: 'State', current: function (c) { return c.state || ''; } },
  { key: 'city', label: 'City', current: function (c) { return c.city || ''; } }
];

function impBuildPreview(text) {
  const table = impParseCSV(text);
  const head = (table.shift() || []).map(function (h) { return h.trim().toLowerCase(); });
  imp.rowCount = table.length;
  const col = function (name) { return head.indexOf(name.toLowerCase()); };
  const groups = [], byKey = {}, roleOfMail = {};
  table.slice(0, IMPORT_MAX_ROWS).forEach(function (r, i) {
    const get = function (name) { const k = col(name); return k >= 0 ? String(r[k] || '').trim() : ''; };
    const line = i + 2;
    const row = { line: line, code: get('Client code'), name: get('Client name'), role: get('Role'), personName: get('Person name'),
      email: get('Person email').toLowerCase(), website: get('Website'), countryRaw: get('Country'), state: get('State'), city: get('City') };
    const key = row.code || ('row-' + line);
    let cl = byKey[key];
    if (!cl) {
      cl = { key: key, lines: [], code: row.code, name: row.name, website: row.website, countryRaw: row.countryRaw, state: row.state, city: row.city, people: [], errors: [], removed: false };
      byKey[key] = cl; groups.push(cl);
    } else {
      // Un cliente que se repite debe traer los mismos datos en todas sus filas.
      ['name', 'website', 'countryRaw', 'state', 'city'].forEach(function (f) {
        if (row[f] && cl[f] && impFold(row[f]) !== impFold(cl[f])) {
          const msg = 'The client repeats with different data (rows ' + cl.lines[0] + ' and ' + line + ')';
          if (cl.errors.indexOf(msg) < 0) cl.errors.push(msg);
        } else if (row[f] && !cl[f]) cl[f] = row[f];
      });
    }
    cl.lines.push(line);
    const role = IMPORT_ROLES[impFold(row.role)] || null;
    if (!role) { cl.errors.push('Row ' + line + ': the role "' + (row.role || 'empty') + '" is not Sales Rep or Coordinator'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email)) { cl.errors.push('Row ' + line + ': invalid email "' + (row.email || 'empty') + '"'); return; }
    if (cl.people.some(function (p) { return p.mail === row.email && p.role === role; })) return;
    const person = { mail: row.email, name: row.personName, role: role, member: impMember(row.email), error: '' };
    if (person.member && !impSameRole(person.member, role)) person.error = 'Already has the role ' + impMemberRole(person.member) + ' in Solvo Platform';
    else if (roleOfMail[row.email] && roleOfMail[row.email] !== role) person.error = 'Comes in the file as ' + impRoleLabel(roleOfMail[row.email]) + ' too. A person has one role';
    else roleOfMail[row.email] = role;
    cl.people.push(person);
  });

  groups.forEach(function (cl) {
    const errors = cl.errors;
    if (!cl.code) errors.unshift('The client code is missing');
    if (!cl.name) errors.unshift('The client name is missing');
    cl.country = impCountry(cl.countryRaw);
    if (cl.countryRaw && !cl.country) errors.push('The country "' + cl.countryRaw + '" is not United States or Spain');
    if (!cl.people.some(function (p) { return p.role === 'comercial' && !p.error; })) errors.push('The client has no Sales Rep');
    // Cruza por código de cliente; si no, por dominio, si trae sitio web; si no, por nombre.
    const dom = impDomain(cl.website);
    const byCode = cl.code ? MOCK_COMPANIES.find(function (c) { return c.clientCode === cl.code; }) : null;
    const byDomain = !byCode && dom ? MOCK_COMPANIES.find(function (c) { return impDomain(c.website || c.domain) === dom; }) : null;
    const byName = !byCode && !byDomain && cl.name ? MOCK_COMPANIES.filter(function (c) { return impName(c.name) === impName(cl.name); }) : [];
    if (byName.length > 1) errors.push('The name matches ' + byName.length + ' companies: ' + byName.map(function (c) { return c.name; }).join(', '));
    cl.match = byCode || byDomain || (byName.length === 1 ? byName[0] : null);
    cl.matchBy = byCode ? 'client code' : byDomain ? 'domain' : cl.match ? 'name' : '';
    if (cl.match && cl.code && cl.match.clientCode && cl.match.clientCode !== cl.code) {
      errors.push(cl.match.name + ' already has the client code ' + cl.match.clientCode);
    }
    // Los datos del CSV reemplazan a los de la empresa cuando son diferentes.
    cl.changes = !cl.match ? [] : IMP_FIELDS.map(function (f) {
      const to = f.csv ? f.csv(cl) : cl[f.key];
      const from = f.current(cl.match) || '';
      // El nombre cambia solo si es otro nombre, no por mayúsculas, signos o la forma societaria.
      const same = f.key === 'name' ? impName(to) === impName(from) : impFold(to) === impFold(from);
      return to && !same ? { label: f.label, from: from, to: to } : null;
    }).filter(Boolean);
  });
  imp.clients = groups;
}

function impPersonChip(p) {
  const name = p.member ? p.member.name : (p.name || p.mail);
  const title = p.error ? p.error + '. This assignment is not imported.'
    : p.member ? p.mail : 'Not in Solvo Platform yet. Created as ' + impRoleLabel(p.role) + ' when you import.';
  return '<span class="im-person' + (p.error ? ' is-error' : p.member ? '' : ' is-new') + '" title="' + impEsc(title) + '">' +
    impEsc(name) + (p.error ? '<span class="im-flag">Error</span>' : p.member ? '' : '<span class="im-new">New</span>') + '</span>';
}

function impRemoveBtn(i) {
  return '<button type="button" class="im-remove" onclick="impRemove(' + i + ')" aria-label="Remove from the import" title="Remove from the import">' +
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button>';
}

function impRender() {
  const body = document.getElementById('importBody');
  const foot = document.getElementById('importFooter');
  if (!imp.clients.length) {
    body.innerHTML =
      '<p class="im-lead">Upload a CSV with your current clients and their Sales Reps and coordinators. Clients already in Solvo Platform are updated; the rest are created.</p>' +
      '<label class="im-drop" for="importFile">' +
        '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" x2="12" y1="3" y2="15"></line></svg>' +
        '<strong>Choose a CSV file</strong><span>One assignment per row</span></label>' +
      '<input type="file" id="importFile" accept=".csv,text/csv" hidden onchange="impOnFile(this)">' +
      '<div class="im-template"><div><strong>Template</strong><span>' + IMPORT_HEADERS.map(impEsc).join(' · ') + '. Each row assigns one person to a client as Sales Rep or Coordinator; a client with several people repeats in several rows. Client code, client name, role and person email are required. Without a country, the client stays in United States.</span></div>' +
      '<button type="button" class="op-actionbtn" onclick="impDownloadTemplate()">Download template</button></div>' +
      '<div class="r4-err" id="importErr" style="display:none"></div>';
    foot.innerHTML = '<button class="btn btn-secondary" onclick="closeImportModal()">Cancel</button>';
    return;
  }
  const live = imp.clients.filter(function (c) { return !c.removed; });
  const ok = live.filter(function (c) { return !c.errors.length; });
  const created = ok.filter(function (c) { return !c.match; }).length;
  const edited = ok.length - created;
  const newPeople = Array.from(new Set([].concat.apply([], ok.map(function (c) { return c.people.filter(function (p) { return !p.member && !p.error; }).map(function (p) { return p.mail; }); })))).length;
  const errs = live.length - ok.length;
  const removed = imp.clients.length - live.length;
  body.innerHTML =
    '<div class="im-filebar"><span><strong>' + impEsc(imp.fileName) + '</strong> · ' + imp.rowCount + ' rows · ' + imp.clients.length + ' clients' +
      (removed ? ' · ' + removed + ' removed' : '') + '</span>' +
      '<button type="button" class="r4-linkbtn" onclick="impReset()">Choose another file</button></div>' +
    '<div class="im-summary">' +
      '<span><strong>' + created + '</strong> to create</span><span><strong>' + edited + '</strong> to edit</span>' +
      '<span' + (newPeople ? ' class="is-info"' : '') + '><strong>' + newPeople + '</strong> new ' + (newPeople === 1 ? 'person' : 'people') + '</span>' +
      '<span' + (errs ? ' class="is-error"' : '') + '><strong>' + errs + '</strong> with errors</span></div>' +
    '<div class="r4-tablewrap im-tablewrap"><table class="r4-table im-table"><thead><tr><th>Client</th><th>Action</th><th>Matches</th><th>Sales Reps</th><th>Coordinators</th><th class="im-xcol"><span class="sr-only">Remove</span></th></tr></thead><tbody>' +
    imp.clients.map(function (c, i) {
      if (c.removed) return '';
      const rows = '<span class="r4-cellsub">' + (c.lines.length === 1 ? 'Row ' : 'Rows ') + c.lines.join(', ') + '</span>';
      if (c.errors.length) {
        return '<tr class="is-error"><td><span class="r4-cellname">' + impEsc(c.name || '—') + '</span><span class="r4-cellsub">' + impEsc(c.code || 'No code') + '</span>' + rows + '</td>' +
          '<td><span class="badge badge-error">Error</span></td><td colspan="3" class="im-reason">' + impEsc(c.errors.join('. ')) + '. This client is not imported.</td><td class="im-xcol">' + impRemoveBtn(i) + '</td></tr>';
      }
      const reps = c.people.filter(function (p) { return p.role === 'comercial'; });
      const coords = c.people.filter(function (p) { return p.role === 'coordinador'; });
      const changes = c.changes.length
        ? '<ul class="im-changes">' + c.changes.map(function (ch) {
            return '<li><span class="im-changes-field">' + impEsc(ch.label) + '</span> ' + (ch.from ? '<s>' + impEsc(ch.from) + '</s> → ' : '') + impEsc(ch.to) + '</li>';
          }).join('') + '</ul>'
        : (c.match ? '<span class="r4-cellsub">Only the assignments change</span>' : '');
      return '<tr><td><span class="r4-cellname">' + impEsc(c.name) + '</span><span class="r4-cellsub">' + impEsc(c.code + ' · ' + (c.country ? c.country.name : 'United States')) + '</span>' + rows + '</td>' +
        '<td>' + (c.match ? '<span class="badge badge-info">Edit</span>' : '<span class="badge badge-success">Create</span>') + '</td>' +
        '<td>' + (c.match ? '<span class="r4-cellname">' + impEsc(c.match.name) + '</span><span class="r4-cellsub">By ' + c.matchBy + '</span>' + changes : '<span class="r4-muted">New company</span>') + '</td>' +
        '<td><span class="im-people">' + (reps.length ? reps.map(impPersonChip).join('') : '<span class="r4-muted">None</span>') + '</span></td>' +
        '<td><span class="im-people">' + (coords.length ? coords.map(impPersonChip).join('') : '<span class="r4-muted">Keeps the current ones</span>') + '</span></td>' +
        '<td class="im-xcol">' + impRemoveBtn(i) + '</td></tr>';
    }).join('') + '</tbody></table></div>' +
    '<p class="im-legend"><span class="im-new">New</span> Not in Solvo Platform yet: created with their role when you import. <span class="im-flag">Error</span> The assignment is not imported; the client loads with the others.</p>';
  foot.innerHTML = '<button class="btn btn-secondary" onclick="closeImportModal()">Cancel</button>' +
    '<button class="btn btn-primary" id="importConfirm"' + (ok.length ? '' : ' disabled') + ' onclick="impApply()">Import ' + ok.length + ' ' + (ok.length === 1 ? 'client' : 'clients') + '</button>';
}

function impRemove(i) { if (imp.clients[i]) { imp.clients[i].removed = true; impRender(); } }

function openImportModal() {
  if (!canImportClients()) return;
  impReset();
  document.getElementById('importModal').classList.add('active');
}
function closeImportModal() { document.getElementById('importModal').classList.remove('active'); }
function impReset() { imp.clients = []; imp.fileName = ''; imp.rowCount = 0; impRender(); }
function impOnFile(input) {
  const f = input.files && input.files[0]; if (!f) return;
  const reader = new FileReader();
  reader.onload = function () { impLoadText(String(reader.result || ''), f.name); };
  reader.readAsText(f);
}
function impLoadText(text, name) {
  impBuildPreview(text);
  if (!imp.clients.length || imp.rowCount > IMPORT_MAX_ROWS) {
    const many = imp.rowCount > IMPORT_MAX_ROWS;
    imp.clients = []; imp.fileName = '';
    impRender();
    const e = document.getElementById('importErr');
    e.textContent = many ? 'The file has more than ' + IMPORT_MAX_ROWS.toLocaleString('en-US') + ' rows. Split it in smaller files.' : 'The file has no client rows. Use the template.';
    e.style.display = 'block';
    return;
  }
  imp.fileName = name;
  impRender();
}
function impDownloadTemplate() {
  const sample = [
    ['C-3900', 'TechCorp Solutions', 'Sales Rep', 'Carlos Mendoza', 'carlos.mendoza@solvo.global', 'https://techcorp.com', 'United States', 'Florida', 'Miami'],
    ['C-3900', 'TechCorp Solutions', 'Coordinator', 'Ana Rodríguez', 'ana.rodriguez@solvo.global', 'https://techcorp.com', 'United States', 'Florida', 'Miami'],
    ['C-4012', 'Northwind Logistics', 'Sales Rep', 'María García', 'maria.garcia@solvo.global', '', '', '', ''],
    ['C-4012', 'Northwind Logistics', 'Sales Rep', 'Sofía Ramírez', 'sofia.ramirez@solvo.global', '', '', '', '']
  ];
  downloadBlob(new Blob([buildCSVText(sample.map(function (r) { const o = {}; IMPORT_HEADERS.forEach(function (h, i) { o[h] = r[i]; }); return o; }), IMPORT_HEADERS)], { type: 'text/csv;charset=utf-8;' }), 'clients-template.csv');
}

let impSeq = 1;
function impApply() {
  const ok = imp.clients.filter(function (c) { return !c.removed && !c.errors.length; });
  let created = 0, edited = 0, people = 0;
  const idOf = function (p) {
    if (p.member) return p.member.id;
    let m = impMember(p.mail);
    if (!m) {
      // La persona nueva se crea con el nombre y el rol que trae el CSV.
      const words = (p.name || p.mail.split('@')[0].split(/[._-]/).map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(' ')).split(/\s+/);
      m = { id: 'uuid-staff-imp-' + (impSeq++), name: words.join(' '), shortName: words[0] + (words[1] ? ' ' + words[1].charAt(0) + '.' : ''), email: p.mail, roleKey: p.role, title: impRoleLabel(p.role), isActive: true };
      TEAM_MEMBERS.push(m); people++;
    }
    return m.id;
  };
  ok.forEach(function (cl) {
    let c = cl.match;
    const country = cl.country || (c ? null : impCountry('US'));
    if (!c) {
      c = { id: 'comp-imp-' + (impSeq++), name: cl.name, website: cl.website || null, createdAt: new Date().toISOString().slice(0, 10) };
      MOCK_COMPANIES.push(c); created++;
    } else edited++;
    cl.changes.forEach(function (ch) { if (ch.label === 'Name') c.name = cl.name; if (ch.label === 'Website') c.website = cl.website; });
    if (country) { c.countryCode = country.code; c.country = country.name; }
    if (cl.state) c.state = cl.state;
    if (cl.city) c.city = cl.city;
    if (cl.state || cl.city) c.location = [c.city, c.state].filter(Boolean).join(', ');
    c.clientCode = cl.code; c.type = 'client'; c.pipelineStage = 'client';
    const valid = cl.people.filter(function (p) { return !p.error; });
    const reps = valid.filter(function (p) { return p.role === 'comercial'; }).map(idOf);
    const coords = valid.filter(function (p) { return p.role === 'coordinador'; }).map(idOf);
    // Los Sales Rep del CSV reemplazan a los actuales; los coordinadores también, si vienen. El SDR no cambia.
    setSalesReps(c, reps);
    if (coords.length) setCoordinators(c, coords);
    // Sus vacantes heredan las asignaciones; las de asignación manual no cambian.
    MOCK_VACANCIES.filter(function (v) { return v.companyId === c.id && v.comercialType !== 'direct'; }).forEach(function (v) {
      setSalesReps(v, reps); if (coords.length) setCoordinators(v, coords); v.comercialType = 'inherited';
    });
  });
  const errs = imp.clients.filter(function (c) { return !c.removed && c.errors.length; }).length;
  closeImportModal();
  showToast(created + ' created · ' + edited + ' edited · ' + errs + ' with errors' + (people ? ' · ' + people + ' new ' + (people === 1 ? 'person' : 'people') : ''), errs ? 'info' : 'success');
  if (typeof render === 'function') render();
}
