import { NativeChildAgentStartMode } from '../contracts/native-child-agent.js';
import { contentDigest } from '../contracts/content-digest.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeJsonParseError } from '../contracts/provider-json.js';
import { canonicalFormControlType, isNativeFormAnalyticsControlType, NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomValue, nativeJsonDomTypes, prepareNativeLegacyFormControlForEdit, publishNativeFormControlNode, writeNativeWorkflowFormContextFrame } from '../core/index.js';
import { createNativeContextFrame } from './native-context-scope.js';
import { NativeToolExecutionResult as Result } from './native-tool-execution-result.js';
const agent = 'FormControlAgent';
const artifactType = 'workflow-control-definition';
const unavailable = () => ({ error: Result.Reject('designer_child_bridge_unavailable', 'This host has no validated Workflow Designer bridge for this target.') });
const removedProperties = (before, after, prefix = '') => [...before].flatMap(([key, old]) => {
    const path = `${prefix}/${key.replace(/~/g, '~0').replace(/\//g, '~1')}`;
    const next = after.get(key);
    return !after.containsKey(key) ? [path] : old instanceof Obj && next instanceof Obj ? removedProperties(old, next, path) : [];
});
function changedProperties(before, after) {
    const patch = new Obj(undefined, after.options, after.hashContext);
    for (const [key, next] of after) {
        const previous = before.get(key);
        if (before.containsKey(key) && Node.deepEquals(previous, next))
            continue;
        if (previous instanceof Obj && next instanceof Obj) {
            const nested = changedProperties(previous, next);
            if (nested.count > 0)
                patch.set(key, nested);
        }
        else
            patch.set(key, next?.deepClone() ?? null);
    }
    return patch;
}
export function createNativeWorkflowDesignerControlBridge(context, bindings, otherTargets) {
    const hash = bindings.builder.Bindings.JsonDomHashContext;
    const parse = (value) => Node.parse(value.getRawText(), undefined, {}, hash)?.asObject() ?? null;
    const text = (value, key) => {
        const property = value.tryGetProperty(key);
        return property?.valueKind === 'String' ? property.getString() : null;
    };
    return {
        async Prepare(state, original, signal) {
            const target = state.Target;
            if (target?.Kind !== 'control' || state.ReplacementType !== null)
                return otherTargets?.Prepare(state, original, signal) ?? unavailable();
            signal?.throwIfAborted();
            const id = target.Id, formId = target.FormId, controlType = text(original, 'type'), requirement = state.Requirement;
            if (!id || !formId || !controlType?.trim() || !requirement?.trim() || text(original, 'id') !== id
                || original.tryGetProperty('formID') !== undefined && text(original, 'formID') !== formId)
                return { error: Result.Reject('IDENTITY_MISMATCH', 'The control read does not match its identity, type and containing Form.') };
            if (!context.ResourceCatalog)
                return unavailable();
            const frame = bindings.CurrentFrame(), pages = frame.Pages?.filter(page => page?.Id === formId);
            const page = pages?.length === 1 ? pages[0] : null;
            if (!page)
                return { error: Result.Reject('OBJECT_NOT_FOUND', 'The containing Form is absent from the Workflow context.') };
            if (!context.AgentDefinition.ChildAgents.some(binding => binding.Enabled && binding.AgentType === agent))
                return { error: Result.Reject('designer_child_not_authorized', 'The Workflow Designer entry point did not authorize the control child.') };
            if (context.AgentRegistry.GetRequired(agent).OutputArtifactType !== artifactType)
                return { error: Result.Reject('designer_artifact_type_mismatch', 'The control child declares an unsupported artifact.') };
            const canonical = canonicalFormControlType(controlType);
            if (isNativeFormAnalyticsControlType(canonical))
                return { error: Result.Reject('workflow_form_analytics_unsupported', 'Workflow Forms do not support analytics controls.') };
            try {
                const prepared = prepareNativeLegacyFormControlForEdit(parse(original), bindings.legacy);
                const intent = bindings.builder.CreateControlAgentIntent('update', canonical, requirement);
                intent.set('targetControlId', NativeJsonDomValue.create(id, nativeJsonDomTypes.string, undefined, hash));
                intent.set('existingControl', prepared.deepClone());
                const request = await bindings.builder.PrepareControlAgentRequestAsync(canonical, intent, publishNativeFormControlNode(prepared), signal, id, frame.Variables);
                const form = { ...createNativeContextFrame('workflow.form', formId),
                    Data: new NativeJsonElement(writeNativeWorkflowFormContextFrame({ Id: formId, Title: page.Title, Type: page.Type })) };
                return { request: { ...request, DisplayTitle: 'Edit designer control', StartMode: NativeChildAgentStartMode.ExecuteApprovedPlan, ResumeData: null,
                        AdditionalContextFrames: [form, ...(request.AdditionalContextFrames ?? [])] },
                    child: { AgentType: agent, ArtifactType: artifactType, TargetKey: id, DraftVersion: null, OriginalDefinition: original,
                        FormId: formId, ControlType: controlType, ControlOnly: true, ReplacementType: null, ApprovedRequest: requirement } };
            }
            catch (error) {
                signal?.throwIfAborted();
                if (!(error instanceof NativeChildRuntimeError))
                    throw error;
                return { error: Result.Reject('designer_control_preparation_failed', error.message) };
            }
        },
        async Complete(state, resume, signal) {
            const scope = state.Child;
            if (scope?.AgentType !== agent || !scope.ControlOnly || scope.ReplacementType !== null)
                return otherTargets?.Complete(state, resume, signal) ?? unavailable();
            signal?.throwIfAborted();
            const child = resume.ChildResults[0], artifact = child?.Artifact;
            if (!artifact || artifact.RunId !== child.Task.RunId || artifact.ArtifactType !== artifactType || artifact.SchemaVersion !== '1.0'
                || artifact.ContentHash !== contentDigest(artifact.Content))
                return { error: Result.Reject('designer_artifact_type_mismatch', 'The control artifact does not belong to the authorized child.') };
            let definition;
            try {
                definition = new NativeJsonElement(artifact.Content, { maxDepth: 224 });
            }
            catch (error) {
                if (!(error instanceof NativeJsonParseError))
                    throw error;
                return { error: Result.Reject('designer_artifact_type_mismatch', 'The control artifact is not a valid JSON definition.') };
            }
            if (definition.valueKind !== 'Object' || text(definition, 'id') !== scope.TargetKey || !scope.ControlType
                || text(definition, 'type') !== canonicalFormControlType(scope.ControlType)
                || definition.tryGetProperty('formID') !== undefined && text(definition, 'formID') !== scope.FormId)
                return { error: Result.Reject('designer_control_identity_mismatch', 'The control artifact changed its identity, type or containing Form.') };
            const validation = await bindings.validator.ValidateControlSubtreeAsync(definition, signal);
            if (!validation.IsValid)
                return { error: Result.Reject('designer_control_validation_failed', 'The control failed the existing validator.', { issues: validation.Issues }) };
            const original = parse(scope.OriginalDefinition), replacement = parse(definition);
            if (!Node.deepEquals(original.get('parentCol'), replacement.get('parentCol')))
                return { error: Result.Reject('INVALID_STRUCTURE', 'Use a Form edit to change the target control’s external placement.') };
            const omit = ['id', 'type', 'formID', 'parentCol'];
            if (Node.deepEquals(original.get('children'), replacement.get('children')))
                omit.push('children');
            for (const key of omit) {
                original.remove(key);
                replacement.remove(key);
            }
            const target = { kind: 'control', formID: scope.FormId, id: scope.TargetKey };
            const unsetPaths = removedProperties(original, replacement);
            const patch = changedProperties(original, replacement);
            return { changes: new NativeJsonElement(`[{"op":"upsert","target":${JSON.stringify(target)},"value":${patch.toJsonString()},"unsetPaths":${JSON.stringify(unsetPaths)}}]`, { maxDepth: 224 }), validation: null };
        },
    };
}
