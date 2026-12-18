import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomValue as Val, nativeJsonDomTypes, nativeListObject as n, concatNativeListSequence as concat, mapNativeListSequence as select, NativeListFieldRuleConfiguration, hasNativeConfiguredListFieldMetadata, singleNativeDataListField, requiredNativeConfiguredListFieldString as requiredString, requiredNativeConfiguredListFieldValue as requiredValue, ensureNativeConfiguredListFieldTypeChange, applyNativeConfiguredListFieldMetadata, validateNativeConfiguredListFieldConstraints, getNextNativeDataListFieldIndex, createNativeDataListFieldName, ensureNativeDataListFieldCreatePlaceholder, isProtectedNativeDataListField, datePickerMode, validateNativeNewLookupSource, rejectDirectFieldLookupFilter, validateFieldLookupRebind } from '../core/index.js';
import { nativeChildRequired, nativeChildArgument } from './native-child-errors.js';
import { validateNativeDataListFieldRulesAsync } from './native-field-rules.js';
import { configureNativeListDatePickerDefault } from './native-list-date-picker-default.js';
import { nativeFieldLookupError, resolveNativeFieldLookupRules } from './native-list-field-lookup.js';
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
const invalidOperation = (message) => { throw new NativeChildRuntimeError('InvalidOperationException', message); };
/** Original internal ConfigureOne parameter metadata; its cancellation default remains an actual CLR value binding. */
export const nativeListConfigureOneParameters = [
    { Name: 'list', ClrType: 'Akmii.AIBuilder.Engine.Context.DataListDefinition', Description: null, Optional: false },
    { Name: 'reservedFields', ClrType: 'System.Collections.Generic.IReadOnlyList<Akmii.AIBuilder.Engine.Context.DataListFieldDefinition>', Description: null, Optional: false },
    { Name: 'fieldName', ClrType: 'System.String', Description: null, Optional: false },
    { Name: 'type', ClrType: 'System.String', Description: 'Exact field control Type.', Optional: false },
    { Name: 'displayName', ClrType: 'System.String', Description: 'Editable display name.', Optional: true, DefaultValue: null },
    { Name: 'internalName', ClrType: 'System.String', Description: 'Editable unique internal field name.', Optional: true, DefaultValue: null },
    { Name: 'defaultValue', ClrType: 'System.Nullable<System.Text.Json.JsonElement>', Description: 'Editable default value.', Optional: true, DefaultValue: null },
    { Name: 'isUnique', ClrType: 'System.Nullable<System.Boolean>', Description: 'Editable uniqueness flag.', Optional: true, DefaultValue: null },
    { Name: 'rules', ClrType: 'System.Nullable<System.Text.Json.JsonElement>', Description: 'Editable Rules object.', Optional: true, DefaultValue: null },
    { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true },
];
/** Entire original independent ConfigureOne/ConfigurePortalFields owning chain. */
export class NativeListFieldConfigure {
    Services;
    constructor(Services) {
        this.Services = Services;
    }
    async GetOrCreateAsync(existingField, requestedType, ct) {
        if (existingField !== null)
            return Node.parse(this.Services.SerializeDefaultField(existingField), undefined, {}, this.Services.HashContext)?.asObject() ?? invalid('Existing List field is invalid.');
        const document = await this.Services.ResourceCatalog.GetAsync(`samples/datalist/field/${requestedType ?? ''}/default.json`, ['datalist/field'], ct);
        if (document === null)
            invalidOperation(`Default sample for Data List field Type '${requestedType ?? ''}' is unavailable.`);
        const field = Node.parse(document.Content, undefined, {}, this.Services.HashContext)?.asObject() ?? invalid(`Default sample '${document.RelativePath}' must be a JSON object.`);
        if ((field.get('Type')?.getValue(nativeJsonDomTypes.string) ?? null) !== requestedType)
            invalid(`Default sample '${document.RelativePath}' does not match Type '${requestedType ?? ''}'.`);
        field.set('FieldID', Val.create(this.Services.IdGenerator.NextStringId(), nativeJsonDomTypes.string, undefined, field.hashContext));
        field.set('DefaultValue', null);
        return field;
    }
    async CreateTypeChangedFieldAsync(existing, targetType, ct) {
        const document = await this.Services.ResourceCatalog.GetAsync(`samples/datalist/field/${targetType ?? ''}/default.json`, ['datalist/field'], ct);
        if (document === null)
            invalidOperation(`Default sample for Data List field Type '${targetType ?? ''}' is unavailable.`);
        const replacement = Node.parse(document.Content, undefined, {}, this.Services.HashContext)?.asObject() ?? invalid(`Default sample '${document.RelativePath}' must be a JSON object.`);
        if ((replacement.get('Type')?.getValue(nativeJsonDomTypes.string) ?? null) !== targetType)
            invalid(`Default sample '${document.RelativePath}' does not match Type '${targetType ?? ''}'.`);
        for (const identity of ['FieldID', 'FieldName', 'InternalName', 'DisplayName', 'IsUnique', 'IsSystem'])
            replacement.set(identity, existing.get(identity)?.deepClone() ?? null);
        return replacement;
    }
    async ConfigurePortalFieldsAsync(list, changes, ct) {
        for (const value of n(changes)) {
            const change = n(value), existing = change.FieldName === null ? null : singleNativeDataListField(n(list).Fields, field => field.FieldName === change.FieldName);
            if (change.FieldName !== null && (existing === null || isProtectedNativeDataListField(existing, n(list.ListInfo).Type)))
                invalid('A PortalUser field update must target an existing custom field.');
            if (existing !== null && existing.Type !== change.Type)
                invalid('Changing a PortalUser field type is not supported.');
            const defaultValue = change.DefaultValue.valueKind === 'Undefined' ? null : change.DefaultValue;
            const result = await this.ConfigureOneAsync(list, [], change.FieldName, change.Type, change.DisplayName, change.InternalName, defaultValue, change.IsUnique, change.Rules, ct);
            list = result.Definition;
        }
        return list;
    }
    async ConfigureOneAsync(list, reservedFields, fieldName, type, displayName = null, internalName = null, defaultValue = null, isUnique = null, rules = null, ct) {
        nativeChildRequired(type, 'type');
        type = trimBuilderWhitespace(n(type));
        if (!hasNativeConfiguredListFieldMetadata(type) && type !== 'calculated-column')
            nativeChildArgument(`Unsupported Data List field Type '${type}'.`, 'type');
        const existingField = isBuilderWhitespace(fieldName ?? '') ? null : singleNativeDataListField(n(list).Fields, field => field.FieldName === trimBuilderWhitespace(n(fieldName)));
        if (!isBuilderWhitespace(fieldName ?? '') && existingField === null)
            nativeChildArgument(`Data List field '${fieldName ?? ''}' does not exist.`, 'fieldName');
        const isCreate = existingField === null;
        if (!isCreate && internalName !== null)
            invalidOperation('InternalName is immutable after a Data List field is created.');
        if (isCreate && (displayName === null || internalName === null))
            nativeChildArgument('Creating a Data List field requires displayName and internalName.');
        if (isCreate && type === 'lookup')
            validateNativeNewLookupSource(rules);
        let field = await this.GetOrCreateAsync(existingField, type, ct);
        if (isCreate)
            this.Services.Rules.NormalizeRules(field, true);
        const isSystemField = !isCreate && field.get('IsSystem')?.getValue(nativeJsonDomTypes.boolean) === true, isSystemTitle = isSystemField && field.get('FieldName')?.getValue(nativeJsonDomTypes.string) === 'Title';
        if (isSystemField && !isSystemTitle)
            invalidOperation('System-defined Data List fields cannot be edited.');
        if (isSystemTitle && isUnique !== null)
            invalidOperation('System Title field permits only DisplayName, Type, DefaultValue, and Rules updates.');
        const originalType = requiredString(field, 'Type');
        ensureNativeConfiguredListFieldTypeChange(originalType, type, field);
        if (originalType !== type)
            field = await this.CreateTypeChangedFieldAsync(field, type, ct);
        if (displayName !== null)
            field.set('DisplayName', Val.create(requiredValue(displayName, 'displayName'), nativeJsonDomTypes.string, undefined, field.hashContext));
        if (isCreate && internalName !== null)
            field.set('InternalName', Val.create(requiredValue(internalName, 'internalName'), nativeJsonDomTypes.string, undefined, field.hashContext));
        if (defaultValue !== null) {
            const normalizedDefault = this.Services.Rules.NormalizeDefaultValue(type, defaultValue);
            field.set('DefaultValue', Node.parse(normalizedDefault.getRawText(), undefined, {}, this.Services.HashContext));
        }
        if (isUnique !== null)
            field.set('IsUnique', Val.create(isUnique, nativeJsonDomTypes.boolean, undefined, field.hashContext));
        if (rules !== null) {
            let requestedRules = rules;
            if (requestedRules.valueKind !== 'Object')
                nativeChildArgument('rules must be a JSON object.', 'rules');
            if (type === 'lookup')
                rejectDirectFieldLookupFilter(requestedRules, nativeFieldLookupError(type));
            if (!isCreate && originalType === type && type === 'radio' && (requestedRules.tryGetProperty('choices') !== undefined || requestedRules.tryGetProperty('show_color') !== undefined)) {
                const colorRules = n(Node.parse(requestedRules.getRawText(), undefined, {}, this.Services.HashContext)).asObject();
                for (const property of ['choices', 'show_color'])
                    if (!colorRules.containsKey(property)) {
                        const original = n(existingField).Rules.tryGetProperty(property);
                        if (original !== undefined)
                            colorRules.set(property, Node.parse(original.getRawText(), undefined, {}, this.Services.HashContext));
                    }
                requestedRules = this.Services.SerializeDefaultNodeToElement(colorRules);
            }
            const normalizedRules = this.Services.Rules.NormalizeRequestedRules(type, requestedRules, isCreate);
            const changes = n(Node.parse(normalizedRules.getRawText(), undefined, {}, this.Services.HashContext)).asObject();
            let appliedRules = changes, validationRules = normalizedRules;
            if (!isCreate && originalType === type) {
                const original = field.get('Rules');
                appliedRules = original instanceof Obj ? original.deepClone().asObject() : new Obj(undefined, undefined, this.Services.HashContext);
                this.Services.Rules.MergeRules(appliedRules, changes);
                if (type === 'lookup')
                    validateFieldLookupRebind(appliedRules, original instanceof Obj ? original : null, changes, requestedRules, nativeFieldLookupError(type));
                validationRules = this.Services.SerializeDefaultNodeToElement(appliedRules);
            }
            const sampleRules = this.Services.SerializeContextNodeToElement(field.get('Rules'));
            await validateNativeDataListFieldRulesAsync(this.Services.ResourceCatalog, type, validationRules, ct, sampleRules, false, !isCreate && originalType === type ? n(existingField).Rules : null, this.Services.HashContext);
            await resolveNativeFieldLookupRules(type, appliedRules, isCreate || originalType !== type ? null : requestedRules, this.Services.DataLists, ct);
            field.set('Rules', appliedRules);
            if (isCreate || originalType !== type)
                this.Services.Rules.NormalizeRules(field, isCreate);
        }
        if (isCreate)
            ensureNativeDataListFieldCreatePlaceholder(type, requiredString(field, 'DisplayName'), n(field.get('Rules')).asObject());
        if (type === 'datepicker') {
            const dateRules = n(field.get('Rules')).asObject();
            const modeSupplied = rules?.tryGetProperty(datePickerMode) !== undefined;
            if (isCreate || modeSupplied || (defaultValue !== null && dateRules.containsKey(datePickerMode))) {
                const date = await configureNativeListDatePickerDefault(dateRules, defaultValue, isCreate && !modeSupplied, this.Services, this.Services.UtcNow ?? (() => new Date().toISOString()), ct);
                if (date === null)
                    field.remove('DefaultValue');
                else
                    field.set('DefaultValue', Val.create(date.getString(), nativeJsonDomTypes.string, undefined, field.hashContext));
            }
        }
        if (isCreate || originalType !== type || rules !== null && rules.tryGetProperty('show_color') !== undefined)
            applyNativeConfiguredListFieldMetadata(field);
        if (isCreate) {
            const fieldType = requiredString(field, 'FieldType');
            const identities = select(concat(n(list).Fields, reservedFields), item => ({ FieldType: n(item).FieldType, FieldIndex: item.FieldIndex, IsSystem: item.IsSystem, FieldName: item.FieldName }));
            const fieldIndex = getNextNativeDataListFieldIndex(identities, fieldType);
            field.set('FieldIndex', Val.create(fieldIndex, nativeJsonDomTypes.int32, undefined, field.hashContext));
            field.set('FieldName', Val.create(createNativeDataListFieldName(fieldType, fieldIndex), nativeJsonDomTypes.string, undefined, field.hashContext));
        }
        const existingFields = [...select(n(list).Fields, item => this.Services.SerializeDefaultFieldToElement(item))];
        validateNativeConfiguredListFieldConstraints(existingFields, field, this.Services.HashContext);
        const configured = this.Services.DeserializeDefaultFieldFromNode(field) ?? invalid('Configured Data List field is invalid.');
        const updated = { ...list, Fields: isCreate ? [...n(list.Fields), configured] : [...select(list.Fields, item => n(item).FieldId === configured.FieldId ? configured : item)] };
        return { Field: configured, Definition: updated };
    }
}
