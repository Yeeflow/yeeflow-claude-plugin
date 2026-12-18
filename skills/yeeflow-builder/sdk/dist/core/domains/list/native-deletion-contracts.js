/** Complete original direct-child deletion contracts; list metadata and nested controls are excluded. */
export var NativeDataListDeletionKind;
(function (NativeDataListDeletionKind) {
    NativeDataListDeletionKind[NativeDataListDeletionKind["Field"] = 0] = "Field";
    NativeDataListDeletionKind[NativeDataListDeletionKind["View"] = 1] = "View";
    NativeDataListDeletionKind[NativeDataListDeletionKind["Form"] = 2] = "Form";
    NativeDataListDeletionKind[NativeDataListDeletionKind["Notification"] = 3] = "Notification";
    NativeDataListDeletionKind[NativeDataListDeletionKind["Workflow"] = 4] = "Workflow";
    NativeDataListDeletionKind[NativeDataListDeletionKind["PublicForm"] = 5] = "PublicForm";
})(NativeDataListDeletionKind || (NativeDataListDeletionKind = {}));
export const createNativeDataListFieldReplacement = (OldFieldId, NewInternalName, FormulaRulePaths = []) => ({ OldFieldId, NewInternalName, FormulaRulePaths });
export const createNativeDataListDeletionPlan = (ListId, Targets, Changes, ResultHash, values = {}) => ({ ListId, Targets, Changes, ResultHash, FieldReplacements: null, AdditionalChanges: [], ...values });
/** Original record equality, including null CLR reference members. */
export function nativeDataListDeletionTargetEquals(left, right) {
    return left === right || left !== null && right !== null && left.Kind === right.Kind && left.Id === right.Id;
}
