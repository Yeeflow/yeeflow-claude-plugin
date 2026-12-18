import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { createNativeDesignPlanContract } from './native-models.js';
import { NativeDesignPlanAgentTypes } from './native-single-node-design-plan-support.js';
import { configureNativeFormReportDraftSchema } from './native-report-draft-schema.js';
import { nativeListObject as n, filterNativeListSequence as where, mapNativeListSequence as select, anyNativeListSequence as any, singleNativeListSequence as single } from '../list/native-definition-projection.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
/** Every pure original FormReportPlanCompletion member; Runtime companion owns the IO/Complete call chain. */
export class NativeFormReportPlanCompletionCore {
    Primitives;
    static SystemFieldKeys = ['FormID', 'TrackingNo', 'RequestTitle', 'Applicant', 'Submitter', 'Department', 'Submitted', 'LastModified', 'Status', 'LineManager', 'EmployeeNo'];
    constructor(Primitives) {
        this.Primitives = Primitives;
    }
    ConfigureDraftSchema(schema, enabled, context) { configureNativeFormReportDraftSchema(schema, enabled, context); }
    ValidateDraft(draft, reject) {
        const p = this.Primitives;
        if (isBuilderWhitespace(n(draft).FormReportName ?? '') || trimBuilderWhitespace(draft.FormReportName).length > 200)
            return reject('formreport_name_required', 'A Form Report plan must contain its exact business name in draft.formReportName.');
        const fieldKeys = draft.FormReportFieldKeys === null ? [] : [...select(draft.FormReportFieldKeys, key => key === null ? '' : trimBuilderWhitespace(key))];
        if (fieldKeys.length === 0 || any(fieldKeys, isBuilderWhitespace) || p.DistinctCountOrdinal(fieldKeys) !== fieldKeys.length || fieldKeys.filter(key => key === 'FormID').length !== 1)
            return reject('formreport_field_keys_required', 'A Form Report plan must contain a unique ordered draft.formReportFieldKeys list with FormID exactly once.');
        const names = draft.FormReportFieldNames === null ? [] : [...select(draft.FormReportFieldNames, name => name === null ? '' : trimBuilderWhitespace(name))];
        if (names.length !== fieldKeys.length || any(names, isBuilderWhitespace) || any(names, name => name.length > 200))
            return reject('formreport_field_names_required', 'A Form Report plan must contain one non-empty draft.formReportFieldNames value for every ordered field key.');
        const views = draft.FormReportViews ?? [];
        if (any(views, view => ![0, 100, 102, 105, 998, 999].includes(n(view).Type) || isBuilderWhitespace(view.Title ?? '')
            || view.ImageFieldKey !== null && (view.Type !== 998 || !any(fieldKeys, key => key === view.ImageFieldKey)))
            || p.DistinctCountOrdinal(select(views, view => trimBuilderWhitespace(n(n(view).Title)))) !== views.length)
            return reject('formreport_view_bindings_invalid', 'Every custom view needs a unique title and supported Type; a News image source key must be an approved report field.');
        const workflowRefs = [...where(draft.ResourceRefs, reference => n(reference).Kind === 'workflow')];
        if (workflowRefs.length !== 1 || isBuilderWhitespace(n(workflowRefs[0]).Id ?? ''))
            return reject('formreport_workflow_reference_required', 'A Form Report plan must contain exactly one authoritative Workflow resource reference whose id is the exact Workflow key.');
        return null;
    }
    WorkflowKey(draft) {
        return trimBuilderWhitespace(n(n(single(n(draft).ResourceRefs, reference => n(reference).Kind === 'workflow')).Id));
    }
    HasPendingWorkflowDependency(tree, node, workflowKey) {
        return any(n(tree).Nodes, candidate => n(candidate).NodeId !== n(node).NodeId && candidate.PlannerAgentType === NativeDesignPlanAgentTypes.ApprovalWorkflow
            && n(candidate.Contract).TargetRef === null && any(node.ExecutionDependsOn, id => id === candidate.NodeId) && candidate.Contract.WorkflowKey === workflowKey);
    }
    IsWorkflowFieldKey(key) { return n(key).startsWith('v_') && key.length > 2 || key.startsWith('vlist_') && key.length > 6 && !key.includes(':'); }
    TryGetProperty(value, name) {
        if (value.valueKind === 'Object')
            for (const property of value.enumerateObject())
                if (this.Primitives.EqualsOrdinalIgnoreCase(property.name, name))
                    return property.value;
        return null;
    }
    GetArray(value, name) {
        const property = this.TryGetProperty(value, name);
        return property?.valueKind === 'Array' ? property : new NativeJsonElement('[]');
    }
    ReadString(value, name) { const property = this.TryGetProperty(value, name); return property?.valueKind === 'String' ? property.getString() : null; }
    AddWorkflowFieldKeys(keys, variables) {
        const basic = this.GetArray(variables, 'basic'), listReferences = this.GetArray(variables, 'listref');
        for (const variable of basic.enumerateArray()) {
            const id = this.ReadString(variable, 'id'), type = this.ReadString(variable, 'type');
            if (isBuilderWhitespace(id ?? '') || isBuilderWhitespace(type ?? ''))
                continue;
            if (type !== 'list') {
                this.Primitives.Add(keys, `v_${id ?? ''}`);
                continue;
            }
            this.Primitives.Add(keys, `vlist_${id ?? ''}`);
            const referenceId = this.ReadString(variable, 'value');
            if (isBuilderWhitespace(referenceId ?? ''))
                continue;
            let reference = new NativeJsonElement();
            for (const candidate of listReferences.enumerateArray())
                if (this.ReadString(candidate, 'id') === referenceId) {
                    reference = candidate;
                    break;
                }
            if (reference.valueKind !== 'Object')
                continue;
            for (const child of this.GetArray(reference, 'fields').enumerateArray()) {
                const childId = this.ReadString(child, 'id');
                if (childId !== null && childId.length > 0)
                    this.Primitives.Add(keys, `vlist_${id ?? ''}_${childId}`);
            }
        }
    }
    static WorkflowFields(variables) {
        const property = (value, name) => value.valueKind === 'Object'
            ? value.tryGetProperty(name) ?? null : null;
        const array = (value, name) => { const child = property(value, name); return child?.valueKind === 'Array' ? child : new NativeJsonElement('[]'); };
        const read = (value, name) => { const child = property(value, name); return child?.valueKind === 'String' ? child.getString() : null; };
        const fields = new Map(), basic = array(variables, 'basic'), listReferences = array(variables, 'listref');
        const add = (field) => { if (fields.has(field.Key))
            fields.set(field.Key, null);
        else
            fields.set(field.Key, field); };
        for (const variable of basic.enumerateArray()) {
            const id = read(variable, 'id'), type = read(variable, 'type'), name = read(variable, 'name');
            if (isBuilderWhitespace(id ?? '') || isBuilderWhitespace(type ?? ''))
                continue;
            const isList = type === 'list';
            add({ Key: (isList ? 'vlist_' : 'v_') + id, Name: name, Type: type, SetBy: null, Id: id, PropertyId: '' });
            if (!isList)
                continue;
            const referenceId = read(variable, 'value');
            if (referenceId === null)
                continue;
            for (const reference of listReferences.enumerateArray())
                if (read(reference, 'id') === referenceId) {
                    for (const child of array(reference, 'fields').enumerateArray()) {
                        const childId = read(child, 'id'), childName = read(child, 'name'), childType = read(child, 'type');
                        if (childId !== null && childId.length > 0)
                            add({ Key: `vlist_${id}_${childId}`, Name: childName, Type: childType, SetBy: null, Id: id, PropertyId: childId });
                    }
                }
        }
        return fields;
    }
    static RequireDeclaredWorkflowFields(variables, declared) {
        const actual = this.WorkflowFields(variables), result = new Map();
        const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
        for (const field of declared) {
            const key = field?.Key;
            if (!field || !key)
                return invalid('Approved Workflow report field has no key.');
            const found = actual.get(key);
            if (actual.has(key) && found === null)
                return invalid(`Ambiguous Workflow field '${key}'.`);
            if (!found) {
                const mistaken = key.startsWith('v_') && key.length > 2 ? actual.get('v_' + key) : null;
                if (key.startsWith('v_') && key.length > 2 && actual.has('v_' + key) && mistaken === null)
                    return invalid(`Ambiguous Workflow field 'v_${key}'.`);
                if (mistaken)
                    return invalid(`Approved report Key '${key}' requires Workflow variable ID '${key.slice(2)}'. Variable ID '${mistaken.Id}' produces report Key '${mistaken.Key}'.`);
                return invalid(`Approved report field '${key}' is missing from the Workflow variables.`);
            }
            if (found.Name !== field.Name || found.Type !== field.Type)
                return invalid(`Workflow variable for report Key '${key}' must keep the approved name '${field.Name}' and type '${field.Type}'. Actual name is '${found.Name}' and type '${found.Type}'.`);
            if (result.has(key))
                return invalid(`Duplicate Workflow field declaration '${key}'.`);
            result.set(key, found);
        }
        return result;
    }
    GetImageCapableFieldKeys(variables) {
        const keys = this.Primitives.NewOrdinalStringSet(), listReferences = this.GetArray(variables, 'listref');
        for (const variable of this.GetArray(variables, 'basic').enumerateArray()) {
            const id = this.ReadString(variable, 'id');
            if (isBuilderWhitespace(id ?? ''))
                continue;
            const type = this.ReadString(variable, 'type');
            if (type === 'img' || type === 'text')
                this.Primitives.Add(keys, `v_${id ?? ''}`);
            if (type !== 'list')
                continue;
            const referenceId = this.ReadString(variable, 'value');
            let reference = new NativeJsonElement();
            for (const candidate of listReferences.enumerateArray())
                if (this.ReadString(candidate, 'id') === referenceId) {
                    reference = candidate;
                    break;
                }
            if (reference.valueKind !== 'Object')
                continue;
            for (const child of this.GetArray(reference, 'fields').enumerateArray()) {
                const childType = this.ReadString(child, 'type');
                if (childType !== 'img' && childType !== 'text')
                    continue;
                const childId = this.ReadString(child, 'id');
                if (childId !== null && childId.length > 0)
                    this.Primitives.Add(keys, `vlist_${id ?? ''}_${childId}`);
            }
        }
        return keys;
    }
    CreateContract(draft) {
        return createNativeDesignPlanContract({ FormReportName: trimBuilderWhitespace(n(n(draft).FormReportName)),
            FormReportFieldKeys: [...select(draft.FormReportFieldKeys, key => trimBuilderWhitespace(n(key)))], FormReportFieldNames: [...select(draft.FormReportFieldNames, name => trimBuilderWhitespace(n(name)))],
            FormReportViews: draft.FormReportViews === null ? null : [...select(draft.FormReportViews, view => this.Primitives.WithRecord(n(view), () => {
                    const key = view.ImageFieldKey;
                    return { ImageFieldKey: key === null ? null : trimBuilderWhitespace(key) };
                }))],
            ReportViews: draft.ReportViews, ResourceRefs: draft.ResourceRefs });
    }
}
