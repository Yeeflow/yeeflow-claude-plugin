import { nativePermissionMemberType } from '../permissions/native-component-permission-rules.js';
import { nativeListObject as n, mapNativeListSequence as select } from '../list/native-definition-projection.js';
/** Entire original Equivalent, with actual PermissionRole.ToString and ordinal HashSet operations. */
export function equivalentNativeDataListPermissionConfigurations(left, right, rules) {
    const key = (grant) => `${rules.Primitives.EnumToString(n(grant).Role, nativePermissionMemberType('PermissionGrant', 'Role'))}:${rules.PrincipalKey(n(grant).Principal)}`;
    return n(left).BreakInherit === n(right).BreakInherit
        && rules.Primitives.SetEquals(rules.Primitives.ToOrdinalStringSet(select(n(left).DirectGrants, key)), select(n(right).DirectGrants, key));
}
