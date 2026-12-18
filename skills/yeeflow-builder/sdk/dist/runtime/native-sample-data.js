import { NativeJsonElement } from '../contracts/native-json-element.js';
import { ordinalIgnoreCaseKey } from '../contracts/ordinal.js';
import { NativeDataListSampleDataValidator, nativeDefaultSampleDataItems, nativeMaxSampleDataItems, nativeListObject } from '../core/index.js';
import { NativeListAgentContext, NativeListAgentState } from './native-list-context.js';
import { NativeChildRuntimeError, nativeChildArgument } from './native-child-errors.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
const isValidationException = (error) => error instanceof NativeChildRuntimeError
    && ['ArgumentException', 'ArgumentNullException', 'ArgumentOutOfRangeException', 'AIExecutionStateException'].includes(error.exceptionType);
export class NativeListSetSampleDataHandler {
    Services;
    constructor(Services) {
        this.Services = Services;
    }
    async ExecuteAsync(items = null, cancellationToken) {
        this.Services.ThrowIfCancellationRequested(cancellationToken);
        const list = this.Services.AgentContext.GetRequired(this.Services.ContextType);
        if (ordinalIgnoreCaseKey(list.Requirements.Operation ?? '') !== 'CREATE')
            return NativeToolExecutionResult.Reject('sample_data_create_only', 'Sample data requires an explicit create operation.');
        const definition = list.State.ListDefinition;
        if (definition === null)
            return NativeToolExecutionResult.Reject('sample_data_not_initialized', 'Initialize and configure the Data List before setting sample data.');
        try {
            const input = items ?? new NativeJsonElement();
            if (!['Array', 'Null', 'Undefined'].includes(input.valueKind))
                return NativeToolExecutionResult.Reject('sample_data_invalid', 'items must be an array or null.');
            const requestedCount = input.valueKind === 'Array' ? input.getArrayLength() : 0, candidates = new Map();
            const rows = input.valueKind === 'Array' ? input.enumerateArray() : null;
            for (let rowIndex = 0; rowIndex < Math.min(requestedCount, nativeMaxSampleDataItems); rowIndex++) {
                const row = nativeListObject(rows).next().value;
                if (row.valueKind !== 'Object')
                    nativeChildArgument('Each sample record must be a FieldName-to-string object.');
                const values = new Map();
                for (const property of row.enumerateObject()) {
                    if (property.value.valueKind !== 'String' || values.has(property.name))
                        nativeChildArgument(`'${property.name}' must be a unique FieldName with a string value.`);
                    values.set(property.name, property.value.getString());
                }
                if (values.size === 0)
                    nativeChildArgument('Each sample record must contain field values.');
                candidates.set(BigInt(candidates.size) + 1n, values);
            }
            const previousIds = definition.Items === null ? [] : [...definition.Items.keys()], replacement = new Map();
            let index = 0;
            for (const row of candidates.values()) {
                const id = index < previousIds.length ? previousIds[index] : this.Services.IdGenerator.NextId();
                if (replacement.has(id))
                    throw new NativeChildRuntimeError('ArgumentException', `An item with the same key has already been added. Key: ${id}`);
                replacement.set(id, row);
                index++;
            }
            const savedSamples = nativeListObject(list.State.ObjectWrites).get('samples');
            if (savedSamples !== undefined && savedSamples !== this.Services.SerializeSampleRecords(replacement))
                return NativeToolExecutionResult.Reject('sample_data_already_saved', 'Creation sample records are already saved and cannot be modified. Replay the same records or omit this operation.');
            const updated = { ...definition, Items: replacement }, warnings = this.Services.Validator.GetWarnings(updated);
            await this.Services.AgentContext.UpdateStateAsync(this.Services.ContextType, current => new NativeListAgentState(current.State.Codecs, { ...current.State, ListDefinition: updated }), cancellationToken);
            return NativeToolExecutionResult.Ok({ sampleDataSet: true, count: replacement.size, truncated: requestedCount > replacement.size, warnings });
        }
        catch (error) {
            if (!isValidationException(error))
                throw error;
            return NativeToolExecutionResult.Reject('sample_data_invalid', error.message);
        }
    }
}
export const nativeSampleDataParameters = [
    { Name: 'items', ClrType: 'System.Nullable<System.Text.Json.JsonElement>', Description: 'Complete replacement sample records, keyed by exact FieldName, with string values. No record IDs.', Optional: true, DefaultValue: null },
    { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true },
];
export class NativeListSetSampleDataTool extends NativeAIBuilderTool {
    bindings;
    static ToolName = 'list_set_sample_data';
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return NativeListSetSampleDataTool.ToolName; }
    get EventDisplayName() { return 'Set Data List Sample Data'; }
    get Description() { return `Replace creation-only sample data with the exact count and scenario requested in the approved plan. Default to ${nativeDefaultSampleDataItems} only when samples were requested without a count; keep only the first ${nativeMaxSampleDataItems} records if more are supplied. Missing, null or empty items means no sample data. Call after all fields are configured. Use exact FieldName keys and string values, without record IDs. Field/value validation issues are advisory only: records are retained unchanged and the first issue is returned in warnings. Do not retry or request user input solely because of these warnings. Omit generated/read-only fields and never invent external IDs. Numbers use invariant strings; switches use true/false; dates use ISO strings; times use HH:mm:ss; radio values match Rules.choices. The tool generates stable IDs for creation; completed tool boundaries persist ready records through object operations.`; }
    get AgentContextType() { return this.bindings.GetAgentContextType(); }
    CreateEventDescription(_call) { return null; }
    get InputSchemaJson() { return nativeSampleDataInputSchema; }
    CreateHandler(context) {
        const handler = new NativeListSetSampleDataHandler(this.bindings.GetExecutionServices(context));
        return this.bindings.BindHandler((...args) => handler.ExecuteAsync(...args), nativeSampleDataParameters);
    }
}
export const nativeSampleDataInputSchema = '{\n  "type":"object","additionalProperties":false,\n  "properties": {\n    "items": {\n      "type":["array","null"],\n      "items": {\n        "type":"object","minProperties":1,"additionalProperties":{"type":"string"}\n      }\n    }\n  }\n}';
