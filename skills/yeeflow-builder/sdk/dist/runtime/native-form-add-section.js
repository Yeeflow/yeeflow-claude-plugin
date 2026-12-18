import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomValue as Val, nativeJsonDomTypes, NativeFormSectionSupport as Support, publishNativeFormControlNode, setNativeFormControlOneRow, convertNativeDataListFieldToWorkflowFormControl, parseNativeFormSpecialPropertyArtifact, applyNativeFormControlPresentationDefaults, readNativeFormRequiredString, NativeFormJsonPointer, nativeFormDomNode } from '../core/index.js';
import { NativeWorkflowFormAgentContext, NativeWorkflowFormAgentState } from './native-form-context.js';
import { NativeFormControlMutationSupport } from './native-form-context-support.js';
import { NativeFormControlBuildSupport } from './native-form-control-build-support.js';
import { NativeWorkflowCollectionSceneArtifactApplicator } from './native-delegated-control-artifact-applicators.js';
import { NativeSampleJsonIdRegenerator } from './native-sample-json-id-regenerator.js';
import { createNativeChildAgentSequence } from './native-child-agent-dispatcher.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeChildRuntimeError, nativeChildArgument, nativeChildNotNull } from './native-child-errors.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
function invalidData(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
function invalidOperation(message) { throw new NativeChildRuntimeError('InvalidOperationException', message); }
function nullReference() { throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.'); }
function parseObject(content, description, bindings) {
    return Node.parse(content, undefined, {}, bindings.JsonDomHashContext)?.asObject() ?? invalidData(description);
}
export class NativeFormAddSectionHandler {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    async AddSectionAsync(id, contents, sectionKey = null, cancellationToken) {
        const requestedContents = Support.ParseContents(contents);
        Support.ValidateSectionKey(sectionKey);
        const bindings = this.Bindings, formContext = bindings.AgentContext.GetRequired(bindings.ContextType);
        const existingDefinition = formContext.State.Definition ?? invalidOperation('Workflow form definition must be initialized before adding a section.');
        const definition = parseObject(existingDefinition.getRawText(), 'Workflow form definition must contain a JSON object.', bindings);
        const content = Support.FindContent(definition) ?? invalidOperation('Workflow form definition does not contain a content container.');
        const sectionChildren = content.get('children')?.asArray() ?? invalidData('Workflow form content container must contain a children array.');
        const existingSection = sectionKey === null ? null : Support.FindSectionByKey(sectionChildren, sectionKey), reused = existingSection !== null;
        const section = existingSection ?? await this.LoadSectionAsync(id, cancellationToken);
        if (!reused && sectionKey !== null)
            section.set('nv_label', Val.create(sectionKey, nativeJsonDomTypes.string));
        const columns = Support.FindContentCardColumns(section);
        if (requestedContents.length !== columns.length)
            nativeChildArgument(`contents must contain exactly ${columns.length} item(s) for the selected section template.`, 'contents');
        const builder = new NativeFormControlBuildSupport(bindings), listFrame = Support.TryGetListFrame(formContext.Requirements.ContextScope);
        const hasControls = requestedContents.some(item => item !== null && item.Controls.length > 0), keyTypes = hasControls ? await builder.LoadKeyControlTypesAsync(cancellationToken) : new Set();
        const contentAreaIds = [], directPlacements = [], controlIds = [], childRequests = [];
        for (let columnIndex = 0; columnIndex < columns.length; columnIndex++) {
            const columnContent = requestedContents[columnIndex], column = columns[columnIndex];
            Support.ConfigureHeader(column, columnContent);
            const contentArea = Support.FindRequiredControl(column, Support.SectionContentAreaLabel, 'section content area'), contentAreaId = Support.ReadRequiredId(contentArea, 'Workflow form section content area');
            contentAreaIds.push(contentAreaId);
            let controlParent = contentArea, targetParentId = contentAreaId, gridColumns = null;
            const singleType = columnContent !== null && columnContent.Controls.length === 1 ? columnContent.Controls[0].tryGetProperty('type') : undefined;
            const hasOwnGrid = columnContent !== null && columnContent.Controls.length === 1 && singleType !== undefined && singleType.getString() === 'flex_grid';
            if (id === '1-column' && columnContent !== null && columnContent.Controls.length > 0 && !hasOwnGrid) {
                gridColumns = columnContent.Controls.length > 8 ? 3 : 2;
                let grid = reused ? Support.FindDirectChildByType(contentArea, 'flex_grid') : null;
                if (grid === null) {
                    grid = await this.LoadGridAsync(gridColumns === 3 ? '3-columns' : '2-columns', cancellationToken);
                    grid.get('children')?.asArray() ?? invalidData('Grid template must contain a children array.');
                    (contentArea.get('children') ?? nullReference()).asArray().add(grid);
                }
                controlParent = grid;
                targetParentId = Support.ReadRequiredId(grid, 'Workflow form grid');
            }
            const targetChildren = controlParent.get('children')?.asArray() ?? invalidData('Section control parent must contain a children array.');
            for (let controlIndex = 0; controlIndex < (columnContent?.Controls.length ?? 0); controlIndex++) {
                const controlDefinition = columnContent.Controls[controlIndex];
                const navigationLabel = Support.HasFieldReference(controlDefinition) ? 'field_' + (Support.ResolveListField(controlDefinition, listFrame).FieldName ?? '') : Support.ReadControlNavigationLabel(controlDefinition);
                if (reused && navigationLabel !== null) {
                    const existingControl = Support.FindControlByLabel(section, navigationLabel);
                    if (existingControl !== null) {
                        controlIds.push(Support.ReadRequiredId(existingControl, 'Existing workflow form control'));
                        continue;
                    }
                }
                if (reused && navigationLabel === null)
                    nativeChildArgument('A resumable section requires every retried control to specify nv_label.', 'contents');
                const oneRow = gridColumns !== null && (Support.HasFieldReference(controlDefinition) || Support.IsFullRowControlType(Support.ReadControlType(controlDefinition)));
                const listFieldControl = this.TryBuildListFieldControl(controlDefinition, listFrame, oneRow);
                if (listFieldControl !== null) {
                    targetChildren.add(listFieldControl);
                    const fieldId = Support.ReadRequiredId(listFieldControl, 'Workflow form list field control');
                    directPlacements.push({ ParentControlId: targetParentId, DisplayIndex: controlIndex, Id: fieldId });
                    controlIds.push(fieldId);
                    continue;
                }
                const parentType = controlParent.get('type')?.getValue(nativeJsonDomTypes.string);
                const build = await builder.BuildAsync(controlDefinition, keyTypes, controlIndex, { Kind: 'parent', Id: targetParentId }, targetParentId, oneRow, cancellationToken, typeof parentType === 'string' ? parentType : null);
                if (build.DirectControl !== null) {
                    targetChildren.add(build.DirectControl);
                    const directId = build.DirectControlId ?? invalidData('Direct control build did not return an ID.');
                    directPlacements.push({ ParentControlId: targetParentId, DisplayIndex: controlIndex, Id: directId });
                    controlIds.push(directId);
                }
                if (build.ChildRequests === null)
                    throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'collection')", null, 'collection');
                childRequests.push(...build.ChildRequests);
            }
        }
        if (!reused && sectionChildren.count === 0)
            invalidData('Workflow form content container must contain a trailing standard item.');
        if (!reused)
            sectionChildren.insert(sectionChildren.count - 1, section);
        const updatedDefinition = publishNativeFormControlNode(definition);
        await bindings.AgentContext.UpdateStateAsync(bindings.ContextType, current => new NativeWorkflowFormAgentState({ ...current.State, Definition: updatedDefinition }), cancellationToken);
        if (childRequests.length === 0)
            return new NativeToolExecutionResult({ sectionId: Support.ReadRequiredId(section, 'Workflow form section'), reused, ids: contentAreaIds, controlIds });
        const sequence = await createNativeChildAgentSequence(bindings.ChildFactory, childRequests, cancellationToken);
        const state = { SectionId: Support.ReadRequiredId(section, 'Workflow form section'), Reused: reused, ContentAreaIds: contentAreaIds, Direct: directPlacements, ExistingControlIds: controlIds, DelegatedControlCount: childRequests.length };
        return NativeToolExecutionResult.WaitForChildAgents(sequence, state, bindings.ToolResultSerializer);
    }
    async LoadSectionAsync(id, cancellationToken) {
        const bindings = this.Bindings, document = await bindings.ResourceCatalog.GetAsync(Support.SectionTemplatePath, ['workflow/form'], cancellationToken)
            ?? invalidOperation('Workflow form section template was not found.');
        const templates = Node.parse(document.Content, undefined, {}, bindings.JsonDomHashContext)?.asArray() ?? invalidData('Workflow form section template must contain a JSON array.');
        let section = Support.SingleOrDefault(templates, template => Support.HasStringValue(template, 'id', id))?.get('content')?.asObject();
        if (section === undefined)
            nativeChildArgument(`Workflow form section template '${id ?? ''}' was not found.`, 'id');
        section = section.deepClone().asObject();
        NativeSampleJsonIdRegenerator.RegenerateIds(section);
        return section;
    }
    async LoadGridAsync(id, cancellationToken) {
        const fileName = id === '2-columns' ? '2-column.json' : id === '3-columns' ? '3-column.json' : nativeChildArgument(`Workflow form grid template '${id ?? ''}' was not found.`, 'id');
        const bindings = this.Bindings, document = await bindings.ResourceCatalog.GetAsync(`${Support.GridTemplatePath}/${fileName}`, ['control'], cancellationToken)
            ?? invalidOperation('Workflow form grid template was not found.');
        let grid = Node.parse(document.Content, undefined, {}, bindings.JsonDomHashContext)?.asObject().get('content')?.asObject();
        if (grid === undefined)
            nativeChildArgument(`Workflow form grid template '${id ?? ''}' was not found.`, 'id');
        grid = grid.deepClone().asObject();
        NativeSampleJsonIdRegenerator.RegenerateIds(grid);
        return grid;
    }
    TryBuildListFieldControl(definition, listFrame, oneRow) {
        const fieldReference = definition.tryGetProperty('field');
        if (fieldReference?.valueKind !== 'String')
            return null;
        const field = Support.ResolveListField(definition, listFrame), control = convertNativeDataListFieldToWorkflowFormControl(field, () => NativeSampleJsonIdRegenerator.CreateId(), this.Bindings.JsonDomHashContext);
        if (oneRow)
            setNativeFormControlOneRow(control);
        Support.ApplyListFieldOverrides(control, definition, this.Bindings.JsonDomHashContext);
        control.set('nv_label', Val.create('field_' + (field.FieldName ?? ''), nativeJsonDomTypes.string));
        return control;
    }
}
export class NativeFormAddSectionContinuation {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    async ResumeAsync(context, cancellationToken) {
        const bindings = this.Bindings, state = Support.ReadContinuationState(context.ContinuationState);
        if (context.ChildResults === null)
            nullReference();
        if (context.ChildResults.length !== state.DelegatedControlCount)
            invalidData('Section continuation did not receive every delegated control result.');
        const completedControls = [], completedProperties = [];
        for (const child of context.ChildResults) {
            if (child === null)
                nullReference();
            if (!child.IsSuccessful || child.Artifact === null) {
                if (child.StructuredOutcome !== null)
                    return new NativeToolExecutionResult(child.StructuredOutcome.clone());
                return NativeToolExecutionResult.Reject('control_agent_failed', child.ErrorMessage ?? 'A delegated control Agent did not produce a result.', { childRunId: (child.Task ?? nullReference()).RunId, ErrorCode: child.ErrorCode, StructuredOutcome: child.StructuredOutcome });
            }
            if (child.ResumeData === null)
                invalidData('Delegated control result is missing placement data.');
            const placement = Support.ReadPlacement(child.ResumeData);
            if (placement.Kind === 'property') {
                const value = parseNativeFormSpecialPropertyArtifact(child.Artifact, placement, (child.Task ?? nullReference()).RunId, bindings.JsonDomHashContext);
                completedProperties.push({ ControlId: placement.ControlId, PropertyPath: placement.PropertyPath ?? invalidData('Delegated property path is missing.'), Value: value });
                continue;
            }
            if (placement.Kind !== 'control')
                invalidData(`Unsupported delegated control result kind '${placement.Kind ?? ''}'.`);
            const control = parseObject(child.Artifact.Content, 'Delegated control artifact must be an object.', bindings), id = Support.ReadRequiredId(control, 'Delegated control artifact'), type = readNativeFormRequiredString(control, 'type', 'Delegated control artifact');
            if (type !== placement.Type && !(placement.Type === 'collection' && NativeWorkflowCollectionSceneArtifactApplicator.IsCompatibleRoot(control)))
                return NativeToolExecutionResult.Reject('control_type_changed', 'Delegated control Agent returned a control with a different type.', { expectedType: placement.Type, actualType: type, childRunId: (child.Task ?? nullReference()).RunId });
            if (!(control.get('attrs') instanceof Obj))
                invalidData('Delegated control artifact must contain an attrs object.');
            applyNativeFormControlPresentationDefaults(control, placement.Placeholder, placement.NvLabel);
            if (placement.OneRow)
                setNativeFormControlOneRow(control, true);
            completedControls.push({ Placement: placement, Id: id, Control: control, Summary: child.CompletionSummary });
        }
        const formContext = bindings.AgentContext.GetRequired(bindings.ContextType), currentDefinition = formContext.State.Definition ?? invalidOperation('Workflow form definition is unavailable during continuation.');
        const definition = parseObject(currentDefinition.getRawText(), 'Workflow form definition must contain a JSON object.', bindings);
        nativeChildNotNull(state.Direct, 'source');
        const placed = [...state.Direct];
        for (const completed of [...completedControls].sort((a, b) => a.Placement.DisplayIndex - b.Placement.DisplayIndex)) {
            const target = completed.Placement.Target ?? nullReference();
            if (target.Kind !== 'parent')
                invalidData('Delegated control placement target must be a parent control.');
            const parentControlId = target.Id, parent = nativeFormDomNode(NativeFormControlMutationSupport.Find(definition, parentControlId)?.control ?? null)?.asObject()
                ?? invalidData(`Control parent '${parentControlId ?? ''}' was not found.`);
            const children = parent.get('children')?.asArray() ?? invalidData('Delegated control parent must contain a children array.');
            if (NativeFormControlMutationSupport.Find(definition, completed.Id) !== undefined)
                return NativeToolExecutionResult.Reject('control_id_conflict', 'Delegated control Agent returned an ID that already exists in the form.', { id: completed.Id });
            const placement = { ...completed.Placement, ParentControlId: parentControlId }, index = Support.ResolveInsertionIndex(children, placed, placement);
            children.insert(index, completed.Control);
            placed.push({ ParentControlId: parentControlId, DisplayIndex: completed.Placement.DisplayIndex, Id: completed.Id });
        }
        for (const property of completedProperties) {
            const control = nativeFormDomNode(NativeFormControlMutationSupport.Find(definition, property.ControlId)?.control ?? null)?.asObject() ?? invalidData(`Control '${property.ControlId ?? ''}' was not found.`);
            NativeFormJsonPointer.Set(control, property.PropertyPath, property.Value);
        }
        const updated = publishNativeFormControlNode(definition);
        await bindings.AgentContext.UpdateStateAsync(bindings.ContextType, current => new NativeWorkflowFormAgentState({ ...current.State, Definition: updated }), cancellationToken);
        nativeChildNotNull(state.Direct, 'source');
        nativeChildNotNull(state.ExistingControlIds, 'first');
        const controlIds = [...state.ExistingControlIds, ...state.Direct.map(item => (item ?? nullReference()).Id), ...completedControls.map(item => item.Id)];
        return new NativeToolExecutionResult({ SectionId: state.SectionId, Reused: state.Reused, ids: state.ContentAreaIds, controlIds,
            completionSummaries: [...completedControls].sort((a, b) => a.Placement.DisplayIndex - b.Placement.DisplayIndex).map(item => ({ controlId: item.Id, summary: item.Summary })) });
    }
}
export const nativeFormAddSectionParameters = [
    { Name: 'id', ClrType: 'System.String', Description: 'Section template ID: 1-column, 2-columns, 3-columns, or 6/4-columns.', Optional: false },
    { Name: 'contents', ClrType: 'System.Text.Json.JsonElement', Description: 'Column contents in template order. Each item contains title, description, and controls; use null for an empty column without a header area.', Optional: false },
    { Name: 'sectionKey', ClrType: 'System.String', Description: 'Optional stable key for a business section that may need to resume after delegated controls are incomplete. Reuse the same key on retry.', Optional: true, DefaultValue: null },
    { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true },
];
export class NativeFormAddSectionTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'form_add_section';
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeFormAddSectionTool.ToolName; }
    get EventDisplayName() { return 'Add Form Section'; }
    get Description() { return nativeFormAddSectionDescription; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    get InputSchemaJson() { return nativeFormAddSectionInputSchemaJson; }
    CreateEventDescription(call) { return this.DescribeEvent(call, ['id']); }
    CreateHandler(context) { const handler = new NativeFormAddSectionHandler(this.bindings.GetExecutionBindings(context)); return this.bindings.BindHandler((...args) => handler.AddSectionAsync(...args), nativeFormAddSectionParameters); }
    CreateContinuationHandler(context) { return this.bindings.MaterializeContinuation(new NativeFormAddSectionContinuation(this.bindings.GetExecutionBindings(context))); }
}
export const nativeFormAddSectionDescription = "Add a template-based section, configure one content object per column, and create its controls in one operation. Set sectionKey for a business section that may need to be resumed after a delegated control Agent is incomplete: a later call with the same key reuses that section and controls with matching nv_label instead of adding a duplicate section. Each control may set placeholder (written to attrs.placeholder) and nv_label (written to the navigation name, using field_xxx). Unless the requirement specifies otherwise, every new control receives zero margin in attrs.common.margin. The result includes sectionId, reused, content area IDs in column order, and completionSummaries keyed by controlId for delegated controls.";
export const nativeFormAddSectionInputSchemaJson = "{\n  \"type\": \"object\",\n  \"additionalProperties\": false,\n  \"required\": [\"id\", \"contents\"],\n  \"properties\": {\n    \"id\": {\n      \"type\": \"string\",\n      \"enum\": [\"1-column\", \"2-columns\", \"3-columns\", \"6/4-columns\"],\n      \"description\": \"The section template layout to add.\"\n    },\n    \"sectionKey\": {\n      \"type\": \"string\",\n      \"pattern\": \"^section_[A-Za-z0-9_]+$\",\n      \"description\": \"Optional stable key for a resumable business section. Reuse this exact key when retrying after a child Agent is incomplete. When supplied, every non-field control must have a stable nv_label so the tool can avoid duplicates.\"\n    },\n    \"contents\": {\n      \"type\": \"array\",\n      \"minItems\": 1,\n      \"description\": \"Column contents in template order. Use null for an empty column without a header area.\",\n      \"items\": {\n        \"anyOf\": [\n          { \"type\": \"null\" },\n          {\n            \"type\": \"object\",\n            \"additionalProperties\": false,\n            \"required\": [\"controls\"],\n            \"properties\": {\n              \"title\": { \"type\": \"string\", \"default\": \"\" },\n              \"description\": { \"type\": \"string\", \"default\": \"\" },\n              \"controls\": {\n                \"type\": \"array\",\n                \"description\": \"Controls for this column, in display order.\",\n                \"items\": { \"$ref\": \"#/$defs/control\" }\n              }\n            }\n          }\n        ]\n      }\n    }\n  },\n  \"$defs\": {\n    \"control\": {\n      \"type\": \"object\",\n      \"additionalProperties\": false,\n      \"oneOf\": [\n        { \"required\": [\"field\"], \"not\": { \"required\": [\"type\"] } },\n        { \"required\": [\"type\", \"placeholder\", \"nv_label\"], \"not\": { \"required\": [\"field\"] } }\n      ],\n      \"properties\": {\n        \"field\": {\n          \"type\": \"string\",\n          \"minLength\": 1,\n          \"description\": \"Trusted Data List field reference. The field is resolved from the datalist Context Frame and converted to the List Workflow Form control shape.\"\n        },\n        \"type\": {\n          \"type\": \"string\",\n          \"minLength\": 1,\n          \"description\": \"Control type, such as input or textarea.\"\n        },\n        \"placeholder\": {\n          \"type\": \"string\",\n          \"minLength\": 1,\n          \"description\": \"Control input hint text.\"\n        },\n        \"nv_label\": {\n          \"type\": \"string\",\n          \"pattern\": \"^field_[A-Za-z0-9]+_[A-Za-z0-9_]+$\",\n          \"description\": \"Navigation name. Use the stable field_xxx format; the tool writes it directly to nv_label.\"\n        },\n        \"dataSource\": { \"type\": \"object\" },\n        \"fields\": { \"type\": \"array\" },\n        \"properties\": {\n          \"type\": \"array\",\n          \"description\": \"RFC 6901 JSON Pointer overrides relative to the default control sample. Use exactly one of value, requirement, or formulaDirectSource. A requirement is supported for Schema properties marked isCode or isFormula and creates a specialist child-Agent task.\",\n          \"items\": {\n            \"type\": \"object\",\n            \"additionalProperties\": false,\n            \"properties\": {\n              \"path\": { \"type\": \"string\", \"minLength\": 1 },\n              \"value\": {},\n              \"requirement\": {\n                \"type\": \"string\",\n                \"minLength\": 1,\n                \"maxLength\": 20000\n              },\n              \"formulaDirectSource\": {\n                \"type\": \"object\",\n                \"additionalProperties\": false,\n                \"required\": [\"kind\"],\n                \"description\": \"Use only for an isFormula property when the entire value is one literal, Workflow variable, Workflow list variable, temporary variable, filter variable, or List field.\",\n                \"properties\": {\n                  \"kind\": { \"type\": \"string\", \"enum\": [\"string\",\"number\",\"boolean\",\"empty\",\"workflowVariable\",\"workflowListVariable\",\"temporaryVariable\",\"filterVariable\",\"listField\"] },\n                  \"value\": {},\n                  \"id\": { \"type\": \"string\", \"minLength\": 1 },\n                  \"fieldId\": { \"type\": \"string\", \"minLength\": 1 }\n                }\n              }\n            },\n            \"oneOf\": [\n              { \"required\": [\"path\", \"value\"], \"not\": { \"anyOf\": [{ \"required\": [\"requirement\"] }, { \"required\": [\"formulaDirectSource\"] }] } },\n              { \"required\": [\"path\", \"requirement\"], \"not\": { \"anyOf\": [{ \"required\": [\"value\"] }, { \"required\": [\"formulaDirectSource\"] }] } },\n              { \"required\": [\"path\", \"formulaDirectSource\"], \"not\": { \"anyOf\": [{ \"required\": [\"value\"] }, { \"required\": [\"requirement\"] }] } }\n            ]\n          }\n        },\n        \"requirement\": {\n          \"type\": \"string\",\n          \"minLength\": 1,\n          \"maxLength\": 20000,\n          \"description\": \"Required for table-v2, collection, and list, and whenever another control is not directly creatable. Describe exactly one complete root control, including its exact requested display label, data source, fields, layout, and behavior. Preserve the technical field table's Field name verbatim as the display label; nv_label and placeholder do not replace it. Do not describe multiple sibling controls in one requirement; add one controls[] item per control.\"\n        }\n      }\n    }\n  }\n}";
