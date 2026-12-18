import { isProtectedNativeDataListField, nativeListObject as n, findNativeListDefinitionReference, validateNativeDataListInfo, validateNativeDataListLayout, validateAllNativeDataListForms, validateNativeListNotifications, validateNativeListPublicForms, validateNativeListFlowMappings } from '../core/index.js';
import { NativeDataListDefinitionValidator } from './native-definition-validator.js';
import { nativeChildArgument } from './native-child-errors.js';
import { isBuilderWhitespace } from '../contracts/text.js';
export function ensureNativeListWorkflowBundleRetainsIdentity(bundle, saved) {
    const nextTriggerIds = new Set((bundle.Triggers ?? []).map(trigger => n(trigger).ID));
    if (n(saved.Workflow).Id !== n(bundle.Workflow).Id || n(saved.Mapping).DefKey !== n(bundle.Mapping).DefKey
        || (saved.Triggers ?? []).some(trigger => !nextTriggerIds.has(n(trigger).ID)))
        nativeChildArgument('Retain Workflow identities and existing triggers. Deletion requires separate approval.');
}
/** Every original object-scoped entry delegates to the complete unique native hard validators. */
export class NativeDataListObjectValidation {
    DefinitionValidator;
    Regex;
    constructor(DefinitionValidator, Regex) {
        this.DefinitionValidator = DefinitionValidator;
        this.Regex = Regex;
    }
    IsProtectedField(field, listType) {
        return isProtectedNativeDataListField(field, listType);
    }
    EnsureNoReferences(definition, identities) {
        const path = findNativeListDefinitionReference(definition, identities, '', this.Regex);
        if (path !== null)
            nativeChildArgument(`The object is still referenced at '${path}'. Update or remove that dependency first.`);
    }
    ListInfo(info, baseline = null) { validateNativeDataListInfo(info, baseline); }
    FieldsAsync(fields, listType, resourceCatalog, ct, baseline = null) { return this.DefinitionValidator.ValidateFieldsAsync(fields, listType, resourceCatalog, ct, baseline); }
    FieldChangesAsync(upserts, resultingFields, listType, resourceCatalog, ct, baseline = null) {
        return this.DefinitionValidator.ValidateFieldsAsync(upserts, listType, resourceCatalog, ct, baseline, resultingFields);
    }
    View(view, listType, baseline) { validateNativeDataListLayout(view, listType, baseline); }
    Form(form, baseline) { validateAllNativeDataListForms([form], baseline ? [baseline] : null); }
    Notification(notification, mapping = null) { validateNativeListNotifications([notification], mapping === null ? [] : [mapping], this.DefinitionValidator.Globalization); }
    PublicForm(form) { validateNativeListPublicForms([form]); }
    WorkflowBundle(bundle, baseline) {
        validateNativeListFlowMappings([n(bundle).Mapping], [bundle.Workflow]);
        validateNativeListNotifications(bundle.Triggers, [bundle.Mapping], this.DefinitionValidator.Globalization, baseline?.Triggers, this.DefinitionValidator.HashContext);
        if (isBuilderWhitespace(n(bundle.Workflow).Id ?? ''))
            nativeChildArgument('The saved Workflow requires its actual ID.');
    }
}
