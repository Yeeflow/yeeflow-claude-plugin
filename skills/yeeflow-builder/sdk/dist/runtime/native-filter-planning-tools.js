import { NativeDirectFormulaBuildError as NativeFilterDirectFormulaBuildError } from '../contracts/native-direct-formula.js';
export { NativeDirectFormulaBuildError as NativeFilterDirectFormulaBuildError } from '../contracts/native-direct-formula.js';
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { nativeChildAgentRequest } from '../contracts/native-child-agent.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeJsonValueError } from '../contracts/provider-json.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { deserializeNativeJson, serializeNativeJson } from '../core/index.js';
import { nativeDataListMetadataJsonTypes, normalizeNativeDataListFieldRules } from '../core/index.js';
import { nativeFilterJsonOptions, nativeFilterPlanJsonType } from '../core/index.js';
import { applyNativeFilterRawSchema, nativeFilterOperator, NativeFilterClarificationError } from '../core/index.js';
import { nativeFilterMetadataExpression } from '../core/index.js';
import { nativeFilterPlanArtifactJsonType } from '../core/index.js';
import { nativeFilterLiteralOperandsErrorMessage, validateNativeFilterLiteralPlan, validateNativeFilterLiteralConditions } from '../core/index.js';
import { nativeFilterExceptionType, nativeFilterExceptionMessage } from '../core/index.js';
import { NativeFilterNullReferenceError } from '../core/index.js';
/** One binding to the formal shared factory; only the original Storage serializer receives CLR continuation objects. */
export function createNativeFilterToolResultFactory(serializerHost) {
    return {
        Ok: (content, structData) => NativeToolExecutionResult.Ok(content, structData),
        Reject: (code, message, details) => NativeToolExecutionResult.Reject(code, message, details),
        CompleteAgent: (summary, content, structData) => NativeToolExecutionResult.CompleteAgent(summary, content, structData),
        WaitForChildAgents: (sequence, state) => NativeToolExecutionResult.WaitForChildAgents(sequence, state ?? null, serializerHost),
    };
}
export class NativeFilterPlanningState {
    Definition;
    Formulas;
    constructor(Definition = null, Formulas = new Map()) {
        this.Definition = Definition;
        this.Formulas = Formulas;
    }
    WithDefinition(definition) { return new NativeFilterPlanningState(definition.clone(), this.Formulas); }
}
const fieldListType = { kind: 'array', element: nativeDataListMetadataJsonTypes.DataListFieldMetadata, collection: 'System.Collections.Generic.List`1' };
export function readNativeFilterPlanningFields(input) {
    const metadata = input.tryGetProperty('fieldMetadata');
    if (metadata?.valueKind !== 'Array')
        return null;
    const fields = deserializeNativeJson(metadata.getRawText(), fieldListType, nativeFilterJsonOptions);
    for (const field of fields ?? [])
        if (field !== null)
            field.Rules = normalizeNativeDataListFieldRules(field.Rules);
    return fields;
}
const argument = (message) => { throw new NativeJsonValueError('ArgumentException', message); };
const nonnull = (value) => { if (value === null)
    throw new NativeFilterNullReferenceError(); return value; };
function addFormula(state, reference, expression) {
    if (state.Formulas === null)
        throw new NativeJsonValueError('ArgumentNullException', "Value cannot be null. (Parameter 'collection')", undefined, 'collection');
    const formulas = new Map(state.Formulas);
    if (reference === null)
        throw new NativeJsonValueError('ArgumentNullException', "Value cannot be null. (Parameter 'key')", undefined, 'key');
    formulas.set(reference, expression);
    return new NativeFilterPlanningState(null, formulas);
}
/** Source FilterPlanFormulaTool, including real child delegation and continuation. */
export class NativeFilterPlanFormulaTool {
    host;
    constructor(host) {
        this.host = host;
    }
    async execute(comparison, requirement = null, directSource = null, fieldName = null, signal) {
        const host = this.host, results = host.ToolResults;
        if (!host.AgentContext.GetRequired().RequirementsObject.AllowFormulaOperands)
            return results.Reject('filter_formula_disabled', nativeFilterLiteralOperandsErrorMessage);
        const hasTask = requirement !== null && !isBuilderWhitespace(requirement), hasDirectSource = directSource?.valueKind === 'Object';
        if (hasTask === hasDirectSource)
            return results.Reject('formula_source_mode_invalid', 'Supply exactly one of requirement or formulaDirectSource.');
        if (['6', '7', '11', '12', '16'].includes(nativeFilterOperator(comparison)))
            return results.Reject('filter_formula_not_supported', 'This operator does not support a formula right operand.');
        const input = host.AgentContext.GetRequired().RequirementsObject.Input;
        if (input.tryGetProperty('legacy')?.valueKind !== 'True') {
            const fields = readNativeFilterPlanningFields(input);
            let found = null;
            if (fields !== null)
                for (const value of fields) {
                    const field = nonnull(value);
                    if (field.FieldName === fieldName) {
                        if (found !== null)
                            throw new NativeJsonValueError('InvalidOperationException', 'Sequence contains more than one matching element');
                        found = field;
                    }
                }
            if (found === null)
                return results.Reject('filter_field_metadata_required', 'Specify a fieldName present in the trusted bound data source metadata.');
        }
        if (hasDirectSource) {
            try {
                const source = nonnull(directSource), expression = source.tryGetProperty('kind')?.getString() === 'metadata'
                    ? nativeFilterMetadataExpression(input, fieldName, source) : (await host.ResolveDirectFormulaAsync(source, signal)).Expression, reference = host.NewGuid();
                await host.AgentContext.UpdateStateAsync(current => addFormula(current.StateObject, reference, expression), signal);
                return results.Ok({ formulaRef: reference, direct: true });
            }
            catch (error) {
                if (error instanceof NativeFilterClarificationError)
                    return results.Reject('filter_metadata_expression_invalid', nativeFilterExceptionMessage(error));
                if (error instanceof NativeFilterDirectFormulaBuildError)
                    return results.Reject(error.Code, error.message, error.Details);
                throw error;
            }
        }
        const contracts = input.tryGetProperty('fieldContracts'), sequence = await host.CreateChildAgentSequenceAsync([nativeChildAgentRequest({
                AgentType: 'WorkflowFormulaAgent', UserMessage: 'Build only the filter right operand; use inherited trusted scope. Comparison: ' + comparison + '. ' + trimBuilderWhitespace(requirement)
                    + (contracts === undefined ? '' : '\nTrusted source-scoped field capabilities and metadata options:\n' + contracts.getRawText()), DisplayTitle: 'Build filter formula',
            })], signal);
        return results.WaitForChildAgents(sequence, { formulaRef: host.NewGuid() });
    }
    async resume(state, children, signal) {
        const host = this.host, results = host.ToolResults;
        if (children.length !== 1 || !children[0].IsSuccessful || children[0].Artifact?.ArtifactType !== 'workflow-formula-expression')
            return results.Reject('filter_formula_failed', 'FormulaAgent did not return a validated expression.');
        if (!host.AgentContext.GetRequired().RequirementsObject.AllowFormulaOperands)
            return results.Reject('filter_formula_disabled', nativeFilterLiteralOperandsErrorMessage);
        const expression = new NativeJsonElement(children[0].Artifact.Content).clone();
        if (expression.valueKind !== 'Array' || expression.getArrayLength() === 0)
            return results.Reject('filter_formula_invalid', 'Formula artifact must be a non-empty token array.');
        const reference = state.getProperty('formulaRef').getString();
        await host.AgentContext.UpdateStateAsync(current => addFormula(current.StateObject, reference, expression), signal);
        return results.Ok({ formulaRef: reference });
    }
}
/** Source FilterPlanSubmitTool clears the old artifact before argument decoding or validation. */
export class NativeFilterPlanSubmitTool {
    host;
    constructor(host) {
        this.host = host;
    }
    async execute(plan, signal) {
        const host = this.host;
        await host.AgentContext.UpdateStateAsync(current => new NativeFilterPlanningState(null, current.StateObject.Formulas), signal);
        try {
            if (plan.valueKind === 'String')
                plan = new NativeJsonElement(plan.getString()).clone();
            if (plan.valueKind !== 'Object')
                argument('plan must be a JSON object with operation, conditions, changes and unresolved; do not pass an array, scalar or JSON-encoded string.');
            const parsed = deserializeNativeJson(plan.getRawText(), nativeFilterPlanJsonType, nativeFilterJsonOptions);
            if (parsed === null)
                argument('Plan is required.');
            const current = host.AgentContext.GetRequired(), input = current.RequirementsObject.Input, planned = { Plan: parsed, Formulas: current.StateObject.Formulas };
            if (!current.RequirementsObject.AllowFormulaOperands)
                validateNativeFilterLiteralPlan(planned);
            if (parsed.Unresolved === null)
                throw new NativeJsonValueError('ArgumentNullException', "Value cannot be null. (Parameter 'parsed.Unresolved')", undefined, 'parsed.Unresolved');
            if (parsed.Unresolved.length === 0) {
                const fields = readNativeFilterPlanningFields(input), conditions = applyNativeFilterRawSchema(input.getProperty('currentFilter'), parsed, {
                    mode: input.getProperty('mode').getString(), controlType: input.getProperty('controlType').getString(), formulas: current.StateObject.Formulas,
                    fields: fields?.map(field => field === null ? null : { fieldName: field.FieldName, type: field.Type, rules: field.Rules }) ?? null,
                    fixedKeys: host.allocateFilterKeys(), outputSchema: host.outputSchema, ...(host.dateEnvironment === undefined ? {} : { dateEnvironment: host.dateEnvironment }),
                });
                if (!current.RequirementsObject.AllowFormulaOperands)
                    validateNativeFilterLiteralConditions(new NativeJsonElement(conditions.json));
            }
            const artifact = new NativeJsonElement(serializeNativeJson(planned, nativeFilterPlanArtifactJsonType, nativeFilterJsonOptions));
            await host.AgentContext.UpdateStateAsync(context => new NativeFilterPlanningState(artifact, context.StateObject.Formulas), signal);
            return host.ToolResults.CompleteAgent('Filter plan validated and submitted.', artifact);
        }
        catch (error) {
            if (error instanceof NativeFilterClarificationError || ['ArgumentException', 'ArgumentNullException', 'ArgumentOutOfRangeException', 'JsonException', 'JsonReaderException', 'Text.Json.JsonException', 'Text.Json.JsonReaderException', 'InvalidOperationException'].includes(nativeFilterExceptionType(error) ?? ''))
                return host.ToolResults.Ok({ accepted: false, error: nativeFilterExceptionMessage(error) });
            throw error;
        }
    }
}
export function createNativeFilterPlanningRequirements(creation, host) {
    const input = new NativeJsonElement(creation.Task.TaskInput).clone(), parent = creation.ParentContext, inherited = host.ScopedRequirements(parent)?.ContextScope ?? host.EmptyScope();
    let scope;
    switch (host.ParentContextKind(parent)) {
        case 'Workflow':
            scope = host.InheritWorkflowScope(creation);
            break;
        case 'List':
            scope = host.InheritDataListScope(creation);
            break;
        case 'Action':
        case 'Dashboard':
        case 'ListForm':
            scope = host.CreateCurrentFrame(parent, inherited);
            break;
        default: scope = inherited;
    }
    return { Input: input, ContextScope: host.AppendRange(scope, creation.AdditionalContextFrames), AllowFormulaOperands: input.tryGetProperty('allowFormulaOperands')?.valueKind !== 'False' };
}
export function buildNativeFilterPlanningModelInstructions(context, snapshot, buildBase) {
    let inherited = buildBase(context, snapshot);
    if (!context.RequirementsObject.AllowFormulaOperands)
        inherited += '\nThis filter accepts fixed literal right operands only when an operand is needed. '
            + 'Operand-free IsNull (empty) and IsNotNull (not empty/non-null/filled) remain supported without a fixed value. '
            + 'Do not call filter_plan_formula, use formulaRef, generate expression tokens, or replace a requested dynamic operand with a guessed constant. '
            + 'A merged/upstream left field compared with an explicit constant is a supported fixed-value condition. '
            + 'Only if the right operand itself needs an expression, report it in unresolved and ask for a fixed-value requirement.';
    const formulas = nonnull(context.StateObject.Formulas);
    return formulas.size === 0 ? inherited : inherited + '\nValidated formula references:\n' + serializeNativeJson([...formulas.keys()], { kind: 'array', element: { kind: 'string' } }, 'default');
}
