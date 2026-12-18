import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeDesignerAgentTypes, NativeDesignerClientToolOptions, NativeDesignerClientResultValidator, nativeJsonElementDeepEquals, nativeListObject as n, anyNativeListSequence as any, filterNativeListSequence as where, mapNativeListSequence as select } from '../core/index.js';
import { NativeDomainDesignerProtocol } from './native-domain-designer-protocol.js';
/** All two Source protocol fields, including the trusted delegate's actual identity. */
export class NativeDesignerClientProtocol {
    RootAgentType;
    ValidateResult;
    constructor(RootAgentType, ValidateResult) {
        this.RootAgentType = RootAgentType;
        this.ValidateResult = ValidateResult;
    }
}
function validation(message) { throw new NativeChildRuntimeError('AIBuilderValidationException', message, 'AI_INVALID_REQUEST'); }
function notNull(value, parameter) {
    if (value === null)
        throw new NativeChildRuntimeError('ArgumentNullException', `Value cannot be null. (Parameter '${parameter}')`, null, parameter);
    return value;
}
function* concat(first, second) { yield* first; yield* second; }
/** Every original Registry member. Default construction is explicit so one actual platform composition owns its singleton lifecycle. */
export class NativeDesignerClientProtocolRegistry {
    Bindings;
    protocols;
    static CreateDefault(bindings) { return new NativeDesignerClientProtocolRegistry([], bindings); }
    constructor(additionalProtocols, Bindings) {
        this.Bindings = Bindings;
        notNull(additionalProtocols, 'additionalProtocols');
        const entries = new Map([
            ['WorkflowDesignerChatAgent', new NativeDesignerClientProtocol('WorkflowDesignerChatAgent', (_call, result) => this.ValidateWorkflowTargets(result))],
            ['ListFormDesignerChatAgent', new NativeDesignerClientProtocol('ListFormDesignerChatAgent', (call, result) => Bindings.Domain.ValidateResult('form', call, result))],
            ['PublicFormDesignerChatAgent', new NativeDesignerClientProtocol('PublicFormDesignerChatAgent', (call, result) => Bindings.Domain.ValidateResult('form', call, result))],
            ['DashboardDesignerChatAgent', new NativeDesignerClientProtocol('DashboardDesignerChatAgent', (call, result) => Bindings.Domain.ValidateResult('form', call, result))],
            ['DataReportDesignerChatAgent', new NativeDesignerClientProtocol('DataReportDesignerChatAgent', (call, result) => Bindings.Domain.ValidateResult('dataReport', call, result))],
        ]);
        for (const protocol of additionalProtocols) {
            const value = notNull(protocol, 'protocol');
            notNull(value.ValidateResult, 'protocol.ValidateResult');
            if (!NativeDesignerAgentTypes.Contains(value.RootAgentType))
                throw new NativeChildRuntimeError('ArgumentException', `Unknown Designer root '${value.RootAgentType ?? ''}'. (Parameter 'additionalProtocols')`, null, 'additionalProtocols');
            if (entries.has(value.RootAgentType))
                throw new NativeChildRuntimeError('ArgumentException', `Duplicate Designer protocol '${value.RootAgentType ?? ''}'. (Parameter 'additionalProtocols')`, null, 'additionalProtocols');
            entries.set(value.RootAgentType, value);
        }
        this.protocols = entries;
    }
    ValidateWorkflowTargets(result) {
        const data = result.tryGetProperty('data');
        const targets = data !== undefined ? select(where(data.getProperty('items').enumerateArray(), item => item.getProperty('ok').getBoolean()), item => item.getProperty('target'))
            : concat(result.getProperty('changed').enumerateArray(), result.getProperty('deleted').enumerateArray());
        if (any(targets, target => target.getProperty('kind').getString() === 'dataReport'))
            validation('INVALID_STRUCTURE: Data Report is not a Workflow target.');
        if (data?.valueKind === 'Object')
            for (const item of data.getProperty('items').enumerateArray()) {
                if (item.getProperty('ok').getBoolean() && item.getProperty('target').getProperty('kind').getString() === 'form'
                    && item.getProperty('detail').getString() === 'subtree') {
                    const form = item.getProperty('subtree').tryGetProperty('formdef');
                    if (form === undefined || form.valueKind !== 'Object' || form.tryGetProperty('children')?.valueKind !== 'Array')
                        validation('INVALID_STRUCTURE: Workflow Form subtree requires native formdef.children.');
                }
            }
    }
    ValidateReadTargets(call, result) {
        if (call.ToolName === 'searchDesignerObjects') {
            for (const item of result.getProperty('data').getProperty('items').enumerateArray()) {
                const target = item.getProperty('target'), targetKind = target.getProperty('kind').getString(), kinds = call.Arguments.tryGetProperty('kinds');
                if (kinds !== undefined && !any(kinds.enumerateArray(), kind => kind.getString() === target.getProperty('kind').getString()))
                    validation('INVALID_STRUCTURE: Search result does not match its filters.');
                if (targetKind === 'form' || targetKind === 'control') {
                    const forms = call.Arguments.tryGetProperty('formIDs');
                    if (forms !== undefined && !any(forms.enumerateArray(), id => {
                        const value = id.getString(), owner = target.tryGetProperty('formID');
                        return value === (owner !== undefined ? owner.getString() : target.tryGetProperty('id')?.getString() ?? null);
                    }))
                        validation('INVALID_STRUCTURE: Search result does not match its filters.');
                }
            }
            return;
        }
        if (call.ToolName !== 'readDesignerObjects')
            return;
        const targets = call.Arguments.getProperty('targets');
        let detail;
        if (targets.getArrayLength() === 0)
            detail = 'summary';
        else {
            const requested = call.Arguments.tryGetProperty('detail');
            detail = requested !== undefined ? requested.getString() : 'summary';
        }
        const data = result.getProperty('data'), items = data.getProperty('items');
        if (data.getProperty('isComplete').getBoolean() && targets.getArrayLength() > 0) {
            if (items.getArrayLength() !== targets.getArrayLength())
                validation('INVALID_STRUCTURE: A complete read must return every requested target in order.');
            let index = 0;
            if (any(items.enumerateArray(), item => !nativeJsonElementDeepEquals(item.getProperty('target'), this.Bindings.ElementAt(targets, index++))))
                validation('INVALID_STRUCTURE: A complete read must return every requested target in order.');
        }
        for (const item of items.enumerateArray()) {
            if (targets.getArrayLength() > 0 && !any(targets.enumerateArray(), target => nativeJsonElementDeepEquals(target, item.getProperty('target'))))
                validation('INVALID_STRUCTURE: Returned target was not requested.');
            if (item.getProperty('ok').getBoolean() && item.getProperty('detail').getString() !== detail)
                validation('INVALID_STRUCTURE: Returned detail differs from the requested projection.');
        }
    }
    Validate(rootAgentType, call, result) {
        notNull(call, 'call');
        if (rootAgentType === null)
            throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'key')", null, 'key');
        const protocol = this.protocols.get(rootAgentType);
        if (protocol === undefined)
            validation(`UNSUPPORTED_DESIGNER_PROTOCOL: No client protocol is registered for '${rootAgentType}'.`);
        if (call.ToolName !== 'searchDesignerObjects' && call.ToolName !== 'readDesignerObjects' && call.ToolName !== 'applyDesignerChanges')
            validation('INVALID_ARGUMENT: Unknown Designer client tool.');
        if (this.Bindings.GetUtf8ByteCount(result) > NativeDesignerClientToolOptions.GetResultLimit(call))
            validation("RESULT_TOO_LARGE: Client result exceeds this invocation's configured limit.");
        let ok;
        if (result.valueKind !== 'Object' || (ok = result.tryGetProperty('ok')) === undefined || (ok.valueKind !== 'True' && ok.valueKind !== 'False'))
            validation('INVALID_ARGUMENT: Client result must contain boolean ok.');
        this.Bindings.ResultValidator.Validate(call.ToolName, result);
        if (!n(ok).getBoolean())
            return;
        this.ValidateReadTargets(call, result);
        n(protocol.ValidateResult)(call, result);
    }
}
