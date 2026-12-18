import { NativeResourceBaselineRef } from '../contracts/native-resource-baseline.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { NativeDesignPlanAgentTypes as Types, NativeDesignPlanStatus, NativeDesignPlanTree as Tree, nativeListObject as n, nativeListEnumerable as sequence, filterNativeListSequence as where, mapNativeListSequence as select } from '../core/index.js';
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
/** All original ReadAsync branches and its Position helper. Existing baselines remain fixed. */
export class NativeDataListPlanningBaselines {
    Baselines;
    Reader;
    Primitives;
    constructor(Baselines, Reader, Primitives) {
        this.Baselines = Baselines;
        this.Reader = Reader;
        this.Primitives = Primitives;
    }
    async ReadAsync(context, tree, node, baseline, path, objectId, ct) {
        if ((n(node).PlannerAgentType !== Types.DataList && node.PlannerAgentType !== Types.DocumentLibrary)
            || (path !== '/views' && path !== '/forms' && path !== '/notifications' && path !== '/workflows' && path !== '/listFlowMappings' && path !== '/publicForms'))
            return [baseline, n(node.Contract).Baseline, path];
        let definition = this.Baselines.ReadDataListDefinition(n(baseline).Definition);
        const indexJson = n(definition.AdditionalProperties).get('objectIndex');
        if (indexJson === undefined)
            invalid('The fixed List object index is unavailable.');
        const index = this.Reader.Serialization.DeserializeContextObjectIndex(indexJson) ?? invalid('The fixed List object index is invalid.');
        const scope = {
            Views: [...where(index.Views, x => path === '/views' && n(x).LayoutId === objectId)],
            Forms: [...where(index.Forms, x => path === '/forms' && n(x).LayoutId === objectId)],
            Notifications: [...where(index.Notifications, x => path === '/notifications' && n(x).NotificationId === objectId)],
            Workflows: [...where(index.Workflows, x => path === '/workflows' && n(x).WorkflowId === objectId || path === '/listFlowMappings' && n(x).MappingId === objectId)],
            PublicForms: [...where(index.PublicForms, x => path === '/publicForms' && n(x).PublicFormId === objectId)],
        };
        if (objectId === null || isBuilderWhitespace(objectId)) {
            const indexed = path === '/views' ? n(index.Views).length : path === '/forms' ? n(index.Forms).length
                : path === '/notifications' ? n(index.Notifications).length : path === '/publicForms' ? n(index.PublicForms).length : n(index.Workflows).length;
            if (baseline.Definition.getProperty(path.slice(1)).getArrayLength() < indexed)
                invalid("This List baseline is a partial projection. Read /objectIndex, then pass path and the exact indexed objectId to freeze that object's body in this draft.");
            return [baseline, n(node.Contract).Baseline, path];
        }
        if (((n(scope.Views).length + n(scope.Forms).length + n(scope.Notifications).length + n(scope.Workflows).length + n(scope.PublicForms).length) | 0) !== 1)
            invalid('The objectId must identify exactly one object of this type in the fixed List index.');
        const position = (value) => {
            switch (path) {
                case '/views': return Array.from(sequence(n(value).Layouts)).findIndex(x => n(x).LayoutId === objectId);
                case '/forms': return Array.from(sequence(n(value).Forms)).findIndex(x => n(x).LayoutId === objectId);
                case '/notifications': return Array.from(sequence(n(value).Notifications)).findIndex(x => this.Baselines.Bindings.FormatInt64Invariant(n(x).ID) === objectId);
                case '/workflows': return Array.from(sequence(n(value).Workflows)).findIndex(x => n(x).Id === objectId);
                case '/listFlowMappings': return Array.from(sequence(n(value).ListFlowMappings)).findIndex(x => this.Baselines.Bindings.FormatInt64Invariant(n(x).ID) === objectId);
                default: return Array.from(sequence(n(value).PublicForms)).findIndex(x => this.Baselines.Bindings.FormatInt64Invariant(n(x).ID) === objectId);
            }
        };
        const existingPosition = position(definition);
        if (existingPosition >= 0)
            return [baseline, n(node.Contract).Baseline, path + '/' + this.Primitives.FormatInt32CurrentCulture(existingPosition)];
        if (n(n(tree).Revision).Status !== NativeDesignPlanStatus.Draft)
            invalid('Only draft plans may capture an indexed List object body.');
        definition = await this.Reader.ReadObjectsAsync(n(n(context).HostServices).DataLists ?? invalid('List object queries are unavailable.'), definition, scope, true, ct);
        const payload = this.Baselines.Bindings.Serialization.SerializeToElement(definition, this.Baselines.Bindings.DefinitionTypes.DataList, 'context');
        const expanded = { ...baseline, BaselineId: n(context.IdGenerator).NextStringId(), Definition: payload,
            ContentHash: this.Baselines.Bindings.Integrity.Hash(payload), CapturedAt: this.Baselines.Bindings.Clock.UtcNow() };
        const reference = new NativeResourceBaselineRef(tree.Revision.RevisionId, expanded.BaselineId, expanded.ResourceRef, expanded.ContentHash);
        node = { ...node, Contract: { ...n(node.Contract), Baseline: reference } };
        tree = new Tree({ ...n(tree.Revision), Baselines: [...sequence(tree.Revision.Baselines ?? []), expanded] }, [...select(tree.Nodes, item => n(item).NodeId === node.NodeId ? node : item)]);
        this.Baselines.Bindings.Integrity.Validate(tree, this.Baselines.Validator.Bindings.Query);
        await this.Baselines.SaveTreeAsync(context, tree, ct);
        return [expanded, reference, path + '/' + this.Primitives.FormatInt32CurrentCulture(position(definition))];
    }
}
