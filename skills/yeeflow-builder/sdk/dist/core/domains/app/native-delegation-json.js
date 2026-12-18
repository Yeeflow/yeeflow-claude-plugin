import { nativePlanRefJsonType } from '../../../contracts/native-task-runtime-state.js';
import { deserializeNativeJson, serializeNativeJson } from '../../native-json-serializer.js';
import { nativeDesignPlanJsonPolicy } from '../../native-design-plan-json.js';
import { nativeDesignObjectRefJsonType } from '../design-plan/native-models.js';
import { nativeDesignRequirementJsonType, nativeDesignPlanSaveResultJsonType, nativeAppPublicationJsonType } from '../design-plan/native-model-json.js';
/** All three original private positional records in AppAgentDelegationTool. */
export class NativeAppRecordedError {
    Code;
    Message;
    constructor(Code, Message) {
        this.Code = Code;
        this.Message = Message;
    }
}
export class NativeAppToolResultPayload {
    Error;
    constructor(Error) {
        this.Error = Error;
    }
}
export class NativeAppExecutionBlocker {
    RunId;
    AgentType;
    ErrorCode;
    Message;
    constructor(RunId, AgentType, ErrorCode, Message) {
        this.RunId = RunId;
        this.AgentType = AgentType;
        this.ErrorCode = ErrorCode;
        this.Message = Message;
    }
}
const prefix = 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Delegation.AppAgentDelegationTool+Continuation+';
const text = { kind: 'string' };
export const nativeAppRecordedErrorJsonType = { kind: 'object', name: prefix + 'RecordedError', constructorParameters: true,
    members: [{ name: 'Code', type: text }, { name: 'Message', type: text }] };
export const nativeAppToolResultPayloadJsonType = { kind: 'object', name: prefix + 'ToolResultPayload', constructorParameters: true,
    members: [{ name: 'Error', type: nativeAppRecordedErrorJsonType }] };
export const nativeAppExecutionBlockerJsonType = { kind: 'object', name: prefix + 'ExecutionBlocker', constructorParameters: true,
    members: [{ name: 'RunId', type: { kind: 'int64' } }, { name: 'AgentType', type: text }, { name: 'ErrorCode', type: text }, { name: 'Message', type: text }] };
/** Source ErrorJsonOptions is new(JsonSerializerDefaults.Web), with no Context/Storage overrides. */
export function readNativeAppToolResultPayload(value) {
    return deserializeNativeJson(value.getRawText(), nativeAppToolResultPayloadJsonType, 'web');
}
/** Source continuation Deserialize<PlanRef>() has default options, independently of the SDK wait's Storage write. */
export function readNativeAppDelegationPlanRef(value) {
    return deserializeNativeJson(value.getRawText(), nativePlanRefJsonType, 'default');
}
/** Entire original approvedApplication anonymous object; Contract and every saved/publication object retain sole owning metadata. */
export function nativeApprovedApplicationJsonType(models) {
    const list = (element) => ({ kind: 'array', element, clrArray: true });
    const resource = { kind: 'object', name: 'System.Object', members: [
            { name: 'Key', type: text }, { name: 'Title', type: text }, { name: 'Markdown', type: text }, { name: 'PlannerAgentType', type: text },
            { name: 'Contract', type: models.Contract }, { name: 'ExecutionDependsOn', type: { kind: 'array', element: text } },
            { name: 'RequirementRefs', type: { kind: 'array', element: text } }, { name: 'planRef', type: nativePlanRefJsonType },
            { name: 'savedObject', type: nativeDesignPlanSaveResultJsonType }, { name: 'deletedObject', type: nativeDesignObjectRefJsonType },
            { name: 'publications', type: { kind: 'array', element: nativeAppPublicationJsonType } },
        ] };
    return { kind: 'object', name: 'System.Object', members: [{ name: 'Language', type: text }, { name: 'Markdown', type: text },
            { name: 'requirements', type: list(nativeDesignRequirementJsonType) }, { name: 'resources', type: list(resource) }] };
}
export function writeNativeApprovedApplication(value, models) {
    return serializeNativeJson(value, nativeApprovedApplicationJsonType(models), nativeDesignPlanJsonPolicy);
}
