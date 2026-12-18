import { deepFreeze } from '../contracts/values.js';
import { NativeJsonParseError, NativeJsonValueError } from '../contracts/provider-json.js';
import { AkAgentDefinitionError, AkAgentInitializationError, applyCompleteAkAgentCreationEntry, completeAkAgentCreatedComponent, prepareCompleteAkAgentInitializationPatch, validateCompleteAkAgentArtifact, validateCompleteAkAgentCreationShape, validateCompleteAkAgentTemperatureApproval } from '../core/index.js';
/** Actual initialize Handler ordering. All native codec/source/plan/persistence dependencies are mandatory;
 * the domain does not substitute finite component fixtures or an approving validator for those services.
 */
export async function createCompleteAkAgentDraft(definition, context) {
    const entry = deepFreeze(structuredClone(context.entry));
    const resources = deepFreeze(structuredClone([...context.resources])), currentConnections = deepFreeze(structuredClone(context.currentConnections));
    const codec = context.codec, deserialize = codec.deserializeDefinition, services = context.services;
    const { nextId, resolveTemperatureApproval, resolveConnections, initializeComponentSettings, resolveValidationBaseline, commitDraft } = services;
    const signal = context.signal;
    const unchanged = () => {
        signal?.throwIfAborted();
        if (context.codec !== codec || codec.deserializeDefinition !== deserialize || context.services !== services
            || services.nextId !== nextId || services.resolveTemperatureApproval !== resolveTemperatureApproval
            || services.resolveConnections !== resolveConnections || services.initializeComponentSettings !== initializeComponentSettings
            || services.resolveValidationBaseline !== resolveValidationBaseline || services.commitDraft !== commitDraft)
            throw new Error('Agent initialization service changed during invocation.');
    };
    unchanged();
    try {
        const patch = prepareCompleteAkAgentInitializationPatch(definition);
        if (entry.copilot && patch.Draft != null && typeof patch.Draft === 'object' && !Array.isArray(patch.Draft)
            && !Object.hasOwn(patch.Draft, 'Prompt'))
            patch.Draft.Prompt = null;
        const input = structuredClone(deserialize.call(codec, patch));
        unchanged();
        if (!input)
            throw new AkAgentInitializationError('agent_definition_invalid', 'definition must contain an AgentInfo object.');
        validateCompleteAkAgentCreationShape(input);
        if (input.Draft.Model?.Temperature != null) {
            const approval = structuredClone(await resolveTemperatureApproval.call(services, structuredClone(input.Draft.Model), signal));
            unchanged();
            validateCompleteAkAgentTemperatureApproval(input.Draft.Model, undefined, approval);
        }
        const selected = applyCompleteAkAgentCreationEntry(input, patch, entry);
        const connections = selected.Components.some(component => component.Type === 2 && [7, 9].includes(component.SubType))
            ? deepFreeze(structuredClone(await resolveConnections.call(services, signal))) : currentConnections;
        unchanged();
        const agentId = nextId.call(services), components = [];
        for (const component of selected.Components) {
            const settings = await initializeComponentSettings.call(services, structuredClone(component), selected.Type, connections, signal);
            unchanged();
            components.push(completeAkAgentCreatedComponent(component, settings, () => nextId.call(services)));
        }
        const result = { ...selected, ID: agentId, Components: components };
        const baseline = await resolveValidationBaseline.call(services, signal);
        unchanged();
        const rejection = validateCompleteAkAgentArtifact(result, entry.copilot, resources, baseline);
        if (rejection)
            return { accepted: false, rejection };
        // Persist the validated draft before reporting success, as CommitDraftAsync does.
        await commitDraft.call(services, structuredClone(result), connections, signal);
        unchanged();
        return { accepted: true, definition: deepFreeze(structuredClone(result)), message: 'AgentInfo definition was generated and validated.' };
    }
    catch (error) {
        if (error instanceof AkAgentInitializationError)
            return { accepted: false, rejection: { code: error.code, message: error.message, ...error.component } };
        if (error instanceof AkAgentDefinitionError || error instanceof NativeJsonParseError || error instanceof NativeJsonValueError)
            return { accepted: false, rejection: { code: 'agent_definition_invalid', message: error.message } };
        throw error;
    }
}
