import { randomUUID } from 'node:crypto';
import { controlTreeEntries, initializeCompleteDashboardForm, regenerateInsertedControlIds, validateControlIds } from '../core/index.js';
import { object, requireValue, text } from '../contracts/values.js';
function slot(root, name) {
    const matches = controlTreeEntries(root).filter(({ control }) => control.nv_label === name);
    requireValue(matches.length === 1, 'DashboardTemplateSlotInvalid', name);
    return matches[0].control;
}
function heading(root, name, value) {
    const head = object(slot(root, name).attrs.headc, name);
    object(head.title, name).value = value;
}
/** Assemble an approved visual plan locally from the same publication as its Builder profiles. */
export async function composeDashboardLayout(catalog, design, signal) {
    const title = text(design.title, 'title');
    const { allowedScopes } = await catalog.resolveInstruction('DashboardAgent', signal);
    const layoutDir = 'samples/dashboard/layout/';
    const [form, index] = await Promise.all(['samples/dashboard/form/default.json', layoutDir + 'index.json']
        .map(path => catalog.get(path, allowedScopes, signal)));
    const { relativePath, kind, contentHash, content } = form;
    const page = initializeCompleteDashboardForm(title, design.description ?? null, [{ relativePath, kind, contentHash, content }], randomUUID);
    page.actions ??= [];
    const body = slot(page, 'content');
    if (design.showHeading === false) {
        body.children = body.children.filter(c => c.nv_label !== 'page_title_section');
        page.attrs.hideHeaderAll = false;
    }
    const templates = JSON.parse(index.content).samples;
    const ids = new Set();
    if (design.metrics?.length) {
        ids.add('kpi_container');
        ids.add('kpi_card');
    }
    for (const group of design.groups ?? []) {
        if (group.split === 'input-grid')
            ids.add('section-1-column-w-grid');
        else if (group.split === '6/4')
            ids.add('section-6-4-columns');
        else {
            ids.add('card-container');
            ids.add('content_card');
        }
    }
    const samples = new Map(await Promise.all([...ids].map(async (id) => {
        const template = templates.find(t => t.id === id);
        requireValue(template, 'DashboardTemplateMissing', id);
        const doc = await catalog.get(layoutDir + template.file, allowedScopes, signal);
        return [id, doc.content];
    })));
    const instantiate = (id) => {
        const root = JSON.parse(samples.get(id));
        regenerateInsertedControlIds(root, randomUUID);
        return root;
    };
    const planned = new Map();
    if (design.metrics?.length) {
        const row = instantiate('kpi_container');
        row.children = design.metrics.map(metric => {
            const card = instantiate('kpi_card');
            heading(card, 'kpi_card_summary_title', text(metric.title, 'metric.title'));
            if (metric.icon)
                object(slot(card, 'kpi_card_icon').attrs.icon, 'icon').icon = metric.icon;
            const parent = slot(card, 'kpi_card_summary_content');
            const value = slot(parent, 'kpi_card_summary_value');
            parent.children = parent.children.map(c => c === value ? { ...metric.value, nv_label: value.nv_label } : c);
            if (metric.sourceText)
                planned.set(card.id, { sourceText: metric.sourceText, design: metric.title });
            return card;
        });
        body.children.push(row);
    }
    for (const group of design.groups ?? []) {
        const split = group.split === '6/4';
        const grid = group.split === 'input-grid';
        requireValue(Array.isArray(group.cards) && group.cards.length > 0 && (!split || group.cards.length === 2) && (!grid || group.cards.length === 1), 'DashboardLayoutCardsInvalid', 'groups/cards');
        const section = instantiate(group.split === 'input-grid' ? 'section-1-column-w-grid' : split ? 'section-6-4-columns' : 'card-container');
        group.cards.forEach((spec, index) => {
            let card = section;
            if (split)
                card = slot(section, index === 0 ? 'content_card_60_wrapper' : 'content_card_40_wrapper');
            else if (!grid)
                card = instantiate('content_card');
            heading(card, 'section_title_text', text(spec.title, 'card.title'));
            heading(card, 'section_title_description', spec.description ?? '');
            slot(card, grid ? 'section_content_grid' : 'section_content_area').children = spec.controls;
            if (spec.sourceText)
                planned.set(card.id, { sourceText: spec.sourceText, design: spec.title });
            if (!split && !grid)
                (section.children ??= []).push(card);
        });
        body.children.push(section);
    }
    body.children.push(...design.contentControls ?? []);
    validateControlIds(page);
    const entries = controlTreeEntries(page);
    const requirements = entries.flatMap(({ control, path }) => {
        const item = planned.get(String(control.id));
        return item ? [{ ...item, inputPaths: ['/dashboardSaveInput/intent/create/page' + path + '/id'] }] : [];
    });
    return { status: 'Ready', page, controlIds: entries.map(({ control }) => control.id), requirements };
}
