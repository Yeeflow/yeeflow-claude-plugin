import { deserializeNativeJson, serializeNativeJson } from '../../native-json-serializer.js';
const form = { kind: 'object', name: 'Akmii.AIBuilder.Engine.HostServices.WorkflowFormMetadata', constructorParameters: true, members: [
        { name: 'Id', type: { kind: 'string' } }, { name: 'Name', type: { kind: 'string' } }, { name: 'Type', type: { kind: 'int32' } },
    ] };
const metadata = { kind: 'object', name: 'Akmii.AIBuilder.Engine.HostServices.WorkflowMetadata', constructorParameters: true, members: [
        { name: 'AppId', type: { kind: 'int32' } }, { name: 'ListSetId', type: { kind: 'string' } },
        { name: 'Key', type: { kind: 'string' } }, { name: 'Name', type: { kind: 'string' } },
        { name: 'WorkflowType', type: { kind: 'int32' } }, { name: 'WorkflowTypeName', type: { kind: 'string' } },
        { name: 'ListId', type: { kind: 'string' } }, { name: 'Variables', type: { kind: 'json-element' } },
        { name: 'ProcessModelID', type: { kind: 'string' }, constructorParameter: false },
        { name: 'Published', type: { kind: 'boolean' }, constructorParameter: false },
        { name: 'Forms', type: { kind: 'array', element: form }, defaultValue: [], constructorParameter: false },
    ] };
export const nativeWorkflowSourceJsonTypes = { WorkflowMetadata: metadata, WorkflowFormMetadata: form };
export function deserializeNativeWorkflowSourceJson(text, type, options = 'context') {
    return deserializeNativeJson(text, nativeWorkflowSourceJsonTypes[type], options);
}
export function serializeNativeWorkflowSourceJson(value, type, options = 'context') {
    return serializeNativeJson(value, nativeWorkflowSourceJsonTypes[type], options);
}
export function readNativeWorkflowMetadata(text, options = 'context') {
    return deserializeNativeWorkflowSourceJson(text, 'WorkflowMetadata', options);
}
export function writeNativeWorkflowMetadata(value, options = 'context') {
    return serializeNativeWorkflowSourceJson(value, 'WorkflowMetadata', options);
}
