import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeJsonValueError } from '../contracts/provider-json.js';
import { validateCompleteNativeReportViewSetting, NativeJsonSerializerError, nativeListObject as n, nativeListEnumerable as source } from '../core/index.js';
function matches(error, family, actual) {
    if (error instanceof NativeChildRuntimeError || error instanceof NativeJsonValueError || error instanceof NativeJsonSerializerError) {
        if (error.exceptionType === family || family === 'ArgumentException' && ['ArgumentNullException', 'ArgumentOutOfRangeException'].includes(error.exceptionType))
            return true;
    }
    return actual(error, family);
}
function argument(message, inner) {
    const error = new NativeChildRuntimeError('ArgumentException', message);
    if (inner !== undefined)
        error.cause = inner;
    throw error;
}
/** Entire original LoadAsync. Generic constraints retain actual complete frame/tree/node/scope values. */
export async function loadCompleteNativeReportViewPlans(bindings, cancellationToken) {
    const requirements = bindings.GetScopedRequirements(bindings.AgentContext.Current.RequirementsObject);
    if (requirements === null)
        return null;
    const frames = [...source(n(requirements.ContextScope).Frames)];
    let item = null;
    for (let index = frames.length - 1; index >= 0; index--)
        if (n(frames[index]).Kind === 'approved-design-plan') {
            item = frames[index];
            break;
        }
    const frame = item === null ? null : bindings.ReadPlanFrameData(item);
    if (frame === null)
        return null;
    const tree = bindings.DesignPlans === null ? null : await bindings.DesignPlans.GetAsync(bindings.Task.TenantId, frame.PlanRef.RevisionId, cancellationToken);
    if (tree === null || tree.Revision.ChatId !== bindings.Task.ChatId)
        argument('The approved report view plan is unavailable or belongs to another execution scope.');
    try {
        const contract = n(bindings.Resolve(tree, frame.PlanRef)).Contract;
        try {
            for (const view of n(contract).ReportViews ?? [])
                for (const setting of n(view).Settings ?? [])
                    validateCompleteNativeReportViewSetting(n(view), n(setting), bindings.SettingOperations, contract.FormReportFieldKeys !== null);
        }
        catch (error) {
            if (matches(error, 'ArgumentException', (error, family) => bindings.ExceptionIs(error, family)))
                argument('The approved report view plan must be revised before execution; retrying layout creation cannot repair its frozen settings. ' + error.message, error);
            throw error;
        }
        return contract.ReportViews;
    }
    catch (error) {
        if (matches(error, 'InvalidDataException', (error, family) => bindings.ExceptionIs(error, family)))
            argument(error.message, error);
        throw error;
    }
}
/** Entire original ApplicationCategory. Actual application scope is only read after an approved current-group reference. */
export function completeNativeReportViewApplicationCategory(plans, getRequiredApplicationScope) {
    if (plans?.some(view => n(view).Read?.some(reader => n(reader).CurrentApplicationGroup) === true) === true)
        return n(getRequiredApplicationScope()).AppCategory;
    return null;
}
