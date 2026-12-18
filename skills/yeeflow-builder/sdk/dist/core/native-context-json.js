import { deserializeNativeJson, serializeNativeJson } from './native-json-serializer.js';
/** Complete original AIContextFrame/AIContextScopeChain metadata, shared by every containing DTO. */
export const nativeContextFrameJsonType = {
    kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.AIContextFrame', members: [
        { name: 'Kind', type: { kind: 'string' }, required: true },
        { name: 'ObjectKey', type: { kind: 'string' } },
        { name: 'Data', type: { kind: 'json-element', nullable: true } },
    ],
};
export const nativeContextFramesJsonType = { kind: 'array', element: nativeContextFrameJsonType };
export const nativeContextScopeChainJsonType = {
    kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.AIContextScopeChain', members: [
        { name: 'Frames', type: nativeContextFramesJsonType, defaultValue: [] },
    ],
};
export function readNativeContextFrame(text) {
    return deserializeNativeJson(text, nativeContextFrameJsonType, 'context');
}
export function writeNativeContextFrame(value) {
    return serializeNativeJson(value, nativeContextFrameJsonType, 'context');
}
export function readNativeContextScopeChain(text) {
    return deserializeNativeJson(text, nativeContextScopeChainJsonType, 'context');
}
export function writeNativeContextScopeChain(value) {
    return serializeNativeJson(value, nativeContextScopeChainJsonType, 'context');
}
