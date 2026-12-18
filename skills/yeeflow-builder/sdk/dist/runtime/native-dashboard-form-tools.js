import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonDomObject as ObjectNode, NativeJsonDomArray as ArrayNode, NativeJsonDomValue as Value, nativeJsonDomTypes, normalizeNativeNewFormDefinition, validateNativeFormControlStructure, validateNativeDashboardVariableReferences, nativeListObject as n } from '../core/index.js';
import { NativeDashboardFormSupport } from './native-dashboard-form-support.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
/** Entire original DashboardFormValidateTool.ValidateAsync; common Form rules are the sole complete native owner. */
export async function validateCompleteNativeDashboardForm(definition, resourceCatalog, cancellationToken, isNew = false) {
    normalizeNativeNewFormDefinition(definition, isNew);
    const roots = n(definition).get('children');
    if (!(roots instanceof ArrayNode))
        return NativeToolExecutionResult.Reject('dashboard_form_validation_failed', 'Dashboard form must contain a children array.');
    if (await n(resourceCatalog).GetAsync(NativeDashboardFormSupport.FormSchemaPath, ['dashboard/form'], cancellationToken) === null)
        return NativeToolExecutionResult.Reject('dashboard_schema_not_found', 'Dashboard Form schema was not found.');
    const errors = validateNativeFormControlStructure(roots, "$['children']");
    validateNativeDashboardVariableReferences(definition, 'tempVars', errors);
    validateNativeDashboardVariableReferences(definition, 'filterVars', errors);
    const actionValue = definition.get('actions'), actions = actionValue instanceof ArrayNode ? actionValue : null;
    if (definition.get('actions') !== null && actions === null)
        errors.push("$['actions'] must be an array or null.");
    else if (actions !== null)
        for (const node of actions)
            if (!(node instanceof ObjectNode) || !(node.get('id') instanceof Value))
                errors.push('Each Action must be an object with an id.');
    const formAction = definition.get('formAction'), onLoad = formAction instanceof ObjectNode ? formAction.get('onLoad') : null;
    if (onLoad instanceof Value) {
        const actionId = onLoad.tryGetValue(nativeJsonDomTypes.string);
        if (actionId.success) {
            let found = false;
            if (actions !== null)
                for (const item of actions)
                    if ((item?.get('id')?.getValue(nativeJsonDomTypes.string) ?? null) === actionId.value) {
                        found = true;
                        break;
                    }
            if (actions === null || !found)
                errors.push('formAction.onLoad must reference an Action in actions.');
        }
    }
    return errors.length === 0 ? new NativeToolExecutionResult({ valid: true }) : NativeToolExecutionResult.Reject('dashboard_form_validation_failed', errors.join('; '), { errors });
}
const cancellation = { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true };
export const nativeDashboardGetSamplesParameters = [cancellation];
export const nativeDashboardValidateParameters = [
    { Name: 'isNew', ClrType: 'System.Boolean', Description: 'Whether this is validating a newly created Form. New Forms remove empty template title and Operations containers.', Optional: true, DefaultValue: false }, cancellation,
];
/** Original catalog fallback: intentional empty/invalid index still exposes the approved default sample path. */
export function createCompleteNativeDashboardGetFormSamples(resourceCatalog, isInvalidDataException) {
    return async (cancellationToken) => {
        let index;
        try {
            index = await n(resourceCatalog).GetAsync(NativeDashboardFormSupport.FormSampleIndexPath, ['dashboard/form'], cancellationToken);
        }
        catch (error) {
            if (!(error instanceof NativeChildRuntimeError && error.exceptionType === 'InvalidDataException') && !isInvalidDataException(error))
                throw error;
            index = null;
        }
        return new NativeToolExecutionResult({ index: index === null || index.Content === null || isBuilderWhitespace(index.Content) ? '{"samples":[]}' : index.Content,
            defaultSample: NativeDashboardFormSupport.FormSamplePath });
    };
}
export function createCompleteNativeDashboardFormValidation(support, resourceCatalog) {
    return async (isNew = false, cancellationToken) => {
        const { Definition } = support.Read();
        normalizeNativeNewFormDefinition(Definition, isNew);
        if (isNew)
            await support.SaveAsync(Definition, cancellationToken);
        return await validateCompleteNativeDashboardForm(Definition, resourceCatalog, cancellationToken);
    };
}
export class NativeDashboardFormGetSamplesTool extends NativeAIBuilderTool {
    operations;
    static ToolName = 'dashboard_form_get_samples';
    constructor(platform, operations) {
        super(platform);
        this.operations = operations;
    }
    get Name() { return NativeDashboardFormGetSamplesTool.ToolName; }
    get EventDisplayName() { return 'Get Dashboard Form Samples'; }
    get Description() { return 'Return the approved Dashboard Form sample catalog. The default sample is available even when the catalog index is empty.'; }
    get AgentContextType() { return this.operations.GetDashboardAgentContextType(); }
    CreateEventDescription(call) { return this.DescribeEvent(call, []); }
    CreateHandler(context) {
        return this.operations.MaterializeGetSamplesHandler(createCompleteNativeDashboardGetFormSamples(this.operations.GetResourceCatalog(context), error => this.operations.IsInvalidDataException(error)), nativeDashboardGetSamplesParameters);
    }
}
export class NativeDashboardFormValidateTool extends NativeAIBuilderTool {
    operations;
    static ToolName = 'dashboard_form_validate';
    constructor(platform, operations) {
        super(platform);
        this.operations = operations;
    }
    get Name() { return NativeDashboardFormValidateTool.ToolName; }
    get EventDisplayName() { return 'Validate Dashboard Form'; }
    get Description() { return 'Validate the Dashboard Form root structure, control IDs, temporary variables, filter variables, and onLoad Action reference.'; }
    get AgentContextType() { return this.operations.GetDashboardAgentContextType(); }
    CreateEventDescription(call) { return this.DescribeEvent(call, []); }
    CreateHandler(context) {
        const support = this.operations.GetFormSupport(context), resourceCatalog = this.operations.GetResourceCatalog(context);
        return this.operations.MaterializeValidateHandler(createCompleteNativeDashboardFormValidation(support, resourceCatalog), nativeDashboardValidateParameters);
    }
}
