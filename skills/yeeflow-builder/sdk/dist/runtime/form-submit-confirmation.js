import { exact, object, requireValue, text } from '../contracts/values.js';
import { applyFormActionArtifact, getFormActions } from '../core/index.js';
/** Fixed list-form recipe. No caller-provided steps, expressions or binding paths. */
export function addSubmitConfirmation(baseline, input) {
    exact(input, ['actionId', 'question'], [], 'submitConfirmation');
    const actionId = text(input.actionId, 'actionId'), question = text(input.question, 'question');
    requireValue(/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(actionId) && question.trim().length > 0, 'InvalidSubmitConfirmation', 'submitConfirmation');
    const form = baseline.LayoutView;
    requireValue(form && typeof form === 'object' && !Array.isArray(form) && Array.isArray(form.children)
        && form.formDef === undefined && form.formdef === undefined, 'UnsupportedSubmitConfirmation', 'LayoutView');
    const events = object(form.formAction ?? {}, 'formAction');
    requireValue(events.onSubmit == null || events.onSubmit === '', 'SubmitActionAlreadyBound', 'formAction.onSubmit');
    requireValue(form.actions == null || Array.isArray(form.actions), 'InvalidFormActions', 'actions');
    const actions = getFormActions(form);
    requireValue(!actions.some(action => text(object(action, 'action').id, 'id').toLowerCase() === actionId.toLowerCase()), 'FormActionIdConflict', 'actionId');
    const variables = form.tempVars ?? [];
    requireValue(Array.isArray(variables), 'InvalidTemporaryVariables', 'tempVars');
    const names = new Set(variables.map(variable => text(object(variable, 'tempVar').id, 'id').toLowerCase()));
    let name = 'confirmSubmit';
    for (let i = 2; names.has(name.toLowerCase()); i++)
        name = 'confirmSubmit' + i;
    const result = { type: 'expr', exprType: 'variable', valueType: 'string', id: '__temp_' + name, name };
    const action = { id: actionId, name: '确认提交', steps: [
            { type: 'confirm', condition: [], continue: false, attrs: { confirm_qs: [{ type: 'str', value: question }], confirm_rs: result } },
            { type: 'submit', condition: [result, { type: 'op', op: '==' }, { type: 'bool', value: true }],
                continue: false, attrs: { submitType: '1' } },
        ] };
    const applied = applyFormActionArtifact({ ...form, formAction: form.formAction ?? {}, tempVars: [...variables, { id: name }] }, action, [{ type: 'form', attrPath: '/formAction/onSubmit' }]);
    return { definition: { ...baseline, LayoutView: applied.definition },
        changedPaths: ['/LayoutView/tempVars', '/LayoutView/actions', '/LayoutView/formAction'] };
}
