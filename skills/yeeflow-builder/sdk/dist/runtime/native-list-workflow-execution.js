import { NativeDesignObjectRef, nativeDesignObjectRefEquals } from '../contracts/native-design-object-ref.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { NativeDesignPlanTree as Tree, NativeDesignPlanStatus, NativeDesignPlanNestedWorkflowResult as Result, nativeDesignPlanNestedWorkflowResultEquals, nativeListObject as n } from '../core/index.js';
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
/** Entire original RecordAppliedAsync, retaining the complete shared PlanValidator and Core Workflow hash/validation owner. */
export class NativeDataListWorkflowExecution {
    Validator;
    Core;
    Dictionary;
    constructor(Validator, Core, Dictionary) {
        this.Validator = Validator;
        this.Core = Core;
        this.Dictionary = Dictionary;
    }
    async RecordAppliedAsync(context, reference, workflow, runId, ct) {
        for (let retry = 0; retry < 3; retry++) {
            const tree = await n(n(context).DesignPlans).GetAsync(n(context.Task).TenantId, n(reference).RevisionId, ct)
                ?? invalid('Approved List Workflow plan disappeared.');
            const node = this.Validator.Resolve(tree, reference);
            let target;
            if (n(tree.Revision).Status !== NativeDesignPlanStatus.Approved || n(tree.Revision).ChatId !== n(context.Task).ChatId
                || n(node).Kind !== 'workflow-plan' || node.Key !== n(workflow).Key || isBuilderWhitespace(workflow.Id ?? '')
                || (target = n(node.Contract).TargetRef) !== null && !nativeDesignObjectRefEquals(target, new NativeDesignObjectRef('workflow', workflow.Id)))
                invalid('The List Workflow result differs from the approved child target.');
            const result = new Result(reference, runId, workflow.Id, this.Core.Hash(workflow));
            const applied = this.Dictionary.ToNestedWorkflowDictionaryOrdinal(n(n(tree.Revision).Execution).NestedWorkflowResults, pair => pair[0], pair => pair[1]);
            const prior = this.Core.Primitives.TryGetNestedWorkflowResult(applied, node.NodeId);
            if (prior.Found) {
                if (!nativeDesignPlanNestedWorkflowResultEquals(prior.Value, result))
                    invalid('An approved List Workflow result is already fixed; recover its original execution.');
                return;
            }
            applied.set(node.NodeId, result);
            const updated = new Tree({ ...n(tree.Revision), Execution: { ...n(n(tree.Revision).Execution), NestedWorkflowResults: applied } }, tree.Nodes);
            if (await n(context.DesignPlans).TrySaveAsync(updated, n(tree.Revision).VersionNo, ct))
                return;
        }
        invalid('The completed List Workflow result could not be recorded.');
    }
}
