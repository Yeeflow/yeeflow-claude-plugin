import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeServicePortalResourceUpdate, readNativeServicePortalResourceChanges, NativeJsonDomNode, NativeJsonDomObject, NativeJsonDomValue, NativeAppMenuResource, nativeJsonDomTypes, nativeListObject as n, resolveNativeJsonSerializerPolicy } from '../core/index.js';
function invalid(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
/** Original ShouldRefresh and complete PrepareAsync, including both local selection caching and concurrent-change checks. */
export class NativeServicePortalResourceUpdateRuntime {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    ShouldRefresh(context, resource) {
        const requirements = context.AgentContext.GetRequired(this.Bindings.ContextType).Requirements;
        return requirements.ExistingPortal !== null && resource.valueKind === 'Object'
            && (requirements.ApprovedSections?.RefreshResources === true || resource.tryGetProperty('changes') !== undefined);
    }
    async PrepareAsync(factory, baseline, input, ct) {
        const b = this.Bindings, core = b.Core, service = n(n(factory).HostServices).ServicePortals ?? invalid('Portal resource queries are unavailable.');
        const latest = b.ObjectSupport.Clone(baseline, b.PortalType);
        n(latest.Portal).Resources = Array.from(await service.GetServicePortalResourcesAsync(ct) ?? invalid('Portal resource query returned no data.'));
        const patch = n(NativeJsonDomNode.parse(input.getRawText(), undefined, {}, core.HashContext)).asObject();
        patch.remove('changes');
        const replacements = Array.from(patch, pair => pair[0]), selections = new Map();
        const additions = b.Primitives.CreateIdentitySet(), newEntries = [];
        const getSelection = (collection) => {
            let selection = selections.get(collection);
            if (selection === undefined) {
                selection = { Before: core.ReadArray(n(baseline.Portal).Resources, collection), Current: core.ReadArray(n(latest.Portal).Resources, collection) };
                selections.set(collection, selection);
            }
            return selection;
        };
        for (const change of readNativeServicePortalResourceChanges(input, core.Primitives)) {
            const selection = getSelection(change.Collection), other = getSelection(core.OtherCollection(change.Collection)), before = core.Find(selection.Before, change.Id), actual = core.Find(selection.Current, change.Id);
            if (before !== null && !core.HasType(before, change.Type) || core.Find(other.Before, change.Id) !== null)
                invalid("The approved Portal resource '" + change.Id + "' has a different type.");
            if (core.Find(other.Current, change.Id) !== null || actual !== null && !core.HasType(actual, change.Type) || change.Enabled && before !== null && actual === null
                || !change.Enabled && actual !== null && !NativeJsonDomNode.deepEquals(actual, before))
                core.Conflict("resource '" + change.Id + "'");
            if (change.Enabled && before === null) {
                additions.Add([n(change.Id), change.Type]);
                if (actual === null) {
                    const entry = new NativeJsonDomObject(undefined, undefined, core.HashContext);
                    entry.set('id', NativeJsonDomValue.create(change.Id, nativeJsonDomTypes.string));
                    entry.set('type', NativeJsonDomValue.create(change.Type, nativeJsonDomTypes.int32));
                    selection.Current.add(entry);
                    newEntries.push({ Entry: entry, Id: n(change.Id), Type: change.Type });
                    if (patch.get(change.Collection) === null)
                        patch.set(change.Collection, selection.Current);
                }
            }
            else if (!change.Enabled && actual !== null) {
                selection.Current.remove(actual);
                if (patch.get(change.Collection) === null)
                    patch.set(change.Collection, selection.Current);
            }
        }
        for (const collection of replacements)
            if (collection === 'lists' || collection === 'dashboards') {
                const before = core.ReadArray(n(baseline.Portal).Resources, collection);
                for (const row of n(patch.get(collection)).asArray()) {
                    if (!(row instanceof NativeJsonDomObject))
                        continue;
                    const id = n(row.get('id')).getValue(nativeJsonDomTypes.string);
                    if (core.Find(before, id) !== null)
                        continue;
                    const typeValue = row.get('type');
                    if (!(typeValue instanceof NativeJsonDomValue))
                        invalid("New Portal resource '" + id + "' requires a matching resource type.");
                    const read = typeValue.tryGetValue(nativeJsonDomTypes.int32), type = read.value;
                    if (!read.success || (collection === 'lists' ? type !== 1 && type !== 16 : type !== 103))
                        invalid("New Portal resource '" + id + "' requires a matching resource type.");
                    additions.Add([id, type]);
                    newEntries.push({ Entry: row, Id: id, Type: type });
                }
            }
        if (additions.size > 0) {
            const appResources = factory.HostServices.AppResources;
            const checked = new Map();
            if (appResources) {
                const targets = [...additions].map(([ListID, Type]) => new NativeAppMenuResource({ ListID, Type }));
                const resolved = await appResources.ResolveAppMenuResourcesAsync(targets, ct) ?? [];
                for (const target of targets) {
                    const matches = resolved.filter(item => item?.ListID === target.ListID && item.Type === target.Type);
                    const title = matches[0]?.Title;
                    if (matches.length !== 1 || !title?.trim())
                        invalid(`Portal resource '${target.ListID}' with type ${target.Type} was not found in the current application with a unique name and ID.`);
                    checked.set(JSON.stringify([target.ListID, target.Type]), title);
                }
            }
            const titles = appResources ? { Get: (key) => checked.get(JSON.stringify(key)) ?? null }
                : await (factory.PortalComponentQuery?.Value ?? invalid('The host cannot verify resource ownership in the current application.')).GetTitlesAsync(additions, ct);
            for (const { Entry: entry, Id: id, Type: type } of newEntries)
                entry.set('title', NativeJsonDomValue.create(titles.Get([id, type]), nativeJsonDomTypes.string));
        }
        if (patch.count === 0)
            return { Baseline: latest, Projection: latest };
        const packageNode = n(b.ObjectSupport.Json.SerializeToNode(latest, b.PortalType, resolveNativeJsonSerializerPolicy('context'))).asObject();
        b.ResourcesContract.Apply(n(packageNode.get('Portal')).asObject(), patch, factory.RunContext, false);
        const projection = b.Primitives.DeserializePortalNode(packageNode, b.PortalType, resolveNativeJsonSerializerPolicy('context'));
        for (const collection of replacements) {
            const before = core.ReadArray(n(baseline.Portal).Resources, collection), actual = core.ReadArray(n(latest.Portal).Resources, collection), expected = core.ReadArray(n(n(projection).Portal).Resources, collection);
            if (!NativeJsonDomNode.deepEquals(actual, before) && !NativeJsonDomNode.deepEquals(actual, expected))
                core.Conflict(collection);
        }
        return { Baseline: latest, Projection: projection };
    }
}
