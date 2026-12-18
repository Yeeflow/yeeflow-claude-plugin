import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes, NativeFormJsonPointer, nativeListObject as n, filterNativeListSequence as where } from '../core/index.js';
import { NativeControlQueryFormulaSupport } from './native-control-query-formula-support.js';
import { NativeWorkflowFormDefinitionValidator } from './native-workflow-form-validator.js';
import { NativeToolExecutionResult as Result } from './native-tool-execution-result.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { createNativeBuilderToolPlatform } from './native-builder-tool-factory.js';
function argument(message) { throw new NativeChildRuntimeError('ArgumentException', message); }
/** Every Source KanbanFormulaTools handler, including both nested Execute bodies. */
export class NativeKanbanFormulaToolHandlers {
    Context;
    constructor(Context) {
        this.Context = Context;
    }
    async ApplyFormula(controlId, path, formulaArtifactRunId, cancellationToken) {
        const b = this.Context, current = b.AgentContext.GetRequired(b.ContextType), root = b.Kanban.Root(current), target = b.Kanban.Find(root, controlId);
        let properties = await b.Support.LoadControlConfigurationsAsync(n(target.get('type')).getValue(nativeJsonDomTypes.string), cancellationToken), property = null;
        for (const encoded of n(path).split('/').slice(1)) {
            const key = encoded.replace(/~1/g, '/').replace(/~0/g, '~'), candidate = properties.get(key);
            property = candidate instanceof Obj ? candidate : argument('Unknown Formula property path.');
            const nested = property.get('properties');
            properties = nested instanceof Obj ? nested : new Obj(undefined, undefined, b.HashContext);
        }
        if (property?.get('isFormula')?.getValue(nativeJsonDomTypes.boolean) !== true || property.get('valueType')?.getValue(nativeJsonDomTypes.string) !== 'array')
            argument('Path must be a Schema-marked isFormula array.');
        const pending = b.ClonePendingFormulaArtifacts(n(current.State).PendingFormulaArtifacts), removed = b.RemovePendingFormulaArtifact(pending, formulaArtifactRunId);
        if (!removed.Removed)
            argument('Formula artifact must be pending and can only be consumed once.');
        if (path === '/attrs/data/sortingfilter')
            b.Query.ValidateSorting(b, target, n(Node.parse(n(removed.Value).Expression.getRawText(), undefined, {}, b.HashContext)).asArray());
        NativeFormJsonPointer.SetElement(target, path, n(removed.Value).Expression, b.HashContext);
        const issues = [];
        await new NativeWorkflowFormDefinitionValidator(b.ResourceCatalog, b.FormValidatorBindings).ValidateControlAsync(target, n(target.get('type')).getValue(nativeJsonDomTypes.string), '$', issues, cancellationToken);
        if (issues.length > 0)
            return Result.Reject('kanban_formula_invalid', 'Formula property does not match Schema.', { issues });
        await b.AgentContext.UpdateStateAsync(b.ContextType, value => b.WithKanbanState(value.State, () => ({
            Definition: b.SerializeDefaultNodeToElement(root), PendingFormulaArtifacts: pending,
        })), cancellationToken);
        return new Result({ applied: true, controlId, path });
    }
    async SetNewItemDefault(field, value = null, formulaArtifactRunId = null, cancellationToken) {
        if ((value === null) === (formulaArtifactRunId === null))
            argument('Provide exactly one literal value or formulaArtifactRunId.');
        const b = this.Context, current = b.AgentContext.GetRequired(b.ContextType), metadata = b.Kanban.FieldContext(current, field), root = b.Kanban.Root(current);
        const pending = b.ClonePendingFormulaArtifacts(n(current.State).PendingFormulaArtifacts);
        let expression;
        if (formulaArtifactRunId !== null) {
            const removed = b.RemovePendingFormulaArtifact(pending, formulaArtifactRunId);
            if (!removed.Removed)
                argument('Formula artifact is not pending.');
            expression = n(Node.parse(n(removed.Value).Expression.getRawText(), undefined, {}, b.HashContext)).asArray();
        }
        else {
            const kind = n(value).valueKind, type = kind === 'String' ? 'str' : kind === 'Number' ? 'num' : kind === 'True' || kind === 'False' ? 'bool' : argument('Default must be a string, number or boolean.');
            if (['percent', 'currency', 'input_number'].includes(metadata.Type) && type !== 'num')
                argument('Numeric field requires a numeric default.');
            const token = new Obj(undefined, undefined, b.HashContext);
            token.set('type', Val.create(type, nativeJsonDomTypes.string));
            token.set('value', Node.parse(n(value).getRawText(), undefined, {}, b.HashContext));
            expression = new Arr([token]);
        }
        const newItem = b.Kanban.Obj(b.Kanban.Obj(root, 'attrs'), 'newItem'), previous = newItem.get('defaultvalue'), defaults = previous instanceof Arr ? previous : new Arr();
        let entry = b.SingleOrDefault(where(defaults, item => item instanceof Obj), item => item.get('Name')?.getValue(nativeJsonDomTypes.string) === field);
        if (entry === null) {
            entry = new Obj(undefined, undefined, b.HashContext);
            entry.set('Name', Val.create(field, nativeJsonDomTypes.string));
            defaults.add(entry);
        }
        entry.set('Value', expression);
        if (defaults.parent === null)
            newItem.set('defaultvalue', defaults);
        await b.AgentContext.UpdateStateAsync(b.ContextType, current => b.WithKanbanState(current.State, () => ({
            Definition: b.SerializeDefaultNodeToElement(root), PendingFormulaArtifacts: pending,
        })), cancellationToken);
        return new Result({ configured: true, field });
    }
}
export const nativeKanbanApplyFormulaParameters = [
    { Name: 'controlId', ClrType: 'System.String', Description: null, Optional: false },
    { Name: 'path', ClrType: 'System.String', Description: null, Optional: false },
    { Name: 'formulaArtifactRunId', ClrType: 'System.String', Description: null, Optional: false },
    { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true },
];
export class NativeKanbanApplyFormulaTool extends NativeAIBuilderTool {
    bindings;
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return 'kanban_apply_formula'; }
    get EventDisplayName() { return 'Apply Kanban Formula'; }
    get Description() { return 'Apply a pending Formula artifact to a documented isFormula array property of the Kanban root or a card/footer child. Display rules and data filters use dedicated tools. Never pass expression tokens.'; }
    CreateEventDescription(call) { return this.DescribeEvent(call, ['controlId']); }
    CreateHandler(context) {
        const handler = new NativeKanbanFormulaToolHandlers(this.bindings.GetExecutionBindings(context));
        const execute = (...args) => handler.ApplyFormula(...args);
        return this.bindings.BindHandler('ApplyFormula', execute, nativeKanbanApplyFormulaParameters);
    }
}
export const nativeKanbanSetNewItemDefaultParameters = [
    { Name: 'field', ClrType: 'System.String', Description: null, Optional: false },
    { Name: 'value', ClrType: 'System.Nullable`1[System.Text.Json.JsonElement]', Description: null, Optional: true, DefaultValue: null },
    { Name: 'formulaArtifactRunId', ClrType: 'System.String', Description: null, Optional: true, DefaultValue: null },
    { Name: 'cancellationToken', ClrType: 'System.Threading.CancellationToken', Description: null, Optional: true },
];
export class NativeKanbanSetNewItemDefaultTool extends NativeAIBuilderTool {
    bindings;
    constructor(bindings) {
        super(createNativeBuilderToolPlatform(bindings.Base, bindings.Factory));
        this.bindings = bindings;
    }
    get Name() { return 'kanban_set_new_item_default'; }
    get EventDisplayName() { return 'Set Kanban New Item Default'; }
    get Description() { return 'Upsert one trusted field default for newly created records. Supply exactly one literal value (string/number/bool) or a pending formulaArtifactRunId. Preserves other defaults.'; }
    CreateEventDescription(call) { return this.DescribeEvent(call, ['field']); }
    CreateHandler(context) {
        const handler = new NativeKanbanFormulaToolHandlers(this.bindings.GetExecutionBindings(context));
        const execute = (...args) => handler.SetNewItemDefault(...args);
        return this.bindings.BindHandler('SetNewItemDefault', execute, nativeKanbanSetNewItemDefaultParameters);
    }
}
