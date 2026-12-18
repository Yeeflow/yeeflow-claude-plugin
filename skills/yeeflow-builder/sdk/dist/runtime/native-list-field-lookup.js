import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { applyFieldLookupBinding, collectFieldLookupBindings, NativeDataListFieldRulesValidationError } from '../core/index.js';
export const nativeFieldLookupError = (type) => (path, message) => {
    throw new NativeDataListFieldRulesValidationError(type, path, message, [], null);
};
export async function resolveNativeFieldLookupRules(type, rules, requested, lists, signal) {
    const fail = nativeFieldLookupError(type);
    const sources = new Map();
    for (const binding of collectFieldLookupBindings(type, rules, requested, fail)) {
        if (!sources.has(binding.listId)) {
            let metadata = null;
            try {
                metadata = await lists?.GetDataListMetadataAsync(binding.listId, signal) ?? null;
            }
            catch (error) {
                if (!(error instanceof NativeChildRuntimeError && error.exceptionType === 'NotSupportedException'))
                    throw error;
            }
            sources.set(binding.listId, metadata);
        }
        applyFieldLookupBinding(binding, sources.get(binding.listId), fail);
    }
}
