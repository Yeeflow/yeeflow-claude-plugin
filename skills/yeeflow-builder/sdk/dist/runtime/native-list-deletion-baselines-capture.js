import { NativeResourceBaselineRef } from '../contracts/native-resource-baseline.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeDesignPlanTree as Tree, NativeDesignPlanStatus, nativeListObject as n, nativeListEnumerable, mapNativeListSequence as select } from '../core/index.js';
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
/** Entire original CaptureAsync; existing snapshots remain unchanged while the node gets extended frozen evidence. */
export class NativeListDeletionBaselineCapture {
    Baselines;
    Reader;
    Serialization;
    constructor(Baselines, Reader, Serialization) {
        this.Baselines = Baselines;
        this.Reader = Reader;
        this.Serialization = Serialization;
    }
    async CaptureAsync(context, tree, node, targets, ct) {
        const original = await this.Baselines.ResolveAsync(context, tree, node, ct) ?? invalid('Deletion requires a fixed existing Data List baseline.');
        let definition = this.Baselines.ReadDataListDefinition(original.Definition);
        if (n(n(tree).Revision).Status !== NativeDesignPlanStatus.Draft)
            invalid('Only draft plans may capture deletion dependencies.');
        definition = await this.Reader.ExpandAsync(n(n(context).HostServices).DataLists ?? invalid('Data List object queries are unavailable.'), definition, targets, ct);
        const payload = this.Serialization.SerializeContextDefinitionToElement(definition);
        if (this.Baselines.Bindings.Integrity.Hash(payload) === original.ContentHash)
            return [tree, node, definition];
        const expanded = { ...original, BaselineId: n(context.IdGenerator).NextStringId(), Definition: payload,
            ContentHash: this.Baselines.Bindings.Integrity.Hash(payload), CapturedAt: this.Baselines.Bindings.Clock.UtcNow() };
        node = { ...n(node), Contract: { ...n(node.Contract), Baseline: new NativeResourceBaselineRef(n(tree.Revision).RevisionId, expanded.BaselineId, expanded.ResourceRef, expanded.ContentHash) } };
        tree = new Tree({ ...n(tree.Revision), Baselines: [...nativeListEnumerable(n(tree.Revision).Baselines ?? []), expanded] }, [...select(tree.Nodes, item => n(item).NodeId === node.NodeId ? node : item)]);
        this.Baselines.Bindings.Integrity.Validate(tree, this.Baselines.Validator.Bindings.Query);
        return [tree, node, definition];
    }
}
