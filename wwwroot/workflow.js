const auditStatuses = ['Geplant', 'In Durchführung', 'In Review', 'Abgeschlossen'];
const findingStatuses = ['Offen', 'In Bearbeitung', 'Abgeschlossen'];
const actionStatuses = ['Offen', 'In Bearbeitung', 'Zu verifizieren', 'Abgeschlossen'];
const riskLevels = ['Kritisch', 'Hoch', 'Mittel', 'Niedrig'];
const frameworks = ['ISO/IEC 27001:2022', 'DSGVO', 'NIS2', 'DORA', 'EU-KI-Verordnung'];
const phases = ['Planung', 'Durchführung', 'Review', 'Abschluss'];
const formatDate = new Intl.DateTimeFormat('de-DE', { dateStyle: 'medium', timeZone: 'UTC' });
const compareText = new Intl.Collator('de-DE', { numeric: true });
const closed = 'Abgeschlossen';
const collections = {
    audits: {
        title: 'Prüfaufträge', singular: 'Prüfauftrag', create: 'Prüfauftrag anlegen',
        section: 'Auditmanagement', symbol: 'clipboard',
        description: 'Prüfumfang, Verantwortlichkeiten und Auditphasen auf einen Blick.',
    },
    units: {
        title: 'Prüfungsuniversum', singular: 'Prüfbare Einheit', create: 'Einheit anlegen', prefix: 'U',
        section: 'Auditplanung', symbol: 'grid',
        description: 'Prüfbare Organisationseinheiten, Prozesse und Systeme mit Risiko und Prüfzyklus.',
    },
    findings: {
        title: 'Feststellungen', singular: 'Feststellung', create: 'Feststellung erfassen', prefix: 'F',
        section: 'Nachverfolgung', symbol: 'flag',
        description: 'Abweichungen, Nachweise und Empfehlungen aus den Prüfaufträgen.',
    },
    actions: {
        title: 'Maßnahmen', singular: 'Maßnahme', create: 'Maßnahme anlegen', prefix: 'M',
        section: 'Nachverfolgung', symbol: 'check',
        description: 'Fristen, Umsetzung und Wirksamkeitsprüfung in einer Übersicht.',
    },
};

const tones = {
    'Geplant': 'neutral', 'In Durchführung': 'blue', 'In Review': 'amber',
    'Abgeschlossen': 'green', 'Offen': 'neutral', 'In Bearbeitung': 'blue',
    'Zu verifizieren': 'amber', 'Kritisch': 'red', 'Hoch': 'amber',
    'Mittel': 'blue', 'Niedrig': 'green',
};

function safe(value) {
    return String(value ?? '').replace(/[&<>"']/g, character => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    })[character]);
}

function date(value) {
    const timestamp = new Date(`${value}T00:00:00Z`);
    return Number.isNaN(timestamp.getTime()) ? '–' : formatDate.format(timestamp);
}

export function unitDue(unit) {
    if (!unit.lastAudit || !Number.isInteger(Number(unit.cycle)) || Number(unit.cycle) < 1) return '';
    const [year, month, day] = unit.lastAudit.split('-').map(Number);
    const target = new Date(Date.UTC(year, month - 1 + Number(unit.cycle), 1));
    if (Number.isNaN(target.getTime())) return '';
    const endOfMonth = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0));
    target.setUTCDate(Math.min(day, endOfMonth.getUTCDate()));
    return target.toISOString().slice(0, 10);
}

function percent(value) {
    return Math.min(100, Math.max(0, Number(value) || 0));
}

function progress(value, text = true) {
    const amount = percent(value);
    return `<span class="wf-progress"><span class="wf-progress-track" role="progressbar" aria-label="Umsetzungsstand" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${amount}"><span style="width:${amount}%"></span></span>${text ? `<strong>${amount} %</strong>` : ''}</span>`;
}

function badge(value) {
    const tone = Object.hasOwn(tones, value) ? tones[value] : 'neutral';
    return `<span class="wf-badge is-${tone}"><i aria-hidden="true"></i>${safe(value || 'Nicht erfasst')}</span>`;
}

function isOverdue(item, today) {
    return Boolean(item.due && item.due < today && item.status !== closed);
}

function dateCell(value, overdue) {
    return `<span class="wf-date${overdue ? ' is-overdue' : ''}">${date(value)}${overdue ? '<small>Überfällig</small>' : ''}</span>`;
}

function getSection(page) {
    return page === 'universe' ? 'units' : page === 'plan' ? 'audits' : page;
}

function getPage(section) {
    return section === 'units' ? 'universe' : section;
}

function routeLink(glyph, section, item, subtitle = '') {
    return `<button type="button" class="wf-record" data-route="${getPage(section)}" data-id="${safe(item.id)}">
        <span><small>${safe(item.id)}</small><strong>${safe(item.title)}</strong>${subtitle ? `<span>${safe(subtitle)}</span>` : ''}</span>
        <span class="wf-record-arrow" aria-hidden="true">${glyph('chevron-right', 15)}</span>
    </button>`;
}

function serviceLink(section, item) {
    if (!item) return '–';
    return `<button class="wf-inline-link" type="button" data-route="${getPage(section)}" data-id="${safe(item.id)}">${safe(item.title)}</button>`;
}

function find(data, section, id) {
    return data[section].find(item => item.id === id);
}

function parentAudit(data, section, item) {
    if (section === 'audits') return item;
    if (section === 'findings') return find(data, 'audits', item.auditId);
    if (section === 'actions') {
        const finding = find(data, 'findings', item.findingId);
        return finding && find(data, 'audits', finding.auditId);
    }
    return undefined;
}

function pickRecords(data, section, organization, year) {
    return data[section].filter(item => {
        const audit = parentAudit(data, section, item);
        if (organization && (item.organization || audit?.organization) !== organization) return false;
        return section === 'units' || !year || year === 'all' || (audit?.start || audit?.due || '').startsWith(year);
    });
}

function matchesQuery(data, section, item, query) {
    const term = query.toLocaleLowerCase('de-DE').trim();
    if (!term) return true;
    const audit = parentAudit(data, section, item);
    const finding = section === 'actions' ? find(data, 'findings', item.findingId) : undefined;
    return [item.id, item.title, item.organization, item.owner, item.framework, item.category,
        item.risk, item.severity, item.status, audit?.title, audit?.organization, finding?.title]
        .some(value => value?.toLocaleLowerCase('de-DE').includes(term));
}

function prepareCsvCell(value) {
    const raw = String(value ?? '');
    const guarded = /^[\s]*[=+\-@]|^[\t\r\n]/.test(raw) ? `'${raw}` : raw;
    return `"${guarded.replaceAll('"', '""')}"`;
}

function csv(filename, headers, rows) {
    const content = [headers, ...rows].map(row => row.map(prepareCsvCell).join(';')).join('\r\n');
    const url = URL.createObjectURL(new Blob(['\uFEFF', content], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportRecords(section, data, records, year) {
    const suffix = /^\d{4}$/.test(year ?? '') ? `-${year}` : '';
    const exports = {
        audits: [
            'pruefplan', ['Nr.', 'Prüfauftrag', 'Organisation', 'Prüfgrundlage', 'Auditphase', 'Beginn', 'Ende', 'Prüfungsleitung', 'Prüfumfang', 'Prüfziele', 'Notizen'],
            item => [item.id, item.title, item.organization, item.framework, item.status, item.start, item.due, item.owner, item.scope, item.objectives, item.notes],
        ],
        units: [
            'pruefungsuniversum', ['Nr.', 'Einheit', 'Organisation', 'Kategorie', 'Risiko', 'Verantwortlich', 'Letzte Prüfung', 'Nächste Prüfung', 'Prüfzyklus in Monaten'],
            item => [item.id, item.title, item.organization, item.category, item.risk, item.owner, item.lastAudit, unitDue(item), item.cycle],
        ],
        findings: [
            'feststellungen', ['Nr.', 'Feststellung', 'Prüfauftrag', 'Schweregrad', 'Status', 'Frist', 'Verantwortlich', 'Kriterium', 'Beschreibung', 'Nachweis', 'Empfehlung'],
            item => [item.id, item.title, find(data, 'audits', item.auditId)?.title, item.severity, item.status, item.due, item.owner, item.reference, item.description, item.evidence, item.recommendation],
        ],
        actions: [
            'massnahmen', ['Nr.', 'Maßnahme', 'Feststellung', 'Status', 'Frist', 'Verantwortlich', 'Fortschritt in Prozent', 'Beschreibung'],
            item => [item.id, item.title, find(data, 'findings', item.findingId)?.title, item.status, item.due, item.owner, item.progress, item.description],
        ],
    };
    const [name, headers, row] = exports[section];
    csv(`${name}${suffix}.csv`, headers, records.map(row));
}

function table(section, records, context, { condensed = false, sortKey = '', sortDirection = 1 } = {}) {
    const { data, icon, today } = context;
    const catalog = {
        audits: [
            ['title', 'Prüfauftrag', item => routeLink(icon, section, item, item.organization)],
            ['framework', 'Prüfgrundlage', item => `<span class="wf-framework">${safe(item.framework || '–')}</span>`],
            ['status', 'Auditphase', item => badge(item.status)],
            ['start', 'Beginn', item => dateCell(item.start, false)],
            ['due', 'Ende', item => dateCell(item.due, isOverdue(item, today))],
            ['owner', 'Prüfungsleitung', item => safe(item.owner || '–')],
        ],
        units: [
            ['title', 'Prüfbare Einheit', item => routeLink(icon, section, item, item.organization)],
            ['category', 'Kategorie', item => safe(item.category || '–')],
            ['risk', 'Risiko', item => badge(item.risk)],
            ['due', 'Nächste Prüfung', item => {
                const due = unitDue(item);
                return due ? dateCell(due, due < today) : '<span class="wf-muted">Noch nicht geprüft</span>';
            }],
            ['owner', 'Verantwortlich', item => safe(item.owner || '–')],
        ],
        findings: [
            ['title', 'Feststellung', item => routeLink(icon, section, item, parentAudit(data, section, item)?.title)],
            ['severity', 'Schweregrad', item => badge(item.severity)],
            ['status', 'Status', item => badge(item.status)],
            ['due', 'Frist', item => dateCell(item.due, isOverdue(item, today))],
            ['owner', 'Verantwortlich', item => safe(item.owner || '–')],
        ],
        actions: [
            ['title', 'Maßnahme', item => routeLink(icon, section, item, find(data, 'findings', item.findingId)?.title)],
            ['status', 'Status', item => badge(item.status)],
            ['due', 'Frist', item => dateCell(item.due, isOverdue(item, today))],
            ['owner', 'Verantwortlich', item => safe(item.owner || '–')],
            ['progress', 'Fortschritt', item => progress(item.progress)],
        ],
    };
    const columns = condensed ? catalog[section].filter(([key]) => key !== 'owner') : catalog[section];
    const sortValue = item => section === 'units' && sortKey === 'due' ? unitDue(item) : item[sortKey];
    const visible = sortKey ? [...records].sort((first, second) => (
        compareText.compare(sortValue(first) ?? '', sortValue(second) ?? '') * sortDirection
    )) : records;
    if (!visible.length) {
        return `<div class="wf-empty">${icon(collections[section].symbol, 26)}<strong>Keine Einträge gefunden</strong><p>${condensed ? 'Hier erscheinen die verknüpften Einträge.' : 'Ändere die Suche oder die gewählten Filter.'}</p></div>`;
    }
    return `<div class="wf-table-scroll"><table class="wf-table">
        <thead><tr>${columns.map(([key, label]) => {
            const sort = key === sortKey ? (sortDirection > 0 ? 'ascending' : 'descending') : '';
            const hint = sort ? (sortDirection > 0 ? '↑' : '↓') : '↕';
            return condensed ? `<th scope="col">${label}</th>` : `<th scope="col"${sort ? ` aria-sort="${sort}"` : ''}><button data-sort="${key}" type="button">${label} <span aria-hidden="true">${hint}</span></button></th>`;
        }).join('')}</tr></thead>
        <tbody>${visible.map(item => `<tr>${columns.map(([, , cell]) => `<td>${cell(item)}</td>`).join('')}</tr>`).join('')}</tbody>
    </table></div>`;
}

function yearsFor(data, year) {
    return [...new Set([year, ...data.audits.map(item => (item.start || item.due || '').slice(0, 4))])]
        .filter(value => /^\d{4}$/.test(value ?? ''))
        .sort((first, second) => second.localeCompare(first));
}

function organizationsFor(data, organization) {
    return [...new Set([organization, ...data.audits.map(item => item.organization), ...data.units.map(item => item.organization)])]
        .filter(Boolean)
        .sort(compareText.compare);
}

function option(value, label, current) {
    return `<option value="${safe(value)}"${value === current ? ' selected' : ''}>${safe(label)}</option>`;
}

function scopeControls(context, section, current) {
    const { data, icon } = context;
    const years = yearsFor(data, current.year);
    const organizations = organizationsFor(data, current.organization);
    return `<div class="wf-filters">
        <label class="wf-search" for="wf-search">${icon('search', 16)}<input id="wf-search" type="search" value="${safe(current.query)}" placeholder="In der Liste suchen" aria-label="In der Liste suchen" autocomplete="off"></label>
        <label class="wf-select"><span>Organisation</span><select data-scope="organization">${option('', 'Alle Organisationen', current.organization)}${organizations.map(value => option(value, value, current.organization)).join('')}</select></label>
        ${section === 'units' ? '' : `<label class="wf-select"><span>Jahr</span><select data-scope="year">${option('', 'Alle Jahre', current.year)}${years.map(value => option(value, value, current.year)).join('')}</select></label>`}
    </div>`;
}

function heading(context, { section, title, description, buttons = '' }) {
    return `<header class="wf-heading">
        <div><p class="wf-kicker">${safe(section)}</p><h1>${safe(title)}</h1><p class="wf-intro">${safe(description)}</p></div>
        ${buttons ? `<div class="wf-heading-buttons">${buttons}</div>` : ''}
    </header>`;
}

function createButton(context, section, defaults = {}) {
    const meta = collections[section];
    return `<button type="button" class="button primary" data-create="${section}"${Object.entries(defaults).map(([key, value]) => ` data-default-${key}="${safe(value)}"`).join('')}>${context.icon('plus', 16)} ${safe(meta.create)}</button>`;
}

function exportButton(context, section, label = 'CSV exportieren') {
    return `<button type="button" class="button" data-export="${section}">${context.icon('download', 16)} ${safe(label)}</button>`;
}

function summaryCard(icon, symbol, label, value, detail, tone = 'green') {
    return `<div class="wf-stat panel"><span class="wf-stat-icon is-${tone}">${icon(symbol, 19)}</span>
        <div><p>${safe(label)}</p><strong>${safe(value)}</strong><small>${safe(detail)}</small></div>
    </div>`;
}

function listSummary(context, section, records) {
    const { icon, today, page } = context;
    const open = records.filter(item => item.status !== closed);
    const overdue = open.filter(item => isOverdue(item, today)).length;
    if (page === 'plan' || section === 'audits') {
        return [
            summaryCard(icon, 'calendar', 'Prüfaufträge', records.length, 'Im ausgewählten Zeitraum'),
            summaryCard(icon, 'clipboard', 'In Durchführung oder Review', open.filter(item => item.status !== 'Geplant').length, `${open.filter(item => item.status === 'Geplant').length} in Planung`, 'blue'),
            summaryCard(icon, 'check', 'Abgeschlossen', records.length - open.length, 'Beendete Prüfaufträge'),
        ].join('');
    }
    if (section === 'units') {
        return [
            summaryCard(icon, 'grid', 'Prüfbare Einheiten', records.length, 'Im ausgewählten Bereich'),
            summaryCard(icon, 'flag', 'Erhöhtes Risiko', records.filter(item => ['Kritisch', 'Hoch'].includes(item.risk)).length, 'Kritisch oder hoch', 'amber'),
            summaryCard(icon, 'clock', 'Frist überschritten', records.filter(item => unitDue(item) && unitDue(item) < today).length, 'Nächste Prüfung überfällig', 'red'),
        ].join('');
    }
    return [
        summaryCard(icon, collections[section].symbol, `Offene ${collections[section].title}`, open.length, 'Einschließlich laufender Bearbeitung'),
        summaryCard(icon, 'clock', 'Überfällig', overdue, 'Frist überschritten', 'red'),
        summaryCard(icon, 'check', 'Abgeschlossen', records.length - open.length, section === 'actions' ? 'Erledigte Maßnahmen' : 'Geschlossene Feststellungen', 'blue'),
    ].join('');
}

function listFilters(section, today) {
    const common = [['all', 'Alle', () => true]];
    if (section === 'units') {
        return common.concat([
            ['high', 'Kritisch oder hoch', item => ['Kritisch', 'Hoch'].includes(item.risk)],
            ['late', 'Überfällig', item => Boolean(unitDue(item) && unitDue(item) < today)],
            ['never', 'Noch nicht geprüft', item => !item.lastAudit],
            ['cycle', 'Außerhalb des Zyklus', item => !item.lastAudit || (unitDue(item) || '9999') < today],
        ]);
    }
    const statuses = section === 'audits' ? auditStatuses : section === 'findings' ? findingStatuses : actionStatuses;
    if (section !== 'audits') common.push(['active', 'Offene', item => item.status !== closed]);
    common.push(['late', 'Überfällig', item => isOverdue(item, today)]);
    return common.concat(statuses.filter(status => section === 'audits' || status !== 'Offen')
        .map(status => [status, status, item => item.status === status]));
}

function quarter(item) {
    const month = Number((item.start || item.due || '').slice(5, 7));
    return month >= 1 && month <= 12 ? Math.ceil(month / 3) : 0;
}

function quarterlyPlan(context, items, selected) {
    return `<section class="panel wf-quarter-panel" aria-labelledby="wf-quarter-title">
        <div class="wf-panel-heading"><h2 id="wf-quarter-title">Verteilung im Prüfjahr</h2><button class="wf-inline-link" type="button" data-quarter="0" aria-pressed="${selected === 0}">Gesamtes Jahr anzeigen</button></div>
        <div class="wf-quarters">${[1, 2, 3, 4].map((number, index) => {
            const inQuarter = items.filter(item => quarter(item) === number);
            const finished = inQuarter.filter(item => item.status === closed).length;
            const months = ['Jan – Mär', 'Apr – Jun', 'Jul – Sep', 'Okt – Dez'];
            return `<button type="button" class="wf-quarter" data-quarter="${number}" aria-pressed="${selected === number}">
                <span>Q${number}<small>${months[index]}</small></span><strong>${inQuarter.length}</strong>
                <span>${finished} abgeschlossen</span>${progress(inQuarter.length ? Math.round(finished / inQuarter.length * 100) : 0, false)}
            </button>`;
        }).join('')}</div>
    </section>`;
}

function renderList(container, context, section, current) {
    const { icon, page } = context;
    const meta = collections[section];
    const planning = page === 'plan';
    container.innerHTML = heading(context, {
        section: planning ? 'Auditplanung' : meta.section,
        title: planning ? 'Jahresplan' : meta.title,
        description: planning ? 'Plane Prüfaufträge nach Quartal und verfolge den Abschluss im Prüfjahr.' : meta.description,
        buttons: exportButton(context, section) + createButton(context, section),
    }) + `
    <div class="wf-stats" data-list-stats></div>
    ${planning ? '<div data-list-quarters></div>' : ''}
    <section class="panel wf-list-panel" aria-labelledby="wf-list-title">
        <div class="wf-panel-heading"><h2 id="wf-list-title">${planning ? 'Prüfaufträge im Jahresplan' : meta.title}</h2><span class="wf-count" data-list-count aria-live="polite"></span></div>
        ${scopeControls(context, section, current)}
        <div class="wf-chips" role="group" aria-label="Ansicht filtern" data-list-chips></div>
        <div data-list-table></div>
    </section>`;
    updateList(container, context, section, current);
}

function scopedRecords(context, section, current) {
    const { data } = context;
    return pickRecords(data, section, current.organization, current.year)
        .filter(item => matchesQuery(data, section, item, current.query));
}

function updateList(container, context, section, current) {
    const scoped = scopedRecords(context, section, current);
    const filters = listFilters(section, context.today);
    const withinQuarter = scoped.filter(item => !current.quarter || quarter(item) === current.quarter);
    const filter = filters.find(([key]) => key === current.filter)?.[2] ?? (() => true);
    const shown = withinQuarter.filter(filter);
    container.querySelector('[data-list-stats]').innerHTML = listSummary(context, section, scoped);
    if (context.page === 'plan') container.querySelector('[data-list-quarters]').innerHTML = quarterlyPlan(context, scoped, current.quarter);
    container.querySelector('[data-list-count]').textContent = shown.length === 1 ? '1 Eintrag' : `${shown.length} Einträge`;
    container.querySelector('[data-list-chips]').innerHTML = filters.map(([key, label, predicate]) => `<button class="wf-chip" type="button" data-list-filter="${safe(key)}" aria-pressed="${current.filter === key}">${safe(label)} <span>${withinQuarter.filter(predicate).length}</span></button>`).join('');
    container.querySelector('[data-list-table]').innerHTML = table(section, shown, context, current);
    current.shown = shown;
}

function definition(label, content) {
    return `<div><dt>${safe(label)}</dt><dd>${content || '–'}</dd></div>`;
}

function detailText(label, content) {
    return `<div class="wf-detail-text"><h3>${safe(label)}</h3><p>${safe(content || 'Noch nicht dokumentiert')}</p></div>`;
}

function detailPanel(title, body, button = '') {
    return `<section class="panel wf-detail-panel"><div class="wf-panel-heading"><h2>${safe(title)}</h2>${button}</div>${body}</section>`;
}

function relationPanel(context, section, records, defaults) {
    return detailPanel(collections[section].title, table(section, records, context, { condensed: true }), createButton(context, section, defaults));
}

function detailOverview(context, section, item) {
    const { data, today } = context;
    if (section === 'audits') {
        return [
            definition('Organisation', safe(item.organization)),
            definition('Prüfbare Einheit', serviceLink('units', find(data, 'units', item.unitId))),
            definition('Prüfgrundlage', safe(item.framework)),
            definition('Prüfungsleitung', safe(item.owner)),
            definition('Beginn', date(item.start)),
            definition('Geplantes Ende', dateCell(item.due, isOverdue(item, today))),
        ].join('');
    }
    if (section === 'units') {
        const due = unitDue(item);
        return [
            definition('Organisation', safe(item.organization)),
            definition('Kategorie', safe(item.category)),
            definition('Verantwortlich', safe(item.owner)),
            definition('Letzte Prüfung', item.lastAudit ? date(item.lastAudit) : 'Noch nicht geprüft'),
            definition('Prüfzyklus', item.cycle ? `${safe(item.cycle)} Monate` : ''),
            definition('Nächste Prüfung', due ? dateCell(due, due < today) : ''),
        ].join('');
    }
    if (section === 'findings') {
        return [
            definition('Prüfauftrag', serviceLink('audits', find(data, 'audits', item.auditId))),
            definition('Kriterium', safe(item.reference)),
            definition('Verantwortlich', safe(item.owner)),
            definition('Frist', dateCell(item.due, isOverdue(item, today))),
        ].join('');
    }
    return [
        definition('Feststellung', serviceLink('findings', find(data, 'findings', item.findingId))),
        definition('Prüfauftrag', serviceLink('audits', parentAudit(data, section, item))),
        definition('Verantwortlich', safe(item.owner)),
        definition('Frist', dateCell(item.due, isOverdue(item, today))),
        definition('Umsetzungsstand', progress(item.progress)),
    ].join('');
}

function phaseTrack(item) {
    const stage = auditStatuses.indexOf(item.status);
    return `<ol class="wf-phases" aria-label="Auditphase">${phases.map((label, index) => `<li${index === stage ? ' aria-current="step"' : ''} class="${index < stage ? 'is-done' : index === stage ? 'is-current' : ''}"><span>${index + 1}</span>${label}</li>`).join('')}</ol>`;
}

function detailContent(context, section, item) {
    const { data } = context;
    if (section === 'audits') {
        const findings = data.findings.filter(found => found.auditId === item.id);
        const findingIds = new Set(findings.map(found => found.id));
        const actions = data.actions.filter(action => findingIds.has(action.findingId));
        return detailPanel('Auftragsdossier', `<div class="wf-details-grid">${detailText('Prüfumfang', item.scope)}${detailText('Prüfziele', item.objectives)}${detailText('Arbeitspapier · Notizen', item.notes)}</div>`)
            + relationPanel(context, 'findings', findings, { 'audit-id': item.id })
            + (actions.length ? detailPanel('Maßnahmen zum Prüfauftrag', table('actions', actions, context, { condensed: true })) : '');
    }
    if (section === 'units') {
        return detailPanel('Beschreibung', `<div class="wf-detail-body"><p class="wf-prewrap">${safe(item.description || 'Noch nicht dokumentiert')}</p></div>`)
            + relationPanel(context, 'audits', data.audits.filter(audit => audit.unitId === item.id), { 'unit-id': item.id, organization: item.organization });
    }
    if (section === 'findings') {
        return detailPanel('Prüfergebnis', `<div class="wf-details-grid">${detailText('Sachverhalt', item.description)}${detailText('Nachweis', item.evidence)}${detailText('Empfehlung', item.recommendation)}</div>`)
            + relationPanel(context, 'actions', data.actions.filter(action => action.findingId === item.id), { 'finding-id': item.id });
    }
    return detailPanel('Umsetzung', `<div class="wf-detail-body"><p class="wf-prewrap">${safe(item.description || 'Noch nicht dokumentiert')}</p></div>`);
}

function renderDetail(container, context, section, item) {
    const { icon } = context;
    const meta = collections[section];
    const listPage = context.page === 'plan' ? context.page : getPage(section);
    container.innerHTML = `
        <button class="wf-back" type="button" data-route="${listPage}">${icon('arrow-left', 16)} ${safe(context.page === 'plan' ? 'Jahresplan' : meta.title)}</button>
        ${heading(context, {
            section: `${meta.singular} · ${item.id}`,
            title: item.title,
            description: section === 'audits' || section === 'units' ? item.organization || '' : parentAudit(context.data, section, item)?.title || '',
            buttons: `<button class="button primary" type="button" data-edit="${section}" data-id="${safe(item.id)}">${icon('edit', 16)} Bearbeiten</button>`,
        })}
        <section class="panel wf-detail-overview" aria-labelledby="wf-overview-title">
            <div class="wf-panel-heading"><h2 id="wf-overview-title">Übersicht</h2><div class="wf-detail-badges">${item.status ? badge(item.status) : ''}${item.severity || item.risk ? badge(item.severity || item.risk) : ''}</div></div>
            ${section === 'audits' ? phaseTrack(item) : ''}
            <dl class="wf-definition">${detailOverview(context, section, item)}</dl>
        </section>
        ${detailContent(context, section, item)}
    `;
}

function renderReports(container, context, current) {
    container.innerHTML = heading(context, {
        section: 'Auswertung', title: 'Berichte',
        description: 'Erstelle eine Arbeitsgrundlage für Management-Reviews und die Nachverfolgung.',
    }) + `
    <section class="panel wf-report-scope" aria-labelledby="wf-report-scope-title">
        <div class="wf-panel-heading"><h2 id="wf-report-scope-title">Berichtsumfang</h2></div>
        ${scopeControls(context, 'audits', current)}
    </section>
    <div data-report-content></div>`;
    updateReports(container, context, current);
}

function updateReports(container, context, current) {
    const { icon, today } = context;
    const audits = scopedRecords(context, 'audits', current);
    const findings = scopedRecords(context, 'findings', current);
    const actions = scopedRecords(context, 'actions', current);
    const completed = audits.filter(item => item.status === closed).length;
    const serious = findings.filter(item => item.status !== closed && ['Kritisch', 'Hoch'].includes(item.severity)).length;
    const overdue = actions.filter(item => isOverdue(item, today)).length;
    const completion = audits.length ? Math.round(completed / audits.length * 100) : 0;
    const summaries = [
        summaryCard(icon, 'clipboard', 'Abschlussquote', `${completion} %`, `${completed} von ${audits.length} Prüfaufträgen`),
        summaryCard(icon, 'flag', 'Offene schwere Feststellungen', serious, 'Kritischer oder hoher Schweregrad', 'amber'),
        summaryCard(icon, 'clock', 'Überfällige Maßnahmen', overdue, 'Frist überschritten', 'red'),
    ].join('');
    const downloads = [
        ['audits', 'Prüfplan', 'Aufträge mit Auditphase, Terminen und Prüfungsleitung.', audits.length],
        ['findings', 'Feststellungsbericht', 'Prüfergebnisse mit Kriterien, Nachweisen und Empfehlungen.', findings.length],
        ['actions', 'Maßnahmenbericht', 'Umsetzungsstand, Verantwortlichkeiten und Fristen.', actions.length],
    ];
    container.querySelector('[data-report-content]').innerHTML = `
        <div class="wf-stats">${summaries}</div>
        <section class="panel wf-report-list" aria-labelledby="wf-download-title">
            <div class="wf-panel-heading"><h2 id="wf-download-title">Berichte herunterladen</h2></div>
            ${downloads.map(([section, title, description, count]) => `<div class="wf-report-row">
                <span class="wf-stat-icon is-blue">${icon(collections[section].symbol, 20)}</span>
                <div><h3>${safe(title)}</h3><p>${safe(description)}</p></div>
                <span class="wf-count">${count} ${count === 1 ? 'Eintrag' : 'Einträge'}</span>
                ${exportButton(context, section, 'CSV herunterladen')}
            </div>`).join('')}
        </section>`;
}

function creationId(data, section, record) {
    const prefix = section === 'audits' ? `A-${record.start.slice(2, 4)}-` : collections[section].prefix + '-';
    const existing = new Set(data[section].map(item => item.id));
    const highest = data[section].reduce((max, item) => {
        const sequence = item.id.startsWith(prefix) ? item.id.slice(prefix.length) : '';
        return /^\d{1,8}$/.test(sequence) ? Math.max(max, Number(sequence)) : max;
    }, 0);
    let next = highest + 1;
    while (existing.has(prefix + String(next).padStart(3, '0'))) next += 1;
    return prefix + String(next).padStart(3, '0');
}

function formFields(section, context) {
    const { data } = context;
    const title = ['title', 'Titel', 'text', true, { max: 180 }];
    const owner = ['owner', section === 'audits' ? 'Prüfungsleitung' : 'Verantwortlich', 'text', true, { max: 120 }];
    const org = ['organization', 'Organisation', 'text', true, { max: 120, suggestions: organizationsFor(data, context.organization) }];
    const due = ['due', 'Frist', 'date', true];
    const description = ['description', 'Beschreibung', 'textarea', false];
    const unitChoices = data.units.map(item => [item.id, `${item.title} · ${item.organization}`]);
    const auditChoices = data.audits.map(item => [item.id, `${item.id} · ${item.title}`]);
    const findingChoices = data.findings.map(item => [item.id, `${item.id} · ${item.title}`]);
    const choices = values => ({ options: values.map(value => [value, value]) });
    if (section === 'audits') {
        return [title, ['unitId', 'Prüfbare Einheit', 'select', false, { options: unitChoices }], org,
            ['framework', 'Prüfgrundlage', 'text', true, { max: 120, suggestions: frameworks }],
            ['status', 'Auditphase', 'select', true, choices(auditStatuses)], owner,
            ['start', 'Beginn', 'date', true], ['due', 'Geplantes Ende', 'date', true],
            ['scope', 'Prüfumfang', 'textarea', false], ['objectives', 'Prüfziele', 'textarea', false],
            ['notes', 'Arbeitspapier · Notizen', 'textarea', false]];
    }
    if (section === 'units') {
        return [title, org, ['category', 'Kategorie', 'text', true, { max: 100, suggestions: ['Prozess', 'System', 'Organisationseinheit', 'Dienstleister'] }],
            ['risk', 'Risiko', 'select', true, choices(riskLevels)], owner, ['lastAudit', 'Letzte Prüfung', 'date', false],
            ['cycle', 'Prüfzyklus in Monaten', 'number', true, { min: 1, max: 120 }], description];
    }
    if (section === 'findings') {
        return [title, ['auditId', 'Prüfauftrag', 'select', true, { options: auditChoices }], owner, due,
            ['severity', 'Schweregrad', 'select', true, choices(riskLevels)], ['status', 'Status', 'select', true, choices(findingStatuses)],
            ['reference', 'Prüfkriterium oder Referenz', 'text', false, { max: 180 }], ['description', 'Sachverhalt', 'textarea', true],
            ['evidence', 'Nachweis', 'textarea', false], ['recommendation', 'Empfehlung', 'textarea', false]];
    }
    return [title, ['findingId', 'Feststellung', 'select', true, { options: findingChoices }], owner, due,
        ['status', 'Status', 'select', true, choices(actionStatuses)], ['progress', 'Fortschritt in Prozent', 'number', true, { min: 0, max: 100 }], description];
}

function inputField([name, label, type, required, config = {}], record) {
    const current = record[name] ?? '';
    const shared = `id="wf-field-${name}" name="${name}"${required ? ' required' : ''}${name === 'title' ? ' autofocus' : ''}`;
    let control;
    if (type === 'textarea') control = `<textarea ${shared} rows="3" maxlength="4000">${safe(current)}</textarea>`;
    else if (type === 'select') control = `<select ${shared}>
        ${option('', required ? 'Bitte auswählen' : 'Keine Zuordnung', current)}
        ${config.options.map(([value, text]) => option(value, text, current)).join('')}
    </select>`;
    else {
        const bounds = type === 'number' ? ` min="${config.min}" max="${config.max}" step="1"`
            : type === 'date' ? ' min="1900-01-01" max="2200-12-31"' : ` maxlength="${config.max || 180}"`;
        const list = config.suggestions?.length ? ` list="wf-suggest-${name}"` : '';
        control = `<input type="${type}" ${shared} value="${safe(current)}"${bounds}${list}>`;
        if (list) control += `<datalist id="wf-suggest-${name}">${config.suggestions.map(value => option(value, value)).join('')}</datalist>`;
    }
    const full = ['textarea'].includes(type) || name === 'title';
    return `<label class="wf-form-field${full ? ' wf-form-wide' : ''}" for="wf-field-${name}"><span>${safe(label)}${required ? ' <span aria-hidden="true">*</span>' : ''}</span>${control}</label>`;
}

let saving = false;

function openEditor(container, context, section, original, defaults = {}) {
    if (container.querySelector('.wf-dialog')) return;
    const { data, icon, navigate, page, save, today } = context;
    const meta = collections[section];
    const initial = {
        audits: { status: 'Geplant', start: today, organization: context.organization ?? '' },
        units: { risk: 'Mittel', cycle: 12, organization: context.organization ?? '' },
        findings: { severity: 'Mittel', status: 'Offen' },
        actions: { status: 'Offen', progress: 0 },
    };
    const record = original || { ...initial[section], ...defaults };
    const fields = formFields(section, context);
    const title = original ? `${meta.singular} bearbeiten` : meta.create;
    const dialog = document.createElement('dialog');
    dialog.className = 'wf-dialog';
    dialog.setAttribute('aria-labelledby', 'wf-dialog-title');
    dialog.innerHTML = `<form>
        <header class="wf-dialog-header"><div>${original ? `<p class="wf-kicker">${safe(original.id)}</p>` : ''}<h2 id="wf-dialog-title">${safe(title)}</h2></div>
            <button type="button" class="button wf-icon-button" data-close-editor aria-label="Schließen">${icon('x', 20)}</button>
        </header>
        <div class="wf-dialog-body">${fields.map(field => inputField(field, record)).join('')}</div>
        <div class="wf-form-error" role="alert" hidden></div>
        <footer class="wf-dialog-footer"><button type="button" class="button" data-close-editor>Abbrechen</button><button type="submit" class="button primary">Speichern</button></footer>
    </form>`;
    const form = dialog.querySelector('form');
    const error = dialog.querySelector('.wf-form-error');
    const submit = dialog.querySelector('[type="submit"]');
    const parent = section === 'findings' ? ['audits', 'Erfasse zuerst einen Prüfauftrag.'] : section === 'actions' ? ['findings', 'Erfasse zuerst eine Feststellung.'] : undefined;
    if (!original && parent && !data[parent[0]].length) {
        error.textContent = parent[1];
        error.hidden = false;
        submit.disabled = true;
    }
    dialog.querySelectorAll('[data-close-editor]').forEach(button => button.addEventListener('click', () => dialog.close()));
    dialog.addEventListener('cancel', event => {
        if (saving) event.preventDefault();
    });
    dialog.addEventListener('close', () => {
        dialog.remove();
        if (context.entityId === 'neu') navigate(page);
    });
    form.addEventListener('input', event => {
        if (typeof event.target.setCustomValidity === 'function') event.target.setCustomValidity('');
        if (section === 'audits') form.elements.due.setCustomValidity('');
    });
    if (section === 'audits') {
        form.elements.unitId.addEventListener('change', () => {
            const unit = find(data, 'units', form.elements.unitId.value);
            if (unit) form.elements.organization.value = unit.organization;
        });
    }
    if (section === 'actions') {
        form.elements.status.addEventListener('change', () => {
            if (form.elements.status.value === closed) form.elements.progress.value = 100;
        });
    }
    form.addEventListener('submit', async event => {
        event.preventDefault();
        if (saving) return;
        const values = new FormData(form);
        const nextRecord = { ...original };
        for (const [name, label, type, required] of fields) {
            const value = String(values.get(name) ?? '').trim();
            if (required && !value) {
                form.elements[name].setCustomValidity(`Bitte fülle das Feld „${label}“ aus.`);
                form.elements[name].reportValidity();
                return;
            }
            nextRecord[name] = type === 'number' ? Number(value) : value;
        }
        if (section === 'audits' && nextRecord.due < nextRecord.start) {
            form.elements.due.setCustomValidity('Das geplante Ende muss am oder nach dem Beginn liegen.');
            form.elements.due.reportValidity();
            return;
        }
        if (section === 'actions' && nextRecord.status === closed) nextRecord.progress = 100;
        nextRecord.id = original?.id ?? creationId(data, section, nextRecord);
        const records = original ? data[section].map(item => item.id === original.id ? nextRecord : item) : [...data[section], nextRecord];
        saving = true;
        error.hidden = true;
        submit.textContent = 'Wird gespeichert …';
        form.querySelectorAll('button').forEach(button => { button.disabled = true; });
        try {
            const result = await save({ ...data, [section]: records });
            if (result === false) throw new Error('Speichern fehlgeschlagen');
            if (!original) navigate(getPage(section), nextRecord.id);
            if (dialog.isConnected && context.entityId !== 'neu') dialog.close();
        } catch (failure) {
            const message = failure instanceof Error ? failure.message : 'Speichern fehlgeschlagen.';
            error.textContent = `${message} Die Eingaben sind noch im Formular verfügbar.`;
            error.hidden = false;
        } finally {
            saving = false;
            submit.textContent = 'Speichern';
            form.querySelectorAll('button').forEach(button => { button.disabled = false; });
        }
    });
    container.append(dialog);
    dialog.showModal();
}

export function renderWorkflow(context) {
    const container = document.createElement('div');
    container.className = 'wf-page';
    const { data, page, query = '', year = '', organization = '', entityId, preset, navigate, icon } = context;
    const section = getSection(page);
    const reports = page === 'reports';
    if (!reports && !collections[section]) return container;
    const record = !reports && entityId && entityId !== 'neu' ? find(data, section, entityId) : undefined;
    const filter = { open: 'active', overdue: 'late', cycle: 'cycle' }[preset] || 'all';
    const current = { year: year === 'all' ? '' : year, organization, query, shown: [], quarter: 0, filter, sortKey: '', sortDirection: 1 };
    if (reports) renderReports(container, context, current);
    else if (record) renderDetail(container, context, section, record);
    else if (entityId && entityId !== 'neu') {
        container.innerHTML = heading(context, {
            section: collections[section].section, title: 'Eintrag nicht gefunden',
            description: 'Dieser Eintrag ist im aktuellen Arbeitsbereich nicht vorhanden.',
            buttons: `<button class="button" type="button" data-route="${page}">${icon('arrow-left', 16)} Zur Liste</button>`,
        });
    } else {
        renderList(container, context, section, current);
    }

    const refresh = () => reports ? updateReports(container, context, current) : updateList(container, context, section, current);
    const search = container.querySelector('#wf-search');
    if (search) {
        search.addEventListener('input', () => {
            current.query = search.value;
            refresh();
        });
    }
    container.addEventListener('change', event => {
        const field = event.target.dataset.scope;
        if (field) {
            current[field] = event.target.value;
            refresh();
        }
    });
    container.addEventListener('click', event => {
        const button = event.target.closest('button');
        if (!button || !container.contains(button)) return;
        const { route, id, create, edit, listFilter, sort, quarter: quarterValue, export: download } = button.dataset;
        if (route) navigate(route, id);
        else if (create) {
            const defaults = {};
            for (const key of ['auditId', 'findingId', 'unitId', 'organization']) {
                const value = button.dataset[`default${key[0].toUpperCase()}${key.slice(1)}`];
                if (value) defaults[key] = value;
            }
            if (!defaults.organization && current.organization) defaults.organization = current.organization;
            openEditor(container, context, create, undefined, defaults);
        } else if (edit) openEditor(container, context, edit, find(data, edit, id));
        else if (listFilter) {
            current.filter = listFilter;
            refresh();
            container.querySelector(`[data-list-filter="${CSS.escape(listFilter)}"]`)?.focus();
        } else if (quarterValue !== undefined) {
            current.quarter = Number(quarterValue);
            refresh();
            container.querySelector(`[data-quarter="${quarterValue}"]`)?.focus();
        } else if (sort) {
            current.sortDirection = current.sortKey === sort ? -current.sortDirection : 1;
            current.sortKey = sort;
            refresh();
            container.querySelector(`[data-sort="${CSS.escape(sort)}"]`)?.focus();
        } else if (download) {
            exportRecords(download, data, reports ? scopedRecords(context, download, current) : current.shown, current.year);
        }
    });
    if (!reports && entityId === 'neu' && !saving) {
        queueMicrotask(() => {
            if (container.isConnected) openEditor(container, context, section);
        });
    }
    return container;
}
