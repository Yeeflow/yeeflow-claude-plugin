import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomValue as Val, nativeJsonDomTypes, nativeListObject as n, nativeListEnumerable, nativeLibraryDefaultFieldsSamplePath, nativeDataListFieldDefinitionJsonType, deserializeNativeJson, normalizeNativeDataListFieldDefinition, createNativeInitialStandardSystemFields, ensureNativeInitialRadioColorChoices, normalizeNativeDataListFileTypeRestrictions, normalizeNativeDataListFieldRoundedTo, normalizeNativeDataListFieldDisplayThousandths, normalizeNativeDataListFieldListVariables, ensureNativeDataListFieldCreatePlaceholder, resolveNativeInitialFieldType, resolveNativeInitialFieldIsFilter, getNextNativeDataListFieldIndex, createNativeDataListFieldName, cloneNativeInitialFieldDefaultValue, validateNativeInitialFieldUniqueness, writeNativeInitialFieldFormula, validateNativeNewLookupSource } from '../core/index.js';
import { NativeListAgentContext, NativeListAgentState } from './native-list-context.js';
import { validateNativeDataListFieldRulesAsync } from './native-field-rules.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { configureNativeListDatePickerDefault } from './native-list-date-picker-default.js';
import { resolveNativeFieldLookupRules } from './native-list-field-lookup.js';
const invalidOperation = (message) => { throw new NativeChildRuntimeError('InvalidOperationException', message); };
const invalidData = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
/** Complete original independent initializer field creation. The approved-plan ExecuteAsync prelude and Field Context producer remain separate Source gaps. */
export class NativeListInitializeFields {
    Services;
    constructor(Services) {
        this.Services = Services;
    }
    NextId() { return this.Services.IdGenerator.NextStringId(); }
    async CreateInitialFieldsAsync(requests, existing, cancellationToken) {
        const created = [], services = this.Services;
        const utcNow = services.UtcNow?.() ?? new Date().toISOString();
        const ordered = [...nativeListEnumerable(requests)].map(value => {
            const request = n(value), type = request.Type;
            return { request, order: type === 'calculated-column' || type === 'autonumber' ? 1 : 0 };
        }).sort((left, right) => left.order - right.order);
        for (const { request } of ordered) {
            const sample = await n(services.ResourceCatalog).GetAsync(`samples/datalist/field/${request.Type}/default.json`, ['datalist'], cancellationToken)
                ?? invalidOperation(`Default sample for Data List field Type '${request.Type}' is unavailable.`);
            const source = Node.parse(sample.Content, undefined, {}, services.HashContext)?.asObject() ?? invalidData(`Default sample '${sample.RelativePath}' must be a JSON object.`);
            const requestedRules = request.Configuration.tryGetProperty('rules');
            if (request.Type === 'lookup')
                validateNativeNewLookupSource(requestedRules);
            const rules = requestedRules !== undefined ? n(Node.parse(requestedRules.getRawText(), undefined, {}, services.HashContext)).asObject()
                : source.get('Rules')?.deepClone().asObject() ?? invalidData(`Default sample '${sample.RelativePath}' must define Rules.`);
            if (request.Type === 'radio')
                ensureNativeInitialRadioColorChoices(rules, services.Primitives);
            if ((request.Type === 'radio' || request.Type === 'checkbox') && rules.get('displayStyle') === null)
                rules.set('displayStyle', Val.create('dropdown', nativeJsonDomTypes.string));
            if (request.Type === 'file-upload') {
                if (rules.get('file_types') !== null)
                    normalizeNativeDataListFileTypeRestrictions(rules, services.Primitives);
                else
                    rules.set('file_typeslimit', Val.create(false, nativeJsonDomTypes.boolean));
            }
            if (['input_number', 'currency', 'percent'].includes(request.Type)) {
                normalizeNativeDataListFieldRoundedTo(rules, services.Primitives);
                if (rules.get('rounded-to') === null)
                    rules.set('rounded-to', Val.create('0', nativeJsonDomTypes.string));
                if (request.Type === 'input_number' || request.Type === 'currency') {
                    normalizeNativeDataListFieldDisplayThousandths(rules);
                    if (rules.get('displayThousandths') === null)
                        rules.set('displayThousandths', Val.create('0', nativeJsonDomTypes.string));
                }
            }
            if (request.Type === 'calculated-column') {
                rules.remove('calculated');
                const result = rules.get('calculated_result'), resultType = result instanceof Val ? result.tryGetValue(nativeJsonDomTypes.string) : null;
                if (resultType?.success && !isBuilderWhitespace(resultType.value ?? '')) {
                    const value = new Obj(undefined, undefined, services.HashContext);
                    value.set('type', Val.create(resultType.value, nativeJsonDomTypes.string));
                    rules.set('calculated_result', value);
                }
                if (rules.get('calculated_result')?.get('type')?.getValue(nativeJsonDomTypes.string) === 'textarea')
                    n(rules.get('calculated_result')).set('type', Val.create('text', nativeJsonDomTypes.string));
            }
            if (request.Type === 'list')
                normalizeNativeDataListFieldListVariables(rules, services.Primitives);
            ensureNativeDataListFieldCreatePlaceholder(request.Type, request.DisplayName, rules);
            const sampleRules = source.get('Rules');
            await validateNativeDataListFieldRulesAsync(services.ResourceCatalog, request.Type, services.SerializeContextNodeToElement(rules), cancellationToken, sampleRules instanceof Obj ? services.SerializeContextNodeToElement(sampleRules) : null, false, null, services.HashContext);
            await resolveNativeFieldLookupRules(request.Type, rules, null, services.DataLists, cancellationToken);
            const suppliedDefault = request.Configuration.tryGetProperty('defaultValue');
            let defaultValue = suppliedDefault === undefined ? null : cloneNativeInitialFieldDefaultValue(request.Type, suppliedDefault, services.Primitives);
            if (request.Type === 'datepicker')
                defaultValue = await configureNativeListDatePickerDefault(rules, defaultValue, requestedRules === undefined, services, () => utcNow, cancellationToken);
            const fieldType = resolveNativeInitialFieldType(request.Type, rules);
            const existingFields = nativeListEnumerable(existing);
            function* identities() { for (const values of [existingFields, created])
                for (const value of values) {
                    const field = n(value);
                    yield { FieldType: field.FieldType, FieldIndex: field.FieldIndex, IsSystem: field.IsSystem, FieldName: field.FieldName };
                } }
            const fieldIndex = getNextNativeDataListFieldIndex(identities(), fieldType);
            const field = { Type: request.Type, DisplayName: request.DisplayName, FieldId: this.NextId(), FieldName: createNativeDataListFieldName(fieldType, fieldIndex),
                InternalName: request.InternalName, FieldType: fieldType, FieldIndex: fieldIndex, IsFilter: resolveNativeInitialFieldIsFilter(request.Type, rules), IsSystem: false,
                IsUnique: (() => { const unique = request.Configuration.tryGetProperty('isUnique'); return (unique?.valueKind === 'True' || unique?.valueKind === 'False') && unique.getBoolean(); })(), Status: request.Type === 'calculated-column' || request.Type === 'autonumber' ? 3 : 1,
                Rules: services.SerializeContextNodeToElement(rules), DefaultValue: defaultValue, AdditionalProperties: new Map() };
            validateNativeInitialFieldUniqueness([...nativeListEnumerable(existing), ...created], field);
            created.push(field);
        }
        return created;
    }
    async CreateDefaultFieldsAsync(type, titleFieldDisplayName, titleFieldPlaceholder, titleFieldRequired, cancellationToken) {
        const services = this.Services;
        if (type !== 16)
            return createNativeInitialStandardSystemFields(this.NextId(), titleFieldDisplayName ?? 'Title', titleFieldPlaceholder, titleFieldRequired, services.HashContext);
        const sample = await n(services.ResourceCatalog).GetAsync(nativeLibraryDefaultFieldsSamplePath, ['datalist'], cancellationToken)
            ?? invalidOperation(`Document library default fields sample '${nativeLibraryDefaultFieldsSamplePath}' is unavailable.`);
        const fields = deserializeNativeJson(sample.Content, { kind: 'array', element: nativeDataListFieldDefinitionJsonType }, 'context')
            ?? invalidData(`Document library default fields sample '${sample.RelativePath}' is invalid.`);
        for (const field of fields)
            normalizeNativeDataListFieldDefinition(field);
        if (fields.length === 0)
            invalidData(`Document library default fields sample '${sample.RelativePath}' cannot be empty.`);
        return fields.map(value => {
            const field = n(value), id = services.Numbers.TryParseInt64(field.FieldId), result = id !== null && id > 0n ? { ...field, FieldId: this.NextId() } : field;
            if (field.InternalName !== 'Title')
                return result;
            const rules = n(Node.parse(field.Rules.getRawText(), undefined, {}, services.HashContext)).asObject();
            if (titleFieldRequired !== null)
                rules.set('required', Val.create(titleFieldRequired, nativeJsonDomTypes.boolean));
            if (titleFieldPlaceholder !== null)
                rules.set('placeholder', Val.create(titleFieldPlaceholder, nativeJsonDomTypes.string));
            return { ...result, DisplayName: titleFieldDisplayName ?? field.DisplayName, Rules: services.SerializeContextNodeToElement(rules) };
        });
    }
}
/** Entire original Continuation.ResumeAsync and WriteFormula, without extra validation or child-count guards. */
export class NativeListInitializeContinuation {
    Services;
    Resume;
    constructor(Services, Resume) {
        this.Services = Services;
        this.Resume = Resume;
    }
    async ResumeAsync(context, cancellationToken) {
        const services = this.Services, list = services.AgentContext.GetRequired(services.ContextType), definition = list.State.ListDefinition ?? invalidOperation('Initialized Data List definition is unavailable.');
        const fields = [...nativeListEnumerable(definition.Fields)];
        for (const value of nativeListEnumerable(this.Resume.GetChildResults(context))) {
            const child = n(value);
            if (!this.Resume.IsSuccessful(child) || this.Resume.GetArtifact(child) === null || n(this.Resume.GetArtifact(child)).ArtifactType !== 'workflow-formula-expression')
                return NativeToolExecutionResult.Reject('initial_field_formula_failed', this.Resume.GetErrorMessage(child) ?? 'An initial Data List field formula could not be created.', { childRunId: n(this.Resume.GetTask(child)).RunId, ErrorCode: this.Resume.GetErrorCode(child) });
            const data = this.Resume.GetResumeDataElement(child);
            const fieldId = data?.tryGetProperty('fieldId'), path = fieldId?.valueKind === 'String' ? data.tryGetProperty('rulePath') : undefined;
            if (data === null || fieldId?.valueKind !== 'String' || path?.valueKind !== 'String')
                invalidOperation('Initial formula continuation data is invalid.');
            const formula = Node.parse(n(this.Resume.GetArtifact(child)).Content, undefined, {}, services.HashContext)?.asArray() ?? invalidData('Formula Agent returned an invalid expression token array.');
            if (formula.count === 0)
                invalidData('Formula Agent returned an empty expression token array.');
            const index = fields.findIndex(field => n(field).FieldId === fieldId.getString());
            if (index < 0)
                invalidOperation('Initial formula target field was not found.');
            const field = n(fields[index]), rules = Node.parse(field.Rules.getRawText(), undefined, {}, services.HashContext)?.asObject() ?? invalidData('Initial calculated field Rules must be an object.');
            writeNativeInitialFieldFormula(rules, path.getString(), formula);
            fields[index] = { ...field, Rules: services.SerializeContextNodeToElement(rules) };
        }
        await services.AgentContext.UpdateStateAsync(services.ContextType, current => new NativeListAgentState(current.State.Codecs, { ...current.State, ListDefinition: { ...definition, Fields: fields } }), cancellationToken);
        return NativeToolExecutionResult.Ok({ initialized: true, fieldCount: fields.length, defaultFormId: n(definition.ListInfo).LayoutView.getProperty('add').getString(), defaultFormPending: true });
    }
}
