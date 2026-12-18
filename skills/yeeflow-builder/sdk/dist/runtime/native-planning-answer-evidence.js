import { isBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeJsonDomNode, NativeJsonDomObject as ObjectNode, NativeDesignPlanAgentTypes, nativeDesignPlanJsonPolicy, nativeListObject as n, filterNativeListSequence as where } from '../core/index.js';
import { NativeTaskRuntimeStateAccessor } from './native-task-runtime-state.js';
export const nativeListPlanRepairLimitCode = 'design_plan_repair_limit';
export function describeNativePlanningFailure(outcome) {
    if (!(outcome instanceof NativeJsonElement) || outcome.valueKind !== 'Object')
        return null;
    const kind = outcome.tryGetProperty('outcome');
    if (kind?.valueKind !== 'String')
        return null;
    const dependency = kind.getString() === 'dependency_required';
    if (!dependency && kind.getString() !== 'error')
        return null;
    const summary = outcome.tryGetProperty('summary');
    const data = outcome.tryGetProperty('data');
    const reason = data?.valueKind === 'Object' ? data.tryGetProperty('reason') : undefined;
    const message = [summary, reason].flatMap(value => value?.valueKind === 'String' ? [value.getString()] : [])
        .filter(value => !isBuilderWhitespace(value)).join(' ');
    return dependency
        ? { code: 'CHILD_AGENT_DEPENDENCY_REQUIRED', message: message || 'The child Agent requires a dependency owned by its parent Agent.' }
        : { code: 'CHILD_AGENT_ERROR', message: message || 'The child Agent reported an error.' };
}
/** Whole original ReadAsync/IncludeAsync; descendant discovery, source receipts and ordering are business bodies here. */
export class NativePlanningAnswerEvidence {
    HashContext;
    Serialization;
    RuntimeStateSerializer;
    constructor(HashContext, Serialization, RuntimeStateSerializer) {
        this.HashContext = HashContext;
        this.Serialization = Serialization;
        this.RuntimeStateSerializer = RuntimeStateSerializer;
    }
    async ReadAsync(store, owner, ct) {
        const tasks = await n(store).GetTasksByPlanAsync(n(owner).TenantId, owner.PlanId, ct), descendants = new Set([owner.RunId]);
        while (true) {
            const count = descendants.size;
            for (const value of n(tasks)) {
                const task = n(value);
                if (task.ChatId === owner.ChatId && task.RunAsUserId === owner.RunAsUserId && task.ParentRunId !== null && descendants.has(task.ParentRunId))
                    descendants.add(task.RunId);
            }
            if (descendants.size === count)
                break;
        }
        const answers = [];
        for (const value of where(tasks, value => descendants.has(n(value).RunId) && NativeDesignPlanAgentTypes.All.includes(value.AgentType))) {
            const task = n(value), checkpoint = await store.GetCheckpointAsync(owner.TenantId, task.RunId, ct);
            if (checkpoint === null)
                continue;
            answers.push(...where(NativeTaskRuntimeStateAccessor.Create(checkpoint.StateData, this.RuntimeStateSerializer).GetAgentAnswers(), answer => n(n(answer).Question).SourceRunId === task.RunId));
        }
        const seen = new Set(), distinct = answers.filter(answer => { const id = n(answer).MessageId; if (seen.has(id))
            return false; seen.add(id); return true; });
        const keyed = distinct.map(answer => ({ answer, key: answer.MessageId }));
        keyed.sort((a, b) => a.key < b.key ? -1 : a.key > b.key ? 1 : 0);
        return keyed.map(value => value.answer);
    }
    async IncludeAsync(store, child, outcome, ct) {
        const answers = await this.ReadAsync(store, child, ct);
        if (answers.length === 0)
            return outcome.clone();
        const result = n(NativeJsonDomNode.parse(outcome.getRawText(), undefined, {}, this.HashContext)).asObject();
        if (result.get('data') === null)
            result.set('data', new ObjectNode(undefined, undefined, this.HashContext));
        const data = result.get('data');
        if (!(data instanceof ObjectNode))
            return outcome.clone();
        data.set('confirmedAnswers', this.Serialization.SerializeAnswersToNode(answers, nativeDesignPlanJsonPolicy));
        return this.Serialization.SerializeObjectToElement(result, nativeDesignPlanJsonPolicy);
    }
}
