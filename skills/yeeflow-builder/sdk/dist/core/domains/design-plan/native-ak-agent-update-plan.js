import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { withNativeAkAgentDefinition } from '../../agent-json.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj } from '../../native-json-dom.js';
import { nativeListObject as n, anyNativeListSequence as any, filterNativeListSequence as where, mapNativeListSequence as select } from '../list/native-definition-projection.js';
import { isAkAgentComponentKind } from '../agent-copilot/component-kinds.js';
export class NativeAkAgentAddedComponent {
    Type;
    SubType;
    Name;
    constructor(Type, SubType, Name) {
        this.Type = Type;
        this.SubType = SubType;
        this.Name = Name;
    }
}
/** Original sealed positional-record value equality, including nullable CLR Name. */
export function nativeAkAgentAddedComponentEquals(left, right) {
    return left === right || left !== null && right !== null && left.Type === right.Type && left.SubType === right.SubType && left.Name === right.Name;
}
export const nativeAkAgentAddedComponentJsonType = {
    kind: 'object', name: 'Akmii.AIBuilder.Engine.DesignPlans.AkAgentAddedComponent', constructorParameters: true, members: [
        { name: 'Type', type: { kind: 'int32' } }, { name: 'SubType', type: { kind: 'int32' } }, { name: 'Name', type: { kind: 'string' } },
    ],
};
export const nativeAkAgentUpdatePlanJsonType = {
    kind: 'object', name: 'Akmii.AIBuilder.Engine.DesignPlans.AkAgentUpdatePlan', members: [
        { name: 'UpdatedPaths', type: { kind: 'array', element: { kind: 'string' } }, defaultValue: [] },
        { name: 'RemovedComponentIds', type: { kind: 'array', element: { kind: 'string' } }, defaultValue: [] },
        { name: 'EditedComponentIds', type: { kind: 'array', element: { kind: 'string' } }, defaultValue: [] },
        { name: 'AddedComponents', type: { kind: 'array', element: nativeAkAgentAddedComponentJsonType }, defaultValue: [] },
    ],
};
function invalid(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
export const nativeAkAgentPropertyChangeJsonType = {
    kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.AkAgent.AkAgentPropertyChange', constructorParameters: true, members: [
        { name: 'Path', jsonName: 'path', type: { kind: 'string' } },
        { name: 'Value', jsonName: 'value', type: { kind: 'json-element', nullable: true } },
        { name: 'Removed', jsonName: 'removed', type: { kind: 'boolean' } },
    ],
};
/** Complete original Compare/CompareNodes; arrays are atomic and explicit null differs from removal. */
export function compareNativeAkAgentDefinitionChanges(before, after, primitives) {
    const changes = [];
    compare(primitives.SerializeContextToNode(before, 'AkAgentDefinition'), primitives.SerializeContextToNode(after, 'AkAgentDefinition'), '');
    return changes;
    function compare(original, updated, path) {
        if (Node.deepEquals(original, updated))
            return;
        if (original instanceof Obj && updated instanceof Obj) {
            // Source Union enumerates the first Select completely before opening the second enumerator.
            const seen = new Set();
            for (const object of [original, updated])
                for (const [key] of object) {
                    if (seen.has(key))
                        continue;
                    seen.add(key);
                    const childPath = path + '/' + key.replaceAll('~', '~0').replaceAll('/', '~1');
                    if (!updated.containsKey(key))
                        changes.push({ Path: childPath, Value: null, Removed: true });
                    else if (!original.containsKey(key))
                        changes.push({ Path: childPath, Value: primitives.SerializeContextNodeToElement(updated.get(key)), Removed: false });
                    else
                        compare(original.get(key), updated.get(key), childPath);
                }
        }
        else
            changes.push({ Path: path, Value: primitives.SerializeContextNodeToElement(updated), Removed: false });
    }
}
/** Entire original optional update-scope record. Missing contracts remain the consumer's decision. */
export class NativeAkAgentUpdatePlan {
    Primitives;
    UpdatedPaths;
    RemovedComponentIds;
    EditedComponentIds;
    AddedComponents;
    constructor(Primitives, values = {}) {
        this.Primitives = Primitives;
        const initialized = { UpdatedPaths: [], RemovedComponentIds: [], EditedComponentIds: [], AddedComponents: [], ...values };
        this.UpdatedPaths = initialized.UpdatedPaths;
        this.RemovedComponentIds = initialized.RemovedComponentIds;
        this.EditedComponentIds = initialized.EditedComponentIds;
        this.AddedComponents = initialized.AddedComponents;
    }
    Validate(baseline) {
        if (this.UpdatedPaths === null || this.RemovedComponentIds === null || this.EditedComponentIds === null || this.AddedComponents === null)
            invalid('Agent update scope collections must not be null.');
        const roots = ['Name', 'Description', 'IconUrl', 'Status', 'Draft', 'Settings', 'Attr'];
        if (new Set(this.UpdatedPaths).size !== this.UpdatedPaths.length || any(this.UpdatedPaths, path => path === null || isBuilderWhitespace(path) || !path.startsWith('/') || path.endsWith('/')
            || !roots.includes(path.split('/')[1]) || path === '/Draft'))
            invalid('Agent updatedPaths must be unique metadata JSON Pointers, such as /Draft/Prompt; identity and Components are not editable paths.');
        const targets = new Set();
        for (const id of this.Primitives.Query.Concat(this.RemovedComponentIds, this.EditedComponentIds)) {
            const value = this.Primitives.TryParseInvariantInt64NumberStylesNone(id);
            if (value === null || value <= 0n || id !== this.Primitives.FormatInvariantInt64(value) || targets.has(value))
                invalid('Agent component edits/removals must name unique existing baseline IDs, without overlap.');
            targets.add(value);
            if (!any(n(baseline).Components, component => n(component).ID === value))
                invalid('Agent component edits/removals must name unique existing baseline IDs, without overlap.');
        }
        if (any(this.AddedComponents, component => component === null || component.Name === null || isBuilderWhitespace(component.Name)
            || !isAkAgentComponentKind(component.Type, component.SubType)))
            invalid('Agent addedComponents require the approved Name, Type and SubType.');
    }
    ValidateResult(baseline, candidate) {
        this.Validate(baseline);
        const original = this.Primitives.Query.ToDictionaryInt64(n(baseline).Components ?? [], component => n(component).ID);
        const actual = this.Primitives.Query.ToDictionaryInt64(n(candidate).Components ?? [], component => n(component).ID);
        const removed = new Set(select(this.RemovedComponentIds, id => this.Primitives.ParseInvariantInt64(id)));
        const edited = new Set(select(this.EditedComponentIds, id => this.Primitives.ParseInvariantInt64(id)));
        // Except first builds the actual-key exclusion set, then yields original keys lazily to Any.
        if (any(removed, id => actual.ContainsKey(id)) || (() => {
            const excluded = new Set(actual.Keys);
            return any(where(original.Keys, id => { if (excluded.has(id))
                return false; excluded.add(id); return true; }), id => !removed.has(id));
        })())
            invalid('Agent component removals differ from the approved update scope.');
        for (const component of where(n(candidate).Components ?? [], component => original.ContainsKey(n(component).ID)))
            if (!edited.has(n(component).ID) && !Node.deepEquals(this.Primitives.SerializeContextToNode(original.Get(n(component).ID), 'AkAgentComponentDefinition'), this.Primitives.SerializeContextToNode(component, 'AkAgentComponentDefinition')))
                invalid('An Agent component outside the approved edit scope changed.');
        const retainedOrder = [...select(where(n(baseline).Components ?? [], component => !removed.has(n(component).ID)), component => n(component).ID)];
        if (!this.Primitives.Query.SequenceEqual(retainedOrder, select(where(n(candidate).Components ?? [], component => original.ContainsKey(n(component).ID)), component => n(component).ID)))
            invalid('Preserve the order of retained Agent components.');
        const additions = [...n(this.AddedComponents)];
        for (const component of where(n(candidate).Components ?? [], component => !original.ContainsKey(n(component).ID))) {
            const added = new NativeAkAgentAddedComponent(n(component).Type, n(component).SubType, n(component).Name);
            const index = additions.findIndex(approved => nativeAkAgentAddedComponentEquals(approved, added));
            if (index < 0)
                invalid('An Agent component addition differs from the approved update scope.');
            additions.splice(index, 1);
        }
        if (additions.length !== 0)
            invalid('An approved Agent component addition is missing.');
        const before = withNativeAkAgentDefinition(n(baseline), { AppId: null, ListSetId: null, Components: [] });
        const after = withNativeAkAgentDefinition(n(candidate), { AppId: null, ListSetId: null, Components: [] });
        for (const change of compareNativeAkAgentDefinitionChanges(before, after, this.Primitives))
            if (!any(this.UpdatedPaths, path => change.Path === path || change.Path.startsWith((path ?? '') + '/')))
                invalid(`Agent change '${change.Path}' is outside the approved update scope.`);
    }
}
