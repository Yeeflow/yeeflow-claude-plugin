import { nativeListRemindRuleInfoJsonType } from './native-definition.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { NativeJsonElement } from '../../native-json-element.js';
import { NativeJsonParseError } from '../../../contracts/provider-json.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { ordinalIgnoreCaseKey } from '../../../contracts/ordinal.js';
import { nativeListObject, nativeListEnumerable } from './native-definition-projection.js';
import { NativeJsonDomNode, nativeJsonDomTypes } from '../../native-json-dom.js';
import { resolveNativeJsonSerializerPolicy } from '../../native-json-serializer.js';
import { nativeDataListFieldDefinitionJsonType } from './native-field-definition.js';
import { singleNativeDataListField } from './native-default-view-fields.js';
/** Complete original DataListObjectValidation.IsProtectedField, shared with deletion planning. */
export function isProtectedNativeDataListField(field, listType) {
    return isNativePlatformBuiltInListField(listType, field) || ['Title', 'ListDataID', 'Created', 'Modified', 'CreatedBy', 'ModifiedBy'].includes(field.FieldName ?? '') || nativeListObject(field.FieldId).startsWith('-');
}
function invalidState(message) { throw new NativeChildRuntimeError('AIExecutionStateException', message, 'AI_EXECUTION_INVALID_STATE'); }
function notNull(value, name) {
    if (value === null)
        throw new NativeChildRuntimeError('ArgumentNullException', `Value cannot be null. (Parameter '${name}')`, null, name);
    return value;
}
export function requireNativeListDefinitionText(value, path) { if (isBuilderWhitespace(value ?? ''))
    invalidState(`${path} is required.`); }
export function validateNativeListNotifications(notifications, listFlowMappings, numbers, savedNotifications, hashContext) {
    const values = notNull(notifications, 'notifications'), mappings = new Map();
    for (const value of listFlowMappings ?? []) {
        const mapping = nativeListObject(value);
        if (mappings.has(mapping.ID))
            throw new NativeChildRuntimeError('ArgumentException', `An item with the same key has already been added. Key: ${numbers.FormatCurrentCultureInt64(mapping.ID)}`);
        mappings.set(mapping.ID, mapping);
    }
    const savedById = new Map();
    for (const value of savedNotifications ?? []) {
        const saved = nativeListObject(value);
        if (savedById.has(saved.ID))
            throw new NativeChildRuntimeError('ArgumentException', `An item with the same key has already been added. Key: ${numbers.FormatCurrentCultureInt64(saved.ID)}`);
        savedById.set(saved.ID, saved);
    }
    const ids = new Set();
    for (const [index, value] of values.entries()) {
        const notification = value ?? invalidState(`notifications[${index}] is required.`), path = `notifications[${index}]`;
        if (notification.ID <= 0n || ids.has(notification.ID))
            invalidState(`${path}.ID must be unique and positive.`);
        ids.add(notification.ID);
        const saved = savedById.get(notification.ID);
        if (saved && !changedNativeListDefinitionValue(notification, saved, {
            clrType: nativeListRemindRuleInfoJsonType.name, jsonType: nativeListRemindRuleInfoJsonType,
        }, hashContext))
            continue;
        requireNativeListDefinitionText(notification.Title, `${path}.Title`);
        const hasCategoryId = notification.CategoryID !== null && notification.CategoryID !== 0n, isWorkflowTrigger = notification.CategoryID !== null && notification.CategoryID > 1n;
        if (hasCategoryId && !isWorkflowTrigger)
            invalidState(`${path}.CategoryID must be omitted (or legacy 0) for a normal reminder or greater than 1 for a workflow trigger notification. ID=${numbers.FormatCurrentCultureInt64(notification.ID)}, Title='${notification.Title ?? ''}', CategoryID=${notification.CategoryID === null ? '' : numbers.FormatCurrentCultureInt64(notification.CategoryID)}.`);
        if (notification.SendType === 16 && !isWorkflowTrigger)
            invalidState(`${path}.CategoryID must reference a ListFlowMapping for SendType 16. ID=${numbers.FormatCurrentCultureInt64(notification.ID)}, Title='${notification.Title ?? ''}', CategoryID=${notification.CategoryID === null ? 'null' : notification.CategoryID}.`);
        if (isWorkflowTrigger) {
            if (!mappings.has(notification.CategoryID))
                invalidState(`${path}.CategoryID must reference an existing ListFlowMapping ID.`);
            if (notification.SendType !== 16)
                invalidState(`${path}.SendType must be 16 for a workflow trigger notification.`);
            if (![1, 3, 4].includes(notification.Type))
                invalidState(`${path}.Type must be 1, 3, or 4 for a workflow trigger notification.`);
        }
        else if (![1, 2, 4, 8].includes(notification.SendType))
            invalidState(`${path}.SendType must be 1, 2, 4, or 8.`);
        if (notification.Type < 1 || notification.Type > 5)
            invalidState(`${path}.Type must be from 1 to 5.`);
        if (!isWorkflowTrigger && notification.From !== '' && notification.From !== '0') {
            const sender = numbers.TryParseInvariantInt64NumberStylesNone(notification.From);
            if (sender === null || sender <= 0n)
                invalidState(`${path}.From must be empty, '0', or a positive mail-setting ID.`);
        }
        if (notification.Status !== 0 && notification.Status !== 1)
            invalidState(`${path}.Status must be 0 or 1.`);
    }
}
export function validateNativeListFlowMappings(mappings, workflows) {
    notNull(mappings, 'mappings');
    notNull(workflows, 'workflows');
    const workflowsByKey = new Map(), workflowIds = new Set();
    for (const value of workflows) {
        const workflow = nativeListObject(value);
        requireNativeListDefinitionText(workflow.Key, 'workflows[].Key');
        const key = ordinalIgnoreCaseKey(workflow.Key);
        if (workflowsByKey.has(key))
            invalidState(`workflows contains duplicate Key '${workflow.Key ?? ''}'.`);
        workflowsByKey.set(key, workflow);
        if (!isBuilderWhitespace(workflow.Id ?? '')) {
            if (workflowIds.has(workflow.Id))
                invalidState('workflows must contain unique id values.');
            workflowIds.add(workflow.Id);
        }
    }
    const mappingIds = new Set(), mappingKeys = new Set();
    for (const [index, value] of mappings.entries()) {
        const mapping = value ?? invalidState(`listFlowMappings[${index}] is required.`), path = `listFlowMappings[${index}]`;
        if (mapping.ID <= 0n || mappingIds.has(mapping.ID))
            invalidState(`${path}.ID must be a unique positive value.`);
        mappingIds.add(mapping.ID);
        requireNativeListDefinitionText(mapping.Title, `${path}.Title`);
        requireNativeListDefinitionText(mapping.DefKey, `${path}.DefKey`);
        const key = ordinalIgnoreCaseKey(mapping.DefKey);
        if (mappingKeys.has(key))
            invalidState(`${path}.DefKey must be unique.`);
        mappingKeys.add(key);
        const workflow = workflowsByKey.get(key);
        if (workflow === undefined)
            invalidState(`${path}.DefKey must reference a workflow Key in workflows.`);
        requireNativeListDefinitionText(workflow.Name, `workflows[${mapping.DefKey ?? ''}].Name`);
        if (workflow.DefinitionJson === null)
            invalidState(`workflows[${mapping.DefKey ?? ''}].definitionJson is required.`);
        if (workflow.WorkflowType !== 1)
            invalidState(`workflows[${mapping.DefKey ?? ''}].workflowType must be 1 for a Data List workflow.`);
        try {
            if (mapping.Setting === null)
                throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'json')", null, 'json');
            if (new NativeJsonElement(mapping.Setting).valueKind !== 'Object')
                invalidState(`${path}.Setting must be a JSON object string.`);
        }
        catch (error) {
            if (!(error instanceof NativeJsonParseError))
                throw error;
            invalidState(`${path}.Setting must be valid JSON: ${error.message}`);
        }
    }
}
export function validateNativeListPublicForms(publicForms, requireConfiguredResource = true) {
    const forms = notNull(publicForms, 'publicForms'), ids = new Set(), names = new Set();
    for (const [index, value] of forms.entries()) {
        const form = value ?? invalidState(`publicForms[${index}] is required.`), path = `publicForms[${index}]`;
        if (form.ID <= 0n || ids.has(form.ID))
            invalidState(`${path}.ID must be a unique positive value.`);
        ids.add(form.ID);
        requireNativeListDefinitionText(form.Name, `${path}.Name`);
        const name = ordinalIgnoreCaseKey(form.Name);
        if (names.has(name))
            invalidState(`${path}.Name must be unique.`);
        names.add(name);
        if (form.Type !== 0)
            invalidState(`${path}.Type must be 0 for a Data List Public Form.`);
        if (form.Status < 0 || form.Status > 2)
            invalidState(`${path}.Status must be 0 (unpublished), 1 (Disabled), or 2 (Enabled).`);
        if (form.Ext.valueKind !== 'Object')
            invalidState(`${path}.Ext must be a JSON object.`);
        if (form.Resource.valueKind !== 'Object')
            invalidState(`${path}.Resource must be a JSON object.`);
        if (requireConfiguredResource && form.Resource.tryGetProperty('children')?.valueKind !== 'Array')
            invalidState(`${path}.Resource.children must be an array after the Public Form is generated.`);
    }
}
export function validateNativeCompletedListWorkflowAssociations(mappings, workflows, notifications) {
    const byKey = new Map();
    // foreach uses the original null-reference boundary rather than a LINQ null-source boundary.
    for (const value of nativeListObject(mappings)) {
        const mapping = nativeListObject(value);
        if (mapping.DefKey === null)
            throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'key')", null, 'key');
        const key = ordinalIgnoreCaseKey(mapping.DefKey);
        if (byKey.has(key))
            invalidState(`Workflow key '${mapping.DefKey}' must be referenced by only one ListFlowMapping.`);
        byKey.set(key, mapping);
    }
    for (const value of nativeListObject(workflows)) {
        const workflow = nativeListObject(value);
        if (workflow.Key === null)
            throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'key')", null, 'key');
        if (!byKey.has(ordinalIgnoreCaseKey(workflow.Key)))
            invalidState(`Workflow '${workflow.Key}' must be referenced by exactly one ListFlowMapping.`);
    }
    for (const value of nativeListObject(mappings)) {
        const mapping = nativeListObject(value);
        const triggers = [...nativeListEnumerable(notifications)].filter(notification => nativeListObject(notification).CategoryID === mapping.ID);
        if (triggers.some(trigger => nativeListObject(trigger).Status !== 0 && nativeListObject(trigger).Status !== 1))
            invalidState(`Workflow-trigger notifications for '${mapping.DefKey ?? ''}' must have Status 0 or 1.`);
    }
    for (const value of nativeListObject(workflows)) {
        const workflow = nativeListObject(value);
        if (isBuilderWhitespace(workflow.Id ?? ''))
            invalidState(`Workflow '${workflow.Key ?? ''}' must have a persisted ID.`);
    }
}
export function inferNativeListConditionGroup(op) {
    if (op === 'isNull' || op === 'isNotNull')
        return 'general';
    const value = nativeListObject(op);
    if (value.startsWith('s.') || ['startWith', 'endWith', 'contains', 'notContains'].includes(value))
        return 'string';
    if (value.startsWith('n.'))
        return 'number';
    if (value.startsWith('b.'))
        return 'boolean';
    if (value.startsWith('dt.'))
        return 'datetime';
    return '';
}
export const nativeListDefinitionComparisonOptions = Object.freeze({ ...resolveNativeJsonSerializerPolicy('context'), defaultIgnoreCondition: 'when-writing-default' });
export function changedNativeListDefinitionValue(current, previous, type, hashContext) {
    const comparisonType = { ...type, serializerOptions: nativeListDefinitionComparisonOptions };
    return !NativeJsonDomNode.deepEquals(NativeJsonDomNode.serializeToNode(current, comparisonType, hashContext), NativeJsonDomNode.serializeToNode(previous, comparisonType, hashContext));
}
export function nativeListFormBinding(layout, action) {
    return layout.valueKind === 'Object' ? layout.tryGetProperty(action) ?? null : null;
}
export function nativeListFormBindingsChanged(current, previous, hashContext) {
    return previous === null || ['add', 'edit', 'view'].some(action => changedNativeListDefinitionValue(nativeListFormBinding(nativeListObject(current).LayoutView, action), nativeListFormBinding(previous.LayoutView, action), { ...nativeJsonDomTypes.element, jsonType: { kind: 'json-element', nullable: true } }, hashContext));
}
const long = { kind: 'int64' }, int = { kind: 'int32' }, text = { kind: 'string' };
const triggerMembers = [{ name: 'Id', type: long }, { name: 'CategoryId', type: { ...long, nullable: true } }, ...['Type', 'SendType', 'Status'].map(name => ({ name, type: int }))];
export const nativeListTriggerBindingJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.DataList.DataListDefinitionValidator+TriggerBinding', constructorParameters: true, members: triggerMembers };
export const nativeListReminderMetadataJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.Tools.BuiltIn.DataList.DataListDefinitionValidator+ReminderMetadata', constructorParameters: true, members: [
        triggerMembers[0], { name: 'Title', type: text }, ...triggerMembers.slice(1, 4), ...['From', 'Subject', 'Content'].map(name => ({ name, type: text })), triggerMembers[4],
    ] };
export function nativeListNotificationMetadata(notifications) {
    return [...nativeListEnumerable(notifications)].sort((left, right) => left === null ? right === null ? 0 : -1 : right === null ? 1 : left.ID < right.ID ? -1 : left.ID > right.ID ? 1 : 0)
        .map(notification => notification === null ? null : { Id: notification.ID, Title: notification.Title, CategoryId: notification.CategoryID, Type: notification.Type,
        SendType: notification.SendType, From: notification.From, Subject: notification.Subject, Content: notification.Content, Status: notification.Status });
}
export function nativeListTriggerBindings(notifications) {
    return [...nativeListEnumerable(notifications)].filter(value => value !== null && value.CategoryID !== null && value.CategoryID > 1n).map(nativeListObject)
        .sort((left, right) => left.ID < right.ID ? -1 : left.ID > right.ID ? 1 : 0)
        .map(notification => ({ Id: notification.ID, CategoryId: notification.CategoryID, Type: notification.Type, SendType: notification.SendType, Status: notification.Status }));
}
export function isNativePlatformBuiltInListField(listType, field) {
    return nativeListObject(field).IsSystem || listType === 16 && ['Title', 'ParentID', 'Type', 'FileSize', 'Extension', 'UniqueName', 'FileInfo', 'ListDataID', 'CreatedBy', 'ModifiedBy', 'Created', 'Modified'].includes(field.InternalName ?? '');
}
export function requireUniqueNativeListFields(fields, selector, property) {
    const groups = new Map();
    for (const value of nativeListEnumerable(fields)) {
        const key = selector(nativeListObject(value)), normalized = key === null ? null : ordinalIgnoreCaseKey(key), group = groups.get(normalized);
        if (group === undefined)
            groups.set(normalized, { key, count: 1 });
        else
            group.count++;
    }
    const duplicate = [...groups.values()].find(group => group.count > 1)?.key ?? null;
    if (duplicate !== null)
        invalidState(`fields[].${property} must be unique; duplicate value '${duplicate}' was found.`);
}
export function validateNativeListFieldIdentities(fields, portalUserBaseline, hashContext) {
    const values = notNull(fields, 'fields');
    for (const [index, value] of values.entries()) {
        const field = value ?? invalidState(`fields[${index}] is required.`);
        for (const [property, text] of [['Type', field.Type], ['DisplayName', field.DisplayName], ['FieldID', field.FieldId], ['FieldName', field.FieldName], ['FieldType', field.FieldType], ['InternalName', field.InternalName]])
            requireNativeListDefinitionText(text, `fields[${index}].${property}`);
        if (field.Rules.valueKind !== 'Object') {
            const previous = portalUserBaseline === null ? null : singleNativeDataListField(portalUserBaseline, old => old.FieldId === field.FieldId);
            if (previous === null || changedNativeListDefinitionValue(field, previous, { clrType: 'Akmii.AIBuilder.Engine.Context.DataListFieldDefinition', jsonType: nativeDataListFieldDefinitionJsonType }, hashContext))
                invalidState(`fields[${index}].Rules must be a JSON object.`);
        }
    }
}
