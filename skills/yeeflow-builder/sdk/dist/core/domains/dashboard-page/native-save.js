import { assertJson, canonicalJson, deepFreeze, exact, object, requireValue, sha256 } from '../../../contracts/values.js';
import { dashboardSaveContractHash } from '../../../contracts/dashboard-save.generated.js';
import { contentDigest } from '../../content-digest.js';
import { prepareDashboardPage, prepareDashboardPageUpdate, createDashboardSetVariableAction, validateDashboardActions, dashboardAnalyticsEntries } from './dashboard-page.js';
import { controlTreeEntries, validateControlIds } from '../../controls.js';
import { checkAppExecutionTarget } from '../app/execution.js';
const same = (a, b) => { assertJson(a); assertJson(b); return canonicalJson(a) === canonicalJson(b); };
const variable = (name, valueType) => ({ exprType: 'variable', valueType, id: '__temp_' + name, type: 'expr', name });
/** Validated static/custom page or the default source-backed technical page. */
export function prepareDashboardNativeDomain(p, resources) {
    assertJson(p);
    object(p, 'construction');
    exact(p, p.kind === 'DashboardSaveCreate' ? ['kind', 'intent', 'allocation', 'components', 'contract'] : ['kind', 'intent', 'title', 'baselineRead', 'confirmedCreate'], p.kind === 'DashboardSaveUpdate' ? ['baselineParent', 'edits'] : [], 'construction');
    requireValue(p.kind === 'DashboardSaveCreate' || p.kind === 'DashboardSaveUpdate', 'DashboardSaveConstructionInvalid', 'kind');
    const i = p.intent;
    exact(i, ['create'], ['actionId', 'filterPositive', 'nativeActionStep', 'stateExpression'], 'intent');
    requireValue(i.filterPositive === undefined || typeof i.filterPositive === 'boolean', 'DashboardSaveIntentInvalid', 'filter');
    const base = prepareDashboardPage({ ...i.create, resources });
    if (p.kind === 'DashboardSaveUpdate' && p.edits !== undefined) {
        requireValue(i.create.page !== undefined && i.actionId === undefined && i.filterPositive === undefined
            && i.nativeActionStep === undefined && i.stateExpression === undefined, 'DashboardSaveEditRequiresExplicitPage', 'intent');
        requireValue(base.source === null || base.source.proof === 'McpListMetadata', 'DashboardSaveRealSourceRequired', 'source');
        requireValue(Array.isArray(p.edits) && p.edits.length > 0 && p.edits.every(edit => object(edit, 'edit').kind !== 'Title'), 'DashboardSavePageEditsRequired', 'edits');
        const changed = prepareDashboardPageUpdate({ target: base.target, source: base.source, resources,
            ...(base.additionalSources && { additionalSources: base.additionalSources }),
            baseline: { definition: base.definition, proof: 'OfflineFixture', sourceSchemaHash: base.source?.schemaHash ?? sha256(contentDigest(canonicalJson(null))) },
            edits: p.edits });
        return deepFreeze({ base, page: changed.definition.LayoutView,
            changedPaths: [...(p.title === base.definition.Title ? [] : ['/Title']), '/LayoutInResources/0/Resource'] });
    }
    if (base.source === null || i.create.page !== undefined) {
        requireValue(!i.filterPositive && i.nativeActionStep === undefined && i.stateExpression === undefined, 'DashboardSaveIntentInvalid', 'source/actions');
        const page = structuredClone(base.definition.LayoutView);
        const analytics = dashboardAnalyticsEntries(page);
        if (analytics.some(({ control }) => !['summary', 'dashboard-chart'].includes(String(control.type)))) {
            requireValue(base.source?.proof === 'McpListMetadata', 'DashboardSaveRealSourceRequired', 'source');
            page.exts = analytics.map(({ control }) => {
                assertJson(control.exts);
                return control.exts;
            });
            page.ReportIds = analytics.map(({ control }) => control.id);
        }
        return deepFreeze({ base, page, changedPaths: p.kind === 'DashboardSaveCreate' ? ['/'] : ['/Title'] });
    }
    requireValue(base.source.proof === 'McpListMetadata', 'DashboardSaveRealSourceRequired', 'source');
    requireValue(typeof i.actionId === 'string', 'DashboardSaveIntentInvalid', 'actionId');
    const page = structuredClone(base.definition.LayoutView);
    page.attrs = { container: { cw: '2', padding: [null, { top: '--sp--s0', right: '--sp--s0', bottom: '--sp--s0', left: '--sp--s0' }] } };
    const nodes = controlTreeEntries(page).map(e => ({ ...e, control: e.control })), section = nodes.find(e => e.control.nv_label === '1_columns_section')?.control ?? page.children[0];
    const title = nodes.find(e => e.control.nv_label === 'section_title_text').control;
    const head = object(object(title.attrs.headc, 'headc').title, 'title');
    head.value = 'Click for local state';
    head.variable = [{ type: 'str', value: 'Local state: ' }, variable('t24State', 'text')];
    if (i.stateExpression !== undefined) {
        requireValue(i.stateExpression === 'SingleVariable', 'DashboardSaveIntentInvalid', 'stateExpression');
        head.variable = [variable('t24State', 'text')];
    }
    page.tempVars = [{ id: 't24State' }, { id: 't24Sum' }];
    page.actions = [structuredClone(createDashboardSetVariableAction(i.actionId, 't24State', 'clicked'))];
    section.attrs['action-type'] = '1';
    section.attrs.control_action = i.actionId;
    const coll = nodes.find(e => e.control.type === 'collection').control;
    if (i.filterPositive)
        object(coll.attrs.data, 'data').filter = [{ key: String(coll.id), pre: 'and', left: base.source.fields.find(f => f.Type === 'input_number')?.FieldName ?? '', op: '3', right: '0', showCus: true }];
    if (i.filterPositive)
        prepareDashboardPageUpdate({ target: base.target, source: base.source, resources, baseline: { definition: base.definition, sourceSchemaHash: base.source.schemaHash, proof: 'OfflineFixture' }, edits: [{ kind: 'CollectionFilter', controlId: coll.id, value: object(coll.attrs.data, 'data').filter }] });
    // Analytics are serialized into the page resource registry, not persisted as independent controls.
    const reports = nodes.filter(e => e.control.type === 'summary' || e.control.type === 'dashboard-chart');
    page.exts = reports.map(({ control: c }) => {
        const ex = structuredClone(object(c.exts, 'exts')), a = object(ex.attr, 'attr'), settings = object(a.settings, 'settings');
        const f = base.source.fields.find(f => f.Type === 'input_number');
        a.list = { AppID: base.source.appId, ListSetID: base.source.listSetId, ListID: base.source.listId, Type: 1 };
        a.source = '1';
        settings.values = [{ fieldName: f.FieldName, fieldType: f.FieldType, type: f.Type, label: f.DisplayName, func: 'SUM', id: f.FieldName + (c.type === 'summary' ? '' : '_SUM'), attr: { displayLabel: true, readonly: true } }];
        if (c.type === 'summary') {
            c.attrs.prefix = { value: f.DisplayName + ' SUM: ' };
            c.attrs.save_var = variable('t24Sum', 'number');
        }
        else
            a.scaleRange = { start: 0, end: 300 };
        assertJson(ex);
        c.exts = ex;
        return ex;
    });
    page.ReportIds = reports.map(e => e.control.id);
    validateControlIds(page);
    validateControlIds({ children: [{ id: i.actionId, type: 'action' }] });
    requireValue(!nodes.some(e => e.control.id === i.actionId), 'DashboardSaveActionIdCollision', 'id');
    validateDashboardActions(page);
    object(page.actions[0].steps[0].attrs.setvar_var, 'setvar_var').id = '__temp_t24State';
    if (i.nativeActionStep !== undefined) {
        requireValue(i.nativeActionStep === true, 'DashboardSaveIntentInvalid', 'nativeActionStep');
        const step = page.actions[0].steps[0];
        step.name = 'Set local state';
        step.condition = [{ type: 'bool', value: true }];
        step.continue = true;
        step.attrs.setvar_multi = false;
    }
    const changedPaths = p.kind === 'DashboardSaveCreate' ? ['/'] : ['/Title', ...((i.filterPositive || i.nativeActionStep || i.stateExpression) ? ['/LayoutInResources/0/Resource'] : [])];
    return deepFreeze({ base, page, changedPaths });
}
export function checkedDashboardNativeSaveInput(input) {
    assertJson(input);
    exact(input, ['objectKind', 'operation', 'target', 'parentApp', 'definition', 'preparation', 'publication', 'resourceRelease', 'nativeFactsHash', 'allowedScopes', 'resources', 'changedPaths', 'references'], [], 'input');
    checkAppExecutionTarget(input.parentApp, 'Update', 'AppRoot');
    const t = input.target, d = input.definition;
    exact(t, ['kind', 'workspaceId', 'appId', 'applicationId', 'listSetId', 'pageId'], [], 'target');
    const domain = prepareDashboardNativeDomain(d.construction, input.resources);
    const { kind, workspaceId, appId, ...target } = t;
    requireValue(input.objectKind === 'Dashboard' && kind === 'Dashboard' && d.kind === 'NativeDashboardSaveCandidate' && same(target, d.target) && same(target, domain.base.target)
        && input.operation === (d.construction.kind === 'DashboardSaveCreate' ? 'Create' : 'Update') && d.operation === input.operation
        && input.parentApp.applicationId === t.applicationId && input.parentApp.workspaceId === workspaceId && input.parentApp.appId === appId
        && (domain.base.source === null || domain.base.source.appId === appId) && input.publication.parameters.appId === appId && same(input.preparation, domain) && same(d.domain, domain)
        && same(input.changedPaths, domain.changedPaths) && same(input.references, []) && d.saveContractHash === dashboardSaveContractHash
        && d.nativeSubmit === (d.construction.kind === 'DashboardSaveCreate' || d.construction.edits === undefined), 'DashboardSaveInputMismatch', 'input');
    return deepFreeze(structuredClone(input));
}
