import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonDomNode, NativeJsonDomObject, NativeJsonDomValue, nativeJsonDomTypes, projectNativeFormRoots, updateNativeWorkflowFormHeadingTitles, setNativePublicFormHeadingValue, summarizeNativeDataListForm } from '../core/index.js';
import { NativeWorkflowFormAgentState, isNativeListFormUpdate } from './native-form-context.js';
import { NativeDataListFormSupport } from './native-datalist-form-support.js';
import { NativeSampleJsonIdRegenerator, regenerateNativeReservedFormIds } from './native-sample-json-id-regenerator.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { NativeChildRuntimeError, nativeChildRequired, nativeChildArgument } from './native-child-errors.js';
const invalidData = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
function parseObject(content, message, bindings) {
    return NativeJsonDomNode.parse(content, undefined, {}, bindings.JsonDomHashContext)?.asObject() ?? invalidData(message);
}
function normalizeSampleFile(sampleFile) {
    const selected = sampleFile === null || isBuilderWhitespace(sampleFile) ? 'default.json' : trimBuilderWhitespace(sampleFile);
    if (selected.includes('/') || selected.includes('\\') || selected === '.' || selected === '..')
        nativeChildArgument('sampleFile must be a file name in samples/workflow/form.', 'sampleFile');
    return selected;
}
function workflowResult(form) {
    const roots = form.get('formdef')?.get('children')?.asArray() ?? invalidData('Workflow Form must contain a children array.');
    const controls = projectNativeFormRoots(roots);
    const title = form.get('title');
    if (title === null)
        throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
    // Source title GetValue executes before type access/conversion in the anonymous result.
    const titleText = title.getValue(nativeJsonDomTypes.string);
    const type = form.get('type');
    if (type === null)
        throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
    return new NativeToolExecutionResult({ initialized: true, title: titleText, formType: type.getValue(nativeJsonDomTypes.int32), controls });
}
/** Complete original Workflow FormInitTool.Handler.InitializeAsync. */
export function createNativeWorkflowFormInitHandler(bindings) {
    return async (formName, formType, formDescription = null, sampleFile = null, cancellationToken) => {
        nativeChildRequired(formName, 'formName');
        if (formType !== 1 && formType !== 2 && formType !== 5) {
            const error = new NativeChildRuntimeError('ArgumentOutOfRangeException', `Form type must be 1 (request), 2 (task), or 5 (print). (Parameter 'formType')\nActual value was ${formType}.`, null, 'formType');
            Object.defineProperty(error, 'actualValue', { value: formType, enumerable: true });
            throw error;
        }
        const current = bindings.AgentContext.GetRequired(bindings.ContextType), reservedId = current.Requirements.ReservedFormId;
        const existing = reservedId === null ? null : current.State.Definition;
        if (existing !== null) {
            const id = existing.tryGetProperty('id');
            if (id === undefined || id.getString() !== reservedId)
                invalidData('Reserved Form state has an invalid identity or structure.');
            const formdef = existing.tryGetProperty('formdef');
            if (formdef?.valueKind !== 'Object' || formdef.tryGetProperty('children')?.valueKind !== 'Array')
                invalidData('Reserved Form state has an invalid identity or structure.');
            return workflowResult(parseObject(existing.getRawText(), 'Reserved Form state has an invalid identity or structure.', bindings));
        }
        const selected = normalizeSampleFile(sampleFile);
        const sample = await bindings.ResourceCatalog.GetAsync(`samples/workflow/form/${selected}`, ['workflow/form'], cancellationToken);
        if (sample === null)
            throw new NativeChildRuntimeError('InvalidOperationException', `Workflow form sample '${selected}' was not found.`);
        const form = parseObject(sample.Content, `Workflow form sample '${selected}' must contain a JSON object.`, bindings);
        const definition = form.get('formdef')?.asObject() ?? invalidData(`Workflow form sample '${selected}' must contain a formdef object.`);
        if (reservedId === null)
            NativeSampleJsonIdRegenerator.RegenerateIds(form);
        else
            regenerateNativeReservedFormIds(form, reservedId);
        updateNativeWorkflowFormHeadingTitles(definition, trimBuilderWhitespace(formName), formDescription === null ? '' : trimBuilderWhitespace(formDescription));
        form.set('type', NativeJsonDomValue.create(formType, nativeJsonDomTypes.int32));
        definition.set('pagetype', NativeJsonDomValue.create(formType, nativeJsonDomTypes.int32));
        form.set('title', NativeJsonDomValue.create(trimBuilderWhitespace(formName), nativeJsonDomTypes.string));
        definition.set('title', NativeJsonDomValue.create(trimBuilderWhitespace(formName), nativeJsonDomTypes.string));
        const published = bindings.SerializeDefaultNodeToElement(form);
        await bindings.AgentContext.UpdateStateAsync(bindings.ContextType, value => new NativeWorkflowFormAgentState({ ...value.State, Definition: published }), cancellationToken);
        return workflowResult(form);
    };
}
/** Complete original DataListFormInitTool.Handler.ExecuteAsync and DataListFormSupport.SaveAsync. */
export function createNativeDataListFormInitHandler(bindings) {
    return async (title, description = '', cancellationToken) => {
        const current = bindings.AgentContext.GetRequired(bindings.ContextType);
        if (isNativeListFormUpdate(bindings.AgentContext.Current.AgentType, current.Requirements.FormIntent))
            return NativeToolExecutionResult.Reject('datalist_form_update_cannot_initialize', 'Use the existing Form definition when updating a Form.');
        nativeChildRequired(title, 'title');
        const samplePath = bindings.AgentContext.Current.AgentType === 'PublicFormFormAgent'
            ? 'samples/datalist/publicform/form/default.json' : 'samples/datalist/form/default.json';
        const scopes = bindings.AgentContext.Current.AgentType === 'PublicFormFormAgent'
            ? ['datalist/publicform/form', 'datalist/form'] : ['datalist/form'];
        const sample = await bindings.ResourceCatalog.GetAsync(samplePath, scopes, cancellationToken);
        if (sample === null)
            return NativeToolExecutionResult.Reject('datalist_form_sample_not_found', 'Data List Form default sample was not found.');
        const definition = parseObject(sample.Content, `Data List Form sample '${sample.RelativePath}' must contain a JSON object.`, bindings);
        NativeSampleJsonIdRegenerator.RegenerateIds(definition);
        definition.set('title', NativeJsonDomValue.create(trimBuilderWhitespace(title), nativeJsonDomTypes.string));
        if (bindings.AgentContext.Current.AgentType === 'PublicFormFormAgent') {
            setNativePublicFormHeadingValue(definition, 'public_form_title_text', trimBuilderWhitespace(title));
            setNativePublicFormHeadingValue(definition, 'public_form_description', description === null ? '' : trimBuilderWhitespace(description));
        }
        await new NativeDataListFormSupport(bindings).SaveAsync(definition, cancellationToken);
        return new NativeToolExecutionResult({ initialized: true, title: trimBuilderWhitespace(title), controls: summarizeNativeDataListForm(definition.get('children')) });
    };
}
