import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { nativeListObject as n, nativeListEnumerable as sequence, mapNativeListSequence as select, singleNativeListSequence as single } from '../list/native-definition-projection.js';
import { createNativeAppGroupDefinition, createNativeAppMetadataCategoryDefinition, createNativeAppMetadataItemDefinition, createNativeAppTagCategoryDefinition, createNativeAppTagDefinition } from './native-shared-settings-models.js';
export class NativeAppSettingsInputException extends NativeChildRuntimeError {
    Path;
    constructor(Path, message) {
        super('ArgumentException', message);
        this.Path = Path;
    }
}
export class NativeAppSettingsRecordBinding {
    InputPath;
    Id;
    Created;
    CategoryId;
    ParentId;
    Ref;
    Name;
    constructor(InputPath, Id, Created, CategoryId = null, ParentId = null, Ref = null, Name = null) {
        this.InputPath = InputPath;
        this.Id = Id;
        this.Created = Created;
        this.CategoryId = CategoryId;
        this.ParentId = ParentId;
        this.Ref = Ref;
        this.Name = Name;
    }
}
export class NativeAppSettingsBatchResult {
    Records;
    Bindings;
    constructor(Records, Bindings) {
        this.Records = Records;
        this.Bindings = Bindings;
    }
}
/** Entire original AppSharedSettingsBatch, including all nested-record validation and identity allocation. */
export class NativeAppSharedSettingsBatch {
    Primitives;
    static MaxRecords = 200;
    static MaxMetadataDepth = 8;
    constructor(Primitives) {
        this.Primitives = Primitives;
    }
    Groups(existing, changes, nextId) {
        const batch = new Batch(nextId, select(existing, record => n(record).ID), this.Primitives);
        batch.RequireItems(n(changes).Groups, '$.data.groups');
        const records = [...sequence(existing)];
        for (let index = 0; index < n(changes.Groups).length; index++) {
            const change = n(n(changes.Groups)[index]), path = `$.data.groups[${this.Primitives.FormatCurrentCultureInt32(index)}]`, id = batch.Identity(change.Id, path);
            const old = this.Primitives.Query.SingleOrDefault(existing, record => n(record).ID === id);
            batch.RequireExisting(change.Id, old, path);
            this.ValidateFields(change.Name, change.Description, change.Id === null, path);
            this.RequireChange(change.Name !== null || change.Description !== null, path);
            const initial = old ?? createNativeAppGroupDefinition({ ID: id, Code: this.Primitives.GuidNewGuidToString() });
            const updated = { ...initial, Name: change.Name ?? n(old).Name, Description: change.Description ?? old?.Description ?? null };
            if (old === null)
                records.push(updated);
            else
                this.Primitives.SetRecordItem(records, this.Primitives.IndexOfRecord(records, old), updated);
            batch.Bind(path, id, change.Id === null);
        }
        const bindings = batch.Bindings.map((binding, index) => new NativeAppSettingsRecordBinding(binding.InputPath, binding.Id, binding.Created, binding.CategoryId, binding.ParentId, n(n(changes.Groups)[index]).Ref, n(single(records, record => this.Primitives.FormatInt64Invariant(n(record).ID) === binding.Id)).Name));
        // Original Where/GroupBy consumes all refs before Any checks the resulting group counts.
        const refs = new Map();
        for (const binding of bindings)
            if (binding.Ref !== null)
                refs.set(binding.Ref, (refs.get(binding.Ref) ?? 0) + 1);
        for (const count of refs.values())
            if (count > 1)
                throw new NativeAppSettingsInputException('$.data.groups', 'Group resource refs must be unique.');
        return new NativeAppSettingsBatchResult(records, bindings);
    }
    Metadata(existing, changes, nextId) {
        const categories = select(existing, record => n(record).CategoryID), descendants = select(existing, record => select(n(record).Metadatas, item => n(item).ID));
        const batch = new Batch(nextId, (function* () { yield* categories; for (const children of descendants)
            yield* children; })(), this.Primitives);
        batch.RequireItems(n(changes).Categories, '$.data.categories');
        const records = [...sequence(existing)];
        for (let index = 0; index < n(changes.Categories).length; index++) {
            const change = n(n(changes.Categories)[index]), path = `$.data.categories[${this.Primitives.FormatCurrentCultureInt32(index)}]`, id = batch.Identity(change.Id, path);
            const old = this.Primitives.Query.SingleOrDefault(existing, record => n(record).CategoryID === id);
            batch.RequireExisting(change.Id, old, path);
            this.ValidateFields(change.Name, change.Description, change.Id === null, path);
            this.ValidateCode(change.Code, old?.Code ?? null, change.Id === null, path);
            this.RequireChange(change.Name !== null || change.Description !== null || change.Code !== null || change.Enabled !== null || (change.Items !== null && change.Items.length > 0), path);
            const items = [...old?.Metadatas ?? []];
            const include = (children, parent, arrayPath, depth) => {
                if (n(children).length === 0)
                    return;
                if (depth > NativeAppSharedSettingsBatch.MaxMetadataDepth)
                    throw new NativeAppSettingsInputException(arrayPath, `Metadata depth must not exceed ${this.Primitives.FormatCurrentCultureInt32(NativeAppSharedSettingsBatch.MaxMetadataDepth)}.`);
                for (let childIndex = 0; childIndex < n(children).length; childIndex++) {
                    const item = n(n(children)[childIndex]), itemPath = `${arrayPath}[${this.Primitives.FormatCurrentCultureInt32(childIndex)}]`, itemId = batch.Identity(item.Id, itemPath);
                    const previous = old === null ? null : this.Primitives.Query.SingleOrDefault(old.Metadatas, record => n(record).ID === itemId);
                    batch.RequireExisting(item.Id, previous, itemPath);
                    if (previous !== null && previous.ParentID !== parent)
                        throw new NativeAppSettingsInputException(itemPath, 'Existing metadata cannot move to another parent.');
                    this.ValidateFields(item.Name, item.Description, item.Id === null, itemPath);
                    this.ValidateCode(item.Code, previous?.Code ?? null, item.Id === null, itemPath);
                    if (item.Order !== null && item.Order < 0)
                        throw new NativeAppSettingsInputException(itemPath + '.order', 'Order must be at least 0.');
                    this.RequireChange(item.Name !== null || item.Description !== null || item.Code !== null || item.Enabled !== null || item.Order !== null || item.Ext !== null || item.Children !== null && item.Children.length > 0, itemPath);
                    const initial = previous ?? createNativeAppMetadataItemDefinition({ ID: itemId, ParentID: parent, Status: 1 });
                    const updatedItem = { ...initial, Name: item.Name ?? n(previous).Name, Description: item.Description ?? previous?.Description ?? null,
                        Code: item.Code ?? previous?.Code ?? null, Status: this.Status(item.Enabled, previous?.Status ?? null), Order: item.Order ?? previous?.Order ?? 0, Ext: item.Ext ?? previous?.Ext ?? null };
                    if (previous === null)
                        items.push(updatedItem);
                    else
                        this.Primitives.SetRecordItem(items, this.Primitives.IndexOfRecord(items, previous), updatedItem);
                    batch.Bind(itemPath, itemId, item.Id === null, id, parent);
                    if (item.Children !== null)
                        include(item.Children, itemId, itemPath + '.children', depth + 1);
                }
            };
            if (change.Items !== null)
                include(change.Items, id, path + '.items', 1);
            const initial = old ?? createNativeAppMetadataCategoryDefinition({ CategoryID: id, Status: 1 });
            const updated = { ...initial, Name: change.Name ?? n(old).Name, Description: change.Description ?? old?.Description ?? null,
                Code: change.Code ?? old?.Code ?? null, Status: this.Status(change.Enabled, old?.Status ?? null), Metadatas: items };
            if (old === null)
                records.push(updated);
            else
                this.Primitives.SetRecordItem(records, this.Primitives.IndexOfRecord(records, old), updated);
            batch.Bind(path, id, change.Id === null);
        }
        return new NativeAppSettingsBatchResult(records, batch.Bindings);
    }
    Tags(existing, changes, nextId) {
        const categories = select(existing, record => n(record).ID), descendants = select(existing, record => select(n(record).Tags, tag => n(tag).TagID));
        const batch = new Batch(nextId, (function* () { yield* categories; for (const children of descendants)
            yield* children; })(), this.Primitives);
        batch.RequireItems(n(changes).Categories, '$.data.categories');
        const records = [...sequence(existing)];
        for (let index = 0; index < n(changes.Categories).length; index++) {
            const change = n(n(changes.Categories)[index]), path = `$.data.categories[${this.Primitives.FormatCurrentCultureInt32(index)}]`;
            if (change.Id === '0')
                throw new NativeAppSettingsInputException(path + '.id', 'Writing default tag category 0 is not supported.');
            const id = batch.Identity(change.Id, path), old = this.Primitives.Query.SingleOrDefault(existing, record => n(record).ID === id);
            batch.RequireExisting(change.Id, old, path);
            this.ValidateFields(change.Name, change.Description, change.Id === null, path);
            this.RequireChange(change.Name !== null || change.Description !== null || change.Enabled !== null || change.Extension.valueKind !== 'Undefined' || change.Tags !== null && change.Tags.length > 0, path);
            const tags = [...old?.Tags ?? []];
            if (change.Tags !== null)
                for (let tagIndex = 0; tagIndex < change.Tags.length; tagIndex++) {
                    const tag = n(change.Tags[tagIndex]), tagPath = `${path}.tags[${this.Primitives.FormatCurrentCultureInt32(tagIndex)}]`, tagId = batch.Identity(tag.Id, tagPath);
                    const previous = old === null ? null : this.Primitives.Query.SingleOrDefault(old.Tags, record => n(record).TagID === tagId);
                    batch.RequireExisting(tag.Id, previous, tagPath);
                    this.ValidateFields(tag.Name, null, tag.Id === null, tagPath);
                    this.RequireChange(tag.Name !== null, tagPath);
                    const initial = previous ?? createNativeAppTagDefinition({ TagID: tagId, Status: 1 }), updatedTag = { ...initial, TagName: tag.Name ?? n(previous).TagName };
                    if (previous === null)
                        tags.push(updatedTag);
                    else
                        this.Primitives.SetRecordItem(tags, this.Primitives.IndexOfRecord(tags, previous), updatedTag);
                    batch.Bind(tagPath, tagId, tag.Id === null, id);
                }
            const initial = old ?? createNativeAppTagCategoryDefinition({ ID: id, Status: 1 }), updated = { ...initial, Name: change.Name ?? n(old).Name,
                Description: change.Description ?? old?.Description ?? null, Status: this.Status(change.Enabled, old?.Status ?? null), Ext: this.Extension(change.Extension, old?.Ext ?? null), Tags: tags };
            if (old === null)
                records.push(updated);
            else
                this.Primitives.SetRecordItem(records, this.Primitives.IndexOfRecord(records, old), updated);
            batch.Bind(path, id, change.Id === null);
        }
        return new NativeAppSettingsBatchResult(records, batch.Bindings);
    }
    Status(enabled, previous) { return enabled === null ? previous ?? 1 : enabled ? 1 : 0; }
    Extension(change, previous) { return change.valueKind === 'Undefined' ? previous : change.clone(); }
    RequireChange(changed, path) { if (!changed)
        throw new NativeAppSettingsInputException(path, 'Supply at least one changed field or child record.'); }
    ValidateFields(name, description, create, path) {
        if ((create || name !== null) && (name === null || isBuilderWhitespace(name)))
            throw new NativeAppSettingsInputException(path + '.name', 'A nonempty name is required.');
        if (description !== null && description.length > 200)
            throw new NativeAppSettingsInputException(path + '.description', 'Description must not exceed 200 characters.');
    }
    ValidateCode(code, previous, create, path) {
        if ((create || code !== null) && (code === null || code.length === 0 || code.length > 50 || !this.Primitives.RegexIsMatch(code, '^[A-Za-z0-9_-]+$', 'CultureInvariant', 50)))
            throw new NativeAppSettingsInputException(path + '.code', 'Metadata requires a code of 1 to 50 letters, digits, underscores or hyphens.');
        if (!create && code !== null && code !== previous)
            throw new NativeAppSettingsInputException(path + '.code', 'An existing metadata code cannot change.');
    }
}
/** Complete private Source Batch: sets, count, constructor ordering and every member are owning business. */
class Batch {
    nextId;
    p;
    allocated;
    supplied = new Set();
    count = 0;
    Bindings = [];
    constructor(nextId, existingIds, p) {
        this.nextId = nextId;
        this.p = p;
        this.allocated = new Set(sequence(existingIds));
    }
    RequireItems(items, path) {
        if (n(items).length === 0)
            throw new NativeAppSettingsInputException(path, 'The batch must contain at least one record.');
        if (n(items).length > NativeAppSharedSettingsBatch.MaxRecords)
            throw new NativeAppSettingsInputException(path, `A batch may contain at most ${this.p.FormatCurrentCultureInt32(NativeAppSharedSettingsBatch.MaxRecords)} records.`);
    }
    Identity(supplied, path) {
        if (++this.count > NativeAppSharedSettingsBatch.MaxRecords)
            throw new NativeAppSettingsInputException(path, `A batch may contain at most ${this.p.FormatCurrentCultureInt32(NativeAppSharedSettingsBatch.MaxRecords)} records, including nested records.`);
        if (supplied !== null) {
            const parsed = this.p.TryParseInt64InvariantNone(supplied);
            if (!parsed.Success || parsed.Value <= 0n || supplied !== this.Id(parsed.Value))
                throw new NativeAppSettingsInputException(path + '.id', 'Use an existing positive record ID without leading zeros.');
            if (this.supplied.has(parsed.Value))
                throw new NativeAppSettingsInputException(path + '.id', 'The same ID appears more than once in this batch.');
            this.supplied.add(parsed.Value);
            return parsed.Value;
        }
        const generated = n(this.nextId)();
        if (generated <= 0n || this.allocated.has(generated))
            invalid();
        this.allocated.add(generated);
        if (this.supplied.has(generated))
            invalid();
        this.supplied.add(generated);
        return generated;
    }
    RequireExisting(supplied, record, path) { if (supplied !== null && record === null)
        throw new NativeAppSettingsInputException(path + '.id', 'The existing record is unavailable at this location; records cannot move between categories.'); }
    Bind(path, id, created, category = null, parent = null) {
        this.Bindings.push(new NativeAppSettingsRecordBinding(path, this.Id(id), created, category === null ? null : this.Id(category), parent === null ? null : this.Id(parent)));
    }
    Id(id) { return this.p.FormatInt64Invariant(id); }
}
function invalid() { throw new NativeChildRuntimeError('InvalidDataException', 'The ID generator returned an invalid or duplicate settings record ID.'); }
const text = { kind: 'string' };
export const nativeAppSettingsRecordBindingJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.App.AppSettingsRecordBinding', constructorParameters: true,
    members: [{ name: 'InputPath', type: text }, { name: 'Id', type: text }, { name: 'Created', type: { kind: 'boolean' } }, ...['CategoryId', 'ParentId', 'Ref', 'Name'].map(name => ({ name, type: text }))] };
export const createNativeAppSettingsBatchResultJsonType = (recordType) => ({ kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.App.AppSettingsBatchResult`1', constructorParameters: true,
    members: [{ name: 'Records', type: { kind: 'array', element: recordType } }, { name: 'Bindings', type: { kind: 'array', element: nativeAppSettingsRecordBindingJsonType } }] });
