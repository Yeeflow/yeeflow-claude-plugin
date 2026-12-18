import { nativePlanRefEquals, nativePlanRefJsonType } from '../../../contracts/native-task-runtime-state.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { contentDigest } from '../../../contracts/content-digest.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { nativeApplicationScopeEquals, nativeApplicationScopeJsonType } from '../../native-shared-resource.js';
import { hashNativeDesignPlanValue, nativeDesignPlanHashPolicy } from '../../native-design-plan-json.js';
import { NativeJsonDomArray, NativeJsonDomNode, NativeJsonDomObject } from '../../native-json-dom.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
const ns = 'Akmii.AIBuilder.Engine.Execution.';
const text = { kind: 'string' }, long = { kind: 'int64' }, element = { kind: 'json-element' };
const blank = (value) => value === null || isBuilderWhitespace(value);
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
/** Complete original positional identity; Key excludes AcceptedMessageId when an approved plan exists. */
export class NativeAppSettingsSaveIdentity {
    TenantId;
    ChatId;
    AcceptedMessageId;
    UserId;
    Application;
    Section;
    ApprovedPlan;
    constructor(TenantId, ChatId, AcceptedMessageId, UserId, Application, Section, ApprovedPlan = null) {
        this.TenantId = TenantId;
        this.ChatId = ChatId;
        this.AcceptedMessageId = AcceptedMessageId;
        this.UserId = UserId;
        this.Application = Application;
        this.Section = Section;
        this.ApprovedPlan = ApprovedPlan;
    }
    get Key() {
        return hashNativeDesignPlanValue({ TenantId: this.TenantId, ChatId: this.ChatId, UserId: this.UserId,
            Application: this.Application, Section: this.Section,
            Request: this.ApprovedPlan === null ? this.AcceptedMessageId.toString(10) : null, ApprovedPlan: this.ApprovedPlan }, identityKeyJsonType);
    }
    Validate() {
        if (this.TenantId <= 0n || this.ChatId <= 0n || this.AcceptedMessageId <= 0n || this.UserId <= 0n
            || n(this.Application).AppId < 0 || blank(this.Application.ListSetId)
            || !supportedSection(this.Section))
            invalid('Settings saves require an accepted request, a trusted application and a supported section.');
    }
}
function supportedSection(section) {
    return section === 'app-info' || section === 'layout' || section === 'styles' || section === 'permissions'
        || section === 'user-groups' || section === 'metadata' || section === 'tags';
}
/** Original sealed record equality, with the sole PlanRef's RevisionId/NodeId equality override. */
export function nativeAppSettingsSaveIdentityEquals(left, right) {
    return left === right || left !== null && right !== null && left.TenantId === right.TenantId && left.ChatId === right.ChatId
        && left.AcceptedMessageId === right.AcceptedMessageId && left.UserId === right.UserId
        && nativeApplicationScopeEquals(left.Application, right.Application) && left.Section === right.Section
        && nativePlanRefEquals(left.ApprovedPlan, right.ApprovedPlan);
}
export const NativeAppSettingsSavePhase = { Prepared: 100n, Saving: 101n, Unknown: 102n, Saved: 103n, Abandoned: 104n };
export const nativeAppSettingsSavePhaseJsonType = {
    kind: 'clr-enum', name: ns + 'AppSettingsSavePhase', enumName: 'AppSettingsSavePhase', underlying: 'int32', flags: false,
    fields: Object.entries(NativeAppSettingsSavePhase).map(([name, value]) => ({ name, value })),
    converter: { allowStrings: false, allowNumbers: true, namingPolicy: 'none' },
};
function definedPhase(phase) {
    return phase === NativeAppSettingsSavePhase.Prepared || phase === NativeAppSettingsSavePhase.Saving || phase === NativeAppSettingsSavePhase.Unknown
        || phase === NativeAppSettingsSavePhase.Saved || phase === NativeAppSettingsSavePhase.Abandoned;
}
/** The complete fixed-batch record and all original persisted-state checks. No validator callback is delegated. */
export class NativeAppSettingsSaveOperation {
    #hashContext;
    OperationId;
    Identity;
    OriginPlanId;
    OriginRunId;
    Input;
    PreparedDefinition;
    Bindings;
    InputHash;
    RequestHash;
    Phase;
    Version;
    Owner;
    Result;
    Verification;
    constructor(hashContext, values) {
        this.#hashContext = hashContext;
        this.OperationId = values.OperationId;
        this.Identity = values.Identity;
        this.OriginPlanId = values.OriginPlanId;
        this.OriginRunId = values.OriginRunId;
        this.Input = values.Input;
        this.PreparedDefinition = values.PreparedDefinition;
        this.Bindings = values.Bindings;
        this.InputHash = values.InputHash;
        this.RequestHash = values.RequestHash;
        this.Phase = values.Phase === undefined ? NativeAppSettingsSavePhase.Prepared : values.Phase;
        this.Version = values.Version === undefined ? 1n : values.Version;
        this.Owner = values.Owner === undefined ? null : values.Owner;
        this.Result = values.Result === undefined ? null : values.Result;
        this.Verification = values.Verification === undefined ? null : values.Verification;
    }
    ValidatePrepared() {
        this.ValidateStored();
        if (this.Version !== 1n || this.Phase !== NativeAppSettingsSavePhase.Prepared)
            invalid('A new settings operation must be prepared at version one.');
    }
    ValidateStored() {
        n(this.Identity).Validate();
        if (this.OperationId <= 0n || this.OriginPlanId <= 0n || this.OriginRunId <= 0n || this.Version <= 0n || !definedPhase(this.Phase)
            || this.Input.valueKind !== 'Object'
            || !definitionKind(this.PreparedDefinition.valueKind)
            || this.Bindings.valueKind !== 'Array'
            || this.InputHash !== NativeAppSettingsSaveOperation.HashInput(this.Input, this.#hashContext)
            || this.RequestHash !== hashNativeDesignPlanValue(this.PreparedDefinition, element))
            invalid('The prepared settings operation is invalid.');
        if (this.Phase === NativeAppSettingsSavePhase.Prepared || this.Phase === NativeAppSettingsSavePhase.Abandoned
            ? this.Owner !== null : blank(this.Owner))
            invalid('The settings operation ownership is invalid.');
        if (!this.HasValidReceipt)
            invalid('The settings operation receipt is invalid.');
    }
    CanReplace(previous) {
        if (this.OperationId !== n(previous).OperationId || !nativeAppSettingsSaveIdentityEquals(this.Identity, previous.Identity)
            || this.OriginPlanId !== previous.OriginPlanId || this.OriginRunId !== previous.OriginRunId
            || this.Version !== BigInt.asIntN(64, previous.Version + 1n) || this.InputHash !== previous.InputHash || this.RequestHash !== previous.RequestHash
            || this.InputHash !== NativeAppSettingsSaveOperation.HashInput(this.Input, this.#hashContext)
            || this.RequestHash !== hashNativeDesignPlanValue(this.PreparedDefinition, element)
            || hashNativeDesignPlanValue(this.Bindings, element) !== hashNativeDesignPlanValue(previous.Bindings, element))
            return false;
        let transition = false;
        if (previous.Phase === NativeAppSettingsSavePhase.Prepared && this.Phase === NativeAppSettingsSavePhase.Saving)
            transition = !blank(this.Owner);
        else if (previous.Phase === NativeAppSettingsSavePhase.Prepared && this.Phase === NativeAppSettingsSavePhase.Abandoned)
            transition = this.Owner === null;
        else if (previous.Phase === NativeAppSettingsSavePhase.Saving && this.Phase === NativeAppSettingsSavePhase.Unknown)
            transition = this.Owner === previous.Owner;
        else if ((previous.Phase === NativeAppSettingsSavePhase.Saving || previous.Phase === NativeAppSettingsSavePhase.Unknown)
            && this.Phase === NativeAppSettingsSavePhase.Saved)
            transition = this.Owner === previous.Owner;
        return transition && this.HasValidReceipt;
    }
    get HasValidReceipt() {
        switch (this.Phase) {
            case NativeAppSettingsSavePhase.Saved: return this.Result !== null && this.Result.valueKind === 'Object'
                && (this.Verification === 'HostAcknowledged' || this.Verification === 'ReadVerified');
            case NativeAppSettingsSavePhase.Abandoned: return this.Result === null && this.Verification === 'NotWritten';
            default: return this.Result === null && this.Verification === null;
        }
    }
    static HashInput(input, hashContext) {
        function canonical(node) {
            if (node instanceof NativeJsonDomObject) {
                // OrderBy buffers before projecting; Canonical runs once per sorted property during construction.
                return new NativeJsonDomObject((function* () {
                    const ordered = [...node].sort(([left], [right]) => left < right ? -1 : left > right ? 1 : 0);
                    for (const [key, value] of ordered)
                        yield [key, canonical(value)];
                })(), undefined, hashContext);
            }
            if (node instanceof NativeJsonDomArray)
                return new NativeJsonDomArray(Array.from(node, canonical), undefined, hashContext);
            return node?.deepClone() ?? null;
        }
        const node = canonical(NativeJsonDomNode.parse(input.getRawText(), undefined, {}, hashContext));
        // JsonNodeConverter.Write calls the sole Node.WriteTo with the root writer's HashOptions.
        return contentDigest(node === null ? 'null' : node.toJsonString(nativeDesignPlanHashPolicy));
    }
}
function definitionKind(kind) { return kind === 'Object' || kind === 'Array'; }
/** Pending ownership survives writer crashes; the original eight-member application reservation. */
export class NativeAppSettingsApplicationWrite {
    Id;
    TenantId;
    Application;
    Version;
    Pending;
    Writer;
    WriterRunId;
    WriterTaskLease;
    constructor(Id, TenantId, Application, Version = 1n, Pending = null, Writer = null, WriterRunId = null, WriterTaskLease = null) {
        this.Id = Id;
        this.TenantId = TenantId;
        this.Application = Application;
        this.Version = Version;
        this.Pending = Pending;
        this.Writer = Writer;
        this.WriterRunId = WriterRunId;
        this.WriterTaskLease = WriterTaskLease;
    }
    get Key() { return hashNativeDesignPlanValue({ TenantId: this.TenantId, Application: this.Application }, applicationKeyJsonType); }
    Validate() {
        if (this.Id <= 0n || this.TenantId <= 0n || n(this.Application).AppId < 0 || blank(this.Application.ListSetId)
            || this.Version < 1n || (this.Writer === null ? this.WriterRunId !== null || this.WriterTaskLease !== null
            : blank(this.Writer) || this.WriterRunId === null || this.WriterRunId <= 0n || this.Pending === null)
            || this.Pending !== null && (this.Pending.TenantId !== this.TenantId || !nativeApplicationScopeEquals(this.Pending.Application, this.Application)))
            invalid('The application settings write ownership is invalid.');
        this.Pending?.Validate();
    }
    CanReplace(previous) {
        return this.Id === n(previous).Id && this.TenantId === previous.TenantId && nativeApplicationScopeEquals(this.Application, previous.Application)
            && this.Version === BigInt.asIntN(64, previous.Version + 1n);
    }
}
/** Sole two-element positional record from AppSettingsSaveLifecycle.cs:6. Lifecycle business is a separate pending package. */
export class NativeAppSettingsPreparedBatch {
    Definition;
    Bindings;
    constructor(Definition, Bindings) {
        this.Definition = Definition;
        this.Bindings = Bindings;
    }
}
const identityKeyJsonType = { kind: 'object', name: ns + 'AppSettingsSaveIdentity.Key.Projection', members: [
        { name: 'TenantId', type: long }, { name: 'ChatId', type: long }, { name: 'UserId', type: long }, { name: 'Application', type: nativeApplicationScopeJsonType },
        { name: 'Section', type: text }, { name: 'Request', type: text }, { name: 'ApprovedPlan', type: nativePlanRefJsonType },
    ] };
const applicationKeyJsonType = { kind: 'object', name: ns + 'AppSettingsApplicationWrite.Key.Projection', members: [
        { name: 'TenantId', type: long }, { name: 'Application', type: nativeApplicationScopeJsonType },
    ] };
export const nativeAppSettingsSaveIdentityJsonType = { kind: 'object', name: ns + 'AppSettingsSaveIdentity', constructorParameters: true, members: [
        ...['TenantId', 'ChatId', 'AcceptedMessageId', 'UserId'].map(name => ({ name, type: long })),
        { name: 'Application', type: nativeApplicationScopeJsonType }, { name: 'Section', type: text }, { name: 'ApprovedPlan', type: nativePlanRefJsonType, defaultValue: null },
        { name: 'Key', type: text, readOnly: true, ignore: 'always' },
    ] };
export const nativeAppSettingsSaveOperationJsonType = { kind: 'object', name: ns + 'AppSettingsSaveOperation', members: [
        { name: 'OperationId', type: long, required: true }, { name: 'Identity', type: nativeAppSettingsSaveIdentityJsonType, required: true },
        { name: 'OriginPlanId', type: long, required: true }, { name: 'OriginRunId', type: long, required: true },
        { name: 'Input', type: element, required: true }, { name: 'PreparedDefinition', type: element, required: true }, { name: 'Bindings', type: element, required: true },
        { name: 'InputHash', type: text, required: true }, { name: 'RequestHash', type: text, required: true },
        { name: 'Phase', type: nativeAppSettingsSavePhaseJsonType, defaultValue: NativeAppSettingsSavePhase.Prepared }, { name: 'Version', type: long, defaultValue: 1n },
        { name: 'Owner', type: text, defaultValue: null }, { name: 'Result', type: { kind: 'json-element', nullable: true }, defaultValue: null },
        { name: 'Verification', type: text, defaultValue: null },
    ] };
export const nativeAppSettingsApplicationWriteJsonType = { kind: 'object', name: ns + 'AppSettingsApplicationWrite', constructorParameters: true, members: [
        { name: 'Id', type: long }, { name: 'TenantId', type: long }, { name: 'Application', type: nativeApplicationScopeJsonType }, { name: 'Version', type: long, defaultValue: 1n },
        { name: 'Pending', type: nativeAppSettingsSaveIdentityJsonType, defaultValue: null }, { name: 'Writer', type: text, defaultValue: null },
        { name: 'WriterRunId', type: { kind: 'int64', nullable: true }, defaultValue: null }, { name: 'WriterTaskLease', type: text, defaultValue: null },
        { name: 'Key', type: text, readOnly: true, ignore: 'always' },
    ] };
export const nativeAppSettingsPreparedBatchJsonType = { kind: 'object', name: ns + 'AppSettingsPreparedBatch', constructorParameters: true,
    members: [{ name: 'Definition', type: element }, { name: 'Bindings', type: element }] };
