import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeJsonDomNode as JsonNode } from '../../native-json-dom.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { permissionTrim } from '../permissions/text.js';
import { nativeListObject as n, mapNativeListSequence as select, filterNativeListSequence as where, singleNativeListSequence as single } from '../list/native-definition-projection.js';
function argument(message) { throw new NativeChildRuntimeError('ArgumentException', message); }
export function nativeDataReportDraftStateError(message) { throw new NativeChildRuntimeError('AIExecutionStateException', message, 'AI_EXECUTION_INVALID_STATE'); }
/** Entire pure Source DraftSupport members; context and awaited IO live in its sole Runtime companion. */
export class NativeDataReportDraftSupportCore {
    Primitives;
    constructor(Primitives) {
        this.Primitives = Primitives;
    }
    RequiredOperation(draft, nodeId, fieldId) {
        return this.Primitives.SingleOrDefault(n(draft).Operations, operation => n(operation).NodeId === nodeId && operation.FieldId === fieldId)
            ?? argument(`No pending operation is registered for component '${nodeId ?? ''}' and field '${fieldId ?? ''}'.`);
    }
    HashResource(resource) {
        const p = this.Primitives, canonical = JsonNode.parse(typeof resource === 'string' ? resource : resource.getRawText(), undefined, {}, p.HashContext)?.toJsonString()
            ?? (() => { throw new NativeChildRuntimeError('InvalidDataException', 'Data Report Resource must be valid JSON.'); })();
        return p.ToHexString(p.Sha256HashData(p.Utf8GetBytes(canonical)));
    }
    ValidateIntegrity(draft) {
        const resourceHash = n(draft).ResourceHash;
        if (resourceHash === null || resourceHash.length === 0)
            return;
        if (draft.ResourceHash !== this.HashResource(draft.Resource))
            nativeDataReportDraftStateError('The Data Report draft Resource no longer matches its trusted mutation state.');
    }
    SourceConditionFields(draft) {
        return this.Primitives.Dictionary.ToOrdinal(where(n(draft).Nodes, node => n(node).Stencil === 'input'), node => n(node).NodeId, node => [...select(n(node).SourceFields, field => n(field).FieldName)]);
    }
    UpstreamFields(draft, nodeId) {
        const node = this.Primitives.SingleOrDefault(n(draft).Nodes, node => n(node).NodeId === nodeId) ?? argument(`Unknown draft component '${nodeId ?? ''}'.`);
        if (n(node.Inputs).length !== 1)
            argument(`Component '${nodeId ?? ''}' must have exactly one input for delegation.`);
        return n(single(draft.Nodes, input => n(input).NodeId === node.Inputs[0])).Fields;
    }
    FilterFields(draft, nodeId) {
        const node = n(single(n(draft).Nodes, node => n(node).NodeId === nodeId));
        return node.Stencil === 'input' ? node.SourceFields : [...select(this.UpstreamFields(draft, nodeId), field => ({
                FieldID: n(field).Id, FieldName: field.Id, InternalName: field.Id, Type: field.Type, DisplayName: field.Name,
                IsUnique: false, IsSystem: false, ReadOnly: false, Rules: field.Rules, DefaultValue: null,
            }))];
    }
    HashRequirement(requirement) {
        const p = this.Primitives;
        return p.ToHexString(p.Sha256HashData(p.Utf8GetBytes(permissionTrim(n(requirement)))));
    }
    ValidateRequirementIdentity(operation, hash) {
        const original = n(operation).RequirementHash;
        if (original !== null && original !== hash)
            argument('This target is already bound to a different requirement. An applied operation cannot silently replace new business semantics; revise the task instead.');
    }
    Describe(draft) {
        return { prepared: true, draftId: n(draft).DraftId, baselineResourceHash: draft.BaselineResourceHash,
            nodes: select(draft.Nodes, node => ({ nodeId: n(node).NodeId, stencil: node.Stencil, inputs: node.Inputs, fields: node.Fields })),
            pending: select(where(draft.Operations, operation => n(operation).AppliedContentHash === null), operation => ({ nodeId: n(operation).NodeId, fieldId: operation.FieldId, kind: operation.Kind })),
            instruction: 'Graph identities are frozen. Authoring aliases have been replaced with numeric s_/f_ IDs; use only the returned nodeId/fieldId for delegation, not the submitted aliases. Fields are derived by the Tool and child results are applied automatically. Then call datareport_finalize without resubmitting Resource.' };
    }
    Id(value) { return value.getProperty('id').getString(); }
    Stencil(shape) { return this.Id(shape.getProperty('stencil')); }
    FindNode(resource, nodeId) { return single(resource.getProperty('childshapes').enumerateArray(), node => this.Id(node) === nodeId); }
}
