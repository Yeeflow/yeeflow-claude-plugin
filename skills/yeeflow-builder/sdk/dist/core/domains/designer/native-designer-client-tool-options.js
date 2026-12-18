import { nativeDesignerClientToolBridgeMaxResultBytes, NativeDesignerClientToolStatus } from '../../../contracts/native-designer-client-tools.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeJsonDateTimeOffsetValue } from '../../../contracts/native-json-date-time-offset-value.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
/** Entire original Options record: defaults, limit validation, saved-call fallback and ceiling. */
export class NativeDesignerClientToolOptions {
    static DefaultMaxInputBytes = 512 * 1024;
    MaxInputBytes;
    MaxResultBytes;
    MaxActionBytes;
    EnvelopeAllowanceBytes;
    constructor(values = {}) {
        this.MaxInputBytes = values.MaxInputBytes === undefined ? NativeDesignerClientToolOptions.DefaultMaxInputBytes : values.MaxInputBytes;
        this.MaxResultBytes = values.MaxResultBytes === undefined ? 2 * 1024 * 1024 : values.MaxResultBytes;
        this.MaxActionBytes = values.MaxActionBytes === undefined ? 256 * 1024 : values.MaxActionBytes;
        this.EnvelopeAllowanceBytes = values.EnvelopeAllowanceBytes === undefined ? 16 * 1024 : values.EnvelopeAllowanceBytes;
    }
    Validate() {
        if (this.MaxInputBytes <= 0 || this.MaxResultBytes <= 0 || this.EnvelopeAllowanceBytes < 0
            || BigInt(this.MaxResultBytes) + BigInt(this.EnvelopeAllowanceBytes) > 2147483647n
            || this.MaxActionBytes <= this.EnvelopeAllowanceBytes)
            throw new NativeChildRuntimeError('ArgumentOutOfRangeException', "Designer byte limits must be positive and leave room for the envelope. (Parameter 'DesignerClientToolOptions')", null, 'DesignerClientToolOptions');
    }
    static GetResultLimit(call) {
        return Math.min(n(call).MaxResultBytes ?? nativeDesignerClientToolBridgeMaxResultBytes, nativeDesignerClientToolBridgeMaxResultBytes);
    }
    static GetEnvelopeAllowance(call) { return n(call).EnvelopeAllowanceBytes ?? 4096; }
}
const ns = 'Akmii.AIBuilder.Engine.Designer.';
const int = { kind: 'int32' }, long = { kind: 'int64' }, text = { kind: 'string' }, boolean = { kind: 'boolean' };
export const nativeDesignerClientToolStatusJsonType = {
    kind: 'clr-enum', name: ns + 'DesignerClientToolStatus', enumName: 'DesignerClientToolStatus', underlying: 'int32', flags: false,
    fields: Object.entries(NativeDesignerClientToolStatus).map(([name, value]) => ({ name, value })),
    converter: { allowStrings: false, allowNumbers: true, namingPolicy: 'none' },
};
/** All Source property names/defaults/required attributes. Date values reuse the sole typed value metadata. */
export const nativeDesignerClientToolCallJsonType = { kind: 'object', name: ns + 'DesignerClientToolCall', members: [
        { name: 'IsInternal', type: boolean }, { name: 'MaxResultBytes', type: { kind: 'int32', nullable: true } },
        { name: 'EnvelopeAllowanceBytes', type: { kind: 'int32', nullable: true } },
        ...['TenantId', 'PlanId', 'ChatId', 'RootRunId', 'RunId'].map(name => ({ name, type: long })),
        { name: 'RootMessageId', type: { kind: 'int64', nullable: true } }, { name: 'MessageId', type: { kind: 'int64', nullable: true } },
        { name: 'EventId', type: text }, { name: 'UserId', type: long }, { name: 'CardId', type: long },
        { name: 'ToolCallId', type: text, required: true }, { name: 'ToolName', type: text, required: true },
        { name: 'Arguments', type: { kind: 'json-element' }, defaultValue: new NativeJsonElement() },
        { name: 'CreatedAt', type: { kind: 'date-time-offset' }, defaultValue: new NativeJsonDateTimeOffsetValue(0n) },
        { name: 'ExpiresAt', type: { kind: 'date-time-offset' }, defaultValue: new NativeJsonDateTimeOffsetValue(0n) },
        { name: 'Status', type: nativeDesignerClientToolStatusJsonType, defaultValue: NativeDesignerClientToolStatus.Pending },
        { name: 'Result', type: { kind: 'json-element', nullable: true } }, { name: 'ResultHash', type: text },
        { name: 'AuditSequence', type: { kind: 'int64', nullable: true } }, { name: 'ReceiptLeaseOwner', type: text },
        { name: 'ReceiptLeaseExpiresAt', type: { kind: 'date-time-offset', nullable: true } }, { name: 'Version', type: long },
    ] };
export const nativeDesignerClientToolOptionsJsonType = { kind: 'object', name: ns + 'DesignerClientToolOptions', members: [
        { name: 'MaxInputBytes', type: int, defaultValue: NativeDesignerClientToolOptions.DefaultMaxInputBytes },
        { name: 'MaxResultBytes', type: int, defaultValue: 2 * 1024 * 1024 }, { name: 'MaxActionBytes', type: int, defaultValue: 256 * 1024 },
        { name: 'EnvelopeAllowanceBytes', type: int, defaultValue: 16 * 1024 },
    ] };
export const nativeDesignerClientToolReceiptJsonType = { kind: 'object', name: ns + 'DesignerClientToolReceipt', constructorParameters: true,
    members: [{ name: 'CardId', type: long }, { name: 'RunId', type: long }, { name: 'Accepted', type: boolean }, { name: 'AlreadySubmitted', type: boolean }] };
