import { nativeListObject as n, mapNativeListSequence as select } from '../list/native-definition-projection.js';
/** Entire original Equivalent/Audience expression, retaining short-circuit and lazy Select order. */
export function equivalentNativeWorkflowPermissionConfigurations(left, right, rules) {
    const audience = (a, b) => n(a).Mode === n(b).Mode
        && rules.Primitives.SetEquals(rules.Primitives.ToOrdinalStringSet(select(n(a).Members, principal => rules.PrincipalKey(principal))), select(n(b).Members, principal => rules.PrincipalKey(principal)));
    return audience(n(left).Submit, n(right).Submit) && audience(n(left).ViewApplication, n(right).ViewApplication);
}
