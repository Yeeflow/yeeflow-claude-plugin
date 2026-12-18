import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeListBasePackageInfo, NativeServicePortalUserContract, nativeServicePortalUserDefinition, validateNativeServicePortalFormOrder, readNativeServicePortalUserFieldChanges, readNativeServicePortalUserFormChanges, applyNativeServicePortalUserViewPatch, NativeDataListDeletionKind, nativeListObject as n, nativeListEnumerable as source, anyNativeListSequence as any, filterNativeListSequence as where, mapNativeListSequence as select, resolveNativeJsonSerializerPolicy } from '../core/index.js';
import { isBuilderWhitespace } from '../contracts/text.js';
const blank = (value) => value === null || isBuilderWhitespace(value);
function invalid(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
/** All remaining complete ServicePortalUserChanges.cs members. Fields/Forms reuse the existing sole expression helpers. */
export class NativeServicePortalUserChanges {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    Definition(users) { return nativeServicePortalUserDefinition(users); }
    Fields(sections) { return readNativeServicePortalUserFieldChanges(n(sections)); }
    Forms(sections) { return readNativeServicePortalUserFormChanges(sections); }
    async PrepareAsync(factory, sections, baseline, ct) {
        const fields = this.Fields(sections), forms = this.Forms(sections), deletes = n(sections).UserFieldDeletes ?? [];
        let users = baseline?.PortalUser ?? null;
        if (baseline !== null && users?.List == null && (fields.length > 0 || forms.length > 0 || deletes.length > 0 || sections.View !== null))
            invalid('The Portal has no native user list.');
        if (sections.View !== null && users?.List != null && (blank(sections.UserViewId) || n(users.Layouts).length !== 1 || n(n(users.Layouts)[0]).LayoutId !== sections.UserViewId))
            invalid('Use the exact existing PortalUser view LayoutID.');
        if (sections.UserViewId !== null && (sections.View === null || baseline === null))
            invalid('A PortalUser view identity requires an existing view edit.');
        if (any(fields, field => {
            if (field === null || blank(field.Type) || field.FieldName === null && (blank(field.DisplayName) || blank(field.InternalName)) || field.Type === 'calculated-column')
                return true;
            if (field.Type === 'autonumber') {
                const rules = field.Rules;
                if (rules?.valueKind === 'Object' && any(rules.enumerateObject(), rule => {
                    const name = rule.name;
                    return (name === 'prefix' || name === 'suffix') && rule.value.valueKind === 'Object' && rule.value.tryGetProperty('variable') !== undefined;
                }))
                    return true;
            }
            return false;
        }))
            invalid('Provide valid field upserts. PortalUser formula generation is unavailable.');
        if (this.Bindings.Primitives.DistinctOrdinalIgnoreCaseCount(select(fields, field => n(field).FieldName ?? field.InternalName)) !== fields.length)
            invalid('Each approved PortalUser field target must be unique.');
        if (any(forms, form => {
            if (form === null || blank(form.Key) || form.Operation !== 'upsert' && form.Operation !== 'copy' && form.Operation !== 'delete')
                return true;
            if (form.FormId === 'default' && (baseline !== null || form.Operation !== 'upsert' || blank(form.Requirement)))
                return true;
            if (form.FormId !== null && form.FormId !== 'default' && (users === null || !any(users.Forms, item => n(item).LayoutId === form.FormId)))
                return true;
            if (form.Operation === 'delete' && (form.FormId === null || form.Title !== null || form.Requirement !== null || form.Bindings !== null))
                return true;
            if (form.Operation === 'copy' && (form.FormId === null || blank(form.Title) || form.Requirement !== null || form.Bindings !== null))
                return true;
            if (form.Operation === 'upsert' && (form.FormId === null && blank(form.Requirement) || form.Requirement === null && form.Title === null && form.Bindings === null))
                return true;
            if (form.Requirement !== null && blank(form.Requirement))
                return true;
            const bindings = form.Bindings;
            return bindings !== null && bindings.valueKind !== 'Object';
        }))
            invalid('Provide valid PortalUser form operations and exact existing form IDs.');
        if (new Set(forms.map(form => n(form).Key)).size !== forms.length)
            invalid('Each PortalUser form operation requires a unique key.');
        if (forms.slice(1).some(form => n(form).FormId === 'default'))
            invalid('Apply the native default PortalUser form operation first.');
        if (sections.RequiresUserFormWork === true && forms.length === 0)
            invalid('Include the exact approved PortalUser form operations in userForms.');
        if (users?.List == null && (deletes.length > 0 || any(fields, field => n(field).FieldName !== null)))
            invalid('Existing PortalUser field targets require a saved user list.');
        if (baseline === null && fields.length > 0) {
            const sample = await n(factory.ResourceCatalog).GetAsync(NativeServicePortalUserContract.SamplePath, factory.AllowedResourceScopes, ct) ?? invalid('The PortalUser planning sample is unavailable.');
            users = this.Bindings.Primitives.DeserializeUserPackageText(sample.Content, this.Bindings.UserPackageType, resolveNativeJsonSerializerPolicy('context')) ?? invalid('The PortalUser planning sample is invalid.');
        }
        let deletion = null;
        if (users?.List != null) {
            const definition = this.Definition(users);
            let projected = definition;
            if (deletes.length > 0) {
                if (any(fields, field => any(definition.Fields, old => n(old).FieldName === n(field).FieldName && deletes.includes(old.FieldId))))
                    invalid('A PortalUser field cannot be updated and deleted in the same plan.');
                const result = this.Bindings.Deletion.Build(definition, deletes.map(id => ({ Kind: NativeDataListDeletionKind.Field, Id: id })));
                deletion = result.Plan;
                projected = result.Definition;
            }
            if (fields.length > 0) {
                const configured = await this.Bindings.FieldConfigure.ConfigurePortalFieldsAsync(definition, fields, ct);
                projected = { ...projected, Fields: Array.from(where(configured.Fields, field => !deletes.includes(n(field).FieldId))) };
            }
            const view = sections.View;
            if (view !== null) {
                const value = new NativeListBasePackageInfo();
                value.List = projected.ListInfo;
                value.Fields = Array.from(source(projected.Fields));
                value.Layouts = Array.from(source(projected.Layouts));
                const projection = n(this.Bindings.ObjectExecution.Bindings.ObjectSupport.Json.SerializeToNode(value, this.Bindings.UserPackageType, resolveNativeJsonSerializerPolicy('context'))).asObject();
                applyNativeServicePortalUserViewPatch(projection, view, sections, baseline === null, this.Bindings.UserContract);
            }
        }
        validateNativeServicePortalFormOrder(forms, users, this.Bindings.UserContract, this.Bindings.Primitives);
        return sections.WithRecord(() => ({ UserFieldDeletion: deletion, UserForms: sections.UserForms ?? this.Bindings.Primitives.SerializeEmptyUserFormsToElement(), RequiresUserFormWork: forms.length > 0 }));
    }
    async ApplyFieldsAsync(factory, sections, ct) {
        if (sections === null || sections.UserFields === null && sections.UserFieldDeletion === null)
            return;
        const key = 'user-fields', state = factory.AgentContext.GetRequired(this.Bindings.ContextType).State;
        if (n(state.SectionInputs).has(key))
            return;
        const b = this.Bindings, support = b.ObjectExecution.Bindings.ObjectSupport, next = support.Clone(state.PortalConfiguration, b.ObjectExecution.Bindings.Primitives.Types.Portal), users = n(next.PortalUser), definition = this.Definition(users);
        const configured = await b.FieldConfigure.ConfigurePortalFieldsAsync(definition, this.Fields(sections), ct);
        users.Fields = Array.from(source(configured.Fields));
        const deletion = sections.UserFieldDeletion;
        if (deletion !== null) {
            const cleaned = b.Deletion.Apply(definition, deletion), ids = new Set(Array.from(source(deletion.Targets), target => n(target).Id));
            b.Primitives.RemoveAllFields(n(users.Fields), field => ids.has(n(field).FieldId));
            users.Layouts = Array.from(source(cleaned.Layouts));
            users.Forms = Array.from(source(cleaned.Forms));
        }
        await b.ObjectExecution.SaveReadyAsync(factory, ct, { Projection: next, Key: key,
            Input: b.Primitives.SerializeFieldChangeInputToElement({ UserFields: sections.UserFields, UserFieldDeletion: sections.UserFieldDeletion }) });
    }
    async VerifyFieldDeletionAsync(host, saved, deletes, ct) {
        const b = this.Bindings, definition = this.Definition(saved), listId = n(definition.ListInfo).ListId, index = await n(host).ListObjectsAsync(listId, ct) ?? invalid('The PortalUser object index is unavailable.');
        if (!b.Primitives.SetEquals(new Set(Array.from(source(index.Views), view => n(view).LayoutId)), select(definition.Layouts, view => n(view).LayoutId))
            || !b.Primitives.SetEquals(new Set(Array.from(source(index.Forms), form => n(form).LayoutId)), select(definition.Forms, form => n(form).LayoutId)))
            invalid('The PortalUser view or form scope changed before field deletion.');
        for (const value of source(definition.Layouts)) {
            const view = n(value);
            if (!b.ObjectExecution.SameUserView(await host.GetViewAsync(listId, view.LayoutId, ct), view))
                invalid("PortalUser view '" + (view.LayoutId ?? '') + "' changed before field deletion.");
        }
        for (const value of source(definition.Forms)) {
            const form = n(value);
            if (!b.ObjectExecution.Bindings.ObjectSupport.Equal(await host.GetFormAsync(listId, form.LayoutId, ct), form, b.LayoutType))
                invalid("PortalUser form '" + (form.LayoutId ?? '') + "' changed before field deletion.");
        }
        const targets = Array.from(source(deletes), field => ({ Kind: NativeDataListDeletionKind.Field, Id: n(field).FieldId })), cleaned = b.Deletion.Build(definition, targets).Definition;
        if (!b.ObjectExecution.Bindings.ObjectSupport.Equal(cleaned.Layouts, definition.Layouts, b.LayoutsType) || !b.ObjectExecution.Bindings.ObjectSupport.Equal(cleaned.Forms, definition.Forms, b.LayoutsType))
            invalid('A PortalUser view or form still references a field approved for deletion.');
    }
}
