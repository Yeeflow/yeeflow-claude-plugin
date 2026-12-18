import { product } from '../contracts/product-profile.js';
import { toolPrefix } from '../contracts/tool-names.js';
import { object, requireValue } from '../contracts/values.js';
import { NativeFileHostAdapter } from './native-file-host.js';
/** Presentation of a validated handoff, never a credential or transport bridge. */
export class ClaudeCodeHostAdapter extends NativeFileHostAdapter {
    constructor(evidence) { super('claude', evidence); }
    projectHandoff(result, command, pluginIdentity = product.plugins.claude, host = pluginIdentity === product.plugins.workbuddy ? 'workbuddy' : 'claude') {
        requireValue(product.plugins[host] === pluginIdentity, 'ReleaseConnectionMismatch', 'pluginIdentity');
        const call = (value) => {
            const original = object(value, 'call');
            const prefix = toolPrefix;
            const registeredName = original.registeredToolName;
            requireValue(registeredName === undefined || (typeof registeredName === 'string' && registeredName.startsWith(prefix)), 'UnregisteredTool', 'call.registeredToolName');
            const registeredLogical = typeof registeredName === 'string' ? registeredName.slice(prefix.length) : undefined;
            const logicalName = original.toolName ?? registeredLogical;
            requireValue(typeof logicalName === 'string' && /^[a-z][a-z0-9_]+$/.test(logicalName), 'UnregisteredTool', 'call.toolName');
            requireValue(registeredLogical === undefined || logicalName === registeredLogical, 'UnregisteredTool', 'call.toolName');
            return { toolName: logicalName, arguments: original.arguments,
                toolResolution: { connector: product.connector, pluginIdentity, logicalName, required: 'LoadedToolInventory' } };
        };
        const continuation = command === 'list continuation' && result.continuation
            ? object(result.continuation, 'continuation') : undefined;
        const next = command === 'plan next' && result.next ? object(result.next, 'next') : undefined;
        const namedCalls = continuation?.calls ?? next?.calls ?? (['fields reconcile', 'list reconcile-create', 'list reconcile-fields', 'list reconcile-default', 'list verify-create'].includes(command ?? '') ? result.calls : undefined);
        const namedInvocations = namedCalls ? Object.fromEntries(Object.entries(object(namedCalls, 'calls')).map(([key, value]) => [key, Array.isArray(value) ? value.map(call) : call(value)])) : undefined;
        // A lifecycle call is itself hashed by the Store. Preserve every original
        // call/action for receipt acceptance; host invocation is a separate view.
        // Agent Run stores a request record in call. Only the CLI's claim projection is a wire invocation.
        const agentClaim = command === 'agent runtime-claim' ? object(result.nativeInvocation, 'nativeInvocation') : undefined;
        const wireCall = agentClaim ?? (command === 'agent runtime-prepare' ? undefined : result.call);
        return { ...result, ...(wireCall ? { nativeInvocation: { ...agentClaim, ...call(wireCall) } }
                : result.registeredToolName ? { nativeInvocation: call(result) } : {}),
            ...(Array.isArray(result.calls) ? { nativeInvocations: result.calls.map(call) } : {}),
            ...(namedInvocations ? { nativeInvocations: namedInvocations } : {}),
            ...((result.execution === 'native-host-handoff' || result.execution === 'codex-native-host-handoff') ? { execution: host === 'claude' ? 'claude-code-native-host-handoff' : 'workbuddy-native-host-handoff' } : {}) };
    }
}
