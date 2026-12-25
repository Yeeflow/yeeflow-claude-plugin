import "./main-part8.js";
import { exact, text, requireValue, object, getFormActions, applyFormActionArtifact } from "./main-part0.js";


// dist/runtime/form-submit-confirmation.js
function addSubmitConfirmation(baseline, input2) {
  exact(input2, ["actionId", "question"], [], "submitConfirmation");
  const actionId = text(input2.actionId, "actionId"), question2 = text(input2.question, "question");
  requireValue(/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(actionId) && question2.trim().length > 0, "InvalidSubmitConfirmation", "submitConfirmation");
  const form = baseline.LayoutView;
  requireValue(form && typeof form === "object" && !Array.isArray(form) && Array.isArray(form.children) && form.formDef === void 0 && form.formdef === void 0, "UnsupportedSubmitConfirmation", "LayoutView");
  const events = object(form.formAction ?? {}, "formAction");
  requireValue(events.onSubmit == null || events.onSubmit === "", "SubmitActionAlreadyBound", "formAction.onSubmit");
  requireValue(form.actions == null || Array.isArray(form.actions), "InvalidFormActions", "actions");
  const actions3 = getFormActions(form);
  requireValue(!actions3.some(function(action2) {
    return text(object(action2, "action").id, "id").toLowerCase() === actionId.toLowerCase();
  }), "FormActionIdConflict", "actionId");
  const variables = form.tempVars ?? [];
  requireValue(Array.isArray(variables), "InvalidTemporaryVariables", "tempVars");
  const names = new Set(variables.map(function(variable) {
    return text(object(variable, "tempVar").id, "id").toLowerCase();
  }));
  let name = "confirmSubmit";
  for (let i = 2; names.has(name.toLowerCase()); i++)
    name = "confirmSubmit" + i;
  const result = { type: "expr", exprType: "variable", valueType: "string", id: "__temp_" + name, name };
  const action = { id: actionId, name: "确认提交", steps: [
    { type: "confirm", condition: [], continue: false, attrs: { confirm_qs: [{ type: "str", value: question2 }], confirm_rs: result } },
    {
      type: "submit",
      condition: [result, { type: "op", op: "==" }, { type: "bool", value: true }],
      continue: false,
      attrs: { submitType: "1" }
    }
  ] };
  const applied = applyFormActionArtifact({ ...form, formAction: form.formAction ?? {}, tempVars: [...variables, { id: name }] }, action, [{ type: "form", attrPath: "/formAction/onSubmit" }]);
  return {
    definition: { ...baseline, LayoutView: applied.definition },
    changedPaths: ["/LayoutView/tempVars", "/LayoutView/actions", "/LayoutView/formAction"]
  };
}
export { addSubmitConfirmation };
