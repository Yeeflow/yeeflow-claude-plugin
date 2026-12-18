import { deserializeNativeJson, serializeNativeJson } from '../../native-json-serializer.js';
import { nativeWorkflowNodeGraphDefinitionJsonType } from './native-workflow-definitions.js';
/** Complete WorkflowNodeConsumedVariable record, reused by graph delegation and the owning Node Context. */
export class NativeWorkflowNodeConsumedVariable {
    Id;
    Type;
    Purpose;
    Producer;
    constructor(Id, Type, Purpose, Producer) {
        this.Id = Id;
        this.Type = Type;
        this.Purpose = Purpose;
        this.Producer = Producer;
    }
}
export const nativeWorkflowNodeConsumedVariableJsonType = {
    kind: 'object', name: 'Akmii.AIBuilder.Engine.Context.WorkflowNodeConsumedVariable', constructorParameters: true,
    members: ['Id', 'Type', 'Purpose', 'Producer'].map(name => ({ name, jsonName: name.toLowerCase(), type: { kind: 'string' } })),
};
export const nativeWorkflowNodeConsumedVariableType = {
    name: 'WorkflowNodeConsumedVariable', is: (value) => value instanceof NativeWorkflowNodeConsumedVariable,
    serialize: value => serializeNativeJson(value, nativeWorkflowNodeConsumedVariableJsonType, 'context'),
    deserialize(json) {
        const value = deserializeNativeJson(json, nativeWorkflowNodeConsumedVariableJsonType, 'context');
        return value === null ? null : new NativeWorkflowNodeConsumedVariable(value.Id, value.Type, value.Purpose, value.Producer);
    },
};
/** Full owning graph DTO; its one declared member is read through the shared complete metadata. */
export class NativeWorkflowNodeGraphDefinitionValue {
    Nodes;
    constructor(Nodes) {
        this.Nodes = Nodes;
    }
}
export const nativeWorkflowNodeGraphDefinitionType = {
    name: 'WorkflowNodeGraphDefinition', is: (value) => value instanceof NativeWorkflowNodeGraphDefinitionValue,
    serialize: value => serializeNativeJson(value, nativeWorkflowNodeGraphDefinitionJsonType, 'context'),
    deserialize(json) {
        const value = deserializeNativeJson(json, nativeWorkflowNodeGraphDefinitionJsonType, 'context');
        return value === null ? null : new NativeWorkflowNodeGraphDefinitionValue(value.Nodes);
    },
};
