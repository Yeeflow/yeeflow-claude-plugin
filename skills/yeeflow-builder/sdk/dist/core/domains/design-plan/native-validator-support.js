import { NativeDataListPermissionChanges } from './native-data-list-permission-changes.js';
import { resolvePermissionCopilotTargets } from '../permissions/legacy.js';
import { resourcePermissionComponent } from '../permissions/resource-changes.js';
import { permissionArgument } from '../permissions/rules.js';
import { nativeListObject as n, nativeListEnumerable } from '../list/native-definition-projection.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
/** Exact two directly reachable Source members, not alternate App execution/planning services. */
export function isNativeDesignPlanAppChild(tree, node) {
    for (const parent of nativeListEnumerable(n(tree).Nodes))
        if (n(parent).NodeId === n(node).ParentNodeId && n(parent).PlannerAgentType === 'AppPlanAgent')
            return true;
    return false;
}
export function nativeDesignPlanTarget(tree, node) {
    return isNativeDesignPlanAppChild(tree, node) ? n(n(node).Contract).TargetRef : n(n(tree).Revision).TargetRef;
}
export class NativeServicePortalDomain {
    static Rules = 'Use 4–12 ASCII letters, digits or hyphens; do not start or end with a hyphen. Underscores, dots and spaces are not allowed.';
    static Pattern = '\\A[a-zA-Z0-9][a-zA-Z0-9-]{2,10}[a-zA-Z0-9]\\z';
    static IsValid(domain, regex) { return domain !== null && regex.ValidDomain().IsMatch(domain); }
    static Question(language) {
        if (language === null)
            throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
        return (language[0] === 'z' || language[0] === 'Z') && (language[1] === 'h' || language[1] === 'H')
            ? '请提供 4–12 个字符的新域名：仅限英文字母、数字和连字符（-），首尾不能是连字符，不支持下划线、点号或空格。'
            : 'Please provide a new domain. ' + this.Rules;
    }
}
/** Complete WorkflowPlanIdentity; iteration uses original UTF-16 char positions. */
export class NativeWorkflowPlanIdentity {
    static IsValidKey(key) {
        if (key === null || key.length < 1 || key.length > 100 || !this.IsAlphaNumeric(key[0]))
            return false;
        for (let index = 0; index < key.length; index++)
            if (!this.IsAlphaNumeric(key[index]) && key[index] !== '_' && key[index] !== '-')
                return false;
        return true;
    }
    static IsAlphaNumeric(value) { return value >= 'a' && value <= 'z' || value >= 'A' && value <= 'Z' || value >= '0' && value <= '9'; }
}
/** Data List changes use the complete Source class and its sole full permission-role implementation. */
export function validateNativeDesignPlanListPermissions(changes, definition) {
    NativeDataListPermissionChanges.FromData(changes, definition).Validate();
}
export function resolveNativeDesignPlanCopilotTargets(legacy, targets) {
    return resolvePermissionCopilotTargets(legacy, targets);
}
/** Complete Source GroupRefs expressions; captures happen before enumeration and Distinct remains lazy. */
export function nativeDesignPlanWorkflowPermissionGroupRefs(changes) {
    const first = n(changes).Submit?.Members ?? [], second = changes.ViewApplication?.Members ?? [];
    return distinctReferences((function* () { yield* first; yield* second; })());
}
export function nativeDesignPlanResourcePermissionGroupRefs(changes) {
    const first = n(changes).DirectGrants ?? [], second = changes.Export?.Members ?? [];
    return distinctReferences((function* () { for (const grant of first)
        if (grant !== null)
            yield grant.Principal; yield* second; })());
}
function* distinctReferences(principals) {
    const seen = new Set();
    for (const principal of principals)
        if (principal !== null && principal.Ref !== null) {
            const reference = principal.Ref;
            if (!seen.has(reference)) {
                seen.add(reference);
                yield reference;
            }
        }
}
function countGroupDependencies(tree, node) {
    let count = 0;
    for (const dependency of nativeListEnumerable(n(tree).Nodes)) {
        const dependencies = n(node).ExecutionDependsOn, id = n(dependency).NodeId;
        let contains = false;
        for (const value of nativeListEnumerable(dependencies))
            if (value === id) {
                contains = true;
                break;
            }
        if (contains && n(dependency).ParentNodeId === node.ParentNodeId && n(dependency).Kind === 'app-user-groups-plan')
            count++;
    }
    return count;
}
export function validateNativeDesignPlanWorkflowPermissionGroupDependencies(changes, tree, node) {
    const refs = [...nativeDesignPlanWorkflowPermissionGroupRefs(changes)];
    if (refs.length === 0)
        return;
    if (!isNativeDesignPlanAppChild(tree, node) || countGroupDependencies(tree, node) !== 1)
        permissionArgument('Workflow permission group references require an application user-groups dependency.');
}
export function validateNativeDesignPlanResourcePermissionGroupDependencies(changes, tree, node) {
    const refs = nativeDesignPlanResourcePermissionGroupRefs(changes);
    for (const _reference of refs) {
        if (!isNativeDesignPlanAppChild(tree, node) || countGroupDependencies(tree, node) !== 1)
            permissionArgument('Permission group references require an application user-groups dependency.');
        return;
    }
}
export { resourcePermissionComponent as nativeDesignPlanPermissionComponent };
export const nativeDesignPlanBlank = (value) => value === null || isBuilderWhitespace(value);
