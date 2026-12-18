import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeJsonValueError } from '../../../contracts/provider-json.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value, nativeJsonDomTypes } from '../../native-json-dom.js';
import { normalizeNativeDataListFieldRules } from '../../data-list-metadata-json.js';
import { normalizeCompleteNativeFormReportFilterKeys } from './native-settings.js';
import { applyCompleteNativeFormReportDefaultViewDetail } from './native-view-support.js';
import { nativeFormReportNotNull as n, nativeFormReportSource as source, nativeFormReportSingle as single } from './native-update-support.js';
const argument = (message) => { throw new NativeJsonValueError('ArgumentException', message); };
const str = (value) => Value.create(value, nativeJsonDomTypes.string);
const read = (value) => value?.getValue('System.String') ?? null;
export function requiredCompleteNativeFormReportMutation(value, name) {
    const property = value.tryGetProperty(name);
    return property?.valueKind === 'String' && !isBuilderWhitespace(property.getString()) ? property.getString() : argument(`Mutation requires non-empty '${name}'.`);
}
export function allowCompleteNativeFormReportMutation(value, names) {
    if (value.valueKind !== 'Object')
        argument(`Supply only supported properties: ${names.join(', ')}.`);
    let any = false;
    for (const _property of value.enumerateObject()) {
        any = true;
        break;
    }
    if (!any)
        argument(`Supply only supported properties: ${names.join(', ')}.`);
    for (const property of value.enumerateObject())
        if (!names.includes(property.name))
            argument(`Supply only supported properties: ${names.join(', ')}.`);
}
export function findCompleteNativeFormReportMutationField(fields, key) {
    const result = single([...fields].filter((field) => field instanceof Obj), field => read(field.get('Key')) === key);
    return result ?? argument(`Report field '${key ?? ''}' does not exist.`);
}
function mutateFilter(settings, operation, kind, hashContext) {
    const current = settings.get('Filters'), filters = current instanceof Arr ? current : new Arr(undefined, undefined, hashContext);
    if (current === null)
        settings.set('Filters', filters);
    function* conditions() {
        for (const condition of filters)
            if (condition instanceof Obj) {
                yield condition;
                const children = condition.get('conditions');
                if (children instanceof Arr)
                    for (const child of children)
                        if (child instanceof Obj)
                            yield child;
            }
    }
    const existing = (key) => single(conditions(), condition => read(condition.get('key')) === key) ?? argument(`Filter condition '${key}' does not exist.`);
    if (kind === 'addFilter') {
        const parent = operation.tryGetProperty('parentKey');
        let target = filters;
        if (parent !== undefined) {
            const children = existing(requiredCompleteNativeFormReportMutation(operation, 'parentKey')).get('conditions');
            target = children instanceof Arr ? children : argument('parentKey must identify an existing condition group.');
        }
        const condition = n(Node.parse(operation.getProperty('condition').getRawText(), undefined, {}, hashContext)).asObject();
        if (parent !== undefined && condition.containsKey('conditions'))
            argument('Nested condition groups are unsupported.');
        const key = condition.get('key');
        if (key instanceof Value)
            for (const item of conditions())
                if (read(item.get('key')) === key.getValue('System.String'))
                    argument('A new filter cannot reuse an existing condition key.');
        target.add(condition);
    }
    else {
        const condition = existing(requiredCompleteNativeFormReportMutation(operation, 'conditionKey'));
        if (kind === 'removeFilter')
            n(condition.parent).asArray().remove(condition);
        else {
            const properties = operation.getProperty('properties');
            allowCompleteNativeFormReportMutation(properties, ['pre', 'left', 'op', 'right']);
            for (const property of properties.enumerateObject())
                condition.set(property.name, Node.parse(property.value.getRawText(), undefined, {}, hashContext));
        }
    }
}
/** Complete original ordered mutation loop. GUID requests relay to the same actual shared Parse/New producer. */
export function* applyCompleteNativeFormReportMutations(original, operations, hashContext, serializeDefaultNodeToElement) {
    const settings = n(Node.parse(n(original.FormReport).Settings, undefined, {}, hashContext)).asObject(), fields = n(settings.get('Fields')).asArray();
    let candidate = original, settingsChanged = false;
    const changed = new Set(), rebuilt = new Set(), added = new Set();
    const allowed = { updateMetadata: ['properties'], renameField: ['key', 'name'], updateField: ['key', 'properties'], addField: ['field'], removeField: ['key'],
        reorderFields: ['keys'], setFilters: ['filters'], addFilter: ['condition', 'parentKey'], updateFilter: ['conditionKey', 'properties'], removeFilter: ['conditionKey'], setSubList: ['subListId'], removeView: ['layoutId'] };
    for (const operation of operations.enumerateArray()) {
        const kind = requiredCompleteNativeFormReportMutation(operation, 'kind'), names = Object.hasOwn(allowed, kind) ? allowed[kind] : undefined;
        if (names === undefined)
            argument(`Unknown Form Report mutation '${kind}'.`);
        allowCompleteNativeFormReportMutation(operation, ['kind', ...names]);
        if (kind === 'updateMetadata') {
            const properties = operation.getProperty('properties');
            allowCompleteNativeFormReportMutation(properties, ['name', 'description', 'allowViewDetails']);
            let info = candidate.FormReport, list = candidate.ListInfo;
            if (properties.tryGetProperty('name') !== undefined) {
                const name = requiredCompleteNativeFormReportMutation(properties, 'name');
                info = { ...n(info), Name: name };
                list = { ...n(list), Title: name };
            }
            const description = properties.tryGetProperty('description');
            if (description !== undefined) {
                const text = description.getString() ?? argument('Description must be a string.');
                info = { ...n(info), Description: text };
                list = { ...n(list), Description: text };
            }
            const details = properties.tryGetProperty('allowViewDetails');
            if (details !== undefined) {
                const enabled = details.getBoolean(), attributes = n(Node.parse(n(info).Attr, undefined, {}, hashContext)).asObject();
                attributes.set('isViewDetail', Value.create(enabled, nativeJsonDomTypes.boolean));
                const layout = n(Node.parse(n(list).LayoutView.getRawText(), undefined, {}, hashContext)).asObject();
                layout.set('isViewDetail', Value.create(enabled, nativeJsonDomTypes.boolean));
                info = { ...n(info), Attr: attributes.toJsonString() };
                list = { ...n(list), LayoutView: serializeDefaultNodeToElement(layout) };
                candidate = { ...candidate, Views: applyCompleteNativeFormReportDefaultViewDetail(candidate.Views, enabled, hashContext) };
            }
            candidate = { ...candidate, FormReport: info, ListInfo: list };
            continue;
        }
        if (kind === 'removeView') {
            const id = requiredCompleteNativeFormReportMutation(operation, 'layoutId');
            if (!source(candidate.Views).some(view => n(view).LayoutId === id))
                argument(`View '${id}' does not exist.`);
            candidate = { ...candidate, Views: source(candidate.Views).filter(view => n(view).LayoutId !== id) };
            continue;
        }
        settingsChanged = true;
        switch (kind) {
            case 'renameField':
            case 'updateField': {
                const key = requiredCompleteNativeFormReportMutation(operation, 'key'), field = findCompleteNativeFormReportMutationField(fields, key);
                if (kind === 'renameField')
                    field.set('Label', str(requiredCompleteNativeFormReportMutation(operation, 'name')));
                else {
                    const properties = operation.getProperty('properties');
                    allowCompleteNativeFormReportMutation(properties, ['Label', 'L_Type', 'Rules']);
                    for (const property of properties.enumerateObject()) {
                        const rules = property.name === 'Rules' && property.value.valueKind === 'Object' ? field.get('Rules') : null;
                        if (rules instanceof Obj)
                            for (const rule of property.value.enumerateObject())
                                rules.set(rule.name, Node.parse(rule.value.getRawText(), undefined, {}, hashContext));
                        else
                            field.set(property.name, Node.parse(property.value.getRawText(), undefined, {}, hashContext));
                    }
                    if (properties.tryGetProperty('L_Type') !== undefined || properties.tryGetProperty('Rules') !== undefined)
                        rebuilt.add(key);
                }
                changed.add(key);
                break;
            }
            case 'addField': {
                const field = n(Node.parse(operation.getProperty('field').getRawText(), undefined, {}, hashContext)).asObject(), key = read(field.get('Key')) ?? argument('A new field requires its authoritative Key.');
                if ([...fields].some(item => read(item?.get('Key') ?? null) === key))
                    argument(`Field '${key}' already exists.`);
                fields.add(field);
                added.add(key);
                changed.add(key);
                rebuilt.add(key);
                break;
            }
            case 'removeField': {
                const key = requiredCompleteNativeFormReportMutation(operation, 'key');
                if (key === 'FormID')
                    argument('The required Form ID field cannot be removed.');
                fields.remove(findCompleteNativeFormReportMutationField(fields, key));
                changed.add(key);
                break;
            }
            case 'reorderFields': {
                const keys = [...operation.getProperty('keys').enumerateArray()].map(item => item.getString());
                if (keys.length !== fields.count || new Set(keys).size !== keys.length)
                    argument('reorderFields must contain every current field Key exactly once.');
                const ordered = keys.map(key => findCompleteNativeFormReportMutationField(fields, key).deepClone());
                fields.clear();
                for (const field of ordered)
                    fields.add(field);
                break;
            }
            case 'setFilters': {
                const filters = operation.getProperty('filters');
                if (filters.valueKind === 'Null')
                    settings.remove('Filters');
                else
                    settings.set('Filters', Node.parse(filters.getRawText(), undefined, {}, hashContext));
                yield* normalizeCompleteNativeFormReportFilterKeys(settings);
                break;
            }
            case 'addFilter':
            case 'updateFilter':
            case 'removeFilter':
                mutateFilter(settings, operation, kind, hashContext);
                yield* normalizeCompleteNativeFormReportFilterKeys(settings);
                break;
            case 'setSubList':
                settings.set('SubListID', str(operation.getProperty('subListId').getString()));
                break;
        }
    }
    return { Candidate: candidate, Settings: settings, Fields: fields, Changed: changed, Rebuilt: rebuilt, Added: added, SettingsChanged: settingsChanged };
}
/** Full original backing field projection, preserving Title and every retained physical identity. */
export function projectCompleteNativeFormReportMutationFields(original, built, fields, changed, rebuilt) {
    const projected = [];
    for (const item of source(original))
        if (n(item).FieldName === 'Title') {
            if (rebuilt.has('RequestTitle'))
                projected.push(single(source(built), field => n(field).FieldName === 'Title', true));
            else {
                const title = changed.has('RequestTitle') ? single([...fields].filter((field) => field instanceof Obj), field => read(field.get('Key')) === 'RequestTitle') : null;
                projected.push(title ? { ...n(item), DisplayName: read(n(title.get('Label'))) } : item);
            }
        }
    for (const field of fields) {
        const key = n(n(field).get('Key')).getValue('System.String');
        if (key === 'RequestTitle')
            continue;
        const previous = single(source(original), item => n(item).InternalName === key);
        let next = rebuilt.has(key) ? single(source(built), item => n(item).InternalName === key, true)
            : changed.has(key) ? { ...n(previous), DisplayName: read(n(findCompleteNativeFormReportMutationField(fields, key).get('Label'))) } : previous;
        if (previous !== null && n(next).FieldType !== previous.FieldType)
            argument(`Field '${key ?? ''}' cannot change its physical storage family in place.`);
        if (previous !== null && rebuilt.has(key))
            next = { ...previous, Type: n(next).Type, DisplayName: n(next).DisplayName, Rules: normalizeNativeDataListFieldRules(n(next).Rules) };
        projected.push(next);
    }
    return projected;
}
