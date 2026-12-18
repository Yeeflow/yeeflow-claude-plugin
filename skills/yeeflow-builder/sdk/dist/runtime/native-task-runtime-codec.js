import { NativeJsonElement } from '../contracts/native-json-element.js';
import { serializeNativeJson, deserializeNativeJson } from '../core/index.js';
import { nativePlanRefJsonType as planRef } from '../contracts/native-task-runtime-state.js';
import { nativeChildConfigurationError } from './native-child-errors.js';
import { ordinalIgnoreCaseKey } from '../contracts/ordinal.js';
const string = { kind: 'string' }, integer = { kind: 'int32' }, long = { kind: 'int64' }, boolean = { kind: 'boolean' }, element = { kind: 'json-element' };
const nullable = (type) => ({ ...type, nullable: true });
const array = (type) => ({ kind: 'array', element: type });
const dictionary = (value) => ({ kind: 'dictionary', value, comparer: 'ordinal' });
const member = (name, type, defaultValue, extra = {}) => ({ name, type, ...(defaultValue === undefined ? {} : { defaultValue }), ...extra });
const dto = (name, members, constructorParameters = false) => ({ kind: 'object', name, members, ...(constructorParameters ? { constructorParameters: true } : {}) });
// Actual GetConverter capture: STJ 10.0.1326.50504 / .NET 8.0.30, state-effective-enums.json.
// The State options' global BCL EnumConverter overrides all four type attributes, including PermissionApplyStatus's StrictString converter.
const enumeration = (name, values) => ({ kind: 'clr-enum', name: 'Akmii.AIBuilder.Engine.' + (name === 'PermissionApplyStatus' ? 'HostServices.' : 'Execution.State.') + name, enumName: name, underlying: 'int32', flags: false, fields: values.map((name, index) => ({ name, value: BigInt(index) })), converter: { allowStrings: true, allowNumbers: false, namingPolicy: 'camel-case' } });
const retry = dto('AIChildAgentRetryIdentity', [member('ParentAgentType', string), member('ChildAgentType', string), member('Title', string), member('TargetObjectKey', nullable(string))], true);
const child = dto('AIToolChildAgentContinuationItem', [member('RunId', long), member('ResumeData', nullable(element)), member('RetryIdentity', nullable(retry))], true);
const continuation = dto('AIToolContinuationState', [member('CallId', string, undefined, { required: true }), member('ToolName', string, undefined, { required: true }), member('ChildRunIds', array(long), []), member('ChildAgents', array(child), []), member('State', element), member('ExternalToolCallId', nullable(string)), member('ExternalResult', nullable(element)), member('RecoveryState', nullable(string))]);
const todoItem = dto('AITodoItem', [member('Key', string, undefined, { required: true }), member('Title', string, undefined, { required: true }), member('Description', nullable(string)), member('Status', enumeration('AITodoStatus', ['Pending', 'InProgress', 'Completed', 'Cancelled']), 0n), member('ResolutionReason', nullable(string)), member('ChildRunId', nullable(long)), member('ExpectedArtifactType', nullable(string)), member('TargetKey', nullable(string)), member('CreatedRevision', long), member('UpdatedRevision', long)]);
const todo = dto('AITodoState', [member('Revision', long), member('Items', array(todoItem), [])]);
const question = dto('AIAgentQuestionReference', [member('QuestionId', string), member('OwnerRootRunId', long), member('SourceRunId', long), member('MessageId', long), member('SourceCheckpointSequence', long)], true);
const answer = dto('AIAgentAnswerReceipt', [member('Question', question), member('MessageId', long), member('Input', string), member('UserId', long)], true);
const handoff = dto('AIPlannerInputHandoff', [member('SourceRunId', long), member('Question', element), member('AnswerId', nullable(string)), member('Answer', nullable(string)), member('Reference', nullable(question)), member('AnswerMessageId', nullable(long)), member('AnswerUserId', nullable(long)), member('SavedConnectionId', nullable(long))], true);
const plan = dto('AIPlanConfirmationState', [member('DesignRevisionId', nullable(string)), member('DesignTreeHash', nullable(string)), member('RootPlanRef', nullable(planRef)), member('CardMessageId', long, undefined, { required: true }), member('Title', string, undefined, { required: true }), member('Markdown', string, undefined, { required: true }), member('Language', string, 'en'), member('PlanHash', string, undefined, { required: true }), member('Revision', integer, undefined, { required: true }), member('Status', enumeration('AIPlanConfirmationStatus', ['AwaitingConfirmation', 'Approved', 'Superseded', 'Cancelled']), 0n), member('ExecutionStatus', enumeration('AIPlanExecutionStatus', ['NotStarted', 'Running', 'Completed', 'Failed', 'Cancelled']), 0n)]);
const decision = dto('AIUserInputDecision', [member('Id', string, undefined, { required: true }), member('Question', string, undefined, { required: true }), member('Options', array(string), []), member('AllowSkip', boolean)]);
const configuration = dto('ConnectionConfiguration', [member('Type', nullable(integer), undefined, { jsonName: 'Type' }), member('Name', nullable(string), undefined, { jsonName: 'Name' }), member('Description', nullable(string), undefined, { jsonName: 'Description' }), member('Config', nullable(element), undefined, { jsonName: 'Config' }), member('ReplaceCredentials', boolean, undefined, { jsonName: 'ReplaceCredentials', ignore: 'default' }), member('CredentialQuestions', nullable(dictionary(nullable(string))), undefined, { jsonName: 'CredentialQuestions', ignore: 'null' })]);
const direct = dto('DirectConnectionRequest', [member('Configuration', configuration), member('TargetId', nullable(long)), member('BaselineHash', nullable(string))], true);
// The original DateTimeOffset descriptor is retained; credential operations still require their actual host offset/producer port.
const operation = dto('AIConnectionCredentialOperation', [member('PlanRef', nullable(planRef)), member('ExpiresAt', { kind: 'date-time-offset' }), member('Paths', dictionary(string)), member('Direct', nullable(direct))], true);
const credential = dto('AIConnectionCredentialForm', [member('Name', string, undefined, { jsonName: 'name' }), member('AuthType', string, undefined, { jsonName: 'authType' }), member('Endpoint', nullable(string), undefined, { jsonName: 'endpoint' }), member('Fields', dictionary(string), undefined, { jsonName: 'fields' }), member('Operation', nullable(operation), undefined, { constructorParameter: false, ignore: 'null' })], true);
const input = dto('AIUserInputRequest', [member('Reason', string, undefined, { required: true }), member('Decisions', array(decision), undefined, { required: true }), member('CredentialForm', nullable(credential), undefined, { jsonName: 'credentialForm', ignore: 'null' })]);
const error = dto('ToolExecutionError', [member('Code', string, undefined, { jsonName: 'code' }), member('Message', string, undefined, { jsonName: 'message' }), member('Details', nullable(element), undefined, { jsonName: 'details' })], true);
const completion = dto('AIToolAgentCompletion', [member('Content', element), member('Summary', nullable(string)), member('Error', nullable(error), undefined, { ignore: 'null' })], true);
export const nativeTaskRuntimeStateType = dto('AITaskRuntimeState', [
    member('SchemaVersion', integer, 1), member('Todo', todo, { Revision: 0n, Items: [] }), member('ChildTodoBindings', array(dto('AIChildTodoBinding', [member('RunId', long), member('TodoKey', nullable(string))], true)), []),
    member('PendingToolContinuation', nullable(continuation)), member('DesignerReceiptHashes', dictionary(string), new Map()), member('ToolOwnedChildRunIds', array(long), []),
    member('UserInputRequest', nullable(input)), member('PlannerInputHandoff', nullable(handoff)), member('DeliveredPlannerAnswerId', nullable(string)), member('AgentAnswers', array(answer), []), member('PlanConfirmation', nullable(plan)), member('ToolAgentCompletion', nullable(completion)),
    member('ConfirmedPermissionOutcomes', nullable(array(dto('AIConfirmedPermissionOutcome', [member('PlanRef', planRef), member('Status', enumeration('PermissionApplyStatus', ['Applied', 'Rejected', 'Failed', 'Unknown']))], true))), undefined, { ignore: 'null' }),
    member('ChildAgentRetryDrafts', array(dto('AIChildAgentRetryDraft', [member('Identity', retry), member('Definition', element)], true)), []),
]);
const runtimePolicy = { propertyNamingPolicy: 'camel-case', propertyNameCaseInsensitive: true, numberHandling: 1, defaultIgnoreCondition: 'never', encoder: 'storage', maxDepth: 224, unmappedMemberHandling: 'skip' };
/** Detect actual unsupported converters at their original field, before substituting a string/narrow enum converter. */
function needsOriginalConverter(value, type) {
    if (value.valueKind === 'Null')
        return false;
    if (type.kind === 'object' && type.name === operation.name)
        return true;
    if (type.kind === 'array' && value.valueKind === 'Array')
        return [...value.enumerateArray()].some(item => needsOriginalConverter(item, type.element));
    if (type.kind === 'object' && value.valueKind === 'Object') {
        for (const property of value.enumerateObject()) {
            const selected = type.members.find(m => ordinalIgnoreCaseKey(m.jsonName ?? m.name) === ordinalIgnoreCaseKey(property.name));
            if (selected && needsOriginalConverter(property.value, selected.type))
                return true;
        }
    }
    return false;
}
export function deserializeNativeTaskRuntimeState(text, host) {
    const raw = new NativeJsonElement(text, { maxDepth: 224 });
    if (needsOriginalConverter(raw, nativeTaskRuntimeStateType))
        return (host ?? nativeChildConfigurationError('The original DateTimeOffset runtime-state serializer is required for this value.')).deserialize(text);
    return deserializeNativeJson(text, nativeTaskRuntimeStateType, runtimePolicy);
}
export function serializeNativeTaskRuntimeState(state, host) {
    if (state.UserInputRequest?.CredentialForm?.Operation != null || state.ToolAgentCompletion?.Error?.Details != null && !(state.ToolAgentCompletion.Error.Details instanceof NativeJsonElement))
        return (host ?? nativeChildConfigurationError('The original DateTimeOffset/object runtime-state serializer is required for this value.')).serialize(state);
    return serializeNativeJson(state, nativeTaskRuntimeStateType, runtimePolicy);
}
