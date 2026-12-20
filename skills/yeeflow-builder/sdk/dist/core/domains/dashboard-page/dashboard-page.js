import { dashboardActionSteps, dashboardCollectionStepTypes, dashboardControlTypes, dashboardStepTypes, hasDashboardSourceExtension } from '../../../contracts/dashboard-page.js';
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
const builtInControlSchemas = new Set([...DASHBOARD_RESOURCE_PATHS, DASHBOARD_BAR_CHART_SCHEMA, DASHBOARD_PIE_CHART_SCHEMA, DASHBOARD_DATA_LIST_SCHEMA]);
export function dashboardOptionalControls(resources) {
    const paths = new Set(resources.map(r => r.relativePath));
    return dashboardControlTypes.filter(t => paths.has('schemas/control/' + t + '/schema.json'));
}
export function dashboardResourceRequirements(includeBarChart, includeDataList, includePieChart = false, stepTypes = [], controls = []) {
    return [
        ...DASHBOARD_RESOURCE_REQUIREMENTS,
        ...dashboardControlTypes.filter(t => controls.includes(t)).map(t => 'schemas/control/' + t + '/schema.json')
            .filter(path => !builtInControlSchemas.has(path)).map(path => [path, 'Schema']),
        ...dashboardActionSteps.filter(t => t !== 'setvar' && stepTypes.includes(t))
            .map(t => ['schemas/action/step/' + t + '/schema.json', 'Schema']),
        ...(includeBarChart ? [[DASHBOARD_BAR_CHART_SCHEMA, 'Schema']] : []),
        ...(includeDataList ? [[DASHBOARD_DATA_LIST_SCHEMA, 'Schema'], [dashboardTableColumnSchema, 'Schema']] : []),
        ...(includePieChart ? [[DASHBOARD_PIE_CHART_SCHEMA, 'Schema']] : []),
    ];
}
export function validateDashboardResources(resources) {
    const requirements = dashboardResourceRequirements(resources.some(r => r.relativePath === DASHBOARD_BAR_CHART_SCHEMA), resources.some(r => r.relativePath === DASHBOARD_DATA_LIST_SCHEMA || r.relativePath === dashboardTableColumnSchema), resources.some(r => r.relativePath === DASHBOARD_PIE_CHART_SCHEMA), dashboardActionSteps.filter(t => resources.some(r => r.relativePath === 'schemas/action/step/' + t + '/schema.json')), dashboardOptionalControls(resources));
    requireFixedResources(resources, requirements);
    requireValue(resources.length === requirements.length, 'DashboardResourceSetMismatch', 'resources');
}
const dimensionCharts = ['bar-chart', 'pie-chart', 'line-chart', 'funnel-chart', 'colorblock-chart', 'pivot-table'];
const dashboardAnalyticsTypes = ['summary', 'dashboard-chart', ...dimensionCharts];
const layoutParents = ['section', 'section-column', 'container', 'flex_grid', 'table-v2', 'aktabs', 'ak-tabs-tab',
    'toggle', 'toggle-panel', 'dropbar', 'collection', 'kanban', 'kanban-body', 'kanban-footer', 'list-columns', 'list-column'];
const recordDisplays = ['kanban', 'gallery', 'gantt', 'timeline-h', 'timeline-v', 'document-library'];
const unsupportedReactHooks = ['useState', 'useEffect', 'useContext', 'useReducer', 'useCallback', 'useMemo', 'useRef',
    'useImperativeHandle', 'useLayoutEffect', 'useDebugValue', 'useId', 'useTransition', 'useDeferredValue',
    'useSyncExternalStore', 'useInsertionEffect'];
function unsupportedHook(script) {
    return unsupportedReactHooks.find(hook => new RegExp(`(?:\\.\\s*|\\[\\s*['"]|\\b)${hook}(?:['"]\\s*\\])?\\s*\\)?\\s*\\(`).test(script));
}
function removeDashboardControl(page, controlId) {
    const update = (children, prefix) => {
        if (!children)
            return undefined;
        const index = children.findIndex(control => control.id === controlId);
        if (index >= 0) {
            children.splice(index, 1);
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
        // Formula authoring annotations are not JSON Schema assertions.
        const schema = object(JSON.parse(d.description, (k, v) => (k === 'isFormula' || k === 'isFormulaVars') && typeof v === 'boolean' ? undefined : v), 'description');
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
// Validate declared property types while retaining native style and extension fields.
function validateControlProperties(attrs, declaration, path, prior) {
    if (!declaration)
        return;
    const properties = object(declaration, path).properties;
    if (!properties)
        return;
    for (const [key, schema] of Object.entries(object(properties, path))) {
        const rule = object(schema, path), value = attrs[key], fieldPath = path + '/' + key;
        if (prior && (value === prior[key] || equal(value, prior[key])))
            continue;
        if (value == null) {
            requireValue(!rule.requiredForBuild, 'DashboardControlPropertyRequired', fieldPath);
            continue;
        }
        if (rule.allowDevice && Array.isArray(value))
            continue;
        // Native Section samples persist numeric content widths as well as CSS strings.
        if (fieldPath.endsWith('/attrs/layout/cwn') && typeof value === 'number')
            continue;
        if (rule.properties && typeof value === 'object' && !Array.isArray(value)) {
            validateControlProperties(value, rule, fieldPath, prior?.[key]);
        }
        else if (rule.valueType && ['number', 'string', 'boolean', 'object', 'array', 'enum'].includes(String(rule.valueType))) {
            const accepted = Array.isArray(rule.acceptedValueTypes) ? rule.acceptedValueTypes : [];
            const actual = Array.isArray(value) ? 'array' : typeof value;
            requireValue(actual === rule.valueType || accepted.includes(actual) || rule.valueType === 'enum'
                && !!rule.enum && Object.hasOwn(object(rule.enum, fieldPath), String(value)), 'DashboardControlPropertyInvalid', fieldPath);
        }
    }
}
function binding(target, source, includeAnalytics = false, includeDataList = false, documentLibrary = false) {
    if (source !== null)
        object(source, 'source');
    exact(target, ['applicationId', 'listSetId', 'pageId'], [], 'target');
    Object.values(target).forEach(v => int64(v));
    requireValue(target.applicationId === target.listSetId && target.pageId !== source?.listId && target.pageId !== target.applicationId, 'DashboardTargetInvalid', 'target');
    if (source !== null) {
        requireValue(source.listType === (documentLibrary ? 16 : 1), 'DashboardSourceInvalid', 'source/listType');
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
function validateConnections(value, path) {
    for (const [slot, raw] of Object.entries(object(value, path))) {
        requireValue(slot.trim(), 'DashboardConnectionSlotInvalid', path);
        const connection = exact(raw, ['connectionid'], ['userconnectionid'], path);
        int64(connection.connectionid, path + '/connectionid');
        if (connection.userconnectionid !== undefined && connection.userconnectionid !== '0')
            int64(connection.userconnectionid, path + '/userconnectionid');
    }
}
function validateStep(step, page, path, resources, local, available) {
    exact(step, ['type'], ['attrs', 'name', 'condition', 'continue'], path);
    requireValue(dashboardStepTypes.some(t => t === step.type)
        || local && dashboardCollectionStepTypes.some(t => t === step.type), 'DashboardActionInvalid', path + '/type');
    const attrs = object(step.attrs === undefined && ['closeW', 'edititem', 'viewitem'].includes(step.type) ? {} : step.attrs, path + '/attrs');
    if (resources) {
        const schema = resource(resources, 'schemas/action/step/' + step.type + '/schema.json');
        const projected = step.type === 'closeW' && !Object.keys(attrs).length
            ? Object.fromEntries(Object.entries(step).filter(([key]) => key !== 'attrs')) : step;
        metadataProjection(projected, { properties: schema.configurations }, path, resources);
    }
    else
        requireValue(step.type === 'setvar', 'DashboardResourceUnavailable', path);
    const target = (raw) => {
        const v = exact(raw, ['exprType', 'valueType', 'id', 'type', 'name'], [], path + '/variable');
        requireValue(v.exprType === 'variable' && v.type === 'expr' && typeof v.name === 'string' && typeof v.valueType === 'string'
            && (Array.isArray(page.tempVars) && page.tempVars.some(item => item?.id === v.id || item?.id === v.name && v.id === '__temp_' + v.name)
                || Array.isArray(page.filterVars) && page.filterVars.some(item => item?.id === v.name && v.id === '__filter_' + v.name)), 'DashboardActionTargetInvalid', path + '/variable');
    };
    if (step.type === 'setvar') {
        if (attrs.setvar_multi === true) {
            exact(attrs, ['setvar_multi', 'setvar_array'], [], path + '/attrs');
            requireValue(Array.isArray(attrs.setvar_array) && attrs.setvar_array.length, 'DashboardActionInvalid', path);
            for (const assignment of attrs.setvar_array)
                target(object(assignment, path).var);
        }
        else {
            exact(attrs, ['setvar_var', 'setvar_val'], ['setvar_multi'], path + '/attrs');
            target(attrs.setvar_var);
            requireValue(Array.isArray(attrs.setvar_val) && attrs.setvar_val.length, 'DashboardExpressionUnmigrated', path);
            for (const token of attrs.setvar_val) {
                const part = object(token, path);
                if (part.type === 'expr' && part.exprType === 'variable')
                    requireValue(Array.isArray(page.tempVars) && page.tempVars.some(v => v?.id === part.id || '__temp_' + v?.id === part.id)
                        || Array.isArray(page.filterVars) && page.filterVars.some(v => '__filter_' + v?.id === part.id), 'DashboardActionTargetInvalid', path);
                else
                    requireValue(typeof part.type === 'string' && (part.type !== 'str' || typeof part.value === 'string'), 'DashboardExpressionUnmigrated', path);
            }
        }
    }
    else if (step.type === 'http') {
        requireValue(Array.isArray(attrs.http_addr) && attrs.http_addr.length && attrs.http_method, 'DashboardHttpRequestInvalid', path);
        requireValue(attrs.requesttype === 'connection' || attrs.requesttype === 'url', 'DashboardHttpRequestInvalid', path + '/attrs/requesttype');
        if (attrs.http_auth != null) {
            const auth = object(attrs.http_auth, path + '/attrs/http_auth');
            requireValue((auth.type === undefined || auth.type === '' || auth.type === 'yeeoffice')
                && (auth.attrs === undefined || !Object.keys(object(auth.attrs, path)).length), 'ConnectionRequiresPrivateConfigurationHost', path + '/attrs/http_auth');
        }
        if (attrs.requesttype === 'connection') {
            int64(attrs.connectionid, path + '/attrs/connectionid');
            requireValue(attrs.credentialstype === '1' || attrs.credentialstype === '2', 'DashboardCredentialModeInvalid', path);
            if (attrs.credentialstype === '2')
                requireValue(attrs.userconnectionid == null || attrs.userconnectionid === '0', 'DashboardCredentialModeInvalid', path + '/attrs/userconnectionid');
        }
        for (const k of ['http_rs', 'http_status'])
            if (attrs[k] !== undefined)
                target(attrs[k]);
    }
    else if (step.type === 'script') {
        text(attrs['codein-script'], path + '/attrs/codein-script');
        if (attrs['codein-connection'] !== undefined)
            validateConnections(attrs['codein-connection'], path);
    }
    else if (step.type === 'otheraction') {
        requireValue(typeof attrs.control_action === 'string' && available.has(attrs.control_action), 'DashboardActionReferenceInvalid', path);
    }
    else if (step.type === 'deleteitem') {
        requireValue(typeof attrs.showdlg === 'boolean', 'DashboardActionInvalid', path + '/attrs/showdlg');
    }
    else if (step.type === 'triggerlistwf') {
        text(attrs.workflow, path + '/attrs/workflow');
    }
    else if (step.type === 'updatefields') {
        requireValue(Array.isArray(attrs.set_fields) && attrs.set_fields.length, 'DashboardActionInvalid', path + '/attrs/set_fields');
    }
    else if (!['closeW', 'edititem', 'viewitem'].includes(step.type))
        requireValue(Object.keys(attrs).length, 'DashboardActionInvalid', path);
}
export function validateDashboardActions(page, resources, prior) {
    object(page, 'page');
    for (const key of ['tempVars', 'filterVars']) {
        const vars = page[key];
        if (prior && equal(vars, prior[key]))
            continue;
        requireValue(Array.isArray(vars), 'DashboardVariablesUnmigrated', key);
        const seen = new Set();
        for (const [index, v] of vars.entries()) {
            const path = key + '/' + index;
            if (!prior || !equal(v, prior[key]?.[index])) {
                exact(v, ['id'], ['idx'], path);
                requireValue(typeof v.id === 'string' && /^[A-Za-z_][A-Za-z0-9_]*$/.test(v.id) && !seen.has(v.id), 'DashboardVariableInvalid', path);
                if (v.idx !== undefined)
                    text(v.idx, path + '/idx');
            }
            if (v?.id)
                seen.add(v.id);
        }
    }
    const controls = new Set(controlTreeEntries(page).map(e => e.control.id));
    const previous = new Map(prior ? controlTreeEntries(prior).map(e => [e.control.id, e.control]) : []);
    function validateList(raw, before, prefix, local, inherited) {
        if (!Array.isArray(raw)) {
            requireValue(local && raw == null || equal(raw, before), 'DashboardActionInvalid', prefix);
            return inherited;
        }
        const actions = raw;
        const available = new Set([...inherited, ...actions.map(a => a?.id).filter(Boolean)]);
        const seen = new Set();
        for (const [index, a] of actions.entries()) {
            const path = prefix + '/' + index;
            if (Array.isArray(before) && equal(a, before[index])) {
                if (a?.id)
                    seen.add(a.id);
                continue;
            }
            exact(a, ['id', 'name', 'steps'], local ? ['type'] : [], path);
            requireValue(!local || a.type === 'coll', 'DashboardActionCategoryInvalid', path + '/type');
            validateControlIds({ children: [{ id: a.id, type: 'action' }] });
            requireValue(!controls.has(a.id) && !inherited.has(a.id) && !seen.has(a.id), 'DashboardSaveActionIdCollision', path + '/id');
            requireValue(Array.isArray(a.steps) && a.steps.length, 'DashboardActionInvalid', path);
            seen.add(a.id);
            text(a.name, path + '/name');
            a.steps.forEach((step, i) => validateStep(step, page, path + '/steps/' + i, resources, local, available));
        }
        return available;
    }
    const ids = validateList(page.actions, prior?.actions, 'actions', false, new Set());
    if (page.formAction && !equal(page.formAction, prior?.formAction)) {
        exact(page.formAction, [], ['onLoad'], 'formAction');
        requireValue(page.formAction.onLoad === undefined || ids.has(page.formAction.onLoad), 'DashboardActionReferenceInvalid', 'formAction/onLoad');
    }
    function bindings(children, inherited, prefix) {
        for (const [index, c] of children.entries()) {
            const path = prefix + '/' + index, attrs = object(c.attrs, path + '/attrs'), old = previous.get(c.id);
            const owns = c.type === 'collection' || c.type === 'kanban';
            const available = owns ? validateList(attrs.actions, old?.attrs?.actions, path + '/attrs/actions', true, ids) : inherited;
            if (!old || old.attrs?.control_action !== attrs.control_action || old.attrs?.['action-type'] !== attrs['action-type']) {
                const mode = attrs['action-type'];
                if (mode != null || attrs.control_action != null) {
                    requireValue(['container', 'action_button'].includes(c.type), 'DashboardActionReferenceInvalid', path);
                    if (mode === '1' || mode == null)
                        requireValue(typeof attrs.control_action === 'string' && available.has(attrs.control_action), 'DashboardActionReferenceInvalid', path + '/attrs/control_action');
                    else
                        requireValue(['2', '3', '4', '5', '6', '8'].includes(String(mode)) && attrs.control_action == null, 'DashboardActionReferenceInvalid', path + '/attrs/action-type');
                }
            }
            if (c.type === 'timer' && attrs.gen && !equal(attrs.gen, old?.attrs?.gen)) {
                const gen = object(attrs.gen, path + '/attrs/gen');
                if (gen.afterexp === '4')
                    requireValue(available.has(String(gen.control_action)), 'DashboardActionReferenceInvalid', path);
            }
            bindings(c.children ?? [], available, path + '/children');
        }
    }
    bindings(page.children, ids, '/LayoutView/children');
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
    const pie = type === 'pie-chart' || type === 'funnel-chart';
    const pivot = type === 'pivot-table', heat = type === 'colorblock-chart';
    const schema = resource(resources, 'schemas/control/' + type + '/schema.json');
    metadataProjection({ exts: { category: ex.category, key: ex.key, i: ex.i, attr: {
                AppID: a.AppID, ListID: a.ListID, ListSetID: a.ListSetID, ...(!pivot && { chartType: a.chartType }),
                settings: { rows, values, ...((pivot || heat) && { columns }), ...(sort === undefined ? {} : { sort }) },
            } } }, { properties: schema.configurations }, path, resources);
    requireValue(Array.isArray(rows) && Array.isArray(values) && Array.isArray(columns)
        && (pivot ? rows.length && values.length : heat ? columns.length === 1 && rows.length === 1 && values.length === 1
            : columns.length === 0 && (pie ? rows.length >= 1 && rows.length <= 2 && values.length === 1
                : (rows.length > 0 || type === 'bar-chart' && values.length === 2) && (rows.length !== 2 || values.length === 1))), 'DashboardBarChartSettingsInvalid', path + '/exts/attr/settings');
    requireValue(typeof sort !== 'string' || sort.startsWith('valueField') || rows.length >= (sort.startsWith('subCategoryField') ? 2 : 1), 'DashboardBarChartSortInvalid', path + '/exts/attr/settings/sort');
    const ids = new Set();
    return [['rows', rows], ['columns', columns], ['values', values]].flatMap(([kind, entries]) => entries.flatMap((entry, index) => {
        if (type === 'funnel-chart' && kind === 'rows' && index === 1 && entry === null)
            return [];
        const entryPath = path + '/exts/attr/settings/' + kind + '/' + index;
        const item = object(entry, entryPath), f = field(source, item.fieldName);
        requireValue(!ids.has(item.id), 'DashboardBarChartFieldDuplicate', entryPath + '/id');
        ids.add(item.id);
        if (kind !== 'values') {
            requireValue(item.id === (pivot && item.func ? f.FieldName + '_' + item.func : f.FieldName)
                && (!item.func || f.FieldType === 'Datetime'), 'DashboardBarChartDimensionInvalid', entryPath);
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
    requireValue(page.ver === 2, 'DashboardPageInvalid', '/LayoutView/ver');
    requireValue(typeof page.title === 'string', 'DashboardPageInvalid', '/LayoutView/title');
    requireValue(Array.isArray(page.children), 'DashboardPageInvalid', '/LayoutView/children');
    requireValue(Array.isArray(page.exts), 'DashboardPageInvalid', '/LayoutView/exts');
    const analytics = dashboardAnalyticsEntries(page);
    const hasDimensionChart = analytics.some(({ control }) => dimensionCharts.includes(String(control.type)));
    const documents = new Set(controlTreeEntries(page).filter(e => e.control.type === 'document-library')
        .map(e => e.control.attrs?.data).map(d => d?.list?.ListID));
    binding(target, source, hasDimensionChart || analytics.some(({ control }) => control.type === 'summary'), hasDashboardDataList(page), !!source && documents.has(source.listId));
    const sources = new Map(source === null ? [] : [[source.listId, source]]);
    for (const additional of additionalSources) {
        object(additional, 'additionalSources');
        binding(target, additional, true, hasDashboardDataList(page), documents.has(additional.listId));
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
    const retainedAnalytics = baseline && equal(analytics.map(e => e.control), dashboardAnalyticsEntries(baseline.LayoutView).map(e => e.control));
    if (page.exts.length && !(retainedAnalytics && equal(page.exts, baseline.LayoutView.exts))) {
        const extensions = new Map(analytics.map(({ control }) => [control.id, control.exts]));
        for (const [index, raw] of page.exts.entries()) {
            const { i } = object(raw, '/LayoutView/exts/' + index);
            requireValue(equal(raw, extensions.get(i)), 'DashboardAnalyticsRegistryInvalid', '/LayoutView/exts/' + index);
            extensions.delete(i);
        }
    }
    if ((analytics.length || baseline) && page.ReportIds !== undefined
        && !(retainedAnalytics && equal(page.ReportIds, baseline.LayoutView.ReportIds))) {
        requireValue(equal(page.ReportIds, analytics.map(({ control }) => control.id)), 'DashboardAnalyticsRegistryInvalid', '/LayoutView/ReportIds');
    }
    // Existing Designer metadata is carried through as-is. Validate newly authored fields separately.
    const structuralPage = baseline ? { ...page, tempVars: [], filterVars: [], actions: [], formAction: {} } : page;
    const structural = validateCompleteDashboardForm(structuralPage, resources);
    requireValue(structural.valid, structural.code ?? 'DashboardPageInvalid', structural.message ?? '/LayoutView');
    object(page.attrs, 'page/attrs');
    validateControlIds(page);
    validateDashboardActions(page, resources, baseline?.LayoutView);
    metadataProjection({ title: page.title, ver: page.ver,
        ...(!baseline && { tempVars: page.tempVars.map(({ id }) => ({ id })), filterVars: page.filterVars.map(({ id }) => ({ id })) }),
        ...(page.formAction && !equal(page.formAction, baseline?.LayoutView.formAction) ? { formAction: page.formAction } : {}) }, resource(resources, 'schemas/dashboard/form/schema.json'), '/LayoutView', resources);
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
    const supported = ['container', 'flex_grid', 'heading', 'icon', 'collection', 'data-list', 'list-columns', 'list-column', 'dynamic-field', 'codein'];
    const saved = new Map(baseline ? controlTreeEntries(baseline.LayoutView).map(e => [e.control.id, e.control]) : []);
    const walk = (children, prefix, collectionSource) => children.forEach((c, i) => {
        const collection = collectionSource !== undefined;
        const path = prefix + '/' + i;
        const prior = saved.get(c.id);
        const declared = dashboardControlTypes.includes(c.type);
        if (prior && !declared && !supported.includes(c.type) && equal(c, prior)) {
            ignored.push(path);
            return;
        }
        object(c.attrs, path + '/attrs');
        const isAnalytics = dashboardAnalyticsTypes.includes(c.type);
        requireValue(declared || supported.includes(c.type) || layoutParents.includes(c.type), 'DashboardControlUnmigrated', path + '/type');
        if (declared && !supported.includes(c.type) && !isAnalytics && !equal(c, prior)) {
            const schema = resource(resources, 'schemas/control/' + c.type + '/schema.json');
            requireValue(Array.isArray(schema.control_types) && schema.control_types.includes(c.type), 'DashboardControlUnmigrated', path);
            const configs = object(schema.configurations, path + '/configurations');
            validateControlProperties(c.attrs, configs.attrs, path + '/attrs', prior?.attrs);
            if (c.binding !== undefined && c.binding !== prior?.binding) {
                requireValue(configs.binding && typeof c.binding === 'string', 'DashboardFormRootMixed', path + '/binding');
                const filterBinding = c.binding.startsWith('__filter_');
                const variables = filterBinding ? page.filterVars : page.tempVars;
                const name = c.binding.replace(/^__(?:temp|filter)_/, '');
                requireValue(Array.isArray(variables) && variables.some(v => v?.id === name), 'DashboardVariableInvalid', path + '/binding');
            }
        }
        // Formula refs are checked in the page actions above, not by the ordinary control guard.
        const attrs = { ...c.attrs };
        delete attrs.control_action;
        delete attrs['action-type'];
        if (baseline && c.type === 'summary' && attrs.save_var !== undefined) {
            if (!equal(attrs.save_var, prior?.attrs?.save_var))
                localVariableId(attrs.save_var, 'number', page, path + '/attrs/save_var');
            delete attrs.save_var;
        }
        if (baseline && c.type === 'heading' && attrs.headc) {
            const head = object(attrs.headc, 'headc'), title = object(head.title, 'headc/title');
            if (Array.isArray(title.variable)) {
                const variable = title.variable.filter(token => {
                    if (token?.exprType !== 'variable')
                        return true;
                    if (!equal(attrs.headc, prior?.attrs?.headc))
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
        if (c.type === 'codein') {
            for (const key of ['codein-connection', 'codein-script-param']) {
                const value = attrs[key];
                if (value !== undefined && !equal(value, prior?.type === 'codein' ? prior.attrs?.[key] : undefined)) {
                    if (key === 'codein-connection')
                        validateConnections(value, path + '/attrs/' + key);
                    else
                        object(value, path + '/attrs/' + key);
                }
                delete attrs[key];
            }
        }
        // A saved event/formula outside this edit must not prevent a repair elsewhere.
        if (prior?.type === c.type) {
            for (const name of Object.keys(attrs))
                if (equal(attrs[name], prior.attrs?.[name]))
                    delete attrs[name];
        }
        if (c.type === 'collection' || c.type === 'kanban')
            delete attrs.actions;
        if (c.type === 'container' && c.attrs['action-type'] !== undefined) {
            for (const key of ['link', 'queryParams', 'passvalues', 'setVars', 'data', 'set_fields', 'workflow'])
                delete attrs[key];
        }
        if (supported.includes(c.type))
            refs(attrs, path + '/attrs');
        if (c.type === 'action_button' && c.attrs['action-type'] === '3')
            requireValue(collection, 'DashboardCollectionContextInvalid', path);
        requireValue((c.binding === undefined || declared && !supported.includes(c.type) && !isAnalytics)
            && c.fieldID === undefined && c.pagetype === undefined, 'DashboardFormRootMixed', path);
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
            requireValue(source.listType === 1 && AppID === source.appId && ListID === source.listId && ListSetID === source.listSetId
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
        if ((c.type === 'collection' || c.type === 'kanban') && Array.isArray(c.attrs.actions)) {
            const owner = object(object(c.attrs.data, path).list, path);
            const selected = sourceFor(owner.ListID, path);
            const before = prior?.attrs?.actions;
            for (const [i, action] of c.attrs.actions.entries()) {
                if (Array.isArray(before) && equal(action, before[i]))
                    continue;
                for (const step of action.steps) {
                    if (step.type === 'updatefields' && Array.isArray(step.attrs.set_fields))
                        for (const change of step.attrs.set_fields)
                            field(selected, object(change, path).Columns);
                }
            }
        }
        if (recordDisplays.includes(c.type)) {
            const data = object(c.attrs.data, path + '/attrs/data'), list = object(data.list, path + '/attrs/data/list');
            const source = sourceFor(list.ListID, path);
            requireValue(list.AppID === source.appId && list.ListSetID === source.listSetId
                && source.listType === (c.type === 'document-library' ? 16 : 1)
                && (list.Type === undefined || list.Type === source.listType), 'DashboardSourceInvalid', path);
            if (data.filter != null)
                filter(data.filter, source, resources, path + '/attrs/data/filter', ignored);
            walk(c.children ?? [], path + '/children', source);
            return;
        }
        if (c.type === 'collection') {
            requireValue(!collection, 'DashboardNestedCollectionUnmigrated', path);
            const data = object(c.attrs.data, path + '/data'), l = object(data.list, path + '/list');
            const source = sourceFor(l.ListID, path + '/data/list');
            metadataProjection({ attrs: { data: { list: { AppID: l.AppID, ListID: l.ListID, ListSetID: l.ListSetID } } } }, { properties: resource(resources, 'schemas/control/collection/schema.json').configurations }, path, resources);
            requireValue(source.listType === 1 && l.AppID === source.appId && l.ListID === source.listId && l.ListSetID === source.listSetId
                && (l.Type === undefined || l.Type === 1), 'DashboardSourceInvalid', path + '/data/list');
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
            requireValue(ex.category === '___Pivot___' && (ex.key === c.type || c.type === 'pivot-table' && ex.key === 'PivotTable') && ex.i === c.id && a.AppID === String(source.appId)
                && a.ListID === source.listId && a.ListSetID === source.listSetId
                && source.listType === 1 && (settings.preConditions === null || isDimensionChart && settings.preConditions === undefined), 'DashboardAnalyticsSourceInvalid', path);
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
            if (prior?.type !== 'codein' || prior.attrs?.['codein-script'] !== script) {
                requireValue(typeof script === 'string' && script.trim().length > 0, 'DashboardCustomCodeRequired', path + '/attrs/codein-script');
                const hook = unsupportedHook(script);
                if (hook)
                    requireValue(false, 'DashboardCustomCodeUnsupportedReactHook', `${path}/attrs/codein-script (controlId=${c.id}, React.${hook})`);
                metadataProjection({ attrs: { 'codein-script': script } }, { properties: resource(resources, 'schemas/control/codein/schema.json').configurations }, path, resources);
            }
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
    object(b.definition, 'baseline/definition');
    object(b.definition.LayoutView, 'baseline/LayoutView');
    validateControlIds(b.definition.LayoutView);
    const definition = structuredClone(b.definition), paths = new Set();
    if (definition.LayoutView.title == null && typeof definition.Title === 'string') {
        definition.LayoutView.title = definition.Title;
        paths.add('/LayoutView/title');
    }
    if (definition.LayoutView.attrs == null) {
        definition.LayoutView.attrs = {};
        paths.add('/LayoutView/attrs');
    }
    // Normalize only absent collections, never discard an existing definition.
    for (const key of ['actions', 'tempVars', 'filterVars', 'exts']) {
        if (definition.LayoutView[key] == null) {
            definition.LayoutView[key] = [];
            paths.add('/LayoutView/' + key);
        }
    }
    const controlIndex = () => new Map(controlTreeEntries(definition.LayoutView, '/LayoutView').map(({ control, path }) => [control.id, { control: control, path }]));
    let entries = controlIndex();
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
            requireValue(input.edits.length === 1 && (!parent || layoutParents.includes(parent.control.type)) &&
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
            requireValue(parent === undefined || layoutParents.includes(parent.control.type), 'DashboardEditTypeInvalid', 'parentId');
            const destination = parent?.control ?? definition.LayoutView;
            const childrenPath = (parent?.path ?? '/LayoutView') + '/children';
            const children = destination.children;
            path = children === undefined ? childrenPath : childrenPath + '/' + children.length;
            (destination.children ??= []).push(structuredClone(edit.control));
            entries = controlIndex();
            if (paths.has(childrenPath))
                continue;
        }
        else if (edit.kind === 'DeclareVariables') {
            exact(edit, ['kind'], ['tempVars', 'filterVars'], 'edit');
            requireValue(edit.tempVars !== undefined || edit.filterVars !== undefined, 'DashboardVariableInvalid', 'edit');
            for (const key of ['tempVars', 'filterVars']) {
                const vars = edit[key];
                if (vars === undefined)
                    continue;
                requireValue(Array.isArray(vars) && vars.length && Array.isArray(definition.LayoutView[key]), 'DashboardVariableInvalid', key);
                definition.LayoutView[key].push(...structuredClone(vars));
                paths.add('/LayoutView/' + key);
            }
            continue;
        }
        else if (edit.kind === 'UpsertAction') {
            exact(edit, ['kind', 'action'], ['ownerControlId'], 'edit');
            const owner = edit.ownerControlId === undefined ? undefined : entry(edit.ownerControlId);
            requireValue(!owner || ['collection', 'kanban'].includes(owner.control.type), 'DashboardActionOwnerInvalid', 'ownerControlId');
            const newList = owner && owner.control.attrs.actions == null;
            const actions = owner ? (owner.control.attrs.actions ??= []) : definition.LayoutView.actions;
            const id = text(object(edit.action, 'action').id, 'action/id');
            requireValue(Array.isArray(actions) && actions.filter(a => a?.id === id).length <= 1, 'DashboardActionAmbiguous', 'action/id');
            const index = actions.findIndex(a => a?.id === id);
            const position = index < 0 ? actions.length : index;
            const listPath = owner ? owner.path + '/attrs/actions' : '/LayoutView/actions';
            path = listPath + '/' + position;
            actions[position] = structuredClone(edit.action);
            if (newList)
                paths.add(listPath);
        }
        else if (edit.kind === 'PageLoadAction') {
            exact(edit, ['kind', 'actionId'], [], 'edit');
            (definition.LayoutView.formAction ??= {}).onLoad = text(edit.actionId, 'actionId');
            path = '/LayoutView/formAction';
        }
        else if (edit.kind === 'BindAction') {
            exact(edit, ['kind', 'controlId', 'actionId'], [], 'edit');
            const target = entry(edit.controlId);
            const id = text(edit.actionId, 'actionId');
            if (target.control.type === 'timer') {
                const gen = object(target.control.attrs.gen ??= {}, 'gen');
                Object.assign(gen, { afterexp: '4', control_action: id });
                path = target.path + '/attrs/gen';
            }
            else {
                requireValue(['action_button', 'container'].includes(target.control.type), 'DashboardActionOwnerInvalid', 'controlId');
                Object.assign(target.control.attrs, { 'action-type': '1', control_action: id });
                paths.add(target.path + '/attrs/action-type');
                path = target.path + '/attrs/control_action';
            }
        }
        else if (edit.kind === 'ReplaceControl') {
            exact(edit, ['kind', 'controlId', 'control'], [], 'edit');
            const { control, path: controlPath } = entry(edit.controlId);
            const replacement = object(edit.control, 'edit/control');
            requireValue(control.type === replacement.type && replacement.id === edit.controlId
                && (dashboardControlTypes.includes(control.type) || layoutParents.includes(control.type)), 'DashboardEditTypeInvalid', controlPath);
            object(replacement.attrs, 'edit/control/attrs');
            requireValue(replacement.children === undefined || equal(replacement.children, control.children), 'DashboardEditChildrenSeparately', controlPath);
            // Keep omitted nested properties. Arrays and explicit nulls are complete replacements.
            const patch = structuredClone(replacement);
            const merge = (before, incoming) => Object.fromEntries(Object.entries({ ...before, ...incoming }).map(([key, value]) => {
                const old = before[key];
                return [key, Object.hasOwn(incoming, key) && value && old && typeof old === 'object' && !Array.isArray(old)
                        && typeof value === 'object' && !Array.isArray(value) && key !== 'codein-connection' && key !== 'codein-script-param'
                        ? merge(old, value) : value];
            }));
            patch.attrs = merge(control.attrs, patch.attrs);
            if (patch.exts && control.exts && typeof patch.exts === 'object' && !Array.isArray(patch.exts)
                && typeof control.exts === 'object' && !Array.isArray(control.exts))
                patch.exts = merge(control.exts, patch.exts);
            Object.assign(control, patch);
            path = controlPath;
        }
        else if (edit.kind === 'RemoveControl') {
            exact(edit, ['kind', 'controlId'], [], 'edit');
            const { control, path: controlPath } = entry(edit.controlId);
            requireValue(control.type === 'codein', 'DashboardEditTypeInvalid', controlPath);
            const removedPath = removeDashboardControl(definition.LayoutView, edit.controlId);
            requireValue(removedPath, 'DashboardControlIdentityInvalid', edit.controlId);
            entries = controlIndex();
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
    const tracksAnalytics = analytics.length !== beforeAnalytics.length || definition.LayoutView.ReportIds !== undefined
        || definition.LayoutView.exts.length || analytics.some(e => dimensionCharts.includes(String(e.control.type)));
    if (analytics.length && tracksAnalytics && !equal(analytics.map(e => e.control), beforeAnalytics.map(e => e.control))) {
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
