import { randomUUID } from 'node:crypto';
import { NativeBuilderResourceKind } from '../contracts/native-agent-resources.js';
import { assertJson, deepFreeze, exact, ProtocolError, requireValue } from '../contracts/values.js';
import { appendControlValidationRule, compileJsonSchema, editDynamicDisplayRule, locateControlRuleTarget, readControlRules } from '../core/index.js';
import { controlValidationSchemaRef } from '../core/domains/form/control-rules/index.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { NativeAIToolExecutionPolicy } from './native-builder-tool-platform.js';
import { nativeControlRuleToolContracts } from './native-control-rule-tool-contract.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
export const CONTROL_RULE_TOOL_NAMES = deepFreeze({ read: 'control_read_rules', display: 'control_upsert_dynamic_display_rule',
    validation: 'control_apply_custom_validation', sublistFieldValidation: 'sublist_apply_field_validation' });
/** State and scopes are injected by the host for its current Control Agent; they are not tool inputs. */
export class NativeControlRuleTools {
    state;
    resourceCatalog;
    static CreateBindings(platform) {
        return Object.values(CONTROL_RULE_TOOL_NAMES).map(name => platform.CreateBinding(new ControlRuleAgentTool(name, platform).CreateRegistration(), nativeControlRuleToolContracts[name].owners));
    }
    #scopes;
    constructor(state, resourceCatalog, allowedScopes) {
        this.state = state;
        this.resourceCatalog = resourceCatalog;
        this.#scopes = Object.freeze([...allowedScopes]);
    }
    async schema(path, signal) {
        const document = await this.resourceCatalog.GetAsync(path, this.#scopes, signal);
        signal?.throwIfAborted();
        requireValue(document?.Kind === NativeBuilderResourceKind.Schema && document.RelativePath === path, 'ControlRuleSchemaUnavailable', path);
        const schema = JSON.parse(document.Content);
        assertJson(schema);
        return { schema, schemaEvidence: { path, contentHash: document.ContentHash } };
    }
    async baseline(selector, signal) {
        signal?.throwIfAborted();
        const live = await this.state.read(signal);
        assertJson(live.definition);
        const draft = { ...live, definition: structuredClone(live.definition), pendingFormulaArtifacts: new Map(structuredClone([...live.pendingFormulaArtifacts])) };
        const target = locateControlRuleTarget(draft.definition, selector, draft.owner === 'WorkflowSublistControlAgent');
        return { draft, target, ...await this.schema(`schemas/control/${target.ownerType}/schema.json`, signal) };
    }
    async read(input, signal) {
        const selector = structuredClone(input);
        exact(selector, ['field' in selector ? 'field' : 'controlId'], [], 'selector');
        const { draft, target, schema, schemaEvidence } = await this.baseline(selector, signal);
        return deepFreeze({ ...readControlRules(target, schema), schemaEvidence, revision: draft.revision });
    }
    async mutate(selector, apply, signal) {
        const { draft, target, schema } = await this.baseline(selector, signal);
        const consumed = new Set();
        const resolveFormula = (runId, type) => {
            const artifact = draft.pendingFormulaArtifacts.get(runId);
            requireValue(artifact, 'ControlRuleFormulaNotPending', runId);
            requireValue(artifact.valueType === type && Array.isArray(artifact.tokens) && artifact.tokens.length > 0, 'ControlRuleFormulaTypeInvalid', runId);
            assertJson(artifact.tokens);
            consumed.add(runId);
            return structuredClone([...artifact.tokens]);
        };
        const result = await apply(draft, target, schema, resolveFormula);
        signal?.throwIfAborted();
        const revision = await this.state.commit(draft.revision, { definition: draft.definition, consumedFormulaRunIds: [...consumed] }, signal);
        return deepFreeze({ ...result, revision });
    }
    async appendValidation(target, schema, edit, formula, signal) {
        const ref = controlValidationSchemaRef(target, schema);
        let validate;
        if (ref !== undefined) {
            const validator = compileJsonSchema((await this.schema(ref, signal)).schema, { assertFormats: true });
            validate = (rules, controlId) => requireValue(validator.evaluate(rules).valid, 'ControlRuleValidationSchemaInvalid', controlId);
        }
        return appendControlValidationRule(target, schema, edit, formula, randomUUID, validate);
    }
    async InvokeAsync(name, input, signal) {
        signal?.throwIfAborted();
        const contract = nativeControlRuleToolContracts[name];
        const validation = compileJsonSchema(contract.schema).evaluate(input);
        if (!validation.valid)
            return NativeToolExecutionResult.Reject('tool_arguments_invalid', 'Control rule arguments do not match the tool Schema.', validation.issues);
        try {
            switch (name) {
                case CONTROL_RULE_TOOL_NAMES.read: return NativeToolExecutionResult.Ok(await this.read(input, signal));
                case CONTROL_RULE_TOOL_NAMES.display: return NativeToolExecutionResult.Ok(await this.upsertDynamicDisplay(input, signal));
                case CONTROL_RULE_TOOL_NAMES.validation: return NativeToolExecutionResult.Ok(await this.applyCustomValidation(input, signal));
                case CONTROL_RULE_TOOL_NAMES.sublistFieldValidation: return NativeToolExecutionResult.Ok(await this.applySublistFieldValidation(input, signal));
            }
        }
        catch (error) {
            if (error instanceof ProtocolError && /^(ControlRule|InvalidInt64)/.test(error.code))
                return NativeToolExecutionResult.Reject(error.code, error.message, { path: error.path });
            throw error;
        }
    }
    upsertDynamicDisplay(input, signal) {
        const edit = structuredClone(input);
        return this.mutate({ controlId: edit.controlId }, (_draft, target, schema, formula) => editDynamicDisplayRule(target, schema, edit, formula, randomUUID), signal);
    }
    applyCustomValidation(input, signal) {
        const edit = structuredClone(input);
        return this.mutate({ controlId: edit.controlId }, (draft, target, schema, formula) => {
            requireValue(draft.owner === 'FormControlAgent' || draft.owner === 'WorkflowSublistControlAgent', 'ControlRuleValidationContextInvalid', draft.owner);
            requireValue(draft.owner !== 'WorkflowSublistControlAgent' || target.root === target.node, 'ControlRuleSublistFieldToolRequired', 'controlId');
            return this.appendValidation(target, schema, edit, formula, signal);
        }, signal);
    }
    applySublistFieldValidation(input, signal) {
        const edit = structuredClone(input);
        return this.mutate({ field: edit.field }, (_draft, target, schema, formula) => this.appendValidation(target, schema, edit, formula, signal), signal);
    }
}
class ControlRuleAgentTool extends NativeAIBuilderTool {
    Name;
    bindings;
    constructor(Name, bindings) {
        super(bindings.base);
        this.Name = Name;
        this.bindings = bindings;
    }
    get EventDisplayName() { return nativeControlRuleToolContracts[this.Name].event; }
    get Description() { return nativeControlRuleToolContracts[this.Name].description; }
    get Policy() { return this.Platform.MaterializeExecutionPolicy(new NativeAIToolExecutionPolicy(false, this.Name === CONTROL_RULE_TOOL_NAMES.read)); }
    get ValidateTopLevelArguments() { return true; }
    get InputSchemaJson() { return JSON.stringify(nativeControlRuleToolContracts[this.Name].schema); }
    CreateHandler(context) {
        const tools = this.bindings.CreateTools(context);
        return this.bindings.BindHandler((input, signal) => tools.InvokeAsync(this.Name, input, signal));
    }
    CreateEventDescription(call) { return this.DescribeEvent(call, nativeControlRuleToolContracts[this.Name].keys); }
}
