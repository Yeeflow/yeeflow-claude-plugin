import { deserializeNativeJson } from '../../native-json-serializer.js';
export const nativeFormReportLayoutContinuationStateJsonType = { kind: 'object',
    name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.FormReport.FormReportLayoutDelegationTool+ContinuationState', constructorParameters: true, members: [
        { name: 'TargetLayoutId', type: { kind: 'string' } }, { name: 'ApprovedTitle', type: { kind: 'string' } },
        { name: 'ApprovedType', type: { kind: 'int32', nullable: true } }, { name: 'RequiredImageFieldName', type: { kind: 'string' } },
    ] };
export function readCompleteNativeFormReportLayoutContinuation(json) {
    return deserializeNativeJson(json, nativeFormReportLayoutContinuationStateJsonType, 'context');
}
export const nativeFormReportLayoutIntentJsonType = { kind: 'object', name: 'FormReportLayoutDelegationTool.Handler.Intent', members: [
        { name: 'operation', type: { kind: 'string' } }, { name: 'requirement', type: { kind: 'string' } }, { name: 'type', type: { kind: 'int32', nullable: true } },
        { name: 'title', type: { kind: 'string' } }, { name: 'layoutId', type: { kind: 'string' } }, { name: 'isDefault', type: { kind: 'boolean', nullable: true } },
        { name: 'isItemPerm', type: { kind: 'boolean', nullable: true } },
        { name: 'reportFields', type: { kind: 'array', collection: 'System.Collections.Generic.IEnumerable`1', element: { kind: 'object', name: 'FormReportLayoutDelegationTool.Handler.Field', members: [
                        { name: 'sourceKey', type: { kind: 'string' } }, { name: 'fieldName', type: { kind: 'string' } }, { name: 'fieldType', type: { kind: 'string' } },
                    ] } } }, { name: 'requiredImageFieldName', type: { kind: 'string' } },
    ] };
