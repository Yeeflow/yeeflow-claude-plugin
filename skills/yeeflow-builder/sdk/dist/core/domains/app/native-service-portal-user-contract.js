import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomNode, NativeJsonDomObject, NativeJsonDomArray, NativeJsonDomValue, nativeJsonDomTypes } from '../../native-json-dom.js';
import { nativeListObject as n, nativeListEnumerable as source, anyNativeListSequence } from '../list/native-definition-projection.js';
import { resolveNativeDataListLayoutFieldName } from '../list/native-field-references.js';
import { bindNativeDataListViewDescriptor } from '../list/native-default-view-fields.js';
import { NativeDataListFormBindings } from '../list/native-form-bindings.js';
import { validateNativeDataListFormReferences } from '../list/native-form-definition-validator.js';
function argument(message) { throw new NativeChildRuntimeError('ArgumentException', message); }
function invalid(message, inner) {
    const error = new NativeChildRuntimeError('InvalidDataException', message);
    if (inner !== undefined)
        error.cause = inner;
    throw error;
}
const blank = (value) => value === null || isBuilderWhitespace(value);
function* objects(values) {
    for (const value of values)
        if (value instanceof NativeJsonDomObject)
            yield value;
}
const stringNode = (value) => NativeJsonDomValue.create(value, nativeJsonDomTypes.string);
/** Entire ServicePortalUserContract.cs, including infrastructure creation, descriptor binding, form binding and validation. */
export class NativeServicePortalUserContract {
    HashContext;
    Primitives;
    static SamplePath = 'samples/app/service-portal/portal-user.json';
    constructor(HashContext, Primitives) {
        this.HashContext = HashContext;
        this.Primitives = Primitives;
    }
    Create(sample, portalId, appId, ids) {
        const users = n(sample).deepClone().asObject(), list = n(users.get('List')).asObject();
        list.set('ListID', stringNode(portalId));
        list.set('Title', stringNode(`__external_portal_user-${this.Primitives.NewGuidN()}__`));
        const ext = new NativeJsonDomObject(undefined, undefined, this.HashContext);
        ext.set('id', NativeJsonDomValue.create(this.Primitives.ParseInt64Invariant(portalId), nativeJsonDomTypes.int64));
        list.set('ExtPortal', ext);
        // Construct the original ordinal dictionary before walking Fields; Add semantics are supplied by that actual dictionary.
        const fieldIds = this.Primitives.CreateOrdinalStringDictionary();
        for (const field of objects(n(users.get('Fields')).asArray())) {
            const oldId = n(field.get('FieldID')).getValue(nativeJsonDomTypes.string);
            const id = n(oldId).startsWith('-') ? oldId : n(ids).NextStringId();
            // The original dictionary is populated incrementally, before this field's ID is mutated.
            // Its mutating IDictionary Add is a BCL operation, never a generated-ID business callback.
            fieldIds.Add(oldId, id);
            field.set('FieldID', stringNode(id));
            if (!oldId.startsWith('-')) {
                field.set('AppID', NativeJsonDomValue.create(appId, nativeJsonDomTypes.int32));
                field.set('ListID', stringNode(portalId));
            }
        }
        const view = n(n(users.get('Layouts')).get(0)).asObject();
        view.set('LayoutID', stringNode(n(ids).NextStringId()));
        for (const column of objects(n(n(view.get('LayoutView')).get('layout')).asArray())) {
            const key = n(column.get('FieldID')).getValue(nativeJsonDomTypes.string);
            column.set('FieldID', stringNode(fieldIds.Get(key)));
        }
        for (const query of objects(n(n(view.get('LayoutView')).get('query')).asArray())) {
            const key = n(query.get('ID')).getValue(nativeJsonDomTypes.string);
            query.set('ID', stringNode(fieldIds.Get(key)));
        }
        const formId = n(ids).NextStringId();
        list.set('LayoutView', this.Primitives.SerializeInitialBindings({ add: formId, edit: formId, view: formId,
            opentype: { view: 'slide' }, modalsize: { add: 2, edit: 2, view: 2 } }));
        return users;
    }
    Apply(users, supplied, creating = true) {
        if (!(supplied instanceof NativeJsonDomObject))
            argument('PortalUser must be an object.');
        if (anyNativeListSequence(supplied, pair => pair[0] !== 'LayoutView'))
            argument('The PortalUser view patch accepts only LayoutView.');
        const fields = this.Primitives.ToDictionaryOrdinal(objects(n(n(users).get('Fields')).asArray()), field => n(field.get('FieldName')).getValue(nativeJsonDomTypes.string));
        const layouts = users.get('Layouts'), first = layouts instanceof NativeJsonDomArray && layouts.count > 0 ? layouts.getAt(0) : null;
        const candidate = first?.get('LayoutView'), layoutView = candidate instanceof NativeJsonDomObject ? candidate : null;
        const previousView = layoutView?.deepClone().asObject() ?? null;
        const suppliedView = supplied.tryGetPropertyValue('LayoutView');
        if (suppliedView.found) {
            const patch = suppliedView.value;
            if (!(patch instanceof NativeJsonDomObject) || anyNativeListSequence(patch, pair => pair[0] !== 'layout' && pair[0] !== 'query'))
                argument('PortalUser.LayoutView accepts only layout and query changes.');
            for (const [name, value] of patch) {
                if (!(value instanceof NativeJsonDomArray))
                    argument(`PortalUser.LayoutView.${name} must be an array.`);
                if (layoutView === null)
                    argument('PortalUser has no editable view.');
                layoutView.set(name, value.deepClone());
            }
        }
        let typedFields = null;
        for (const collection of ['layout', 'query']) {
            const changedView = supplied.get('LayoutView'), replaced = changedView instanceof NativeJsonDomObject && changedView.containsKey(collection);
            const descriptors = layoutView?.get(collection);
            if (!(descriptors instanceof NativeJsonDomArray))
                continue;
            let order = 0;
            const mobilePositions = new Set();
            for (const item of descriptors) {
                order = (order + 1) | 0;
                if (!replaced)
                    continue;
                if (!(item instanceof NativeJsonDomObject))
                    argument(`PortalUser.LayoutView.${collection} must reference existing FieldNames.`);
                const nameValue = item.get('FieldName');
                if (!(nameValue instanceof NativeJsonDomValue))
                    argument(`PortalUser.LayoutView.${collection} must reference existing FieldNames.`);
                const readName = nameValue.tryGetValue(nativeJsonDomTypes.string);
                if (!readName.success)
                    argument(`PortalUser.LayoutView.${collection} must reference existing FieldNames.`);
                const name = readName.value, lookup = fields.TryGetValue(name);
                if (!lookup.found)
                    argument(`PortalUser.LayoutView.${collection} must reference existing FieldNames.`);
                const field = n(lookup.value), labelKey = collection === 'layout' ? 'DisplayName' : 'Name';
                const old = previousView?.get(collection);
                const original = old instanceof NativeJsonDomArray
                    ? this.Primitives.SingleOrDefault(objects(old), entry => (entry.get('FieldName')?.toString() ?? null) === name) : null;
                if (!creating && original !== null) {
                    for (const [key, value] of original)
                        if (!item.containsKey(key))
                            item.set(key, value?.deepClone() ?? null);
                    continue;
                }
                if (item.get(labelKey) === null)
                    item.set(labelKey, n(field.get('DisplayName')).deepClone());
                if (typedFields === null)
                    typedFields = this.Primitives.DeserializeFields(n(users.get('Fields')));
                const referencedField = resolveNativeDataListLayoutFieldName(name, typedFields, false);
                bindNativeDataListViewDescriptor(item, referencedField, collection === 'query');
                if (collection === 'layout') {
                    if (item.get('Show') === null)
                        item.set('Show', NativeJsonDomValue.create(true, nativeJsonDomTypes.boolean));
                    if (item.get('Order') === null)
                        item.set('Order', NativeJsonDomValue.create(order, nativeJsonDomTypes.int32));
                    if (item.get('Mobile') === null)
                        item.set('Mobile', NativeJsonDomValue.create(0, nativeJsonDomTypes.int32));
                    const mobile = item.get('Mobile');
                    if (!(mobile instanceof NativeJsonDomValue))
                        argument('Mobile must be 0 or a unique position 1–5.');
                    const parsed = mobile.tryGetValue(nativeJsonDomTypes.int32), position = parsed.value;
                    if (!parsed.success || position < 0 || position > 5 || position > 0 && mobilePositions.has(position))
                        argument('Mobile must be 0 or a unique position 1–5.');
                    if (position > 0)
                        mobilePositions.add(position);
                }
                else {
                    item.set('Rules', n(field.get('Rules')).deepClone());
                    item.set('InternalName', n(field.get('InternalName')).deepClone());
                }
            }
        }
    }
    BindForm(list, formId, bindings) {
        if (bindings === null || bindings.valueKind === 'Null')
            return list;
        if (bindings.valueKind !== 'Object')
            invalid('PortalUser form bindings must be an object.');
        const display = NativeJsonDomNode.parse(n(list).LayoutView.getRawText(), undefined, {}, this.HashContext)?.asObject()
            ?? new NativeJsonDomObject(undefined, undefined, this.HashContext);
        try {
            for (const action of bindings.enumerateObject()) {
                if (action.value.valueKind !== 'Object')
                    argument('PortalUser form bindings must contain action objects.');
                let openType = null, modalSize = null;
                for (const option of action.value.enumerateObject()) {
                    if (option.name === 'opentype' || option.name === 'modalsize') {
                        const existing = display.get(option.name), previous = existing instanceof NativeJsonDomObject ? existing.get(action.name) : null;
                        if (previous !== null && NativeJsonDomNode.deepEquals(previous, NativeJsonDomNode.parse(option.value.getRawText(), undefined, {}, this.HashContext)))
                            continue;
                    }
                    if (option.name === 'opentype' && option.value.valueKind === 'String')
                        openType = option.value.getString();
                    else if (option.name === 'modalsize' && option.value.valueKind === 'Number') {
                        const parsed = this.Primitives.TryGetInt32(option.value);
                        if (!parsed.Success)
                            argument('Unsupported form display option or value.');
                        modalSize = parsed.Value;
                    }
                    else
                        argument('Unsupported form display option or value.');
                }
                NativeDataListFormBindings.Apply(display, action.name, formId, openType, modalSize, false);
            }
        }
        catch (error) {
            if (!this.Primitives.ExceptionIs(error, 'ArgumentException'))
                throw error;
            invalid(this.Primitives.ExceptionMessage(error), error);
        }
        return { ...list, LayoutView: this.Primitives.SerializeJsonObjectToElement(display) };
    }
    Validate(users, portalId, requireForms) {
        if (n(users).List === null) {
            if (n(users.Fields).length !== 0 || n(users.Layouts).length !== 0 || n(users.Forms).length !== 0)
                invalid('/PortalUser/List is required for a populated user package.');
            return;
        }
        const list = n(users.List);
        if (blank(list.ListId) || list.ListId !== portalId || list.Type !== 128 || list.Flags !== 2 || list.Status !== 1
            || blank(list.Title) || !n(list.Title).startsWith('__external_portal_user-') || !n(list.Title).endsWith('__')
            || !list.IsVerRecord || list.HasComment || !list.IsItemPerm || list.IsBreakInherit !== false)
            invalid('/PortalUser/List must use the portal identity and fixed Type 128 settings.');
        const requiredFields = ['Name_CN', 'SPAccount', 'Email', 'Photo', 'LastLoginTime', 'ListDataID', 'CreatedBy', 'ModifiedBy', 'Created', 'Modified'];
        if (this.Primitives.Count(users.Fields, field => n(field).IsSystem) !== requiredFields.length
            || requiredFields.some(name => !anyNativeListSequence(users.Fields, field => n(field).IsSystem && n(field).FieldName === name))
            || anyNativeListSequence(users.Fields, field => blank(n(field).FieldId) || n(field).IsSystem && n(field).IsUnique || blank(n(field).DisplayName)))
            invalid('/PortalUser/Fields must preserve the complete sample system-field set.');
        if (anyNativeListSequence(users.Fields, field => n(field).Rules.valueKind !== 'Object')
            || new Set([...source(users.Fields)].map(field => n(field).FieldId)).size !== n(users.Fields).length)
            invalid('/PortalUser/Fields requires unique FieldIDs and object Rules.');
        const layout = n(users.Layouts).length === 1 ? users.Layouts[0] : null;
        if (layout == null || layout.Type !== 0 || layout.IsDefault || layout.IsItemPerm)
            invalid('/PortalUser/Layouts requires exactly one Type 0 view with IsDefault=false and IsItemPerm=false.');
        const ext = layout.Ext1;
        if (blank(layout.LayoutId) || ext === null || ext.valueKind !== 'Object' || [...ext.enumerateObject()].length !== 2)
            invalid('/PortalUser/Layouts requires a LayoutID and fixed displayStyle=1, ShowTable=true.');
        const style = ext.tryGetProperty('displayStyle');
        if (style === undefined)
            invalid('/PortalUser/Layouts requires a LayoutID and fixed displayStyle=1, ShowTable=true.');
        const parsedStyle = this.Primitives.TryGetInt32(style);
        if (!parsedStyle.Success || parsedStyle.Value !== 1)
            invalid('/PortalUser/Layouts requires a LayoutID and fixed displayStyle=1, ShowTable=true.');
        const showTable = ext.tryGetProperty('ShowTable');
        if (showTable === undefined || showTable.valueKind !== 'True')
            invalid('/PortalUser/Layouts requires a LayoutID and fixed displayStyle=1, ShowTable=true.');
        const view = layout.LayoutView;
        if (view.valueKind !== 'Object' || anyNativeListSequence(view.enumerateObject(), property => !['layout', 'query', 'sort', 'filter'].includes(property.name)))
            invalid('/PortalUser/Layouts/LayoutView supports layout, query, sort and filter only.');
        for (const name of ['layout', 'query', 'sort', 'filter']) {
            const values = view.tryGetProperty(name);
            if (values === undefined || values.valueKind !== 'Array')
                invalid(`/PortalUser/Layouts/LayoutView/${name} must be an array.`);
        }
        const fields = this.Primitives.ToDictionaryOrdinal(source(users.Fields), field => n(field).FieldName);
        if (view.getProperty('sort').getArrayLength() !== 0 || view.getProperty('filter').getArrayLength() !== 0)
            invalid('PortalUser sort and filter must remain fixed empty arrays.');
        const mobilePositions = new Set();
        for (const collection of ['layout', 'query'])
            for (const descriptor of view.getProperty(collection).enumerateArray()) {
                if (descriptor.valueKind !== 'Object')
                    invalid('/PortalUser/Layouts contains an unknown field reference.');
                const name = descriptor.tryGetProperty('FieldName');
                if (name === undefined || name.valueKind !== 'String')
                    invalid('/PortalUser/Layouts contains an unknown field reference.');
                const read = fields.TryGetValue(name.getString());
                if (!read.found)
                    invalid('/PortalUser/Layouts contains an unknown field reference.');
                const id = descriptor.tryGetProperty(collection === 'layout' ? 'FieldID' : 'ID');
                if (id === undefined || id.valueKind !== 'String' || id.getString() !== n(read.value).FieldId)
                    invalid('/PortalUser/Layouts contains an unknown field reference.');
                if (collection === 'layout') {
                    const mobile = descriptor.tryGetProperty('Mobile');
                    if (mobile !== undefined) {
                        const parsed = this.Primitives.TryGetInt32(mobile), position = parsed.Value;
                        if (!parsed.Success || position < 0 || position > 5 || position > 0 && mobilePositions.has(position))
                            invalid('/PortalUser/Layouts Mobile must be 0 or a unique position 1–5.');
                        if (position > 0)
                            mobilePositions.add(position);
                    }
                }
            }
        try {
            NativeDataListFormBindings.ValidateRequired(list.LayoutView);
            validateNativeDataListFormReferences(list, users.Forms);
            if (requireForms && n(users.Forms).length === 0)
                invalid('/PortalUser/Forms must contain the completed default form before saving.');
        }
        catch (error) {
            if (!this.Primitives.ExceptionIs(error, 'AIExecutionStateException'))
                throw error;
            invalid(this.Primitives.ExceptionMessage(error), error);
        }
    }
}
