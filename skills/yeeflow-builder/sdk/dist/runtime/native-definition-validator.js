import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeJsonDomNode as Node, nativeListObject as n, nativeListEnumerable as source, changedNativeListDefinitionValue as changed, validateNativeDataListInfo, validateNativeListFieldIdentities, isNativePlatformBuiltInListField, singleNativeDataListField, validateNativeListFlowMappings, validateNativeListNotifications, validateNativeListPublicForms, validateNativeCompletedListWorkflowAssociations, nativeListNotificationMetadata, nativeListTriggerBindings, nativeListFormBindingsChanged, nativeListReminderMetadataJsonType, nativeListTriggerBindingJsonType, nativeDataListInfoDefinitionJsonType, nativeDataListFieldDefinitionJsonType, nativeListFlowMappingInfoJsonType, nativeDataListPublicFormInfoJsonType, nativeDataListLayoutDefinitionJsonType, validateAllNativeDataListForms, validateNativeDataListFormReferencesByIds, getNativeDataListFormIds, validateAllNativeDataListLayouts, sameNativeDefaultViews, requireUniqueNativeListFields } from '../core/index.js';
import { validateNativeDataListFieldRulesAsync } from './native-field-rules.js';
const type = (clrType, jsonType) => ({ clrType, jsonType });
const array = (name, item) => type(`System.Collections.Generic.IReadOnlyList<${name}>`, { kind: 'array', element: item });
const infoType = type('Akmii.AIBuilder.Engine.Context.DataListInfoDefinition', nativeDataListInfoDefinitionJsonType);
const fieldsType = array('Akmii.AIBuilder.Engine.Context.DataListFieldDefinition', nativeDataListFieldDefinitionJsonType);
const mappingsType = array('Akmii.AIBuilder.Engine.Context.ListFlowMappingInfo', nativeListFlowMappingInfoJsonType);
const publicFormsType = array('Akmii.AIBuilder.Engine.Context.DataListPublicFormInfo', nativeDataListPublicFormInfoJsonType);
const layoutsType = array('Akmii.AIBuilder.Engine.Context.DataListLayoutDefinition', nativeDataListLayoutDefinitionJsonType);
const reminderMetadataType = array('DataListDefinitionValidator.ReminderMetadata', nativeListReminderMetadataJsonType);
const triggerBindingsType = array('DataListDefinitionValidator.TriggerBinding', nativeListTriggerBindingJsonType);
/** Full Source change-scoped validation. Caller supplies metadata for its complete Workflow collection, preserving the unique converter. */
export class NativeDataListDefinitionValidator {
    WorkflowCollectionType;
    Globalization;
    HashContext;
    constructor(WorkflowCollectionType, Globalization, HashContext) {
        this.WorkflowCollectionType = WorkflowCollectionType;
        this.Globalization = Globalization;
        this.HashContext = HashContext;
    }
    Changed(current, previous, metadata) {
        return changed(current, previous, metadata, this.HashContext);
    }
    async ValidateAsync(definition, resourceCatalog, cancellationToken, baseline = null, requireExactlyOneDefault = true) {
        if (definition === null)
            throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'definition')", null, 'definition');
        if (resourceCatalog === null)
            throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'catalog')", null, 'catalog');
        if (baseline !== null && (n(definition.ListInfo).ListId !== n(baseline.ListInfo).ListId || n(definition.ListInfo).Type !== n(baseline.ListInfo).Type))
            throw new NativeChildRuntimeError('AIExecutionStateException', 'An existing Data List must retain its ListID and Type.', 'AI_EXECUTION_INVALID_STATE');
        if (this.Changed(definition.ListInfo, baseline?.ListInfo ?? null, infoType))
            validateNativeDataListInfo(definition.ListInfo, baseline?.ListInfo ?? null);
        if (this.Changed(definition.Fields, baseline?.Fields ?? null, fieldsType))
            await this.ValidateFieldsAsync(definition.Fields, n(definition.ListInfo).Type, resourceCatalog, cancellationToken, baseline?.Fields ?? null);
        const workflowsChanged = this.Changed(definition.Workflows, baseline?.Workflows ?? null, this.WorkflowCollectionType) || this.Changed(definition.ListFlowMappings, baseline?.ListFlowMappings ?? null, mappingsType);
        if (workflowsChanged)
            validateNativeListFlowMappings(definition.ListFlowMappings, definition.Workflows);
        if (this.Changed(nativeListNotificationMetadata(definition.Notifications), baseline === null ? null : nativeListNotificationMetadata(baseline.Notifications), reminderMetadataType))
            validateNativeListNotifications(definition.Notifications, definition.ListFlowMappings, this.Globalization);
        if (this.Changed(definition.PublicForms, baseline?.PublicForms ?? null, publicFormsType))
            validateNativeListPublicForms(definition.PublicForms);
        if (workflowsChanged || this.Changed(nativeListTriggerBindings(definition.Notifications), baseline === null ? null : nativeListTriggerBindings(baseline.Notifications), triggerBindingsType))
            validateNativeCompletedListWorkflowAssociations(definition.ListFlowMappings, definition.Workflows, definition.Notifications);
        if (this.Changed(definition.Forms, baseline?.Forms ?? null, layoutsType) || nativeListFormBindingsChanged(n(definition.ListInfo), baseline?.ListInfo ?? null, this.HashContext)) {
            validateAllNativeDataListForms(definition.Forms, baseline?.Forms);
            validateNativeDataListFormReferencesByIds(n(definition.ListInfo), getNativeDataListFormIds(definition), baseline?.ListInfo ?? null);
        }
        if (this.Changed(definition.Layouts, baseline?.Layouts ?? null, layoutsType)) {
            const listType = n(definition.ListInfo).Type, savedViews = listType === 128 ? null : baseline?.Layouts;
            validateAllNativeDataListLayouts(definition.Layouts, listType, requireExactlyOneDefault && !sameNativeDefaultViews(definition.Layouts, savedViews), savedViews);
        }
    }
    async ValidateFieldsAsync(fields, listType, resourceCatalog, cancellationToken, baseline = null, resultingFields) {
        if (fields === null)
            throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'fields')", null, 'fields');
        if (resourceCatalog === null)
            throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'catalog')", null, 'catalog');
        validateNativeListFieldIdentities(fields, listType === 128 ? baseline : null, this.HashContext);
        const completeFields = resultingFields ?? fields;
        requireUniqueNativeListFields(completeFields, field => field.FieldId, 'FieldID');
        requireUniqueNativeListFields(completeFields, field => field.FieldName, 'FieldName');
        requireUniqueNativeListFields(completeFields, field => field.InternalName, 'InternalName');
        for (const value of source(fields)) {
            const field = n(value);
            if (field.Rules.valueKind !== 'Object' || isNativePlatformBuiltInListField(listType, field))
                continue;
            const previous = baseline === null ? null : singleNativeDataListField(baseline, old => old.FieldId === field.FieldId && old.Type === field.Type);
            if (previous?.Rules.valueKind === 'Object' && Node.deepEquals(Node.parse(previous.Rules.getRawText(), undefined, {}, this.HashContext), Node.parse(field.Rules.getRawText(), undefined, {}, this.HashContext)))
                continue;
            await validateNativeDataListFieldRulesAsync(resourceCatalog, field.Type, field.Rules, cancellationToken, null, true, previous?.Rules ?? null, this.HashContext);
        }
    }
}
