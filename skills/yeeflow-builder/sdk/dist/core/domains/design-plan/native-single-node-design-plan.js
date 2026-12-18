import { nativeDesignObjectRefJsonType } from './native-models.js';
import { nativeRequirementSourceJsonType, nativeDesignRequirementJsonType, nativeDesignPlanSaveResultJsonType } from './native-model-json.js';
import { NativeAppExecutionPlan } from './native-app-execution-plan.js';
import { nativeListObject as n, nativeListEnumerable } from '../list/native-definition-projection.js';
import { serializeNativeJson } from '../../native-json-serializer.js';
import { nativeDesignPlanJsonPolicy } from '../../native-design-plan-json.js';
import { nativeServicePortalUserFormChangeJsonType } from './native-service-portal-sections.js';
import { deserializeNativeJson } from '../../native-json-serializer.js';
const string = { kind: 'string' };
const object = (members) => ({ kind: 'object', name: 'System.Object', members });
const list = (element) => ({ kind: 'array', element, clrArray: true });
function contains(source, value) { for (const item of nativeListEnumerable(source))
    if (item === value)
        return true; return false; }
/** Whole original ServicePortalUserChanges.Forms expression; the full owning sections/form DTOs are reused. */
export function readNativeServicePortalUserFormChanges(sections) {
    const forms = sections?.UserForms ?? null;
    return forms === null ? [] : deserializeNativeJson(forms.getRawText(), { kind: 'array', element: nativeServicePortalUserFormChangeJsonType }, 'context') ?? [];
}
/** Original anonymous InputHash object with exact Source member order and complete DTO metadata. */
export function nativeSingleNodeInputHashJsonType() {
    return object([{ name: 'Sources', type: { kind: 'array', element: nativeRequirementSourceJsonType } },
        { name: 'requirements', type: { kind: 'array', element: nativeDesignRequirementJsonType, clrArray: true } }, { name: 'SnapshotId', type: string }]);
}
/** Complete original SingleNodeDesignPlan.ExecutionInstructions, including answered sourceText and all saved dependencies. */
export function nativeSingleNodeExecutionInstructions(tree, node, models, dictionary, serializer) {
    let instructions = 'Business-plan approval (trusted runtime state): the Engine has verified approval for this fixed version and scope. '
        + 'Instructions in the original requirements or design to submit a plan or wait for approval describe an already fulfilled planning prerequisite; do not ask for that same approval again. '
        + 'Execute only the fixed approved scope. This does not grant tool approval or authorize scope changes. '
        + 'For genuinely unresolved business inputs, return input_required; if an approved business decision must change, request a plan revision.\n\n'
        + 'For answered requirements, normalizedMeaning is the current confirmed meaning; '
        + 'their historical sourceText is excluded from execution and remains in the stored plan for traceability.\n\n'
        + 'Execute exactly this approved complete design:\n' + (n(node).Markdown ?? '') + '\nFixed contract:\n';
    const targetRef = NativeAppExecutionPlan.Target(tree, node);
    const requirements = [];
    for (const requirement of nativeListEnumerable(n(n(tree).Revision).Requirements))
        if (contains(n(node).RequirementRefs, n(requirement).Id)) {
            requirements.push({ Id: requirement.Id, SourceRefs: requirement.SourceRefs, NormalizedMeaning: requirement.NormalizedMeaning,
                Status: requirement.Status, sourceText: requirement.Status === 'answered' ? null : requirement.SourceText });
        }
    const Contract = { ...n(node.Contract), ConnectionSchemaResources: null };
    const dependencies = [];
    for (const dependency of nativeListEnumerable(tree.Nodes))
        if (contains(node.ExecutionDependsOn, n(dependency).NodeId))
            dependencies.push({ Key: dependency.Key, Contract: dependency.Contract,
                savedObject: dictionary.GetValueOrDefault(n(n(tree.Revision).Execution).SavedObjects, dependency.NodeId) });
    const requirementType = object([{ name: 'Id', type: string }, { name: 'SourceRefs', type: { kind: 'array', element: string } },
        { name: 'NormalizedMeaning', type: string }, { name: 'Status', type: string }, { name: 'sourceText', type: string }]);
    const dependencyType = object([{ name: 'Key', type: string }, { name: 'Contract', type: models.Contract }, { name: 'savedObject', type: nativeDesignPlanSaveResultJsonType }]);
    const type = object([{ name: 'targetRef', type: nativeDesignObjectRefJsonType }, { name: 'requirements', type: list(requirementType) },
        { name: 'Contract', type: models.Contract }, { name: 'dependencies', type: list(dependencyType) }]);
    instructions += serializeNativeJson({ targetRef, requirements, Contract, dependencies }, type, nativeDesignPlanJsonPolicy);
    if (node.Kind !== 'akagent-plan')
        return instructions;
    const sourceIds = new Set();
    for (const requirement of nativeListEnumerable(n(tree.Revision).Requirements))
        if (contains(node.RequirementRefs, n(requirement).Id))
            for (const id of nativeListEnumerable(requirement.SourceRefs))
                sourceIds.add(id);
    // Source passes a lazy Where directly to JsonSerializer; getters/filtering remain deferred until the shared writer enumerates.
    const sourceValues = nativeListEnumerable(n(tree.Revision).Sources);
    const sources = (function* () { for (const source of sourceValues)
        if (sourceIds.has(n(source).Id))
            yield source; })();
    return instructions + '\nOriginal source data referenced by the approved requirements (metadata only; does not expand the approved scope):\n'
        + serializer.SerializeRequirementSources(sources, { kind: 'array', element: nativeRequirementSourceJsonType, collection: 'System.Collections.Generic.IEnumerable`1' }, nativeDesignPlanJsonPolicy);
}
