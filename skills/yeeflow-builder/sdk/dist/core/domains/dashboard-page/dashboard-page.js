import { hasDashboardSourceExtension } from '../../../contracts/dashboard-page.js';
import { assertJson, canonicalJson, deepFreeze, exact, int64, object, requireValue, text } from '../../../contracts/values.js';
import { controlTreeEntries, validateControlIds } from '../../controls.js';
import { validateDashboardChartSource, validateDashboardTableSource, validateDataReportSource } from '../data-report/data-report.js';
import { compileViewFilterSchema, diffViewPaths } from '../list/view-structure.js';
import { validateFilterDomain } from '../list/filter.js';
import { requireFixedResources } from '../../../contracts/fixed-resources.js';
import { contentDigest } from '../../content-digest.js';
import { compileAppSchema } from '../app/schema.js';
import { initializeCompleteDashboardForm, validateCompleteDashboardForm } from './form-support.js';
export const DASHBOARD_RESOURCE_PATHS = deepFreeze(['schemas/dashboard/form/schema.json', 'schemas/data-filter/schema.json',
    ...['collection', 'dynamic-field', 'summary', 'dashboard-chart', 'container', 'heading', 'codein'].map(n => 'schemas/control/' + n + '/schema.json'),
    'schemas/action/step/setvar/schema.json', 'schemas/control/shared/preconditions-4ae9c342.json', 'samples/dashboard/form/default.json', 'samples/dashboard/layout/section-template-1-column.json',
    'samples/control/collection/default.json', 'samples/control/summary/default.json', 'samples/control/dashboard-chart/default.json']);
export const DASHBOARD_RESOURCE_REQUIREMENTS = deepFreeze(DASHBOARD_RESOURCE_PATHS.map(path => [path, path.startsWith('schemas/') ? 'Schema' : 'Sample']));
export const DASHBOARD_BAR_CHART_SCHEMA = 'schemas/control/bar-chart/schema.json';
export const DASHBOARD_PIE_CHART_SCHEMA = 'schemas/control/pie-chart/schema.json';
export const DASHBOARD_DATA_LIST_SCHEMA = 'schemas/control/data-list/schema.json';
const dashboardTableColumnSchema = 'schemas/control/shared/listarr-f49714c0.json';
export function dashboardResourceRequirements(includeBarChart, includeDataList, includePieChart = false) {
    return [
        ...DASHBOARD_RESOURCE_REQUIREMENTS,
        ...(includeBarChart ? [[DASHBOARD_BAR_CHART_SCHEMA, 'Schema']] : []),
        ...(includeDataList ? [[DASHBOARD_DATA_LIST_SCHEMA, 'Schema'], [dashboardTableColumnSchema, 'Schema']] : []),
        ...(includePieChart ? [[DASHBOARD_PIE_CHART_SCHEMA, 'Schema']] : []),
    ];
}
export function validateDashboardResources(resources) {
    const requirements = dashboardResourceRequirements(resources.some(r => r.relativePath === DASHBOARD_BAR_CHART_SCHEMA), resources.some(r => r.relativePath === DASHBOARD_DATA_LIST_SCHEMA || r.relativePath === dashboardTableColumnSchema), resources.some(r => r.relativePath === DASHBOARD_PIE_CHART_SCHEMA));
    requireFixedResources(resources, requirements);
    requireValue(resources.length === requirements.length, 'DashboardResourceSetMismatch', 'resources');
}
const dashboardAnalyticsTypes = ['summary', 'dashboard-chart', 'bar-chart', 'pie-chart'];
const dimensionCharts = ['bar-chart', 'pie-chart'];
const unsupportedReactHooks = ['useState', 'useEffect', 'useContext', 'useReducer', 'useCallback', 'useMemo', 'useRef',
    'useImperativeHandle', 'useLayoutEffect', 'useDebugValue', 'useId', 'useTransition', 'useDeferredValue',
    'useSyncExternalStore', 'useInsertionEffect'];
function unsupportedHook(script) {
    return unsupportedReactHooks.find(hook => new RegExp(`(?:\\.\\s*|\\[\\s*['"]|\\b)${hook}(?:['"]\\s*\\])?\\s*\\)?\\s*\\(`).test(script));
}
function updateDashboardControl(page, controlId, replacement) {
    const update = (children, prefix) => {
        if (!children)
            return undefined;
        const index = children.findIndex(control => control.id === controlId);
        if (index >= 0) {
            if (replacement === null)
                children.splice(index, 1);
            else
                children[index] = structuredClone(replacement);
            return `${prefix}/${index}`;
        }
        for (let index = 0; index < children.length; index++) {
            const path = update(children[index].children, `${prefix}/${index}/children`);
            if (path)
                return path;
        }
        return undefined;
    };
    return update(page.children, '/LayoutView/children');
}
export function dashboardAnalyticsEntries(page) {
    return controlTreeEntries(page).filter(({ control }) => dashboardAnalyticsTypes.includes(String(control.type)));
}
export function hasDashboardBarChart(page) {
    return page !== undefined && dashboardAnalyticsEntries(page).some(({ control }) => control.type === 'bar-chart');
}
export function hasDashboardPieChart(page) {
    return page !== undefined && dashboardAnalyticsEntries(page).some(({ control }) => control.type === 'pie-chart');
}
export function hasDashboardDataList(page) {
    return page !== undefined && controlTreeEntries(page).some(({ control }) => control.type === 'data-list');
}
const json = (value) => { assertJson(value); return value; };
const equal = (a, b) => a !== undefined && b !== undefined && canonicalJson(json(a)) === canonicalJson(json(b));
function resource(resources, path) {
    const found = resources.filter(r => r.relativePath === path);
    requireValue(found.length === 1, 'DashboardResourceUnavailable', path);
    return object(JSON.parse(found[0].content), path);
}
/** Only the declared semantic projection, not layout/style rewriting. Data filters have their separate shared compiler. */
function metadataProjection(value, declaration, path, resources) {
    const d = object(declaration, 'metadata');
    if (d.properties) {
        const props = object(d.properties, 'metadata/properties');
        for (const [k, v] of Object.entries(object(value, path))) {
            requireValue(Object.hasOwn(props, k), 'DashboardMetadataPropertyInvalid', path + '/' + k);
            metadataProjection(v, props[k], path + '/' + k, resources);
        }
        return;
    }
    if (d.isDataFilter === true)
        return; // Schema + field/operator semantics are checked by filter().
    if (typeof d.schemaRef === 'string') {
        compileAppSchema(json(resource(resources, d.schemaRef))).validate(json(value));
        return;
    }
    if (typeof d.description === 'string' && d.description.startsWith('{')) {
        const schema = object(JSON.parse(d.description), 'description');
        if (schema.type) {
            compileAppSchema(json(schema)).validate(json(value));
            return;
        }
    }
    const type = d.valueType;
    requireValue(type === 'enum' ? typeof value === 'string' && Object.hasOwn(object(d.enum, 'enum'), value)
        : type === 'array' ? Array.isArray(value) : type === 'object' ? value !== null && typeof value === 'object' && !Array.isArray(value)
            : typeof value === type, 'DashboardMetadataTypeInvalid', path);
}
function binding(target, source, includeAnalytics = false, includeDataList = false) {
    if (source !== null)
        object(source, 'source');
    exact(target, ['applicationId', 'listSetId', 'pageId'], [], 'target');
    Object.values(target).forEach(v => int64(v));
    requireValue(target.applicationId === target.listSetId && target.pageId !== source?.listId && target.pageId !== target.applicationId, 'DashboardTargetInvalid', 'target');
    if (source !== null) {
        // The scoped Dashboard carrier currently emits List.Type 1; other source types need their own verified carrier mapping.
        requireValue(source.listType === 1, 'DashboardSourceInvalid', 'source/listType');
        const scope = { applicationId: target.applicationId, listSetId: target.listSetId };
        if (includeDataList || source.proof === 'McpListMetadata')
            validateDashboardTableSource(source, scope);
        else if (includeAnalytics)
            validateDashboardChartSource(source, scope);
        else
            validateDataReportSource(source, scope);
    }
}
function field(source, value, key = 'FieldName') {
    requireValue(source !== null, 'DashboardSourceRequired', 'source');
    const found = source.fields.find(candidate => candidate[key] === value);
    requireValue(found, 'DashboardFieldInvalid', key === 'FieldName' ? 'fieldName' : 'fieldId');
    return found;
}
function collectionFieldControl(id, selected) {
    return { id, type: 'dynamic-field', label: selected.DisplayName, attrs: { source: '3', 'obj-f': selected.FieldName } };
}
function navigationKey(type) {
    return type === 'data-list' ? 'table' : type === 'collection' ? 'data' : undefined;
}
function validateNavigation(link, op, path) {
    requireValue(link === 'default' || link === 'none', 'DashboardNavigationInvalid', path + '/link');
    requireValue(op === undefined || op === 'modal' || op === 'slide' || op === 'new' || op === 'target', 'DashboardNavigationInvalid', path + '/op');
}
function refs(value, path = '') {
    if (!value || typeof value !== 'object')
        return;
    for (const [key, v] of Object.entries(value)) {
        requireValue(!['binding', 'fieldID', 'pagetype', 'childshapes', 'save_var', 'workflowId', 'exprType', 'control_display', 'control_event_rule',
            'link', 'more-link', 'queryParams', 'passvalues', 'actionId', 'layoutId'].includes(key), 'DashboardUnmigratedReference', path + '/' + key);
        refs(v, path + '/' + key);
    }
}
/** Local-only static contract. Targets must be declared page tempVars; no List/Workflow assignment. */
export function createDashboardSetVariableAction(id, variableId, value) {
    validateControlIds({ children: [{ id, type: 'action', attrs: {} }] });
    requireValue(/^[A-Za-z_][A-Za-z0-9_]*$/.test(variableId), 'DashboardVariableInvalid', 'variableId');
    requireValue(typeof value === 'string', 'DashboardVariableValueInvalid', 'value');
    return deepFreeze({ id, name: 'Set temporary variable', steps: [{ type: 'setvar', attrs: {
                    setvar_var: { exprType: 'variable', valueType: 'text', id: variableId, type: 'expr', name: variableId }, setvar_val: [{ type: 'str', value }]
                } }] });
}
// Native saves prefix local variable ids. Validate the exact reference before projecting
// it to the short id used by the local action validator. The wire page stays untouched.
function localVariableId(raw, type, page, path) {
    const v = exact(raw, ['exprType', 'valueType', 'id', 'type', 'name'], [], path);
    requireValue(v.type === 'expr' && v.exprType === 'variable' && v.valueType === type && typeof v.name === 'string'
        && v.id === '__temp_' + v.name && page.tempVars.some(item => item?.id === v.name), 'DashboardActionTargetInvalid', path);
    return v.name;
}
function actionProjection(page) {
    if (!Array.isArray(page.actions))
        return page;
    const actions = page.actions.map(action => {
        const step = action?.steps?.[0];
        if (!step || action.steps.length !== 1 || typeof step.attrs?.setvar_var?.id !== 'string'
            || !step.attrs.setvar_var.id.startsWith('__temp_') || page.tempVars.some(item => item?.id === step.attrs.setvar_var.id))
            return action;
        const id = localVariableId(step.attrs.setvar_var, 'text', page, 'setvar_var');
        exact(step, ['type', 'attrs'], ['name', 'condition', 'continue'], 'step');
        exact(step.attrs, ['setvar_var', 'setvar_val'], ['setvar_multi'], 'step/attrs');
        requireValue((step.name === undefined || typeof step.name === 'string')
            && (step.condition === undefined || equal(step.condition, [{ type: 'bool', value: true }]))
            && (step.continue === undefined || step.continue === true)
            && (step.attrs.setvar_multi === undefined || step.attrs.setvar_multi === false), 'DashboardActionInvalid', 'step');
        return { ...action, steps: [{ type: step.type, attrs: {
                        setvar_var: { ...step.attrs.setvar_var, id }, setvar_val: step.attrs.setvar_val
                    } }] };
    });
    return { ...page, actions };
}
export function validateDashboardActions(page) {
    object(page, 'page');
    requireValue(Array.isArray(page.tempVars) && Array.isArray(page.filterVars) && page.filterVars.length === 0
        && Array.isArray(page.actions), 'DashboardVariablesUnmigrated', 'variables');
    const vars = page.tempVars.map(v => { exact(v, ['id'], [], 'tempVars'); requireValue(/^[A-Za-z_][A-Za-z0-9_]*$/.test(v.id), 'DashboardVariableInvalid', 'tempVars'); return v.id; });
    requireValue(new Set(vars).size === vars.length, 'DashboardVariableInvalid', 'tempVars');
    const ids = new Set();
    for (const a of page.actions) {
        exact(a, ['id', 'name', 'steps'], [], 'actions');
        validateControlIds({ children: [{ id: a.id, type: 'action' }] });
        requireValue(!ids.has(a.id) && Array.isArray(a.steps) && a.steps.length === 1, 'DashboardActionInvalid', 'actions');
        ids.add(a.id);
        text(a.name, 'action/name');
        const step = a.steps[0];
        exact(step, ['type', 'attrs'], [], 'step');
        exact(step.attrs, ['setvar_var', 'setvar_val'], [], 'step/attrs');
        const v = step.attrs.setvar_var;
        exact(v, ['exprType', 'valueType', 'id', 'type', 'name'], [], 'setvar_var');
        requireValue(step.type === 'setvar' && v.exprType === 'variable' && v.valueType === 'text' && v.type === 'expr' && vars.includes(v.id)
            && typeof v.name === 'string' && Array.isArray(step.attrs.setvar_val) && step.attrs.setvar_val.length === 1, 'DashboardActionTargetInvalid', 'setvar');
        exact(step.attrs.setvar_val[0], ['type', 'value'], [], 'setvar_val');
        requireValue(step.attrs.setvar_val[0].type === 'str' && typeof step.attrs.setvar_val[0].value === 'string', 'DashboardExpressionUnmigrated', 'setvar_val');
    }
    if (page.formAction) {
        exact(page.formAction, [], ['onLoad'], 'formAction');
        requireValue(page.formAction.onLoad === undefined || ids.has(page.formAction.onLoad), 'DashboardActionReferenceInvalid', 'formAction/onLoad');
    }
    // Collection actions have a separate item context; never resolve them through page actions.
    for (const { control: c } of controlTreeEntries(page)) {
        const attrs = object(c.attrs, 'attrs');
        if (attrs.control_action !== undefined)
            requireValue(c.type === 'container' && attrs['action-type'] === '1' && ids.has(String(attrs.control_action)), 'DashboardActionReferenceInvalid', 'control_action');
        else
            requireValue(attrs['action-type'] === undefined, 'DashboardActionReferenceInvalid', 'action-type');
    }
}
function filter(value, source, resources, path, ignored) {
    requireValue(source !== null, 'DashboardSourceRequired', 'source');
    requireValue(Array.isArray(value), 'DashboardFilterInvalid', path);
    const projection = structuredClone(value);
    const visit = (nodes, prefix) => nodes.forEach((raw, i) => {
        const n = object(raw, prefix), p = prefix + '/' + i;
        for (const k of ['showCus', ...(Array.isArray(n.conditions) && n.conditions.length ? ['left', 'op'] : [])])
            if (n[k] === null) {
                delete n[k];
                ignored.push(p + '/' + k);
            }
        if (Array.isArray(n.conditions) && n.conditions.length)
            visit(n.conditions, p + '/conditions');
    });
    visit(projection, path);
    compileViewFilterSchema(json(resource(resources, 'schemas/data-filter/schema.json'))).validate(json(projection));
    validateFilterDomain(value, source.fields.map(f => ({ fieldName: f.FieldName, type: f.Type, rules: JSON.parse(f.Rules) })), undefined, true);
}
function validateDimensionChart(type, ex, a, settings, source, resources, path) {
    const rows = settings.rows === undefined ? [] : settings.rows;
    const columns = settings.columns === undefined ? [] : settings.columns;
    const values = settings.values;
    const sort = settings.sort;
    const pie = type === 'pie-chart';
    const schema = resource(resources, pie ? DASHBOARD_PIE_CHART_SCHEMA : DASHBOARD_BAR_CHART_SCHEMA);
    metadataProjection({ exts: { category: ex.category, key: ex.key, i: ex.i, attr: {
                AppID: a.AppID, ListID: a.ListID, ListSetID: a.ListSetID, chartType: a.chartType,
                settings: { rows, values, ...(sort === undefined ? {} : { sort }) },
            } } }, { properties: schema.configurations }, path, resources);
    requireValue(Array.isArray(rows) && Array.isArray(values) && Array.isArray(columns) && columns.length === 0
        && (pie ? rows.length >= 1 && rows.length <= 2 && values.length === 1
            : (rows.length > 0 || values.length === 2) && (rows.length !== 2 || values.length === 1)), 'DashboardBarChartSettingsInvalid', path + '/exts/attr/settings');
    requireValue(typeof sort !== 'string' || sort.startsWith('valueField') || rows.length >= (sort.startsWith('subCategoryField') ? 2 : 1), 'DashboardBarChartSortInvalid', path + '/exts/attr/settings/sort');
    const ids = new Set();
    return [['rows', rows], ['values', values]].flatMap(([kind, entries]) => entries.map((entry, index) => {
        const entryPath = path + '/exts/attr/settings/' + kind + '/' + index;
        const item = object(entry, entryPath), f = field(source, item.fieldName);
        requireValue(!ids.has(item.id), 'DashboardBarChartFieldDuplicate', entryPath + '/id');
        ids.add(item.id);
        if (kind === 'rows') {
            requireValue(item.id === f.FieldName && (item.func === '' || f.FieldType === 'Datetime'), 'DashboardBarChartDimensionInvalid', entryPath);
        }
        else {
            requireValue(item.id === f.FieldName + '_' + item.func && (String(item.func).startsWith('COUNT')
                || f.FieldType === 'Decimal' || f.FieldType === 'Bigint'), 'DashboardAggregationInvalid', entryPath);
        }
        return { field: f, path: entryPath + '/fieldName' };
    }));
}
/** Validate an independent page and all selected consumer references. Extensions are retained only from an unchanged baseline. */
export function validateDashboardPage(definition, target, source, resources, baseline, additionalSources = []) {
    assertJson(definition);
    object(definition, 'definition');
    validateDashboardResources(resources);
    text(definition.Title, 'Title');
    const page = object(definition.LayoutView, 'LayoutView');
    requireValue(page.ver === 2 && typeof page.title === 'string' && Array.isArray(page.children) && Array.isArray(page.exts), 'DashboardPageInvalid', 'LayoutView');
    const analytics = dashboardAnalyticsEntries(page);
    const hasDimensionChart = analytics.some(({ control }) => dimensionCharts.includes(String(control.type)));
    binding(target, source, hasDimensionChart || analytics.some(({ control }) => control.type === 'summary'), hasDashboardDataList(page));
    const sources = new Map(source === null ? [] : [[source.listId, source]]);
    for (const additional of additionalSources) {
        object(additional, 'additionalSources');
        binding(target, additional, true, hasDashboardDataList(page));
        requireValue(additional.proof === 'McpListMetadata' && source !== null && additional.appId === source.appId
            && !sources.has(additional.listId), 'DashboardSourceInvalid', 'additionalSources');
        sources.set(additional.listId, additional);
    }
    const sourceFor = (listId, path, error = 'DashboardSourceInvalid') => {
        const selected = typeof listId === 'string' ? sources.get(listId) : undefined;
        requireValue(selected, sources.size ? error : 'DashboardSourceRequired', path);
        return selected;
    };
    requireValue(definition.Type === 103 && definition.ListID === target.listSetId && definition.LayoutID === target.pageId
        && typeof definition.IsDefault === 'boolean' && typeof definition.IsItemPerm === 'boolean' && Array.isArray(definition.LayoutInResources), 'DashboardRootInvalid', 'definition');
    if (page.exts.length) {
        const extensions = new Map(analytics.map(({ control }) => [control.id, control.exts]));
        for (const [index, raw] of page.exts.entries()) {
            const { i } = object(raw, '/LayoutView/exts/' + index);
            requireValue(equal(raw, extensions.get(i)), 'DashboardAnalyticsRegistryInvalid', '/LayoutView/exts/' + index);
            extensions.delete(i);
        }
    }
    if ((analytics.length || baseline) && page.ReportIds !== undefined) {
        requireValue(equal(page.ReportIds, analytics.map(({ control }) => control.id)), 'DashboardAnalyticsRegistryInvalid', '/LayoutView/ReportIds');
    }
    const structural = validateCompleteDashboardForm(page, resources);
    requireValue(structural.valid, structural.code ?? 'DashboardPageInvalid', structural.message ?? '/LayoutView');
    object(page.attrs, 'page/attrs');
    validateControlIds(page);
    const projected = baseline && Array.isArray(page.tempVars) ? actionProjection(page) : page;
    validateDashboardActions(projected);
    metadataProjection({ title: page.title, ver: page.ver, tempVars: page.tempVars, filterVars: page.filterVars, ...(page.formAction ? { formAction: page.formAction } : {}) }, resource(resources, 'schemas/dashboard/form/schema.json'), '/LayoutView', resources);
    for (const action of projected.actions)
        for (const step of action.steps)
            metadataProjection(step, { properties: resource(resources, 'schemas/action/step/setvar/schema.json').configurations }, '/actions/steps', resources);
    const ignored = [], matrix = [];
    const knownRoot = ['ListID', 'LayoutID', 'Type', 'Title', 'LayoutView', 'Ext2', 'IsDefault', 'IsItemPerm', 'LayoutInResources'];
    for (const key of Object.keys(definition).filter(k => !knownRoot.includes(k))) {
        requireValue(baseline && equal(definition[key], baseline[key]), 'DashboardUnknownChange', '/' + key);
        ignored.push('/' + key);
    }
    if (baseline) {
        requireValue(hasDashboardSourceExtension(baseline.Ext2), 'DashboardSourceExtensionRequired', 'baseline/Ext2');
        requireValue(equal(definition.Ext2, baseline.Ext2), 'DashboardExtensionInvalid', 'Ext2');
    }
    else {
        requireValue(equal(definition.Ext2, { src: true }), 'DashboardExtensionInvalid', 'Ext2');
    }
    if (!baseline)
        requireValue(!definition.IsDefault && !definition.IsItemPerm && definition.LayoutInResources.length === 0, 'DashboardCreateScopeInvalid', 'defaults/resources');
    const knownPage = ['title', 'ver', 'attrs', 'children', 'tempVars', 'filterVars', 'exts', 'actions', 'formAction'];
    if (analytics.length || baseline)
        knownPage.push('ReportIds');
    for (const key of Object.keys(page).filter(k => !knownPage.includes(k))) {
        requireValue(baseline && equal(page[key], baseline.LayoutView[key]), 'DashboardUnknownChange', '/LayoutView/' + key);
        ignored.push('/LayoutView/' + key);
    }
    const walk = (children, prefix, collectionSource) => children.forEach((c, i) => {
        const collection = collectionSource !== undefined;
        const path = prefix + '/' + i;
        object(c.attrs, path + '/attrs');
        const isAnalytics = dashboardAnalyticsTypes.includes(c.type);
        requireValue(isAnalytics || ['container', 'flex_grid', 'heading', 'icon', 'collection', 'data-list', 'list-columns', 'list-column', 'dynamic-field', 'codein'].includes(c.type), 'DashboardControlUnmigrated', path + '/type');
        // Formula refs are checked in the page actions above, not by the ordinary control guard.
        const attrs = { ...c.attrs };
        delete attrs.control_action;
        delete attrs['action-type'];
        if (baseline && c.type === 'summary' && attrs.save_var !== undefined) {
            localVariableId(attrs.save_var, 'number', page, path + '/attrs/save_var');
            delete attrs.save_var;
        }
        if (baseline && c.type === 'heading' && attrs.headc) {
            const head = object(attrs.headc, 'headc'), title = object(head.title, 'headc/title');
            if (Array.isArray(title.variable)) {
                const variable = title.variable.filter(token => {
                    if (token?.exprType !== 'variable')
                        return true;
                    localVariableId(token, 'text', page, path + '/attrs/headc/title/variable');
                    return false;
                });
                attrs.headc = { ...head, title: { ...title, variable } };
            }
        }
        const key = navigationKey(c.type);
        if (key && attrs[key] !== undefined) {
            const location = path + '/attrs/' + key;
            const { link, ...rest } = object(attrs[key], location);
            if (link !== undefined || rest.op !== undefined)
                validateNavigation(link === undefined ? 'default' : link, rest.op, location);
            // Only the declared link slot is handled here. Nested references still pass through refs().
            attrs[key] = rest;
        }
        refs(attrs, path + '/attrs');
        requireValue(c.binding === undefined && c.fieldID === undefined && c.pagetype === undefined, 'DashboardFormRootMixed', path);
        if (c.type === 'data-list') {
            requireValue(!collection && !c.children?.length, 'DashboardTableContextInvalid', path);
            const attrsPath = path + '/attrs', dataPath = attrsPath + '/data';
            exact(c.attrs, ['data', 'listarr'], ['common', 'table', 'list-display-preference'], attrsPath);
            if (c.attrs.common !== undefined)
                object(c.attrs.common, attrsPath + '/common');
            const data = exact(c.attrs.data, ['list'], ['filter'], dataPath);
            const list = exact(data.list, ['AppID', 'ListID', 'ListSetID'], ['Type', 'Title'], dataPath + '/list');
            const schema = resource(resources, DASHBOARD_DATA_LIST_SCHEMA);
            const { AppID, ListID, ListSetID, Type, Title } = list;
            const source = sourceFor(ListID, dataPath + '/list');
            const { listarr, table, 'list-display-preference': displayPreference } = c.attrs;
            metadataProjection({ attrs: { data: { list: { AppID, ListID, ListSetID } }, listarr,
                    ...(table === undefined ? {} : { table }),
                    ...(displayPreference === undefined ? {} : { 'list-display-preference': displayPreference }),
                } }, { properties: schema.configurations }, path, resources);
            requireValue(AppID === source.appId && ListID === source.listId && ListSetID === source.listSetId
                && (Type === undefined || Type === source.listType) && (Title === undefined || typeof Title === 'string'), 'DashboardSourceInvalid', dataPath + '/list');
            if (data.filter !== undefined)
                filter(data.filter, source, resources, dataPath + '/filter', ignored);
            requireValue(Array.isArray(listarr), 'DashboardTableColumnsInvalid', attrsPath + '/listarr');
            const seen = new Set();
            for (const [index, column] of listarr.entries()) {
                const columnPath = attrsPath + '/listarr/' + index + '/Field';
                const { Field } = object(column, columnPath);
                const selected = source.fields.find(f => f.FieldName === Field);
                requireValue(selected && !seen.has(selected.FieldName), 'DashboardTableColumnInvalid', columnPath);
                seen.add(selected.FieldName);
                matrix.push({ controlId: c.id, consumer: 'TableColumn', sourceListId: source.listId,
                    fieldId: selected.FieldID, fieldName: selected.FieldName, path: columnPath });
            }
            return;
        }
        if (c.type === 'collection') {
            requireValue(!collection, 'DashboardNestedCollectionUnmigrated', path);
            const data = object(c.attrs.data, path + '/data'), l = object(data.list, path + '/list');
            const source = sourceFor(l.ListID, path + '/data/list');
            metadataProjection({ attrs: { data: { list: { AppID: l.AppID, ListID: l.ListID, ListSetID: l.ListSetID } } } }, { properties: resource(resources, 'schemas/control/collection/schema.json').configurations }, path, resources);
            requireValue(l.AppID === source.appId && l.ListID === source.listId && l.ListSetID === source.listSetId
                && (l.Type === undefined || l.Type === 1), 'DashboardSourceInvalid', path + '/data/list');
            requireValue(c.attrs.actions === undefined || Array.isArray(c.attrs.actions) && c.attrs.actions.length === 0, 'DashboardCollectionActionUnmigrated', path);
            for (const k of ['sortingfilter', 'refresh', 'autoRefresh'])
                requireValue(data[k] === undefined, 'DashboardQueryUnmigrated', path + '/data/' + k);
            requireValue(data.fulltext === undefined || Array.isArray(data.fulltext) && data.fulltext.length === 0, 'DashboardQueryUnmigrated', path + '/data/fulltext');
            if (data.sort !== undefined) {
                requireValue(Array.isArray(data.sort), 'DashboardSortInvalid', path + '/data/sort');
                const seen = new Set();
                for (const [index, raw] of data.sort.entries()) {
                    const entry = object(raw, path + '/data/sort/' + index), name = entry.SortName;
                    requireValue(typeof name === 'string' && name.trim().length > 0 && typeof entry.SortByDesc === 'boolean'
                        && !seen.has(name) && (name === 'ListDataID' || source.fields.some(f => f.FieldName === name)), 'DashboardSortInvalid', path + '/data/sort/' + index);
                    seen.add(name);
                }
            }
            filter(data.filter ?? [], source, resources, path + '/attrs/data/filter', ignored);
            walk(c.children ?? [], path + '/children', source);
            return;
        }
        if (c.type === 'dynamic-field') {
            metadataProjection({ attrs: { source: c.attrs.source, 'obj-f': c.attrs['obj-f'] } }, { properties: resource(resources, 'schemas/control/dynamic-field/schema.json').configurations }, path, resources);
            requireValue(collectionSource && c.attrs.source === '3', 'DashboardCollectionContextInvalid', path);
            const f = field(collectionSource, c.attrs['obj-f']);
            matrix.push({ controlId: c.id, consumer: 'CollectionField', sourceListId: collectionSource.listId, fieldId: f.FieldID, fieldName: f.FieldName, path: path + '/attrs/obj-f' });
        }
        else if (isAnalytics) {
            requireValue(!collection, 'DashboardAnalyticsContextInvalid', path);
            const ex = object(c.exts, path + '/exts'), a = object(ex.attr, path + '/exts/attr'), settings = object(a.settings, path + '/settings');
            const source = sourceFor(a.ListID, path, 'DashboardAnalyticsSourceInvalid');
            const isDimensionChart = dimensionCharts.includes(c.type);
            refs(ex, path + '/exts');
            requireValue(ex.category === '___Pivot___' && ex.key === c.type && ex.i === c.id && a.AppID === String(source.appId)
                && a.ListID === source.listId && a.ListSetID === source.listSetId
                && (settings.preConditions === null || isDimensionChart && settings.preConditions === undefined), 'DashboardAnalyticsSourceInvalid', path);
            if (isDimensionChart) {
                requireValue((c.children?.length ?? 0) === 0, 'DashboardAnalyticsContextInvalid', path + '/children');
                const selections = validateDimensionChart(c.type, ex, a, settings, source, resources, path);
                filter(settings.Conditions === undefined ? [] : settings.Conditions, source, resources, path + '/exts/attr/settings/Conditions', ignored);
                for (const selection of selections)
                    matrix.push({ controlId: c.id, consumer: 'Analytics', sourceListId: source.listId,
                        fieldId: selection.field.FieldID, fieldName: selection.field.FieldName, path: selection.path });
                return;
            }
            metadataProjection({ exts: { category: ex.category, key: ex.key, i: ex.i, attr: { AppID: a.AppID, ListID: a.ListID, ListSetID: a.ListSetID,
                        settings: { values: settings.values, preConditions: settings.preConditions, Conditions: settings.Conditions } } } }, { properties: resource(resources, 'schemas/control/' + c.type + '/schema.json').configurations }, path, resources);
            requireValue(Array.isArray(settings.values) && settings.values.length === 1, 'DashboardSummaryInvalid', path + '/values');
            const v = object(settings.values[0], 'values'), f = field(source, v.fieldName);
            const supportsNumericAggregation = f.Type === 'input_number'
                || c.type === 'summary' && f.Type === 'currency' && f.FieldType === 'Decimal';
            requireValue(['COUNT', 'COUNT_DISTINCT', 'SUM', 'AVG', 'MAX', 'MIN'].includes(String(v.func))
                && (String(v.func).startsWith('COUNT') || supportsNumericAggregation) && v.id === f.FieldName + (c.type === 'summary' ? '' : '_' + v.func), 'DashboardAggregationInvalid', path);
            filter(settings.Conditions, source, resources, path + '/exts/attr/settings/Conditions', ignored);
            if (c.type === 'dashboard-chart') {
                const range = object(a.scaleRange, 'scaleRange');
                requireValue(a.chartType === '9'
                    && typeof range.start === 'number' && typeof range.end === 'number' && range.start < range.end, 'DashboardAnalyticsInvalid', path);
            }
            matrix.push({ controlId: c.id, consumer: c.type === 'summary' ? 'Summary' : 'Analytics', sourceListId: source.listId, fieldId: f.FieldID, fieldName: f.FieldName, path: path + '/exts/attr/settings/values/0/fieldName' });
        }
        if (c.type === 'heading' && c.attrs.headc)
            metadataProjection({ attrs: { headc: { title: object(c.attrs.headc, 'headc').title } } }, { properties: resource(resources, 'schemas/control/heading/schema.json').configurations }, path, resources);
        if (c.type === 'codein') {
            const script = c.attrs['codein-script'];
            requireValue(typeof script === 'string' && script.trim().length > 0, 'DashboardCustomCodeRequired', path + '/attrs/codein-script');
            const oldControl = baseline && controlTreeEntries(baseline.LayoutView).find(entry => entry.control.id === c.id)?.control;
            const oldScript = oldControl?.type === 'codein' ? object(oldControl.attrs, path + '/baseline/attrs')['codein-script'] : undefined;
            if (oldScript !== script) {
                const hook = unsupportedHook(script);
                if (hook)
                    requireValue(false, 'DashboardCustomCodeUnsupportedReactHook', `${path}/attrs/codein-script (controlId=${c.id}, React.${hook})`);
            }
            metadataProjection({ attrs: { 'codein-script': script } }, { properties: resource(resources, 'schemas/control/codein/schema.json').configurations }, path, resources);
        }
        if (['list-columns', 'list-column'].includes(c.type))
            requireValue(collection, 'DashboardCollectionContextInvalid', path);
        walk(c.children ?? [], path + '/children', collectionSource);
    });
    walk(page.children, '/LayoutView/children');
    return { matrix, projectionIgnored: ignored };
}
/** Default static/source-backed layout or an explicit validated page. IDs are caller supplied. */
export function prepareDashboardPage(input) {
    assertJson(input);
    exact(input, ['target', 'source', 'title', 'controlIds', 'resources'], ['page', 'additionalSources'], 'input');
    requireValue(input.additionalSources === undefined || input.page !== undefined && Array.isArray(input.additionalSources), 'DashboardSourceInvalid', 'additionalSources');
    if (input.page === undefined)
        binding(input.target, input.source);
    validateDashboardResources(input.resources);
    requireValue(Array.isArray(input.controlIds), 'InvalidArray', 'controlIds');
    const finish = (page, explicit = false) => {
        const definition = { ListID: input.target.listSetId, LayoutID: input.target.pageId, Type: 103, Title: input.title,
            LayoutView: page, Ext2: { src: true }, IsDefault: false, IsItemPerm: false, LayoutInResources: [] };
        const checked = validateDashboardPage(definition, input.target, input.source, input.resources, undefined, input.additionalSources);
        return deepFreeze({ kind: 'DashboardPageCandidate', operation: 'Create', target: structuredClone(input.target), source: structuredClone(input.source),
            ...(explicit ? { createPage: structuredClone(page) } : {}),
            ...(input.additionalSources === undefined ? {} : { additionalSources: structuredClone(input.additionalSources) }),
            definition, resources: structuredClone(input.resources), ...checked,
            diff: [{ path: '/', after: json(definition) }], payloadRemoved: [] });
    };
    if (input.page !== undefined) {
        requireValue(equal(input.controlIds, controlTreeEntries(input.page).map(e => e.control.id)), 'DashboardControlIdentityInvalid', 'controlIds');
        return finish(structuredClone(input.page), true);
    }
    const source = input.source;
    if (source === null) {
        let cursor = 0;
        const form = initializeCompleteDashboardForm(input.title, null, input.resources, () => {
            const id = input.controlIds[cursor++];
            requireValue(id, 'DashboardControlIdentityInvalid', 'controlIds');
            return id;
        });
        requireValue(form && cursor === input.controlIds.length, 'DashboardTemplateInvalid', 'placement/ids');
        return finish({ ...form, actions: form.actions ?? [] });
    }
    const numeric = source.fields.find(f => f.Type === 'input_number');
    const section = structuredClone(resource(input.resources, 'samples/dashboard/layout/section-template-1-column.json'));
    const nodes = controlTreeEntries(section), content = nodes.filter(e => e.control.nv_label === 'section_content_area');
    requireValue(content.length === 1 && input.controlIds.length === nodes.length + 1 + source.fields.length + (numeric ? 2 : 0), 'DashboardTemplateInvalid', 'placement/ids');
    nodes.forEach((e, i) => { e.control.id = input.controlIds[i]; });
    let next = nodes.length;
    const coll = structuredClone(resource(input.resources, 'samples/control/collection/default.json'));
    coll.id = input.controlIds[next++];
    coll.label = 'T24 technical field projection';
    delete coll.displayLabel;
    delete coll.attrs.common;
    delete coll.attrs.layout;
    delete coll.attrs.pagination;
    delete coll.attrs.actions;
    coll.attrs.data = { list: { AppID: source.appId, ListID: source.listId, ListSetID: source.listSetId, Type: 1 }, filter: [] };
    coll.attrs['list-display-preference'] = 'card';
    coll.children = source.fields.map(selected => collectionFieldControl(input.controlIds[next++], selected));
    const analytics = (numeric ? ['summary', 'dashboard-chart'] : []).map(type => {
        const c = structuredClone(resource(input.resources, 'samples/control/' + type + '/default.json'));
        c.id = input.controlIds[next++];
        c.label = 'T24 technical amount SUM';
        const ex = object(c.exts, 'exts'), a = object(ex.attr, 'attr');
        ex.i = c.id;
        a.AppID = String(source.appId);
        a.ListID = source.listId;
        a.ListSetID = source.listSetId;
        a.settings = { values: [{ fieldName: numeric.FieldName, id: numeric.FieldName + (type === 'summary' ? '' : '_SUM'), func: 'SUM' }], preConditions: null, Conditions: [] };
        if (type === 'dashboard-chart')
            a.label = c.label;
        return c;
    });
    content[0].control.children = [coll, ...analytics];
    const heading = nodes.find(e => e.control.nv_label === 'section_title_text');
    requireValue(heading, 'DashboardTemplateInvalid', 'heading');
    object(object(object(heading.control.attrs, 'attrs').headc, 'headc').title, 'title').value = text(input.title, 'title');
    const page = { children: [section], attrs: {}, title: input.title, ver: 2, filterVars: [], tempVars: [], exts: [], actions: [] };
    return finish(page);
}
/** Finite edits resolve the current control by stable ID. Unmentioned layout/config and raw resources survive. */
export function prepareDashboardPageUpdate(input) {
    assertJson(input);
    exact(input, ['target', 'source', 'baseline', 'edits', 'resources'], ['additionalSources'], 'input');
    validateDashboardResources(input.resources);
    if (input.source !== null)
        object(input.source, 'source');
    requireValue(Array.isArray(input.edits), 'InvalidArray', 'edits');
    const b = input.baseline;
    exact(b, ['definition', 'sourceSchemaHash', 'proof'], [], 'baseline');
    requireValue(b.proof === 'OfflineFixture' && b.sourceSchemaHash === (input.source?.schemaHash ?? contentDigest(canonicalJson(null))) && input.edits.length > 0, 'DashboardBaselineInvalid', 'baseline');
    requireValue(input.additionalSources === undefined || Array.isArray(input.additionalSources), 'DashboardSourceInvalid', 'additionalSources');
    validateDashboardPage(b.definition, input.target, input.source, input.resources, b.definition, input.additionalSources);
    const definition = structuredClone(b.definition), paths = new Set();
    const entries = new Map(controlTreeEntries(definition.LayoutView, '/LayoutView').map(({ control, path }) => [control.id, { control: control, path }]));
    const controlIds = new Set(entries.keys());
    const entry = (id) => {
        const found = entries.get(id);
        requireValue(found, 'DashboardControlIdentityInvalid', 'controlId');
        return found;
    };
    const selectedField = (control, path, id) => {
        let listId;
        if (control.type === 'summary' || control.type === 'dashboard-chart')
            listId = object(object(control.exts, 'exts').attr, 'attr').ListID;
        else {
            const collection = control.type === 'collection' ? control : [...entries.values()]
                .find(e => e.control.type === 'collection' && path.startsWith(e.path + '/children/'))?.control;
            listId = object(object(collection?.attrs.data, 'data').list, 'list').ListID;
        }
        const source = [input.source, ...(input.additionalSources ?? [])].find(s => s?.listId === listId);
        requireValue(source, 'DashboardSourceInvalid', path);
        return field(source, id, 'FieldID');
    };
    for (const edit of input.edits) {
        object(edit, 'edit');
        let path;
        if (edit.kind === 'Title') {
            exact(edit, ['kind', 'value'], [], 'edit');
            definition.Title = text(edit.value, 'Title');
            path = '/Title';
        }
        else if (edit.kind === 'PageHideHeaderAll') {
            exact(edit, ['kind', 'value'], [], 'edit');
            path = '/LayoutView/attrs/hideHeaderAll';
            requireValue(typeof edit.value === 'boolean', 'DashboardHideHeaderAllInvalid', path);
            definition.LayoutView.attrs.hideHeaderAll = edit.value;
        }
        else if (edit.kind === 'PageBackgroundColor') {
            exact(edit, ['kind', 'value'], [], 'edit');
            path = '/LayoutView/attrs/background/classic/color';
            const color = text(edit.value, path);
            requireValue(/^#[0-9a-f]{6}$/i.test(color), 'DashboardBackgroundColorInvalid', path);
            const background = object(definition.LayoutView.attrs.background, '/LayoutView/attrs/background');
            requireValue(background.type === 'classic', 'DashboardBackgroundTypeUnsupported', '/LayoutView/attrs/background/type');
            object(background.classic, '/LayoutView/attrs/background/classic').color = color;
        }
        else if (edit.kind === 'ReorderControls') {
            exact(edit, ['kind', 'controlIds'], ['parentId'], 'edit');
            const parent = edit.parentId === undefined ? undefined : entry(edit.parentId);
            const destination = parent?.control ?? definition.LayoutView;
            const children = destination.children;
            path = (parent?.path ?? '/LayoutView') + '/children';
            requireValue(input.edits.length === 1 && (!parent || parent.control.type === 'container') &&
                children && Array.isArray(edit.controlIds) && edit.controlIds.length === children.length &&
                new Set(edit.controlIds).size === children.length, 'DashboardReorderInvalid', path);
            const siblings = new Map(children.map(child => [child.id, child]));
            destination.children = edit.controlIds.map(id => {
                const child = siblings.get(id);
                requireValue(child, 'DashboardReorderInvalid', path);
                return child;
            });
        }
        else if (edit.kind === 'AppendControl') {
            exact(edit, ['kind', 'control'], ['parentId'], 'edit');
            const parent = edit.parentId === undefined ? undefined : entry(edit.parentId);
            requireValue(parent === undefined || parent.control.type === 'container', 'DashboardEditTypeInvalid', 'parentId');
            const destination = parent?.control ?? definition.LayoutView;
            const childrenPath = (parent?.path ?? '/LayoutView') + '/children';
            const children = destination.children;
            path = children === undefined ? childrenPath : childrenPath + '/' + children.length;
            (destination.children ??= []).push(structuredClone(edit.control));
            if (paths.has(childrenPath))
                continue;
        }
        else if (edit.kind === 'ReplaceControl') {
            exact(edit, ['kind', 'controlId', 'control'], [], 'edit');
            const { control, path: controlPath } = entry(edit.controlId);
            const replacement = object(edit.control, 'edit/control');
            requireValue(control.type === 'codein' && replacement.type === 'codein' && replacement.id === edit.controlId, 'DashboardEditTypeInvalid', controlPath);
            const replacedPath = updateDashboardControl(definition.LayoutView, edit.controlId, replacement);
            requireValue(replacedPath, 'DashboardControlIdentityInvalid', edit.controlId);
            path = replacedPath;
        }
        else if (edit.kind === 'RemoveControl') {
            exact(edit, ['kind', 'controlId'], [], 'edit');
            const { control, path: controlPath } = entry(edit.controlId);
            requireValue(control.type === 'codein', 'DashboardEditTypeInvalid', controlPath);
            const removedPath = updateDashboardControl(definition.LayoutView, edit.controlId, null);
            requireValue(removedPath, 'DashboardControlIdentityInvalid', edit.controlId);
            path = removedPath.slice(0, removedPath.lastIndexOf('/'));
            if (paths.has(path))
                continue;
        }
        else if (edit.kind === 'AppendCollectionField') {
            exact(edit, ['kind', 'collectionId', 'controlId', 'fieldId'], [], 'edit');
            const { control, path: parent } = entry(edit.collectionId);
            requireValue(control.type === 'collection', 'DashboardEditTypeInvalid', parent);
            requireValue(!controlIds.has(edit.controlId), 'DashboardControlIdentityInvalid', 'controlId');
            const selected = selectedField(control, parent, edit.fieldId), childrenPath = parent + '/children';
            const children = control.children;
            path = children === undefined ? childrenPath : childrenPath + '/' + children.length;
            (control.children ??= []).push(collectionFieldControl(edit.controlId, selected));
            controlIds.add(edit.controlId);
            if (paths.has(childrenPath))
                continue;
        }
        else {
            const { control, path: controlPath } = entry(edit.controlId);
            if (edit.kind === 'RowNavigation') {
                exact(edit, ['kind', 'controlId', 'link'], ['op'], 'edit');
                const key = navigationKey(control.type);
                requireValue(key, 'DashboardEditTypeInvalid', controlPath);
                path = controlPath + '/attrs/' + key;
                validateNavigation(edit.link, edit.op, path);
                requireValue(edit.link !== 'none' || edit.op === undefined, 'DashboardNavigationInvalid', path);
                const existing = control.attrs[key] !== undefined;
                const options = object(control.attrs[key] ??= {}, path);
                if (existing) {
                    if (edit.op !== undefined)
                        paths.add(path + '/op');
                    path += '/link';
                }
                options.link = edit.link;
                if (edit.op !== undefined)
                    options.op = edit.op;
            }
            else if (edit.kind === 'CollectionFieldBinding') {
                exact(edit, ['kind', 'controlId', 'fieldId'], [], 'edit');
                requireValue(control.type === 'dynamic-field', 'DashboardEditTypeInvalid', controlPath);
                control.attrs['obj-f'] = selectedField(control, controlPath, edit.fieldId).FieldName;
                path = controlPath + '/attrs/obj-f';
            }
            else if (edit.kind === 'AnalyticsBinding') {
                exact(edit, ['kind', 'controlId', 'fieldId', 'aggregation'], [], 'edit');
                requireValue(control.type === 'summary' || control.type === 'dashboard-chart', 'DashboardEditTypeInvalid', controlPath);
                const selected = selectedField(control, controlPath, edit.fieldId);
                const settings = object(object(object(control.exts, 'exts').attr, 'attr').settings, 'settings');
                const metric = object(settings.values[0], 'values/0');
                Object.assign(metric, { fieldName: selected.FieldName, func: edit.aggregation,
                    id: control.type === 'summary' ? selected.FieldName : selected.FieldName + '_' + edit.aggregation });
                for (const [key, value] of Object.entries({ fieldType: selected.FieldType, type: selected.Type, label: selected.DisplayName })) {
                    if (Object.hasOwn(metric, key))
                        metric[key] = value;
                }
                path = controlPath + '/exts/attr/settings/values/0';
            }
            else {
                exact(edit, ['kind', 'controlId', 'value'], [], 'edit');
                if (edit.kind === 'ControlLabel') {
                    control.label = text(edit.value, 'label');
                    path = controlPath + '/label';
                }
                else if (edit.kind === 'HeadingTitle') {
                    requireValue(control.type === 'heading', 'DashboardEditTypeInvalid', controlPath);
                    object(object(control.attrs.headc, 'headc').title, 'title').value = text(edit.value, 'title');
                    path = controlPath + '/attrs/headc/title/value';
                }
                else {
                    requireValue(edit.kind === 'CollectionFilter' && control.type === 'collection', 'DashboardEditTypeInvalid', controlPath);
                    object(control.attrs.data, 'data').filter = structuredClone(edit.value);
                    path = controlPath + '/attrs/data/filter';
                }
            }
        }
        requireValue(!paths.has(path), 'DashboardDuplicateEdit', path);
        paths.add(path);
    }
    const analytics = dashboardAnalyticsEntries(definition.LayoutView);
    const beforeAnalytics = dashboardAnalyticsEntries(b.definition.LayoutView);
    if (analytics.length && (analytics.length !== beforeAnalytics.length || definition.LayoutView.ReportIds !== undefined
        || definition.LayoutView.exts.length) && !equal(analytics.map(e => e.control), beforeAnalytics.map(e => e.control))) {
        definition.LayoutView.exts = analytics.map(e => structuredClone(json(e.control.exts)));
        definition.LayoutView.ReportIds = analytics.map(e => text(e.control.id, 'id'));
        paths.add('/LayoutView/exts');
        paths.add('/LayoutView/ReportIds');
    }
    const checked = validateDashboardPage(definition, input.target, input.source, input.resources, b.definition, input.additionalSources), diffPaths = diffViewPaths(json(b.definition), json(definition));
    requireValue(diffPaths.length > 0 && diffPaths.every(p => [...paths].some(a => p === a || p.startsWith(a + '/'))), 'DashboardDiffOutsideScope', 'diff');
    const at = (root, path) => path.slice(1).split('/').reduce((v, key) => v !== null && typeof v === 'object' ? v[key] : undefined, root);
    const changed = [...paths].filter(path => !equal(at(b.definition, path), at(definition, path)));
    return deepFreeze({ kind: 'DashboardPageCandidate', operation: 'Update', target: structuredClone(input.target), source: structuredClone(input.source),
        ...(input.additionalSources === undefined ? {} : { additionalSources: structuredClone(input.additionalSources) }),
        baseline: structuredClone(b), edits: structuredClone(input.edits), definition, resources: structuredClone(input.resources), ...checked,
        diff: changed.map(path => ({ path, ...(at(b.definition, path) === undefined ? {} : { before: json(at(b.definition, path)) }), after: json(at(definition, path)) })),
        payloadRemoved: diffPaths.filter(path => at(b.definition, path) !== undefined && at(definition, path) === undefined) });
}
export class DashboardFacade {
    prepareCreate(input) { return prepareDashboardPage(input); }
    prepareUpdate(input) { return prepareDashboardPageUpdate(input); }
}
/** Public offline validation rebuilds the finite intent; imported JSON has no validation authority. */
export function validateOfflineDashboardCandidate(p) {
    assertJson(p);
    exact(p, ['kind', 'operation', 'target', 'source', 'definition', 'resources', 'matrix', 'diff', 'projectionIgnored', 'payloadRemoved'], ['baseline', 'edits', 'createPage', 'additionalSources'], 'candidate');
    object(p.target, 'target');
    if (p.source !== null)
        object(p.source, 'source');
    object(p.definition, 'definition');
    requireValue(p.kind === 'DashboardPageCandidate' && ['Create', 'Update'].includes(p.operation)
        && p.target.applicationId === p.target.listSetId, 'DashboardCandidateInvalid', 'candidate');
    validateDashboardResources(p.resources);
    requireValue(p.operation === 'Update' ? !!p.baseline && Array.isArray(p.edits) : p.baseline === undefined && p.edits === undefined, 'DashboardCandidateInvalid', 'baseline/edits');
    const expected = p.operation === 'Create'
        ? prepareDashboardPage({ target: p.target, source: p.source, title: p.definition.Title, ...(p.createPage === undefined ? {} : { page: p.createPage }),
            ...(p.additionalSources === undefined ? {} : { additionalSources: p.additionalSources }),
            controlIds: controlTreeEntries(p.definition.LayoutView).map(e => String(e.control.id)), resources: p.resources })
        : prepareDashboardPageUpdate({ target: p.target, source: p.source, ...(p.additionalSources && { additionalSources: p.additionalSources }), baseline: p.baseline, edits: p.edits, resources: p.resources });
    requireValue(equal(p, expected), 'DashboardCandidateDiffMismatch', 'candidate');
}
