import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes } from '../../native-json-dom.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
import { NativeCollectionSceneToolSupport } from './native-collection-scene-support.js';
export class NativeCollectionActionUsage {
    ObjectId;
    constructor(ObjectId) {
        this.ObjectId = ObjectId;
    }
}
export class NativeCollectionActionContinuationState {
    Operation;
    ActionId;
    Usages;
    constructor(Operation, ActionId, Usages) {
        this.Operation = Operation;
        this.ActionId = ActionId;
        this.Usages = Usages;
    }
}
export class NativeCollectionActionUpsertRequest {
    Operation;
    ActionId;
    Requirement;
    Usages;
    constructor(Operation, ActionId, Requirement, Usages) {
        this.Operation = Operation;
        this.ActionId = ActionId;
        this.Requirement = Requirement;
        this.Usages = Usages;
    }
}
const typeName = 'Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.CollectionUpsertActionTool+';
const text = { kind: 'string' };
export const nativeCollectionActionUsageJsonType = { kind: 'object', name: typeName + 'Usage', constructorParameters: true, members: [{ name: 'ObjectId', type: text }] };
const usagesType = { kind: 'array', collection: 'System.Collections.Generic.IReadOnlyList`1', element: nativeCollectionActionUsageJsonType };
export const nativeCollectionActionContinuationStateJsonType = { kind: 'object', name: typeName + 'ContinuationState', constructorParameters: true,
    members: [{ name: 'Operation', type: text }, { name: 'ActionId', type: text }, { name: 'Usages', type: usagesType }] };
export const nativeCollectionActionUpsertRequestJsonType = { kind: 'object', name: typeName + 'UpsertRequest', constructorParameters: true,
    members: [{ name: 'Operation', type: text }, { name: 'ActionId', type: text }, { name: 'Requirement', type: text }, { name: 'Usages', type: usagesType }] };
function argument(message) { throw new NativeChildRuntimeError('ArgumentException', message); }
function invalidData(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
const stringNode = (value, owner) => Val.create(value, nativeJsonDomTypes.string, undefined, owner.hashContext);
/** All original pure request, usage, tree traversal and action-binding members. Context type dispatch remains in the Runtime owner. */
export class NativeCollectionActionSupport {
    Primitives;
    constructor(Primitives) {
        this.Primitives = Primitives;
    }
    FindAction(collection, actionId) {
        const actions = n(collection).get('attrs')?.get('actions')?.asArray();
        if (actions !== undefined)
            for (const action of actions)
                if (action instanceof Obj && (action.get('id')?.getValue(nativeJsonDomTypes.string) ?? null) === actionId)
                    return action;
        return null;
    }
    ParseRequest(operation, requirement, actionId, usage, usages) {
        if ((operation !== 'create' && operation !== 'update') || requirement === null || isBuilderWhitespace(requirement) || requirement.length > 20000)
            argument("request must contain operation ('create' or 'update') and a non-empty requirement.");
        const normalizedActionId = this.NormalizeActionId(actionId, operation);
        if (operation === 'update' && normalizedActionId === null)
            argument('actionId is required for update.');
        if (usage !== null && usages !== null)
            argument('Provide either usage or usages, not both.');
        if (usage !== null)
            usages = this.Primitives.SerializeDefaultToElement([usage], { kind: 'array', collection: 'System.Array', clrArray: true, element: { kind: 'json-element' } });
        const parsedUsages = [];
        if (usages !== null) {
            if (usages.valueKind !== 'Array')
                argument('usages must be an array.');
            if (usages.getArrayLength() > 20)
                argument('usages cannot contain more than 20 references.');
            for (const item of usages.enumerateArray()) {
                let type, objectId;
                if (item.valueKind !== 'Object' || (type = item.tryGetProperty('type')) === undefined || type.valueKind !== 'String' || type.getString() !== 'action_button'
                    || (objectId = item.tryGetProperty('objectId')) === undefined || objectId.valueKind !== 'String' || isBuilderWhitespace(objectId.getString() ?? ''))
                    argument('Each Collection Action usage must specify type=action_button and a non-empty objectId.');
                parsedUsages.push(new NativeCollectionActionUsage(trimBuilderWhitespace(n(objectId.getString()))));
            }
        }
        return new NativeCollectionActionUpsertRequest(operation, normalizedActionId, trimBuilderWhitespace(requirement), parsedUsages);
    }
    NormalizeActionId(actionId, operation) {
        if (actionId === null || actionId.valueKind === 'Null' || actionId.valueKind === 'Undefined') {
            if (operation === 'create')
                return null;
            return argument('actionId must be a non-empty string for update.');
        }
        if (operation === 'create')
            argument('actionId must be omitted for create.');
        if (actionId.valueKind !== 'String')
            argument('actionId must be a non-empty string for update.');
        const normalized = trimBuilderWhitespace(actionId.getString() ?? '');
        return normalized.length > 0 ? normalized : argument('actionId must be a non-empty string for update.');
    }
    ValidateUsages(root, collection, usages) {
        const unique = new Set();
        for (const usage of n(usages)) {
            const objectId = n(usage).ObjectId;
            if (unique.has(objectId))
                argument('Duplicate Collection Action usage target.');
            unique.add(objectId);
            const button = this.FindObjectById(root, n(usage).ObjectId) ?? argument(`Collection action_button '${n(usage).ObjectId ?? ''}' was not found.`);
            if (button.get('type')?.getValue(nativeJsonDomTypes.string) !== 'action_button')
                argument(`Collection Action usage '${n(usage).ObjectId ?? ''}' must reference an action_button.`);
            if (this.FindObjectById(collection, n(usage).ObjectId) === null)
                argument(`Collection Action usage '${n(usage).ObjectId ?? ''}' must target an action_button inside the Collection. Buttons outside the Collection, such as a scene-level Add button, require a form-level Action.`);
        }
    }
    UpsertActionAndBindUsages(definition, action, actionId, usages) {
        const root = Node.parse(definition.getRawText(), undefined, {}, this.Primitives.HashContext)?.asObject() ?? invalidData('Collection scene definition is not a JSON object.');
        const collection = root.get('type')?.getValue(nativeJsonDomTypes.string) === 'kanban' ? root : NativeCollectionSceneToolSupport.GetPrimaryCollection(root, null);
        const attrs = collection.get('attrs')?.asObject() ?? invalidData('Collection definition must contain attrs.');
        const previous = attrs.get('actions'), actions = previous instanceof Arr ? previous : new Arr(undefined, undefined, this.Primitives.HashContext);
        attrs.set('actions', actions);
        let index = -1;
        for (let candidate = 0; candidate < actions.count; candidate++) {
            const current = actions.getAt(candidate);
            if (current instanceof Obj && (current.get('id')?.getValue(nativeJsonDomTypes.string) ?? null) === actionId) {
                index = candidate;
                break;
            }
        }
        if (index < 0)
            actions.add(action.deepClone());
        else
            actions.setAt(index, action.deepClone());
        this.ValidateUsages(root, collection, usages);
        for (const usage of n(usages)) {
            const button = this.FindObjectById(root, n(usage).ObjectId) ?? (() => { throw new NativeChildRuntimeError('InvalidOperationException', `Collection action_button '${n(usage).ObjectId ?? ''}' was not found.`); })();
            const previous = button.get('attrs'), buttonAttrs = previous instanceof Obj ? previous : new Obj(undefined, undefined, this.Primitives.HashContext);
            button.set('attrs', buttonAttrs);
            buttonAttrs.set('action-type', stringNode('1', button));
            buttonAttrs.set('control_action', stringNode(actionId, button));
        }
        return this.Primitives.SerializeDefaultNodeToElement(root);
    }
    FindObjectById(root, objectId) {
        return this.FindObject(root, value => {
            const id = value.get('id');
            if (!(id instanceof Val))
                return false;
            const candidate = id.tryGetValue(nativeJsonDomTypes.string);
            return candidate.success && candidate.value === objectId;
        });
    }
    FindObject(node, predicate) {
        if (node instanceof Obj) {
            if (predicate(node))
                return node;
            for (const [, value] of node) {
                const result = this.FindObject(value, predicate);
                if (result !== null)
                    return result;
            }
        }
        else if (node instanceof Arr)
            for (const item of node) {
                const result = this.FindObject(item, predicate);
                if (result !== null)
                    return result;
            }
        return null;
    }
    ReadRequiredString(source, name) {
        const value = n(source).get(name)?.getValue(nativeJsonDomTypes.string);
        const trimmed = value == null ? null : trimBuilderWhitespace(value);
        return trimmed !== null && trimmed.length > 0 ? trimmed : invalidData(`Collection Action must contain non-empty '${name}'.`);
    }
}
