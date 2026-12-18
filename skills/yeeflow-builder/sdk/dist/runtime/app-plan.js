import { deepFreeze, exact, int64, requireValue, sha256, text } from '../contracts/values.js';
import { topologicalOrder } from '../core/index.js';
import { contentHash } from './protocol.js';
import { asJson, checkDefinition, checkIdentity, connectionOf, same, targetKey } from './step-record.js';
const categories = ['Permissions', 'Samples', 'Publication', 'Deployment', 'Connection', 'Runtime'];
export function appExecutionPlanHash(input, plan) {
    return contentHash(asJson({ input, mode: plan.mode, components: plan.components }));
}
export function validateAppExecutionPlan(input, plan) {
    exact(plan, ['mode', 'approval', 'components'], [], 'execution');
    exact(plan.approval, ['reference', 'planHash'], [], 'approval');
    text(plan.approval.reference, 'approval.reference');
    sha256(plan.approval.planHash);
    requireValue(plan.mode === 'LocalIntegration' && Array.isArray(plan.components) && plan.components.length > 0, 'AppExecutionOutsideScope', 'execution');
    requireValue(same(plan.components.map(c => c.stepKey), input.components.map(c => c.stepKey)), 'AppComponentPlanMismatch', 'components');
    const runIds = new Set();
    for (const c of plan.components) {
        exact(c, ['stepKey', 'dependencyStepKeys', 'references', 'manual'], ['child'], 'component');
        text(c.stepKey, 'stepKey');
        requireValue(Array.isArray(c.dependencyStepKeys) && Array.isArray(c.references) && Array.isArray(c.manual), 'InvalidAppDependencies', c.stepKey);
        for (const key of c.dependencyStepKeys)
            text(key, 'dependency');
        const base = input.components.find(b => b.stepKey === c.stepKey);
        if (c.child) {
            exact(c.child, ['identity', 'steps', 'mode'], [], 'child');
            checkIdentity(c.child.identity);
            requireValue(['Execute', 'EvidenceOnly'].includes(c.child.mode) && c.child.identity.planRef === base.childPlanRef
                && !runIds.has(c.child.identity.runId) && Array.isArray(c.child.steps) && c.child.steps.length > 0, 'AppChildPlanMismatch', c.stepKey);
            runIds.add(c.child.identity.runId);
            const keys = new Set();
            for (const s of c.child.steps) {
                exact(s, ['definition', 'submittedSchemaHash'], [], 'step');
                checkDefinition(s.definition);
                sha256(s.submittedSchemaHash);
                const target = s.definition.target;
                const appCreate = s.definition.objectKind === 'AppRoot' && s.definition.operation === 'Create';
                requireValue(input.app && (appCreate || target.applicationId === input.app.applicationId)
                    && (!('kind' in target) || target.workspaceId === input.app.workspaceId && (!('appId' in target) || target.appId === input.app.appId))
                    && !keys.has(s.definition.stepKey), 'AppChildOwnerMismatch', c.stepKey);
                keys.add(s.definition.stepKey);
            }
            requireValue(c.child.steps.some(s => s.definition.objectKind === base.objectKind), 'AppChildKindMismatch', c.stepKey);
            topologicalOrder([...keys], c.child.steps.flatMap(s => s.definition.dependencyStepKeys.map(dependency => ({ node: s.definition.stepKey, dependency }))));
            if (base.objectKind === 'BasicList')
                for (const kind of ['BasicList', 'Fields', 'Form', 'View', 'FormDisplay'])
                    requireValue(c.child.steps.some(s => s.definition.objectKind === kind), 'AppRequiredListBehaviorMissing', kind);
        }
        const refs = new Set();
        for (const ref of c.references) {
            exact(ref, ['componentKey', 'stepKey', 'sourceSchemaHash', 'expectedIds'], [], 'reference');
            text(ref.stepKey, 'reference.stepKey');
            sha256(ref.sourceSchemaHash);
            const source = plan.components.find(s => s.stepKey === ref.componentKey)?.child?.steps.find(s => s.definition.stepKey === ref.stepKey);
            const key = ref.componentKey + ':' + ref.stepKey;
            requireValue(c.dependencyStepKeys.includes(ref.componentKey) && source && source.submittedSchemaHash === ref.sourceSchemaHash
                && !refs.has(key) && Array.isArray(ref.expectedIds) && ref.expectedIds.length > 0, 'AppReferencePlanMismatch', key);
            for (const id of ref.expectedIds)
                int64(id);
            requireValue(new Set(ref.expectedIds).size === ref.expectedIds.length, 'DuplicateAppReferenceId', key);
            refs.add(key);
        }
        const manualKeys = new Set();
        for (const m of c.manual) {
            exact(m, ['key', 'category'], [], 'manual');
            text(m.key, 'manual.key');
            requireValue(categories.includes(m.category) && !manualKeys.has(m.key), 'InvalidAppManualRequirement', m.key);
            manualKeys.add(m.key);
        }
    }
    requireValue(plan.approval.planHash === appExecutionPlanHash(input, plan), 'AppApprovalHashMismatch', 'planHash');
    const order = topologicalOrder(plan.components.map(c => c.stepKey), plan.components.flatMap(c => c.dependencyStepKeys.map(dependency => ({ node: c.stepKey, dependency }))));
    const dependsOn = (key, dependency) => plan.components.find(c => c.stepKey === key).dependencyStepKeys
        .some(d => d === dependency || dependsOn(d, dependency));
    for (const [index, c] of plan.components.entries())
        for (const other of plan.components.slice(index + 1)) {
            const left = c.child, right = other.child;
            if (!left || !right)
                continue;
            const shared = left.steps.some(s => right.steps.some(o => targetKey({ identity: left.identity }, s) === targetKey({ identity: right.identity }, o)));
            requireValue(!shared || dependsOn(c.stepKey, other.stepKey) || dependsOn(other.stepKey, c.stepKey), 'AppSharedTargetDependencyRequired', c.stepKey);
        }
    return order;
}
export function validateAppManualAcknowledgements(input, plan, acknowledgements) {
    requireValue(Array.isArray(acknowledgements), 'InvalidAppManualAcknowledgements', 'manual');
    const keys = new Set();
    for (const a of acknowledgements) {
        exact(a, ['componentKey', 'key', 'category', 'planHash', 'applicationId', 'source', 'status', 'reference'], [], 'acknowledgement');
        text(a.reference, 'acknowledgement.reference');
        const requirement = plan.components.find(c => c.stepKey === a.componentKey)?.manual.find(m => m.key === a.key), key = a.componentKey + ':' + a.key;
        requireValue(requirement?.category === a.category && a.planHash === plan.approval.planHash && input.app?.applicationId === a.applicationId
            && a.source === 'LocalSimulation' && ['Acknowledged', 'Unknown', 'Failed', 'Cancelled'].includes(a.status)
            && !keys.has(key), 'AppManualBindingMismatch', key);
        keys.add(key);
    }
}
/** Capture the whole caller-owned input before I/O; it is confirmation for this invocation only. */
export function captureAppManualAcknowledgements(input, plan, acknowledgements) {
    const fixed = structuredClone(acknowledgements);
    validateAppManualAcknowledgements(input, plan, fixed);
    return deepFreeze(fixed);
}
export function validateAppChildConnection(plan, connection) {
    for (const c of plan.components)
        if (c.child)
            requireValue(same(connectionOf(c.child.identity), connection), 'AppChildConnectionMismatch', c.stepKey);
}
