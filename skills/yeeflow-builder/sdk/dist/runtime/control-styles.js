import { exact, object, requireValue, text } from '../contracts/values.js';
import { evaluateEmbeddedSchema, formPointerSet } from '../core/index.js';
import { applicationStyleOptions, bindNativeCustomTypographyOptions, describeStyleFields, fieldsForLayout, mergeNativeColorOptions, prepareNativeControlStyleChanges, readNativeControlStyleCatalog } from './native-form-control-styles.js';
/** Local draft handoff. The owning object route validates and saves the enclosing definition. */
export async function runControlStyles(catalog, raw, signal) {
    const input = exact(raw, ['control'], ['requirement', 'parentType', 'target', 'mode', 'state', 'applicationLayout', 'proposal'], 'controlStyle');
    const control = object(input.control, 'control');
    const controlId = text(control.id, 'control.id'), controlType = text(control.type, 'control.type');
    const requirement = input.requirement == null ? null : text(input.requirement, 'requirement');
    const target = input.target == null ? null : text(input.target, 'target');
    const mode = input.mode == null ? null : text(input.mode, 'mode');
    const state = input.state == null ? null : text(input.state, 'state');
    requireValue(mode == null || mode === 'editable' || mode === 'readonly', 'InvalidStyleMode', 'mode');
    const parentType = input.parentType == null ? null : text(input.parentType, 'parentType');
    const owner = await catalog.resolveInstruction('FormControlAgent', signal);
    const styles = await readNativeControlStyleCatalog({
        async GetAsync(path, scopes, token) { return { Content: (await catalog.get(path, scopes, token)).content }; },
    }, owner.allowedScopes, controlType, target, mode, state, signal, parentType);
    styles.fields = fieldsForLayout(control, styles.fields);
    const options = applicationStyleOptions(input.applicationLayout, styles.fields.some(field => field.typographyPath === field.path), styles.fields.some(field => field.colorPaths?.length));
    const fields = bindNativeCustomTypographyOptions(styles.fields, options.fonts);
    const colorOptions = mergeNativeColorOptions(styles.colorOptions, options.colors);
    const task = { controlId, controlType, parentType, requirement, fields: describeStyleFields(control, fields), colorOptions };
    if (requirement === null && input.proposal === undefined)
        return { status: 'Ready', ...task, unavailable: styles.unavailable };
    const snapshot = await catalog.resolveBuilderSnapshot('ControlStyleAgent', signal);
    requireValue(snapshot.resultSchemaJson, 'ControlStyleResultSchemaUnavailable', 'ControlStyleAgent');
    if (input.proposal === undefined)
        return { status: 'AwaitingProposal', agentType: snapshot.agentType,
            instructions: snapshot.instructions, resultSchema: JSON.parse(snapshot.resultSchemaJson),
            task,
            unavailable: styles.unavailable };
    const proposal = object(input.proposal, 'proposal');
    const diagnostics = evaluateEmbeddedSchema(snapshot.resultSchemaJson, proposal);
    if (diagnostics.length)
        return { status: 'InvalidProposal', diagnostics };
    requireValue(proposal.controlId === controlId, 'ControlStyleTargetMismatch', 'proposal.controlId');
    if (proposal.clarification)
        return { status: 'Clarification', clarification: proposal.clarification };
    try {
        const changes = prepareNativeControlStyleChanges(control, fields, proposal.changes, parentType, colorOptions);
        const updated = structuredClone(control);
        for (const change of changes)
            formPointerSet(updated, change.path, change.value);
        return { status: 'Prepared', control: updated, changedPaths: changes.map(change => change.path) };
    }
    catch (error) {
        if (!(error instanceof Error))
            throw error;
        return { status: 'InvalidProposal', reason: error.message };
    }
}
