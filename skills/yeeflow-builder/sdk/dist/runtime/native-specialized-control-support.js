import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes, NativeKanbanSupportCore, NativeGanttSupportCore, applyNativeControlToolOverrides, nativeListObject as n } from '../core/index.js';
import { NativeControlToolSupport } from './native-control-tool-support.js';
function invalid(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
function argument(message) { throw new NativeChildRuntimeError('ArgumentException', message); }
/** Every original KanbanSupport context/Catalog member; pure members forward to the sole complete Core owner. */
export class NativeKanbanSupport {
    Core;
    Support;
    Primitives;
    constructor(Core, Support, Primitives) {
        this.Core = Core;
        this.Support = Support;
        this.Primitives = Primitives;
    }
    ValidateContext(root, context, validateRecordSort = true) {
        const intent = this.Intent(context), typed = this.Primitives.CastKanbanContext(context);
        this.Core.Validate(root, intent, n(n(typed).State.PendingFormulaArtifacts).size > 0, null, validateRecordSort);
    }
    Validate(root, intent, hasPendingFormulas = false, hostFields = null, validateRecordSort = true) { this.Core.Validate(root, intent, hasPendingFormulas, hostFields, validateRecordSort); }
    Intent(context) {
        const typed = this.Primitives.CastKanbanContext(context);
        let intent = n(Node.parse(n(n(typed).Requirements).ControlIntent.getRawText(), undefined, {}, this.Core.Primitives.JsonDomHashContext)).asObject();
        if (!intent.containsKey('controlType')) {
            const instructions = intent.get('Instructions');
            if (instructions instanceof Val)
                intent = n(Node.parse(instructions.getValue(nativeJsonDomTypes.string), undefined, {}, this.Core.Primitives.JsonDomHashContext)).asObject();
        }
        const state = n(n(typed).State);
        if (intent.get('dataSource') === null && state.ResolvedDataSource instanceof NativeJsonElement)
            intent.set('dataSource', Node.parse(state.ResolvedDataSource.getRawText(), undefined, {}, this.Core.Primitives.JsonDomHashContext));
        if (intent.get('fields') === null && state.ResolvedFields instanceof NativeJsonElement)
            intent.set('fields', Node.parse(state.ResolvedFields.getRawText(), undefined, {}, this.Core.Primitives.JsonDomHashContext));
        return intent;
    }
    Root(context) {
        const root = this.Support.GetCurrentDefinition(context);
        if (root.get('type')?.getValue(nativeJsonDomTypes.string) !== 'kanban')
            invalid('Expected kanban root.');
        return root;
    }
    Node(type) { return this.Core.Node(type); }
    Obj(parent, key) { return this.Core.Obj(parent, key); }
    FieldContext(context, id) { return this.Core.Field(this.Intent(context), id); }
    Field(intent, id) { return this.Core.Field(intent, id); }
    Variable(field) { return this.Core.Variable(field); }
    Region(root, region) { return this.Core.Region(root, region); }
    Find(root, id) { return this.Core.Find(root, id); }
    Contains(root, target) { return this.Core.Contains(root, target); }
    Summary(root) { return this.Core.Summary(root); }
    EnsureUnreferenced(root, node) { this.Core.EnsureUnreferenced(root, node); }
    async Overrides(catalog, node, properties, prefixes, cancellationToken) {
        for (const property of properties) {
            if (!(property instanceof Obj))
                continue;
            const path = n(property.get('path')).getValue(nativeJsonDomTypes.string);
            let prefix = false;
            for (const candidate of n(prefixes))
                if (n(path).startsWith(candidate)) {
                    prefix = true;
                    break;
                }
            if (!prefix || path.includes('control_action') || path.includes('control_display') || path.includes('control_event') || path.includes('control_validation')
                || this.Primitives.EndsWithCurrentCulture(path, '/variable') || this.Primitives.EndsWithCurrentCulture(path, '/defaultvalue') || path.includes('/source') || path.includes('/obj-f'))
                argument(`Property '${path ?? ''}' has a dedicated binding/behavior owner.`);
        }
        const bindings = this.Support.Bindings;
        // The original catalog argument is observed here; don't reuse a catalog from another context.
        const support = new NativeControlToolSupport({ ResourceCatalog: catalog,
            get AgentContext() { return bindings.AgentContext; }, get RunContext() { return bindings.RunContext; },
            get JsonDomHashContext() { return bindings.JsonDomHashContext; }, get CurrentCulture() { return bindings.CurrentCulture; },
            get DirectFormulaResolver() { return bindings.DirectFormulaResolver; }, get ContextOperations() { return bindings.ContextOperations; },
            get Normalization() { return bindings.Normalization; }, StateFromObject: value => bindings.StateFromObject(value),
            DeserializeDefaultJsonObject: value => bindings.DeserializeDefaultJsonObject(value),
            SerializeDefaultNodeToElement: value => bindings.SerializeDefaultNodeToElement(value),
        });
        const contract = await support.LoadControlToolContractAsync(n(node.get('type')).getValue(nativeJsonDomTypes.string), cancellationToken, true);
        applyNativeControlToolOverrides(node, this.Primitives.SerializeDefaultArrayToElement(properties), contract, false, true, bindings.CurrentCulture, bindings.Normalization, bindings.JsonDomHashContext);
    }
}
/** Every original GanttSupport context member, using its sole complete pure owner. */
export class NativeGanttSupport {
    Core;
    Support;
    Primitives;
    constructor(Core, Support, Primitives) {
        this.Core = Core;
        this.Support = Support;
        this.Primitives = Primitives;
    }
    Root(context) { return this.Support.GetCurrentDefinition(context); }
    Obj(owner, name) { return this.Core.Obj(owner, name); }
    Source(context) { return this.Intent(context).get('dataSource')?.asObject() ?? invalid('dependency_required: trusted intent.dataSource is missing.'); }
    Intent(context) {
        const typed = this.Primitives.CastGanttContext(context);
        const intent = n(Node.parse(n(n(typed).Requirements).ControlIntent.getRawText(), undefined, {}, this.Core.Primitives.JsonDomHashContext)).asObject();
        if (!intent.containsKey('controlType')) {
            const instructions = intent.get('Instructions');
            if (instructions instanceof Val)
                return n(Node.parse(instructions.getValue(nativeJsonDomTypes.string), undefined, {}, this.Core.Primitives.JsonDomHashContext)).asObject();
        }
        return intent;
    }
    FieldContext(context, id) { return this.Core.Field(this.Intent(context), id); }
    Field(intent, id) { return this.Core.Field(intent, id); }
    ValidateContext(root, context, validateRecordSort = true) {
        const intent = this.Intent(context), typed = this.Primitives.CastGanttContext(context);
        this.Core.Validate(root, intent, n(n(typed).State.PendingFormulaArtifacts).size > 0, null, validateRecordSort);
    }
    Validate(root, intent, hasPendingFormulas = false, hostFields = null, validateRecordSort = true) { this.Core.Validate(root, intent, hasPendingFormulas, hostFields, validateRecordSort); }
}
