import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { getRequiredApplicationScopeFromToolContext } from '../../native-application-scope.js';
import { nativeApplicationScopeEquals, nativeApplicationScopeJsonType } from '../../native-shared-resource.js';
import { compileNativeJsonSchemaRaw } from '../../json-schema.js';
import { getNativeSchemaListDetails } from '../../json-schema-diagnostics.js';
import { nativeListObject as n, nativeListEnumerable as sequence, mapNativeListSequence as select } from '../list/native-definition-projection.js';
import { nativeAppGroupDefinitionJsonType, nativeAppMetadataCategoryDefinitionJsonType, nativeAppTagCategoryDefinitionJsonType } from './native-shared-settings-models.js';
/** Complete HostServices/AppSharedResourceSnapshot.cs positional record. */
export class NativeAppSharedResourceSnapshot {
    Scope;
    Section;
    Groups;
    Metadata;
    Tags;
    constructor(Scope, Section, Groups = null, Metadata = null, Tags = null) {
        this.Scope = Scope;
        this.Section = Section;
        this.Groups = Groups;
        this.Metadata = Metadata;
        this.Tags = Tags;
    }
}
export const nativeAppSharedResourceSnapshotJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.HostServices.AppSharedResourceSnapshot', constructorParameters: true, members: [
        { name: 'Scope', type: nativeApplicationScopeJsonType }, { name: 'Section', type: { kind: 'string' } },
        { name: 'Groups', type: { kind: 'array', collection: 'System.Collections.Generic.IReadOnlyList`1', element: nativeAppGroupDefinitionJsonType }, defaultValue: null },
        { name: 'Metadata', type: { kind: 'array', collection: 'System.Collections.Generic.IReadOnlyList`1', element: nativeAppMetadataCategoryDefinitionJsonType }, defaultValue: null },
        { name: 'Tags', type: { kind: 'array', collection: 'System.Collections.Generic.IReadOnlyList`1', element: nativeAppTagCategoryDefinitionJsonType }, defaultValue: null },
    ] };
const documentTypes = Object.fromEntries([
    ['Groups', nativeAppGroupDefinitionJsonType], ['Metadata', nativeAppMetadataCategoryDefinitionJsonType], ['Tags', nativeAppTagCategoryDefinitionJsonType],
].map(([name, type]) => [name, { kind: 'object', name: 'AppSharedResources.Document.' + name, members: [{ name, type: { kind: 'array', collection: 'System.Collections.Generic.IReadOnlyList`1', element: type } }] }]));
const argument = (message) => { throw new NativeChildRuntimeError('ArgumentException', message); };
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
/** Entire original Document/Validate/Unique, including all three classifications and metadata ancestry. */
export class NativeAppSharedResources {
    Primitives;
    constructor(Primitives) {
        this.Primitives = Primitives;
    }
    Document(snapshot) {
        switch (n(snapshot).Section) {
            case 'user-groups': return this.Primitives.SerializeDocument({ Groups: snapshot.Groups }, documentTypes.Groups, 'context');
            case 'metadata': return this.Primitives.SerializeDocument({ Metadata: snapshot.Metadata }, documentTypes.Metadata, 'context');
            case 'tags': return this.Primitives.SerializeDocument({ Tags: snapshot.Tags }, documentTypes.Tags, 'context');
            default: return argument('Unsupported shared resource section.');
        }
    }
    Validate(context, snapshot) {
        if (!nativeApplicationScopeEquals(n(snapshot).Scope, getRequiredApplicationScopeFromToolContext(context)))
            invalid('Resource scope mismatch.');
        const schema = this.Primitives.Query.SingleOrDefault(n(n(context).ResourceSnapshot).Resources, resource => n(resource).RelativePath === `schemas/app/${snapshot.Section ?? ''}/schema.json`)
            ?? invalid('Shared resource Schema is unavailable in the fixed snapshot.');
        const compiled = compileNativeJsonSchemaRaw(schema.Content);
        const validation = compiled.evaluateHierarchyText(this.Document(snapshot).getRawText());
        if (!validation.valid) {
            const messages = this.Primitives.DistinctString((function* () {
                for (const detail of getNativeSchemaListDetails(validation))
                    if (!detail.valid && Object.keys(detail.errors).length > 0)
                        for (const message of Object.values(detail.errors))
                            yield `${detail.path}: ${message}`;
            })());
            const first = [];
            for (const message of messages) {
                first.push(message);
                if (first.length === 8)
                    break;
            }
            argument('Application data Schema: ' + first.join('; '));
        }
        if (snapshot.Groups !== null)
            this.Unique(select(snapshot.Groups, group => n(group).ID));
        if (snapshot.Metadata !== null) {
            this.Unique((function* () { for (const root of sequence(snapshot.Metadata)) {
                yield n(root).CategoryID;
                for (const item of sequence(root.Metadatas))
                    yield n(item).ID;
            } })());
            for (const root of sequence(snapshot.Metadata)) {
                const items = this.Primitives.ToMetadataDictionary(n(root).Metadatas);
                for (const item of sequence(root.Metadatas)) {
                    let parent = n(item).ParentID;
                    const visited = new Set([item.ID]);
                    while (parent !== root.CategoryID) {
                        const duplicate = visited.has(parent);
                        if (!duplicate)
                            visited.add(parent);
                        if (duplicate || !items.has(parent))
                            argument('Metadata parents must form a tree within their category.');
                        parent = n(items.get(parent)).ParentID;
                    }
                }
            }
        }
        if (snapshot.Tags !== null) {
            this.Unique(select(snapshot.Tags, category => n(category).ID), true);
            this.Unique((function* () { for (const category of sequence(snapshot.Tags))
                for (const tag of sequence(n(category).Tags))
                    yield n(tag).TagID; })());
        }
    }
    Unique(ids, allowZero = false) {
        const values = [...sequence(ids)];
        if (values.some(value => allowZero ? value < 0n : value <= 0n) || this.Primitives.DistinctInt64Count(values) !== values.length)
            argument('Resource IDs are duplicated or outside the supported range.');
    }
}
