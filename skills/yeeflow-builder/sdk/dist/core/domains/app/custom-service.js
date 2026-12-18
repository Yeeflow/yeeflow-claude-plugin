import { deepFreeze } from '../../../contracts/values.js';
import { compileJsonSchema } from '../../json-schema.js';
import { contentDigest } from '../../content-digest.js';
import { validateCustomCode } from '../custom-code/validation.js';
import { ordinalIgnoreCaseKey } from '../../../contracts/ordinal.js';
export { ordinalIgnoreCaseKey } from '../../../contracts/ordinal.js';
export class CustomServiceValidationError extends Error {
}
const object = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const reject = (code, message) => ({ kind: 'rejected', code, message });
export function validateCustomServiceVariables(config) {
    for (const group of [config.params, config.connections, config.outputs])
        if (new Set(group.map(variable => ordinalIgnoreCaseKey(variable.id))).size !== group.length)
            throw new CustomServiceValidationError('Variable IDs must be unique ignoring case within each group.');
}
/** Copies the fixed result contract and removes the editor-owned source property. */
export function customServiceConfigurationSchema(resultSchema) {
    if (!object(resultSchema) || !object(resultSchema.properties) || !Array.isArray(resultSchema.required))
        throw new Error('Invalid fixed Custom Service result Schema.');
    const schema = structuredClone(resultSchema);
    delete schema.properties.DraftCode;
    schema.required = schema.required.filter(value => value !== 'DraftCode');
    return schema;
}
export function customServiceInitializeInputSchema(resultSchema) {
    return { type: 'object', additionalProperties: false, required: ['configuration'], properties: { configuration: customServiceConfigurationSchema(resultSchema) } };
}
function approvedDesign(input) {
    if (!input?.trim())
        throw new CustomServiceValidationError('The approved service design is required.');
    try {
        const value = JSON.parse(input);
        if (object(value) && typeof value.ApprovedDesign === 'string')
            return value.ApprovedDesign;
    }
    catch { /* The approved App execution design can be plain text. */ }
    return input;
}
// Invocation-specific guidance mirrors AppCustomServiceInitializeTool, rather than changing the shared editor profile.
const existingCodeEditingInstructions = `Read the existing document once with getCode. If it returns the complete current
document, edit from that code and lineLengths; do not repeat it with getCodeRange
or query getDocumentSymbols for declarations already visible. Read again only if
the prior result was incomplete or a changed document leaves the target unknown.
For applyEdits, use the documentVersion and zero-based positions from that read.
All edits in one batch refer to the same original document. Symbol Range and
SelectionRange may end at an identifier, not at the end of its declaration.
To add a declaration after a statement, insert at the next line's character 0,
or at the current line's reported lineLengths value with a leading newline.
Never insert between a variable name and its initializer. Check the exact line
text and its reported length before forming each range; do not guess columns.
After the write, call validateCode directly. Repair any reported syntax errors
and validate the new version; complete only after valid:true for that version.`;
export function initializeCompleteCustomService(configuration, context) {
    if (context.state.service)
        return reject('custom_service_already_initialized', 'Service already assembled.');
    if (!compileJsonSchema(customServiceConfigurationSchema(context.resultSchema)).evaluate(configuration).valid)
        return reject('custom_service_invalid', 'Supply service metadata and variables without DraftCode.');
    const definition = { ...structuredClone(configuration), DraftCode: '' };
    try {
        if (definition.Category !== context.applicationCategory)
            throw new CustomServiceValidationError('Category must match the current host application.');
        if (definition.ID !== context.existing?.ID)
            throw new CustomServiceValidationError('Use the existing service ID only for editing; omit ID for creation.');
        if (!Object.hasOwn(configuration, 'Description') && context.existing?.Description !== undefined)
            definition.Description = context.existing.Description;
        validateCustomServiceVariables(definition.DraftConfig);
        if (!context.compiler)
            throw new CustomServiceValidationError('The host must configure the service compiler.');
        const initial = context.existing?.DraftCode.trim() ? { codeType: 'service', language: 'typescript', code: context.existing.DraftCode, documentVersion: 0 } : undefined;
        const task = approvedDesign(context.taskInput);
        return deepFreeze({ kind: 'prepared', definition, editorRequest: { agentType: context.editor.agentType, displayTitle: 'Edit service source',
                operationKey: 'custom-service:draft-code', startMode: 'executeApprovedPlan', ...(initial ? { initialDefinition: initial } : {}),
                userMessage: { codeType: 'service', task, service: { Name: definition.Name, ...(definition.Description !== undefined ? { Description: definition.Description } : {}), DraftConfig: structuredClone(definition.DraftConfig) },
                    ...(initial ? { editingInstructions: existingCodeEditingInstructions } : {}) } } });
    }
    catch (error) {
        if (!(error instanceof CustomServiceValidationError))
            throw error;
        return reject('custom_service_invalid', error.message);
    }
}
/** Validates the exact trusted child artifact and compiles it before returning a state candidate. */
export async function resumeCompleteCustomService(definition, codeRunId, children, context) {
    if (children.length !== 1)
        return reject('custom_service_code_invalid', 'Exactly one service code result is required.');
    const child = children[0];
    if (child.terminalError)
        return { kind: 'terminal', ...structuredClone(child.terminalError) };
    if (!child.isSuccessful || !child.artifact)
        return child.structuredOutcome !== undefined ? { kind: 'outcome', content: structuredClone(child.structuredOutcome) }
            : reject('custom_service_code_failed', child.errorMessage ?? 'Service code editing did not complete.');
    const artifact = child.artifact;
    if (child.task.agentType !== context.editor.agentType || child.task.parentRunId !== context.parentRunId || child.task.runId !== codeRunId || artifact.runId !== codeRunId
        || artifact.artifactType !== context.editor.outputArtifactType || artifact.schemaVersion !== context.editor.outputSchemaVersion || contentDigest(artifact.content) !== artifact.contentHash)
        return reject('custom_service_code_invalid', 'Service code artifact does not match this editor task.');
    let code;
    try {
        code = JSON.parse(artifact.content);
    }
    catch {
        return reject('custom_service_code_invalid', 'Invalid service code document JSON.');
    }
    if (!object(code) || code.codeType !== 'service' || code.language !== 'typescript' || typeof code.documentVersion !== 'number' || !Number.isInteger(code.documentVersion)
        || code.documentVersion < 1 || code.documentVersion > 2147483647 || typeof code.code !== 'string' || !code.code.trim())
        return reject('custom_service_code_invalid', 'The service editor must return a written TypeScript service document.');
    if (context.state.service) {
        if (context.state.codeArtifactHash !== artifact.contentHash || context.state.codeArtifactRunId !== artifact.runId)
            return reject('custom_service_code_invalid', 'A different code artifact has already completed this service.');
        return deepFreeze({ kind: 'complete', message: 'Complete custom service draft assembled.', service: structuredClone(context.state.service), state: structuredClone(context.state) });
    }
    if (!context.compiler)
        return reject('custom_service_code_invalid', 'The service compiler is unavailable.');
    const validation = await validateCustomCode('service', code.code, context.compiler);
    if (!validation.valid)
        return { kind: 'rejected', code: 'custom_service_code_invalid', message: 'Service code validation failed.', diagnostics: validation.diagnostics };
    const service = { ...structuredClone(definition), ID: definition.ID ?? context.nextId(), DraftCode: code.code };
    if (!compileJsonSchema(context.resultSchema).evaluate(service).valid)
        return reject('custom_service_code_invalid', 'Complete service does not match its Schema.');
    return deepFreeze({ kind: 'complete', message: 'Complete custom service draft assembled.', service, state: { service: structuredClone(service), codeArtifactRunId: artifact.runId, codeArtifactHash: artifact.contentHash } });
}
function findKey(value, name) { return Object.keys(value).find(key => ordinalIgnoreCaseKey(key) === ordinalIgnoreCaseKey(name)) ?? name; }
function findHostKey(value, name) { return Object.keys(value).reverse().find(key => ordinalIgnoreCaseKey(key) === ordinalIgnoreCaseKey(name)) ?? name; }
function variablesFromHost(value) {
    if (!object(value))
        throw new CustomServiceValidationError('Missing service variable configuration.');
    const group = (name) => {
        const items = value[findHostKey(value, name)];
        if (items === undefined)
            return [];
        if (!Array.isArray(items))
            throw new CustomServiceValidationError('Invalid service variable configuration.');
        return items.map(item => {
            if (!object(item))
                throw new CustomServiceValidationError('Invalid service variable configuration.');
            const id = item[findHostKey(item, 'id')], type = item[findHostKey(item, 'type')], desc = item[findHostKey(item, 'desc')];
            if (typeof id !== 'string' || typeof type !== 'string' || desc != null && typeof desc !== 'string')
                throw new CustomServiceValidationError('Invalid service variable configuration.');
            return { id, type, ...(typeof desc === 'string' ? { desc } : {}) };
        });
    };
    return { params: group('params'), connections: group('connections'), outputs: group('outputs') };
}
export function customServiceFromHost(value, category) {
    return { ID: value.ID, Category: category, Name: value.Name, ...(value.Description !== undefined ? { Description: value.Description } : {}),
        ImplType: String(value.ImplType), DraftCode: value.DraftCode, DraftConfig: variablesFromHost(value.DraftConfig) };
}
/** Retains host-only config and matching per-variable extensions, including original property casing. */
export function customServiceToHost(value, existing) {
    if (!value.ID || !/^[+-]?\d+$/.test(value.ID.trim()) || BigInt(value.ID) < -9223372036854775808n || BigInt(value.ID) > 9223372036854775807n)
        throw new CustomServiceValidationError('Invalid service Int64 ID.');
    if (!/^[+-]?\d+$/.test(value.ImplType.trim()) || BigInt(value.ImplType) < -2147483648n || BigInt(value.ImplType) > 2147483647n)
        throw new CustomServiceValidationError('Invalid service implementation type.');
    const root = object(existing?.DraftConfig) ? structuredClone(existing.DraftConfig) : {};
    for (const name of ['params', 'connections', 'outputs']) {
        const key = findKey(root, name), previous = root[key];
        root[key] = value.DraftConfig[name].map(variable => {
            const matches = Array.isArray(previous) ? previous.filter(item => object(item) && typeof item[findKey(item, 'id')] === 'string' && ordinalIgnoreCaseKey(item[findKey(item, 'id')]) === ordinalIgnoreCaseKey(variable.id)) : [];
            if (matches.length > 1)
                throw new Error('Sequence contains more than one matching element');
            const item = matches[0] && object(matches[0]) ? structuredClone(matches[0]) : {};
            item[findKey(item, 'id')] = variable.id;
            item[findKey(item, 'type')] = variable.type;
            if (variable.desc !== undefined)
                item[findKey(item, 'desc')] = variable.desc;
            return item;
        });
    }
    return { ID: String(BigInt(value.ID)), Name: value.Name, ...(value.Description !== undefined ? { Description: value.Description } : {}),
        ImplType: Number(value.ImplType), DraftCode: value.DraftCode, DraftConfig: root, Status: existing?.Status ?? 0, ...(existing?.ExtData !== undefined ? { ExtData: structuredClone(existing.ExtData) } : {}) };
}
/** Runs inside the runtime's resolved approved execution boundary, before save and independent readback. */
export function prepareCompleteCustomServiceSave(artifact, context) {
    if (contentDigest(artifact.content) !== artifact.contentHash || artifact.artifactType !== context.executor.outputArtifactType || artifact.schemaVersion !== context.executor.outputSchemaVersion)
        throw new CustomServiceValidationError('Prepared setting artifact identity or hash changed.');
    return prepareCustomServiceDefinitionSave(JSON.parse(artifact.content), context);
}
export function prepareCustomServiceDefinitionSave(value, context) {
    compileJsonSchema(context.resultSchema).validate(value);
    const service = structuredClone(value);
    if (!context.baseline && service.ID === undefined && context.allocatedCreateId !== undefined)
        service.ID = context.allocatedCreateId;
    const id = service.ID;
    if (context.targetServiceIds.length > 1 || context.targetServiceIds.length === 1 && context.targetServiceIds[0] !== id
        || service.Category !== context.applicationCategory || !id || !/^[+-]?\d+$/.test(id.trim()) || BigInt(id) <= 0 || BigInt(id) > 9223372036854775807n)
        throw new CustomServiceValidationError('Custom service identity or application scope differs from the approved plan.');
    if (context.baseline && context.baseline.ID !== id)
        throw new CustomServiceValidationError('Custom service baseline identity differs from the approved plan.');
    if (service.Description === undefined && context.baseline?.Description !== undefined)
        service.Description = context.baseline.Description;
    validateCustomServiceVariables(service.DraftConfig);
    return deepFreeze(customServiceToHost(service, context.baseline));
}
const sameValue = (a, b) => {
    if (a === b)
        return true;
    if (Array.isArray(a) && Array.isArray(b))
        return a.length === b.length && a.every((v, i) => sameValue(v, b[i]));
    return object(a) && object(b) && Object.keys(a).length === Object.keys(b).length && Object.keys(a).every(key => Object.hasOwn(b, key) && sameValue(a[key], b[key]));
};
/** Actual native readback compares every serialized property, retaining array order and extensions. */
export function customServiceReadbackDifferences(expected, actual) {
    const a = expected, b = actual;
    return [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(key => !sameValue(a[key], b[key]));
}
