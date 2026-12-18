import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeFormSectionSupport, NativeJsonDomArray, NativeJsonDomNode, NativeJsonDomObject, nativeAIJsonStorageOptions, nativeWorkflowFormValidationIssueJsonType, readNativeFormulaWorkflowFrame, removeNativeEmptyFormTemplatePlaceholders, normalizeNativeLookupListMultiple, serializeNativeJson, validateNativeLookupListBindings, validateNativeWorkflowFormFilterBindings, validateNativeWorkflowFormListFieldBindings } from '../core/index.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeWorkflowFormDefinitionValidator } from './native-workflow-form-validator.js';
function* workflowControls(node) {
    if (node instanceof NativeJsonDomArray) {
        for (const child of node)
            yield* workflowControls(child);
    }
    else if (node instanceof NativeJsonDomObject) {
        yield node;
        const children = node.get('children');
        if (children instanceof NativeJsonDomArray)
            yield* workflowControls(children);
    }
}
function formControls(definition) {
    const form = definition instanceof NativeJsonDomObject ? definition.get('formdef') : null;
    return workflowControls(form instanceof NativeJsonDomObject ? form.get('children') : null);
}
export async function validateNativeWorkflowFormBindingsBeforeSave(definition, listFrame, variables, bindings, lists, signal) {
    signal?.throwIfAborted();
    const parsed = NativeJsonDomNode.parse(definition.getRawText(), undefined, {}, bindings.JsonDomHashContext);
    return validateBindings(definition, parsed, listFrame, variables, bindings, lists, signal);
}
async function validateBindings(definition, parsed, listFrame, variables, bindings, lists, signal) {
    const lookupIssues = await validateNativeLookupListBindings([...formControls(parsed)], variables, lists, signal);
    signal?.throwIfAborted();
    return [...validateNativeWorkflowFormListFieldBindings(definition, listFrame, variables, bindings),
        ...validateNativeWorkflowFormFilterBindings(definition, variables), ...lookupIssues];
}
const issuesType = { kind: 'object', name: 'System.Object', members: [
        { name: 'issues', type: { kind: 'array', element: nativeWorkflowFormValidationIssueJsonType } },
    ] };
export function rejectNativeWorkflowFormValidation(issues, stage) {
    const summary = stage === 'binding' ? issues.map(issue => `${issue.Path}: ${issue.Message}`).join('; ')
        : 'Workflow form validation failed: ' + issues.slice(0, 20).map(issue => {
            const fragment = issue.Fragment?.getRawText() ?? '<unavailable>';
            const schema = issue.SchemaPath ? ` SchemaPath=${issue.SchemaPath}` : '';
            return `${issue.Path} [${issue.Code}] ${issue.Message} Fragment=${fragment}${schema}`;
        }).join('; ');
    return NativeToolExecutionResult.Reject('form_validation_failed', summary, new NativeJsonElement(serializeNativeJson({ issues: issues.map(issue => ({ ...issue })) }, issuesType, nativeAIJsonStorageOptions), { maxDepth: nativeAIJsonStorageOptions.maxDepth }));
}
export function createNativeValidateFormHandler(bindings) {
    return async (_isNew = false, signal) => {
        signal?.throwIfAborted();
        const form = bindings.AgentContext.GetRequired(bindings.ContextType);
        const definition = form.State.Definition;
        if (definition === null)
            throw new NativeChildRuntimeError('InvalidOperationException', 'Workflow form definition must be initialized before validation.');
        const scope = form.Requirements.ContextScope;
        const workflowFrame = [...scope.Frames].reverse().find(frame => frame.Kind === 'workflow');
        const variables = workflowFrame === undefined ? null : readNativeFormulaWorkflowFrame(workflowFrame)?.Variables ?? null;
        const parsed = NativeJsonDomNode.parse(definition.getRawText(), undefined, {}, bindings.JsonDomHashContext);
        if (!(parsed instanceof NativeJsonDomObject))
            throw new NativeChildRuntimeError('InvalidDataException', 'Workflow Form definition must contain a JSON object.');
        const bindingIssues = await validateBindings(definition, parsed, NativeFormSectionSupport.TryGetListFrame(scope), variables, bindings, bindings.DataLists, signal);
        if (bindingIssues.length)
            return rejectNativeWorkflowFormValidation(bindingIssues, 'binding');
        removeNativeEmptyFormTemplatePlaceholders(parsed);
        for (const control of formControls(parsed))
            normalizeNativeLookupListMultiple(control);
        const normalized = bindings.SerializeDefaultNodeToElement(parsed);
        signal?.throwIfAborted();
        await bindings.AgentContext.SetDefinitionAsync(normalized, signal);
        const result = await new NativeWorkflowFormDefinitionValidator(bindings.ResourceCatalog, bindings.FormValidatorBindings)
            .ValidateAsync(normalized, false, signal);
        signal?.throwIfAborted();
        if (!result.IsValid) {
            bindings.Logger.LogWarning('Workflow form validation failed. ErrorCount={ErrorCount}', result.Issues.length);
            return rejectNativeWorkflowFormValidation(result.Issues, 'schema');
        }
        bindings.Logger.LogInformation('Workflow form validation passed.');
        return NativeToolExecutionResult.CompleteAgent('Workflow form validation passed.', 'Validation passed.', { message: 'Validation passed.', validated: { formProperties: true, controls: true } });
    };
}
export const nativeValidateFormParameters = [
    { Name: 'isNew', ClrType: 'System.Boolean', Optional: true, DefaultValue: false,
        Description: 'Whether this is validating a newly created Form. Empty template placeholders are removed for both new and existing Forms.' },
    { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Optional: true, Description: null },
];
export class NativeValidateFormTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'validate_form';
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeValidateFormTool.ToolName; }
    get EventDisplayName() { return 'Validate Form'; }
    get Description() {
        return 'Validate documented workflow Form properties and control properties. On failure, return each issue with its JSON path, invalid fragment, schema location, and suggested fix.';
    }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    CreateEventDescription(call) { return this.DescribeEvent(call, []); }
    CreateHandler(context) {
        return this.bindings.BindHandler(createNativeValidateFormHandler(this.bindings.GetExecutionBindings(context)), nativeValidateFormParameters);
    }
}
export function createNativeWorkflowFormValidationBinding(platform, createBinding) {
    return createBinding(new NativeValidateFormTool(platform).CreateRegistration(), ['WorkflowFormAgent']);
}
