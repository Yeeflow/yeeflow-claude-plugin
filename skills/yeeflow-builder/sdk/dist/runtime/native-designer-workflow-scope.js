import { NativeJsonElement } from '../contracts/native-json-element.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { serializeNativeJson, deserializeNativeJson, resolveNativeJsonSerializerPolicy, NativeJsonSerializerError, readNativeWorkflowInitializationRequirements, nativeWorkflowFormDefinitionType, nativeWorkflowNodeDefinitionType, nativeContextFramesJsonType, nativeFormulaWorkflowFrameJsonType, nativeFormulaWorkflowFrameValue, createNativeDesignerWorkflowCatalog, nativeListObject as n, nativeListEnumerable } from '../core/index.js';
import { emptyNativeContextScope, appendNativeContextFrames, createNativeContextFrame } from './native-context-scope.js';
import { withNativeWorkflowConnectionEndpoints } from './native-workflow-scope.js';
import { nativeDesignerDefaultMaxInputBytes } from './native-designer-chat-scope.js';
import { nativeDesignerExceptionMatches } from './native-designer-primitives.js';
import { nativeChildValidationError } from './native-child-errors.js';
const wireJson = resolveNativeJsonSerializerPolicy({ ...resolveNativeJsonSerializerPolicy('context'), propertyNamingPolicy: 'camel-case', propertyNameCaseInsensitive: true });
const scopeType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Designer.WorkflowDesignerScope', constructorParameters: true, members: [
        { name: 'WorkflowID', jsonName: 'workflowID', type: { kind: 'string' } }, { name: 'Frames', jsonName: 'frames', type: nativeContextFramesJsonType },
    ] };
const jsonError = (message) => { throw new NativeJsonSerializerError('JsonException', message, null, null, null); };
/** Full original DesignerDraftContext.CreateWorkflowFrame; CreateCatalog's complete pure body is the unique Core function. */
export function createNativeDesignerWorkflowFrame(catalog) {
    const requirements = readNativeWorkflowInitializationRequirements(catalog), workflow = requirements.Workflow, pages = [];
    for (const source of catalog.getProperty('pages').enumerateArray()) {
        const page = nativeWorkflowFormDefinitionType.deserialize(source.getRawText()) ?? jsonError('Designer page metadata is invalid.');
        pages.push({ Id: page.Id, Type: page.Type, Name: page.Name, Title: page.Title, PageType: page.PageType });
    }
    const nodes = [];
    for (const shape of catalog.getProperty('nodes').enumerateArray()) {
        const node = nativeWorkflowNodeDefinitionType.deserialize(shape.getRawText()) ?? jsonError('Designer node metadata is invalid.');
        const label = node.Properties.valueKind === 'Object' ? node.Properties.tryGetProperty('name') : undefined;
        const name = label?.valueKind === 'String' ? label.getString() : null;
        nodes.push(withNativeWorkflowConnectionEndpoints({ Id: node.Id, Type: n(node.Stencil).Id, Name: name, SourceNodeId: null, TargetNodeId: null }, shape));
    }
    const value = n(workflow);
    return { Key: value.Key, Name: value.Name, Description: value.Description,
        WorkflowType: value.WorkflowType, Variables: requirements.Variables, Id: value.Id, Pages: pages, Nodes: nodes };
}
/** Complete original WorkflowDesignerScope, including both overload defaults, WireJson and catalog normalization. */
export class NativeWorkflowDesignerScope {
    WorkflowID;
    Frames;
    static MaxInputBytes = nativeDesignerDefaultMaxInputBytes;
    constructor(WorkflowID, Frames) {
        this.WorkflowID = WorkflowID;
        this.Frames = Frames;
    }
    ToJson() {
        const frames = [];
        for (const frame of nativeListEnumerable(this.Frames)) {
            if (n(frame).Kind !== 'workflow') {
                frames.push(frame);
                continue;
            }
            const data = frame.Data === null ? null : deserializeNativeJson(frame.Data.getRawText(), nativeFormulaWorkflowFrameJsonType, wireJson);
            frames.push({ ...frame, Data: new NativeJsonElement(serializeNativeJson(data, nativeFormulaWorkflowFrameJsonType, wireJson), { maxDepth: 224 }) });
        }
        return new NativeJsonElement(serializeNativeJson({ WorkflowID: this.WorkflowID, Frames: frames }, scopeType, wireJson), { maxDepth: 224 });
    }
    ToContextScope() { return appendNativeContextFrames(emptyNativeContextScope, this.Frames); }
    static FromContext(context, primitives, maxInputBytes = NativeWorkflowDesignerScope.MaxInputBytes) {
        const scope = n(context).get('Scope');
        if (scope === undefined)
            return nativeChildValidationError('INVALID_ARGUMENT: Designer Context.Scope is required.');
        const parsed = this.FromJson(scope, primitives, maxInputBytes), selected = context.get('Selected');
        if (selected !== undefined && new TextEncoder().encode(selected.getRawText()).length + new TextEncoder().encode(scope.getRawText()).length > maxInputBytes)
            nativeChildValidationError('LIMIT_EXCEEDED: Designer Selected and Scope exceed the input limit.');
        return parsed;
    }
    static FromJson(source, primitives, maxInputBytes = NativeWorkflowDesignerScope.MaxInputBytes) {
        primitives.ThrowIfNegativeOrZero(maxInputBytes, 'maxInputBytes');
        if (new TextEncoder().encode(source.getRawText()).length > maxInputBytes)
            nativeChildValidationError('LIMIT_EXCEEDED: Designer Scope exceeds the input limit.');
        try {
            if (source.valueKind !== 'Object')
                jsonError('Scope must be an object.');
            const id = source.getProperty('workflowID');
            let workflowID = null;
            if (id.valueKind === 'String')
                workflowID = id.getString();
            else if (id.valueKind === 'Number') {
                const number = primitives.TryGetInt64(id);
                if (number.Success && number.Value > 0n)
                    workflowID = number.Value.toString();
            }
            if (workflowID === null || isBuilderWhitespace(workflowID))
                return jsonError('Scope.workflowID must be a nonempty string or positive integer.');
            const frames = deserializeNativeJson(source.getProperty('frames').getRawText(), nativeContextFramesJsonType, wireJson);
            if (frames === null)
                return jsonError('Scope.frames must be an array.');
            if (frames.some(frame => frame === null || frame.Kind === null || isBuilderWhitespace(frame.Kind)))
                jsonError('Every Scope frame must have a kind.');
            const workflowFrames = frames.filter(frame => frame.Kind === 'workflow');
            if (workflowFrames.length !== 1)
                jsonError('Scope.frames must contain exactly one workflow frame.');
            const owner = workflowFrames[0];
            const workflow = owner.Data === null ? null : deserializeNativeJson(owner.Data.getRawText(), nativeFormulaWorkflowFrameJsonType, wireJson);
            if (workflow === null)
                return jsonError('The workflow frame requires typed data.');
            if (workflow.Key === null || isBuilderWhitespace(workflow.Key) || workflow.Name === null || workflow.Variables === null || workflow.Pages === null || workflow.Nodes === null
                || workflow.Pages.some(page => page === null) || workflow.Nodes.some(node => node === null))
                jsonError('The workflow frame requires key, variables, pages and nodes.');
            if (owner.ObjectKey !== null && owner.ObjectKey !== workflow.Key)
                jsonError('The workflow frame objectKey must match its data.key.');
            if (workflow.Id !== null && workflow.Id !== workflowID)
                jsonError('The workflow frame data.id must match Scope.workflowID.');
            const normalized = createNativeDesignerWorkflowFrame(createNativeDesignerWorkflowCatalog({ ...workflow, Id: workflowID }, primitives));
            return new NativeWorkflowDesignerScope(workflowID, frames.map(frame => frame === owner ? createNativeContextFrame('workflow', normalized.Key, nativeFormulaWorkflowFrameValue(normalized)) : frame));
        }
        catch (exception) {
            if (!['JsonException', 'InvalidOperationException', 'KeyNotFoundException', 'ArgumentException']
                .some(family => nativeDesignerExceptionMatches(exception, family, primitives)))
                throw exception;
            return nativeChildValidationError(`INVALID_ARGUMENT: Invalid Designer Scope: ${exception.message}`);
        }
    }
}
