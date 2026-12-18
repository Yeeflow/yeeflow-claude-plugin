import { NativeJsonDomArray, NativeJsonDomObject, NativeJsonDomValue } from '../core/index.js';
const readString = (field, key) => {
    const value = field.get(key);
    if (!(value instanceof NativeJsonDomValue))
        return null;
    const result = value.tryGetValue('System.String');
    return result.success ? result.value : null;
};
const same = (expected, actual) => expected.length === actual.length && expected.every((item, index) => item === actual[index]);
/** Complete ValidateApprovedFieldKeysAsync, preserving its scope checks, exception filter and ordered diagnostics. */
export async function validateCompleteNativeFormReportApprovedFields(scope, settings, tenantId, chatId, bindings, signal) {
    const item = [...scope.Frames].reverse().find(frame => frame.Kind === 'approved-design-plan');
    const frame = item ? bindings.readFrameData(item) : null;
    if (frame === null)
        return null;
    if (bindings.store === null)
        return { code: 'approved_formreport_plan_unavailable', message: 'The approved Form Report plan store is unavailable.' };
    const tree = await bindings.store.GetAsync(tenantId, frame.PlanRef.RevisionId, signal);
    if (tree === null)
        return { code: 'approved_formreport_plan_unavailable', message: 'The approved Form Report plan is unavailable.' };
    if (chatId === null || tree.Revision.ChatId !== chatId)
        return { code: 'approved_formreport_plan_invalid', message: 'The approved Form Report plan scope differs from the execution context.' };
    let node;
    try {
        node = bindings.resolve(tree, frame.PlanRef);
    }
    catch (error) {
        if (bindings.exceptionIs(error, 'InvalidDataException'))
            return { code: 'approved_formreport_plan_invalid', message: error.message };
        throw error;
    }
    if (node.Kind !== 'formreport-plan')
        return { code: 'approved_formreport_plan_invalid', message: 'The approved execution reference is not a Form Report plan.' };
    const expected = node.Contract.FormReportFieldKeys;
    if (expected === null || expected.length === 0)
        return { code: 'approved_formreport_fields_required', message: 'The approved Form Report plan does not contain its ordered field keys. Regenerate and approve the plan before execution.' };
    const fields = settings.get('Fields');
    if (!(fields instanceof NativeJsonDomArray))
        return null;
    const objects = [...fields].filter((field) => field instanceof NativeJsonDomObject);
    const actual = objects.map(field => readString(field, 'Key') ?? '');
    if (same(expected, actual)) {
        const expectedNames = node.Contract.FormReportFieldNames;
        if (expectedNames === null)
            return null;
        const actualNames = objects.map(field => readString(field, 'Label') ?? '');
        if (same(expectedNames, actualNames))
            return null;
        return { code: 'approved_formreport_field_names_mismatch', message: 'Settings.Fields labels must exactly preserve the approved ordered report field names. Repair only the reported mismatch and retry the complete definition.', details: { expected: expectedNames, actual: actualNames } };
    }
    return { code: 'approved_formreport_fields_mismatch', message: 'Settings.Fields must exactly preserve the approved ordered field keys. Repair only the reported mismatch and retry the complete definition.',
        details: { expected, actual, missing: expected.filter(key => !actual.some(item => item === key)), unexpected: actual.filter(key => !expected.includes(key)) } };
}
