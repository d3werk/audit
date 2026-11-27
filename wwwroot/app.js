import { demoData } from './data.js';
import { icon } from './icons.js';
import { renderWorkflow, unitDue } from './workflow.js';

const navGroups = [
  { label: 'Cockpit', items: [['dashboard', 'Übersicht', 'layout']] },
  { label: 'Prüfungsplanung', items: [['universe', 'Prüfungsuniversum', 'grid'], ['plan', 'Jahresplan', 'calendar'], ['audits', 'Prüfaufträge', 'clipboard']] },
  { label: 'Ergebnisse', items: [['findings', 'Feststellungen', 'flag'], ['actions', 'Maßnahmen', 'check'], ['reports', 'Berichte', 'file']] }
];
const phases = ['Geplant', 'In Durchführung', 'In Review', 'Abgeschlossen'];
const severities = ['Kritisch', 'Hoch', 'Mittel', 'Niedrig'];
const phaseColors = ['#bdc5bc', '#2e849e', '#8f7560', '#52733b'];
const severityColors = ['#a34b3a', '#a16b35', '#2d86a1', '#77915e'];
const collectionPages = { audits: 'audits', units: 'universe', findings: 'findings', actions: 'actions' };
const cacheKey = 'auditwerk.workspace.v1';
const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin' }).format(new Date());
const germanDate = new Intl.DateTimeFormat('de-DE', { dateStyle: 'medium', timeZone: 'UTC' });
const app = document.querySelector('#app');
const notificationArea = document.querySelector('#notifications');

let data = structuredClone(demoData);
let organization = '';
let year = latestAuditYear(data);
let storage = 'loading';
let workspaceVersion;
let notificationTimer;

const html = value => String(value ?? '').replace(/[&<>"']/g, char => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]
));
const dateLabel = value => value ? germanDate.format(new Date(value + 'T00:00:00Z')) : '—';
const pageLabel = page => navGroups.flatMap(group => group.items).find(item => item[0] === page)?.[1] ?? 'Übersicht';
const href = (page, id = '', preset = '') => '#' + page + (id ? '/' + encodeURIComponent(id) : '') + (preset ? '?ansicht=' + encodeURIComponent(preset) : '');

function currentRoute() {
  const [path, search = ''] = location.hash.slice(1).split('?');
  const [page, encodedId] = path.split('/');
  let entityId = '';
  try {
    entityId = decodeURIComponent(encodedId ?? '');
  } catch {
    // Invalid fragments fall back to the page overview.
  }
  return {
    page: navGroups.some(group => group.items.some(item => item[0] === page)) ? page : 'dashboard',
    entityId,
    preset: new URLSearchParams(search).get('ansicht') ?? ''
  };
}

function navigate(page, id = '', preset = '') {
  const target = href(page, id, preset);
  if (location.hash === target) render();
  else location.hash = target;
}

function latestAuditYear(workspace) {
  return workspace.audits.map(audit => audit.start.slice(0, 4)).sort().at(-1) ?? today.slice(0, 4);
}

function notify(message) {
  notificationArea.textContent = message;
  clearTimeout(notificationTimer);
  notificationTimer = setTimeout(() => { notificationArea.textContent = ''; }, 5200);
}

async function loadWorkspace() {
  try {
    const response = await fetch('/api/workspace', { headers: { Accept: 'application/json' }, cache: 'no-store' });
    if (response.status === 204) {
      storage = 'server';
      workspaceVersion = response.headers.get('ETag');
    } else if (response.ok && response.headers.get('content-type')?.includes('application/json')) {
      data = await response.json();
      storage = 'server';
      workspaceVersion = response.headers.get('ETag');
    } else if ([404, 405].includes(response.status)) {
      storage = 'browser';
      const cached = localStorage.getItem(cacheKey);
      if (cached) data = JSON.parse(cached);
    } else {
      throw new Error('Arbeitsbereich konnte nicht geladen werden.');
    }
  } catch {
    storage = 'error';
    notify('Lokaler Speicher nicht erreichbar. Die Beispieldaten sind schreibgeschützt.');
  }
  year = latestAuditYear(data);
  render();
}

async function save(nextData) {
  if (storage === 'server') {
    const headers = { 'Content-Type': 'application/json' };
    if (workspaceVersion) headers['If-Match'] = workspaceVersion;
    const response = await fetch('/api/workspace', {
      method: 'PUT',
      headers,
      body: JSON.stringify(nextData)
    });
    if (response.status === 412) {
      throw new Error('Der Arbeitsstand wurde in einem anderen Fenster geändert. Lade die Seite neu und wiederhole die Änderung.');
    }
    if (!response.ok) {
      const problem = await response.json().catch(() => null);
      throw new Error(problem?.detail ?? problem?.error ?? 'Änderung konnte nicht gespeichert werden.');
    }
    workspaceVersion = response.headers.get('ETag');
  } else if (storage === 'browser') {
    localStorage.setItem(cacheKey, JSON.stringify(nextData));
  } else {
    throw new Error('Der Arbeitsbereich steht derzeit nur zum Lesen zur Verfügung.');
  }
  data = nextData;
  render();
}

function render() {
  const route = currentRoute();
  app.innerHTML = `
    <div class="shell">
      <aside class="sidebar" id="navigation">
        <a class="brand" href="#dashboard" aria-label="Auditwerk, Übersicht">
          <img src="/mark.svg" width="39" height="39" alt="">
          <span><strong>Auditwerk</strong><small>Auditmanagement</small></span>
        </a>
        <nav class="navigation" aria-label="Hauptnavigation">
          ${navGroups.map(group => `
            <div class="nav-group">
              <p>${group.label}</p>
              ${group.items.map(([page, title, symbol]) => `
                <a href="${href(page)}"${route.page === page ? ' class="active" aria-current="page"' : ''}>
                  ${icon(symbol, 17)} <span>${title}</span>
                </a>`).join('')}
            </div>`).join('')}
        </nav>
        <div class="sidebar-foot">
          <div class="space-icon">${icon('shield', 18)}</div>
          <div><strong>EU-Arbeitsbereich</strong><small>${storage === 'browser' ? 'Browser-Demo' : 'Lokale Prüfungsumgebung'}</small></div>
        </div>
      </aside>
      <div class="main-shell">
        <header class="topbar">
          <button class="icon-button menu-button" type="button" aria-label="Menü" aria-expanded="false" aria-controls="navigation">${icon('menu')}</button>
          <div class="breadcrumbs"><span>Auditmanagement</span>${icon('chevron-right', 13)}<strong>${pageLabel(route.page)}</strong></div>
          <div class="top-actions">
            <div class="global-search">
              <div class="search-box">
                ${icon('search', 17)}
                <input id="search" type="search" placeholder="Arbeitsbereich durchsuchen" aria-label="Arbeitsbereich durchsuchen" aria-controls="search-results" aria-expanded="false" autocomplete="off">
                <kbd>Strg K</kbd>
              </div>
              <div class="search-results" id="search-results" hidden></div>
            </div>
            <button class="icon-button help-button" type="button" aria-label="Hilfe" title="Hilfe">${icon('help', 19)}</button>
            <span class="top-divider"></span>
            <span class="avatar" aria-label="Lokale Prüfung" title="Lokale Prüfung">AW</span>
          </div>
        </header>
        <main id="workspace" class="workspace" tabindex="-1"></main>
      </div>
    </div>
    <dialog id="help-dialog" class="help-dialog">
      <div class="dialog-heading"><h2>Mit Auditwerk arbeiten</h2><button class="icon-button" type="button" aria-label="Schließen">${icon('x')}</button></div>
      <p>Beginne im Prüfungsuniversum oder lege direkt einen Prüfauftrag an. Feststellungen werden einem Auftrag zugeordnet. Maßnahmen verfolgen die Umsetzung bis zur Verifizierung.</p>
      <p>Mit <kbd>Strg K</kbd> suchst du nach Prüfaufträgen, Einheiten, Feststellungen und Maßnahmen.</p>
      <p class="muted">${storage === 'browser' ? 'Änderungen werden in diesem Browser gespeichert.' : 'Der lokale Arbeitsbereich startet mit fiktiven Beispieldaten.'}</p>
    </dialog>`;
  const workspace = document.querySelector('#workspace');
  if (route.page === 'dashboard') {
    workspace.innerHTML = dashboard();
    document.querySelector('#year').addEventListener('change', event => { year = event.target.value; render(); document.querySelector('#year').focus(); });
    document.querySelector('#organization').addEventListener('change', event => { organization = event.target.value; render(); document.querySelector('#organization').focus(); });
  } else {
    workspace.append(renderWorkflow({ ...route, query: '', year, organization, data, navigate, save, icon, notify, today }));
  }
  document.title = pageLabel(route.page) + ' · Auditwerk';
  const menu = document.querySelector('.menu-button');
  menu.addEventListener('click', () => {
    const open = document.querySelector('.shell').classList.toggle('menu-open');
    menu.setAttribute('aria-expanded', String(open));
  });
  const help = document.querySelector('#help-dialog');
  document.querySelector('.help-button').addEventListener('click', () => help.showModal());
  help.querySelector('button').addEventListener('click', () => help.close());
  setupSearch();
}

function scopedData() {
  const audits = data.audits.filter(audit => audit.start.startsWith(year + '-') && (!organization || audit.organization === organization));
  const auditIds = new Set(audits.map(audit => audit.id));
  const findings = data.findings.filter(finding => auditIds.has(finding.auditId) && finding.status !== 'Abgeschlossen');
  const findingIds = new Set(data.findings.filter(finding => auditIds.has(finding.auditId)).map(finding => finding.id));
  const actions = data.actions.filter(action => findingIds.has(action.findingId) && action.status !== 'Abgeschlossen');
  const units = data.units.filter(unit => !organization || unit.organization === organization);
  return { audits, findings, actions, units };
}

function outsideCycle(unit) {
  if (!unit.lastAudit) return true;
  const due = unitDue(unit);
  return Boolean(due && due < today);
}

function dashboard() {
  const { audits, findings, actions, units } = scopedData();
  const organizations = [...new Set([...data.audits, ...data.units].map(item => item.organization))].sort();
  const years = [...new Set([year, today.slice(0, 4), ...data.audits.map(item => item.start.slice(0, 4))])].filter(Boolean).sort().reverse();
  const phaseCounts = phases.map(status => audits.filter(audit => audit.status === status).length);
  const severityCounts = severities.map(severity => findings.filter(finding => finding.severity === severity).length);
  const late = actions.filter(action => action.due && action.due < today).length;
  const offCycle = units.filter(outsideCycle).length;
  const completed = phaseCounts[3];
  const cards = [
    { label: 'Jahresplan erfüllt', value: `${completed}<small> / ${audits.length}</small>`, sub: 'Prüfaufträge abgeschlossen', symbol: 'calendar', color: 'green', target: href('plan') },
    { label: 'Offene Feststellungen', value: findings.length, sub: `${severityCounts[0] + severityCounts[1]} mit Schweregrad hoch oder kritisch`, symbol: 'flag', color: 'blue', target: href('findings', '', 'open') },
    { label: 'Überfällige Maßnahmen', value: late, sub: `Von ${actions.length} offenen Maßnahmen`, symbol: 'clock', color: 'warm', target: href('actions', '', 'overdue') },
    { label: 'Einheiten außerhalb des Zyklus', value: offCycle, sub: `Von ${units.length} prüfbaren Einheiten`, symbol: 'layers', color: 'moss', target: href('universe', '', 'cycle') }
  ];
  return `
    <section class="dashboard-intro" aria-labelledby="dashboard-title">
      <div>
        <p class="eyebrow"><span></span> Interne Revision</p>
        <h1 id="dashboard-title">Prüfungs-Cockpit</h1>
        <p class="intro-description">Jahresplan, Prüfungsfortschritt und Feststellungen im Überblick.</p>
      </div>
      <a class="button primary create-audit" href="${href('audits', 'neu')}">${icon('plus', 18)} Neuer Prüfauftrag</a>
    </section>
    <div class="filterbar">
      <label class="filter-field">
        ${icon('calendar', 16)}<select id="year" aria-label="Prüfjahr">${years.map(value => `<option${year === value ? ' selected' : ''} value="${html(value)}">Prüfjahr ${html(value)}</option>`).join('')}</select>${icon('chevron-down', 14)}
      </label>
      <label class="filter-field filter-org">
        ${icon('building', 16)}<select id="organization" aria-label="Organisation"><option value="">Alle Organisationen</option>${organizations.map(item => `<option${organization === item ? ' selected' : ''} value="${html(item)}">${html(item)}</option>`).join('')}</select>${icon('chevron-down', 14)}
      </label>
      <div class="data-scope"><span></span>${storage === 'error' ? 'Schreibgeschützte Ansicht' : 'Lokaler Arbeitsbereich'}</div>
    </div>
    <section class="metric-grid" aria-label="Kennzahlen">
      ${cards.map(card => `
        <a class="metric panel" data-color="${card.color}" href="${card.target}">
          <div class="metric-head"><div class="metric-icon">${icon(card.symbol, 19)}</div><span class="metric-jump">${icon('arrow-up-right', 17)}</span></div>
          <strong class="metric-value">${card.value}</strong>
          <span class="metric-label">${card.label}</span>
          <span class="metric-sub">${card.sub}</span>
        </a>`).join('')}
    </section>
    <div class="chart-grid">
      <section class="panel chart-panel" aria-labelledby="phase-title">
        <div class="panel-heading"><span class="section-icon">${icon('chart', 18)}</span><div><h2 id="phase-title">Prüfaufträge nach Phase</h2><p>Planung bis Abschluss</p></div><span class="heading-aside">${audits.length} gesamt</span></div>
        <div class="bar-chart">
          ${phaseCounts.map((count, index) => `
            <div class="bar-row">
              <span>${phases[index]}</span>
              <div class="bar-track"><span style="--bar-fill:${audits.length ? Math.round(count / audits.length * 100) : 0}%; --bar-color:${phaseColors[index]}"></span></div>
              <strong>${count}</strong>
            </div>`).join('')}
        </div>
      </section>
      <section class="panel chart-panel" aria-labelledby="severity-title">
        <div class="panel-heading"><span class="section-icon blue">${icon('flag', 18)}</span><div><h2 id="severity-title">Feststellungen nach Schweregrad</h2><p>Offene Feststellungen im Prüfjahr</p></div></div>
        <div class="donut-layout">
          ${donut(severityCounts, findings.length)}
          <div class="legend">
            ${severityCounts.map((count, index) => `<div><span class="legend-key" style="--key:${severityColors[index]}"></span><span>${severities[index]}</span><strong>${count}</strong></div>`).join('')}
          </div>
        </div>
      </section>
    </div>
    <section class="panel plan-preview" aria-labelledby="plan-title">
      <div class="panel-heading">
        <span class="section-icon">${icon('calendar', 18)}</span>
        <div><h2 id="plan-title">Jahresplan ${html(year)}</h2><p>Prüfaufträge im ausgewählten Zeitraum</p></div>
        <a class="button text-button" href="${href('plan')}">Zum Jahresplan ${icon('arrow-right', 16)}</a>
      </div>
      ${audits.length ? `
        <div class="table-scroll"><table>
          <thead><tr><th>Prüfauftrag</th><th>Regelwerk</th><th>Status</th><th>Frist</th><th><span class="visually-hidden">Details</span></th></tr></thead>
          <tbody>${audits.slice(0, 5).map(audit => `
            <tr>
              <td><a class="audit-name" href="${href('audits', audit.id)}">${html(audit.title)}</a><small>${html(audit.id)} <span>·</span> ${html(audit.organization)}</small></td>
              <td><span class="framework">${html(audit.framework)}</span></td>
              <td><span class="badge" data-phase="${phases.indexOf(audit.status)}"><span></span>${html(audit.status)}</span></td>
              <td>${dateLabel(audit.due)}</td>
              <td><a class="row-link" href="${href('audits', audit.id)}" aria-label="${html(audit.title)} öffnen">${icon('chevron-right', 17)}</a></td>
            </tr>`).join('')}</tbody>
        </table></div>` : '<p class="empty-preview">Für diese Auswahl sind keine Prüfaufträge vorhanden.</p>'}
    </section>`;
}

function donut(counts, total) {
  let used = 0;
  const segments = counts.flatMap((count, index) => {
    if (!count) return [];
    const from = used / total * 100;
    used += count;
    return [`${severityColors[index]} ${from}% ${used / total * 100}%`];
  });
  const background = segments.length ? `conic-gradient(${segments.join(', ')})` : '#e9ebe5';
  return `<div class="donut" style="background:${background}" aria-label="${total} offene Feststellungen"><div class="donut-middle"><strong>${total}</strong><small>Offen</small></div></div>`;
}

function setupSearch() {
  const search = document.querySelector('#search');
  const results = document.querySelector('#search-results');
  function hideResults() {
    results.hidden = true;
    search.setAttribute('aria-expanded', 'false');
  }
  function showResults() {
    const query = search.value.trim().toLocaleLowerCase('de');
    if (!query) {
      hideResults();
      return;
    }
    const matches = Object.entries(collectionPages).flatMap(([collection, page]) => (
      data[collection].filter(item => [item.title, item.id, item.organization, item.framework, item.owner]
        .some(value => value?.toLocaleLowerCase('de').includes(query))).map(item => ({ page, item }))
    )).slice(0, 9);
    results.innerHTML = matches.length
      ? matches.map(({ page, item }) => `<a href="${href(page, item.id)}"><strong>${html(item.title)}</strong><small>${html(item.id)} · ${pageLabel(page)}</small></a>`).join('')
      : '<p>Keine passenden Einträge.</p>';
    results.hidden = false;
    search.setAttribute('aria-expanded', 'true');
  }
  search.addEventListener('input', showResults);
  search.addEventListener('focus', showResults);
  search.addEventListener('keydown', event => {
    if (event.key === 'Escape') hideResults();
    if (event.key === 'Enter' || event.key === 'ArrowDown') {
      const first = results.querySelector('a');
      if (results.hidden || !first) return;
      event.preventDefault();
      if (event.key === 'Enter') first.click();
      else first.focus();
    }
  });
  results.addEventListener('click', hideResults);
  const wrapper = search.closest('.global-search');
  wrapper.addEventListener('focusout', event => {
    if (!wrapper.contains(event.relatedTarget)) hideResults();
  });
  wrapper.addEventListener('keydown', event => {
    if (event.key === 'Escape' && event.target !== search) {
      search.focus();
      hideResults();
    }
  });
}

window.addEventListener('hashchange', () => {
  render();
  document.querySelector('#workspace').focus({ preventScroll: true });
  window.scrollTo(0, 0);
});
document.addEventListener('keydown', event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && !document.querySelector('dialog[open]')) {
    event.preventDefault();
    document.querySelector('#search').focus();
  }
});
loadWorkspace();
