import { nativeListObject as n, mapNativeListSequence as select } from '../list/native-definition-projection.js';
/** Exact declared fields of HostServices/ComponentPermissions.cs PermissionApplyStatus.
 * The existing wire DTO uses strict symbolic names; the existing RuntimeState ABI stores the actual CLR enum value.
 */
export const nativePermissionApplyStatusClrValues = { Applied: 0n, Rejected: 1n, Failed: 2n, Unknown: 3n };
/** Whole original Equivalent, with actual derived-type and ordinal HashSet operations. */
export function equivalentNativeResourcePermissionConfigurations(left, right, rules) {
    const p = rules.Primitives;
    const grants = (a, b) => p.SetEquals(p.ToOrdinalStringSet(select(a, grant => `${n(grant).Role}:${rules.PrincipalKey(n(grant).Principal)}`)), select(b, grant => `${n(grant).Role}:${rules.PrincipalKey(n(grant).Principal)}`));
    if (p.IsConfiguration(left, 'LayoutRolePermissionConfiguration') && p.IsConfiguration(right, 'LayoutRolePermissionConfiguration'))
        return left.IsRestricted === right.IsRestricted && grants(left.DirectGrants, right.DirectGrants);
    if (p.IsConfiguration(left, 'ReportRolePermissionConfiguration') && p.IsConfiguration(right, 'ReportRolePermissionConfiguration'))
        return left.BreakInherit === right.BreakInherit && grants(left.DirectGrants, right.DirectGrants) && n(left.Export).Mode === n(right.Export).Mode
            && p.SetEquals(p.ToOrdinalStringSet(select(n(left.Export).Members, principal => rules.PrincipalKey(principal))), select(n(right.Export).Members, principal => rules.PrincipalKey(principal)));
    return false;
}
