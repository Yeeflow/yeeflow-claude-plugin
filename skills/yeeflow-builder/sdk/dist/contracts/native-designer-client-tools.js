import { NativeJsonElement } from './native-json-element.js';
import { NativeJsonDateTimeOffsetValue } from './native-json-date-time-offset-value.js';
/** Original enum, including every durable status. */
export const NativeDesignerClientToolStatus = Object.freeze({
    Pending: 1n, ResultAccepted: 2n, OutputCommitted: 3n, Enqueued: 4n, Cancelled: 5n, Expired: 6n,
});
/** Only the direct Source DesignerClientToolBridge.cs:17 constant; the remaining Bridge business is not claimed migrated. */
export const nativeDesignerClientToolBridgeMaxResultBytes = 512 * 1024;
export class NativeDesignerClientToolCall {
    IsInternal;
    MaxResultBytes;
    EnvelopeAllowanceBytes;
    TenantId;
    PlanId;
    ChatId;
    RootRunId;
    RunId;
    RootMessageId;
    MessageId;
    EventId;
    UserId;
    CardId;
    ToolCallId;
    ToolName;
    Arguments;
    CreatedAt;
    ExpiresAt;
    Status;
    Result;
    ResultHash;
    AuditSequence;
    ReceiptLeaseOwner;
    ReceiptLeaseExpiresAt;
    Version;
    constructor(values) {
        this.IsInternal = values.IsInternal === undefined ? false : values.IsInternal;
        this.MaxResultBytes = values.MaxResultBytes === undefined ? null : values.MaxResultBytes;
        this.EnvelopeAllowanceBytes = values.EnvelopeAllowanceBytes === undefined ? null : values.EnvelopeAllowanceBytes;
        this.TenantId = values.TenantId === undefined ? 0n : values.TenantId;
        this.PlanId = values.PlanId === undefined ? 0n : values.PlanId;
        this.ChatId = values.ChatId === undefined ? 0n : values.ChatId;
        this.RootRunId = values.RootRunId === undefined ? 0n : values.RootRunId;
        this.RunId = values.RunId === undefined ? 0n : values.RunId;
        this.RootMessageId = values.RootMessageId === undefined ? null : values.RootMessageId;
        this.MessageId = values.MessageId === undefined ? null : values.MessageId;
        this.EventId = values.EventId === undefined ? null : values.EventId;
        this.UserId = values.UserId === undefined ? 0n : values.UserId;
        this.CardId = values.CardId === undefined ? 0n : values.CardId;
        this.ToolCallId = values.ToolCallId;
        this.ToolName = values.ToolName;
        this.Arguments = values.Arguments === undefined ? new NativeJsonElement() : values.Arguments;
        this.CreatedAt = values.CreatedAt === undefined ? new NativeJsonDateTimeOffsetValue(0n) : values.CreatedAt;
        this.ExpiresAt = values.ExpiresAt === undefined ? new NativeJsonDateTimeOffsetValue(0n) : values.ExpiresAt;
        this.Status = values.Status === undefined ? NativeDesignerClientToolStatus.Pending : values.Status;
        this.Result = values.Result === undefined ? null : values.Result;
        this.ResultHash = values.ResultHash === undefined ? null : values.ResultHash;
        this.AuditSequence = values.AuditSequence === undefined ? null : values.AuditSequence;
        this.ReceiptLeaseOwner = values.ReceiptLeaseOwner === undefined ? null : values.ReceiptLeaseOwner;
        this.ReceiptLeaseExpiresAt = values.ReceiptLeaseExpiresAt === undefined ? null : values.ReceiptLeaseExpiresAt;
        this.Version = values.Version === undefined ? 0n : values.Version;
    }
}
/** All four positional receipt fields; identity/value references are retained. */
export class NativeDesignerClientToolReceipt {
    CardId;
    RunId;
    Accepted;
    AlreadySubmitted;
    constructor(CardId, RunId, Accepted, AlreadySubmitted) {
        this.CardId = CardId;
        this.RunId = RunId;
        this.Accepted = Accepted;
        this.AlreadySubmitted = AlreadySubmitted;
    }
}
