import { resolveNativeJsonSerializerPolicy } from './native-json-serializer.js';
export const NATIVE_AI_JSON_DEFAULT_MAX_DEPTH = 224;
/** AIJsonSerializer.CreateOptions copies the declared options, replaces Encoder and defaults only MaxDepth=0. */
export function createNativeAIJsonOptions(source) {
    const original = source ?? { ...resolveNativeJsonSerializerPolicy('default'), maxDepth: 0 };
    return resolveNativeJsonSerializerPolicy({ ...original, encoder: 'storage',
        maxDepth: original.maxDepth === 0 ? NATIVE_AI_JSON_DEFAULT_MAX_DEPTH : original.maxDepth });
}
/** Same immutable default options shared by internal persistence callers. */
export const nativeAIJsonStorageOptions = createNativeAIJsonOptions();
