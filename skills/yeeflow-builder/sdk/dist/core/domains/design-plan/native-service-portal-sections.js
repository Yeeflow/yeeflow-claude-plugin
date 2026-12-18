import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { deserializeNativeJson, serializeNativeJson, resolveNativeJsonSerializerPolicy } from '../../native-json-serializer.js';
import { NativeJsonDomNode, NativeJsonDomObject, NativeJsonDomArray, NativeJsonDomValue, nativeJsonDomTypes } from '../../native-json-dom.js';
import { compileNativeJsonSchemaRaw } from '../../json-schema.js';
import { nativeListObject as n, nativeListEnumerable, anyNativeListSequence } from '../list/native-definition-projection.js';
import { NativeServicePortalGroupsSectionSchema, NativeServicePortalResourcesSectionSchema, NativeServicePortalListFormsSectionSchema, NativeServicePortalPermissionsSectionSchema, NativeServicePortalUserViewSectionSchema } from './native-service-portal-section-schemas.js';
const plans = 'Akmii.AIBuilder.Engine.DesignPlans.';
const string = { kind: 'string' }, boolean = { kind: 'boolean' };
const element = { kind: 'json-element', nullable: true };
const list = (type) => ({ kind: 'array', element: type });
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
const blank = (value) => value === null || isBuilderWhitespace(value);
/** Complete original ServicePortalGroupChange; JSON names override every options naming policy. */
export class NativeServicePortalGroupChange {
    ID = null;
    Name = null;
    Description = null;
    Delete = false;
    constructor(values = {}) { Object.assign(this, values); }
}
export const nativeServicePortalGroupChangeJsonType = {
    kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.App.ServicePortal.ServicePortalGroupChange', disallow: true, members: [
        { name: 'ID', jsonName: 'ID', type: string }, { name: 'Name', jsonName: 'Name', type: string },
        { name: 'Description', jsonName: 'Description', type: string }, { name: 'Delete', jsonName: 'delete', type: boolean, ignore: 'default' },
    ],
};
export class NativeServicePortalBasicChanges {
    Name;
    IconUrl;
    LogoUrl;
    constructor(Name = null, IconUrl = null, LogoUrl = null) {
        this.Name = Name;
        this.IconUrl = IconUrl;
        this.LogoUrl = LogoUrl;
    }
}
export const nativeServicePortalBasicChangesJsonType = {
    kind: 'object', name: plans + 'ServicePortalBasicChanges', constructorParameters: true, disallow: true,
    members: [{ name: 'Name', type: string }, { name: 'IconUrl', type: string }, { name: 'LogoUrl', type: string }],
};
export class NativeServicePortalUserFieldChange {
    Type;
    FieldName;
    DisplayName;
    InternalName;
    DefaultValue;
    IsUnique;
    Rules;
    constructor(Type, FieldName = null, DisplayName = null, InternalName = null, DefaultValue = new NativeJsonElement(), IsUnique = null, Rules = null) {
        this.Type = Type;
        this.FieldName = FieldName;
        this.DisplayName = DisplayName;
        this.InternalName = InternalName;
        this.DefaultValue = DefaultValue;
        this.IsUnique = IsUnique;
        this.Rules = Rules;
    }
}
export const nativeServicePortalUserFieldChangeJsonType = {
    kind: 'object', name: plans + 'ServicePortalUserFieldChange', constructorParameters: true, disallow: true, members: [
        { name: 'Type', jsonName: 'type', type: string }, { name: 'FieldName', jsonName: 'fieldName', type: string },
        { name: 'DisplayName', jsonName: 'displayName', type: string }, { name: 'InternalName', jsonName: 'internalName', type: string },
        { name: 'DefaultValue', jsonName: 'defaultValue', type: { kind: 'json-element' }, ignore: 'default' },
        { name: 'IsUnique', jsonName: 'isUnique', type: { kind: 'boolean', nullable: true } }, { name: 'Rules', jsonName: 'rules', type: element },
    ],
};
export class NativeServicePortalUserFormChange {
    Key;
    Operation;
    FormId;
    Title;
    Requirement;
    Bindings;
    constructor(Key, Operation, FormId = null, Title = null, Requirement = null, Bindings = null) {
        this.Key = Key;
        this.Operation = Operation;
        this.FormId = FormId;
        this.Title = Title;
        this.Requirement = Requirement;
        this.Bindings = Bindings;
    }
}
export const nativeServicePortalUserFormChangeJsonType = {
    kind: 'object', name: plans + 'ServicePortalUserFormChange', constructorParameters: true, disallow: true, members: [
        { name: 'Key', jsonName: 'key', type: string }, { name: 'Operation', jsonName: 'operation', type: string },
        { name: 'FormId', jsonName: 'formId', type: string }, { name: 'Title', jsonName: 'title', type: string },
        { name: 'Requirement', jsonName: 'requirement', type: string }, { name: 'Bindings', jsonName: 'bindings', type: element },
    ],
};
/** Entire ServicePortalSections Source record. Bindings are code-side dependencies, never serialized record members. */
export class NativeServicePortalSections {
    Groups = null;
    Resources = null;
    View = null;
    UserViewId = null;
    UserFields = null;
    UserFieldDeletes = null;
    UserFieldDeletion = null;
    UserForms = null;
    ListForms = null;
    Permissions = null;
    DefaultGroupId = null;
    CustomCss = null;
    AppearanceSettings = null;
    Basic = null;
    RequiresUserFormWork = null;
    RefreshResources = false;
    #bindings;
    constructor(bindings, values = {}) {
        this.#bindings = bindings;
        Object.assign(this, values);
    }
    WithRecord(values) {
        const copy = new NativeServicePortalSections(this.#bindings, { ...this });
        return Object.assign(copy, n(values)());
    }
    /** Deferred, original tuple order: construct each Section before evaluating/serializing its supplied input. */
    static *OrderedRequests(sections, bindings) {
        const groupsSection = new NativeServicePortalGroupsSectionSchema(bindings.HashContext);
        const groups = sections?.Groups;
        yield ['groups', groupsSection, groups == null ? null : new NativeJsonElement(serializeNativeJson(groups, list(nativeServicePortalGroupChangeJsonType), 'context'), { maxDepth: resolveNativeJsonSerializerPolicy('context').maxDepth })];
        yield ['resources', new NativeServicePortalResourcesSectionSchema(bindings.HashContext), sections?.Resources ?? null];
        yield ['list-forms', new NativeServicePortalListFormsSectionSchema(bindings.HashContext), sections?.ListForms ?? null];
        yield ['permissions', new NativeServicePortalPermissionsSectionSchema(bindings.HashContext), sections?.Permissions ?? null];
        yield ['user-view', new NativeServicePortalUserViewSectionSchema(bindings.HashContext), sections?.View ?? null];
    }
    *Requests() {
        for (const [, section, input] of NativeServicePortalSections.OrderedRequests(this, this.#bindings))
            if (input !== null && input.valueKind !== 'Null')
                yield [section, input];
    }
    Validate(updating) {
        if (this.Basic !== null && (!updating || this.Basic.Name !== null) && blank(this.Basic.Name))
            invalid('A Portal name must be nonempty.');
        if (this.AppearanceSettings !== null && (this.AppearanceSettings.valueKind !== 'Object'
            || anyNativeListSequence(this.AppearanceSettings.enumerateObject(), property => (property.name !== 'appearance' && property.name !== 'navigator-menu') || property.value.valueKind !== 'Object')))
            invalid('Appearance settings accept only appearance and navigator-menu object patches.');
        if (this.Groups !== null && this.Groups.some(group => group !== null && group.ID === null && blank(group.Name)))
            invalid('A new Portal group requires a nonempty name.');
        if (this.Groups !== null && this.Groups.some(group => group !== null && group.ID === null && group.Description !== null && group.Description.length > 200))
            invalid('A new Portal group description must not exceed 200 characters.');
        if (this.DefaultGroupId !== null) {
            const target = this.DefaultGroupId;
            if (target.startsWith('ref:')) {
                if (blank(target.slice(4)) || this.Groups === null || this.Groups.filter(group => n(group).ID === null && n(group).Name === target.slice(4)).length !== 1)
                    invalid('DefaultGroupId ref:<name> must identify exactly one approved new group by its exact Name.');
            }
            else {
                const parsed = this.#bindings.Primitives.TryParseInt64InvariantNone(target);
                if (!parsed.Success || parsed.Value <= 0n)
                    invalid('DefaultGroupId must be a positive string ID or ref:<name> for an approved new group.');
            }
        }
        for (const [section, input] of this.Requests()) {
            // FromText/GetSchema precedes SerializeToElement of the one-entry dictionary, then Evaluate.
            const schema = compileNativeJsonSchemaRaw(section.GetSchema(updating));
            const text = serializeNativeJson(new Map([[section.Parameter, input]]), { kind: 'dictionary', value: { kind: 'json-element' }, comparer: 'ordinal' });
            if (!schema.evaluateHierarchyText(text).valid)
                invalid(`The approved Portal ${section.Parameter} configuration is invalid.`);
        }
        if (this.Resources?.valueKind === 'Object')
            validateNativeServicePortalResourceChanges(this.Resources, this.#bindings.Primitives);
    }
    ValidateGroupTargets(baseline) {
        if (this.Groups === null)
            return;
        const portal = baseline?.Portal;
        validateNativeServicePortalGroupTargets(this.Groups, portal?.Groups ?? [], this.#bindings.Primitives);
        for (const change of nativeListEnumerable(this.Groups))
            if (n(change).Delete) {
                if (n(change).ID === this.DefaultGroupId)
                    invalid('A group selected as the default cannot also be deleted.');
                const id = this.#bindings.Primitives.ParseInt64Invariant(n(change).ID);
                validateNativeServicePortalGroupRemoval(id, n(portal).DefaultGroupId, n(portal).Perms, this.#bindings.Primitives);
            }
    }
    ValidateDefaultGroup(baseline) {
        const target = this.DefaultGroupId;
        if (target === null || target.startsWith('ref:'))
            return;
        if (target !== '999999' && (baseline === null || !anyNativeListSequence(n(baseline.Portal).Groups, group => this.#bindings.Primitives.FormatInt64Invariant(n(group).ID) === target)))
            invalid('DefaultGroupId must identify a group in the fixed Portal baseline or an approved new group via ref:<name>.');
    }
    ResolveReferences(tree, node, requireSaved) {
        if (this.Resources === null || this.Resources.valueKind !== 'Object')
            return this;
        const resolved = n(NativeJsonDomNode.parse(this.Resources.getRawText(), undefined, {}, this.#bindings.HashContext)).asObject();
        const visit = (value) => {
            if (value instanceof NativeJsonDomArray) {
                for (const child of value)
                    visit(child);
                return;
            }
            if (!(value instanceof NativeJsonDomObject))
                return;
            const idValue = value.get('id');
            if (idValue instanceof NativeJsonDomValue) {
                const read = idValue.tryGetValue(nativeJsonDomTypes.string);
                if (read.success && n(read.value).startsWith('ref:')) {
                    const id = read.value;
                    const dependency = this.#bindings.Primitives.SingleOrDefault(n(tree).Nodes, candidate => {
                        if (n(candidate).Key !== id.slice(4))
                            return false;
                        const execution = n(node).ExecutionDependsOn, candidateId = n(candidate).NodeId;
                        return anyNativeListSequence(execution, value => value === candidateId);
                    })
                        ?? invalid('Portal resource references must identify an explicit execution dependency.');
                    const type = dependency.PlannerAgentType === 'DataListPlanAgent' ? 1
                        : dependency.PlannerAgentType === 'DocmentLibraryPlanAgent' ? 16
                            : dependency.PlannerAgentType === 'DashboardPlanAgent' ? 103 : invalid('Unsupported Portal resource dependency.');
                    const suppliedType = value.get('type');
                    if (suppliedType instanceof NativeJsonDomValue) {
                        const actualType = suppliedType.tryGetValue(nativeJsonDomTypes.int32);
                        if (!actualType.success || actualType.value !== type)
                            invalid('The Portal resource type differs from its approved dependency.');
                    }
                    if (value.get('type') === null)
                        value.set('type', NativeJsonDomNode.convertFromValue(type, nativeJsonDomTypes.int32));
                    if (value.get('title') === null)
                        value.set('title', NativeJsonDomNode.convertFromValue(dependency.Title, nativeJsonDomTypes.string));
                    if (requireSaved) {
                        const saved = this.#bindings.Primitives.TryGetSavedObject(n(n(tree.Revision).Execution).SavedObjects, dependency.NodeId);
                        if (!saved.Success || n(n(saved.Value).ObjectRef).Kind !== (type === 103 ? 'dashboard' : 'datalist'))
                            invalid('Save the approved Portal resource dependency before Portal execution.');
                        value.set('id', NativeJsonDomNode.convertFromValue(n(n(saved.Value).ObjectRef).Id, nativeJsonDomTypes.string));
                    }
                }
            }
            for (const [, child] of [...value])
                visit(child);
        };
        visit(resolved);
        return this.WithRecord(() => ({ Resources: this.#bindings.Primitives.SerializeJsonObjectToElement(resolved) }));
    }
    Normalize() {
        return this.WithRecord(() => ({ Resources: NativeServicePortalSections.Parse(this.Resources), View: NativeServicePortalSections.Parse(this.View),
            ListForms: NativeServicePortalSections.Parse(this.ListForms), Permissions: NativeServicePortalSections.Parse(this.Permissions),
            AppearanceSettings: NativeServicePortalSections.Parse(this.AppearanceSettings), UserFields: NativeServicePortalSections.Parse(this.UserFields),
            UserForms: NativeServicePortalSections.Parse(this.UserForms) }));
    }
    static Parse(value) {
        if (value === null || value.valueKind === 'Null')
            return null;
        return value.valueKind === 'String' ? deserializeNativeJson(value.getString(), { kind: 'json-element' }) : value;
    }
    static Schema(hashContext) {
        return n(NativeJsonDomNode.parse(nativeServicePortalSectionsSchemaText, undefined, {}, hashContext)).asObject();
    }
}
/** Exact directly reached ServicePortalGroupsContract validation members, independent of its still-separate Apply stage. */
export function validateNativeServicePortalGroupTargets(changes, existing, primitives) {
    const ids = new Set();
    for (const value of nativeListEnumerable(changes)) {
        const change = n(value), id = change.ID;
        if (id === null)
            continue;
        if (id === primitives.FormatInt64Invariant(999999n))
            invalid('The virtual All Users group cannot be changed or deleted.');
        if (ids.has(id))
            invalid('Duplicate Portal group target.');
        ids.add(id);
        if (!anyNativeListSequence(existing, group => n(group).ID > 0n && primitives.FormatInt64Invariant(n(group).ID) === id))
            invalid('The group ID must identify an existing group in this Portal.');
    }
}
export function validateNativeServicePortalGroupRemoval(id, defaultGroupId, permissions, primitives) {
    if (id === 999999n)
        invalid('The virtual All Users group cannot be deleted.');
    if (id === defaultGroupId)
        invalid('Change the default Portal group before deleting it.');
    if (anyNativeListSequence(permissions, row => n(row).PermType === 3 && n(row).PermObjID === primitives.FormatInt64Invariant(id)))
        invalid("Remove the group's Portal permission records before deleting it.");
}
/** Complete ResourceUpdate.Change and ReadChanges path reached by Sections.Validate. Other ResourceUpdate stages are not claimed here. */
export class NativeServicePortalResourceChange {
    Id;
    Type;
    Enabled;
    constructor(Id, Type, Enabled) {
        this.Id = Id;
        this.Type = Type;
        this.Enabled = Enabled;
    }
    get Collection() { return this.Type === 103 ? 'dashboards' : 'lists'; }
}
export function readNativeServicePortalResourceChanges(input, primitives) {
    const changes = input.tryGetProperty('changes');
    if (changes === undefined)
        return [];
    const seen = new Set(), result = [];
    for (const item of changes.enumerateArray()) {
        const id = item.getProperty('id').getString();
        // Preserve short circuiting: duplicate/blank IDs never read type, and type failure never reads enabled.
        if (blank(id) || seen.has(id))
            invalid('Portal resource changes require unique IDs and type 1, 16 or 103.');
        seen.add(id);
        const type = primitives.TryGetInt32(item.getProperty('type'));
        if (!type.Success || ![1, 16, 103].includes(type.Value))
            invalid('Portal resource changes require unique IDs and type 1, 16 or 103.');
        const change = new NativeServicePortalResourceChange(id, type.Value, item.getProperty('enabled').getBoolean());
        if (input.tryGetProperty(change.Collection) !== undefined)
            invalid(`Use resource changes or a full ${change.Collection} replacement, not both.`);
        if (!change.Enabled && n(id).startsWith('ref:'))
            invalid('Only enabling a resource can reference a newly saved dependency.');
        result.push(change);
    }
    return result;
}
export function validateNativeServicePortalResourceChanges(input, primitives) {
    readNativeServicePortalResourceChanges(input, primitives);
}
/** All sixteen Source fields, declaration order and original ignore annotations; no business dependency enters JSON metadata. */
export function createNativeServicePortalSectionsJsonType(deletionPlan) {
    const optional = (name, type) => ({ name, type, ignore: 'null' });
    return { kind: 'object', name: plans + 'ServicePortalSections', disallow: true, members: [
            { name: 'Groups', type: list(nativeServicePortalGroupChangeJsonType) }, { name: 'Resources', type: element }, { name: 'View', type: element },
            optional('UserViewId', string), optional('UserFields', element), optional('UserFieldDeletes', list(string)), optional('UserFieldDeletion', deletionPlan),
            optional('UserForms', element), optional('ListForms', element), optional('Permissions', element), optional('DefaultGroupId', string),
            optional('CustomCss', string), optional('AppearanceSettings', element), optional('Basic', nativeServicePortalBasicChangesJsonType),
            optional('RequiresUserFormWork', { kind: 'boolean', nullable: true }), { name: 'RefreshResources', type: boolean, ignore: 'default' },
        ] };
}
// Exact original strict-planner Schema literal is appended below, without a second schema definition.
export const nativeServicePortalSectionsSchemaText = "{\"type\":[\"object\",\"null\"],\"additionalProperties\":false,\"required\":[\"groups\",\"resources\",\"view\",\"defaultGroupId\",\"listForms\",\"permissions\",\"customCss\",\"appearanceSettings\",\"basic\",\"requiresUserFormWork\",\"userViewId\",\"userFields\",\"userFieldDeletes\",\"userForms\"],\"properties\":{\n  \"userViewId\":{\"type\":[\"string\",\"null\"],\"description\":\"Exact LayoutID of the existing PortalUser view being edited. Null only for native portal creation or an unchanged view.\"},\n  \"userFields\":{\"type\":[\"string\",\"null\"],\"description\":\"JSON-encoded array of field upserts: {type,fieldName?,displayName?,internalName?,defaultValue?,isUnique?,rules?}. FieldName targets an existing custom field of the same type. Omit it and provide displayName/internalName to create. Do not edit system fields.\"},\n  \"userFieldDeletes\":{\"type\":[\"array\",\"null\"],\"items\":{\"type\":\"string\"},\"description\":\"Exact FieldIDs of existing custom fields explicitly requested for deletion. Engine derives reference cleanup.\"},\n  \"userForms\":{\"type\":[\"string\",\"null\"],\"description\":\"JSON-encoded ordered array of {key,operation,formId?,title?,requirement?,bindings?}. operation is upsert, copy or delete. Copy requires the exact source form LayoutID as formId and a unique new title; omit requirement and bindings. Existing forms use exact LayoutID; omit formId for a new custom form. For Portal creation, use formId:default as the first operation to customize the native default form. For bindings use {add|edit|view:{opentype?,modalsize?}}. Place replacement form/binding before deletion.\"},\n  \"requiresUserFormWork\":{\"type\":\"boolean\",\"description\":\"True when the plan requires model work on a PortalUser form or its bindings, including creation, editing or deletion. False when the approved sections fully describe the operation. Business-list routing in listForms does not count.\"},\n  \"basic\":{\"type\":\"object\",\"additionalProperties\":false,\"required\":[\"name\",\"iconUrl\",\"logoUrl\"],\"properties\":{\n    \"name\":{\"type\":[\"string\",\"null\"],\"description\":\"Exact user-confirmed Portal name on creation or rename; otherwise null.\"},\n    \"iconUrl\":{\"type\":[\"string\",\"null\"],\"description\":\"Inspected Portal icon URL; null preserves, empty clears.\"},\n    \"logoUrl\":{\"type\":[\"string\",\"null\"],\"description\":\"Inspected Portal logo URL; null preserves, empty clears.\"}\n  }},\n  \"appearanceSettings\":{\"type\":[\"string\",\"null\"],\"description\":\"JSON-encoded Portal.Settings patch containing only changed appearance (header) and/or navigator-menu (layout and styles) fields. Use the Portal settings schema. Null preserves both. Menu entries belong in resources.menus.\"},\n  \"customCss\":{\"type\":[\"string\",\"null\"],\"description\":\"Complete final CSS text for Portal.Settings.customcss, without Markdown fences. Null preserves current CSS; an empty string clears it.\"},\n  \"defaultGroupId\":{\"type\":[\"string\",\"null\"],\"description\":\"Default group choice: existing Portal group ID, 999999 (All Users), or ref:<exact Name> for exactly one new group in groups. Null preserves the current/default value. Engine saves new groups before assigning the default; never generate group IDs.\"},\n  \"groups\":{\"type\":[\"array\",\"null\"],\"description\":\"Approved additions, edits or explicit deletions. Use ID:null for additions and queried IDs for edits or deletions. Null preserves all groups.\",\"items\":{\"anyOf\":[{\n    \"type\":\"object\",\"additionalProperties\":false,\"required\":[\"ID\",\"Name\",\"Description\"],\"properties\":{\n      \"ID\":{\"type\":[\"string\",\"null\"]},\"Name\":{\"type\":[\"string\",\"null\"]},\"Description\":{\"type\":[\"string\",\"null\"]}\n    }},{\"type\":\"object\",\"additionalProperties\":false,\"required\":[\"ID\",\"delete\"],\"properties\":{\n      \"ID\":{\"type\":\"string\"},\"delete\":{\"type\":\"boolean\",\"const\":true}\n    }}]}},\n  \"listForms\":{\"type\":[\"string\",\"null\"],\"description\":\"JSON-encoded array of {listId,forms:[{type:add|edit|view,id:default or same-list form ID,opentype:{open:current|modal|slide|new,size:-1|0|1|2|3}}]}. Only requested actions change. Null preserves routing.\"},\n  \"permissions\":{\"type\":[\"string\",\"null\"],\"description\":\"JSON-encoded permission array: existing {ID or ItemID+PermObjID,Perm?,Ext?:{views:[same-list view IDs]}}, first grant {ItemID,PermObjID,Perm,Ext?}, or deletion {ID,delete:true}. Prefer list/group pairs from the full Portal permission baseline. Engine retains positive IDs and assigns IDs to new or zero-ID rows; never invent IDs. Native bits: Read/Access=1, Write=2, Manage=4, New=8, Edit=16, Delete=32, Export=64, Import=128; Portal UI all=249. Perm is the final mask. Compute partial changes from the baseline and preserve unrelated bits; Perm=0 clears. Ext-only omits Perm. Ext.views excludes forms/default. Null preserves.\"},\n  \"resources\":{\"type\":[\"string\",\"null\"],\"description\":\"JSON-encoded Portal resource change. For each requested update toggle use {changes:[{id,type:1|16|103,enabled:true|false}]}. Map application inventory List to 1, Document to 16, and Dashboard (page) to 103, regardless of inventory type numbers. Use lists/dashboards arrays only for explicit full replacement or creation. Supply a full menus tree only for an explicit menu change. Null preserves; {} requests Context defaults on creation. Use ref:<key> only for declared execution dependencies.\"},\n  \"view\":{\"type\":[\"string\",\"null\"],\"description\":\"JSON-encoded PortalUser view patch. layout sets display columns; query sets selectable filter fields. Each supplied array replaces that array in order; omit either to retain it. Use FieldName or ref:<InternalName> for an approved new field. Null preserves the view. Field definitions, view/field identities, sort/filter and permissions cannot change.\"}\n}}";
