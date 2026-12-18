import { akAgentDefinitionFromCarrier, decodeAkAgentCarrier } from '../adapters/index.js';
import { assertJson, deepFreeze, exact, int64, object, requireValue } from '../contracts/values.js';
import { readNativeAkAgentDefinition } from '../core/index.js';
import { validateCompleteNativeAkAgentArtifact } from '../core/index.js';
import { NativeAkAgentUpdatePlan } from '../core/index.js';
import { compileNativeJsonSchemaRaw } from '../core/index.js';
import { same } from './step-record.js';
const metadata = new Set(['Name', 'Description', 'IconUrl', 'Status', 'Draft', 'Settings', 'Attr', 'Components']);
const componentMetadata = new Set(['Name', 'Description', 'IconUrl', 'NameDescType', 'Status', 'Settings', 'Attr']);
const protectedFields = (value, editable) => Object.fromEntries(Object.entries(value).filter(([key]) => !editable.has(key)));
export function nativeDefinition(carrier, kind, schema) {
    const definition = akAgentDefinitionFromCarrier(carrier, kind, schema);
    const jsonText = (value, raw, components) => '{' + Object.entries(value).map(([key, value]) => {
        const original = raw[key];
        const content = key === 'Components' && components !== undefined ? components
            : ['Draft', 'Settings', 'IconUrl', 'Attr'].includes(key) && typeof original === 'string' ? original : JSON.stringify(value);
        return `${JSON.stringify(key)}:${content}`;
    }).join(',') + '}';
    return readNativeAkAgentDefinition(jsonText(definition, carrier, '[' + definition.Components.map((item, index) => jsonText(item, carrier.Components[index])).join(',') + ']'));
}
export async function validateNativeBusinessAgentArtifact(context, kind, resourceId, artifact, schema, prior, plan, authority, host, signal) {
    const carrier = decodeAkAgentCarrier(artifact, kind, schema);
    const detail = object(carrier, 'artifact');
    assertJson(detail);
    const originalCarrier = prior && decodeAkAgentCarrier(prior, kind, schema);
    requireValue(carrier.ID === int64(resourceId) && (carrier.AppID === undefined || carrier.AppID === context.scope.appId)
        && (carrier.ListSetID === undefined || carrier.ListSetID === context.scope.listSetId), 'BusinessComponentSaveIdentityMismatch', 'artifact');
    const definition = nativeDefinition(carrier, kind, schema);
    const baseline = originalCarrier ? nativeDefinition(originalCarrier, kind, schema) : null;
    requireValue(definition && Boolean(plan) === Boolean(baseline), 'BusinessAgentUpdatePlanMismatch', 'plan');
    const rootProperties = object(schema.Properties, 'schema.Properties');
    const componentProperties = object(object(object(rootProperties.Components, 'Components').Items, 'Items').Properties, 'Items.Properties');
    const known = (value, properties) => Object.keys(value).every(key => Object.hasOwn(properties, key));
    const newComponent = (value) => known(value, componentProperties) && !Object.hasOwn(value, 'Errors');
    if (baseline && prior && plan && originalCarrier) {
        requireValue(same(protectedFields(detail, metadata), protectedFields(prior, metadata)), 'BusinessAgentProtectedCarrierChanged', 'artifact');
        exact(plan, ['UpdatedPaths', 'EditedComponentIds', 'AddedComponents'], [], 'plan');
        new NativeAkAgentUpdatePlan(host.updatePlanPrimitives, { ...plan, RemovedComponentIds: [] }).ValidateResult(baseline, definition);
        const originals = new Map(originalCarrier.Components.map(component => [component.ID, component]));
        const edited = new Set(plan.EditedComponentIds);
        for (const component of carrier.Components) {
            const original = originals.get(component.ID);
            if (!original)
                requireValue(newComponent(component), 'BusinessAgentNewCarrierMetadata', 'Components');
            else
                requireValue(same(protectedFields(original, componentMetadata), protectedFields(component, componentMetadata))
                    && (edited.has(component.ID) || same(original, component)), 'BusinessAgentProtectedCarrierChanged', 'Components');
        }
    }
    else {
        requireValue(!definition.IsPublished && definition.Status === 0 && !Object.hasOwn(detail, 'Publisher') && !Object.hasOwn(detail, 'PublishDate')
            && known(detail, rootProperties) && carrier.Components.every(newComponent), 'BusinessAgentNewCarrierMetadata', 'artifact');
    }
    const validation = validateCompleteNativeAkAgentArtifact(definition, kind === 'Copilot', baseline);
    let compiled;
    let step = validation.next();
    while (!step.done) {
        signal?.throwIfAborted();
        const request = step.value;
        if (request.kind === 'ReadSchema')
            step = validation.next(await authority.read(request.relativePath, context.allowedScopes, signal));
        else if (request.kind === 'CompileVariableValueSchema') {
            compiled = compileNativeJsonSchemaRaw(request.document.content, { assertFormats: false });
            step = validation.next();
        }
        else if (request.kind === 'EvaluateVariableValue') {
            requireValue(compiled, 'BusinessAgentValueSchemaUnavailable', 'artifact');
            step = validation.next(compiled.evaluateListText(request.value.getRawText()).valid);
        }
        else
            step = validation.next();
    }
    requireValue(step.value === null, 'BusinessAgentArtifactInvalid', step.value?.code ?? 'artifact');
    const { scope, run, actionKey, attempt } = context;
    await host.validateBindings({ scope, run, actionKey, attempt }, definition, baseline, signal);
    signal?.throwIfAborted();
    return deepFreeze(detail);
}
