import { assertJson, canonicalJson, object, requireValue, text } from '../contracts/values.js';
import { validateWorkflowComponentCarrier } from './uat-workflow.js';
/** Representation only; the domain Hard Validator owns schedule/calendar/timezone rules. */
export function decodeScheduledWorkflowSettings(raw) {
    text(raw, 'Settings');
    const value = object(JSON.parse(raw), 'Settings');
    assertJson(value);
    return structuredClone(value);
}
/** Serialize validated Settings once; unchanged content preserves the original wire bytes. */
export function encodeScheduledWorkflowSettings(settings, original) {
    assertJson(settings);
    if (original !== undefined) {
        const prior = decodeScheduledWorkflowSettings(original);
        if (canonicalJson(prior) === canonicalJson(settings))
            return original;
    }
    return canonicalJson(settings);
}
/** Carrier validation is not domain-to-Brotli mapping, safe draft semantics or transport authority. */
export function validateScheduledComponentCarrier(value, schema) {
    validateWorkflowComponentCarrier(value, schema, 3);
    const detail = object(value, 'detail');
    requireValue(typeof detail.Settings === 'string', 'ScheduledSettingsWireStringRequired', 'Settings');
    // Carrier checks only JSON representation. Unedited historical schedule values are not reinterpreted on rename.
    const settings = object(JSON.parse(detail.Settings), 'Settings');
    assertJson(settings);
}
export function renameScheduledComponentCarrier(baseline, name, schema) {
    validateScheduledComponentCarrier(baseline, schema);
    text(name, 'Name');
    text(baseline.Name, 'Name');
    for (const key of ['ListID', 'ProcModelID', 'Key', 'DefResource', 'WorkflowType', 'Settings'])
        requireValue(Object.hasOwn(baseline, key), 'IncompleteScheduledCarrier', key);
    return { ...structuredClone(baseline), Name: name };
}
