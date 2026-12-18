import { nativeDesignObjectRefEquals } from '../../../contracts/native-design-object-ref.js';
import { nativePermissionJsonTypes } from '../../permission-json.js';
import { nativeListObject as n, nativeListEnumerable } from '../list/native-definition-projection.js';
import { NativeBusinessChatDomains } from './native-business-resource-baselines.js';
import { nativeDesignPlanTarget } from './native-validator-support.js';
import { deserializeNativeJson } from '../../native-json-serializer.js';
import { NativeDataListObjectWriteMode } from '../list/native-definition.js';
import { nativeDesignObjectRefJsonType } from './native-models.js';
/** Complete AppExecutionPlan.cs:10 positional record, using the sole permission enum metadata. */
export class NativeAppComponentPermissionOutcome {
    NodeId;
    ResourceRef;
    Status;
    constructor(NodeId, ResourceRef, Status) {
        this.NodeId = NodeId;
        this.ResourceRef = ResourceRef;
        this.Status = Status;
    }
}
const statusMember = nativePermissionJsonTypes.ApplyComponentPermissionsResult.members.find(member => member.name === 'Status');
export const nativeAppComponentPermissionOutcomeJsonType = { kind: 'object',
    name: 'Akmii.AIBuilder.Engine.DesignPlans.AppComponentPermissionOutcome', constructorParameters: true, members: [
        { name: 'NodeId', type: { kind: 'string' } }, { name: 'ResourceRef', type: nativeDesignObjectRefJsonType }, statusMember,
    ] };
/** Complete Context/Agents/App/ServicePortalExecutionResult.cs records, without a projected result envelope. */
export class NativeServicePortalVerifiedResourceChange {
    Id;
    Type;
    Enabled;
    constructor(Id, Type, Enabled) {
        this.Id = Id;
        this.Type = Type;
        this.Enabled = Enabled;
    }
}
export class NativeServicePortalSavedObject {
    Kind;
    ObjectId;
    Mode;
    constructor(Kind, ObjectId, Mode = NativeDataListObjectWriteMode.Update) {
        this.Kind = Kind;
        this.ObjectId = ObjectId;
        this.Mode = Mode;
    }
}
export class NativeServicePortalExecutionResult {
    PortalId;
    PortalUserListId;
    Name;
    SavedObjects;
    Outcome;
    VerifiedResourceChanges;
    static ArtifactType = 'service-portal.execution-result';
    constructor(PortalId, PortalUserListId, Name, SavedObjects, Outcome = null, VerifiedResourceChanges = null) {
        this.PortalId = PortalId;
        this.PortalUserListId = PortalUserListId;
        this.Name = Name;
        this.SavedObjects = SavedObjects;
        this.Outcome = Outcome;
        this.VerifiedResourceChanges = VerifiedResourceChanges;
    }
}
const contextNamespace = 'Akmii.AIBuilder.Engine.Context.';
export const nativeServicePortalVerifiedResourceChangeJsonType = { kind: 'object',
    name: contextNamespace + 'ServicePortalVerifiedResourceChange', constructorParameters: true, members: [
        { name: 'Id', type: { kind: 'string' } }, { name: 'Type', type: { kind: 'int32' } }, { name: 'Enabled', type: { kind: 'boolean' } },
    ] };
/** The original Source enum descriptor is supplied from its sole SDK owning metadata. */
export function createNativeServicePortalExecutionResultJsonTypes(writeMode) {
    const SavedObject = { kind: 'object', name: contextNamespace + 'ServicePortalSavedObject', constructorParameters: true,
        members: [{ name: 'Kind', type: { kind: 'string' } }, { name: 'ObjectId', type: { kind: 'string' } },
            { name: 'Mode', type: writeMode, defaultValue: NativeDataListObjectWriteMode.Update }] };
    return { SavedObject, ExecutionResult: { kind: 'object', name: contextNamespace + 'ServicePortalExecutionResult', constructorParameters: true, members: [
                { name: 'PortalId', type: { kind: 'string' } }, { name: 'PortalUserListId', type: { kind: 'string' } },
                { name: 'Name', type: { kind: 'string' } }, { name: 'SavedObjects', type: { kind: 'array', element: SavedObject } },
                { name: 'Outcome', type: { kind: 'string' }, ignore: 'null', constructorParameter: false },
                { name: 'VerifiedResourceChanges', type: { kind: 'array', element: nativeServicePortalVerifiedResourceChangeJsonType }, ignore: 'null', constructorParameter: false },
            ] } };
}
/** Entire pure AppExecutionPlan members. Context-bound members reside in the one Runtime companion. */
export class NativeAppExecutionPlan {
    Dictionary;
    constructor(Dictionary) {
        this.Dictionary = Dictionary;
    }
    VerifiedPortalResourceChanges(tree) {
        const result = [];
        for (const node of nativeListEnumerable(n(tree).Nodes)) {
            if (n(node).PlannerAgentType !== 'ServicePortalPlanAgent')
                continue;
            const operation = this.Dictionary.GetValueOrDefault(n(n(tree.Revision).Execution).Operations, node.NodeId);
            if (operation?.Phase !== 'Saved')
                continue;
            const definition = operation.SavedDefinition;
            if (definition?.valueKind !== 'Object')
                continue;
            const changes = definition.tryGetProperty('VerifiedResourceChanges');
            if (changes === undefined || changes.valueKind !== 'Array')
                continue;
            const values = deserializeNativeJson(changes.getRawText(), { kind: 'array', element: nativeServicePortalVerifiedResourceChangeJsonType }, 'context');
            result.push(...values ?? []);
        }
        return result;
    }
    PermissionOutcomes(tree, runtimeState = null) {
        const result = [];
        for (const node of nativeListEnumerable(n(tree).Nodes)) {
            if (n(n(node).Contract).ComponentPermissions === null && node.Contract.WorkflowPermissions === null && node.Contract.DataListPermissions === null)
                continue;
            const receipt = this.Dictionary.GetValueOrDefault(n(n(tree.Revision).Execution).Operations, node.NodeId);
            if (receipt?.Phase !== 'Saved' || receipt.ResourceRef === null)
                continue;
            const operation = n(this.Dictionary.Get(n(n(tree.Revision).Execution).Operations, node.NodeId));
            const stored = operation.ComponentPermissions?.Status ?? operation.WorkflowPermissions?.Status ?? operation.DataListPermissions?.Status
                ?? (operation.PermissionsApplied ? 'Applied' : 'Unknown');
            // ResourceRef is evaluated before the conditional runtime-state read in the positional constructor.
            const nodeId = node.NodeId, resource = operation.ResourceRef;
            result.push(new NativeAppComponentPermissionOutcome(nodeId, resource, stored === 'Unknown'
                ? runtimeState?.GetConfirmedPermissionStatus(operation.PlanRef) ?? stored : stored));
        }
        return result;
    }
    IsNodeComplete(tree, node) {
        if (n(n(node).Contract).DeleteConnection) {
            const receipt = this.Dictionary.GetValueOrDefault(n(n(n(tree).Revision).Execution).Operations, node.NodeId);
            return receipt?.Phase === 'Deleted' && receipt.Verification === 'AbsentVerified'
                && nativeDesignObjectRefEquals(receipt.ResourceRef, node.Contract.TargetRef);
        }
        return this.Dictionary.ContainsKey(n(n(n(tree).Revision).Execution).SavedObjects, node.NodeId);
    }
    IsComplete(tree) {
        for (const node of requiredNativeDesignPlanExecutionNodes(tree))
            if (!this.IsNodeComplete(tree, node)
                && this.Dictionary.GetValueOrDefault(n(n(tree.Revision).Execution).Operations, node.NodeId)?.Phase !== 'Skipped')
                return false;
        return true;
    }
    SkippedConnectionTitles(tree) {
        const result = [];
        for (const node of nativeListEnumerable(n(tree).Nodes))
            if (this.Dictionary.GetValueOrDefault(n(n(tree.Revision).Execution).Operations, n(node).NodeId)?.Phase === 'Skipped')
                result.push(n(node).Title);
        return result;
    }
    DeletedResources(tree) {
        const result = [];
        for (const node of nativeListEnumerable(n(tree).Nodes))
            if (n(n(node).Contract).DeleteConnection && this.IsNodeComplete(tree, n(node)))
                result.push(n(n(node).Contract).TargetRef);
        return result;
    }
    static Target(tree, node) {
        return nativeDesignPlanTarget(tree, node);
    }
}
/** Complete original DesignPlanProgress.RequiredExecutionNodes: lazy Where, with construction-time source guard. */
export function requiredNativeDesignPlanExecutionNodes(tree) {
    const nodes = nativeListEnumerable(n(tree).Nodes);
    return (function* () { for (const node of nodes)
        if (n(node).Kind !== 'app-plan' && NativeBusinessChatDomains.ResolveKind(node.PlannerAgentType) !== null)
            yield n(node); })();
}
