import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { ordinalIgnoreCaseKey } from '../contracts/ordinal.js';
import { readNativeControlStyleCatalog } from './native-form-control-styles.js';
import { NativeFormJsonPointer as Pointer, NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes, nativeFormFindById, nativeFormDomView, nativeFormDomNode, nativeListObject as n, nativeListEnumerable as sequence, mapNativeListSequence as select, filterNativeListSequence as where, anyNativeListSequence as any, expandNativeControlToolObjectOverrides, applyNativeControlToolOverrides, visitNativeControlToolTree, validateNativeFormControlTypeName, tryGetNativeTableCellIndex, validateNativeTableTrack, NativeTableGridSupport, NativeLookupControlFieldError, nativeLookupControlAttrs, normalizeNativeLookupListMultiple, resolveNativeLookupControlSourceFields, validateNativeLookupControlFilterSource } from '../core/index.js';
import { NativeControlToolSupport } from './native-control-tool-support.js';
import { NativeControlRecordSortValidation } from './native-control-record-sort-validation.js';
import { NativeKanbanSupport, NativeGanttSupport } from './native-specialized-control-support.js';
import { NativeWorkflowFormDefinitionValidator } from './native-workflow-form-validator.js';
import { NativeWorkflowControlAgentContext } from './native-control-context.js';
import { NativeWorkflowSublistControlAgentContext, NativeWorkflowTableControlAgentContext, NativeWorkflowKanbanControlAgentContext, NativeWorkflowGanttControlAgentContext, NativeWorkflowCollectionControlAgentContext, NativeDashboardAnalyticsControlAgentContext } from './native-specialized-control-context.js';
import { NativeToolExecutionResult as Result } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
const blank = (value) => value === null || isBuilderWhitespace(value);
const text = (node) => node?.getValue(nativeJsonDomTypes.string) ?? null;
const literal = (value) => Val.create(value, nativeJsonDomTypes.string);
const path = (property) => property.getProperty('path').getString();
const dataListId = (control) => control.get('attrs')?.get('data')?.get('list')?.get('ListID')?.toString() ?? null;
function exceptionIs(error, family, bindings) {
    return error instanceof NativeChildRuntimeError && error.exceptionType === family || bindings.ExceptionIs(error, family);
}
/** Forward getters preserve Source context capture and actual primitive receiver; no fields are spread from a runtime class. */
function supportFor(bindings) {
    return new NativeControlToolSupport({
        get ResourceCatalog() { return bindings.ResourceCatalog; }, get AgentContext() { return bindings.AgentContext; },
        get RunContext() { return bindings.RunContext; }, get JsonDomHashContext() { return bindings.JsonDomHashContext; },
        get CurrentCulture() { return bindings.CurrentCulture; }, get DirectFormulaResolver() { return bindings.DirectFormulaResolver; },
        get ContextOperations() { return bindings.ContextOperations; }, get Normalization() { return bindings.Normalization; },
        StateFromObject: value => bindings.StateFromObject(value), DeserializeDefaultJsonObject: value => bindings.DeserializeDefaultJsonObject(value),
        SerializeDefaultNodeToElement: value => bindings.SerializeDefaultNodeToElement(value),
    });
}
/** Entire original SetProperties Handler, including all private option, applicant, sort and Timeline members. */
export class NativeControlSetPropertiesHandler {
    Context;
    Support;
    constructor(Context) {
        this.Context = Context;
        this.Support = supportFor(Context);
    }
    get resourceCatalog() { return this.Context.ResourceCatalog; }
    get agentContext() { return this.Context.AgentContext; }
    async SetAsync(properties, controlId = null, cancellationToken) {
        if (properties.valueKind !== 'Array' || properties.getArrayLength() === 0)
            throw new NativeChildRuntimeError('ArgumentException', "properties must be a non-empty JSON array. (Parameter 'properties')", null, 'properties');
        const definition = this.Support.GetCurrentDefinition(this.agentContext.Current);
        let control = definition, toggleParent = null;
        if (controlId !== null) {
            if (!(this.agentContext.Current instanceof NativeWorkflowSublistControlAgentContext) && !(this.agentContext.Current instanceof NativeWorkflowControlAgentContext))
                return Result.Reject('control_child_target_unsupported', 'controlId is supported only for a Workflow Control data query or a Sublist layout child.');
            const location = nativeFormFindById(nativeFormDomView(definition), controlId), target = location === undefined ? null : nativeFormDomNode(location.control);
            if (target === null)
                return this.agentContext.Current instanceof NativeWorkflowSublistControlAgentContext
                    ? Result.Reject('sublist_child_not_found', 'The requested controlId is not in the current Sublist layout.')
                    : Result.Reject('control_child_not_found', 'The requested controlId is not in the current control subtree.');
            if (this.agentContext.Current instanceof NativeWorkflowControlAgentContext) {
                const isNestedTogglePanel = text(target.get('type')) === 'toggle-panel';
                const parent = location?.parent === undefined || location.parent === null ? null : nativeFormDomNode(location.parent);
                if (isNestedTogglePanel && text(parent?.get('type')) !== 'toggle')
                    return Result.Reject('toggle_panel_parent_invalid', 'A toggle-panel must belong to a toggle control.');
                const supported = isNestedTogglePanel ? ['/attrs/title/value', '/attrs/title/variable', '/attrs/control_display', '/attrs/active-default'] : ['/attrs/data/sort', '/attrs/data/limit', '/attrs/data/ps'];
                if (target === definition || any(properties.enumerateArray(), item => !supported.includes(path(item))))
                    return Result.Reject('control_child_property_unsupported', isNestedTogglePanel
                        ? "A toggle-panel supports title, display rules, and its parent toggle's /attrs/active-default setting."
                        : 'For a nested controlId, only /attrs/data/sort, /attrs/data/limit, and /attrs/data/ps are supported; omit controlId for the root.');
                if (isNestedTogglePanel)
                    toggleParent = parent;
            }
            if (this.agentContext.Current instanceof NativeWorkflowSublistControlAgentContext && target.get('attrs')?.get('list_field')?.getValue(nativeJsonDomTypes.boolean) === true)
                return Result.Reject('sublist_field_requires_dedicated_tool', 'Use sublist_set_field_properties to synchronize field editors and layout copies.');
            control = target;
        }
        const type = text(control.get('type')) ?? invalid('Current control definition must contain type.');
        if (type === 'codein' && any(properties.enumerateArray(), item => path(item) === '/label')) {
            const hasNavigationName = any(properties.enumerateArray(), item => path(item) === '/nv_label');
            const normalized = n(Node.parse(properties.getRawText(), undefined, {}, this.Context.JsonDomHashContext)).asArray();
            for (const property of [...where(normalized, node => node instanceof Obj)]) {
                if (text(property.get('path')) !== '/label')
                    continue;
                if (hasNavigationName)
                    normalized.remove(property);
                else
                    property.set('path', literal('/nv_label'));
            }
            properties = this.Context.SerializeDefaultNodeToElement(normalized);
        }
        const isTogglePanel = type === 'toggle-panel' && toggleParent !== null;
        const contract = isTogglePanel ? await this.Support.LoadTogglePanelControlToolContractAsync(cancellationToken)
            : await this.Support.LoadControlToolContractAsync(type, cancellationToken, true);
        properties = expandNativeControlToolObjectOverrides(properties, contract);
        if (any(properties.enumerateArray(), item => { const pointer = path(item); return pointer !== null && (['/id', '/type', '/children'].includes(pointer) || pointer.startsWith('/children/')); }))
            return Result.Reject('control_property_structural', 'Control identity and children must be changed with the dedicated structural Tools.');
        if (this.agentContext.Current instanceof NativeWorkflowControlAgentContext && ['collection', 'kanban', 'gantt'].includes(type)
            && any(properties.enumerateArray(), item => { const pointer = path(item) ?? ''; return pointer === '/attrs/data' || pointer === '/attrs/data/list' || pointer.startsWith('/attrs/data/list/'); }))
            return Result.Reject('control_data_source_specialist_owned', 'The data source of a specialized control must be configured by its specialist Agent.');
        if (this.agentContext.Current.AgentType === 'DashboardAnalyticsControlAgent' && any(properties.enumerateArray(), item => (path(item) ?? '').startsWith('/exts')))
            return Result.Reject('analytics_settings_require_configure_tool', 'Analytics ext settings must be changed with analytics_control_configure, not control_set_properties.');
        if (this.agentContext.Current.AgentType === 'WorkflowSublistControlAgent') {
            const owned = ['/binding', '/attrs/list-fields', '/attrs/list-variables', '/attrs/actions', '/attrs/list-pattern', '/attrs/list-display-preference', '/attrs/control_display', '/attrs/control_action', '/attrs/control_event_rule'];
            if (any(properties.enumerateArray(), item => any(owned, owner => path(item) === owner || (path(item) ?? '').startsWith(owner + '/'))))
                return Result.Reject('sublist_property_requires_dedicated_tool', 'Use the dedicated Sublist tools for identity, fields, layouts, Actions and display rules.');
        }
        const panelProperties = isTogglePanel ? [...where(properties.enumerateArray(), item => path(item) !== '/attrs/active-default')] : [...properties.enumerateArray()];
        const parentProperties = isTogglePanel ? [...where(properties.enumerateArray(), item => path(item) === '/attrs/active-default')] : [];
        if (any(properties.enumerateArray(), item => { const rules = n(contract.Properties), property = rules.get(path(item) ?? ''); return property === undefined ? false : n(property).IsCode; }))
            return Result.Reject('control_code_requires_configure_tool', 'A Schema property marked isCode must be configured through control_configure_codein.');
        for (const property of properties.enumerateArray()) {
            if (path(property) !== '/attrs/data/sort' || property.getProperty('value').valueKind === 'Null')
                continue;
            const error = await this.ValidateDataSortAsync(control, property.getProperty('value'), cancellationToken);
            if (error !== null)
                return error;
        }
        const setCheckRangeOptions = type === 'check-range' && any(properties.enumerateArray(), item => path(item) === '/attrs/options' && item.getProperty('value').valueKind === 'Array');
        let previousOptions = null;
        if (setCheckRangeOptions && this.agentContext.Current instanceof NativeWorkflowControlAgentContext) {
            const operation = n(this.agentContext.Current.Requirements).ControlIntent.tryGetProperty('operation');
            if (operation?.valueKind === 'String' && operation.getString() === 'update') {
                const clone = control.get('attrs')?.get('options')?.deepClone();
                previousOptions = clone instanceof Arr ? clone : null;
            }
        }
        if (setCheckRangeOptions) {
            const options = this.Context.Last(properties.enumerateArray(), item => path(item) === '/attrs/options' && item.getProperty('value').valueKind === 'Array').getProperty('value');
            const existingCounts = new Map();
            for (const option of previousOptions ?? []) {
                if (!(option instanceof Obj))
                    continue;
                const key = this.ReadMapKey(option);
                if (!blank(key)) {
                    const normalized = ordinalIgnoreCaseKey(key);
                    existingCounts.set(normalized, (existingCounts.get(normalized) ?? 0) + 1 | 0);
                }
            }
            const suppliedCounts = new Map();
            for (const option of options.enumerateArray()) {
                if (option.valueKind !== 'Object')
                    continue;
                const mapKey = option.tryGetProperty('mapkey');
                if (mapKey === undefined || mapKey.valueKind === 'Null')
                    continue;
                if (mapKey.valueKind !== 'String')
                    continue;
                const key = mapKey.getString();
                if (blank(key))
                    continue;
                const normalized = ordinalIgnoreCaseKey(key), suppliedCount = suppliedCounts.has(normalized) ? (suppliedCounts.get(normalized) + 1 | 0) : 1;
                suppliedCounts.set(normalized, suppliedCount);
                const existingCount = existingCounts.get(normalized) ?? 0;
                if ((!this.Context.TryParseGuid(key) && suppliedCount > existingCount) || suppliedCount > Math.max(1, existingCount))
                    return Result.Reject('check_range_option_mapkey_invalid', 'New check-range option mapkeys must be distinct UUIDs; omit mapkey to generate one.');
            }
        }
        let preserveUnspecified = false;
        if (this.agentContext.Current instanceof NativeWorkflowControlAgentContext && this.agentContext.Current.Requirements.ControlIntent.valueKind === 'Object') {
            const operation = this.agentContext.Current.Requirements.ControlIntent.tryGetProperty('operation');
            preserveUnspecified = operation?.valueKind === 'String' && operation.getString() === 'update';
        }
        preserveUnspecified = preserveUnspecified || this.agentContext.Current instanceof NativeWorkflowSublistControlAgentContext && controlId !== null;
        const previousTimelineListId = type === 'timeline-h' || type === 'timeline-v' ? dataListId(control) : null;
        if (panelProperties.length > 0) {
            try {
                this.ApplyOverrides(control, this.Context.SerializeDefaultElementsToElement(panelProperties), contract, !preserveUnspecified);
            }
            catch (error) {
                if (!(error instanceof NativeLookupControlFieldError))
                    throw error;
                return Result.Reject('lookup_source_field_invalid', error.message, { controlId: text(control.get('id')), path: '/attrs/' + error.path.replaceAll('.', '/') });
            }
        }
        if (parentProperties.length > 0) {
            const toggleContract = await this.Support.LoadControlToolContractAsync('toggle', cancellationToken, true);
            this.ApplyOverrides(n(toggleParent), this.Context.SerializeDefaultElementsToElement(parentProperties), toggleContract, !preserveUnspecified);
        }
        if (setCheckRangeOptions) {
            const options = control.get('attrs')?.get('options');
            this.EnsureCheckRangeOptionKeys(options instanceof Arr ? options : null, previousOptions);
        }
        if (type === 'applicantInfo' && any(properties.enumerateArray(), item => ['/attrs', '/attrs/user-attribute', '/attrs/user-attribute/layout'].includes(path(item))))
            this.EnsureApplicantId(control);
        if ((type === 'timeline-h' || type === 'timeline-v') && previousTimelineListId !== dataListId(control))
            await this.RefreshTimelineLabelsAsync(control, cancellationToken);
        if (this.agentContext.Current.AgentType === 'WorkflowSublistControlAgent') {
            const issues = [];
            await new NativeWorkflowFormDefinitionValidator(this.resourceCatalog, this.Context.FormValidatorBindings).ValidateControlAsync(definition, text(n(definition.get('type'))), '$', issues, cancellationToken);
            if (issues.length > 0)
                return Result.Reject('sublist_root_property_invalid', 'Root properties failed Schema validation.', { issues });
        }
        await this.agentContext.SetDefinitionAsync(this.Context.SerializeDefaultNodeToElement(definition), cancellationToken);
        return new Result({ paths: [...select(properties.enumerateArray(), path)] });
    }
    ApplyOverrides(control, properties, contract, defaults) {
        applyNativeControlToolOverrides(control, properties, contract, false, defaults, this.Context.CurrentCulture, this.Context.Normalization, this.Context.JsonDomHashContext);
    }
    EnsureApplicantId(control) {
        const attributes = control.get('attrs')?.get('user-attribute');
        if (!(attributes instanceof Obj) || attributes.count === 0)
            return;
        const layout = attributes.get('layout');
        if (!(layout instanceof Arr) || layout.count === 0)
            return;
        if (any(where(layout, field => field instanceof Obj), field => { const value = field.get('FieldName'); if (!(value instanceof Val))
            return false; const name = value.tryGetValue(nativeJsonDomTypes.string); return name.success && name.value === 'ApplicantID'; }))
            return;
        const field = new Obj(undefined, undefined, this.Context.JsonDomHashContext);
        field.set('FieldName', literal('ApplicantID'));
        layout.insert(0, field);
    }
    EnsureCheckRangeOptionKeys(options, previousOptions) {
        if (options === null)
            return;
        const used = new Set();
        for (const option of options)
            if (option instanceof Obj) {
                const key = this.ReadMapKey(option);
                if (!blank(key))
                    used.add(ordinalIgnoreCaseKey(key));
            }
        for (const option of options) {
            if (!(option instanceof Obj) || !blank(this.ReadMapKey(option)))
                continue;
            const matches = [];
            for (const previous of previousOptions ?? [])
                if (previous instanceof Obj && option.get('min') !== null && option.get('max') !== null
                    && Node.deepEquals(previous.get('min'), option.get('min')) && Node.deepEquals(previous.get('max'), option.get('max')))
                    matches.push(previous);
            let key = matches.length === 1 ? this.ReadMapKey(n(matches[0])) : null;
            const add = (key) => { const normalized = ordinalIgnoreCaseKey(key); if (used.has(normalized))
                return false; used.add(normalized); return true; };
            if (!this.Context.TryParseGuid(key) || !add(key))
                do {
                    key = this.Context.NextGuidD();
                } while (!add(key));
            option.set('mapkey', literal(key));
        }
    }
    ReadMapKey(option) { const value = option.get('mapkey'); if (!(value instanceof Val))
        return null; const key = value.tryGetValue(nativeJsonDomTypes.string); return key.success ? key.value : null; }
    async ValidateDataSortAsync(control, value, cancellationToken) {
        if (value.valueKind !== 'Array')
            return Result.Reject('control_sort_invalid', 'Data sort must be an array.');
        const listId = dataListId(control), intent = this.Context.RecordSort.ReadParentIntent(this.Context);
        let hostFields = null;
        const lists = n(this.Context.HostServices).DataLists;
        if (lists !== null)
            try {
                const metadata = blank(listId) ? null : await lists.GetDataListMetadataAsync(listId, cancellationToken);
                if (metadata !== null)
                    hostFields = [...select(sequence(metadata.Fields), field => n(field).FieldName)];
            }
            catch (error) {
                if (!exceptionIs(error, 'NotSupportedException', this.Context))
                    throw error;
            }
        const issue = this.Context.RecordSort.Core.Check(n(Node.parse(value.getRawText(), undefined, {}, this.Context.JsonDomHashContext)).asArray(), listId, intent, hostFields);
        return issue === null ? null : Result.Reject(issue.Code, issue.Message);
    }
    async RefreshTimelineLabelsAsync(control, cancellationToken) {
        const tokens = control.get('attrs')?.get('data')?.get('title')?.get('variable');
        if (!(tokens instanceof Arr))
            return;
        const listId = dataListId(control);
        if (blank(listId))
            return;
        const lists = n(this.Context.HostServices).DataLists;
        if (lists === null)
            return;
        let metadata;
        try {
            metadata = await lists.GetDataListMetadataAsync(listId, cancellationToken);
        }
        catch (error) {
            if (!exceptionIs(error, 'NotSupportedException', this.Context))
                throw error;
            return;
        }
        if ((metadata?.ListId ?? null) !== listId)
            return;
        for (const token of tokens) {
            if (!(token instanceof Obj))
                continue;
            if (token.get('exprType')?.toString() !== 'variable_ctx' || token.get('ctx')?.toString() !== '__ctx_coll' || token.get('id')?.toString() === 'ListDataID')
                continue;
            const field = this.Context.SingleOrDefaultEnumerable(sequence(n(metadata).Fields), item => n(item).FieldName === (token.get('id')?.toString() ?? null));
            if (field === null) {
                tokens.clear();
                return;
            }
            token.set('valueType', literal(field.Type));
            token.set('name', literal('Collection item:' + (field.DisplayName ?? '')));
        }
    }
}
/** Entire original ControlValidate Handler and both private layout validators. */
export class NativeControlValidateHandler {
    Context;
    Support;
    constructor(Context) {
        this.Context = Context;
        this.Support = supportFor(Context);
    }
    get resourceCatalog() { return this.Context.ResourceCatalog; }
    get agentContext() { return this.Context.AgentContext; }
    async isPresentationOnlyUpdate(root, intent, type, signal) {
        const baseline = intent?.get('existingControl');
        if (!intent || text(intent.get('operation')) !== 'update' || intent.get('startsFromSample')?.getValue(nativeJsonDomTypes.boolean) === true
            || !(baseline instanceof Obj))
            return false;
        const original = baseline.deepClone().asObject(), candidate = root.deepClone().asObject();
        Pointer.Remove(original, '/attrs/control_display');
        Pointer.Remove(candidate, '/attrs/control_display');
        if (Node.deepEquals(original, candidate))
            return true;
        const data = baseline.get('attrs')?.get('data');
        if (intent.get('dataSource') || intent.get('fields') || !data || blank(dataListId(baseline))
            || (intent.get('targetControlId') && !Node.deepEquals(intent.get('targetControlId'), root.get('id')))
            || (intent.get('controlType') && text(intent.get('controlType')) !== type)
            || !Node.deepEquals(data, root.get('attrs')?.get('data') ?? null))
            return false;
        if (type === 'kanban' ? blank(text(data.get('cateField')))
            : ['text', 'start_date', 'end_date'].some(role => blank(text(data.get('gantt')?.get('fields')?.get(role)?.get('FieldName')))))
            return false;
        const catalog = await readNativeControlStyleCatalog(this.resourceCatalog, ['control'], type, null, null, null, signal);
        for (const { path } of catalog.fields) {
            const value = Pointer.Get(candidate, path, this.Context.CurrentCulture);
            if (value && !Node.deepEquals(value, Pointer.Get(original, path, this.Context.CurrentCulture)))
                Pointer.Set(original, path, value);
        }
        return Node.deepEquals(original, candidate);
    }
    async ValidateAsync(summary = null, cancellationToken) {
        if (blank(summary) && (summary !== null || this.agentContext.Current instanceof NativeWorkflowControlAgentContext))
            return Result.Reject('control_summary_required', 'Provide a non-empty completion summary describing the requirement outcomes.');
        const root = this.Support.GetCurrentDefinition(this.agentContext.Current);
        if (this.agentContext.Current instanceof NativeDashboardAnalyticsControlAgentContext && n(n(this.agentContext.Current.State).PendingFormulaArtifacts).size > 0)
            return Result.Reject('analytics_formula_unapplied', 'Apply every pending display-condition Formula artifact before completing the analytics control.');
        if (this.agentContext.Current instanceof NativeWorkflowControlAgentContext && n(n(this.agentContext.Current.State).PendingFormulaArtifacts).size > 0)
            return Result.Reject('control_formula_unapplied', 'Apply every pending Formula artifact before completing the control.', { agentRunId: n(this.Context.Task).RunId,
                controlId: root.get('id')?.toString() ?? null, controlType: root.get('type')?.toString() ?? null,
                pendingFormulaRunIds: [...n(this.agentContext.Current.State.PendingFormulaArtifacts).keys()].sort() });
        if (this.agentContext.Current instanceof NativeWorkflowCollectionControlAgentContext && n(n(this.agentContext.Current.State).PendingFormulaArtifacts).size > 0)
            return Result.Reject('collection_formula_unapplied', 'Apply every pending Formula artifact before completing the Collection.');
        if (this.agentContext.Current instanceof NativeWorkflowKanbanControlAgentContext)
            this.Context.Kanban.ValidateContext(root, this.agentContext.Current, false);
        if (this.agentContext.Current instanceof NativeWorkflowGanttControlAgentContext)
            this.Context.Gantt.ValidateContext(root, this.agentContext.Current, false);
        if (this.agentContext.Current instanceof NativeWorkflowControlAgentContext) {
            const intent = this.Context.RecordSort.ReadParentIntent(this.Context), type = root.get('type')?.toString() ?? null;
            if ((type === 'kanban' || type === 'gantt') && !await this.isPresentationOnlyUpdate(root, intent, type, cancellationToken)) {
                if (intent === null)
                    return Result.Reject('control_trusted_intent_missing', 'Trusted control intent is required to validate this specialized control.');
                let hostFields = null;
                const listId = dataListId(root);
                if (root.get('attrs')?.get('data')?.get('sort') instanceof Arr && !blank(listId)) {
                    const lists = n(this.Context.HostServices).DataLists;
                    if (lists !== null)
                        try {
                            const metadata = await lists.GetDataListMetadataAsync(listId, cancellationToken);
                            hostFields = metadata === null ? null : [...select(sequence(metadata.Fields), field => n(field).FieldName)];
                        }
                        catch (error) {
                            if (!exceptionIs(error, 'NotSupportedException', this.Context))
                                throw error;
                        }
                }
                try {
                    if (type === 'kanban')
                        this.Context.Kanban.Validate(root, intent, false, hostFields);
                    else
                        this.Context.Gantt.Validate(root, intent, false, hostFields);
                }
                catch (error) {
                    if (!exceptionIs(error, 'InvalidDataException', this.Context))
                        throw error;
                    return Result.Reject('control_specialized_validation_failed', this.Context.ExceptionMessage(error));
                }
            }
        }
        const ids = new Set();
        if (text(root.get('type')) === 'list')
            for (const field of root.get('attrs')?.get('list-fields')?.asArray() ?? []) {
                if (!(field instanceof Obj))
                    continue;
                const editorId = text(field.get('control')?.get('id'));
                if (editorId !== null) {
                    if (ids.has(editorId))
                        invalid(`Sublist field editor contains duplicate id '${editorId}'.`);
                    ids.add(editorId);
                }
            }
        const types = new Set(), controls = [];
        let nodes = 0;
        visitNativeControlToolTree(root, 0, node => {
            nodes = nodes + 1 | 0;
            if (nodes > 500)
                invalid('A control subtree cannot contain more than 500 nodes.');
            const id = text(node.get('id')) ?? invalid('Every control node must contain a string id.');
            if (ids.has(id))
                invalid(`Control subtree contains duplicate id '${id}'.`);
            ids.add(id);
            const type = text(node.get('type')) ?? invalid(`Control '${id}' must contain a string type.`);
            validateNativeFormControlTypeName(type);
            if (type === 'collection')
                this.ValidateCollectionListLayout(node);
            if (!(node.get('attrs') instanceof Obj))
                invalid(`Control '${id}' must contain an attrs object.`);
            if (type === 'table-v2') {
                this.ValidateTableLayout(node);
                this.Context.TableGrid.Validate(node, this.agentContext.Current instanceof NativeWorkflowTableControlAgentContext);
            }
            controls.push(node);
            if (!['list-columns', 'list-column', 'list-body', 'list-footer'].includes(type))
                types.add(type);
        });
        const propertyIssues = [], validator = new NativeWorkflowFormDefinitionValidator(this.resourceCatalog, this.Context.FormValidatorBindings);
        let lookupChanged = false;
        for (const control of controls) {
            this.Context.ThrowIfCancellationRequested(cancellationToken);
            lookupChanged = normalizeNativeLookupListMultiple(control) || lookupChanged;
            await validator.ValidateControlAsync(control, text(n(control.get('type'))), '$', propertyIssues, cancellationToken);
        }
        if (propertyIssues.length > 0)
            return Result.Reject('control_validation_failed', 'Workflow control validation failed: ' + propertyIssues.slice(0, 20).map(issue => `${issue.Path ?? ''} [${issue.Code ?? ''}] ${issue.Message ?? ''}`).join('; '), { issues: propertyIssues });
        const existing = controls.some(control => nativeLookupControlAttrs(control) !== null)
            ? this.Context.RecordSort.ReadParentIntent(this.Context)?.get('existingControl') : null;
        for (const control of controls) {
            const attrs = nativeLookupControlAttrs(control);
            if (attrs === null)
                continue;
            const controlId = text(control.get('id'));
            const originalControl = existing instanceof Obj ? nativeFormDomNode(nativeFormFindById(nativeFormDomView(existing), controlId)?.control) : null;
            const original = originalControl instanceof Obj ? nativeLookupControlAttrs(originalControl) : null;
            const changed = original === null ? null : new Set([...attrs].filter(([key, value]) => !Node.deepEquals(value, original.get(key))).map(([key]) => key));
            const before = attrs.deepClone();
            try {
                validateNativeLookupControlFilterSource(attrs, original);
                await resolveNativeLookupControlSourceFields(this.Context.HostServices.DataLists, attrs, changed, cancellationToken);
            }
            catch (error) {
                if (!(error instanceof NativeLookupControlFieldError))
                    throw error;
                return Result.Reject('lookup_source_field_invalid', error.message, { controlId, path: 'attrs.' + error.path });
            }
            lookupChanged ||= !Node.deepEquals(attrs, before);
        }
        if (lookupChanged)
            await this.agentContext.SetDefinitionAsync(this.Context.SerializeDefaultNodeToElement(root), cancellationToken);
        return Result.CompleteAgent(summary === null ? 'Workflow control validation passed.' : trimBuilderWhitespace(summary), { valid: true, nodes, types: [...types].sort((left, right) => this.Context.CompareCurrentCultureStrings(left, right)) });
    }
    ValidateTableLayout(table) {
        const columns = table.get('attrs')?.get('columns')?.get('1')?.get('list')?.asArray() ?? invalid("table-v2 must contain attrs.columns['1'].list.");
        const rows = table.get('attrs')?.get('rows')?.get('1')?.get('list')?.asArray() ?? invalid("table-v2 must contain attrs.rows['1'].list.");
        if (columns.count === 0 || rows.count === 0)
            invalid('table-v2 must contain at least one row and one column.');
        for (const [name, count] of [['columns', columns.count], ['rows', rows.count]])
            for (const [device, settings] of n(n(table.get('attrs')).get(name)).asObject()) {
                const tracks = ['1', '2', '3'].includes(device) ? settings?.get('list') : null;
                if (!['1', '2', '3'].includes(device) || !(tracks instanceof Arr) || tracks.count !== count)
                    invalid(`table-v2 ${name} must use device 1/2/3 with ${this.Context.FormatCurrentCultureInt32(count)} tracks.`);
                for (const track of tracks)
                    validateNativeTableTrack(this.Context.SerializeDefaultNodeToElement(track), name === 'rows', this.Context.TableGrid.Primitives);
            }
        const occupied = this.Context.TableGrid.Primitives.CreateCoordinateSet();
        for (const node of table.get('children')?.asArray() ?? []) {
            const cell = node?.asObject() ?? invalid('A table-v2 child must be an object.'), row = tryGetNativeTableCellIndex(cell, 'table-row-index');
            const column = row.success ? tryGetNativeTableCellIndex(cell, 'table-col-index') : { success: false, value: -1 };
            if (!row.success || !column.success || row.value < 0 || row.value >= rows.count || column.value < 0 || column.value >= columns.count)
                invalid('Each table-v2 child must have an in-bounds table row and column index.');
            if (!this.Context.TableGrid.Primitives.AddCoordinate(occupied, row.value, column.value))
                invalid(`table-v2 contains multiple controls at cell (${this.Context.FormatCurrentCultureInt32(row.value)}, ${this.Context.FormatCurrentCultureInt32(column.value)}).`);
        }
    }
    ValidateCollectionListLayout(collection) {
        const children = collection.get('children')?.asArray() ?? invalid('collection must contain a children array.');
        const listColumnsNodes = [...where(where(children, child => child instanceof Obj), child => text(child.get('type')) === 'list-columns')];
        if (listColumnsNodes.length > 1)
            invalid('collection can contain at most one list-columns child.');
        for (const listColumns of listColumnsNodes) {
            const columns = listColumns.get('children')?.asArray() ?? invalid('list-columns must contain a children array.');
            for (const node of columns) {
                const column = node?.asObject() ?? invalid('Every list-columns child must be an object.');
                if (text(column.get('type')) !== 'list-column')
                    invalid('list-columns may contain only list-column children.');
                if (blank(text(column.get('mapkey'))))
                    invalid('Every list-column must contain a mapkey.');
            }
        }
    }
}
const cancellation = { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true };
export const nativeControlSetPropertiesParameters = [
    { Name: 'properties', ClrType: 'System.Text.Json.JsonElement', Description: 'Editable root-control properties, each containing a JSON Pointer path and value.', Optional: false },
    { Name: 'controlId', ClrType: 'System.String', Description: null, Optional: true, DefaultValue: null }, cancellation,
];
export const nativeControlValidateParameters = [
    { Name: 'summary', ClrType: 'System.String', Description: "Completion summary in the request's language: changes made, requirements already satisfied without changes and why, and unfinished requirements with reasons. FormControlAgent must provide it even for a no-op.", Optional: true, DefaultValue: null }, cancellation,
];
export class NativeControlSetPropertiesTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'control_set_properties';
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeControlSetPropertiesTool.ToolName; }
    get EventDisplayName() { return 'Set Control Properties'; }
    get Description() { return nativeControlSetPropertiesDescription; }
    get InputSchemaJson() { return nativeControlSetPropertiesInputSchemaJson; }
    CreateEventDescription(call) { return this.DescribeEvent(call, []); }
    CreateHandler(context) {
        const handler = new NativeControlSetPropertiesHandler(this.bindings.GetExecutionBindings(context));
        return this.bindings.BindSetPropertiesHandler((properties, controlId, cancellationToken) => handler.SetAsync(properties, controlId, cancellationToken), nativeControlSetPropertiesParameters);
    }
}
export class NativeControlValidateTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'control_validate';
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeControlValidateTool.ToolName; }
    get EventDisplayName() { return 'Validate Control'; }
    get Description() { return 'Validate the control subtree and complete the Agent. Supply summary describing fulfilled requirements, requirements already satisfied without changes (and why), and unfinished requirements with reasons. Base it on the final state, not validation success alone. Missing Schemas and undocumented properties are ignored.'; }
    CreateEventDescription(call) { return this.DescribeEvent(call, []); }
    CreateHandler(context) {
        const handler = new NativeControlValidateHandler(this.bindings.GetExecutionBindings(context));
        return this.bindings.BindValidateHandler((summary, cancellationToken) => handler.ValidateAsync(summary, cancellationToken), nativeControlValidateParameters);
    }
}
export const nativeControlSetPropertiesDescription = "Set Schema-marked editable properties on the current root control. For nested data controls, controlId supports data sort, limit, and page-size properties; within a Sublist, it supports existing non-field layout children. Also supports shared control-container properties under /attrs/common: css, hide, cid, class, zidx, margin, padding, and grid/position. Schema object containers such as /attrs/data/list accept an object; supplied fields are validated and merged as individual child properties. Record sort fields are checked against the bound List and trusted field metadata. For check-range /attrs/options, omit mapkey: the Tool generates missing option UUIDs. For applicantInfo /attrs/user-attribute/layout, a non-empty custom layout always includes FieldName ApplicantID; the Tool inserts it when omitted. Removed or empty configurations retain platform defaults. For codein, /label is treated as /nv_label; an explicit /nv_label in the same batch takes precedence. A null value removes the property at that path. Submit one property batch; this Tool cannot change id, type, or children.";
export const nativeControlSetPropertiesInputSchemaJson = "{\n  \"type\": \"object\",\n  \"additionalProperties\": false,\n  \"required\": [\"properties\"],\n  \"properties\": {\n    \"controlId\": {\"type\":\"string\",\"minLength\":1,\"description\":\"Optional ID of an existing nested control. Supports data sort, limit, and page-size properties, or non-field layout children within a Sublist.\"},\n    \"properties\": {\n      \"type\": \"array\",\n      \"minItems\": 1,\n      \"items\": {\n        \"type\": \"object\",\n        \"additionalProperties\": false,\n        \"required\": [\"path\", \"value\"],\n        \"properties\": {\n          \"path\": {\n            \"type\": \"string\",\n            \"minLength\": 1,\n            \"description\": \"Schema-marked paths for this control, or shared paths /attrs/common/css, /attrs/common/hide, /attrs/common/cid, /attrs/common/class, /attrs/common/zidx, /attrs/common/margin, /attrs/common/padding, and /attrs/common/grid/position.\"\n          },\n          \"value\": {}\n        }\n      }\n    }\n  }\n}";
