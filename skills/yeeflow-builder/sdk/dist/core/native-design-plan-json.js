import { contentDigest } from '../contracts/content-digest.js';
import { resolveNativeJsonSerializerPolicy, serializeNativeJson } from './native-json-serializer.js';
/** Original DesignPlanJson.Options: Web defaults plus Disallow, copied through AIJsonSerializer.CreateOptions. */
export const nativeDesignPlanJsonPolicy = resolveNativeJsonSerializerPolicy({
    ...resolveNativeJsonSerializerPolicy('web'), unmappedMemberHandling: 'disallow', encoder: 'storage', maxDepth: 224,
});
/** Original DesignPlanValidator.HashOptions copies every plan option and changes only JavaScriptEncoder.Default. */
export const nativeDesignPlanHashPolicy = resolveNativeJsonSerializerPolicy({
    ...nativeDesignPlanJsonPolicy, encoder: 'basic-latin',
});
/** Complete original Hash<T>: typed serialization, exact UTF-8 SHA-256 bytes, lowercase hexadecimal. */
export function hashNativeDesignPlanValue(value, type) {
    return contentDigest(serializeNativeJson(value, type, nativeDesignPlanHashPolicy));
}
