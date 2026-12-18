import { assertJson } from '../contracts/values.js';
const record = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
/** Decode actual persisted host calls once. Retain unselected CallIds so a newer unrelated call masks an older matching one. */
export function normalizeNotificationSenderCheckpoint(checkpoint) {
    assertJson(checkpoint);
    const calls = checkpoint.calls.map(call => {
        let selected;
        if (record(call.arguments)) {
            if (call.name === 'get_mail_settings')
                selected = call.arguments;
            else if (call.name === 'execute_tool' && call.arguments.toolName === 'get_mail_settings' && record(call.arguments.arguments))
                selected = call.arguments.arguments;
        }
        return { callId: call.callId, ...(selected === undefined ? {} : { query: structuredClone(selected) }) };
    });
    return { calls, results: structuredClone(checkpoint.results) };
}
export function normalizeNotificationSenderTask(task) {
    assertJson(task);
    const { checkpoint, ...identity } = task;
    return { ...structuredClone(identity), ...(checkpoint === undefined ? {} : { checkpoint: normalizeNotificationSenderCheckpoint(checkpoint) }) };
}
