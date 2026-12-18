import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes, canonicalFormControlType, isNativeFormAnalyticsControlType, isNativeEmptyFormControl, normalizeNativeFormUpsertId, resolveNativeFormUpsertCreatePlacement, applyNativeFormUpsertDataContext, readNativeFormDeclaredVariableIds, normalizeNativeFormControlBindings, readNativeFormUpsertContinuationState, prepareNativeLegacyFormControlForEdit, publishNativeFormControlNode, readNativeFormRequiredString, findNativeFormControlIn, nativeFormDomNode, projectNativeFormControlSummaryTree, replaceNativeAnalyticsFormExtension } from '../core/index.js';
import { NativeFormControlMutationSupport } from './native-form-context-support.js';
import { NativeFormControlBuildSupport } from './native-form-control-build-support.js';
import { validateNativeFormControlReplacementAsync } from './native-form-control-replacement.js';
import { NativeWorkflowCollectionSceneArtifactApplicator } from './native-delegated-control-artifact-applicators.js';
import { NativeDashboardAgentContext } from './native-dashboard-context.js';
import { NativeListFormAgentContext } from './native-form-context.js';
import { createNativeChildAgentSequence } from './native-child-agent-dispatcher.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeChildRuntimeError, nativeChildRequired, nativeChildArgument, nativeChildNotNull } from './native-child-errors.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
function invalidData(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
function invalidOperation(message) { throw new NativeChildRuntimeError('InvalidOperationException', message); }
function nullReference() { throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.'); }
const text = (value) => Val.create(value, nativeJsonDomTypes.string);
function object(content, message, bindings) {
    return Node.parse(content, undefined, {}, bindings.JsonDomHashContext)?.asObject() ?? invalidData(message);
}
export function createNativeFormUpsertControlHandler(bindings) {
    return async (controlType, requirement, controlId = null, parentControlId = null, beforeControlId = null, afterControlId = null, dataContext = null, cancellationToken) => {
        nativeChildRequired(controlType, 'controlType');
        nativeChildRequired(requirement, 'requirement');
        controlType = canonicalFormControlType(trimBuilderWhitespace(controlType));
        requirement = trimBuilderWhitespace(requirement);
        controlId = normalizeNativeFormUpsertId(controlId);
        parentControlId = normalizeNativeFormUpsertId(parentControlId);
        beforeControlId = normalizeNativeFormUpsertId(beforeControlId);
        afterControlId = normalizeNativeFormUpsertId(afterControlId);
        const update = controlId !== null;
        if (update && (parentControlId !== null || beforeControlId !== null || afterControlId !== null))
            nativeChildArgument('Placement parameters are valid only for create.');
        if (!update && beforeControlId !== null && afterControlId !== null)
            nativeChildArgument('beforeControlId and afterControlId are mutually exclusive.');
        if (!update && parentControlId === null && beforeControlId === null && afterControlId === null)
            nativeChildArgument('Create requires parentControlId, beforeControlId, or afterControlId.');
        if (isNativeFormAnalyticsControlType(controlType) && bindings.AgentContext.Current.AgentType === 'WorkflowFormAgent')
            return NativeToolExecutionResult.Reject('workflow_form_analytics_unsupported', 'Workflow Forms do not support analytics controls.');
        const { FormRoot: form, Controls: roots } = NativeFormControlMutationSupport.ReadForm(bindings);
        const builder = new NativeFormControlBuildSupport(bindings), intent = builder.CreateControlAgentIntent(update ? 'update' : 'create', controlType, requirement);
        if (dataContext !== null)
            applyNativeFormUpsertDataContext(intent, dataContext, bindings.JsonDomHashContext);
        let parentId, index, existing = null, initial;
        if (update) {
            const location = NativeFormControlMutationSupport.FindRequired(roots, form, controlId);
            const control = nativeFormDomNode(location.control).asObject(), parent = (nativeFormDomNode(location.parent ?? null) ?? null);
            if (controlType === 'toggle-panel' && parent?.get('type')?.getValue(nativeJsonDomTypes.string) !== 'toggle')
                return NativeToolExecutionResult.Reject('toggle_panel_parent_invalid', 'A toggle-panel must belong to a toggle control.');
            const initializeEmpty = isNativeEmptyFormControl(control), existingType = control.get('type')?.getValue(nativeJsonDomTypes.string);
            parentId = NativeFormControlMutationSupport.ParentId(parent, form);
            index = location.index;
            existing = control;
            intent.set('targetControlId', text(controlId));
            intent.set('existingControl', existing.deepClone());
            const replacesType = existingType != null && !isBuilderWhitespace(existingType) && canonicalFormControlType(existingType) !== controlType;
            if (replacesType || initializeEmpty)
                intent.set('startsFromSample', Val.create(true, nativeJsonDomTypes.boolean));
            if (replacesType || initializeEmpty)
                initial = await builder.PrepareInitialControlAsync(controlType, cancellationToken, controlId);
            else {
                try {
                    initial = publishNativeFormControlNode(prepareNativeLegacyFormControlForEdit(existing, bindings.Validation));
                }
                catch (error) {
                    if (!(error instanceof NativeChildRuntimeError && error.exceptionType === 'InvalidDataException') && !bindings.Validation.ExceptionIs(error, 'InvalidDataException'))
                        throw error;
                    return NativeToolExecutionResult.Reject('control_legacy_invalid', error.message);
                }
            }
            if (initializeEmpty && !replacesType) {
                const initialized = (Node.parse(initial.getRawText(), undefined, {}, bindings.JsonDomHashContext) ?? nullReference()).asObject();
                for (const [name, value] of existing)
                    if (!['type', 'attrs', 'children'].includes(name))
                        initialized.set(name, value?.deepClone() ?? null);
                initial = publishNativeFormControlNode(initialized);
            }
        }
        else {
            [parentId, index] = resolveNativeFormUpsertCreatePlacement(roots, form, parentControlId, beforeControlId, afterControlId);
            if (controlType === 'toggle-panel' && (parentId === form.get('id')?.getValue(nativeJsonDomTypes.string)
                || nativeFormDomNode(NativeFormControlMutationSupport.FindRequired(roots, form, parentId).control).get('type')?.getValue(nativeJsonDomTypes.string) !== 'toggle'))
                return NativeToolExecutionResult.Reject('toggle_panel_parent_invalid', 'A toggle-panel must belong to a toggle control.');
            intent.set('parentControlId', text(parentId));
            initial = await builder.PrepareInitialControlAsync(controlType, cancellationToken);
        }
        if (controlType === 'kanban' && existing?.get('type')?.getValue(nativeJsonDomTypes.string) === 'kanban') {
            const rejection = await completeNativeKanbanContextAsync(bindings, intent, existing, cancellationToken);
            if (rejection !== null)
                return rejection;
        }
        const parent = parentId === NativeFormControlMutationSupport.ParentId(form, form) ? null
            : nativeFormDomNode(findNativeFormControlIn(roots, parentId)?.control ?? null);
        const parentType = parent?.get('type')?.getValue(nativeJsonDomTypes.string);
        const childRequest = await builder.PrepareControlAgentRequestAsync(controlType, intent, initial, cancellationToken, controlId, null, typeof parentType === 'string' ? parentType : null);
        const sequence = await createNativeChildAgentSequence(bindings.ChildFactory, [childRequest], cancellationToken);
        const continuation = { Update: update, Type: controlType, ControlId: controlId, ParentId: parentId, Index: index, DataContext: dataContext?.clone() ?? null };
        return NativeToolExecutionResult.WaitForChildAgents(sequence, continuation, bindings.ToolResultSerializer);
    };
}
/** Original CompleteKanbanContextAsync, using the actual complete Host metadata and the original default service failure. */
export async function completeNativeKanbanContextAsync(bindings, intent, existing, cancellationToken) {
    if (intent.get('dataSource') === null)
        intent.set('dataSource', existing.get('attrs')?.get('data')?.get('list')?.deepClone() ?? null);
    const fields = intent.get('fields');
    if (fields instanceof Arr && fields.count > 0) {
        const objects = [...fields].filter(field => field instanceof Obj);
        if (objects.length === fields.count && objects.every(field => ['id', 'label', 'type'].every((name, index) => {
            const value = (field.get(name) ?? field.get(['FieldName', 'DisplayName', 'Type'][index]))?.toString();
            return value !== undefined && !isBuilderWhitespace(value);
        })))
            return null;
    }
    const listId = intent.get('dataSource')?.get('ListID')?.toString();
    if (listId === undefined || isBuilderWhitespace(listId))
        return NativeToolExecutionResult.Reject('control_data_context_required', 'Kanban requires a trusted data source and complete field metadata.');
    const lists = bindings.DataLists;
    if (lists === null)
        return NativeToolExecutionResult.Reject('control_data_context_required', 'Kanban requires a trusted data source and complete field metadata.');
    try {
        if (lists.GetDataListMetadataAsync === undefined)
            throw new NativeChildRuntimeError('NotSupportedException', 'The host does not support list metadata queries.');
        const metadata = await lists.GetDataListMetadataAsync(listId, cancellationToken);
        if (metadata === null)
            return NativeToolExecutionResult.Reject('list_definition_not_found', `List '${listId}' was not found.`);
        nativeChildNotNull(metadata.Fields, 'source');
        const projected = metadata.Fields.map(field => {
            if (field === null)
                nullReference();
            return { id: field.FieldName, label: field.DisplayName, type: field.Type };
        });
        const fieldType = { kind: 'object', name: 'FormUpsertControlTool.KanbanField', members: ['id', 'label', 'type'].map(name => ({ name, type: { kind: 'string' } })) };
        intent.set('fields', Node.serializeToNode(projected, { clrType: 'System.Collections.Generic.IEnumerable`1', jsonType: { kind: 'array', element: fieldType } }, bindings.JsonDomHashContext));
        return null;
    }
    catch (error) {
        if (!(error instanceof NativeChildRuntimeError && error.exceptionType === 'NotSupportedException') && !bindings.IsNotSupportedException(error))
            throw error;
        return NativeToolExecutionResult.Reject('control_data_context_required', 'The host cannot resolve Kanban field metadata; supply complete dataContext.fields.');
    }
}
/** Original NormalizeFormBindings: persisted declarations plus every actual typed frame in the full scope. */
export function normalizeNativeFormBindings(definition, bindings, context = null) {
    const controls = definition.get('children');
    if (controls === null)
        return;
    const filterIds = readNativeFormDeclaredVariableIds(definition, 'filterVars'), tempIds = readNativeFormDeclaredVariableIds(definition, 'tempVars');
    const scoped = context === null ? null : bindings.ScopedRequirements(context.RequirementsObject);
    if (scoped !== null) {
        if (scoped.ContextScope === null || scoped.ContextScope.Frames === null)
            nullReference();
        for (const frame of scoped.ContextScope.Frames) {
            if (frame === null)
                nullReference();
            const union = (ids, values) => {
                nativeChildNotNull(values, 'source');
                for (const item of values)
                    ids.add((item ?? nullReference()).Id);
            };
            if (frame.Kind === 'workflow') {
                const workflow = bindings.ContextOperations.GetWorkflowFrameData(frame);
                if (workflow === null)
                    continue;
                const variables = workflow.Variables ?? nullReference();
                union(filterIds, variables.Filters);
                union(tempIds, variables.TemporaryVariables);
            }
            else if (frame.Kind === NativeDashboardAgentContext.FrameKind) {
                const dashboard = bindings.ContextOperations.GetDashboardFrameData(frame);
                if (dashboard === null)
                    continue;
                const variables = dashboard.Variables ?? nullReference();
                union(filterIds, variables.Filter);
                union(tempIds, variables.TempVars);
            }
            else if (frame.Kind === NativeListFormAgentContext.FrameKind) {
                const form = bindings.ContextOperations.GetListFormFrameData(frame);
                if (form === null)
                    continue;
                const variables = form.Variables ?? nullReference();
                union(filterIds, variables.Filter);
                union(tempIds, variables.TempVars);
            }
            else
                continue;
        }
    }
    normalizeNativeFormControlBindings(controls, filterIds, tempIds);
}
export class NativeFormUpsertControlContinuation {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    async ResumeAsync(context, cancellationToken) {
        const bindings = this.Bindings, state = readNativeFormUpsertContinuationState(context.ContinuationState);
        if (context.ChildResults === null)
            nullReference();
        const child = context.ChildResults.length === 1 ? context.ChildResults[0] : invalidData('Control upsert expected exactly one child result.');
        if (child === null)
            nullReference();
        if (!child.IsSuccessful || child.Artifact === null)
            return NativeToolExecutionResult.Reject('control_agent_failed', child.ErrorMessage ?? 'Control Agent did not complete the upsert.', { childRunId: (child.Task ?? nullReference()).RunId, ErrorCode: child.ErrorCode });
        const control = object(child.Artifact.Content, 'Control Agent artifact must be a JSON object.', bindings);
        const id = readNativeFormRequiredString(control, 'id', 'Control artifact'), type = readNativeFormRequiredString(control, 'type', 'Control artifact');
        if (type !== state.Type && !(state.Type === 'collection' && NativeWorkflowCollectionSceneArtifactApplicator.IsCompatibleRoot(control)))
            return NativeToolExecutionResult.Reject('control_type_changed', 'Control Agent changed the requested controlType.');
        if (!(control.get('attrs') instanceof Obj))
            invalidData('Control Agent artifact must contain attrs.');
        if (state.Update && id !== state.ControlId)
            return NativeToolExecutionResult.Reject('control_id_changed', 'Control Agent changed the control ID.');
        const { Definition: definition, FormRoot: form, Controls: roots } = NativeFormControlMutationSupport.ReadForm(bindings);
        const parent = state.ParentId === NativeFormControlMutationSupport.ParentId(form, form) ? form
            : nativeFormDomNode(findNativeFormControlIn(roots, state.ParentId)?.control ?? null) ?? invalidOperation(`Control parent '${state.ParentId ?? ''}' was not found.`);
        const children = parent.get('children')?.asArray() ?? invalidData(`Control parent '${state.ParentId ?? ''}' has no children array.`);
        if (state.Update) {
            const current = state.Index >= 0 && state.Index < children.count ? children.getAt(state.Index) : null;
            if (!(current instanceof Obj) || current.get('id')?.getValue(nativeJsonDomTypes.string) !== state.ControlId)
                invalidData('The control moved before its delegated update completed.');
            const currentType = current.get('type')?.getValue(nativeJsonDomTypes.string);
            if (currentType != null && !isBuilderWhitespace(currentType) && canonicalFormControlType(currentType) !== type) {
                const rejection = await validateNativeFormControlReplacementAsync(bindings, definition, current, control, cancellationToken);
                if (rejection !== null)
                    return rejection;
                const extensions = definition.get('exts');
                if (isNativeFormAnalyticsControlType(currentType) && !isNativeFormAnalyticsControlType(type) && extensions instanceof Arr) {
                    const removed = [...extensions].filter(item => item instanceof Obj && item.get('i')?.getValue(nativeJsonDomTypes.string) === id);
                    for (const extension of removed)
                        extensions.remove(extension);
                }
            }
            if (currentType === 'table' && type === 'table-v2')
                control.set('type', text('table'));
            children.setAt(state.Index, control);
        }
        else {
            if (NativeFormControlMutationSupport.Find(definition, id) !== undefined)
                invalidData(`Control ID '${id}' already exists.`);
            children.insert(state.Index, control);
        }
        normalizeNativeFormBindings(definition, bindings, bindings.AgentContext.Current);
        if ((child.Task ?? nullReference()).AgentType === 'DashboardAnalyticsControlAgent') {
            const extension = control.get('exts')?.asObject() ?? invalidData('Analytics control artifact must contain its extension envelope.');
            replaceNativeAnalyticsFormExtension(definition, id, extension);
        }
        const summary = projectNativeFormControlSummaryTree(control), filterBinding = NativeDashboardAgentContext.PrepareFilterBinding(bindings.AgentContext.Current, control, state.DataContext);
        await NativeFormControlMutationSupport.SaveAsync(bindings, definition, cancellationToken);
        await NativeDashboardAgentContext.PublishFilterBindingAsync(bindings.AgentContext, filterBinding, bindings.Dashboard, cancellationToken);
        return new NativeToolExecutionResult({ operation: state.Update ? 'update' : 'create', id, type, delegated: true, completionSummary: child.CompletionSummary, summary });
    }
}
export const nativeFormUpsertControlParameters = [
    { Name: 'controlType', ClrType: 'System.String', Description: 'Workflow UI control type.', Optional: false },
    { Name: 'requirement', ClrType: 'System.String', Description: 'Complete requirement for exactly one control, including the exact requested display label.', Optional: false },
    ...['controlId', 'parentControlId', 'beforeControlId', 'afterControlId'].map(Name => ({ Name, ClrType: 'System.String', Description: null, Optional: true, DefaultValue: null })),
    { Name: 'dataContext', ClrType: 'System.Nullable<System.Text.Json.JsonElement>', Description: null, Optional: true, DefaultValue: null },
    { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true },
];
export class NativeFormUpsertControlTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'form_upsert_control';
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeFormUpsertControlTool.ToolName; }
    get EventDisplayName() { return 'Upsert Form Control'; }
    get Description() { return nativeFormUpsertControlDescription; }
    get InputSchemaJson() { return nativeFormUpsertControlInputSchemaJson; }
    CreateEventDescription(call) { return this.DescribeEvent(call, ['controlId', 'controlType']); }
    CreateHandler(context) { return this.bindings.BindHandler(createNativeFormUpsertControlHandler(this.bindings.GetExecutionBindings(context)), nativeFormUpsertControlParameters); }
    CreateContinuationHandler(context) { return this.bindings.MaterializeContinuation(new NativeFormUpsertControlContinuation(this.bindings.GetExecutionBindings(context))); }
}
export const nativeFormUpsertControlDescription = 'Create or update exactly one Form control. controlId selects update; a different controlType replaces it in place with the same ID. Bound replacements require a compatible variable; unbound replacements need none. Otherwise provide a placement target. beforeControlId or afterControlId takes precedence over parentControlId and uses the anchor\'s actual parent; without an anchor, append to parentControlId. beforeControlId and afterControlId are mutually exclusive. The result includes control metadata in summary and requirement outcomes in completionSummary. Provide the complete requirement for ordinary or analytics controls, including Dashboard codein creation and updates; this Tool routes each control to the appropriate implementation. Create a Grid separately from its codein children.';
export const nativeFormUpsertControlInputSchemaJson = "{\"type\":\"object\",\"additionalProperties\":false,\"required\":[\"controlType\",\"requirement\"],\"properties\":{\n  \"controlId\":{\"type\":\"string\",\"minLength\":1,\"description\":\"Existing control ID. When present, updates in place.\"},\n  \"parentControlId\":{\"type\":\"string\",\"minLength\":1,\"description\":\"Create only: append to this parent when no before/after anchor is provided.\"},\n  \"beforeControlId\":{\"type\":\"string\",\"minLength\":1,\"description\":\"Create only: insert before this sibling in its actual parent; takes precedence over parentControlId. Mutually exclusive with afterControlId.\"},\n  \"afterControlId\":{\"type\":\"string\",\"minLength\":1,\"description\":\"Create only: insert after this sibling in its actual parent; takes precedence over parentControlId. Mutually exclusive with beforeControlId.\"},\n  \"controlType\":{\"type\":\"string\",\"minLength\":1,\"description\":\"Workflow UI control type.\"},\n  \"requirement\":{\"type\":\"string\",\"minLength\":1,\"maxLength\":20000,\"description\":\"Complete requirement for exactly one control, including the exact requested display label. Preserve the technical field table's Field name verbatim; nv_label and placeholder do not replace the label.\"},\n  \"dataContext\":{\"type\":\"object\",\"description\":\"Authoritative data source and field metadata for a data-bound control.\"}\n},\"allOf\":[\n  {\"if\":{\"required\":[\"controlId\"]},\"then\":{\"not\":{\"anyOf\":[{\"required\":[\"parentControlId\"]},{\"required\":[\"beforeControlId\"]},{\"required\":[\"afterControlId\"]}]}}},\n  {\"if\":{\"not\":{\"required\":[\"controlId\"]}},\"then\":{\"anyOf\":[\n    {\"required\":[\"parentControlId\"]},\n    {\"required\":[\"beforeControlId\"]},\n    {\"required\":[\"afterControlId\"]}\n  ],\"not\":{\"required\":[\"beforeControlId\",\"afterControlId\"]}}}\n]}";
