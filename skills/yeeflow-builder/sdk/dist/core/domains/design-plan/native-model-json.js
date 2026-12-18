import { nativeAgentJsonTypes } from '../../agent-json.js';
import { nativePermissionJsonTypes } from '../../permission-json.js';
import { nativeReportViewPlanJsonType } from '../report/native-view-plan-json.js';
import { nativeDesignObjectRefJsonType, nativeDesignPlanStatusJsonType, nativeDesignPlanNodeStatusJsonType, createNativeDesignPlanContract, createNativeDesignPlanGenerationState, createNativeDesignPlanExecutionState, NativeAppPublishKind, NativeAppPublishStatus } from './native-models.js';
const plans = 'Akmii.AIBuilder.Engine.DesignPlans.';
const string = { kind: 'string' }, integer = { kind: 'int32' }, long = { kind: 'int64' }, boolean = { kind: 'boolean' };
const nullableInteger = { kind: 'int32', nullable: true }, nullableLong = { kind: 'int64', nullable: true };
const nullableBoolean = { kind: 'boolean', nullable: true }, element = { kind: 'json-element', nullable: true };
const list = (element) => ({ kind: 'array', element });
const dictionary = (value) => ({ kind: 'dictionary', value, comparer: 'ordinal' });
const member = (name, type, extra = {}) => ({ name, type, ...extra });
const nullMember = (name, type) => member(name, type, { ignore: 'null' });
const model = (name, members, constructorParameters = false) => ({ kind: 'object', name: plans + name, members, ...(constructorParameters ? { constructorParameters: true } : {}) });
const defaultModel = (value) => value;
export const nativeRequirementSourceJsonType = model('RequirementSource', [member('Id', string), member('Kind', string), member('Text', string)], true);
export const nativeDesignRequirementJsonType = model('DesignRequirement', [member('Id', string), member('SourceRefs', list(string)),
    member('SourceText', string), member('NormalizedMeaning', string), member('Status', string)], true);
export const nativeWorkflowReportFieldJsonType = model('WorkflowReportField', [member('Key', string), member('Name', string), member('Type', string), member('SetBy', string)], true);
export const nativeWorkflowReportSourceJsonType = model('WorkflowReportSource', [member('WorkflowKey', string), member('Fields', list(nativeWorkflowReportFieldJsonType))], true);
export const nativeFormReportViewRequirementJsonType = model('FormReportViewRequirement', [member('Type', integer), member('Title', string), member('ImageFieldKey', string)], true);
export const nativeDesignPlanSaveResultJsonType = model('DesignPlanSaveResult', [member('RunId', long), member('ObjectRef', nativeDesignObjectRefJsonType)], true);
export const nativeDataReportPlanFieldJsonType = model('DataReportPlanField', [member('Key', string), member('Name', string)], true);
export const nativeDataReportPlanJoinKeyJsonType = model('DataReportPlanJoinKey', [member('Left', string), member('Right', string)], true);
export const nativeDataReportPlanJoinJsonType = model('DataReportPlanJoin', [member('Kind', string), member('MergeFields', boolean), member('Keys', list(nativeDataReportPlanJoinKeyJsonType))], true);
export const nativeDataReportPlanComponentJsonType = model('DataReportPlanComponent', [member('Key', string), member('Name', string), member('Type', string),
    member('Inputs', list(string)), member('Fields', list(nativeDataReportPlanFieldJsonType)), member('SourceListId', string),
    member('Join', nativeDataReportPlanJoinJsonType), member('DistinctKeys', list(string)), nullMember('GroupKeys', list(string))], true);
export const nativeDataReportPlanFlowJsonType = model('DataReportPlanFlow', [member('Components', list(nativeDataReportPlanComponentJsonType))], true);
const permissionApplyStatus = nativePermissionJsonTypes.ApplyComponentPermissionsResult.members[0].type;
export const nativeWorkflowPermissionSaveJsonType = model('WorkflowPermissionSave', [member('Target', nativePermissionJsonTypes.ComponentPermissionTarget),
    member('Configuration', nativePermissionJsonTypes.WorkflowActionPermissionConfiguration), member('Status', permissionApplyStatus)], true);
export const nativeDataListPermissionSaveJsonType = model('DataListPermissionSave', [member('Target', nativePermissionJsonTypes.ComponentPermissionTarget),
    member('Configuration', nativePermissionJsonTypes.ListRolePermissionConfiguration), member('Status', permissionApplyStatus)], true);
export const nativeResourcePermissionSaveJsonType = model('ResourcePermissionSave', [member('Target', nativePermissionJsonTypes.ComponentPermissionTarget),
    member('Configuration', nativePermissionJsonTypes.PermissionConfiguration), member('Status', permissionApplyStatus)], true);
const hostServicesNamespace = 'Akmii.AIBuilder.Engine.HostServices.';
function numericEnum(name, values) {
    return { kind: 'clr-enum', name: hostServicesNamespace + name, enumName: name, underlying: 'int32', flags: false,
        fields: Object.entries(values).map(([name, value]) => ({ name, value })),
        converter: { allowStrings: false, allowNumbers: true, namingPolicy: 'none' } };
}
export const nativeAppPublishKindJsonType = numericEnum('AppPublishKind', NativeAppPublishKind);
export const nativeAppPublishStatusJsonType = numericEnum('AppPublishStatus', NativeAppPublishStatus);
export const nativeAppPublishRequestJsonType = { kind: 'object', name: hostServicesNamespace + 'AppPublishRequest', constructorParameters: true,
    members: [member('ResourceType', nativeAppPublishKindJsonType), member('ResourceId', string), member('DeploymentCategory', string, { ignore: 'null', constructorParameter: false })] };
export const nativeAppPublishErrorJsonType = { kind: 'object', name: hostServicesNamespace + 'AppPublishError', constructorParameters: true,
    members: [member('Code', string), member('Message', string), member('Retryable', boolean)] };
export const nativeAppPublishResultJsonType = { kind: 'object', name: hostServicesNamespace + 'AppPublishResult', constructorParameters: true,
    members: [member('Status', nativeAppPublishStatusJsonType), member('Error', nativeAppPublishErrorJsonType)] };
export const nativeAppPublicationJsonType = { kind: 'object', name: hostServicesNamespace + 'AppPublication', constructorParameters: true,
    members: [member('Request', nativeAppPublishRequestJsonType), member('Result', nativeAppPublishResultJsonType),
        member('DeploymentResult', nativePermissionJsonTypes.DeployCopilotResult, { ignore: 'null', constructorParameter: false })] };
/** Sole metadata for the already migrated application-source records; both contracts keep their existing owning DTO identity. */
export const nativeAkAgentApplicationResourceJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.HostServices.AkAgentApplicationResource', constructorParameters: true,
    members: [member('Category', string), member('Id', string), member('Name', string), member('Key', string)] };
export const nativeAkAgentApplicationSourceJsonType = { kind: 'object', name: 'Akmii.AIBuilder.Engine.HostServices.AkAgentApplicationSource', constructorParameters: true,
    members: [member('WorkspaceId', string), member('AppId', integer), member('ListSetId', string), member('Resources', list(nativeAkAgentApplicationResourceJsonType))] };
/** Complete DesignPlanModels.cs serialization metadata in original declaration order, with every required/ignore/default attribute.
 * Dependencies must be the sole owning metadata. This builder performs no plan validation or resource service work.
 */
export function createNativeDesignPlanModelJsonTypes(dependencies, revisionDefaults) {
    const Contract = model('DesignPlanContract', [
        nullMember('ServicePortalSections', dependencies.ServicePortalSections), nullMember('ServicePortalDomain', string),
        nullMember('ServicePortalType', nullableInteger), nullMember('ServicePortalStatus', nullableInteger),
        member('DeleteConnection', boolean, { ignore: 'default' }), member('SkipPublish', boolean, { ignore: 'default' }),
        nullMember('ConnectionConfiguration', dependencies.ConnectionConfiguration), nullMember('ConnectionType', nullableInteger),
        nullMember('ConnectionSchemaResources', list(dependencies.BuilderResourceDocument)), nullMember('AccessAppResourceSources', list(nativeAkAgentApplicationSourceJsonType)),
        nullMember('Baseline', dependencies.ResourceBaselineRef), nullMember('TargetRef', nativeDesignObjectRefJsonType),
        nullMember('CallApiConnections', list(dependencies.CallApiConnectionDetails)), nullMember('AkAgentType', nullableInteger),
        nullMember('AkAgentModel', nativeAgentJsonTypes.AkAgentModelDefinition), nullMember('AkAgentModelAllowTemperature', nullableBoolean),
        nullMember('AkAgentUpdate', dependencies.AkAgentUpdatePlan), nullMember('CopilotDeployment', nativePermissionJsonTypes.CopilotDeploymentOptions),
        nullMember('CopilotDeployments', list(nativePermissionJsonTypes.CopilotDeploymentOptions)), nullMember('DataListPermissions', nativePermissionJsonTypes.DataListPermissionChanges),
        nullMember('DataListDeletion', dependencies.DataListDeletionPlan), member('ContractVersion', string, { defaultValue: '1.0' }), member('WorkflowMode', string),
        nullMember('WorkflowKey', string), nullMember('WorkflowReportSource', nativeWorkflowReportSourceJsonType),
        nullMember('WorkflowPermissions', nativePermissionJsonTypes.WorkflowPermissionChanges),
        nullMember('ComponentPermissions', nativePermissionJsonTypes.ResourcePermissionChanges), nullMember('FormReportName', string),
        nullMember('FormReportFieldKeys', list(string)), nullMember('FormReportFieldNames', list(string)), nullMember('FormReportViews', list(nativeFormReportViewRequirementJsonType)),
        nullMember('DataReportName', string), nullMember('DataReportFlow', nativeDataReportPlanFlowJsonType), nullMember('ReportViews', list(nativeReportViewPlanJsonType)),
        member('ResourceRefs', list(nativeDesignObjectRefJsonType), { defaultValue: [] }),
    ]);
    const Generation = model('DesignPlanGenerationState', [member('RootRunId', long), member('InputEpoch', integer),
        member('AppRecoveryScope', string, { ignore: 'null', constructorParameter: false }),
        member('RecoverySourceVersion', nullableLong, { ignore: 'null', constructorParameter: false }),
        member('RecoverySourceRootRunId', nullableLong, { ignore: 'null', constructorParameter: false }),
        member('ActiveRuns', dictionary(long), { defaultValue: new Map() }), member('RepairCounts', dictionary(integer), { defaultValue: new Map() }),
        member('CardMessageId', nullableLong), member('PublicationReceipt', string)]);
    const NestedWorkflowResult = model('DesignPlanNestedWorkflowResult', [member('PlanRef', dependencies.PlanRef), member('RunId', long), member('WorkflowId', string), member('DefinitionHash', string)], true);
    const OperationRecord = model('DesignPlanOperationRecord', [member('OperationId', string), member('PlanRef', dependencies.PlanRef), member('Phase', string), member('RunId', long),
        member('ResourceRef', nativeDesignObjectRefJsonType), member('PreparedDefinition', element), member('RequestHash', string), member('SavedDefinition', element), member('Verification', string),
        member('Publications', list(nativeAppPublicationJsonType)), member('WorkflowPermissions', nativeWorkflowPermissionSaveJsonType),
        member('DataListPermissions', nativeDataListPermissionSaveJsonType), member('ComponentPermissions', nativeResourcePermissionSaveJsonType),
        member('PermissionsApplied', boolean, { ignore: 'default', constructorParameter: false })], true);
    const Execution = model('DesignPlanExecutionState', [
        member('NestedWorkflowResults', dictionary(NestedWorkflowResult), { defaultValue: new Map() }),
        member('Operations', dictionary(OperationRecord), { defaultValue: new Map() }), member('PreparedAppSettings', dictionary(dependencies.TaskArtifact), { defaultValue: new Map() }),
        member('Status', string, { defaultValue: 'NotStarted' }), member('ActiveRootRunId', nullableLong),
        member('ReservedObjectIds', dictionary(string), { defaultValue: new Map() }), member('SavedObjects', dictionary(nativeDesignPlanSaveResultJsonType), { defaultValue: new Map() }),
    ]);
    const Revision = model('DesignPlanRevision', [
        nullMember('Baselines', list(dependencies.ResourceBaseline)), member('InputIdentity', string, { required: true }), member('TenantId', long, { required: true }),
        member('ChatId', long, { required: true }), member('RevisionId', string, { required: true }), member('EntryAgentType', string, { required: true }),
        member('RootNodeId', string, { required: true }), member('Language', string, { required: true }),
        member('Sources', list(nativeRequirementSourceJsonType), { defaultValue: [] }), member('Requirements', list(nativeDesignRequirementJsonType), { defaultValue: [] }),
        member('TargetRef', nativeDesignObjectRefJsonType), member('Generation', Generation, { defaultValue: defaultModel(createNativeDesignPlanGenerationState()) }),
        member('Execution', Execution, { defaultValue: defaultModel(createNativeDesignPlanExecutionState()) }), member('Status', nativeDesignPlanStatusJsonType),
        member('TreeHash', string), member('CardMessageId', nullableLong), member('ApprovedByUserId', nullableLong), member('ApprovedAt', { kind: 'date-time-offset', nullable: true }),
        member('BasedOnRevisionId', string), member('VersionNo', long), member('CreatedAt', { kind: 'date-time-offset' }, { defaultValue: revisionDefaults.CreatedAt }),
        member('UpdatedAt', { kind: 'date-time-offset' }, { defaultValue: revisionDefaults.UpdatedAt }),
    ]);
    const Node = model('DesignPlanNode', [member('RevisionId', string, { required: true }), member('NodeId', string, { required: true }), member('ParentNodeId', string),
        member('Kind', string, { required: true }), member('Key', string, { required: true }), member('PlannerAgentType', string, { required: true }), member('SortOrder', integer),
        member('Status', nativeDesignPlanNodeStatusJsonType), member('Title', string, { defaultValue: '' }), member('Summary', string, { defaultValue: '' }), member('Markdown', string, { defaultValue: '' }),
        member('Contract', Contract, { defaultValue: defaultModel(createNativeDesignPlanContract()) }), member('PlanningDependsOn', list(string), { defaultValue: [] }),
        member('ExecutionDependsOn', list(string), { defaultValue: [] }), member('RequirementRefs', list(string), { defaultValue: [] }),
        member('InputHash', string), member('ContentHash', string), member('ProducerRunId', nullableLong), member('VersionNo', long),
    ]);
    const Tree = model('DesignPlanTree', [member('Revision', Revision), member('Nodes', list(Node))], true);
    return { Contract, Generation, NestedWorkflowResult, OperationRecord, Execution, Revision, Node, Tree };
}
