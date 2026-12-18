import { NativeToolExecutionStatus } from '../contracts/native-tool-execution-result.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonDomNode as Node, nativeListObject as n } from '../core/index.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { validateCompleteNativeDashboardForm } from './native-dashboard-form-tools.js';
/** Entire original DashboardAgentDelegationTool.Continuation.ValidateAsync; source guard/parse/validation order is unchanged. */
export async function validateNativeDashboardDelegationDefinition(definition, resourceCatalog, hashContext, cancellationToken) {
    const title = n(definition).Title;
    if (title === null || isBuilderWhitespace(title))
        return NativeToolExecutionResult.Reject('dashboard_title_required', 'Dashboard definition must contain a non-empty Title.');
    if (definition.LayoutView.valueKind !== 'Object')
        return NativeToolExecutionResult.Reject('dashboard_form_validation_failed', 'Dashboard LayoutView must be a JSON object.');
    const parsed = n(Node.parse(definition.LayoutView.getRawText(), undefined, {}, hashContext)).asObject();
    const validation = await validateCompleteNativeDashboardForm(parsed, resourceCatalog, cancellationToken);
    return validation.Status === NativeToolExecutionStatus.Completed ? null : validation;
}
/** Original GetSummary accepts a string including blank; malformed kinds/default elements return CLR null. */
export function getNativeDashboardDelegationSummary(outcome) {
    if (outcome === null || outcome.valueKind !== 'Object')
        return null;
    const summary = outcome.tryGetProperty('summary');
    return summary?.valueKind === 'String' ? summary.getString() : null;
}
