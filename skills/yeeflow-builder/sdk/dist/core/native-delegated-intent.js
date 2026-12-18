import { NativeJsonElement } from '../contracts/native-json-element.js';
import { serializeNativeJson } from './native-json-serializer.js';
/** Identical original Workflow/List TryFindIntent: recurse objects before scanning their direct arrays. */
export function findNativeDelegatedPlanIntent(value, taskKey) {
    if (value.valueKind === 'Object') {
        for (const property of value.enumerateObject()) {
            if (property.value.valueKind === 'Object') {
                const nested = findNativeDelegatedPlanIntent(property.value, taskKey);
                if (nested !== undefined)
                    return nested;
            }
            if (property.value.valueKind !== 'Array')
                continue;
            for (const item of property.value.enumerateArray()) {
                if (item.valueKind !== 'Object')
                    continue;
                const key = item.tryGetProperty('key');
                if (key !== undefined && key.getString() === taskKey)
                    return item.clone();
            }
        }
    }
    return undefined;
}
const fallbackType = {
    kind: 'object', name: 'System.Object', members: [
        { name: 'Title', type: { kind: 'string' } }, { name: 'Instructions', type: { kind: 'string' } },
    ],
};
export function nativeDelegatedTaskInstructions(creation) {
    return new NativeJsonElement(serializeNativeJson({ Title: creation.Task.Title, Instructions: creation.Task.TaskInput }, fallbackType, 'default'));
}
