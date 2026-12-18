// Complete ValidateElementPropertiesAsync from WorkflowNodeValidationTools.cs; business validation stays in Core.
import { NativeJsonElement, NativeJsonDocument } from '../contracts/native-json-element.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { NativeChildRuntimeError } from './native-child-errors.js';
import { NativeWorkflowNodeAgentContext } from './native-workflow-node-context.js';
import { loadNativeWorkflowNodeBuildContract } from './native-workflow-node-contract.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, nativeListObject as n, anyNativeListSequence as any, readNativeWorkflowNodeStencil, getNativeWorkflowRequiredPropertyErrors, getNativeWorkflowNodeAzureOpenAIModeErrors, validateNativeWorkflowNodePropertySchemas, getNativeWorkflowFormulaShapeErrors, findNativeWorkflowEmptyFormulaPaths, getNativeWorkflowTaskFormReferenceErrors, readNativeWorkflowValidationStringValue as stringValue, validateNativeWorkflowMailTaskRequiredEmailFields, validateNativeWorkflowUserTaskAssignments, validateNativeWorkflowTaskDueDate, validateNativeWorkflowNodeGuidFields, validateNativeWorkflowTaskNotifyRules } from '../core/index.js';
export async function validateNativeWorkflowNodeElementProperties(resourceCatalog, current, element, alias, services, signal) {
    signal?.throwIfAborted();
    const errors = [], parsed = Node.parse(element.getRawText(), undefined, {}, services.JsonDomHashContext)?.asObject();
    if (parsed === undefined || parsed === null)
        throw new NativeChildRuntimeError('ArgumentException', 'Workflow node must be a JSON object.', null, 'element');
    const stencil = readNativeWorkflowNodeStencil(parsed);
    try {
        const contract = await loadNativeWorkflowNodeBuildContract(resourceCatalog, stencil, services.ContractPrimitives, signal), allProperties = parsed.get('properties')?.asObject() ?? new Obj([], undefined, services.JsonDomHashContext), declared = new Obj([], undefined, services.JsonDomHashContext);
        for (const [name, property] of allProperties)
            if (n(contract.Properties).has(name))
                declared.set(name, property?.deepClone() ?? null);
        for (const issue of getNativeWorkflowRequiredPropertyErrors(stencil, declared, contract))
            errors.push(`Element '${alias}': ${issue}`);
        for (const issue of getNativeWorkflowNodeAzureOpenAIModeErrors(stencil, declared))
            errors.push(`Element '${alias}': ${issue}`);
        const document = new NativeJsonDocument(declared.toJsonString());
        try {
            const hasFailedFormulaTarget = any(n(n(n(current).State).FormulaDelegationFailures).keys(), target => n(target).startsWith(`${alias}:`));
            for (const issue of validateNativeWorkflowNodePropertySchemas(stencil, document.rootElement, contract, services.PropertyPrimitives, hasFailedFormulaTarget))
                errors.push(`Element '${alias}': ${issue}`);
            for (const issue of getNativeWorkflowFormulaShapeErrors(stencil, document.rootElement, contract, services))
                errors.push(`Element '${alias}': ${issue}`);
            for (const formulaPath of findNativeWorkflowEmptyFormulaPaths(declared, contract, services)) {
                const target = `${alias}:${formulaPath}`;
                if (!n(n(current.State).FormulaDelegationFailures).has(target)) {
                    const schemaPath = services.RegexReplace(formulaPath, '\\[[0-9]+\\]', '[]');
                    errors.push(`Element '${alias}': formula path '${schemaPath}' must be populated through workflow_nodes_delegate_formula.`);
                }
            }
            for (const issue of getNativeWorkflowTaskFormReferenceErrors(n(n(current).Requirements).ContextScope, stencil, document.rootElement, services.DirectContext))
                errors.push(`Element '${alias}': ${issue}`);
            if (stencil === 'HttpRequest' && stringValue(allProperties.get('requesttype')) === 'url' && isBuilderWhitespace(stringValue(allProperties.get('httpaddress')) ?? '')
                && !any(n(current.State).RequiredExpressionTargets, value => value === `${alias}:httpaddress`))
                errors.push(`Element '${alias}': HttpRequest with requesttype 'url' requires a non-empty httpaddress.`);
            if (stencil === 'HttpRequest' && stringValue(allProperties.get('requesttype')) === 'connection') {
                if (isBuilderWhitespace(stringValue(allProperties.get('connectionId')) ?? ''))
                    errors.push(`Element '${alias}': HttpRequest with requesttype 'connection' requires a non-empty connectionId.`);
                if (isBuilderWhitespace(stringValue(allProperties.get('userConnectionId')) ?? ''))
                    errors.push(`Element '${alias}': HttpRequest with requesttype 'connection' requires a non-empty userConnectionId.`);
            }
            validateNativeWorkflowMailTaskRequiredEmailFields(alias, stencil, allProperties, errors);
            validateNativeWorkflowUserTaskAssignments(alias, stencil, allProperties, errors, services);
            validateNativeWorkflowTaskDueDate(alias, stencil, allProperties, errors);
            validateNativeWorkflowNodeGuidFields(alias, allProperties, contract, errors, services);
            validateNativeWorkflowTaskNotifyRules(alias, stencil, allProperties, errors, services);
        }
        finally {
            document.dispose();
        }
    }
    catch (error) {
        if (!services.ExceptionIs(error, 'InvalidDataException') && !services.ExceptionIs(error, 'InvalidOperationException'))
            throw error;
        errors.push(`Element '${alias}' could not load Schema '${stencil}': ${services.ExceptionMessage(error)}`);
    }
    return errors;
}
